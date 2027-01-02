# 15 — Zero-Owner-Cost Capacity Report

- **Audited Commit (`HEAD`):** `f1ef5bc1bbb804de4d8441c8a79450bfe60b9751`
- **Cost Enforcement Commit:** `41ad81b` (`Remove unofficial Google GTX fallback from Worker under FREE_ONLY_MODE`)
- **Primary Config Files:** `backend/wrangler.toml`, `backend/src/worker.js`, `.github/workflows/translate-free-batch.yml`

---

## 1. Hard Free-Only Mode Safeguards (Verified in Code)

### `backend/wrangler.toml`
- `FREE_ONLY_MODE = "true"`
- `ALLOW_PAID_API = "false"`
- `ALLOW_PAID_INFERENCE = "false"`
- `ALLOW_AUTOMATIC_UPGRADE = "false"`
- `ENABLE_WORKERS_AI_INFERENCE = "false"`
- `AI_DAILY_MAX_REQUESTS = "0"`
- **No Workers AI binding** is declared — traffic cannot trigger billable model execution.
- Storage bindings use free-tier-compatible `PAYMENT_KV` and SQLite-backed Durable Object `PaymentReplayLock` (`new_sqlite_classes`).

### `backend/src/worker.js` (after commit `41ad81b`)
- **Unofficial Google GTX fallback completely removed** (`4 insertions, 29 deletions` in `backend/src/worker.js`).
- `/api/translate` checks the isolate-local LRU cache (`__aasthaTranslateCache`, max 300 entries); on cache miss:
  - If `ALLOW_PAID_API === "true"` → returns **HTTP `403`** (`PAID_API_FORBIDDEN`, `verificationStatus: "TRANSLATION_PENDING"`).
  - Otherwise → **fails closed** with **HTTP `503`** (`TRANSLATION_PENDING_OFFLINE_ONLY`, `verificationStatus: "TRANSLATION_PENDING"`).
- `/api/config` publicly reports `costGuard.freeOnlyMode: true`, `allowPaidApi: false`, `allowPaidInference: false`, `allowAutomaticUpgrade: false`, `workersAiInferenceEnabled: false`, `aiDailyLimit: 0`.
- **Minor stale comment defect found:** `backend/src/worker.js:656` still reads `// 5. Server-side translation endpoint (Cloudflare Workers AI free tier -> safe fallback)` even though neither Workers AI nor GTX fallback exists.

### Fail-Closed Exhaustion Behavior
| Component | When Free Quota Exhausts / Unavailable | Owner Cost Risk |
| --- | --- | --- |
| Worker `/api/translate` | Always returns `503 TRANSLATION_PENDING_OFFLINE_ONLY` (or `403 PAID_API_FORBIDDEN`); never calls paid APIs or Google GTX | **\$0.00** |
| Worker `/api/verify-purchase` / Razorpay / Webhook | Fails closed with `503` when secrets or replay store are missing; never auto-upgrades | **\$0.00** |
| Cloudflare Workers Free Tier | Hard cap at **100,000 requests/day**; returns HTTP `1027` / error instead of billing (no credit card auto-upgrade) | **\$0.00** |
| GitHub Raw (`raw.githubusercontent.com`) | Rate-limited / cached via Fastly CDN; no per-byte billing on public repositories | **\$0.00** |
| GitHub Actions (`public` repo) | Standard `ubuntu-latest` runners are free/unlimited on public repos; workflow explicitly guards `github.event.repository.visibility == 'public'` | **\$0.00** |

---

## 2. Corpus Footprint & Per-User Request Assumptions

