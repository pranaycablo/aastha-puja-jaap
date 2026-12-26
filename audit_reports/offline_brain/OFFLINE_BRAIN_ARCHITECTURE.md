# Aastha Independent Offline Brain — Architecture

**Package:** `com.aasthapujajaap.app` (`v2.6.3`, `versionCode 9`)  
**Engine Status:** Offline-first, zero-network, zero-recurring-cost computation layer integrated.

## 1. Layered Calculation Architecture

| Layer | Module | Responsibility | Network / Cost |
|---|---|---|---|
| Shared Input Validator | `src/utils/birthInputValidator.ts` | Validates DOB (`parseValidatedBirthDate`), rejects impossible/future dates (`2099-01-01`, `2025-02-31`), validates birth time (`parseValidatedBirthTime`) without silently converting missing time to `12:00`. | Local / `₹0` |
| Astronomical Layer (Sayana) | `src/utils/offlineAstronomyEngine.ts` | MIT-licensed **`astronomy-engine@2.1.19`** wrapper computing Julian Day, Greenwich/Local Sidereal Time, geocentric apparent tropical longitudes (Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn), Moon phase angle, Sunrise & Sunset UTC. | Local / `₹0` |
| Vedic Sidereal Layer (Nirayana) | `src/utils/offlineAstronomyEngine.ts` | Standard **Lahiri (Chitrapaksha) Ayanamsa** (`23.85305556°` at J2000.0 + `50.290966"/yr`), converts tropical → sidereal longitudes, Rashi (`1..12`), Nakshatra (`1..27`), Pada (`1..4`). | Local / `₹0` |
| Location-Aware Panchang | `src/utils/offlinePanchangEngine.ts` | Computes Tithi, Paksha, Nakshatra, Yoga, Karana, Sunrise, Sunset, Rahu Kaal, Gulika Kaal, Yamaganda, Abhijit Muhurta, Brahma Muhurta strictly from city latitude/longitude/timezone (searches from **local midnight `dayStartUtc`** to capture early summer sunrises `<05:30 IST`). | Local / `₹0` |
| Kundali Engine | `src/utils/kundaliEngine.ts` | Integrates `parseValidatedBirthTime` and records explicit `birthTimeKnown: boolean`; rejects future/invalid DOB. | Local / `₹0` |
| Daily Solution & Numerology | `src/utils/userDailySolutionEngine.ts`, `src/utils/ankaJyotishEngine.ts` | Unpersonalized/future DOB returns `isPersonalized: false` and **`dayScorePercent: 0`**; invalid/future DOB in numerology returns `0`; invalid names return empty `cleanName` (no `'SADHAK'` fallback). | Local / `₹0` |
| Honest Palmistry Boundary | `src/utils/hastRekhaEngine.ts` | Returns `isValidPalm: false` with `rejectionReason: 'PALM_LANDMARK_MODEL_NOT_INSTALLED'`, zeroes all 8 synthetic scores, and surfaces a clear model-limitation message instead of repeatedly asking for clearer photos. | Local / `₹0` |

## 2. Licensing Verification
- **`astronomy-engine` (`2.1.19`)**: MIT License (`https://github.com/cosinekitty/astronomy`). Fully permitted for commercial & offline mobile bundling.
- Zero external paid ephemeris APIs or recurring cloud compute.

## 3. Known Remaining Boundaries
- Planetary nodes (Rahu/Ketu mean node), full house/Navamsha/Vimshottari Dasha migration into `offlineAstronomyEngine.ts`, and historical IANA timezone database lookup remain incremental follow-ups.
- Real palm-line detection requires an offline licensed hand-landmark + line-segmentation model (e.g., MediaPipe Hands — not yet bundled).
