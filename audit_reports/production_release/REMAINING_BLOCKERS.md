# REMAINING BLOCKERS (Honest Owner-Only & External Items)

**Date:** 2026-12-26

1. **Cloudflare Worker Deployment (Backend):** `https://aastha-puja-jaap-edge.workers.dev/api/config` returns `fetch failed`. Owner must deploy the Worker using their Cloudflare account (`wrangler deploy` + secrets via `wrangler secret put`) and confirm the live `VITE_BACKEND_URL`.
2. **Local AI4Bharat IndicTrans2 Model Weights:** Machine has `Python 3.14.4` (`12` CPU cores, `137.6 GB` free disk, `fastapi`+`uvicorn` installed). `torch`, `transformers`, `IndicTransToolkit`, and `sentencepiece` need a dedicated **`Python 3.11/3.12` virtual environment** to download and benchmark the MIT-licensed `indictrans2-indic-indic-dist-320M` (~1.3 GB) weights cleanly without breaking Python 3.14.
3. **Free Translation Daily Quotas:** Anonymous `Google GTX` and `MyMemory` hit `HTTP 429` daily limits periodically. Our circuit-breaker prevents wasted retries; bulk 16-language pre-translation requires either the local `IndicTrans2` worker or an owner-approved translation budget (`FREE_ONLY_MODE=true` remains locked).
4. **Live Ads & Billing Rollout (Owner-Only):** Currently in safe Google **TEST Mode** (`VITE_ADMOB_TEST_MODE=true`). Flip to live IDs and reconcile UI prices vs Play Billing SKUs only when approved for production rollout.
5. **Play App Signing SHA-256 & Privacy Policy URL:** Add Play App Signing SHA-256 to `SecurityGuardPlugin.java` and host committed `public/privacy-policy.html` on GitHub Pages / verified HTTPS URL before full Play Store production launch.
6. **Play Console Publication:** Final AAB upload/production rollout requires explicit owner approval (`Closed Testing`: 12 testers / 14 days).
