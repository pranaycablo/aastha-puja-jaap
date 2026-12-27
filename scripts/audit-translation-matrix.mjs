/**
 * scripts/audit-translation-matrix.mjs
 * Scans all 77 scriptures in `public/data/scriptures/` and all 16 supported languages
 * against `public/data/translations/manifest.json`.
 * Outputs `audit_reports/blocker_closure/SCRIPTURE_77x16_COVERAGE_MATRIX.csv`.
 */
import fs from 'node:fs';
import path from 'node:path';

const ALL_16_LANGS = ['hi', 'en', 'sa', 'bn', 'as', 'ne', 'mai', 'kok', 'mr', 'gu', 'pa', 'ta', 'te', 'kn', 'ml', 'or'];
const scripturesDir = path.resolve('public/data/scriptures');
const manifestPath = path.resolve('public/data/translations/manifest.json');
const outPath = path.resolve('audit_reports/blocker_closure/SCRIPTURE_77x16_COVERAGE_MATRIX.csv');

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const bookDirs = fs
  .readdirSync(scripturesDir)
  .filter((name) => fs.statSync(path.join(scripturesDir, name)).isDirectory())
  .sort();

// Build bookId -> lang -> { chapters, verses } map
const staticIndex = new Map();
for (const entry of manifest.entries || []) {
  const key = `${entry.bookId}::${entry.targetLanguage}`;
  const prev = staticIndex.get(key) || { chapters: 0, verses: 0 };
  prev.chapters += 1;
  prev.verses += Number(entry.verseCount || 0);
  staticIndex.set(key, prev);
}

const rows = [['bookId', 'sourceChapters', ...ALL_16_LANGS.map((l) => `${l}_chapters`)].join(',')];
let totalSourceChapters = 0;

for (const bookId of bookDirs) {
  const full = path.join(scripturesDir, bookId);
  const chFiles = fs.readdirSync(full).filter((f) => /^chapter_\d+\.json$/i.test(f));
  totalSourceChapters += chFiles.length;
  const counts = ALL_16_LANGS.map((l) => {
    const hit = staticIndex.get(`${bookId}::${l}`);
    return hit ? `${hit.chapters}` : '0';
  });
  rows.push([bookId, String(chFiles.length), ...counts].join(','));
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, rows.join('\n') + '\n', 'utf8');
console.log(`MATRIX_SAVED=${outPath}`);
console.log(`TOTAL_BOOKS=${bookDirs.length} TOTAL_SOURCE_CHAPTERS=${totalSourceChapters} STATIC_PACK_ENTRIES=${(manifest.entries || []).length}`);
