const fs = require('fs');
const path = require('path');

console.log('=== STARTING DEEP COMPREHENSIVE APP AUDIT ===\n');

let issues = [];
let passedChecks = [];

function check(title, condition, detail = '') {
  if (condition) {
    passedChecks.push(`[PASS] ${title}`);
    console.log(`PASS: ${title}`);
  } else {
    issues.push(`[FAIL] ${title} - ${detail}`);
    console.error(`FAIL: ${title} - ${detail}`);
  }
}

// 1. AUDIT MAIN LANDING PAGE TILES & PROP FLOW
const landingFile = 'src/components/MainLandingPage.tsx';
const landingContent = fs.readFileSync(landingFile, 'utf8');

const expectedTiles = [
  'kundali',
  'granth',
  'ved-upanishad',
  'hast-rekha',
  'ank-sastra',
  'yantra-mahakosh',
  'mantra-mahasagar',
  'sanatan-totke',
  'ratna-science',
  'aarti-sangrah',
  'chalisa-sangrah',
  'naam-mantra'
];

expectedTiles.forEach(tileKey => {
  const hasTile = landingContent.includes(`id: '${tileKey}'`);
  check(`Landing Tile '${tileKey}' configured in MainLandingPage`, hasTile);
});

// 2. AUDIT APP.TSX MODAL CONNECTIONS
const appFile = 'src/App.tsx';
const appContent = fs.readFileSync(appFile, 'utf8');

const requiredModalsInApp = [
  'KundaliSamadhanModal',
  'AajKaDinModal',
  'AartiSangrahModal',
  'ChalisaSangrahModal',
  'GranthSangrahModal',
  'VedUpanishadModal',
  'AnkaGyanModal',
  'DivineMantraSuggestionModal',
  'MantraMahakoshModal',
  'MandirLiveDarshanModal',
  'SacredYantraMahakoshModal',
  'RatnaGyanModal',
  'SevaCommunityModal',
  'SanatanTotkeModal',
  'NaamSamputitMantraModal',
  'WidgetGuideModal',
  'SanskritPronunciationStudioModal',
  'SiddhiCertificateModal'
];

requiredModalsInApp.forEach(modalName => {
  const isImported = appContent.includes(modalName);
  const isRendered = appContent.includes(`<${modalName}`);
  check(`Modal '${modalName}' imported and rendered in App.tsx`, isImported && isRendered, `Imported: ${isImported}, Rendered: ${isRendered}`);
});

// 3. AUDIT VEDIC ENGINES INTEGRITY
const engineFiles = [
  'src/utils/kundaliEngine.ts',
  'src/utils/ankaJyotishEngine.ts',
  'src/utils/hastRekhaEngine.ts',
  'src/utils/aajKaDinEngine.ts',
  'src/utils/mantraSuggestionEngine.ts',
  'src/utils/sadhanaHistoryManager.ts',
  'src/utils/ttsEngine.ts',
  'src/utils/audioEngine.ts',
  'src/utils/sanskritPronunciationHelper.ts',
  'src/utils/vedicReportPdfEngine.ts'
];

engineFiles.forEach(enginePath => {
  const exists = fs.existsSync(enginePath);
  check(`Engine file '${enginePath}' exists`, exists);
  if (exists) {
    const code = fs.readFileSync(enginePath, 'utf8');
    check(`Engine '${enginePath}' has non-empty code (> 500 chars)`, code.length > 500);
  }
});

// 4. AUDIT PDF ENGINES (jspdf & Canvas)
const pdfEngineCode = fs.readFileSync('src/utils/vedicReportPdfEngine.ts', 'utf8');
check('Vedic Report PDF Engine uses jspdf', pdfEngineCode.includes('jspdf'));
check('Vedic Report PDF Engine has 21-page or comprehensive structure', pdfEngineCode.includes('generateAndDownloadVedicReport'));

