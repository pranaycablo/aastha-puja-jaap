/**
 * Cloud Image Loader with Permanent IndexedDB Device Caching
 * Loads temple & deity darshan images from GitHub Raw CDN (or local fallback)
 * and persists them as Blobs in IndexedDB so they remain saved offline on the user's device.
 */

const GITHUB_RAW_BASE = 'https://raw.githubusercontent.com/pranaycablo/aastha-puja-jaap/main/public';
const IDB_NAME = 'aastha_images_db';
const IDB_STORE = 'images';
const MAX_OBJECT_URLS = 60;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB safety limit
const OBJECT_URL_CACHE = new Map<string, string>();
let sharedDbPromise: Promise<IDBDatabase | null> | null = null;

function setBoundedObjectUrl(key: string, url: string): void {
  if (OBJECT_URL_CACHE.has(key)) {
    OBJECT_URL_CACHE.delete(key);
  }
  OBJECT_URL_CACHE.set(key, url);
  while (OBJECT_URL_CACHE.size > MAX_OBJECT_URLS) {
    const oldestKey = OBJECT_URL_CACHE.keys().next().value;
    if (!oldestKey) break;
    const oldUrl = OBJECT_URL_CACHE.get(oldestKey);
    if (oldUrl) {
      try {
        URL.revokeObjectURL(oldUrl);
      } catch {}
    }
    OBJECT_URL_CACHE.delete(oldestKey);
  }
}

function openImagesIDB(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (sharedDbPromise) return sharedDbPromise;
  sharedDbPromise = new Promise((resolve) => {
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
        sharedDbPromise = null;
        resolve(null);
      };
    } catch {
      sharedDbPromise = null;
      resolve(null);
    }
  });
  return sharedDbPromise;
}

async function idbGetBlob(key: string): Promise<Blob | null> {
  const db = await openImagesIDB();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve((req.result as Blob) || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbPutBlob(key: string, blob: Blob): Promise<void> {
  const db = await openImagesIDB();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(blob, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function loadCachedDarshanImage(relativePath: string): Promise<string> {
  if (!relativePath) return '';
  if (relativePath.startsWith('data:') || relativePath.startsWith('blob:') || relativePath.startsWith('https://')) {
    return relativePath;
  }
  // Reject insecure http:// and path traversal (raw, URL-encoded, or double-encoded)
  let decodedPath = relativePath;
  try {
    decodedPath = decodeURIComponent(relativePath);
    decodedPath = decodeURIComponent(decodedPath);
  } catch {
    return '';
  }
  if (
    relativePath.startsWith('http://') ||
    relativePath.includes('..') ||
    relativePath.includes('\\') ||
    decodedPath.includes('..') ||
    decodedPath.includes('\\') ||
    /%2e%2e|%252e|%2f|%5c/i.test(relativePath)
  ) {
    return '';
  }

  const normalized = relativePath.startsWith('/') ? relativePath : `/${relativePath}`;
  if (OBJECT_URL_CACHE.has(normalized)) {
    const existing = OBJECT_URL_CACHE.get(normalized)!;
    setBoundedObjectUrl(normalized, existing);
    return existing;
  }

  // 1. Check permanent device IndexedDB cache first
  const cachedBlob = await idbGetBlob(normalized);
  if (cachedBlob && cachedBlob.size > 0) {
    const objUrl = URL.createObjectURL(cachedBlob);
    setBoundedObjectUrl(normalized, objUrl);
    return objUrl;
  }

  // 2. Fetch from GitHub Raw CDN (or local fallback) and persist to IndexedDB
  const githubUrl = `${GITHUB_RAW_BASE}${normalized}`;
  for (const url of [githubUrl, normalized]) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const res = await fetch(url, { cache: 'force-cache', signal: controller.signal });
      if (!res.ok) continue;
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (ct && !ct.startsWith('image/') && ct !== 'application/octet-stream') {
        continue;
      }
      const blob = await res.blob();
      if (blob.size === 0 || blob.size > MAX_IMAGE_BYTES) continue;
      await idbPutBlob(normalized, blob);
      const objUrl = URL.createObjectURL(blob);
      setBoundedObjectUrl(normalized, objUrl);
      return objUrl;
    } catch {
      // Try next source
    } finally {
      clearTimeout(timer);
    }
  }

  return normalized;
}
