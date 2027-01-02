# 11–22 Consolidated Production Acceptance Evidence Summary

See companion files in this directory for Executive Verdict (`00_EXECUTIVE_VERDICT.md`), Issue Register (`01_COMPLETE_ISSUE_REGISTER.csv`), and Samsung Performance (`04_SAMSUNG_PERFORMANCE_BEFORE_AFTER.md`).

- **02/03 Screen, Button, Modal Coverage:** NOT EXHAUSTIVELY RETESTED in this session (SM-A127F detached). Static/unit coverage passed (`61/61`).
- **05 Audio Asset & Playback Results:** BLOCKED for new physical-device listening (SM-A127F detached). Prior hardware spot-checks confirmed Krishna mantra preview (~5.6s speech), Ganesh Aarti spoken playback/stop, and Hindi Gita sample (`SAMSUNG_PLACE_AND_AUDIO_RETEST.md`, `SAMSUNG_DRAW_AND_PLAY_ACCESS.md`).
- **06 Birthplace & Profile Validation:** **PASS (automated)** — `node scripts/check-india-places.mjs` verified **549,029 unique places, 790 districts**.
- **07/08 Kundali & Panchang Validation:** **PASS (existing suite)** — J2000.0 New Delhi & 1995-05-15 Varanasi astronomical checks, DST/timezone handling, separate birth vs current city, Patna vs Mumbai location sensitivity verified in `npm test` (61/61). Full 100-case external ephemeris cross-check NOT RUN in this session.
- **09 Personalization Truth Audit:** **PASS (automated regressions)** — rejects non-palm, future DOB, invalid Moolank/Bhagyank, `SADHAK` replacement, unpersonalized DailySolution.
- **10 Palm Model Validation:** Offline MediaPipe hand-landmark assets bundled (`dist/hands/hand_landmark_lite.tflite`, wasm files). Crease/palm-line recognition is **NOT** claimed as validated.
- **11 Scripture Authenticity:** **77 books, 3,147 chapter files, 159.96 MB**; `check-book-sync.mjs` PASS; `check-translation-guards.py` PASS (`321` chapters require source review).
- **12 Agni Purana 50-Verse Check:** `node scripts/check-agni-six.mjs` **PASS** (`49` numbered passages, `11` variants, source digest and key phrases checked; no 50th verse invented).
- **13 Translation Matrix:** `1,019` verified packs on `main` (`509` hi / `510` en). `27` `review/indictrans2-*` branches active covering all `15 / 15` target languages at `$0` cost.
- **14 GitHub Auto-Sync:** `main` and `origin/main` synced at `9831e66` (catalog commit `6661b7f` SHA-256 live-verified `e0622ce1...`).
- **15 Zero Owner Cost:** `FREE_ONLY_MODE=true`, `ALLOW_PAID_API=false`, `ENABLE_WORKERS_AI_INFERENCE=false`, `AI_DAILY_MAX_REQUESTS=0` in `backend/wrangler.toml` and `cost-guard.json`. Open risk: unofficial `google_gtx_fallback` at `backend/src/worker.js:694-718`.
- **16 Play Billing:** `check-play-worker.mjs` & `check-play-billing.mjs` **PASS (fixtures)**. Real Publisher API **BLOCKED** (case `2-6487000042223`, `401 permissionDenied`).
- **17 Test Ads:** `npm run ads:check` **PASS (`mode=TEST`)** (`ca-app-pub-3940256099942544~3347511713`).
- **18 Security & Privacy:** No secrets printed or committed; historical retired key noted in `BOOK_SYNC.md`.
- **19 Regression Results:** `ads:check` (0), `tsc --noEmit` (0), `npm test` (0, 61/61), `check-play-worker.mjs` (0), `check-play-billing.mjs` (0), `check-india-places.mjs` (0), `check-book-sync.mjs` (0), `check-agni-six.mjs` (0), `check-translation-guards.py` (0).
- **20 Final APK Verification:** **NOT BUILT / BLOCKED** for physical acceptance in this session (SM-A127F not attached; no stale APK claimed as fresh).
- **21 External Blockers:** (1) SM-A127F detached from USB/ADB, (2) Google Play case `2-6487000042223` (`401 permissionDenied`), (3) Owner production AdMob IDs, (4) Human review of `review/indictrans2-*` drafts & `321` flagged chapters.
- **22 Independent Re-Audit:** Matches all command exit codes captured live on `2027-01-01` at HEAD `9831e66`.
