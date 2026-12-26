# ANDROID RELEASE REPORT

**Application:** आस्था : पूजा जाप  
**Package / `applicationId`:** `com.aasthapujajaap.app` (internal Kotlin/Java `namespace`: `com.divyajaap.app`)  
**Current Configured Version:** `versionName "2.6.3"` / `versionCode 9` (`android/app/build.gradle`)

## 1. Signing & Build Guards
- `android/app/build.gradle` enforces `minifyEnabled true` and `shrinkResources true` for `release`.
- Release signing strictly fails closed if `android/keystore.properties` or `AAS_KEYSTORE_FILE` / passwords are missing (never silently falls back to debug signing).
- Existing release signing identity is preserved; no replacement keystore generated.

## 2. Artifacts & Build Status
- `npm run build` (**freshly run**): **PASS** (`2,164` modules, `14.61s`).
- `C:\Users\HP\Desktop\Final_Test_APKs\` was **not found / empty** during this command check in sandbox (earlier `v2.6.3` / `vc9` signed APK & AAB were previously built outside the sandbox and installed on Samsung Galaxy A12 `RZ8RC0VM9XL`).
- Because **all changes in Batches 16–41 are cloud-only content updates** plus translator service & `.env.example`, **no unnecessary APK rebuild or version bump was performed**, preserving `v2.6.3` (`vc9`).
- Play Store publishing: **NOT performed** (requires explicit owner approval).

## 3. Payments & Ads Configuration
- AdMob defaults safely to Google Official **TEST Mode** (`VITE_ADMOB_TEST_MODE=true`, rewarded test ID `5224354917`).
- Play Store channel gates all direct `upi://pay?...` Dakshina QRs behind `!isPlayStoreChannel()`.
- `npm test` verified Razorpay signature rejection, Durable Object replay lock, refund revocation, Play Integrity nonce enforcement, and AdBrain no-ad-zone rules (**48/48 PASS**).
