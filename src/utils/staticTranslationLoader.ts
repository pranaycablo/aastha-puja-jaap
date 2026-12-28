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
  sourceContentHash?: string;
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

let activeDigest: string | null = null;
let refreshFlight: Promise<boolean> | null = null;
export async function syncTranslationIndex(expected?: string): Promise<boolean> {
  if (!expected || !/^[a-f0-9]{64}$/.test(expected)) return false;
  if (refreshFlight) return refreshFlight;
  refreshFlight = (async () => {
    const current = await loadStaticTranslationManifest();
    if (current && activeDigest === expected) return false;
    try {
      const response = await fetch(GITHUB_RAW_BASE + 'public/data/translations/manifest.json',
        {cache:'no-cache', signal: AbortSignal.timeout(12000)});
      if (!response.ok) return false;
      const raw = (await response.text()).replace(/\r\n/g,'\n');
      if (raw.length > 8000000 || await computeSha256Hex(raw) !== expected) return false;
      const index = JSON.parse(raw) as StaticTranslationManifest;
      if (!Array.isArray(index?.entries) || !index.entries.length) return false;
      cachedManifest = index;
      activeDigest = expected;
      writeStorage('syncedIndex', {expected, raw});
      return true;
    } catch { return false; }
  })().finally(() => { refreshFlight = null; });
  return refreshFlight;
}

export async function loadStaticTranslationManifest(): Promise<StaticTranslationManifest | null> {
  if (cachedManifest) return cachedManifest;
  const stored = readStorage<StaticTranslationManifest>('manifest');
  const offline = Array.isArray(stored?.entries) ? stored : null;
  if (manifestInFlight) return manifestInFlight;

  manifestInFlight = (async () => {
    try {
      const synced = readStorage<{expected:string;raw:string}>('syncedIndex');
      if (synced?.raw && synced.expected && await computeSha256Hex(synced.raw) === synced.expected) {
        activeDigest = synced.expected;
        return cachedManifest = JSON.parse(synced.raw);
      }
      let res = await fetch('/data/translations/manifest.json', { signal: AbortSignal.timeout(6000) });
      if (!res.ok) {
        res = await fetch(`${GITHUB_RAW_BASE}public/data/translations/manifest.json`, {
          signal: AbortSignal.timeout(8000)
        });
      }
      if (!res.ok) return offline;
      const raw = (await res.text()).replace(/\r\n/g,'\n');
      activeDigest = await computeSha256Hex(raw);
      const data = JSON.parse(raw) as StaticTranslationManifest;
      if (!Array.isArray(data?.entries)) return offline;
      cachedManifest = data;
      writeStorage('manifest', data);
      return data;
    } catch {
      return offline;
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
  const manifest = await loadStaticTranslationManifest();
  const entry = manifest?.entries.find(e =>
    e.bookId === bookId && e.chapterId === chapterId && e.targetLanguage === targetLanguage);
  if (!entry || !/^[a-f0-9]{64}$/i.test(entry.sha256)) return null;
  const key = [targetLanguage, bookId, chapterId, entry.sha256].join(':');
  const memory = chapterMemoryCache.get(key);
  if (memory) return memory;
  const inFlight = chapterInFlight.get(key);
  if (inFlight) return inFlight;

  const promise = (async () => {
    try {
      const expected = entry.sha256.toLowerCase();
      const stored = readStorage<string>(key);
      let rawText = typeof stored === 'string' && await computeSha256Hex(stored) === expected ? stored : '';
      if (!rawText) {
        const path = entry.path.replace(/^public\//, '');
        if (!/^data\/translations\/[a-zA-Z0-9_/-]+\.json$/.test(path)) return null;
        for (const url of ['/' + path, GITHUB_RAW_BASE + 'public/' + path]) {
          try {
            const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
            if (!res.ok) continue;
            const text = (await res.text()).replace(/\r\n/g,'\n');
            if (await computeSha256Hex(text) === expected) { rawText = text; break; }
          } catch { /* try the remaining source */ }
        }
      }
      if (!rawText) return null;
      const file = JSON.parse(rawText) as StaticChapterTranslationFile;
      if (file?.bookId !== bookId || file.chapterId !== chapterId ||
          file.targetLanguage !== targetLanguage || !Array.isArray(file.records) ||
          file.records.length !== entry.verseCount ||
          file.records.some(r => r.targetLanguage !== targetLanguage) ||
          new Set(file.records.map(r => r.verseId)).size !== file.records.length) return null;
      // Both exporter schemas refer to the SHA-256 of the trimmed Sanskrit source.
      for (const record of file.records) {
        if (record.sourceHash && record.sourceContentHash && record.sourceHash !== record.sourceContentHash) return null;
        const hash = record.sourceHash || record.sourceContentHash;
        if (!hash || !/^[a-f0-9]{64}$/i.test(hash)) return null;
        record.sourceHash = hash.toLowerCase();
        record.verseId = String(record.verseId);
      }
      if (new Set(file.records.map(r => r.verseId)).size !== file.records.length) return null;
      const validated = { ...file, verifiedSha256: true };
      if (chapterMemoryCache.size >= 12) chapterMemoryCache.delete(chapterMemoryCache.keys().next().value!);
      chapterMemoryCache.set(key, validated);
      if (stored !== rawText) writeStorage(key, rawText);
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
