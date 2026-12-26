# Translator Integration & Real Benchmark Results

- **Date:** 2026-12-26
- **Live Endpoint:** `https://aastha-puja-jaap-edge.nitya-jaap-app.workers.dev/api/translate`
- **Client Adapter:** [aasthaTranslationClient.ts](file:///d:/Hindu%20Zaap%20App/src/utils/aasthaTranslationClient.ts)

## Contract Mismatch Resolved
Previously, `aasthaTranslationClient.ts` expected `/v1/translate/page` while the Cloudflare Worker exposed `/api/translate`.
- Updated `aasthaTranslationClient.ts` to default automatically to `BACKEND_BASE_URL` and adapt directly to `POST /api/translate` (with automatic `404` fallback if an external base URL does not implement `/v1/translate/page`).
- Preserves original Sanskrit text untouched; returns honest `TRANSLATION_PENDING` / `TRANSLATION_FAILED` when unavailable.

## Live Unmocked Cloudflare Worker `/api/translate` Evidence
Input: `"कर्म में ही तुम्हारा अधिकार है, फल में कभी नहीं।"` (`hi` → `en`)
- **1st Call (uncached):**
  - `provider`: `"cloudflare_workers_ai_m2m100_1_2b"`
  - `translatedText`: `"It is your right in work, never in fruit."`
  - `verificationStatus`: `"MACHINE_TRANSLATED_UNVERIFIED"`
  - `cacheHit`: **`false`**
- **2nd Call (identical text):**
  - `translatedText`: `"It is your right in work, never in fruit."`
  - `cacheHit`: **`true`** ✅ (zero extra AI neurons consumed)

## Real Unmocked Local CPU `mBART-50` Benchmark (`task-6182`)
Model: `facebook/mbart-large-50-many-to-many-mmt` (`use_safetensors=True`, load time `3087.5s` including download)
Input: `"कर्म में ही तुम्हारा अधिकार है, फल में कभी नहीं।"` (`hi_IN`)

| Target | Latency | Actual Output | Quality Verdict |
|---|---:|---|---|
| `en_XX` | `3.29s` | `You have the right in action, never in fruit.` | ✅ Accurate |
| `mr_IN` | `5.35s` | `तुम ् हाला कामातच अधिकार आहे, फलात कधीच नाही.` | ⚠️ Good meaning, minor token space |
| `bn_IN` | `3.17s` | `You have a right in action, never in fruit ।` | ❌ Wrong script (English) |
| `gu_IN` | `3.02s` | `कर्म ही तुम्हारा अधिकार है, फल पर कदापि नहीं` | ❌ Wrong script (Hindi) |
| `ta_IN` | `7.04s` | `"உங்களுடைய அதிகாரம் कर्मயில்தான், ஆனால் விளைவில் ..."` | ❌ Mixed Devanagari in Tamil |
| `te_IN` | `3.21s` | `మీరు कर्मలో స్వంత, फलలో ఎప్పుడూ` | ❌ Mixed Devanagari in Telugu |
| `ml_IN` | `3.55s` | `You have the right in action, never in fruition.` | ❌ Wrong script (English) |
| `ne_NP` | `4.22s` | `You have right in action, never in fruit.` | ❌ Wrong script (English) |

**Engineering Decision:** Unfine-tuned `mBART-50` is **NOT** enabled in production due to cross-script leakage on 6/8 languages. `M2M_SUPPORTED` in `worker.js` stays strictly restricted to verified languages (`hi, en, bn, mr, ml`), and machine translations are always labeled `MACHINE_TRANSLATED_UNVERIFIED`.
