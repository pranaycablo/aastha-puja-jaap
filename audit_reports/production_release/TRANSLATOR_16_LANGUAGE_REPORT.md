# TRANSLATOR & 16-LANGUAGE REPORT

**Service Path:** `services/aastha-translator/`  
**Client Path:** `src/utils/aasthaTranslationClient.ts` (integrated into `src/utils/liveTranslator.ts`)  
**Cost Guard:** `FREE_ONLY_MODE=true` | `ALLOW_PAID_API=false` | `ALLOW_PAID_INFERENCE=false` | `authorizedIncrementalBudgetUSD=0`

## 1. Selected Open-Source Model
- **Indic → Indic (15 languages incl. `san_Deva`):** `ai4bharat/indictrans2-indic-indic-dist-320M` (**MIT License**, ~1.3 GB) or `1B` (~4.2 GB).
- **Indic → English:** `ai4bharat/indictrans2-indic-en-dist-200M` (**MIT License**, ~0.9 GB).
- **Excluded:** `facebook/nllb-200-distilled-600M` (`CC-BY-NC-4.0` non-commercial weight license).
- **APK Decision:** Weights are **NOT** bundled into the Android APK.

## 2. All 16 Approved Aastha Languages Matrix
| # | Code | Language | FLORES-200 | Script Check | Mapping & Validator | E2E Tested | Pre-translated Corpus Status |
|---|---|---|---|---|---|---|---|
| 1 | `sa` | Sanskrit (मूल) | `san_Deva` | Devanagari | READY | YES (source preserved unchanged) | **203,684** original verses |
| 2 | `hi` | Hindi | `hin_Deva` | Devanagari | READY | YES | **13,727** real HI verses |
| 3 | `en` | English | `eng_Latn` | Latin | READY | YES | **31,373** real EN verses |
| 4 | `bn` | Bengali | `ben_Beng` | Bengali | READY | YES (separate cache + script check) | On-demand via service |
| 5 | `as` | Assamese | `asm_Beng` | Bengali-Assamese | READY | Schema verified | On-demand via service |
| 6 | `ne` | Nepali | `npi_Deva` | Devanagari | READY | Schema verified | On-demand via service |
| 7 | `mai` | Maithili | `mai_Deva` | Devanagari | READY | Schema verified | On-demand via service |
| 8 | `kok` | Konkani | `gom_Deva` | Devanagari | READY | Schema verified | On-demand via service |
| 9 | `mr` | Marathi | `mar_Deva` | Devanagari | READY | Schema verified | On-demand via service |
| 10 | `gu` | Gujarati | `guj_Gujr` | Gujarati | READY | Schema verified | On-demand via service |
| 11 | `pa` | Punjabi | `pan_Guru` | Gurmukhi | READY | Schema verified | On-demand via service |
| 12 | `ta` | Tamil | `tam_Taml` | Tamil | READY | YES (on-demand + shared cache hit) | On-demand via service |
| 13 | `te` | Telugu | `tel_Telu` | Telugu | READY | Schema verified | On-demand via service |
| 14 | `kn` | Kannada | `kan_Knda` | Kannada | READY | Schema verified | On-demand via service |
| 15 | `ml` | Malayalam | `mal_Mlym` | Malayalam | READY | Schema verified | On-demand via service |
| 16 | `or` | Odia | `ory_Orya` | Odia | READY | Schema verified | On-demand via service |

## 3. Hosting & Local ML Status (Honest Report)
- **GitHub:** Hosts source code, manifests, scriptures, and batch-exported `public/data/translations/` JSON caches only (not an AI inference server).
- **Local Hardware:** `12` CPU cores, `137.6 GB` free disk, `fastapi` + `uvicorn` installed.
- **Python ML Runtime Blocker:** Current local Python is **`3.14.4`**; `torch`, `transformers`, `IndicTransToolkit`, and `sentencepiece` are **not yet installed** (use a separate `Python 3.11/3.12` venv to download/benchmark real MIT `IndicTrans2` weights cleanly).
- **Automated E2E Suite:** `services/aastha-translator/tests/e2e.test.mjs` — **PASS** (`319.28ms`, `0` failures).
- **Paid Hosting:** **None activated.** Estimated operating cost if deployed later: `$0–$15/mo` (1K DAU cache-heavy), `$35–$90/mo` (10K DAU), `$180–$450/mo` (100K DAU).
