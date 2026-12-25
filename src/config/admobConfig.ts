/**
 * Google AdMob Configuration for Divya Jaap App
 *
 * - Currently configured for Google Official Test Ads (`isTestMode: true`)
 * - For Play Store production release, set VITE_ADMOB_TEST_MODE=false and
 *   provide real VITE_ADMOB_* environment variables (and update AndroidManifest.xml).
 */

export interface AdMobConfigType {
  admobAppId: string;
  bannerAdUnitId: string;
  nativeAdvancedAdUnitId: string;
  rewardedAdUnitId: string;
  interstitialAdUnitId: string;
  isTestMode: boolean;
}

// Google Official Test Ad Unit IDs (Safe for development & testing)
export const GOOGLE_TEST_AD_UNITS = {
  appId: 'ca-app-pub-3940256099942544~3347511713',
  banner: 'ca-app-pub-3940256099942544/6300978111',
  nativeAdvanced: 'ca-app-pub-3940256099942544/2247696110',
  rewarded: 'ca-app-pub-3940256099942544/5224354917', // Official Rewarded Video Test ID
  interstitial: 'ca-app-pub-3940256099942544/1033173712'
};

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};

// Production IDs (User's Aastha: Puja Jap AdMob IDs + optional Vite env overrides)
export const USER_PRODUCTION_AD_UNITS = {
  appId: env.VITE_ADMOB_APP_ID || 'ca-app-pub-3326388153380424~5556706590',
  banner: env.VITE_ADMOB_BANNER_ID || 'ca-app-pub-3326388153380424/8728122853',
  nativeAdvanced: env.VITE_ADMOB_NATIVE_ID || 'ca-app-pub-3326388153380424/8185584417',
  rewarded: env.VITE_ADMOB_REWARDED_ID || 'ca-app-pub-3326388153380424/6241947352',
  interstitial: env.VITE_ADMOB_INTERSTITIAL_ID || 'ca-app-pub-3326388153380424/7719835502'
};

const hasCompleteProdIds =
  Boolean(USER_PRODUCTION_AD_UNITS.appId) &&
  Boolean(USER_PRODUCTION_AD_UNITS.banner) &&
  Boolean(USER_PRODUCTION_AD_UNITS.interstitial) &&
  Boolean(USER_PRODUCTION_AD_UNITS.rewarded);

// Safe Google Official TEST mode by default (Round 13 requirement).
// Live production ads stay DISABLED until owner explicitly sets VITE_ADMOB_TEST_MODE=false.
const isTestMode = env.VITE_ADMOB_TEST_MODE === 'false' && hasCompleteProdIds ? false : true;

export const ADMOB_SETTINGS: AdMobConfigType = {
  isTestMode,
  admobAppId: isTestMode ? GOOGLE_TEST_AD_UNITS.appId : USER_PRODUCTION_AD_UNITS.appId,
  bannerAdUnitId: isTestMode ? GOOGLE_TEST_AD_UNITS.banner : USER_PRODUCTION_AD_UNITS.banner,
  nativeAdvancedAdUnitId: isTestMode
    ? GOOGLE_TEST_AD_UNITS.nativeAdvanced
    : USER_PRODUCTION_AD_UNITS.nativeAdvanced || USER_PRODUCTION_AD_UNITS.banner,
  rewardedAdUnitId: isTestMode ? GOOGLE_TEST_AD_UNITS.rewarded : USER_PRODUCTION_AD_UNITS.rewarded,
  interstitialAdUnitId: isTestMode
    ? GOOGLE_TEST_AD_UNITS.interstitial
    : USER_PRODUCTION_AD_UNITS.interstitial
};

/**
 * Get active Ad Unit ID based on test or live configuration
 */
export const getActiveAdUnit = (
  adType: 'banner' | 'nativeAdvanced' | 'rewarded' | 'interstitial'
): string => {
  if (ADMOB_SETTINGS.isTestMode) {
    return GOOGLE_TEST_AD_UNITS[adType];
  }
  return USER_PRODUCTION_AD_UNITS[adType] || GOOGLE_TEST_AD_UNITS[adType];
};
