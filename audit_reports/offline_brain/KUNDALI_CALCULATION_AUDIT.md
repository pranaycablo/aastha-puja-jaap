# Kundali & Input Validation Calculation Audit

## Verified Fixes in This Phase
1. **Shared Birth Time Validation (`kundaliEngine.ts`):**
   - Imported `parseValidatedBirthTime` from `src/utils/birthInputValidator.ts`.
   - Added `birthTimeKnown?: boolean` to `KundaliAnalysis` and populated it in `generateOfflineKundali()`.
   - Empty or invalid birth time sets `birthTimeKnown: false`; valid time (e.g. `'06:00'`) sets `birthTimeKnown: true`.
2. **Invalid & Future DOB Consistency:**
   - `kundaliEngine.generateOfflineKundali(..., '2099-01-01', ...)` throws validation error.
   - `ankaJyotishEngine.calculateMoolank('2099-01-01')` and `calculateBhagyank('2099-01-01')` return `0`.
   - `userDailySolutionEngine.getUserDailySolution({ name: 'Kiran', dob: '2099-01-01', isProfileSet: true })` returns **`isPersonalized: false`** and **`dayScorePercent: 0`** (previous fake `93%` eliminated).
3. **Real Astronomical Foundation:**
   - See [ASTRONOMY_REFERENCE_RESULTS.csv](./ASTRONOMY_REFERENCE_RESULTS.csv) (21 rows across J2000.0, Summer Solstice 2026-06-21, and Active Date 2026-12-26).
   - J2000.0 (`2000-01-01T12:00:00Z`) verified: `julianDay = 2451545.0`, `lahiriAyanamsaDeg = 23.8531°`, Sun tropical `280.3686°` / sidereal `256.5156°` (धनु), Moon sidereal `199.4708°` (तुला, स्वाती).
4. **Summer Solstice Sunrise Fix Caught During CSV Validation:**
   - Initial `SearchRiseSet` started at `00:00 UTC` (`05:30 IST`), which missed early June 21 sunrises in Kolkata (`04:52 IST`), Varanasi (`05:08 IST`), and Delhi (`05:23 IST`).
   - Fixed by passing explicit `dayStartUtc` = local midnight (`00:00` in observer timezone) from `offlinePanchangEngine.ts` into `computeOfflineSkySnapshot()`.
   - Re-verified in [PANCHANG_CITY_VALIDATION.csv](./PANCHANG_CITY_VALIDATION.csv): all 8 city/date rows now produce complete Sunrise, Sunset, Rahu Kaal, Gulika Kaal, Yamaganda, Abhijit Muhurta, and Brahma Muhurta windows.

## Truthfulness Classification
- **Astronomical positions, Julian Day, Sunrise/Sunset:** `ASTRONOMICAL CALCULATION` (MIT `astronomy-engine`).
- **Lahiri Ayanamsa, Rashi, Nakshatra, Tithi, Rahu Kaal, Muhurtas:** `TRADITIONAL INTERPRETATION` built on `ASTRONOMICAL CALCULATION`.
- **Missing/Invalid birth details:** `INSUFFICIENT INFORMATION`.
