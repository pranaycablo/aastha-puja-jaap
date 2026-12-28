import { ScriptureChapter } from '../data/grandScriptureCanonData';
import { fetchChapterFromWikisource } from './wikisourceScriptureLoader';
import {
  GITHUB_CONTENT_REPO_BASE,
  getChapterManifestEntry,
  isSafeContentId,
  refreshManifestIfStale,
  sha256Hex
} from './contentManifestService';

const GITHUB_RAW_BASE = `${GITHUB_CONTENT_REPO_BASE}/public/data/scriptures`;
const MEMORY_CACHE = new Map<string, ScriptureChapter>();
const IN_FLIGHT_CHAPTERS = new Map<string, Promise<ScriptureChapter>>();
const MAX_MEMORY_CHAPTERS = 2; // Prevent OOM on low-RAM Android devices for 4-7 MB chapters
const MAX_CHAPTER_BYTES = 12 * 1024 * 1024; // 12 MB remote safety cap
const IDB_NAME = 'aastha_scriptures_db';
const IDB_STORE = 'chapters';
const CACHE_META_KEY = 'aastha_content_cache_meta_v1';
let sharedScriptureDbPromise: Promise<IDBDatabase | null> | null = null;

export interface CachedContentMeta {
  contentId: string;
  contentType: 'scripture_chapter';
  repoPath: string;
  version: string;
  downloadedAt: string;
  sizeBytes: number;
  sha256: string | null;
  status: 'valid' | 'corrupted';
}

function recordCacheMeta(meta: CachedContentMeta): void {
  try {
    const raw = localStorage.getItem(CACHE_META_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, CachedContentMeta>) : {};
    map[meta.contentId] = meta;
    localStorage.setItem(CACHE_META_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota issues for metadata
  }
}

function openScriptureIDB(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (sharedScriptureDbPromise) return sharedScriptureDbPromise;
  sharedScriptureDbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        sharedScriptureDbPromise = null;
        resolve(null);
      };
    } catch {
      sharedScriptureDbPromise = null;
      resolve(null);
    }
  });
  return sharedScriptureDbPromise;
}

