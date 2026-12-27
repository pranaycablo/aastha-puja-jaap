# Real Device Calculation & Performance Evidence

**Tested At:** 2026-12-27 (IST)  
**Device:** Samsung Galaxy A12 (`SM-A127F`, Android `13`, `720×1600`, `60Hz`, ADB serial `RZ8RC0VM9XL`)  
**Installed QA APK:** `QA_BUILD/Aastha-Puja-Jaap-v2.6.3-QA-OFFLINEBRAIN.apk`  
- **Size:** `42,087,194` bytes  
- **SHA-256:** `D0B4A5A1A4E60A41A74A6F950C5B61C2CC9FE77174C32219A75D8B65FE5AD302`  
- **Install Mode:** `adb install -r` → `Success` (in-place update, owner data preserved)  
- **AdMob Mode:** `TEST` (all 7 official Google test IDs)

## Verified Live Measurements
- **Cold Start (`am start -W`):** `TotalTime: 2081 ms` (`WaitTime: 2097 ms`)
- **Memory (`TOTAL PSS`):** `103,019 KB` at idle launch; `168,167 KB` after 9 BottomNavBar tab transitions
- **9-Tap BottomNavBar Transition (`y=1450`, `gfxinfo`):**
  - `Total frames rendered: 20` (vs `210` previously)
  - `Janky frames: 19 (95.00%)`, `Janky frames (legacy): 15 (75.00%)`
  - `50th percentile: 89ms`, `90th percentile: 300ms`, `95th percentile: 800ms`
  - `Slow bitmap uploads: 0`, `Slow UI thread: 2`, `High input latency: 6`
- **Honest Assessment:** Frame count per transition dropped sharply after removing `backdrop-blur-*` passes on coarse touch devices, **but** `<10%` jank is **NOT** yet achieved on the `SM-A127F` Helio P35 WebView.

## Remaining Production Gates (Before Final Play Store Approval)
1. Live Cloudflare `PAYMENT_KV` / `PAYMENT_LOCK_DO` bindings + Google Play Console SKUs + server-side purchase verification.
2. Offline licensed MediaPipe Hand Landmarker model bundling & negative-image validation.
3. Human-reviewed translations for the remaining 14 languages & 76 other scripture books (`gita_complete` `hi`/`en` 18 chapters done).
4. Final AdMob `LIVE` keys (intentionally kept in `TEST` mode per owner instruction until the very last step).
5. Full 16-language visual walkthrough across every screen/modal.