- Full scripture corpus (LF-normalized): **167.73 MB** across **3,147** chapter files (**avg ~53.3 KB/chapter** raw JSON; ~15–18 KB gzipped).
- `content-version.json`: **294 bytes**.
- `content-manifest.json`: **894,773 bytes** (~874 KB raw; ~120 KB gzipped).
- Assumptions per active user (conservative steady-state with client-side local caching):
  - **GitHub Raw:** 1× `content-version.json` check/day + 2% daily manifest refresh + 3 new chapter fetches/day (average 53.3 KB raw / ~17 KB compressed) after first-install download.
  - **Cloudflare Worker:** 1× `/api/config` call/day + 0.1× `/api/verify-*` or misc call/day = **1.1 Worker requests/DAU/day**. (Note: `/api/translate` is offline-only and returns `503` without external API calls.)
  - **DAU/MAU ratio:** 25% (e.g., 10K MAU ≈ 2.5K DAU).

---

## 3. Mathematical Capacity Model (1K → 10M Users)

| Total Users (MAU) | Est. DAU (25%) | Worker Req/Day (1.1/DAU) | Cloudflare Free Cap (100K/day) | GitHub Raw Data/Day (Raw / Est. Gzip) | GitHub Actions Runs/Day (`translate-free-batch`) | Owner Cost | Operational Status |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| **1,000** | 250 | **275** | 0.28% | 44.5 MB / 13.7 MB | 6 (public, \$0) | **\$0** | **Comfortably Free** |
| **10,000** | 2,500 | **2,750** | 2.75% | 445 MB / 137 MB | 6 (public, \$0) | **\$0** | **Comfortably Free** |
| **100,000** | 25,000 | **27,500** | 27.50% | 4.45 GB / 1.37 GB | 6 (public, \$0) | **\$0** | **Fits Free Tier** |
| **1,000,000** | 250,000 | **275,000** | **275.00% (OVER)** | 44.5 GB / 13.7 GB | 6 (public, \$0) | **\$0** *(fails closed)* | **Worker Free Tier Exceeded** (must reduce `/api/config` polling to 1×/week or cache via CDN; otherwise rate-capped at 100K/day) |
| **10,000,000** | 2,500,000 | **2,750,000** | **2,750.00% (OVER)** | 445 GB / 137 GB | 6 (public, \$0) | **\$0** *(fails closed)* | **Exceeds Free Tier** — requires static CDN offload (e.g., cached JSON config + offline-first chapters); Worker cannot serve 2.75M/day on free tier |

### KV & Durable Object Free-Tier Limits (Cloudflare Free)
- **Workers KV Free:** 100,000 reads/day, 1,000 writes/day, 1,000 deletes/day, 1 GB storage.
  - Because `PAYMENT_KV` is only hit during payment/webhook events (not scripture reading), KV stays well within free limits up to **~1,000 payment verifications/day**.
- **Durable Object (SQLite) Free:** 100,000 requests/day; strongly consistent replay locking for payments only.
- **Scripture Reading:** **0 KV reads, 0 DO calls, 0 Workers AI calls.**

---

## 4. Key Capacity Findings & Risks

1. **Zero Surprise Bills Guaranteed:** `FREE_ONLY_MODE=true`, `ALLOW_PAID_API=false`, no Workers AI binding, and GTX removal (`41ad81b`) ensure owner cost stays **\$0.00** at every scale.
2. **Hard Bottleneck at ~360K MAU (≈90K DAU):** Assuming 1.1 Worker req/DAU/day, the Cloudflare Workers **100,000 req/day** free tier saturates around **~363,000 MAU** (~90,900 DAU). Beyond that, Worker requests fail closed unless `/api/config` is served from a cached static file/CDN and clients check once per week/app launch update.
3. **GitHub Raw Scale Risk:** GitHub Raw is **not** a formal high-SLA CDN for 10M-user apps (soft bandwidth/abuse throttling possible at >100 GB/day). For 1M+ MAU, mirror static chapter JSONs behind Cloudflare Pages/R2 or jsDelivr/multi-CDN.
4. **Stale Worker Comment:** Update `backend/src/worker.js:656` (outside this audit's scope because `src/` & worker edits are excluded) so the comment reflects offline-only `503` behavior.
