# Offline Engine Integration Matrix

| User-Facing Module / Engine | Connected Offline Source | Key Function / Field | Status |
|---|---|---|---|
| `src/utils/offlinePanchangEngine.ts` | `src/utils/offlineAstronomyEngine.ts` (MIT `astronomy-engine`) | `computeOfflinePanchang()` — samples at **actual local sunrise**, returns `tithiWindow`, `nakshatraWindow`, `yogaWindow`, `karanaWindow`, `atSunrise`, `atCurrentTime`, `sunriseTithiContinuity` | ✅ Integrated & Verified |
| `src/utils/userDailySolutionEngine.ts` | `offlinePanchangEngine.ts` + `offlineCityDatabase.ts` + `kundaliEngine.ts` | `getUserDailySolution()` uses `computeOfflinePanchang()` for live location-aware Tithi, Paksha, Nakshatra, Abhijit Muhurta, Rahu Kaal; `isPersonalized` requires confirmed `birthPlace`; `dayScorePercent = 0` | ✅ Integrated & Verified |
| `src/utils/userDailySolutionEngine.ts` (`getAll12DailyRashifal`) | `kundaliEngine.ts` | Removed `'12:00'` and `'वाराणसी'` fallbacks; requires `birthPlace`; `scorePercent = 0` | ✅ Integrated & Verified |
| `src/utils/kundaliEngine.ts` | `birthInputValidator.ts` + `offlineCityDatabase.ts` | `generateOfflineKundali()` resolves coordinates/timezone from `offlineCityDatabase`; when `!birthTimeKnown`, returns `lagnaNumber: 0`, `lagnaSign: 'जन्म समय अज्ञात — लग्न अनिश्चित'`, `houses: []` | ✅ Integrated & Verified |
| `src/data/offlineCityDatabase.ts` | Static authorized dataset (83+ Indian & global cities) | `searchOfflineCities()`, `resolveOfflineCity()` with IANA timezone & UTC offset | ✅ Integrated |
| `src/components/HastRekhaSection.tsx` | `src/utils/hastRekhaEngine.ts` | Line ~196 `catch (err)` propagates real `err.message` (`PALM_LANDMARK_MODEL_NOT_INSTALLED`) instead of generic retake prompt | ✅ Fixed & Verified |

## Remaining Incremental Scope
- Full planetary node/house/Dasha calculation migration from `kundaliEngine.ts` into `offlineAstronomyEngine.ts`.
- Offline licensed MediaPipe Hands model bundling for genuine hand-landmark detection.
- Searchable city selector UI modal wired directly to `searchOfflineCities()`.