async function idbGet(key: string): Promise<ScriptureChapter | null> {
  const db = await openScriptureIDB();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve((req.result as ScriptureChapter) || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbSet(key: string, val: ScriptureChapter): Promise<void> {
  const db = await openScriptureIDB();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(val, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

function setMemoryCache(key: string, chapter: ScriptureChapter): void {
  if (MEMORY_CACHE.has(key)) {
    MEMORY_CACHE.delete(key);
  } else if (MEMORY_CACHE.size >= MAX_MEMORY_CHAPTERS) {
    const oldestKey = MEMORY_CACHE.keys().next().value;
    if (oldestKey) MEMORY_CACHE.delete(oldestKey);
  }
  MEMORY_CACHE.set(key, chapter);
}

export class CloudScriptureLoader {
  private getCacheKey(bookId: string, chapterNum: number): string {
    return `aastha_cloud_scripture_v3_${bookId}_ch_${chapterNum}`;
  }

  public getCachedChapter(bookId: string, chapterNum: number): ScriptureChapter | null {
    const key = this.getCacheKey(bookId, chapterNum);
    if (MEMORY_CACHE.has(key)) {
      const hit = MEMORY_CACHE.get(key)!;
      setMemoryCache(key, hit); // True LRU refresh on hit
      return hit;
    }
    try {
      const stored = localStorage.getItem(key);
      if (stored) {
        const parsed = JSON.parse(stored) as ScriptureChapter;
        if (parsed && Array.isArray(parsed.sections) && parsed.sections.length > 0) {
          setMemoryCache(key, parsed);
          return parsed;
        }
        localStorage.removeItem(key);
      }
    } catch {
      try {
        localStorage.removeItem(key);
      } catch {}
    }
    return null;
  }

  public saveToCache(bookId: string, chapterNum: number, chapter: ScriptureChapter): void {
    const key = this.getCacheKey(bookId, chapterNum);
    setMemoryCache(key, chapter);
    // Persist large chapters (5-7 MB) in IndexedDB so localStorage 5MB limit never fails
    idbSet(key, chapter).catch(() => {});
    // Avoid synchronous JSON.stringify of multi-MB chapters (e.g. Mahabharata 7MB)
    const estVerses = chapter.sections.reduce(
      (acc, sec) => acc + (Array.isArray(sec.verses) ? sec.verses.length : 0),
      0
    );
    if (estVerses > 0 && estVerses <= 400) {
      try {
        const raw = JSON.stringify(chapter);
        if (raw.length < 1_000_000) {
          localStorage.setItem(key, raw);
        }
      } catch {}
    }
  }

  /**
   * Load chapter with 0ms local-first priority:
   * Memory -> IndexedDB/LocalStorage -> Local bundled asset -> GitHub Raw CDN -> Wikisource
   */
  public async loadChapter(
    bookId: string,
    chapterNum: number,
    bundledFallback?: ScriptureChapter
  ): Promise<ScriptureChapter> {
    const key = this.getCacheKey(bookId, chapterNum);
    const cached = this.getCachedChapter(bookId, chapterNum);
    const expected = getChapterManifestEntry(bookId, chapterNum)?.sha256;
    if (cached && (!expected || (cached as any).sourceSha256 === expected ||
        (typeof navigator !== 'undefined' && !navigator.onLine))) return cached;
    const flightKey = key + ':' + (expected || 'local');

    const existingFlight = IN_FLIGHT_CHAPTERS.get(flightKey);
    if (existingFlight) return existingFlight;

    const loadPromise = this.fetchAndCacheChapter(key, bookId, chapterNum, bundledFallback).finally(() => {
      IN_FLIGHT_CHAPTERS.delete(flightKey);
    });
    IN_FLIGHT_CHAPTERS.set(flightKey, loadPromise);
    return loadPromise;
  }

  private async fetchAndCacheChapter(
    key: string,
    bookId: string,
    chapterNum: number,
    bundledFallback?: ScriptureChapter
  ): Promise<ScriptureChapter> {
    if (!isSafeContentId(bookId) || !Number.isInteger(chapterNum) || chapterNum < 1) {
      throw new Error('अमान्य ग्रंथ या अध्याय पहचानकर्ता (Invalid content ID)।');
    }

    // Lazily refresh SHA-256 manifest (6h TTL, non-blocking) so integrity verification stays active
    refreshManifestIfStale().catch(() => {});

    const manifestEntry = getChapterManifestEntry(bookId, chapterNum);
    const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine;
    const idbCached = this.getCachedChapter(bookId, chapterNum) || await idbGet(key);
    const isCacheFresh =
      !manifestEntry?.sha256 ||
      (idbCached as any)?.sourceSha256 === manifestEntry.sha256;

    if (idbCached && Array.isArray(idbCached.sections) && idbCached.sections.length > 0 && (isCacheFresh || !isOnline)) {
      setMemoryCache(key, idbCached);
      return idbCached;
    }

    const localUrl = `/data/scriptures/${bookId}/chapter_${chapterNum}.json`;
    const githubUrl = `${GITHUB_RAW_BASE}/${bookId}/chapter_${chapterNum}.json`;

    const fetchFromGitHub = async (): Promise<Response | null> => {
      const delays = [0, 800];
      for (let attempt = 0; attempt < delays.length; attempt++) {
        if (delays[attempt] > 0) {
          await new Promise((r) => setTimeout(r, delays[attempt]));
        }
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 20000);
        try {
          const res = await fetch(githubUrl, {
            signal: controller.signal,
            cache: 'no-cache'
          }).catch(() => null);
          if (!res) continue;
          if (res.ok) return res;
          // Do not blindly retry permanent 404 or rate-limit 403
          if (res.status === 404 || res.status === 403) {
            return null;
          }
        } finally {
          clearTimeout(timeoutId);
        }
      }
      return null;
    };

    try {
      // Check local bundled APK/public asset FIRST (0ms instant load), verifying JSON content-type
      // so SPA fallback index.html (200 OK text/html) never skips GitHub/Wikisource!
      let response: Response | null = await fetch(localUrl).catch(() => null);
      let localDigest: string | null = null;
      if (isOnline && manifestEntry && response?.ok) {
        const localText = await response.text();
        localDigest = await sha256Hex(localText.replace(/\r\n/g, '\n'));
        response = localDigest === manifestEntry.sha256
          ? new Response(localText, {headers: {'content-type':'application/json'}}) : null;
      }
      const localCt = response?.headers.get('content-type') || '';
      if ((!response || !response.ok || localCt.includes('text/html')) && isOnline) {
        localDigest = null;
        response = await fetchFromGitHub();
      }

      if (response && response.ok) {
        const ct = response.headers.get('content-type') || '';
        const contentLen = Number(response.headers.get('content-length') || '0');
        if (!ct.includes('text/html') && (!contentLen || contentLen <= MAX_CHAPTER_BYTES)) {
          const rawText = await response.text();
          const utf8Bytes = new TextEncoder().encode(rawText).byteLength;
          let rawParsed: Record<string, any> | null = null;
          if (utf8Bytes <= MAX_CHAPTER_BYTES) {
            const manifestEntry = getChapterManifestEntry(bookId, chapterNum);
            const normalizedForHash = rawText.replace(/\r\n/g, '\n');
            const computedHash = manifestEntry?.sha256 ? localDigest ?? await sha256Hex(normalizedForHash) : null;
            if (manifestEntry?.sha256 && computedHash !== manifestEntry.sha256) {
              console.warn(`[cloudScriptureLoader] SHA-256 mismatch for ${bookId} ch ${chapterNum}`);
              throw new Error('CONTENT_INTEGRITY_MISMATCH');
            }
            try {
              rawParsed = JSON.parse(rawText) as Record<string, any>;
            } catch {
              rawParsed = null;
            }
            let chapterData: ScriptureChapter | null = null;
            if (rawParsed && Array.isArray(rawParsed.sections) && rawParsed.sections.length > 0) {
              chapterData = rawParsed as ScriptureChapter;
            } else if (rawParsed && Array.isArray(rawParsed.shlokas) && rawParsed.shlokas.length > 0) {
              const titleHi = rawParsed.titleHi || `अध्याय ${chapterNum}`;
              const titleEn = rawParsed.titleEn || `Chapter ${chapterNum}`;
              const verses = rawParsed.shlokas.map((s: any, idx: number) => ({
                shlokaNum: Number(s.shlokaNum || idx + 1),
                sanskrit: String(s.sanskrit || ''),
                hindi: String(s.hindi || ''),
                english: String(s.english || '')
              }));
              chapterData = {
                chapterIndex: Number(rawParsed.chapterNum || rawParsed.chapterIndex || chapterNum),
                chapterTitleHi: titleHi,
                chapterTitleEn: titleEn,
                totalVersesText: `${verses.length} श्लोक`,
                sections: [
                  {
                    sectionIndex: 1,
                    verseRange: `श्लोक 1 – ${verses.length}`,
                    sectionTitleHi: titleHi,
                    sectionTitleEn: titleEn,
                    tattvaBodhaHi: rawParsed.sourceLicense
                      ? `स्रोत: ${rawParsed.source || 'sa.wikisource.org'} (${rawParsed.sourceLicense})`
                      : 'प्रामाणिक संस्कृत मूल पाठ',
                    tattvaBodhaEn: rawParsed.sourceLicense
                      ? `Source: ${rawParsed.source || 'sa.wikisource.org'} (${rawParsed.sourceLicense})`
                      : 'Authentic Sanskrit source text',
                    verses
                  }
                ]
              };
            }
            if (chapterData && Array.isArray(chapterData.sections) && chapterData.sections.length > 0) {
              if (computedHash) Object.assign(chapterData, { sourceSha256: computedHash });
              if (getChapterManifestEntry(bookId, chapterNum)?.sha256 !== manifestEntry?.sha256)
                throw new Error('CONTENT_INTEGRITY_MISMATCH');
              this.saveToCache(bookId, chapterNum, chapterData);
              recordCacheMeta({
                contentId: `${bookId}:chapter:${chapterNum}`,
                contentType: 'scripture_chapter',
                repoPath: `public/data/scriptures/${bookId}/chapter_${chapterNum}.json`,
                version: manifestEntry?.version || '1.0.0',
                downloadedAt: new Date().toISOString(),
                sizeBytes: utf8Bytes,
                sha256: computedHash || null,
                status: 'valid'
              });
              return chapterData;
            }
          }
        }
      }

      if (isOnline && !manifestEntry) {
        const wikisourceChapter = await fetchChapterFromWikisource(bookId, chapterNum);
        if (wikisourceChapter && wikisourceChapter.sections.length > 0) {
          this.saveToCache(bookId, chapterNum, wikisourceChapter);
          return wikisourceChapter;
        }
      }

      // If remote refresh failed for a stale cached chapter, fall back safely to the stale IDB copy
      if (idbCached && Array.isArray(idbCached.sections) && idbCached.sections.length > 0) {
        setMemoryCache(key, idbCached);
        return idbCached;
      }
    } catch (e) {
      if (idbCached?.sections?.length) return idbCached;
      // Never swallow SHA-256 integrity mismatch into a silent fallback
      if (e instanceof Error && e.message === 'CONTENT_INTEGRITY_MISMATCH') {
        throw e;
      }
      console.warn(`Cloud fetch failed for ${bookId} chapter ${chapterNum}:`, e);
    }

    // Return bundled fallback WITHOUT poisoning permanent IndexedDB/localStorage cache
    if (bundledFallback?.sections?.length) {
      return bundledFallback;
    }

    throw new Error(`अध्याय ${chapterNum} लोड नहीं हो सका। कृपया इंटरनेट कनेक्शन जांचें।`);
  }

  public preloadNextChapter(bookId: string, nextChapterNum: number): void {
    if (this.getCachedChapter(bookId, nextChapterNum)) return;
    setTimeout(() => {
      this.loadChapter(bookId, nextChapterNum).catch(() => {});
    }, 1500);
  }
}

export const cloudScriptureLoader = new CloudScriptureLoader();
