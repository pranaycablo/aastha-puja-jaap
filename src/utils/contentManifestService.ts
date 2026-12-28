/**
 * contentManifestService.ts
 * Lightweight cached version & SHA-256 manifest client for on-demand GitHub content delivery.
 * - Never downloads the full manifest on every page open (6-hour cache TTL).
 * - Never changes the existing repository or branch (`pranaycablo/aastha-puja-jaap`, `main`).
 */

export const GITHUB_CONTENT_REPO_BASE =
  'https://raw.githubusercontent.com/pranaycablo/aastha-puja-jaap/main';
const VERSION_URL = `${GITHUB_CONTENT_REPO_BASE}/public/data/content-version.json`;
const MANIFEST_URL = `${GITHUB_CONTENT_REPO_BASE}/public/data/content-manifest.json`;
const VERSION_CACHE_KEY = 'aastha_content_version_cache_v1';
const MANIFEST_CACHE_KEY = 'aastha_content_manifest_cache_v1';
const REFRESH_INTERVAL_MS = 6 * 60 * 60 * 1000; // 6 hours

export interface ChapterManifestEntry {
  contentId: string;
  chapterNum: number;
  path: string;
  sizeBytes: number;
  sha256: string;
  version: string;
  language: string;
  status: 'available' | 'empty';
}

export interface BookManifestEntry {
  contentId: string;
  title: string;
  category: string;
  language: string;
  indexPath: string;
  chapterCount: number;
  chapters: ChapterManifestEntry[];
}

export interface ContentManifest {
  translationIndexSha256?: string;
  schemaVersion: number;
  repository: string;
  branch: string;
  rawBaseUrl: string;
  generatedAt: string;
  summary: {
    totalBooks: number;
    totalChapterFiles: number;
    totalBytes: number;
  };
  books: BookManifestEntry[];
}

export interface ContentVersionInfo {
  manifestVersion: string;
  manifestSha256: string;
  totalBooks: number;
  totalChapterFiles: number;
  totalBytes: number;
  updatedAt: string;
  manifestPath: string;
}

export function isSafeContentId(id: string): boolean {
  return /^[a-z0-9_-]+$/i.test(id) && !id.includes('..') && !id.includes('/') && !id.includes('\\');
}

export async function sha256Hex(input: string): Promise<string | null> {
  try {
    if (typeof crypto === 'undefined' || !crypto.subtle) return null;
    const bytes = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return null;
  }
}

let memory: ContentManifest | null = null;
function validIndex(m: ContentManifest): boolean {
  return m?.schemaVersion === 1 && Array.isArray(m.books) && m.books.length > 0 &&
    m.books.length === m.summary?.totalBooks &&
    new Set(m.books.map(b => b.contentId)).size === m.books.length &&
    m.books.every(b => isSafeContentId(b.contentId) && typeof b.title === 'string' &&
      Array.isArray(b.chapters) && b.chapters.length === b.chapterCount &&
      b.chapters.every((c, i) => Number.isSafeInteger(c.chapterNum) &&
        c.chapterNum > (i ? b.chapters[i-1].chapterNum : 0) && /^[a-f0-9]{64}$/.test(c.sha256))) &&
    m.books.reduce((n,b) => n + b.chapters.length,0) === m.summary.totalChapterFiles;
}

