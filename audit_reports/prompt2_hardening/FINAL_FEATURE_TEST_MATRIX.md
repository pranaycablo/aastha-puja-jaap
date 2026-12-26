# Final Feature Test Matrix — Aastha : Puja Jaap

- **Date:** 2026-12-26
- **Build Channel:** `playstore` (Google Play Billing only, AdMob TEST mode)
- **Automated Suite:** `ALL 48 TESTS PASSED` (`npm test`) | `npx tsc --noEmit` (`exit 0`)

| Feature Area | Automated Test | Code/Config Audit | Live Device E2E |
|---|---|---|---|
| Home / Navigation / Header / BottomNavBar | PASS | PASS (no floating banner overlap) | NOT TESTED (APK deferred) |
| Digital Jaap & Mala Counter (No-Ad Zone) | PASS | PASS (`STRICT_NO_ADS`) | NOT TESTED |
| Sacred Granth Library (`77` books, `2,319` ch, `207,007` verses) | PASS | PASS (`content-manifest.json` SHA-256 synced) | NOT TESTED |
| Cloud Scripture Loader & Offline Fallback | PASS | PASS (path traversal + corrupted cache recovery) | NOT TESTED |
| Kundali Engine (Lahiri Ayanamsa, J2000 & 1995 benchmarks) | PASS | PASS | NOT TESTED |
| Hast Rekha Engine (with & without DOB) | PASS | PASS (PDF XSS escaped) | NOT TESTED |
| Anka Jyotish Engine | PASS | PASS (rejects invalid DOB) | NOT TESTED |
| Daily Guidance / Rashifal / Panchang Localization | PASS | PASS (zero malformed Hinglish in tests) | NOT TESTED |
| 16-Language Framework & Aastha Translator Client | PASS (`e2e.test.mjs`) | PASS (Priority 1 client integrated) | NOT TESTED |
| AdMob Centralized Single Config (`TEST` mode default) | PASS (`ads:check`) | PASS (7 Official Google Test IDs) | NOT TESTED |
| Google Play Billing Single Catalog | PASS | PASS (Razorpay/UPI/PayPal gated OFF) | NOT TESTED (Play Console setup needed) |
| Dakshina Policy Gate | PASS | PASS (`PLAY_DAKSHINA_POLICY_ENABLED = false`) | N/A (Disabled) |
| PDF Generation Security (XSS / HTML escaping) | PASS | PASS | NOT TESTED |
