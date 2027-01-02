# Personalization Truth Audit — Hindu Zaap App

**Audit Scope:** `kundaliEngine.ts`, `offlineAstronomyEngine.ts`, `offlinePanchangEngine.ts`, `birthInputValidator.ts`, `offlineCityDatabase.ts`, `hastRekhaEngine.ts`, `offlineHandLandmarker.ts`  
**Audit Date:** 2027-01-02 (computed offline; zero fabricated values, zero `src/` edits)

---

## 1. Executive Summary

The core astronomical, Kundali, and Panchang pipelines are **genuinely date-, time-, and coordinate-dependent** and fail closed honestly when birth inputs are missing, malformed, future-dated, or outside the offline city database.

Two **real precision/truthfulness gaps** remain and are documented below with exact source locations:
1. **Planetary Ephemeris Divergence (`kundaliEngine.ts` vs `offlineAstronomyEngine.ts`):** `kundaliEngine.ts` uses a linear-element Keplerian solver rather than the bundled MIT `astronomy-engine` used by `offlineAstronomyEngine.ts` / `offlinePanchangEngine.ts`, causing up to **1.086°** difference for Mars, **0.608°** for Saturn, and **0.371°** for Jupiter.
2. **Residual Mount/Sign Heuristics in `hastRekhaEngine.ts`:** While `extractPalmImageMetrics()` and line vitality/focus/fame/fortune scores are honestly zeroed out until palm-line segmentation is validated, the 7 **mount `elevationPercent` values (58%–95%)**, `identifiedSigns`, and `remedialSuite` still compute astrological/heuristic outputs even when no valid palm image is present.

---

## 2. Verified Truthfulness Controls (PASS)

| Control | Evidence | Observed Result |
|---|---|---|
| **No arbitrary city fallback** | `kundaliEngine.ts:304-312` (`lookupCityCoordinates`) | Throws confirmation error for unknown cities (`Dibrugarh`, `Porbandar`, `Kanyakumari` all rejected cleanly; `isBirthPlaceFallback = false`) |
| **Missing/invalid birth time handling** | `birthInputValidator.ts:80-91`, `kundaliEngine.ts:577-579, 1021-1032` | Cases `K081`–`K086` return `birthTimeKnown: false`, `lagnaNumber: 0`, `houses: []`, and explicit message `जन्म समय अज्ञात — लग्न अनिश्चित` |
| **Invalid & future DOB rejection** | `kundaliEngine.ts:529-563` | Cases `K091`–`K100` (`2025-02-31`, `2023-02-29`, `1995-13-45`, `1995-04-31`, `2099-01-01`, `2030-06-15`, `invalid-date`, `""`, empty place, `1899-12-31`) all throw |
| **Date-dependent Lahiri Ayanamsha** | `kundaliEngine.ts:330-332`, `offlineAstronomyEngine.ts:81-84` | Advances `+1.06°` from 1950 (`23.16°`) to 2026 (`24.22°`), matching precession ~50.29″/yr |
| **Patna vs Mumbai coordinate sensitivity** | `K021` vs `K022` (`1995-05-15 06:00 IST`) | Identical Sun (`29.95°`) & Moon (`212.17°`); distinct Lagna: Patna = `वृषभ (Taurus) 13.83°`, Mumbai = `मेष (Aries) 27.80°` |
| **Actual local sunrise Panchang sampling** | `offlinePanchangEngine.ts:290-306` | 100/100 cases evaluate Tithi/Nakshatra/Yoga/Karana at actual local sunrise (11 cases earlier than 05:30 local time); 5 Kshaya & 1 Vriddhi transitions detected |
| **Zero fabricated palm-line scores** | `hastRekhaEngine.ts:255-268, 529-538` | `isValidPalm` forced `false`; `karmaVsDestinyScore`, `vitalityScore`, `estimatedLongevityYears`, `focusScore`, `emotionalScore`, `fortuneScore`, `fameScore`, `businessScore`, `compatibilityScore` all equal `0` |

