# Fresh QA-CLOSURE APK Benchmark (Samsung SM-A127F)

- **APK:** `QA_BUILD/Aastha-Puja-Jaap-v2.6.3-QA-CLOSURE.apk`
- **Commit:** `0400d5f`
- **Size:** `84,682,442` bytes (`80.8 MB` — increased from `42.1 MB` due to bundling `1,019` static translation packs + `public/mediapipe/hands/` offline assets)
- **SHA-256:** `B286B52471B2D7740F92390E1E44071A022B7596B3883F97B37087417A7E9EA6`
- **Install:** `adb install -r` → `Success` (in-place update, owner data preserved)
- **AdMob Mode:** `TEST`

## Live Measurements (100-Tap BottomNavBar Workload, `y=1450`)
- **Cold Start:** `TotalTime: 1759 ms` (`WaitTime: 1781 ms`)
- **RAM (`TOTAL PSS`):** Idle `112,466 KB` → After 100 taps `145,833 KB` (`+33.4 MB`)
- **Frames:** `Total: 202`, `Janky: 162 (80.20%)` (`legacy: 129 = 63.86%`)
- **Percentiles:** `50th: 53ms`, `90th: 117ms`, `95th: 129ms`, `99th: 700ms`
- **Counters:** `Missed Vsync: 3`, `High input latency: 71`, `Slow UI thread: 17`, `Slow bitmap uploads: 0`

## Gate Notes
- **Translation Factory Growth:** `61 → 1,019` entries (`hi`: `509` ch / `108,810` verses, `en`: `510` ch / `108,829` verses, all `SOURCE_BACKED_HUMAN_REVIEW_REQUIRED`).
- **Next Recommended Optimization:** Exclude `public/data/translations/` bulk JSONs from Vite APK bundling (`dist/`) so they load on-demand from GitHub like `public/data/scriptures/` (reduces APK size by ~25+ MB).
- **Still External / Pending:** `<10%` jank on Helio P35 WebView (`80.20%` currently), 14 regional languages without licensed source packs, human scholar review, Google Play Console SKUs + live billing credentials, airplane-mode MediaPipe positive/negative image corpus validation, and final AdMob `LIVE` keys.
