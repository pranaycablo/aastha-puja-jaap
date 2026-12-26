/**
 * Unified Autonomous Master Content Pipeline Controller.
 *
 * Supported commands:
 *   node scripts/run-content-pipeline.mjs --all [--max-files=N]
 *   node scripts/run-content-pipeline.mjs --resume [--max-files=N]
 *   node scripts/run-content-pipeline.mjs --status
 *   node scripts/run-content-pipeline.mjs --verify
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const SCRIPTURES_DIR = path.join(ROOT, 'public', 'data', 'scriptures');
const QUEUE_PATH = path.resolve('audit_reports/sanatan_library/MASTER_CONTENT_QUEUE.json');
const DASHBOARD_PATH = path.resolve('audit_reports/sanatan_library/PIPELINE_DASHBOARD.json');

function runNode(scriptPath, args = []) {
  console.log(`\n=== RUN: node ${scriptPath} ${args.join(' ')} ===`);
  execFileSync('node', [scriptPath, ...args], { stdio: 'inherit' });
}

function discoverTranslationQueue() {
  const candidates = [];
  const bookDirs = fs
    .readdirSync(SCRIPTURES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  for (const bookId of bookDirs) {
    const bDir = path.join(SCRIPTURES_DIR, bookId);
    const chFiles = fs
      .readdirSync(bDir)
      .filter((f) => /^chapter_\d+\.json$/.test(f))
      .sort((a, b) => parseInt(a.match(/\d+/)[0], 10) - parseInt(b.match(/\d+/)[0], 10));

    for (const cf of chFiles) {
      const rel = `public/data/scriptures/${bookId}/${cf}`;
      const abs = path.join(bDir, cf);
      let j;
      try {
        j = JSON.parse(fs.readFileSync(abs, 'utf8'));
      } catch {
        continue;
      }
      const list = Array.isArray(j.shlokas) && j.shlokas.length > 0
        ? j.shlokas
        : Array.isArray(j.sections)
          ? j.sections.flatMap((s) => (Array.isArray(s?.verses) ? s.verses : []))
          : [];
      if (list.length === 0) continue;

      let missingHi = 0;
      let missingEn = 0;
      for (const v of list) {
        const sk = String(v.sanskrit || '').trim();
        if (!sk) continue;
        if (!v.hindi || !v.hindi.trim() || v.hindi.trim() === sk) missingHi++;
        const en = String(v.english || '').trim();
        if (
          !en ||
          en === sk ||
          /^(Mahabharata|Valmiki Ramayana|Ramayana|Rigveda|Yajurveda|Samaveda|Atharvaveda)\b.*\b(Shloka|Verse)\s+[\d.-]+/i.test(en)
        ) {
          missingEn++;
        }
      }

      // Skip already-attempted stub chapters or chapters already >=95% processed with <=5 stubborn verses
      if (missingHi > 0 || missingEn > 0) {
        if (
          j.translationStatus === 'machine_translated_unverified_partial_or_full' &&
          (list.length <= 10 || (missingHi <= 5 && missingEn <= 5))
        ) {
          continue;
        }
        candidates.push({
          relPath: rel,
          bookId,
          chapter: cf,
          totalVerses: list.length,
          missingHi,
          missingEn,
          priority: list.length <= 160 ? 1 : list.length <= 400 ? 2 : 3
        });
      }
    }
  }

  candidates.sort((a, b) => a.priority - b.priority || a.totalVerses - b.totalVerses);
  return candidates;
}

function showStatus() {
  if (fs.existsSync(DASHBOARD_PATH)) {
    console.log('=== PIPELINE STATUS ===');
    console.log(fs.readFileSync(DASHBOARD_PATH, 'utf8'));
  } else {
    console.log('No PIPELINE_DASHBOARD.json found yet.');
  }
  const q = discoverTranslationQueue();
  console.log(`Pending untranslated chapters in queue: ${q.length}`);
}

function verifyManifestAndFiles() {
  const mPath = path.join(ROOT, 'public/data/content-manifest.json');
  const vPath = path.join(ROOT, 'public/data/content-version.json');
  const mRaw = fs.readFileSync(mPath);
  const v = JSON.parse(fs.readFileSync(vPath, 'utf8'));
  const mHash = crypto.createHash('sha256').update(mRaw).digest('hex');
  if (mHash !== v.manifestSha256) {
    console.error(`FAIL: manifest SHA-256 mismatch (${mHash} !== ${v.manifestSha256})`);
    process.exit(1);
  }
  const m = JSON.parse(mRaw.toString('utf8'));
  let checked = 0;
  let bad = 0;
  for (const b of m.books) {
    for (const c of b.chapters) {
      const abs = path.resolve(c.path);
      if (!fs.existsSync(abs)) {
        bad++;
        continue;
      }
      const lfBuf = Buffer.from(fs.readFileSync(abs, 'utf8').replace(/\r\n/g, '\n'), 'utf8');
      const sha = crypto.createHash('sha256').update(lfBuf).digest('hex');
      if (sha !== c.sha256 || lfBuf.length !== c.sizeBytes) bad++;
      checked++;
    }
  }
  console.log(JSON.stringify({ verify: bad === 0 ? 'PASS' : 'FAIL', manifestSha256: mHash, checked, bad }, null, 2));
  if (bad > 0) process.exit(1);
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes('--status')) {
    showStatus();
    return;
  }
  if (args.includes('--verify')) {
    verifyManifestAndFiles();
    return;
  }

  const isAll = args.includes('--all') || args.includes('--resume');
  const skipAcquire = args.includes('--skip-acquire');
  const skipTranslate = args.includes('--skip-translate');
  const maxFilesArg = args.find((a) => a.startsWith('--max-files='));
  const maxFiles = maxFilesArg ? Math.max(1, parseInt(maxFilesArg.split('=')[1], 10) || 3) : 3;
  const explicitTargets = args.filter((a) => !a.startsWith('--'));

  if (!skipAcquire) {
    runNode('scripts/content-factory.mjs');
  }

  const discovered = discoverTranslationQueue();
  const queueDoc = {
    generatedAt: new Date().toISOString(),
    totalPendingTranslationChapters: discovered.length,
    totalPendingMissingHi: discovered.reduce((a, x) => a + x.missingHi, 0),
    totalPendingMissingEn: discovered.reduce((a, x) => a + x.missingEn, 0),
    nextBatchPreview: discovered.slice(0, 10),
    queue: discovered
  };
  fs.mkdirSync(path.dirname(QUEUE_PATH), { recursive: true });
  fs.writeFileSync(QUEUE_PATH, JSON.stringify(queueDoc, null, 2) + '\n', 'utf8');

  let translateTargets = explicitTargets;
  if (isAll && translateTargets.length === 0) {
    translateTargets = discovered.slice(0, maxFiles).map((x) => x.relPath);
    console.log(`\n=== AUTONOMOUS QUEUE (--all/--resume): Selected ${translateTargets.length} / ${discovered.length} pending chapters ===`);
    translateTargets.forEach((t, i) => console.log(`  ${i + 1}. ${t}`));
  }

  if (!skipTranslate && translateTargets.length > 0) {
    runNode('scripts/translation-factory.mjs', translateTargets);
  }

  runNode('scripts/generate-content-manifest.mjs');
  runNode('scripts/generate-content-audit-reports.mjs');

  const stats = JSON.parse(fs.readFileSync('audit_reports/sanatan_library/SUMMARY_STATS.json', 'utf8'));
  const factoryState = fs.existsSync('audit_reports/sanatan_library/FACTORY_STATE.json')
    ? JSON.parse(fs.readFileSync('audit_reports/sanatan_library/FACTORY_STATE.json', 'utf8'))
    : { completedChapters: {}, totalNewVerses: 0 };
  const trState = fs.existsSync('audit_reports/sanatan_library/FACTORY_TRANSLATION_STATE.json')
    ? JSON.parse(fs.readFileSync('audit_reports/sanatan_library/FACTORY_TRANSLATION_STATE.json', 'utf8'))
    : { totalHiAdded: 0, totalEnAdded: 0 };

  const remaining = discoverTranslationQueue();

  const dashboard = {
    updatedAt: new Date().toISOString(),
    repository: 'pranaycablo/aastha-puja-jaap',
    manifestSha256: stats.manifestSha256,
    totalBooks: stats.totalIdentifiedScriptures,
    totalChapters: stats.totalChapters,
    totalVerses: stats.totalVerses,
    completeVerifiedBooks: stats.completeVerifiedBooks,
    partialBooks: stats.partialBooks,
    sampleBooks: stats.sampleBooks,
    emptyBooks: stats.emptyBooks,
    realHindiTranslations: stats.totalRealHindi,
    realEnglishTranslations: stats.totalRealEnglish,
    bothTranslated: stats.totalBothTranslated,
    neitherTranslated: stats.totalNeitherTranslated,
    factoryCompletedChapters: Object.keys(factoryState.completedChapters || {}).length,
    factoryTotalGrossVerses: factoryState.totalNewVerses || 0,
    translationFactoryGrossHi: trState.totalHiAdded || 0,
    translationFactoryGrossEn: trState.totalEnAdded || 0,
    pendingQueueChapters: remaining.length,
    processedThisRun: translateTargets
  };

  fs.mkdirSync(path.dirname(DASHBOARD_PATH), { recursive: true });
  fs.writeFileSync(DASHBOARD_PATH, JSON.stringify(dashboard, null, 2) + '\n', 'utf8');
  console.log('\n=== PIPELINE DASHBOARD ===');
  console.log(JSON.stringify(dashboard, null, 2));
}

main();
