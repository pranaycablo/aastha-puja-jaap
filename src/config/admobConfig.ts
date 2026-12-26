/**
 * src/config/admobConfig.ts
 * =========================================================================
 * आस्था : पूजा जाप — CENTRALIZED SINGLE SOURCE OF TRUTH FOR GOOGLE ADMOB
 * =========================================================================
 *
 * नियम (RULES):
 * 1. DEFAULT = TEST MODE ONLY (Official Google Android Test IDs).
 * 2. Live production IDs NEVER activate automatically just because they exist.
 * 3. To switch to LIVE ads later:
 *    (a) Update USER_PRODUCTION_AD_UNITS below (or pass VITE_ADMOB_* env vars).
 *    (b) Run `npm run ads:check -- --mode=LIVE` to validate every ID.
 *    (c) Build with `npm run build:live` (sets VITE_ADMOB_MODE=LIVE).
 * 4. Every ad placement across React, Capacitor, and AndroidManifest.xml
 *    reads from this single file (or scripts/check-admob-config.mjs for Gradle).
 */

export type AdMobMode = 'TEST' | 'LIVE';

export type AdUnitType =
  | 'banner'
  | 'adaptiveBanner'
  | 'nativeAdvanced'
  | 'rewarded'
  | 'rewardedInterstitial'
  | 'interstitial'
  | 'appOpen';

export interface AdMobConfigType {
  mode: AdMobMode;
  isTestMode: boolean;
  admobAppId: string;
  bannerAdUnitId: string;
  adaptiveBannerAdUnitId: string;
  nativeAdvancedAdUnitId: string;
  rewardedAdUnitId: string;
  rewardedInterstitialAdUnitId: string;
  interstitialAdUnitId: string;
  appOpenAdUnitId: string;
}

export const GOOGLE_TEST_PUBLISHER_ID = '3940256099942544';

/**
 * Official Google AdMob Android Test IDs (Safe for development & QA testing).
 * Source: https://developers.google.com/admob/android/test-ads
 */
export const GOOGLE_TEST_AD_UNITS = {
  appId: 'ca-app-pub-3940256099942544~3347511713',
  banner: 'ca-app-pub-3940256099942544/6300978111',
  adaptiveBanner: 'ca-app-pub-3940256099942544/9214589741',
  nativeAdvanced: 'ca-app-pub-3940256099942544/2247696110',
  rewarded: 'ca-app-pub-3940256099942544/5224354917',
  rewardedInterstitial: 'ca-app-pub-3940256099942544/5354046379',
  interstitial: 'ca-app-pub-3940256099942544/1033173712',
  appOpen: 'ca-app-pub-3940256099942544/9257395921'
} as const;

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};

/**
 * Production AdMob IDs — EDIT ONLY HERE (or supply VITE_ADMOB_* env vars).
 * NOTE: Having IDs here NEVER activates LIVE ads by itself!
 * Explicit `VITE_ADMOB_MODE=LIVE` (via `npm run build:live`) is mandatory.
 */
export const USER_PRODUCTION_AD_UNITS = {
  appId: env.VITE_ADMOB_APP_ID || 'ca-app-pub-3326388153380424~5556706590',
  banner: env.VITE_ADMOB_BANNER_ID || 'ca-app-pub-3326388153380424/8728122853',
  adaptiveBanner: env.VITE_ADMOB_ADAPTIVE_BANNER_ID || '',
  nativeAdvanced: env.VITE_ADMOB_NATIVE_ID || 'ca-app-pub-3326388153380424/8185584417',
  rewarded: env.VITE_ADMOB_REWARDED_ID || 'ca-app-pub-3326388153380424/6241947352',
  rewardedInterstitial: env.VITE_ADMOB_REWARDED_INTERSTITIAL_ID || '',
  interstitial: env.VITE_ADMOB_INTERSTITIAL_ID || 'ca-app-pub-3326388153380424/7719835502',
  appOpen: env.VITE_ADMOB_APP_OPEN_ID || ''
} as const;

const APP_ID_PATTERN = /^ca-app-pub-\d{16}~\d{10}$/;
const AD_UNIT_PATTERN = /^ca-app-pub-\d{16}\/\d{10}$/;

export function isValidAdMobAppId(id: string): boolean {
  return APP_ID_PATTERN.test(id);
}

export function isValidAdMobUnitId(id: string): boolean {
  return AD_UNIT_PATTERN.test(id);
}

export function isTestAdMobId(id: string): boolean {
  return id.startsWith(`ca-app-pub-${GOOGLE_TEST_PUBLISHER_ID}`);
}

