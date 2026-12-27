# Lightweight APK & Performance Recovery Sprint Report

**Date:** 2026-12-27 (IST)  
**Baseline Commit:** `630e0cc` (pushed cleanly to `origin/main`)  
**New QA APK:** `QA_BUILD/Aastha-Puja-Jaap-v2.6.3-QA-LIGHT.apk`  
- **Size:** **`36,681,425` bytes (`34.98 MiB`)** — **PASS** (`<50 MiB` target)  
- **SHA-256:** `090C38CDF0FDE412C6BA8C186625E1BFEABAC720CBC6EFD3DD8747D69E2AE723`  
- **Install:** `adb install -r` → `Success` (in-place update, owner data preserved)  
- **AdMob Mode:** `TEST`

## Measured Before → After Comparison

| Metric | Before (`QA-CLOSURE`) | After (`QA-LIGHT`) | Change |
|---|---|---|---|
| `dist/data/translations/` | `205.51 MB` | **`1.23 MB`** | **`-204.28 MB`** (all `1,019` source packs preserved in `public/`) |
| `dist/mediapipe/` (duplicate) | `18.07 MB` | **`0.00 MB`** | **Eliminated** (single canonical `dist/hands/` = `18.08 MB`) |
| **Signed APK Size** | `84,682,442` B (`80.76 MiB`) | **`36,681,425` B (`34.98 MiB`)** | **`-45.78 MiB` (`-56.7%`)** |
| **Vite Build Time** | `29.21s` | **`13.49s`** | **`2.16×` faster** |
| **Gradle `assembleRelease`** | `65s` | **`19s`** | **`3.4×` faster** |
| **Idle `TOTAL PSS`** | `112,466 KB` | **`108,887 KB`** | **`-3,579 KB`** |
| **Post-100-Tap `TOTAL PSS`** | `145,833 KB` | **`138,762 KB`** | **`-7,071 KB`** |
| **P99 Frame Latency** | `700 ms` | **`300 ms`** | **`-400 ms` (`-57%`)** |
| **100-Tap Jank (`SM-A127F`)** | `162/202 (80.20%)` | `165/201 (82.09%)` | **FAIL** (`<10%` target NOT met) |
| **Cold Start (1st post-install)** | `1759 ms` | `2646 ms` | **FAIL** (`<1000 ms` target NOT met on first post-install run) |

## Code Changes
- `vite.config.ts`: Pruned non-`gita_complete` bulk translation packs from `dist/data/translations/` (preserving all `1,019` packs in `public/data/translations/` for on-demand SHA-256 loading), eliminated duplicate `dist/mediapipe/`, and excluded unused `hand_landmark_full.tflite` (`5.48 MB`).
- `src/utils/offlineHandLandmarker.ts`: Pointed `locateFile` to canonical `/hands/` path matching `OfflinePalmViewer.tsx`.
- `scripts/run-tests.mjs`: Updated local MediaPipe path assertion to accept canonical `/hands/`.

## Remaining Honest Gates
- `<10%` navigation jank on `SM-A127F` Helio P35 WebView (`82.09%` currently).
- Airplane-mode MediaPipe positive/negative image corpus latency & thermal run.
- 14 regional languages without licensed source packs + human scholar review.
- Live Google Play Console SKUs + server billing credentials.
- Final AdMob `LIVE` keys (kept in `TEST` mode intentionally).
