# AdMob Test Mode Verification Results

- **Date:** 2026-12-26
- **Active Default Mode:** `TEST` (Official Google Android Test IDs only)
- **Single Config Source:** [admobConfig.ts](file:///d:/Hindu%20Zaap%20App/src/config/admobConfig.ts)
- **Validator Script:** [check-admob-config.mjs](file:///d:/Hindu%20Zaap%20App/scripts/check-admob-config.mjs)

## Automated Checks
| Check | Command | Result |
|---|---|---|
| Test Mode Config Validation | `npm run ads:check` | **PASS** — All 7 Official Google Test IDs validated, Rewarded ID confirmed as `ca-app-pub-3940256099942544/5224354917` |
| Live Mode Dry-Run Validation | `node scripts/check-admob-config.mjs --mode=LIVE` | **PASS** (with 3 non-blocking warnings for optional uncreated units: `adaptiveBanner`, `rewardedInterstitial`, `appOpen`) |
| AndroidManifest Placeholder Check | `check-admob-config.mjs` | **PASS** — Uses `android:value="${admobAppId}"` |
| Gradle Placeholder Check | `check-admob-config.mjs` | **PASS** — Uses `AAS_ADMOB_APP_ID` with Google test App ID fallback |
| Hardcoded Stray ID Scan | `Select-String "ca-app-pub-"` across `src/`, `scripts/`, `android/app/src/` | **PASS** — Only `src/config/admobConfig.ts` and `scripts/run-tests.mjs` contain IDs |

## Placement & No-Ad-Zone Guard Check
- `src/utils/admobService.ts`: Reads `ADMOB_SETTINGS.isTestMode` and `getActiveAdUnit(...)` from `admobConfig.ts` only.
- Floating/pinned bottom overlay banners remain disabled so Header & BottomNavBar stay unobstructed.
- `AD_PLACEMENT_RULES.STRICT_NO_ADS` preserved for Jaap, Aarti playback, Chalisa reading, Mandir darshan, and onboarding.

## Device / Live Runtime Test Status
- Physical Android ad impression verification for this updated config: **NOT TESTED** (final APK/AAB rebuild deferred per owner Override).