export function validateLiveAdMobUnits(): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!isValidAdMobAppId(USER_PRODUCTION_AD_UNITS.appId)) {
    errors.push('Invalid production AdMob App ID format.');
  } else if (isTestAdMobId(USER_PRODUCTION_AD_UNITS.appId)) {
    errors.push('Production AdMob App ID cannot use Google TEST publisher ID.');
  }

  const requiredUnits: AdUnitType[] = ['banner', 'interstitial', 'rewarded', 'nativeAdvanced'];
  for (const unit of requiredUnits) {
    const val = USER_PRODUCTION_AD_UNITS[unit];
    if (!isValidAdMobUnitId(val)) {
      errors.push(`Invalid or missing production Ad Unit ID for "${unit}".`);
    } else if (isTestAdMobId(val)) {
      errors.push(`Production Ad Unit "${unit}" cannot use Google TEST publisher ID.`);
    }
  }

  // Optional units must still be valid non-test IDs if populated
  const optionalUnits: AdUnitType[] = ['adaptiveBanner', 'rewardedInterstitial', 'appOpen'];
  for (const unit of optionalUnits) {
    const val = USER_PRODUCTION_AD_UNITS[unit];
    if (!val) continue;
    if (!isValidAdMobUnitId(val)) {
      errors.push(`Invalid format for optional production Ad Unit "${unit}".`);
    } else if (isTestAdMobId(val)) {
      errors.push(`Optional production Ad Unit "${unit}" cannot use Google TEST publisher ID.`);
    }
  }

  return { ok: errors.length === 0, errors };
}

/**
 * Strictly resolve active mode:
 * - Defaults to 'TEST' ALWAYS.
 * - Switches to 'LIVE' ONLY when `VITE_ADMOB_MODE=LIVE` (or legacy `VITE_ADMOB_TEST_MODE=false`)
 *   AND all required production IDs pass strict validation (fail-closed otherwise).
 */
export function resolveAdMobMode(): AdMobMode {
  const explicitLive =
    String(env.VITE_ADMOB_MODE || '').trim().toUpperCase() === 'LIVE' ||
    env.VITE_ADMOB_TEST_MODE === 'false';
  if (!explicitLive) return 'TEST';
  const check = validateLiveAdMobUnits();
  return check.ok ? 'LIVE' : 'TEST';
}

const activeMode: AdMobMode = resolveAdMobMode();
const isTestMode = activeMode === 'TEST';

export const ADMOB_SETTINGS: AdMobConfigType = {
  mode: activeMode,
  isTestMode,
  admobAppId: isTestMode ? GOOGLE_TEST_AD_UNITS.appId : USER_PRODUCTION_AD_UNITS.appId,
  bannerAdUnitId: isTestMode ? GOOGLE_TEST_AD_UNITS.banner : USER_PRODUCTION_AD_UNITS.banner,
  adaptiveBannerAdUnitId: isTestMode
    ? GOOGLE_TEST_AD_UNITS.adaptiveBanner
    : USER_PRODUCTION_AD_UNITS.adaptiveBanner || USER_PRODUCTION_AD_UNITS.banner,
  nativeAdvancedAdUnitId: isTestMode
    ? GOOGLE_TEST_AD_UNITS.nativeAdvanced
    : USER_PRODUCTION_AD_UNITS.nativeAdvanced || USER_PRODUCTION_AD_UNITS.banner,
  rewardedAdUnitId: isTestMode ? GOOGLE_TEST_AD_UNITS.rewarded : USER_PRODUCTION_AD_UNITS.rewarded,
  rewardedInterstitialAdUnitId: isTestMode
    ? GOOGLE_TEST_AD_UNITS.rewardedInterstitial
    : USER_PRODUCTION_AD_UNITS.rewardedInterstitial,
  interstitialAdUnitId: isTestMode
    ? GOOGLE_TEST_AD_UNITS.interstitial
    : USER_PRODUCTION_AD_UNITS.interstitial,
  appOpenAdUnitId: isTestMode
    ? GOOGLE_TEST_AD_UNITS.appOpen
    : USER_PRODUCTION_AD_UNITS.appOpen
};

/**
 * Get active Ad Unit ID strictly based on resolved mode.
 * In LIVE mode, missing optional units return '' rather than silently falling back to a TEST ID.
 */
export const getActiveAdUnit = (adType: AdUnitType): string => {
  if (ADMOB_SETTINGS.isTestMode) {
    return GOOGLE_TEST_AD_UNITS[adType];
  }
  return USER_PRODUCTION_AD_UNITS[adType] || '';
};
