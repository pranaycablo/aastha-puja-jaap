const fs = require('fs');
const path = require('path');

console.log('====================================================');
console.log('       MASTER APP UI, UX & WORKFLOW DEEP AUDIT      ');
console.log('====================================================\n');

let passCount = 0;
let warnCount = 0;
let failCount = 0;

function assert(condition, message, isWarn = false) {
  if (condition) {
    console.log(`[PASS] ${message}`);
    passCount++;
  } else {
    if (isWarn) {
      console.log(`[WARN] ${message}`);
      warnCount++;
    } else {
      console.log(`[FAIL] ${message}`);
      failCount++;
    }
  }
}

// -------------------------------------------------------------
// SECTION 1: PUBLIC ASSETS INTEGRITY
// -------------------------------------------------------------
console.log('\n--- SECTION 1: ASSETS & IMAGES INTEGRITY ---');
const publicDir = './public';
const publicFiles = new Set(fs.existsSync(publicDir) ? fs.readdirSync(publicDir) : []);

const allSrcFiles = [];
function walk(dir) {
  fs.readdirSync(dir).forEach(f => {
    const full = path.join(dir, f);
    if (fs.statSync(full).isDirectory()) walk(full);
    else if (full.endsWith('.tsx') || full.endsWith('.ts')) allSrcFiles.push(full);
  });
}
walk('./src');

