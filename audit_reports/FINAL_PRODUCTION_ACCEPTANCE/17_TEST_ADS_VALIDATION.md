# 17 — Test Ads Validation (Status Only)

**Date:** 2027-01-02
**Scope:** Read-only status audit. No AdMob configuration or ad code was modified.

## Live Automated Verification
- `npm run ads:check` → **PASS** (exit 0)
- Resolved mode: **`TEST`** (Official Google Android Test IDs only)
  - App ID: `ca-app-pub-3940256099942544~3347511713`
  - `banner`: `ca-app-pub-3940256099942544/6300978111`
  - `adaptiveBanner`: `ca-app-pub-3940256099942544/9214589741`
  - `nativeAdvanced`: `ca-app-pub-3940256099942544/2247696110`
  - `rewarded`: `ca-app-pub-3940256099942544/5224354917`
  - `rewardedInterstitial`: `ca-app-pub-3940256099942544/5354046379`
  - `interstitial`: `ca-app-pub-3940256099942544/1033173712`
  - `appOpen`: `ca-app-pub-3940256099942544/9257395921`

## Mode Locking & Fail-Closed Guard (`src/config/admobConfig.ts`)
- Default mode is always `TEST`.
- Explicit `VITE_ADMOB_MODE=TEST` always overrides legacy flags (including `VITE_ADMOB_TEST_MODE=false`).
- `LIVE` mode activates only when explicitly set **and** `validateLiveAdMobUnits()` confirms valid, non-test IDs for App ID and required units (`banner`, `interstitial`, `rewarded`, `nativeAdvanced`).
- Current `USER_PRODUCTION_AD_UNITS` rely on `VITE_ADMOB_*` environment variables (not hardcoded).

## Physical-Device Banner Policy Check
- Source inspection of `src/App.tsx` confirms `isBannerSuppressed` hides the floating bottom banner on onboarding, profile edit, `jaap` tab, reward ad, notifications, Seva/payment, and full-screen modals.
- Live ad rendering on the current APK (`f1ef5bc`) was **NOT TESTED** interactively in this audit run.
- Production ad cutover remains **BLOCKED** on owner supplying production AdMob IDs and running `build:live`.
