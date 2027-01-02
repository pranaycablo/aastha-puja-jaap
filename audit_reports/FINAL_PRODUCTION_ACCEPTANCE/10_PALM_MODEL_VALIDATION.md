# Palm Model Validation Report — Hindu Zaap App

**Audit Scope:** `dist/hands/`, `src/utils/offlineHandLandmarker.ts`, `src/utils/hastRekhaEngine.ts`  
**Audit Date:** 2027-01-02

---

## 1. Honest Verdict

- **Offline Hand-Presence & 21-Landmark Model:** **EXISTS OFFLINE** (bundled MediaPipe Hands Lite v0.4 assets under `dist/hands/`).
- **Palm Crease-Line Recognition / Segmentation:** **NOT IMPLEMENTED AND NOT CLAIMED AS VALIDATED.**
- **Personalized Palmistry Predictions from Image Pixels:** **DISABLED** (`palmLineAnalysisAllowed: false`).

---

## 2. Bundled Offline Model Assets (`dist/hands/`)

Verified on disk via directory listing:

| File | Size (bytes) | Role |
|---|---:|---|
| `hand_landmark_lite.tflite` | 2,071,408 | MediaPipe Hands Lite 21-landmark TFLite model (~2.07 MB) |
| `hands_solution_packed_assets.data` | 4,326,731 | Packed palm detector & model assets |
| `hands_solution_packed_assets_loader.js` | 8,327 | Local asset loader |
| `hands_solution_simd_wasm_bin.wasm` | 6,026,259 | SIMD WebAssembly runtime |
| `hands_solution_simd_wasm_bin.js` | 276,479 | SIMD WASM JS glue |
| `hands_solution_wasm_bin.wasm` | 5,917,209 | Non-SIMD fallback WASM runtime |
| `hands_solution_wasm_bin.js` | 276,474 | Non-SIMD WASM JS glue |
| `hands.js` | 45,581 | MediaPipe Hands JS wrapper |
| `hands.binarypb` | 550 | Graph config |
| `hands_solution_simd_wasm_bin.data` | 0 | Empty placeholder file (expected for SIMD bundle) |
| `LICENSE.txt` | 9,307 | Apache-2.0 license notice |

No external CDN URL is used in `offlineHandLandmarker.ts`: `locateFile` maps directly to `/hands/${file}` (line 60).

---

## 3. Code-Level Safety & Truthfulness Gates

### A. `src/utils/offlineHandLandmarker.ts`
- Lazy-loads `@mediapipe/hands` with `maxNumHands: 1`, `modelComplexity: 0` (lite), `minDetectionConfidence: 0.7`, `minTrackingConfidence: 0.6`.
- Rejects missing images (`INVALID_IMAGE_INPUT`), absent hands (`NO_HAND_DETECTED`), and detections with `< 21` landmarks or confidence `< 0.7` (`LOW_CONFIDENCE`).
- Even on a valid 21-landmark detection, **strictly returns**:
  - `palmLineAnalysisAllowed: false` (typed literal `false` in `OfflineHandDetectionResult`)
  - `reasonCode: 'HAND_DETECTED_LANDMARKS_ONLY'`
  - Bilingual notice stating personalized palm-line predictions remain disabled (educational guide only).
- Note: A live-camera / real-hand-photo benchmark (precision/recall on diverse skin tones, lighting, and non-hand negatives) was **not** executed in this Node-only audit session.

### B. `src/utils/hastRekhaEngine.ts`
- `extractPalmImageMetrics()` (lines 188–300) explicitly sets `isValidPalm = false` for every image and rejects with `PALM_LANDMARK_MODEL_NOT_INSTALLED` (or `SOLID_OR_BLANK_IMAGE` / `NO_HUMAN_PALM_DETECTED` / `POOR_LIGHTING`), preventing false positives from skin-colored textures.
- `analyzeHands()` (lines 402–427) throws immediately when image metrics are present and unverified.
- All major line numeric scores are hardcoded to `0` (lines 529–538): `karmaVsDestinyScore`, `vitalityScore`, `estimatedLongevityYears`, `focusScore`, `emotionalScore`, `fortuneScore`, `fameScore`, `businessScore`, `compatibilityScore`.
- `extractCleanBwPalmLinesImage()` (lines 308–400) is an adaptive-threshold visual ridge/contrast filter for display only — it is **not** a validated crease-line classifier.
- **Caveat noted:** Mount `elevationPercent` (lines 566–639) still calculates non-zero percentages (`58%–95%`) from astrological dominance flags and default `60` zone energy when called without image metrics (DOB-only path). These must not be marketed as ML-measured palm topology.

---

## 4. What Can & Cannot Be Claimed for Production Release

- **Allowed claim:** *"100% offline hand-presence & 21-landmark detection (MediaPipe Hands Lite) with educational Samudrika Shastra guidance."*
- **Prohibited claim:** *"Validated AI palm-line reading, life-line longevity prediction, or crease-line segmentation from photos."*
