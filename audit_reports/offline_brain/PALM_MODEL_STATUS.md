# Palm Model Status

- **Model Bundled:** NO (`PALM_LANDMARK_MODEL_NOT_INSTALLED`).
- **UI Behavior:** `HastRekhaSection.tsx` propagates the honest `analyzeHands()` limitation error message instead of asking repeatedly for clearer photos.
- **Individual Palm Predictions & Scores:** DISABLED (all 8 synthetic scores = `0`).
- **Educational Guide:** Available with clear non-scientific labeling.
- **Next Step:** Bundle a licensed offline MediaPipe Hand Landmarker model on Android and validate against negative non-palm corpora before enabling hand presence checks.
