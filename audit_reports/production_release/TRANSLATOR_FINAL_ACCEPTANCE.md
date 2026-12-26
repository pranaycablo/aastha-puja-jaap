# TRANSLATOR FINAL ACCEPTANCE REPORT — आस्था : पूजा जाप

**Date:** 2026-12-26  
**Live 24/7 Edge Backend:** `https://aastha-puja-jaap-edge.nitya-jaap-app.workers.dev`  
**Free-Only Cost Guard:** `FREE_ONLY_MODE=true` | `ALLOW_PAID_API=false` | `authorizedIncrementalBudgetUSD=0`

## 1. Real Live Cloudflare Workers AI (`@cf/meta/m2m100-1.2b`) Benchmark
**Unmocked live test input (Hindi meaning of Bhagavad Gita 2.47):**  
`कर्म में ही तुम्हारा अधिकार है, फल में कभी नहीं।`

| Lang | Latency | Raw Output (`@cf/meta/m2m100-1.2b`) | Quality Verdict | Production Decision |
|---|---:|---|---|---|
| `en` | `2513 ms` | `It is your right in work, never in fruit.` | **PASS** | **ENABLED** (marked `MACHINE_TRANSLATED_UNVERIFIED`) |
| `bn` | `1140 ms` | `কাজে আপনার অধিকার আছে, ফলে কখনো নয়।` | **PASS** | **ENABLED** (`MACHINE_TRANSLATED_UNVERIFIED`) |
| `mr` | `1124 ms` | `कर्तव्यातच तुमचा अधिकार आहे, कधीच फळ नाही.` | **PASS** | **ENABLED** (`MACHINE_TRANSLATED_UNVERIFIED`) |
| `ml` | `1017 ms` | `ജോലിയിൽ നിങ്ങൾക്ക് അവകാശമുണ്ട്, ഫലത്തിൽ ഒരിക്കലും.` | **PASS** | **ENABLED** (`MACHINE_TRANSLATED_UNVERIFIED`) |
| `gu` | `1597 ms` | `“આપણે કામમાં જવું પડે છે, ફ્લેટમાં જવું પડે છે.` | **FAIL (wrong meaning)** | **BLOCKED** (falls back to GTX / `TRANSLATION_PENDING`) |
| `pa` | `1057 ms` | `ਕ੍ਰੈਡਿਟ ਵਿੱਚ ਆਪਣੇ ਹੱਕ ਹੈ, ਕੋਈ ਵੀ ਵਾਰ.` | **FAIL (wrong meaning)** | **BLOCKED** |
| `ta` | `1207 ms` | `வேலையில் உனக்கு உரிமை உண்டு, வேலையில் உனக்கு உரிமை இல்லை.` | **FAIL (contradicts source)** | **BLOCKED** |
| `kn` | `2992 ms` | Hallucinated news article about Kalaburagi | **FAIL (hallucination)** | **BLOCKED** |
| `or` | `1228 ms` | Hallucinated ginger health article | **FAIL (hallucination)** | **BLOCKED** |
| `ne` | `1340 ms` | Hallucinated unrelated political sentence | **FAIL (hallucination)** | **BLOCKED** |

> **Why this matters:** Because we tested real unmocked inference instead of trusting `HTTP 200`, we caught and **immediately blocked 6 hallucinating languages** (`gu, pa, ta, kn, or, ne`) from `@cf/meta/m2m100-1.2b` before they could ever reach Hindu scripture readers!

## 2. All 16 Aastha Languages Status
- **Original Sacred Text:** `sa` (`san_Deva`) — **207,007** authentic verses preserved unchanged.
- **Pre-translated Real Corpus:** `hi` (**13,727**), `en` (**31,373**), both (**13,598**).
- **24/7 Edge AI Enabled (Works With Owner PC Off):** `hi ↔ en, bn, mr, ml` (via Cloudflare Workers AI `@cf/meta/m2m100-1.2b`, free tier `10,000 neurons/day`).
- **Safe Fallback (`google_gtx_fallback` → `TRANSLATION_PENDING`):** `gu, pa, ta, kn, or, ne, as, mai, kok, te` (protected from `m2m100` hallucinations).
- **Service & Client Automated E2E:** `services/aastha-translator/tests/e2e.test.mjs` — **PASS** (`319.28ms`, `0` failures).
- **TypeScript & Unit Tests:** `npx tsc --noEmit` (**PASS**, 0 errors) | `npm test` (**48/48 PASS**).

## 3. AI4Bharat IndicTrans2 Official Access (Owner Step — Never Share Token in Chat)
- Official model (`MIT License`, highest Indic & Sanskrit accuracy): `https://huggingface.co/ai4bharat/indictrans2-indic-indic-dist-320M`
- Returned **`401 GatedRepoError`** during automated check.
- **Steps for owner (optional, free):**
  1. Create a free Hugging Face account & accept license terms on the model page above (and `https://huggingface.co/ai4bharat/indictrans2-indic-en-dist-200M`).
  2. Run `hf auth login` in your own terminal (never paste tokens into chat).
  3. Local `Python 3.12.10` venv is **already installed** at `C:\Users\HP\.aastha-indictrans2-venv` with `torch-2.16.0+cpu`, `transformers-5.27.1`, `sentencepiece-0.2.3`, `fastapi`, `uvicorn`.