const imgPattern = /src=['"](\/[a-zA-Z0-9_\-\.\?]+)['"]/g;
const missingAssets = [];

allSrcFiles.forEach(file => {
  const code = fs.readFileSync(file, 'utf8');
  let match;
  while ((match = imgPattern.exec(code)) !== null) {
    const rawPath = match[1];
    if (rawPath.startsWith('/logo') || rawPath.startsWith('/favicon') || rawPath.endsWith('.jpg') || rawPath.endsWith('.png') || rawPath.endsWith('.svg')) {
      const cleanPath = rawPath.split('?')[0].replace(/^\//, '');
      if (!publicFiles.has(cleanPath)) {
        missingAssets.push({ file, asset: rawPath });
      }
    }
  }
});

assert(missingAssets.length === 0, `All referenced images exist in /public (Missing: ${missingAssets.length})`);
if (missingAssets.length > 0) {
  missingAssets.forEach(m => console.log(`   -> in ${m.file}: ${m.asset}`));
}

// -------------------------------------------------------------
// SECTION 2: 12 TILES ON MAIN LANDING PAGE & WORKFLOW ROUTING
// -------------------------------------------------------------
console.log('\n--- SECTION 2: 12 TILES WORKFLOW IN MAIN LANDING PAGE ---');
const landingFile = fs.readFileSync('./src/components/MainLandingPage.tsx', 'utf8');
const appFile = fs.readFileSync('./src/App.tsx', 'utf8');

const requiredTiles = [
  { id: 'kundali', handler: 'onOpenKundali' },
  { id: 'granth', handler: 'onOpenGranth' },
  { id: 'ved-upanishad', handler: 'onOpenVedUpanishad' },
  { id: 'hast-rekha', handler: 'onOpenHastRekha' },
  { id: 'ank-sastra', handler: 'onOpenAnkaGyan' },
  { id: 'yantra-mahakosh', handler: 'onOpenYantraMahakosh' },
  { id: 'mantra-mahasagar', handler: 'onOpenMantraMahakosh' },
  { id: 'sanatan-totke', handler: 'onOpenTotke' },
  { id: 'ratna-science', handler: 'onOpenRatnaGyan' },
  { id: 'aarti-sangrah', handler: 'onOpenAarti' },
  { id: 'chalisa-sangrah', handler: 'onOpenChalisa' },
  { id: 'naam-mantra', handler: 'onOpenNaamMantra' }
];

requiredTiles.forEach(tile => {
  const hasTileInLanding = landingFile.includes(`id: '${tile.id}'`);
  assert(hasTileInLanding, `Landing page defines Tile: '${tile.id}'`);
  const hasHandlerInLanding = landingFile.includes(tile.handler);
  assert(hasHandlerInLanding, `Tile '${tile.id}' wires handler '${tile.handler}' in MainLandingPage`);
  const hasHandlerInApp = appFile.includes(tile.handler);
  assert(hasHandlerInApp, `MainLandingPage in App.tsx connects '${tile.handler}' to state trigger`);
});

// -------------------------------------------------------------
// SECTION 3: ALL MODALS STATE, TRIGGER & CLOSE FLOWS
// -------------------------------------------------------------
console.log('\n--- SECTION 3: MODAL FLOW & CLOSE HANDLER INTEGRITY ---');

const modalSpecs = [
  { name: 'KundaliSamadhanModal', state: 'showKundaliModal', closeProp: 'onClose' },
  { name: 'AajKaDinModal', state: 'showAajKaDinModal', closeProp: 'onClose' },
  { name: 'ChalisaSangrahModal', state: 'showChalisaModal', closeProp: 'onClose' },
  { name: 'AartiSangrahModal', state: 'showAartiModal', closeProp: 'onClose' },
  { name: 'GranthSangrahModal', state: 'showGranthModal', closeProp: 'onClose' },
  { name: 'VedUpanishadModal', state: 'showVedUpanishadModal', closeProp: 'onClose' },
  { name: 'AnkaGyanModal', state: 'showAnkaGyanModal', closeProp: 'onClose' },
  { name: 'SacredGranthReaderModal', state: 'showGranthReader', closeProp: 'onClose' },
  { name: 'SevaCommunityModal', state: 'showSevaModal', closeProp: 'onClose' },
  { name: 'MantraMahakoshModal', state: 'showMantraMahakoshModal', closeProp: 'onClose' },
  { name: 'MandirLiveDarshanModal', state: 'showMandirDarshanModal', closeProp: 'onClose' },
  { name: 'SacredYantraMahakoshModal', state: 'showYantraMahakoshModal', closeProp: 'onClose' },
  { name: 'RatnaGyanModal', state: 'showRatnaGyanModal', closeProp: 'onClose' },
  { name: 'SanatanTotkeModal', state: 'showTotkeModal', closeProp: 'onClose' },
  { name: 'NaamSamputitMantraModal', state: 'showNaamMantraModal', closeProp: 'onClose' },
  { name: 'WidgetGuideModal', state: 'showWidgetGuideModal', closeProp: 'onClose' },
  { name: 'SanskritPronunciationStudioModal', state: 'showPronunciationModal', closeProp: 'onClose' },
  { name: 'SankalpOnboarding', state: 'showOnboarding', closeProp: 'onClose' },
  { name: 'NotificationCenterModal', state: 'showNotifications', closeProp: 'onClose' },
  { name: 'FullScreenRewardAdModal', state: 'showRewardAd', closeProp: 'onRewardComplete' }
];

modalSpecs.forEach(m => {
  const inAppImport = appFile.includes(m.name);
  assert(inAppImport, `App.tsx imports modal: ${m.name}`);
  const hasState = appFile.includes(m.state);
  assert(hasState, `App.tsx defines state controller: ${m.state}`);
  const rendersModal = appFile.includes(`<${m.name}`);
  assert(rendersModal, `App.tsx renders <${m.name} conditionally with ${m.closeProp}`);
});

// -------------------------------------------------------------
// SECTION 4: 5 DOCK TABS WORKFLOW (HOME, JAAP, MANTRA, GUIDE, SETUP, SIDDHI)
// -------------------------------------------------------------
console.log('\n--- SECTION 4: BOTTOM NAVIGATION DOCK & TABS ---');
const bottomNavFile = fs.readFileSync('./src/components/BottomNavBar.tsx', 'utf8');

['home', 'jaap', 'mantra', 'setup', 'siddhi'].forEach(tabId => {
  const hasTab = bottomNavFile.includes(`id: '${tabId}'`);
  assert(hasTab, `BottomNavBar includes tab '${tabId}'`);
  const rendersInApp = appFile.includes(`activeTab === '${tabId}'`);
  assert(rendersInApp, `App.tsx renders content for activeTab === '${tabId}'`);
});

// -------------------------------------------------------------
// SECTION 5: ZERO PRINT BUTTONS & DIRECT PDF DOWNLOAD ONLY
// -------------------------------------------------------------
console.log('\n--- SECTION 5: STRICT PRINT DIALOG ELIMINATION & PDF FLOW ---');
let printFoundInSrc = false;
allSrcFiles.forEach(file => {
  // Ignore comments and pdf print settings in jspdf if any
  const code = fs.readFileSync(file, 'utf8');
  if (code.includes('window.print()') || (code.includes('प्रिंट / व्यू विंडो खोलें') && !file.includes('audit'))) {
    printFoundInSrc = true;
    console.log(`[FAIL] Found forbidden print action in: ${file}`);
  }
});
assert(!printFoundInSrc, 'Zero window.print() or print view windows remain in the entire application');

// -------------------------------------------------------------
// SECTION 6: UI SAFE AREAS & STATUS BAR COMPLIANCE
// -------------------------------------------------------------
console.log('\n--- SECTION 6: STATUS BAR & SAFE AREA CONFIGURATION ---');
const indexCss = fs.readFileSync('./src/index.css', 'utf8');
const stylesXml = fs.readFileSync('./android/app/src/main/res/values/styles.xml', 'utf8');
const mainActivity = fs.readFileSync('./android/app/src/main/java/com/divyajaap/app/MainActivity.java', 'utf8');

assert(stylesXml.includes('android:statusBarColor">#C8460C'), 'styles.xml sets statusBarColor to brand orange #C8460C');
assert(stylesXml.includes('android:windowLightStatusBar">false'), 'styles.xml sets windowLightStatusBar to false (white icons)');
assert(mainActivity.includes('setDecorFitsSystemWindows(window, false)') &&
  mainActivity.includes('setOnApplyWindowInsetsListener(content') &&
  mainActivity.includes('WindowInsetsCompat.Type.displayCutout()') &&
  mainActivity.includes('Math.max(bars.bottom, ime.bottom)') &&
  mainActivity.includes('v.setPadding(bars.left, bars.top, bars.right, bottom)'),
  'Native content handles edge-to-edge bars, cutouts and the keyboard');
assert(mainActivity.includes('window.setStatusBarColor(BAR_COLOR)') && mainActivity.includes('BAR_COLOR = Color.parseColor("#C8460C")'), 'MainActivity enforces statusBarColor runtime');
assert(mainActivity.includes('insetsController.setAppearanceLightStatusBars(false)'), 'MainActivity forces white status bar icons');
assert(indexCss.includes('--sat: var(--safe-area-inset-top, env(safe-area-inset-top, 0px))'), 'index.css defines top safe-area variable');
assert(indexCss.includes('--sab: var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px))'), 'index.css defines bottom safe-area variable');
assert(indexCss.includes('.fixed.inset-0'), 'index.css has global modal safe area protection');

// -------------------------------------------------------------
// SECTION 7: DEVANAGARI TYPOGRAPHY & LETTER CLIPPING PREVENTION
// -------------------------------------------------------------
console.log('\n--- SECTION 7: DEVANAGARI TYPOGRAPHY & OVERFLOW SAFETY ---');
assert(!indexCss.includes('overflow-wrap: anywhere;'), 'index.css does NOT use aggressive overflow-wrap: anywhere');
assert(indexCss.includes('overflow-wrap: break-word;'), 'index.css safely uses overflow-wrap: break-word');
assert(indexCss.includes('text-rendering: optimizeLegibility;'), 'index.css enables optimizeLegibility for clean glyph rendering');
assert(indexCss.includes('line-height: 1.45'), 'index.css sets safe line-height 1.45+ for Indic headings & line-clamps');

// -------------------------------------------------------------
// SECTION 8: COMPLETE AUDIO & TTS ENGINES
// -------------------------------------------------------------
console.log('\n--- SECTION 8: AUDIO & TTS ENGINES AUDIT ---');
const ttsEngineFile = fs.readFileSync('./src/utils/ttsEngine.ts', 'utf8');
const audioEngineFile = fs.readFileSync('./src/utils/audioEngine.ts', 'utf8');

assert(ttsEngineFile.includes('export const ttsEngine'), 'ttsEngine is exported as singleton');
assert(ttsEngineFile.includes('speakMantra('), 'ttsEngine implements speakMantra() method');
assert(ttsEngineFile.includes('stop('), 'ttsEngine implements stop() method');
assert(audioEngineFile.includes('export const audioEngine'), 'audioEngine is exported as singleton');
assert(audioEngineFile.includes('playBell('), 'audioEngine supports temple bells');
assert(audioEngineFile.includes('playShankh('), 'audioEngine supports sacred shankh');
assert(audioEngineFile.includes('startAmbience(') || audioEngineFile.includes('setAmbience('), 'audioEngine supports background spiritual ambience');

// -------------------------------------------------------------
// SECTION 9: REVENUE & ADMOB CONFIGURATION AUDIT
// -------------------------------------------------------------
console.log('\n--- SECTION 9: ADMOB ARCHITECTURE & KEYS READINESS ---');
const admobConfigFile = fs.readFileSync('./src/config/admobConfig.ts', 'utf8');

assert(admobConfigFile.includes('GOOGLE_TEST_AD_UNITS'), 'AdMob contains official Google test units');
assert(admobConfigFile.includes('USER_PRODUCTION_AD_UNITS'), 'AdMob contains central slot for USER_PRODUCTION_AD_UNITS');
assert(admobConfigFile.includes('getActiveAdUnit'), 'AdMob has getActiveAdUnit helper for dynamic runtime switching');

// -------------------------------------------------------------
// SUMMARY
// -------------------------------------------------------------
console.log('\n====================================================');
console.log(`AUDIT COMPLETE: ${passCount} Passed | ${warnCount} Warnings | ${failCount} Failures`);
console.log('====================================================');

if (failCount > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
