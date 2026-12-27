# AASTHA : PUJA JAAP — Deep 10X Production-Readiness Audit

**Date:** 2026-12-27  
**Package:** `com.aasthapujajaap.app` (`versionName: 2.6.3`, `versionCode: 9`)  
**Audit Scope:** All 5 owner-flagged critical areas + full codebase production blocker scan.

---

## Executive Verdict: **NOT YET FINAL PRODUCTION APPROVED**

Core offline calculations, zero-cost guards, AdMob TEST mode, and security checks are strong (**51/51 automated tests passing**), **but** 5 real-world production gates remain before Play Store release approval.

---

## 1. Status of the 5 Owner-Flagged Issues

| # | Issue | Fixed in Code Now | Honestly Still Pending (External / Larger Scope) |
|---|---|---|---|
| 1 | **🔴 Samsung Frame Drop** | `@media (pointer: coarse)` in `src/index.css` now disables all `backdrop-blur-*` passes (33 usages across components) + full-page fade/pulse animations; `RotatingMalaRosary` memoized without SVG drop-shadow. | Physical Samsung `SM-A127F` (`adb devices -l` empty) re-benchmark required to verify `<10%` jank after `backdrop-filter` removal. `App.tsx` still keeps visited tabs mounted with `className="hidden"`. |
| 2 | **🟠 16-Language Translation Truthfulness** | Verified exact manifest state: `public/data/translations/manifest.json` contains **36 SHA-256 verified files** (`gita_complete`, 18 chapters × `hi` & `en`, 701 verses). | Remaining **14 regional languages** and **76 other scripture books** are NOT yet human-reviewed in static packs. Existing Gita packs carry `reviewState: "SOURCE_BACKED_HUMAN_REVIEW_REQUIRED"`. |
| 3 | **🟠 Real Hand Detection Model** | **`HastRekhaSection.tsx` fixed NOW**: fails fast in `0 ms` with honest `PALM_LANDMARK_MODEL_NOT_INSTALLED` message (no more fake 2.7-second scanning progress animation!). Zero fake palm scores remain. | `@mediapipe/hands@0.4.1675469240` is listed in `package.json`, **but** WASM/model binary pipeline is not yet wired offline & tested against negative non-palm corpora (stripes/checkerboard/blank/fists). Individual palm-line reading remains honestly disabled until validated. |
| 4 | **🟠 Zero Cost at 1M Users** | Full `fetch()` audit completed across `src/`. Zero paid AI, geocoding, or ephemeris APIs. Cloudflare Worker enforces `FREE_ONLY_MODE="true"`, `ALLOW_PAID_API="false"`, `ALLOW_PAID_INFERENCE="false"`, `ENABLE_WORKERS_AI_INFERENCE="false"`, `AI_DAILY_MAX_REQUESTS="0"`. | **Hard architectural truth:** On-device math (`astronomy-engine`) & static GitHub packs = **₹0 per user**. However, Cloudflare Workers free tier has a hard daily request cap — **no code flag guarantees unlimited free cloud compute at 1M DAU**. Keep backend optional and fail-closed. |
| 5 | **🟠 Full Visual Audit of Every Screen & Modal** | Code-level honesty, contrast, fullscreen modal layering, and error propagation checks passing (`51/51` tests + `build:test`). | Complete screenshot walkthrough of every screen & modal across all 16 languages on both headless browser and physical Samsung device is still pending. |

---

## 2. Additional Deep 10X Production Blockers Found in Code

1. **P0 — Play Store Billing Backend Verification Still Unbound:**
   - `backend/wrangler.toml` has `PAYMENT_KV` and `PAYMENT_LOCK_DO` commented out (`placeholder`). Until live Cloudflare KV/DO bindings + Google Play Console SKUs + server-side purchase verification are configured, **do NOT enable real-money Play purchases**.
2. **P0 — Legacy Dead Payment Reference in `paymentHub.ts`:**
   - `src/services/payment/paymentHub.ts:147` still contains a legacy `/api/paypal/create-order` fetch call. Remove completely before Play Store production audit to avoid policy/review confusion.
3. **P1 — Secondary Endpoint Contract Mismatch in `aasthaTranslationClient.ts`:**
   - `src/utils/aasthaTranslationClient.ts:196` still tries `/v1/translate/page` before falling back to `/api/translate`. Simplify to `/api/translate` only so zero wasted 404 round-trips occur.
4. **P1 — Hidden Mounted Tabs in `src/App.tsx`:**
   - `MainLandingPage`, `JaapPage`, `MantraSelectionPage`, `SadhanaSetupPage`, and `SiddhiStatsPage` remain mounted in the DOM (`className="hidden"`) after first visit, holding memory on 3GB/4GB RAM devices like Samsung `SM-A127F`.
5. **P1 — AdMob Mode Safety:**
   - Current config is **`TEST` mode only** (all 7 official Google test IDs). Do NOT flip `VITE_ADMOB_MODE=LIVE` until final visual QA, Play Billing check, and owner sign-off are complete.
6. **P2 — Offline City Searchable Picker UI & Mean Node Verification:**
   - `offlineCityDatabase.ts` (83+ cities) is wired into `kundaliEngine.ts` & `userDailySolutionEngine.ts`, and `offlineAstronomyEngine.ts` computes all 9 Navagrahas (incl. Rahu/Ketu mean nodes). Next UX polish: expose a full searchable city picker + explicit `"Birth time unknown"` toggle in onboarding and Kundali forms, plus validate against external Swiss Ephemeris / NASA Horizons outputs.
