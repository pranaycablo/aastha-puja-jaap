# Android QA Results — Aastha : Puja Jaap

- **Date:** 2026-12-26
- **Approved `applicationId`:** `com.aasthapujajaap.app`
- **Internal Kotlin/Java `namespace`:** `com.divyajaap.app`
- **Version:** `2.6.3` (`versionCode 9`)
- **Final Release APK/AAB Rebuild:** **NOT RUN** (explicitly deferred per owner Override pending separate UI/UX audit)

## Checks Completed in This Session
- `android/app/build.gradle`:
  - `applicationId "com.aasthapujajaap.app"` confirmed.
  - `com.android.billingclient:billing:8.0.0` confirmed.
  - `manifestPlaceholders.admobAppId` defaults to Google Official TEST App ID (`ca-app-pub-3940256099942544~3347511713`).
  - Release signing fails closed if `keystore.properties` / env vars are missing (never falls back to debug key).
- `android/app/src/main/AndroidManifest.xml`:
  - `android:allowBackup="false"` confirmed.
  - `android:networkSecurityConfig="@xml/network_security_config"` confirmed.
  - `com.google.android.gms.ads.APPLICATION_ID` uses `${admobAppId}`.
- `android/app/src/main/java/com/divyajaap/app/MainActivity.java`:
  - Anti-clone check blocks execution if `getPackageName() != "com.aasthapujajaap.app"`.
  - WebView debugging disabled.
  - Edge-to-edge WindowInsets listener prevents header/bottom nav clipping (API 24–36).
  - Registers `WidgetPinPlugin`, `SecurityGuardPlugin`, and `PlayBillingPlugin`.
- `npx cap sync android`: Executed against freshly built `dist/` (`build:test` mode).

## Pending Hardware / Track QA (Marked Honestly)
- Real device install & smoke test of updated `build:test` bundle: **NOT TESTED** (APK build deferred per Override).
- Play Console Internal Testing track Play Billing flow: **NOT TESTED**.
- Live AdMob ad serving: **NOT ENABLED** (TEST mode only).
