# 04 — Samsung SM-A127F Performance Before / After (Live Measured 2027-01-02)

**Device:** Samsung SM-A127F (Android 13, 60 Hz, 720×1600)
**WebView Version:** `159.0.8154.107`
**Thermal State at Baseline:** `0` (AP 29.3°C, BAT 25.9°C, SKIN 25.9°C)
**Installed App:** `com.aasthapujajaap.app` v2.6.3 (versionCode 9, in-place update — data preserved)
**Baseline QA APK:** `46,630,314` bytes, SHA-256 `1D0A7E7670525ECF243EB75C096B329A61B4D3AAE8D327F92ACA40C4AD762BE3`
**Optimized QA APK:** `android/app/build/outputs/apk/release/app-release.apk` (`46,630,350` bytes, SHA-256 `07D3ADFC30B8FFF2C858265CCABA9F25517BD68CCCA0934115A71D1368D9938C`, `AAS_LOCAL_QA=true`, official TEST ads)
**Crash / ANR:** `0` crashes, `0` ANRs in `logcat -b crash`

## Kept Optimization Root-Cause Changes
- `src/index.css`:
  - Removed `will-change: scroll-position, opacity` and `isolation: isolate` from stacked tab layers; switched to opaque `z-index` occlusion (`z-index: 0` inactive / `z-index: 2` active) with `background-color: var(--aastha-canvas, #fffbf5)` so Skia avoids full-viewport layer blending and tile thrashing.
  - Extended `@media (pointer: coarse)` blur kill rule to `#root [class*="backdrop-blur"]` and added `.animate-ping`.
  - Disabled costly `box-shadow` on chrome bars (`aastha-chrome-top`, `aastha-chrome-bottom`), `.aastha-btn-primary`, `.shadow-xs`, `.shadow-2xs`, and `--tw-ring-shadow` (`ring-*`) on non-focus mobile surfaces.
  - Solid opaque chrome background `#C8460C` on `.aastha-chrome-top`/`.aastha-chrome-bottom` with `transform: translateZ(0)`.
- `src/App.tsx`: Added explicit `aria-hidden="false"` on the `guide` tab wrapper so it participates in the same z-index occlusion rule.
- `src/utils/scrollHelper.ts`: Avoided redundant `scroller.scrollTop = 0` write when already at `0`.

## Live Hardware Measurements (16 Bottom-Bar Taps × 3 Passes = 48 Transitions Each)
| Build / Pass | Taps | Late / Total Frames | Janky % | Legacy % | P50 (ms) | P90 (ms) | P95 (ms) | P99 (ms) | GPU P50 | Slow Draw |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Baseline Pass 1 | 16/16 | 21 / 21 | 100.00% | 100.00% | 69 | 300 | 350 | 700 | — | — |
| Baseline Pass 2 (warmed) | 16/16 | 15 / 15 | 100.00% | 100.00% | 31 | 69 | 69 | 69 | — | — |
| Baseline Pass 3 (warmed) | 16/16 | 15 / 15 | 100.00% | 100.00% | 30 | 69 | 77 | 77 | 5 ms | 15/15 |
| Discarded Trial (`visibility: hidden`) Pass 2 | 16/16 | 37 / 44 | 84.09% | 65.91% | 40 | 105 | 117 | 150 | 6 ms | 31 |
| **Optimized Pass 1** | 16/16 | 19 / 20 | 95.00% | 90.00% | **28** | **93** | **150** | **150** | 5 ms | 19 |
| **Optimized Pass 2 (warmed)** | 16/16 | 15 / 15 | 100.00% | 100.00% | **26** | **53** | **53** | **53** | 5 ms | 15 |
| **Optimized Pass 3 (warmed)** | 16/16 | 15 / 15 | 100.00% | 93.33% | **27** | **53** | **53** | **53** | 5 ms | 15 |
| **OPT2 (+2.81MB img opt, no rosary willChange) Pass 1** | 16/16 | 15 / 15 | 100.00% | 100.00% | 32 | 69 | 73 | 73 | **4 ms** | 15 |
| **OPT2 Pass 2 (warmed)** | 16/16 | 15 / 15 | 100.00% | 100.00% | 34 | 61 | 65 | 65 | **4 ms** | 15 |
| **OPT2 Pass 3 (warmed)** | 16/16 | 15 / 15 | 100.00% | 100.00% | 32 | 61 | 73 | 73 | **4 ms** | 15 |

**OPT2 QA APK:** `43,818,394` bytes (**−2.81 MB / 41.79 MB**), SHA-256 `836041916596829617466E939B58F6C6C4EBA4DCE7786DEE1FDCCC4C820FBA39`, cold launch `2155 ms`, `0` crashes/ANRs, post-5-tab PSS `145.7 MB` (vs baseline `154.2 MB`).
Images compressed (−90%): `real_shani.jpg` `850→71 KB`, `real_bhairav.jpg` `916→74 KB`, `real_gayatri.jpg` `839→70 KB`, `public/logo.png` `514→94 KB`.

## Measured Deltas (Baseline → Optimized)
- **Pass 1:** P50 `69 → 28 ms` (**−59%**), P90 `300 → 93 ms` (**−69%**), P99 `700 → 150 ms` (**−79%**)
- **Warmed P50:** `30–31 ms → 26–27 ms` (**−13% to −16%**)
- **Warmed P90/P95/P99:** `69–77 ms → 53 ms` (**−23% to −31%**)
- **Post-5-Tab Memory (PSS):** `154.2 MB → 138.0 MB` (**−16.2 MB / −10.5%**)

## Engineering Conclusion
- Meaningful, verified improvement across latency percentiles and RAM (`0` crashes/ANRs).
- **Acceptance Target `< 10%` janky frames during warmed 60 Hz navigation (`16.67 ms` deadline) remains `FAIL`** (currently `15/15` late at `26–27 ms` P50, `53 ms` P90/P99 due to WebView Skia `Slow issue draw commands` on Exynos 850).
- Reaching `< 10%` janky on SM-A127F requires deeper structural work (e.g., optimizing oversized Home images `real_shani.jpg` 831 KB / `logo.png` 502 KB, simplifying the 108-bead `RotatingMalaRosary` SVG `willChange: 'transform'`, or native Android tab container).
