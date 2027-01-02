# 19 — Regression Test Results

**Date:** 2027-01-02
**Git HEAD:** `f1ef5bc` (`Optimize Samsung WebView tab layers, remove mobile shadows/blurs, and compress 3.1MB images by 90%`)
**Environment:** Windows PowerShell 5.1, local workspace `d:\Hindu Zaap App` (automated checks only — not physical-device interactive tests)

## Summary Table
| # | Command | Exit Code | Status | Exact Key Output |
|---:|---|---:|---|---|
| 1 | `npm run ads:check` | `0` | **PASS** | `mode=TEST`, App ID `ca-app-pub-3940256099942544~3347511713`, `✅ AdMob config validation PASSED (TEST mode).` |
| 2 | `npx tsc --noEmit` | `0` | **PASS** | Zero TypeScript errors |
| 3 | `npm test` | `0` | **PASS** | `ALL 61 TESTS PASSED` |
| 4 | `node scripts/check-play-worker.mjs` | `0` | **PASS** | `PASS offline Publisher API verification fixtures` |
| 5 | `node scripts/check-play-billing.mjs` | `0` | **PASS** | `PASS Play Billing mocked purchase and restore guards` |
| 6 | `node scripts/check-india-places.mjs` | `0` | **PASS** | `PASS 549029 unique places, 790 districts` |
| 7 | `node scripts/check-book-sync.mjs` | `0` | **PASS** | `Verified 1019 translation packs` / `Verified 77 books and 3147 chapter files` |
| 8 | `node scripts/check-agni-six.mjs` | `0` | **PASS** | `49 numbered passages, 11 variants, source digest and key phrases checked` |
| 9 | `python scripts/check-translation-guards.py` | `0` | **PASS** | `77 books, 15 target languages, 3147 chapters, 321 require source review` |

## Notes
- All 9/9 automated regression checks exited with code `0`.
- Unit test log contained expected negative-path console notices (`UMP consent check failed: Error: Network offline`, `secureStorage integrity mismatch`, `[cloudScriptureLoader] SHA-256 mismatch`) from tests intentionally verifying fail-closed behavior.
- Note on test naming: one existing test in `npm test` prints `Android configuration locks package com.divyajaap.app` (historical package label inside test output), while `capacitor.config.ts` and `android/app/build.gradle` both use `com.aasthapujajaap.app`.