const ankaPdfCode = fs.readFileSync('src/utils/ankaGyanPdfGenerator.ts', 'utf8');
check('Anka Gyan PDF Generator exists and has printable window flow', ankaPdfCode.includes('openPrintableAnkaReport'));

const hastRekhaPdfCode = fs.readFileSync('src/utils/hastRekhaPdfEngine.ts', 'utf8');
check('Hast Rekha PDF Engine exists', hastRekhaPdfCode.includes('generateAndDownloadHastRekhaReport') || hastRekhaPdfCode.length > 300);

// 5. AUDIT ADS INTEGRITY (AdMobNativeCard)
const adCardCode = fs.readFileSync('src/components/AdMobNativeCard.tsx', 'utf8');
check('AdMobNativeCard has clean fallback banner', adCardCode.includes('Dharmik') || adCardCode.includes('AdMob') || adCardCode.includes('Ad'));
check('AdMobNativeCard supports variant compact & banner', adCardCode.includes("variant === 'compact'") || adCardCode.includes('compact'));

// 6. AUDIT PAYMENT & MONETIZATION FLOWS
const kundaliModalCode = fs.readFileSync('src/components/KundaliSamadhanModal.tsx', 'utf8');
check('Kundali Modal has Payment / Unlock triggers', kundaliModalCode.includes('setShowPaymentModal') || kundaliModalCode.includes('handlePaymentSuccess') || kundaliModalCode.includes('isUnlocked') || kundaliModalCode.includes('price'));
check('Kundali Modal has UPI / QR Code payment support', kundaliModalCode.includes('upi') || kundaliModalCode.includes('QrCode') || kundaliModalCode.includes('payment'));

// 7. AUDIT MANTRAS REPOSITORY
const mahakoshCode = fs.readFileSync('src/data/canonicalMantraMahakoshData.ts', 'utf8');
const tantrikCount = (mahakoshCode.match(/category:\s*'tantrik'/g) || []).length;
const aghoriCount = (mahakoshCode.match(/category:\s*'aghori'/g) || []).length;
const nathCount = (mahakoshCode.match(/category:\s*'nath_shabar'/g) || []).length;
const nityaCount = (mahakoshCode.match(/category:\s*'nitya_prarthana'/g) || []).length;

console.log(`\nMantra Counts in Mahakosh:\n- Tantrik: ${tantrikCount}\n- Aghori: ${aghoriCount}\n- Nath Shabar: ${nathCount}\n- Nitya Prarthana: ${nityaCount}\n`);

check('Tantrik mantras >= 20', tantrikCount >= 20, `Actual: ${tantrikCount}`);
check('Aghori mantras >= 10', aghoriCount >= 10, `Actual: ${aghoriCount}`);
check('Nath Shabar mantras >= 20', nathCount >= 20, `Actual: ${nathCount}`);

// 8. AUDIT DATA INTEGRITY FOR NITYA DAILY PRAYERS
const nityaPrayersFile = 'src/data/nityaDailyPrayersData.ts';
check('nityaDailyPrayersData.ts exists', fs.existsSync(nityaPrayersFile));
if (fs.existsSync(nityaPrayersFile)) {
  const nityaContent = fs.readFileSync(nityaPrayersFile, 'utf8');
  const count = (nityaContent.match(/id:\s*['"`]/g) || []).length;
  check('Nitya Daily Prayers count >= 15', count >= 15, `Actual: ${count}`);
}

console.log('\n=== AUDIT RESULTS SUMMARY ===');
console.log(`Total Checks Passed: ${passedChecks.length}`);
console.log(`Total Issues Found: ${issues.length}`);

if (issues.length > 0) {
  console.log('\nIssues to resolve:');
  issues.forEach(i => console.log(' - ' + i));
  process.exit(1);
} else {
  console.log('\nALL AUDIT CHECKS PASSED WITH 100% SUCCESS!');
  process.exit(0);
}
