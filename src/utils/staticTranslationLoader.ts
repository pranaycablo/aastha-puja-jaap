/**
 * src/utils/staticTranslationLoader.ts
 * Zero-cost static translation loader reading versioned files from
 * `public/data/translations/manifest.json` (bundled locally or hosted on GitHub Raw CDN).
 * - Downloads ONLY the requested language + book + chapter.
 * - Verifies SHA-256 integrity against manifest before trusting/caching payloads.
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
  verifiedSha256?: boolean;
}

const GITHUB_RAW_BASE = 'https://raw.githubusercontent.com/pranaycablo/aastha-puja-jaap/main/';
const STORAGE_PREFIX = 'aastha_static_tr_v2:';

let cachedManifest: StaticTranslationManifest | null = null;
let manifestInFlight: Promise<StaticTranslationManifest | null> | null = null;
const chapterMemoryCache = new Map<string, StaticChapterTranslationFile>();
const chapterInFlight = new Map<string, Promise<StaticChapterTranslationFile | null>>();

export async function computeSha256Hex(text: string): Promise<string | null> {
  try {
    if (typeof crypto === 'undefined' || !crypto.subtle) return null;
    const data = new TextEncoder().encode(text);
    const hashBuf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return null;
  }
}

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
      // Do NOT silently fall back to Hindi when the requested language is missing from the manifest
      if (!entry) return null;

      const localUrl = `/${entry.path.replace(/^public\//, '')}`;
      let res = await fetch(localUrl, { signal: AbortSignal.timeout(6000) });
      if (!res.ok) {
        res = await fetch(`${GITHUB_RAW_BASE}${entry.path}`, { signal: AbortSignal.timeout(10000) });
      }
      if (!res.ok) return null;
      const rawText = await res.text();

      // Verify SHA-256 against trusted manifest entry (reject corrupted or tampered files)
      const actualHash = await computeSha256Hex(rawText);
      const hashMatched = actualHash ? actualHash.toLowerCase() === entry.sha256.toLowerCase() : false;
      if (actualHash && !hashMatched) {
        return null;
      }

      const file = JSON.parse(rawText) as StaticChapterTranslationFile;
      if (!Array.isArray(file?.records)) return null;
      const validated: StaticChapterTranslationFile = {
        ...file,
        verifiedSha256: hashMatched
      };
      chapterMemoryCache.set(key, validated);
      writeStorage(key, validated);
      return validated;
    } catch {
      return null;
    } finally {
      chapterInFlight.delete(key);
    }
  })();

  chapterInFlight.set(key, promise);
  return promise;
}