---

## 3. Real Discrepancies & Remaining Caveats

### D1 — Planetary Longitude Precision Gap (Medium)
- **Where:** `src/utils/kundaliEngine.ts:375-415` (`PLANET_ELEMENTS`, `getPlanetGeocentricTropicalLong`) vs `src/utils/offlineAstronomyEngine.ts:127-133` (`astronomy-engine`).
- **Measured Max Discrepancy (across 87 valid computed cases, 1950–2026):**
  - Sun: `0.0181°` (1.1′) — **excellent**
  - Moon: `0.0782°` (4.7′) — **good** (100% Moon Sign & Nakshatra agreement)
  - Jupiter: `0.3709°` (22.3′)
  - Saturn: `0.6079°` (36.5′)
  - Mars: `1.0860°` (65.2′) — **can shift sign/degree near boundaries**
- **Root Cause:** `kundaliEngine.ts` uses simplified Keplerian elements without planetary perturbations or VSOP87 terms, whereas `offlineAstronomyEngine.ts` uses MIT `astronomy-engine`.
- **Recommendation:** Migrate `kundaliEngine.ts` planetary longitude calls to `offlineAstronomyEngine.ts` (`astronomy-engine`) in a future maintenance pass.

### D2 — Minor Lahiri Ayanamsha Anchor Difference (Low)
- `kundaliEngine.ts:331`: `23.85472 + T * 1.396971` (returned rounded to `.toFixed(2)`)
- `offlineAstronomyEngine.ts:83`: `23.85305556 + T * (5029.0966 / 3600.0)`
- Constant offset: `0.001664°` (~6″). Combined with `.toFixed(2)` rounding in `kundaliEngine.ts:1031`, max observed delta across 1950–2026 is `0.40′` (0.40 arcminutes).

### D3 — Offline City Coverage Gaps (Low / Operational)
- Three notable Indian cities tested (`Dibrugarh`, `Porbandar`, `Kanyakumari`) are absent from `offlineCityDatabase.ts` and `KNOWN_CITIES`. The engine **honestly fails closed** with a confirmation error rather than silently substituting Varanasi/Delhi.

### D4 — Residual Heuristic Outputs in `hastRekhaEngine.ts` (Medium / UX Clarity)
- Lines `566-639` still compute non-zero `elevationPercent` (58%–95%) for the 7 mounts using hardcoded `base + zoneEnergy * 0.22 + (dominant ? 10 : 0)` where `uEnergy`/`mEnergy`/`lEnergy` default to `60` when image metrics are absent.
- Lines `644-718` (`identifiedSigns`) and `720-764` (`recommendedMudras`) derive outputs from Kundali/Moolank/Bhagyank rules rather than computer-vision crease detection.
- **Note:** This is honestly labeled as astrological/educational fallback in `locationHi` when `hasPalmPhoto === false`, but UI copy should never imply those mount percentages were measured from a hand photo.

---

## 4. Supporting Evidence Files
- [07_KUNDALI_INDEPENDENT_VALIDATION.csv](file:///d:/Hindu%20Zaap%20App/audit_reports/FINAL_PRODUCTION_ACCEPTANCE/07_KUNDALI_INDEPENDENT_VALIDATION.csv) — 100 test cases (97 PASS, 3 `EXPECTED_MISSING_CITY`, 0 FAIL)
- [08_PANCHANG_REFERENCE_VALIDATION.csv](file:///d:/Hindu%20Zaap%20App/audit_reports/FINAL_PRODUCTION_ACCEPTANCE/08_PANCHANG_REFERENCE_VALIDATION.csv) — 100 test cases (100 PASS, 0 FAIL)
- [10_PALM_MODEL_VALIDATION.md](file:///d:/Hindu%20Zaap%20App/audit_reports/FINAL_PRODUCTION_ACCEPTANCE/10_PALM_MODEL_VALIDATION.md) — Offline MediaPipe hands asset & gating audit
