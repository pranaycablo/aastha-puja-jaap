#!/usr/bin/env node
/**
 * scripts/check-admob-config.mjs
 * Single-source AdMob validator & build-time propagator.
 *
 * Usage:
 *   node scripts/check-admob-config.mjs                # validates active VITE_ADMOB_MODE (defaults to TEST)
 *   node scripts/check-admob-config.mjs --mode=TEST    # validates TEST mode strictly
 *   node scripts/check-admob-config.mjs --mode=LIVE    # fails closed if any required LIVE ID is missing/test/invalid
 *   node scripts/check-admob-config.mjs --print-app-id # prints resolved AdMob App ID for Gradle/CI
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CONFIG_PATH = path.join(ROOT, 'src', 'config', 'admobConfig.ts');
const GRADLE_PATH = path.join(ROOT, 'android', 'app', 'build.gradle');
const MANIFEST_PATH = path.join(ROOT, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');

const TEST_PUB_ID = '3940256099942544';
const APP_ID_RE = /^ca-app-pub-\d{16}~\d{10}$/;
const UNIT_ID_RE = /^ca-app-pub-\d{16}\/\d{10}$/;

const args = process.argv.slice(2);
const modeArg = args.find((a) => a.startsWith('--mode='));
const requestedMode = (
  modeArg ? modeArg.split('=')[1] : process.env.VITE_ADMOB_MODE || 'TEST'
).trim().toUpperCase();
const printAppIdOnly = args.includes('--print-app-id');

function extractBlock(source, constName) {
  const re = new RegExp(`export const ${constName}\\s*=\\s*\\{([\\s\\S]*?)\\}\\s*as const;`);
  const match = source.match(re);
  if (!match) throw new Error(`Could not locate ${constName} in src/config/admobConfig.ts`);
  const block = match[1];
  const entries = {};
  for (const line of block.split(/\r?\n/)) {
    const kv = line.match(/^\s*(\w+)\s*:\s*(?:env\.(\w+)\s*\|\|\s*)?'([^']*)'/);
    if (kv) {
      const [, key, envVar, fallback] = kv;
      entries[key] = (envVar && process.env[envVar]) ? process.env[envVar] : fallback;
    }
  }
  return entries;
}

function main() {
  if (!fs.existsSync(CONFIG_PATH)) {
    console.error('❌ Missing src/config/admobConfig.ts');
    process.exit(1);
  }
  const source = fs.readFileSync(CONFIG_PATH, 'utf8');
  const testUnits = extractBlock(source, 'GOOGLE_TEST_AD_UNITS');
  const prodUnits = extractBlock(source, 'USER_PRODUCTION_AD_UNITS');

  if (requestedMode !== 'TEST' && requestedMode !== 'LIVE') {
    console.error(`❌ Invalid AdMob mode "${requestedMode}". Expected TEST or LIVE.`);
    process.exit(1);
  }

  const errors = [];
  const warnings = [];

  if (requestedMode === 'TEST') {
    if (!APP_ID_RE.test(testUnits.appId || '') || !testUnits.appId.includes(TEST_PUB_ID)) {
      errors.push(`TEST App ID is invalid or not Google test publisher: ${testUnits.appId}`);
    }
    const requiredTestUnits = [
      'banner',
      'adaptiveBanner',
      'nativeAdvanced',
      'rewarded',
      'rewardedInterstitial',
      'interstitial',
      'appOpen'
    ];
    for (const k of requiredTestUnits) {
      if (!UNIT_ID_RE.test(testUnits[k] || '') || !testUnits[k].includes(TEST_PUB_ID)) {
        errors.push(`TEST ad unit "${k}" is invalid or not Google test publisher: ${testUnits[k]}`);
      }
    }
    if (testUnits.rewarded !== 'ca-app-pub-3940256099942544/5224354917') {
      errors.push(`Official Android Rewarded Test ID mismatch: expected 5224354917, got ${testUnits.rewarded}`);
    }
  } else {
    // LIVE mode — strictly fail closed on missing/invalid/test IDs
    if (!APP_ID_RE.test(prodUnits.appId || '')) {
      errors.push(`LIVE App ID missing or malformed: "${prodUnits.appId}"`);
    } else if (prodUnits.appId.includes(TEST_PUB_ID)) {
      errors.push(`LIVE App ID MUST NOT use Google TEST publisher ID (${TEST_PUB_ID}).`);
    }
    const requiredProdUnits = ['banner', 'nativeAdvanced', 'rewarded', 'interstitial'];
    for (const k of requiredProdUnits) {
      const v = prodUnits[k] || '';
      if (!UNIT_ID_RE.test(v)) {
        errors.push(`LIVE required ad unit "${k}" missing or malformed: "${v}"`);
      } else if (v.includes(TEST_PUB_ID)) {
        errors.push(`LIVE ad unit "${k}" MUST NOT use Google TEST publisher ID.`);
      }
    }
    const optionalProdUnits = ['adaptiveBanner', 'rewardedInterstitial', 'appOpen'];
    for (const k of optionalProdUnits) {
      const v = prodUnits[k] || '';
      if (!v) {
        warnings.push(`Optional LIVE ad unit "${k}" is empty (will stay disabled until added).`);
      } else if (!UNIT_ID_RE.test(v)) {
        errors.push(`Optional LIVE ad unit "${k}" malformed: "${v}"`);
      } else if (v.includes(TEST_PUB_ID)) {
        errors.push(`Optional LIVE ad unit "${k}" MUST NOT use Google TEST publisher ID.`);
      }
    }
  }

  // Verify AndroidManifest.xml uses Gradle placeholder ${admobAppId}
  if (fs.existsSync(MANIFEST_PATH)) {
    const manifest = fs.readFileSync(MANIFEST_PATH, 'utf8');
    if (!manifest.includes('android:value="${admobAppId}"')) {
      errors.push('AndroidManifest.xml must use android:value="${admobAppId}" for com.google.android.gms.ads.APPLICATION_ID');
    }
  }

  // Verify Gradle uses manifestPlaceholders admobAppId
  if (fs.existsSync(GRADLE_PATH)) {
    const gradle = fs.readFileSync(GRADLE_PATH, 'utf8');
    if (!gradle.includes('AAS_ADMOB_APP_ID') || !gradle.includes('admobAppId')) {
      errors.push('android/app/build.gradle must configure manifestPlaceholders.admobAppId via AAS_ADMOB_APP_ID.');
    }
  }

  const resolvedAppId = requestedMode === 'LIVE' ? prodUnits.appId : testUnits.appId;

  if (printAppIdOnly) {
    if (errors.length > 0) {
      console.error(errors.join('\n'));
      process.exit(1);
    }
    console.log(resolvedAppId);
    return;
  }

  console.log(`=== AdMob Single-Config Check (mode=${requestedMode}) ===`);
  console.log(`App ID: ${resolvedAppId}`);
  const units = requestedMode === 'LIVE' ? prodUnits : testUnits;
  for (const [k, v] of Object.entries(units)) {
    if (k === 'appId') continue;
    console.log(`  - ${k}: ${v || '(disabled / not set)'}`);
  }
  for (const w of warnings) {
    console.warn(`⚠️  ${w}`);
  }
  if (errors.length > 0) {
    console.error('\n❌ AdMob config validation FAILED:');
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log(`✅ AdMob config validation PASSED (${requestedMode} mode).`);
}

main();
