# Removed Artificial Prediction Percentages Report

| File | Previous Behavior | Current Honest Behavior |
|---|---|---|
| `src/utils/userDailySolutionEngine.ts` (`getUserDailySolution`) | Computed `baseScore + navataraBonus + moolankScoreBonus` returning `66%–98%` (e.g., `89%` / `93%` even without birth time/place) | `dayScorePercent = 0` unconditionally; verdict derived from qualitative Navatara & weekday Graha synergy only |
| `src/utils/userDailySolutionEngine.ts` (`getAll12DailyRashifal`) | Returned `94 + (num % 5)`, `86 + (num % 5)`, `80 + (num % 5)` seeded by Rashi number | `scorePercent = 0` unconditionally |
| `src/utils/hastRekhaEngine.ts` | Returned 8 image-signature-based scores (`karmaVsDestinyScore`, etc.) | All 8 scores `0`; `PALM_LANDMARK_MODEL_NOT_INSTALLED` thrown & propagated to UI |
| `src/utils/ankaJyotishEngine.ts` | Returned `1` on invalid/future DOB | Returns `0` via `parseValidatedBirthDate` |
