# Device Test Readiness — Samsung SM-A127F (Android 13)

- **Date:** 2026-12-26
- **ADB Device Verified (Read-Only):** `RZ8RC0VM9XL` — **`SM-A127F`**, **Android `13`**
- **Currently Installed Package:** `com.aasthapujajaap.app`
  - `versionName=2.6.3`, `versionCode=9`
  - `minSdk=24`, `targetSdk=36`
  - `firstInstallTime=2026-12-23 20:58:39`
  - `lastUpdateTime=2026-12-25 19:03:20`

## Safety Compliance
- Existing app was **NOT** uninstalled.
- Existing user data was **NOT** erased.
- No new APK/AAB was installed or replaced (awaiting owner approval).
- No final production APK or AAB was generated.

## Readiness Checklist for Internal QA Test (When Approved)
| Check | Status |
|---|---|
| Web build (`npm run build:test`, `playstore` channel, `TEST` ads) | **READY** |
| Capacitor Android sync (`npx cap sync android`) | **READY** (run cleanly before QA APK) |
| Connected Android 13 physical device (`RZ8RC0VM9XL`) | **READY & ONLINE** |
| Google Play Billing server verification (`/api/verify-purchase`) | **BLOCKED** (needs `PAYMENT_KV` / `PAYMENT_LOCK_DO` + Google Play Developer API credentials) |
| Play Console 3 PDF SKUs & License Testers | **PENDING OWNER SETUP** |
| Live AdMob serving | **INTENTIONALLY DISABLED** (TEST mode only) |
