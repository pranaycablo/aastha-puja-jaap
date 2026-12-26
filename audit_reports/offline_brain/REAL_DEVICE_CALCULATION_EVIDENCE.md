# Real Device Calculation Evidence

**Checked At:** 2026-12-26 (IST)  
**ADB Status:** `adb devices -l` returned empty (`List of devices attached` — Samsung `SM-A127F` not currently connected via USB/ADB).

## Honest Status
- No new QA APK installation or physical-device screenshot verification was executed in this turn because no Android device is attached.
- Once the Samsung Galaxy A12 (`SM-A127F`) is reconnected, sync Capacitor (`npx cap sync android`), build the internal QA APK into `QA_BUILD/`, install in-place via `adb install -r` (preserving owner data), and verify live screens for:
  1. Location-aware sunrise Tithi & Muhurtas switching when current city changes.
  2. Missing birth time showing `जन्म समय अज्ञात — लग्न अनिश्चित` (never confirmed Leo Lagna).
  3. Missing birthplace requiring city confirmation (`isPersonalized: false`).
  4. Hast Rekha displaying the honest `PALM_LANDMARK_MODEL_NOT_INSTALLED` message.
  5. Zero artificial prediction percentages on daily cards.
