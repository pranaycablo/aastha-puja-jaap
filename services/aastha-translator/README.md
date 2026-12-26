# Aastha Independent On-Demand AI Translation Engine

Open-source-model-based, multilingual, page-wise on-demand translation service with permanent shared caching for **आस्था : पूजा जाप** (`com.aasthapujajaap.app`).

## 1. Selected Open-Source Model (MIT License)
- **Indic → Indic (15 Aastha languages incl. `san_Deva`):** `ai4bharat/indictrans2-indic-indic-dist-320M` (~1.3 GB, CPU/GPU) or `indictrans2-indic-indic-1B` (~4.2 GB, GPU recommended).
- **Indic → English:** `ai4bharat/indictrans2-indic-en-dist-200M` (~0.9 GB).
- **Excluded:** `facebook/nllb-200-distilled-600M` due to **CC-BY-NC-4.0** (non-commercial) license.
- **APK Decision:** Large weights (`0.9–4.2 GB`) are **NOT** bundled into the ~25 MB Android APK.

See [models.json](model-config/models.json), [language-mapping.json](language-mapping.json), and [scripture-glossary.json](scripture-glossary.json).

## 2. Quick Start (Local)
```bash
# 1. Start Aastha Translation Service (cache-only or connected to worker)
node services/aastha-translator/server/index.mjs

# 2. Run automated 14-scenario E2E test suite
node --test services/aastha-translator/tests/e2e.test.mjs
```

### Optional: Start Python AI4Bharat IndicTrans2 Inference Worker
```bash
pip install fastapi uvicorn torch transformers IndicTransToolkit sentencepiece
INDICTRANS2_MODEL=ai4bharat/indictrans2-indic-indic-dist-320M \
  uvicorn services/aastha-translator/server/indictrans2_worker:app --host 127.0.0.1 --port 8000

# Connect Node gateway to Python worker
INDICTRANS2_URL=http://127.0.0.1:8000 node services/aastha-translator/server/index.mjs
```

## 3. HTTP Endpoints
- `GET /health` — Service status, backend mode, cache & deduplication metrics.
- `GET /v1/languages` — All 16 Aastha language mappings (`FLORES-200` / `NLLB-200` / Unicode script checks).
- `POST /v1/translate/page` — Page-wise translation (max 40 verses/request, max 2,000 chars/verse, rejects personal user data fields).
- `GET /v1/cache/stats` — Permanent shared cache statistics.
- `POST /v1/cache/export` — Batch-export approved cached records into `public/data/translations/<lang>/` (no per-click Git commits).

## 4. Provider Resolution Priority
1. `SOURCE_VERIFIED` authentic edition translation
2. `HUMAN_REVIEWED` shared translation
3. Permanent shared cache (`MACHINE_TRANSLATED_UNVERIFIED`, source-hash validated)
4. Aastha self-hosted `IndicTrans2` Python worker
5. Authorized external provider (opt-in env vars only: `AUTH_TRANSLATE_URL` + `AUTH_TRANSLATE_TOKEN`)
6. Safe fallback — original Sanskrit preserved unchanged with `TRANSLATION_PENDING`

## 5. Estimated Monthly Operating Cost (No Paid Service Enabled)
- **1K DAU (cache-heavy):** `$0–$15/mo`
- **10K DAU:** `$35–$90/mo`
- **100K DAU:** `$180–$450/mo` (T4/L4 spot GPU + shared cache)

## 6. Security Rules
- Never expose GitHub write tokens, API keys, or model credentials in the APK.
- Personal user data (`birthDate`, `palmImage`, `email`, `phone`, `kundali`, etc.) is rejected with `HTTP 400`.
- All outputs are sanitized against HTML/XSS and verified against the target language script regex.
