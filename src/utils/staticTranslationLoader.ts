/**
 * src/utils/staticTranslationLoader.ts
 * Zero-cost static translation loader reading versioned files from
 * `public/data/translations/manifest.json` (bundled locally or hosted on GitHub Raw CDN).
 * - Downloads ONLY the requested language + book + chapter.
 * - Caches persistently in localStorage (offline-first).
 * - Deduplicates concurrent requests.
 * - NEVER triggers live AI inference or paid translation APIs.
 */

export interface StaticTranslationManifestEntry {
  bookId: string;
  chapterId: string;
  targetLanguage: string;
  path: string;
  sha256: string;
  bytes: number;
  verseCount: number;
  missingCount: number;
  translationVersion: string;
  reviewState: string;
}

export interface StaticTranslationManifest {
  schemaVersion: string;
  pilotScope: string;
  costGuarantee: string;
  entries: StaticTranslationManifestEntry[];
}

export interface StaticChapterTranslationRecord {
  verseId: string;
  sourceHash: string;
  targetLanguage: string;
  translatedMeaning: string;
  sourceEdition: string;
  translationVersion: string;
  reviewState: string;
}

export interface StaticChapterTranslationFile {
  schemaVersion: string;
  bookId: string;
  chapterId: string;
  targetLanguage: string;
  translationVersion: string;
  sourceChapterSha256: string;
  verseCount: number;
  missingCount: number;
  generatedAt: string;
  provenance: string;
  records: StaticChapterTranslationRecord[];
}

const GITHUB_RAW_BASE = 'https://raw.githubusercontent.com/pranaycablo/aastha-puja-jaap/main/';
const STORAGE_PREFIX = 'aastha_static_tr_v1:';

let cachedManifest: StaticTranslationManifest | null = null;
let manifestInFlight: Promise<StaticTranslationManifest | null> | null = null;
const chapterMemoryCache = new Map<string, StaticChapterTranslationFile>();
const chapterInFlight = new Map<string, Promise<StaticChapterTranslationFile | null>>();

function readStorage<T>(key: string): T | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: unknown): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch {
    // Quota full or unavailable — memory cache still works
  }
}

export async function loadStaticTranslationManifest(): Promise<StaticTranslationManifest | null> {
  if (cachedManifest) return cachedManifest;
  const stored = readStorage<StaticTranslationManifest>('manifest');
  if (stored && Array.isArray(stored.entries)) {
    cachedManifest = stored;
    return stored;
  }
  if (manifestInFlight) return manifestInFlight;

  manifestInFlight = (async () => {
    try {
      // Prefer bundled/local copy first, then GitHub Raw CDN
      let res = await fetch('/data/translations/manifest.json', { signal: AbortSignal.timeout(6000) });
      if (!res.ok) {
        res = await fetch(`${GITHUB_RAW_BASE}public/data/translations/manifest.json`, {
          signal: AbortSignal.timeout(8000)
        });
      }
      if (!res.ok) return null;
      const data = (await res.json()) as StaticTranslationManifest;
      if (!Array.isArray(data?.entries)) return null;
      cachedManifest = data;
      writeStorage('manifest', data);
      return data;
    } catch {
      return null;
    } finally {
      manifestInFlight = null;
    }
  })();

  return manifestInFlight;
}

export async function loadStaticChapterTranslation(
  bookId: string,
  chapterId: string,
  targetLanguage: string
): Promise<StaticChapterTranslationFile | null> {
  const key = `${targetLanguage}:${bookId}:${chapterId}`;
  const mem = chapterMemoryCache.get(key);
  if (mem) return mem;

  const stored = readStorage<StaticChapterTranslationFile>(key);
  if (stored && Array.isArray(stored.records)) {
    chapterMemoryCache.set(key, stored);
    return stored;
  }

  const inFlight = chapterInFlight.get(key);
  if (inFlight) return inFlight;

  const promise = (async () => {
    try {
      const manifest = await loadStaticTranslationManifest();
      const entry = manifest?.entries.find(
        (e) => e.bookId === bookId && e.chapterId === chapterId && e.targetLanguage === targetLanguage
      );
      if (!entry) return null;

      const localUrl = `/${entry.path.replace(/^public\//, '')}`;
      let res = await fetch(localUrl, { signal: AbortSignal.timeout(6000) });
      if (!res.ok) {
        res = await fetch(`${GITHUB_RAW_BASE}${entry.path}`, { signal: AbortSignal.timeout(10000) });
      }
      if (!res.ok) return null;
      const file = (await res.json()) as StaticChapterTranslationFile;
      if (!Array.isArray(file?.records)) return null;
      chapterMemoryCache.set(key, file);
      writeStorage(key, file);
      return file;
    } catch {
      return null;
    } finally {
      chapterInFlight.delete(key);
    }
  })();

  chapterInFlight.set(key, promise);
  return promise;
}
