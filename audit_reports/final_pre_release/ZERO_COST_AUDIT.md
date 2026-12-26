# Zero Owner Cost Architecture Audit

- **Date:** 2026-12-26
- **Cloudflare Account Verified (Read-Only):** `Riturajvashisth@gmail.com's Account` (`6edee3f3b7b62dd9d923c1db5c2f71ea`)
- **Live Worker:** `https://aastha-puja-jaap-edge.nitya-jaap-app.workers.dev` (Version ID `5f46bb5f-82ab-4908-9a5d-7b6ef379c395`)

## Runtime-Enforced Zero-Cost Guards (Verified Live)
In both [wrangler.toml](file:///d:/Hindu%20Zaap%20App/backend/wrangler.toml) and [worker.js](file:///d:/Hindu%20Zaap%20App/backend/src/worker.js):
- `FREE_ONLY_MODE = "true"`
- `ALLOW_PAID_API = "false"`
- `ALLOW_PAID_INFERENCE = "false"`
- `ALLOW_AUTOMATIC_UPGRADE = "false"`
- `AI_DAILY_MAX_REQUESTS = "250"` (hard runtime cap well inside Cloudflare's free tier)

**Live `GET /api/config` Proof:**
```json
{
  "ok": true,
  "appVersion": "2.6.3",
  "allowedPackage": "com.aasthapujajaap.app",
  "integrityRequired": true,
  "costGuard": {
    "freeOnlyMode": true,
    "allowPaidApi": false,
    "allowPaidInference": false,
    "allowAutomaticUpgrade": false,
    "aiDailyLimit": 250
  }
}
```

## External Service Cost Audit
| Service | Current Mode | Owner Cost Risk | Protection Enforced |
|---|---|---|---|
| GitHub Raw CDN (77 books, 2,319 ch, 207,007 verses) | Public static repo | **$0** | Cached in IndexedDB on device |
| Cloudflare Workers (`aastha-puja-jaap-edge`) | Free plan | **$0** | No paid bindings (`PAYMENT_KV` / `PAYMENT_LOCK_DO` remain unactivated) |
| Cloudflare Workers AI (`@cf/meta/m2m100-1.2b`) | Free tier | **$0** (capped) | Isolate LRU cache (`300` entries) + hard `250/day` UTC quota (`checkAndIncrementDailyAiQuota`) + fail-closed when `FREE_ONLY_MODE !== "true"` |
| Paid Translation APIs (GCP / Azure / OpenAI) | **Disabled** | **$0** | `ALLOW_PAID_API=false` enforced in code |
| Google AdMob | **TEST Mode Only** | **$0** | `VITE_ADMOB_MODE=TEST`; live defaults removed from `admobConfig.ts` |
| Google Play Billing | Play Store channel only | **$0** (no real txns) | Dakshina policy-gated OFF; no live real-money testing performed |

## Honest Caveat
No free cloud tier guarantees unlimited scale. The isolate-level daily AI cap protects against runaway requests **per isolate**; for global strict accounting across many isolates, a persistent free KV counter is recommended when enabled. When free quotas are exhausted, the app falls back to original Sanskrit + cached translations (`TRANSLATION_PENDING`).
