# 20 — Final APK Verification

**Date:** 2027-01-02
**Artifact Path:** `android/app/build/outputs/apk/release/app-release.apk`

## Exact Measured Binary Metadata
- **File Exists:** Yes
- **File Size:** `43,818,394` bytes (**41.79 MB**, down `2.81 MB` from prior `46,630,350`-byte QA APK)
- **Last Write Time:** `2027-01-02 16:26:30` (local IST)
- **SHA-256:** `836041916596829617466E939B58F6C6C4EBA4DCE7786DEE1FDCCC4C820FBA39`
- **Package / Version (`android/app/build.gradle`):** `com.aasthapujajaap.app`, `versionName "2.6.3"`, `versionCode 9`
- **Optimization Context:** Git HEAD `f1ef5bc` (`Optimize Samsung WebView tab layers, remove mobile shadows/blurs, and compress 3.1MB images by 90%`) — matches OPT2 QA APK recorded in `04_SAMSUNG_PERFORMANCE_BEFORE_AFTER.md` line 34.

## Build Classification Warning
- This artifact is a **local QA APK** configured with **Official Google `TEST` AdMob IDs** (`npm run ads:check` → `mode=TEST`) and `PLAY_CHECKOUT_ENABLED = "false"`.
- **Not for Play Store production upload** until owner resolves external blockers (`21_EXTERNAL_BLOCKERS.md`) and builds a production-signed release with live AdMob IDs.
- **Physical-device note:** Per `04_SAMSUNG_PERFORMANCE_BEFORE_AFTER.md`, this APK achieved cold launch `2155 ms`, `0` crashes/ANRs, post-5-tab PSS `145.7 MB`, GPU P50 `4 ms`, but `< 10%` janky frames target on Samsung SM-A127F remains **FAIL** (`15/15` late frames at `32–34 ms` P50).
