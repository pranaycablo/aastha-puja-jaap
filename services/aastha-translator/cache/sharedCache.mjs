import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_STORE_DIR = path.join(__dirname, 'store');

export function sha256Short(text) {
  return crypto.createHash('sha256').update(String(text || ''), 'utf8').digest('hex').slice(0, 16);
}

export function buildCacheKey({
  bookId,
  chapterId,
  verseId,
  sourceLanguage = 'sa',
  targetLanguage,
  sourceContentHash,
  modelVersion = 'indictrans2-v1',
  glossaryVersion = '1.0.0',
  translationVersion = '1'
}) {
  return [
    bookId,
    chapterId,
    verseId,
    sourceLanguage,
    targetLanguage,
    sourceContentHash,
    modelVersion,
    glossaryVersion,
    translationVersion
  ].join(':');
}

export class SharedTranslationCache {
  constructor(storeDir = DEFAULT_STORE_DIR) {
    this.storeDir = storeDir;
    fs.mkdirSync(this.storeDir, { recursive: true });
    this.memory = new Map();
    this.stats = { hits: 0, misses: 0, writes: 0, staleInvalidated: 0 };
  }

  _filePath(targetLanguage, bookId) {
    const safeLang = String(targetLanguage).replace(/[^a-z]/gi, '').toLowerCase();
    const safeBook = String(bookId).replace(/[^a-z0-9_-]/gi, '');
    return path.join(this.storeDir, safeLang, `${safeBook}.json`);
  }

  _loadBook(targetLanguage, bookId) {
    const fp = this._filePath(targetLanguage, bookId);
    if (!fs.existsSync(fp)) return {};
    try {
      return JSON.parse(fs.readFileSync(fp, 'utf8'));
    } catch {
      return {};
    }
  }

  _saveBookAtomic(targetLanguage, bookId, obj) {
    const fp = this._filePath(targetLanguage, bookId);
    fs.mkdirSync(path.dirname(fp), { recursive: true });
    const tmp = `${fp}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(obj, null, 2) + '\n', 'utf8');
    fs.renameSync(tmp, fp);
  }

  get(params) {
    const key = buildCacheKey(params);
    if (this.memory.has(key)) {
      this.stats.hits++;
      return this.memory.get(key);
    }

    const bookData = this._loadBook(params.targetLanguage, params.bookId);
    const entry = bookData[key];
    if (entry) {
      // Explicit source hash integrity check (stale invalidation)
      if (entry.sourceContentHash !== params.sourceContentHash) {
        this.stats.staleInvalidated++;
        this.stats.misses++;
        return null;
      }
      this.memory.set(key, entry);
      this.stats.hits++;
      return entry;
    }

    // Track if same verse existed with a different source hash
    const prefix = `${params.bookId}:${params.chapterId}:${params.verseId}:${params.sourceLanguage}:${params.targetLanguage}:`;
    const hasStale = Object.keys(bookData).some((k) => k.startsWith(prefix) && k !== key);
    if (hasStale) this.stats.staleInvalidated++;

    this.stats.misses++;
    return null;
  }

  set(params, record) {
    const key = buildCacheKey(params);
    const enriched = {
      ...record,
      cacheKey: key,
      bookId: params.bookId,
      chapterId: params.chapterId,
      verseId: params.verseId,
      sourceLanguage: params.sourceLanguage || 'sa',
      targetLanguage: params.targetLanguage,
      sourceContentHash: params.sourceContentHash,
      modelVersion: params.modelVersion,
      glossaryVersion: params.glossaryVersion,
      translationVersion: params.translationVersion,
      cachedAt: new Date().toISOString()
    };

    const bookData = this._loadBook(params.targetLanguage, params.bookId);
    bookData[key] = enriched;
    this._saveBookAtomic(params.targetLanguage, params.bookId, bookData);
    this.memory.set(key, enriched);
    this.stats.writes++;
    return enriched;
  }

  getStats() {
    const byLanguage = {};
    let totalEntries = 0;
    if (fs.existsSync(this.storeDir)) {
      for (const lang of fs.readdirSync(this.storeDir)) {
        const lDir = path.join(this.storeDir, lang);
        if (!fs.statSync(lDir).isDirectory()) continue;
        let langCount = 0;
        for (const f of fs.readdirSync(lDir)) {
          if (!f.endsWith('.json')) continue;
          try {
            const j = JSON.parse(fs.readFileSync(path.join(lDir, f), 'utf8'));
            langCount += Object.keys(j).length;
          } catch {}
        }
        byLanguage[lang] = langCount;
        totalEntries += langCount;
      }
    }
    return {
      ...this.stats,
      memoryEntries: this.memory.size,
      totalEntries,
      byLanguage
    };
  }

  exportToPublic(publicTranslationsDir, allowedStatuses = ['SOURCE_VERIFIED', 'HUMAN_REVIEWED', 'MACHINE_TRANSLATED_UNVERIFIED']) {
    let exportedFiles = 0;
    let exportedEntries = 0;
    if (!fs.existsSync(this.storeDir)) return { exportedFiles, exportedEntries };

    for (const lang of fs.readdirSync(this.storeDir)) {
      const lDir = path.join(this.storeDir, lang);
      if (!fs.statSync(lDir).isDirectory()) continue;
      for (const f of fs.readdirSync(lDir)) {
        if (!f.endsWith('.json')) continue;
        const bookData = JSON.parse(fs.readFileSync(path.join(lDir, f), 'utf8'));
        const filtered = {};
        for (const [k, v] of Object.entries(bookData)) {
          if (v && allowedStatuses.includes(v.verificationStatus)) {
            filtered[k] = v;
            exportedEntries++;
          }
        }
        if (Object.keys(filtered).length > 0) {
          const outPath = path.join(publicTranslationsDir, lang, f);
          fs.mkdirSync(path.dirname(outPath), { recursive: true });
          const tmp = `${outPath}.tmp`;
          fs.writeFileSync(tmp, JSON.stringify({
            schemaVersion: '1.0.0',
            targetLanguage: lang,
            bookId: f.replace(/\.json$/, ''),
            exportedAt: new Date().toISOString(),
            entries: filtered
          }, null, 2) + '\n', 'utf8');
          fs.renameSync(tmp, outPath);
          exportedFiles++;
        }
      }
    }
    return { exportedFiles, exportedEntries };
  }
}
