# AASTHA PUJA JAAP — Production Blocker Closure Report

**Baseline Commit:** `4e51eec`  
**Date:** 2026-12-27 (IST)  
**Device Tested:** Samsung Galaxy A12 (`SM-A127F`, Android `13`, `720×1600`, `60Hz`, serial `RZ8RC0VM9XL`)  
**AdMob Mode:** `TEST` (all 7 official Google test IDs — intentionally unchanged)

---

## Gate Summary Table

| Phase / Gate | Status | Evidence |
|---|---|---|
| **TypeScript & Automated Tests** | **PASS** | `npx tsc --noEmit` exit `0`; `npm test` → **`ALL 51 TESTS PASSED`**; `npm run ads:check` → **`PASSED (TEST)`** |
| **Cold Start & RAM Leak Check (100 transitions)** | **PASS** | Cold start: **`813 ms`** (`WaitTime: 818 ms`). `TOTAL PSS`: Idle **`126,802 KB`** → after 100 tab taps **`135,920 KB`** (`+9 MB` delta, no unbounded leak). |
| **Phase 1 — `<10%` Janky Frames on SM-A127F** | **FAIL** | 100-tap reproducible run (`4 × 25` taps, `y=1450`): **`161/203 (79.31%)`** janky (`legacy: 133/203 = 65.52%`), `50th: 48ms`, `90th: 109ms`, `95th: 121ms`, `99th: 150ms`, `Missed Vsync: 0`, `Slow bitmap uploads: 0`, `Slow UI thread: 12`, `High input latency: 75`. Target `<10%` is NOT met. |
| **Phase 2 — Live Payment Backend (`PAYMENT_KV` / `PAYMENT_LOCK_DO`)** | **BLOCKED** | Wrangler is authenticated (`riturajvashisth@gmail.com`), `npx wrangler kv namespace list` returned **`[]`** (zero KV namespaces exist yet). `PAYMENT_KV` & `PAYMENT_LOCK_DO` remain commented in `backend/wrangler.toml`, and Google Play Console live SKU verification is pending owner authorization/creation. Legacy `/api/paypal/create-order` already disabled (`4e51eec`). |
| **Phase 3 — Offline MediaPipe Hand Landmarker** | **BLOCKED** | `@mediapipe/hands@0.4.1675469240` binaries exist inside `node_modules/@mediapipe/hands/` (`hand_landmark_lite.tflite` `2.07 MB`, `hand_landmark_full.tflite` `5.48 MB`, `hands_solution_wasm_bin.wasm` `5.92 MB`, etc.), **not** copied into `public/` or wired/validated yet. Individual palm scores remain honestly disabled (`PALM_LANDMARK_MODEL_NOT_INSTALLED`). |
| **Phase 4 — 16-Language Translation Coverage** | **FAIL** | See [`TRANSLATION_16_LANG_COVERAGE.csv`](./TRANSLATION_16_LANG_COVERAGE.csv): across `77` scripture books, only **`hi`** and **`en`** have static packs (`18` chapters / `701` verses of `gita_complete`, `SOURCE_BACKED_HUMAN_REVIEW_REQUIRED`). Remaining **`14` languages** have `0` static chapters. |
| **Phase 5 — Release Restrictions** | **PASS** | AdMob stays in **`TEST`** mode; **no production AAB generated**; **no Play Store publish**; **no secrets exposed**; owner data preserved in-place via `adb install -r`. |

---

## Overall Production Approval Verdict: **NOT APPROVED (2 FAIL, 2 BLOCKED)**

- Do **NOT** claim 100% production readiness while Phase 1 (`79.31%` jank > `10%`), Phase 2 (`PAYMENT_KV`/`PAYMENT_LOCK_DO`/Play SKUs), Phase 3 (MediaPipe wiring & validation), and Phase 4 (14 regional languages + scholar review) remain unresolved.
