#!/usr/bin/env node
/**
 * scripts/export-translation-pilot.mjs
 * Reproducible zero-cost exporter for GitHub static versioned translation packs.
 * Reads existing authentic corpus chapters ONLY — never invents verses or translations.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const OUT_ROOT = path.join(ROOT, 'public', 'data', 'translations');
const SRC_FILE = path.join(ROOT, 'public', 'data', 'scriptures', 'gita_complete', 'chapter_1.json');

function sha256(str) {
  return crypto.createHash('sha256').update(str, 'utf8').digest('hex');
}

function main() {
  if (!fs.existsSync(SRC_FILE)) {
    console.error('❌ Missing source file:', SRC_FILE);
    process.exit(1);
  }
  const raw = fs.readFileSync(SRC_FILE, 'utf8');
  const chapter = JSON.parse(raw);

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

  const manifestEntries = [];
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
      bookId: 'gita_complete',
      chapterId: 'chapter_1',
      targetLanguage: lang,
      translationVersion: '1.0.0',
      sourceChapterSha256: sha256(raw),
      verseCount: records.length,
      missingCount: missing,
      generatedAt: '2026-12-26',
      provenance: 'exported_from_local_public_domain_corpus_zero_paid_api',
      records
    }, null, 2);

    const outDir = path.join(OUT_ROOT, lang, 'gita_complete');
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, 'chapter_1.json');
    fs.writeFileSync(outPath, payload, 'utf8');

    manifestEntries.push({
      bookId: 'gita_complete',
      chapterId: 'chapter_1',
      targetLanguage: lang,
      path: `public/data/translations/${lang}/gita_complete/chapter_1.json`,
      sha256: sha256(payload),
      bytes: Buffer.byteLength(payload, 'utf8'),
      verseCount: records.length,
      missingCount: missing,
      translationVersion: '1.0.0',
      reviewState: 'SOURCE_BACKED_HUMAN_REVIEW_REQUIRED'
    });
  }

  const manifest = {
    schemaVersion: '1.0.0',
    pilotScope: 'gita_complete/chapter_1 (hi, en)',
    costGuarantee: 'zero_paid_api_local_export',
    entries: manifestEntries
  };
  const manifestPath = path.join(OUT_ROOT, 'manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

  console.log('✅ Exported static translation pilot:');
  for (const e of manifestEntries) {
    console.log(`  - ${e.targetLanguage}: ${e.verseCount} verses (${e.missingCount} missing), ${e.bytes} bytes, sha256=${e.sha256.slice(0, 12)}...`);
  }
}

main();
