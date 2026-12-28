/**
 * src/utils/pdfStorageDb.ts
 * IndexedDB storage for saved Hastrekha / Kundali PDF records (avoids localStorage 5MB QuotaExceededError).
 * Includes automatic one-time migration from legacy localStorage entries and safe in-memory fallback for tests/non-IDB environments.
 */

const DB_NAME = 'aastha_pdf_storage_db';
const DB_VERSION = 1;
const STORE_NAME = 'saved_reports';
const LEGACY_STORAGE_KEY = 'aastha_saved_pdf_reports_v1';
const MAX_RECORDS = 20;

export interface StoredPdfRecord {
  id: number;
  createdAt: number;
  payload: Record<string, unknown>;
}

const memoryFallback = new Map<number, StoredPdfRecord>();

function hasIndexedDb(): boolean {
  return typeof indexedDB !== 'undefined' && indexedDB !== null;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open PDF IndexedDB'));
  });
}

export async function savePdfRecord(record: StoredPdfRecord): Promise<void> {
  if (!hasIndexedDb()) {
    memoryFallback.set(record.id, record);
    if (memoryFallback.size > MAX_RECORDS) {
      const oldest = [...memoryFallback.values()].sort((a, b) => a.createdAt - b.createdAt)[0];
      if (oldest) memoryFallback.delete(oldest.id);
    }
    return;
  }

  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Failed to write PDF record'));
    });

    // Enforce bounded cap
    const all = await listPdfRecords();
    if (all.length > MAX_RECORDS) {
      const toDelete = all.slice(MAX_RECORDS);
      await new Promise<void>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        toDelete.forEach((r) => store.delete(r.id));
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    }
    db.close();
  } catch {
    memoryFallback.set(record.id, record);
  }
}

export async function listPdfRecords(): Promise<StoredPdfRecord[]> {
  if (!hasIndexedDb()) {
    return [...memoryFallback.values()].sort((a, b) => b.createdAt - a.createdAt);
  }

  try {
    const db = await openDb();
    const rows = await new Promise<StoredPdfRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result as StoredPdfRecord[]) || []);
      req.onerror = () => reject(req.error || new Error('Failed to read PDF records'));
    });
    db.close();
    return rows.sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [...memoryFallback.values()].sort((a, b) => b.createdAt - a.createdAt);
  }
}

export async function deletePdfRecord(id: number): Promise<void> {
  memoryFallback.delete(id);
  if (!hasIndexedDb()) return;
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    db.close();
  } catch {
    // Non-fatal
  }
}

export async function clearAllPdfRecords(): Promise<void> {
  memoryFallback.clear();
  if (!hasIndexedDb()) return;
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    db.close();
  } catch {
    // Non-fatal
  }
}

/**
 * One-time safe migration from legacy localStorage saved PDF array into IndexedDB.
 */
export async function migrateLegacyPdfStorage(): Promise<number> {
  if (typeof localStorage === 'undefined') return 0;
  let migrated = 0;
  try {
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return 0;
    for (const item of parsed) {
      if (item && typeof item.id === 'number') {
        await savePdfRecord({
          id: item.id,
          createdAt: item.id,
          payload: item as Record<string, unknown>
        });
        migrated++;
      }
    }
    if (migrated > 0) {
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    }
  } catch {
    // Keep legacy untouched if parse fails
  }
  return migrated;
}

/**
 * Per-book unlock key helper (prevents paying once from unlocking all 72 scriptures).
 */
export function getBookUnlockStorageKey(bookId: string): string {
  const safeId = String(bookId || '').trim().replace(/[^a-zA-Z0-9_-]/g, '_');
  return `unlocked_book_${safeId}`;
}

export function isBookUnlocked(bookId: string): boolean {
  if (!bookId || typeof localStorage === 'undefined') return false;
  try {
    return localStorage.getItem(getBookUnlockStorageKey(bookId)) === 'verified';
  } catch {
    return false;
  }
}

export function markBookUnlocked(bookId: string, token: string): boolean {
  if (!bookId || !token || typeof localStorage === 'undefined') return false;
  try {
    localStorage.setItem(getBookUnlockStorageKey(bookId), 'verified');
    localStorage.setItem(`${getBookUnlockStorageKey(bookId)}_tok`, token);
    return true;
  } catch {
    return false;
  }
}
