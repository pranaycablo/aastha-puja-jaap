import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const SCRIPTURES_DIR = path.join(ROOT, 'public', 'data', 'scriptures');
const OUT_MANIFEST = path.join(ROOT, 'public', 'data', 'content-manifest.json');
const OUT_VERSION = path.join(ROOT, 'public', 'data', 'content-version.json');

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

const books = [];
let totalFiles = 0;
let totalBytes = 0;

const bookDirs = fs
  .readdirSync(SCRIPTURES_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

for (const bookId of bookDirs) {
  const bookPath = path.join(SCRIPTURES_DIR, bookId);
  const files = fs.readdirSync(bookPath);
  const indexPath = path.join(bookPath, 'index.json');
  let title = bookId;
  let category = 'scripture';
  let language = 'sa-hi';

  if (files.includes('index.json')) {
    try {
      const idx = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
      title = idx.titleHi || idx.title || bookId;
      category = idx.category || 'scripture';
      language = idx.language || 'sa-hi';
    } catch {
      // keep defaults
    }
  }

  const chapters = [];
  for (const f of files) {
    const m = f.match(/^chapter_(\d+)\.json$/);
    if (!m) continue;
    const chapterNum = parseInt(m[1], 10);
    const fullPath = path.join(bookPath, f);
    const rawBuf = fs.readFileSync(fullPath);
    const lfText = rawBuf.toString('utf8').replace(/\r\n/g, '\n');
    const buf = Buffer.from(lfText, 'utf8');
    const digest = sha256(buf);
    totalFiles += 1;
    totalBytes += buf.length;

    chapters.push({
      contentId: `${bookId}:chapter:${chapterNum}`,
      chapterNum,
      path: `public/data/scriptures/${bookId}/${f}`,
      sizeBytes: buf.length,
      sha256: digest,
      version: '1.0.0',
      language,
      status: buf.length > 0 ? 'available' : 'empty',
    });
  }
  chapters.sort((a, b) => a.chapterNum - b.chapterNum);

  books.push({
    contentId: bookId,
    title,
    category,
    language,
    indexPath: `public/data/scriptures/${bookId}/index.json`,
    chapterCount: chapters.length,
    chapters,
  });
}

const manifest = {
  schemaVersion: 1,
  translationIndexSha256: sha256(fs.readFileSync(path.join(ROOT, 'public/data/translations/manifest.json'), 'utf8').replace(/\r\n/g, '\n')),
  repository: 'pranaycablo/aastha-puja-jaap',
  branch: 'main',
  rawBaseUrl: 'https://raw.githubusercontent.com/pranaycablo/aastha-puja-jaap/main',
  generatedAt: new Date().toISOString(),
  summary: {
    totalBooks: books.length,
    totalChapterFiles: totalFiles,
    totalBytes,
  },
  books,
};

const manifestJson = JSON.stringify(manifest);
const manifestHash = sha256(Buffer.from(manifestJson, 'utf8'));
fs.writeFileSync(OUT_MANIFEST, manifestJson, 'utf8');

const versionInfo = {
  manifestVersion: '1.0.0',
  manifestSha256: manifestHash,
  totalBooks: books.length,
  totalChapterFiles: totalFiles,
  totalBytes,
  updatedAt: manifest.generatedAt,
  manifestPath: 'public/data/content-manifest.json',
};
fs.writeFileSync(OUT_VERSION, JSON.stringify(versionInfo, null, 2), 'utf8');

console.log(`Generated ${OUT_MANIFEST} (${manifestJson.length} bytes)`);
console.log(`Generated ${OUT_VERSION} (sha256=${manifestHash.slice(0, 16)}...)`);
console.log(`Indexed ${books.length} books, ${totalFiles} chapters, ${(totalBytes / (1024 * 1024)).toFixed(2)} MB`);
