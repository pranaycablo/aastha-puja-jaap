#!/usr/bin/env node
/**
 * scripts/export-translation-pilot.mjs
 * Reproducible zero-cost exporter for GitHub static versioned translation packs.
 * Exports ALL 18 chapters of gita_complete (hi & en) from existing authentic corpus.
 * Never invents verses or translations; never calls paid APIs.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const OUT_ROOT = path.join(ROOT, 'public', 'data', 'translations');
const BOOK_ID = 'gita_complete';
const BOOK_DIR = path.join(ROOT, 'public', 'data', 'scriptures', BOOK_ID);

function sha256(str) {
  return crypto.createHash('sha256').update(str, 'utf8').digest('hex');
}

function extractVerses(chapter) {
  const verses = [];
  if (Array.isArray(chapter.sections)) {
    for (const sec of chapter.sections) {
      if (Array.isArray(sec.verses)) verses.push(...sec.verses);
    }
  } else if (Array.isArray(chapter.verses)) {
    verses.push(...chapter.verses);
  } else if (Array.isArray(chapter.shlokas)) {
    verses.push(...chapter.shlokas);
  }
  return verses;
}

function main() {
  if (!fs.existsSync(BOOK_DIR)) {
    console.error('❌ Missing book dir:', BOOK_DIR);
    process.exit(1);
  }
  const chapterFiles = fs.readdirSync(BOOK_DIR)
    .filter((f) => /^chapter_\d+\.json$/.test(f))
    .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));

  const manifestEntries = [];
  const totals = { hi: { chapters: 0, verses: 0, missing: 0 }, en: { chapters: 0, verses: 0, missing: 0 } };

  for (const file of chapterFiles) {
    const chapterId = file.replace(/\.json$/, '');
    const raw = fs.readFileSync(path.join(BOOK_DIR, file), 'utf8');
    const chapter = JSON.parse(raw);
    const verses = extractVerses(chapter);

    for (const lang of ['hi', 'en']) {
      const records = [];
      let missing = 0;
      for (let i = 0; i < verses.length; i++) {
        const v = verses[i];
        const original = String(v.sanskrit || v.text || '').trim();
        const meaning = String(lang === 'hi' ? (v.hindi || v.meaningHi || '') : (v.english || v.meaningEn || '')).trim();
        if (!meaning) missing++;
        records.push({
          verseId: String(v.shlokaNum || v.id || i + 1),
          sourceHash: sha256(original),
          targetLanguage: lang,
          translatedMeaning: meaning,
          sourceEdition: chapter.sourceEdition || 'public_domain_gita_corpus',
          translationVersion: '1.0.0',
          reviewState: meaning ? 'SOURCE_BACKED_HUMAN_REVIEW_REQUIRED' : 'MISSING'
        });
      }

      const payload = JSON.stringify({
        schemaVersion: '1.0.0',
        bookId: BOOK_ID,
        chapterId,
        targetLanguage: lang,
        translationVersion: '1.0.0',
        sourceChapterSha256: sha256(raw),
        verseCount: records.length,
        missingCount: missing,
        generatedAt: '2026-12-26',
        provenance: 'exported_from_local_public_domain_corpus_zero_paid_api',
        records
      }, null, 2);

      const outDir = path.join(OUT_ROOT, lang, BOOK_ID);
      fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(path.join(outDir, file), payload, 'utf8');

      totals[lang].chapters++;
      totals[lang].verses += records.length;
      totals[lang].missing += missing;

      manifestEntries.push({
        bookId: BOOK_ID,
        chapterId,
        targetLanguage: lang,
        path: `public/data/translations/${lang}/${BOOK_ID}/${file}`,
        sha256: sha256(payload),
        bytes: Buffer.byteLength(payload, 'utf8'),
        verseCount: records.length,
        missingCount: missing,
        translationVersion: '1.0.0',
        reviewState: 'SOURCE_BACKED_HUMAN_REVIEW_REQUIRED'
      });
    }
  }

  const manifest = {
    schemaVersion: '1.0.0',
    pilotScope: `gita_complete (${chapterFiles.length} chapters, hi & en)`,
    costGuarantee: 'zero_paid_api_local_export',
    coverage: totals,
    entries: manifestEntries
  };
  fs.writeFileSync(path.join(OUT_ROOT, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`✅ Exported ${manifestEntries.length} static translation files for ${BOOK_ID}:`);
  console.log(`  - hi: ${totals.hi.chapters} chapters, ${totals.hi.verses} verses (${totals.hi.missing} missing)`);
  console.log(`  - en: ${totals.en.chapters} chapters, ${totals.en.verses} verses (${totals.en.missing} missing)`);
}

main();
