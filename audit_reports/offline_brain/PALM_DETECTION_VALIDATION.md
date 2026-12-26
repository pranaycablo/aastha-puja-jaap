# Palm Detection (Hast Rekha) Validation Report

## Current Honest Status
- **Image-based personalized palm reading:** **DISABLED (`PALM_LANDMARK_MODEL_NOT_INSTALLED`)**.
- **Reason:** Previous skin-color / edge-density heuristics falsely accepted brown striped and checkerboard test images as valid palms.
- **Current Engine Behavior (`src/utils/hastRekhaEngine.ts`):**
  - `extractPalmImageMetrics()` returns `isValidPalm: false` with `rejectionReason: 'PALM_LANDMARK_MODEL_NOT_INSTALLED'`.
  - All 8 synthetic palm scores (`karmaVsDestinyScore`, etc.) remain `0`.
  - `analyzeHands()` now surfaces an **honest feature-limitation message** explaining that the offline hand-landmark/palm-line model is not yet installed, instead of repeatedly asking the user to retake a clearer photo.
- **Allowed Content:** Educational palmistry guide with traditional interpretations clearly labeled as non-scientific.

## Requirement for Future Re-Enablement
1. Bundle a legitimately licensed offline hand-landmark detector (e.g., MediaPipe Hands / TFLite).
2. Separately validate palm-line segmentation accuracy against a labeled corpus including non-palm negatives (white, black, solid, brown stripes, brown checkerboard, landscapes, objects, closed fists, partial palms).
3. Never restore image-signature-based Lagna, Moolank, Bhagyank, lifespan, wealth, or accident scores.
