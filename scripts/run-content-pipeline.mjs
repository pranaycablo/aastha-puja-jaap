/**
 * Unified Master Content Pipeline Controller.
 * Coordinates:
 *   1. Content Acquisition Factory (resumable checkpoints)
 *   2. Translation Factory (resumable checkpoints, honest MT labels)
 *   3. Manifest & Version Generation (LF-normalized SHA-256)
 *   4. Master Inventory & Translation Coverage Dashboard
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const DASHBOARD_PATH = path.resolve('audit_reports/sanatan_library/PIPELINE_DASHBOARD.json');

function runNode(scriptPath, args = []) {
  console.log(`\n=== RUN: node ${scriptPath} ${args.join(' ')} ===`);
  execFileSync('node', [scriptPath, ...args], { stdio: 'inherit' });
}

function main() {
  const args = process.argv.slice(2);
  const skipAcquire = args.includes('--skip-acquire');
  const skipTranslate = args.includes('--skip-translate');
  const translateTargets = args.filter((a) => !a.startsWith('--'));

  if (!skipAcquire) {
    runNode('scripts/content-factory.mjs');
  }
  if (!skipTranslate) {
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
    translationFactoryGrossEn: trState.totalEnAdded || 0
  };

  fs.mkdirSync(path.dirname(DASHBOARD_PATH), { recursive: true });
  fs.writeFileSync(DASHBOARD_PATH, JSON.stringify(dashboard, null, 2) + '\n', 'utf8');
  console.log('\n=== PIPELINE DASHBOARD ===');
  console.log(JSON.stringify(dashboard, null, 2));
}

main();
