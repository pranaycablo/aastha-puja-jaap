import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const version = JSON.parse(fs.readFileSync('public/data/content-version.json'));
const bytes = fs.readFileSync('public/data/content-manifest.json');
assert.equal(hash(bytes), version.manifestSha256, 'Regenerate the manifest and version together');
assert.ok(bytes.length <= 8 * 1024 * 1024, 'Catalog exceeds reader limit');
const manifest = JSON.parse(bytes);
const translations = fs.readFileSync('public/data/translations/manifest.json','utf8').replace(/\r\n/g,'\n');
assert.equal(hash(translations), manifest.translationIndexSha256, 'Regenerate the catalog after translation changes');
const packs = JSON.parse(translations).entries;
const packPaths = new Set();
for (const row of packs) {
  const file = row.path;
  assert.match(file, /^public\/data\/translations\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\/chapter_[0-9]+\.json$/);
  assert.equal(file, ['public/data/translations',row.targetLanguage,row.bookId,row.chapterId+'.json'].join('/'));
  assert.ok(!packPaths.has(file), file);
  packPaths.add(file);
  assert.equal(hash(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')),row.sha256,file);
}
console.log('Verified', packs.length, 'translation packs');
const remaining = new Set(fs.globSync('public/data/scriptures/*/chapter_*.json').map(p=>p.replaceAll('\\','/')));
const books = new Set();
let count = 0;
for (const book of manifest.books) {
  assert.ok(/^[a-z0-9_-]+$/i.test(book.contentId) && !books.has(book.contentId), book.contentId);
  books.add(book.contentId);
  assert.equal(book.chapterCount, book.chapters.length);
  let last = 0;
  for (const c of book.chapters) {
    const file = 'public/data/scriptures/' + book.contentId + '/chapter_' + c.chapterNum + '.json';
    assert.ok(Number.isSafeInteger(c.chapterNum) && c.chapterNum > last && remaining.delete(file), file);
    last = c.chapterNum;
    assert.equal(c.path, file);
    const raw = fs.readFileSync(file, 'utf8').replace(/\r\n/g,'\n');
    assert.equal(hash(raw), c.sha256, file);
    assert.ok(Buffer.byteLength(raw) <= 12 * 1024 * 1024 && c.status === 'available', file);
    const data = JSON.parse(raw);
    assert.ok(data.sections?.length || data.shlokas?.length, file);
    count++;
  }
}
assert.equal(remaining.size, 0, 'Unindexed chapters: ' + [...remaining].slice(0,5).join(', '));
for (const summary of [version, manifest.summary]) {
  assert.equal(summary.totalBooks, books.size);
  assert.equal(summary.totalChapterFiles, count);
}
console.log('Verified', books.size, 'books and', count, 'chapter files');
