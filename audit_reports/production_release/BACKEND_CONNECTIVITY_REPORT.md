# BACKEND & CONNECTIVITY REPORT

**Date:** 2026-12-26

## 1. Live Endpoint Probes (Actual Results)
| Endpoint | Status | Finding |
|---|---|---|
| `https://raw.githubusercontent.com/pranaycablo/aastha-puja-jaap/main/public/data/content-version.json` | **`200 OK`** | Live, valid JSON, synced with GitHub manifest SHA-256 (`731307720b2d7d95...` prior to Batch 41 push). |
| `https://aastha-puja-jaap-edge.workers.dev/api/config` | **`ERR fetch failed`** | Worker is **not currently deployed / reachable** under this subdomain. |
| `https://aastha-puja-jaap-edge.workers.dev/health` | **`ERR fetch failed`** | Same — requires owner's Cloudflare account (`wrangler deploy`). |

## 2. Offline Resilience
- Temporary backend/Worker unavailability does **NOT** block scripture reading, local Jaap/Mala counters, or cached offline chapters (verified by `CloudScriptureLoader` and `StartupCoordinator` automated tests in `npm test`).
- Cloud scripture downloads load directly from HTTPS GitHub raw origin (`raw.githubusercontent.com/pranaycablo/aastha-puja-jaap/main/`).

## 3. Security & Environment Separation
- `.env.example` updated: fixed `VITE_ADMOB_REWARDED_ID` test ID (`5354046379 → 5224354917`) and added `VITE_AASTHA_TRANSLATOR_URL=`.
- No secrets, keystore passwords, API tokens, or GitHub write tokens are committed or bundled in the APK.