export function getCachedManifest(): ContentManifest | null {
  try {
    if (memory) return memory;
    const raw = localStorage.getItem(MANIFEST_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { fetchedAt: number; data: ContentManifest };
    if (validIndex(parsed.data)) {
      return memory = parsed.data;
    }
    return null;
  } catch {
    return null;
  }
}

export async function loadBundledCatalog(): Promise<ContentManifest | null> {
  if (getCachedManifest()) return memory;
  try {
    const res = await fetch('/data/content-manifest.json');
    if (res.ok) {
      const data = await res.json();
      if (!memory && validIndex(data)) memory = data;
    }
  } catch { /* Older installations still have the embedded canon. */ }
  return memory;
}

let inFlightRefreshPromise: Promise<ContentManifest | null> | null = null;
const MAX_VERSION_BYTES = 16 * 1024;
const MAX_MANIFEST_BYTES = 8 * 1024 * 1024;

export async function refreshManifestIfStale(force = false): Promise<ContentManifest | null> {
  if (inFlightRefreshPromise) return inFlightRefreshPromise;
  inFlightRefreshPromise = (async () => {
    try {
      let rawMeta = localStorage.getItem(VERSION_CACHE_KEY);
      if (rawMeta) {
        try { JSON.parse(rawMeta); } catch { rawMeta = null; }
      }
      const cachedVersion = rawMeta
        ? (JSON.parse(rawMeta) as { fetchedAt: number; data: ContentVersionInfo })
        : null;

      if (!force && cachedVersion && getCachedManifest() && Date.now() - cachedVersion.fetchedAt < REFRESH_INTERVAL_MS) {
        return getCachedManifest();
      }

      const verCtrl = new AbortController();
      const verTimer = setTimeout(() => verCtrl.abort(), 8000);
      let remoteVersion: ContentVersionInfo | null = null;
      try {
        const vRes = await fetch(VERSION_URL, { signal: verCtrl.signal, cache: 'no-cache' });
        const vCt = (vRes.headers.get('content-type') || '').toLowerCase();
        if (vRes.ok && !vCt.includes('text/html')) {
          const vText = await vRes.text();
          if (vText.length <= MAX_VERSION_BYTES) {
            remoteVersion = JSON.parse(vText) as ContentVersionInfo;
          }
        }
      } finally {
        clearTimeout(verTimer);
      }

      if (!remoteVersion) {
        return getCachedManifest();
      }

      const existingManifest = getCachedManifest();
      if (
        !force &&
        existingManifest &&
        cachedVersion?.data?.manifestSha256 === remoteVersion.manifestSha256
      ) {
        localStorage.setItem(
          VERSION_CACHE_KEY,
          JSON.stringify({ fetchedAt: Date.now(), data: remoteVersion })
        );
        return existingManifest;
      }

      const manCtrl = new AbortController();
      const manTimer = setTimeout(() => manCtrl.abort(), 15000);
      try {
        const mRes = await fetch(MANIFEST_URL, { signal: manCtrl.signal, cache: 'no-cache' });
        const mCt = (mRes.headers.get('content-type') || '').toLowerCase();
        if (!mRes.ok || mCt.includes('text/html')) return existingManifest;
        const manifestText = await mRes.text();
        if (manifestText.length > MAX_MANIFEST_BYTES) return existingManifest;
        const digest = await sha256Hex(manifestText);
        if (!digest || digest !== remoteVersion.manifestSha256) {
          console.warn('[contentManifestService] Manifest SHA-256 mismatch — keeping cached manifest');
          return existingManifest;
        }
        const manifest = JSON.parse(manifestText) as ContentManifest;
        if (!validIndex(manifest) || manifest.summary.totalBooks !== remoteVersion.totalBooks ||
            manifest.summary.totalChapterFiles !== remoteVersion.totalChapterFiles) return existingManifest;
        memory = manifest;
        // Never mark the version as current before its catalog is durable.
        try {
          localStorage.setItem(MANIFEST_CACHE_KEY, JSON.stringify({ fetchedAt: Date.now(), data: manifest }));
          localStorage.setItem(VERSION_CACHE_KEY, JSON.stringify({ fetchedAt: Date.now(), data: remoteVersion }));
        } catch { /* Keep the verified index in memory if storage is full. */ }
        return manifest;
      } finally {
        clearTimeout(manTimer);
      }
    } catch {
      return getCachedManifest();
    }
  })().finally(() => { inFlightRefreshPromise = null; });
  return inFlightRefreshPromise;
}

export function getChapterManifestEntry(
  bookId: string,
  chapterNum: number
): ChapterManifestEntry | null {
  const manifest = getCachedManifest();
  if (!manifest) return null;
  const book = manifest.books.find((b) => b.contentId === bookId);
  if (!book) return null;
  return book.chapters.find((c) => c.chapterNum === chapterNum) || null;
}
