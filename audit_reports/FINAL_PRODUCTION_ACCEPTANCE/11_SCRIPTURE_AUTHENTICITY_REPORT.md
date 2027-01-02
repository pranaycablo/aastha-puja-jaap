# 11 — Scripture Authenticity Report

- **Audited Commit (`HEAD`):** `f1ef5bc1bbb804de4d8441c8a79450bfe60b9751`
- **Source Directory:** `public/data/scriptures/`
- **Verification Scripts Run:**
  - `node scripts/check-book-sync.mjs` → **PASS** (`Verified 1019 translation packs`, `Verified 77 books and 3147 chapter files`)
  - `node scripts/check-agni-six.mjs` → **PASS** (`49 numbered passages, 11 variants, source digest and key phrases checked`)
  - `python scripts/check-translation-guards.py` → **PASS** (`77 books, 15 target languages, 3147 chapters, 321 require source review`)

---

## 1. Corpus Totals (Live Disk Scan)

| Metric | Exact Value | Notes |
| --- | ---: | --- |
| Total Books | **77** | Verified by `check-book-sync.mjs` & `check-translation-guards.py` |
| Total Chapter Files | **3,147** | All `chapter_*.json` files indexed in `content-manifest.json` |
| `shlokas`-schema Chapters | **2,791** | **227,767** `shlokas` entries; all include `sourceUrl` |
| `sections`-schema Chapters | **356** | **98,683** extracted verses via `extract_verses()`; no top-level `sourceUrl` |
| Total Extracted Verses / Passages | **326,450** | Combined via `scripts/translate-free-batch.py:extract_verses()` |
| Zero-Verse Chapters | **0** | Every chapter contains at least 1 extracted passage |
| 1-Verse Stub / Single-Entry Chapters | **236** | 235 in `sections` schema (short summaries/placeholder modules, ~1.7–2.0 KB) + 1 in `shlokas` schema (`agni_purana/chapter_3.json`, 18,156 bytes — joined text block) |
| Catalog Size (LF-normalized) | **167,726,560 bytes** | `159.96 MB` — exact match in `content-manifest.json` & `content-version.json` |
| Disk Size (Windows CRLF checkout) | **167,752,738 bytes** | `+26,178 bytes` across 234 CRLF files; `check-book-sync.mjs` normalizes `\r\n → \n` before SHA-256 verification |
| Chapters Flagged for Source Review | **321** | From `check-translation-guards.py` (`10.20%` of corpus) |

---

## 2. Source Review Flagged Chapters (`321` Total)

Breakdown from `scripts/translate-free-batch.py:source_problem()`:

| Guard Reason | Chapter Count | Share of Flagged |
| --- | ---: | ---: |
| `editorial notes or joined verses` | **182** | 56.70% |
| `missing or oversized input` (>800 chars or empty) | **139** | 43.30% |
| **Total Flagged** | **321** | **100.00%** |

Top 15 books by flagged chapter count:

| Book ID | Flagged Chapters |
| --- | ---: |
| `agni_purana` | 57 |
| `matsya_purana` | 57 |
| `yajurveda_complete` | 39 |
| `brahma_purana` | 28 |
| `atharvaveda_complete` | 20 |
| `vishnu_purana` | 18 |
| `brahmavaivarta_purana` | 13 |
| `shrimad_bhagavata_purana` | 13 |
| `devi_bhagavata_purana` | 10 |
| `garuda_purana` | 10 |
| `rigveda_complete` | 10 |
| `vayu_purana` | 8 |
| `ramcharitmanas_complete` | 7 |
| `manusmriti_complete` | 5 |
| `narada_purana` | 4 |

---

## 3. Chapter Numbering Gaps (`11` Books)

No book starts above chapter 1 (`0` start-offset anomalies), **11 books** have internal numbering gaps:

| Book ID | File Count | Min–Max Chapter | Gap Ranges | Sample Missing Ranges |
| --- | ---: | --- | ---: | --- |
| `agni_purana` | 245 | 1–382 | 29 | `18-18`, `24-24`, `31-32`, `36-36`, `53-53` |
| `brahma_purana` | 215 | 1–219 | 4 | `7-7`, `25-25`, `121-121`, `198-198` |
| `devi_bhagavata_purana` | 305 | 1–318 | 1 | `268-280` |
| `garuda_purana` | 239 | 1–240 | 1 | `207-207` |
| `markandeya_purana` | 18 | 1–81 | 9 | `6-6`, `10-14`, `16-22`, `24-28`, `30-48` |
| `matsya_purana` | 285 | 1–291 | 4 | `53-55`, `129-129`, `150-150`, `277-277` |
| `narada_purana` | 201 | 1–207 | 4 | `16-16`, `34-35`, `38-39`, `71-71` |
| `padma_purana` | 103 | 1–322 | 2 | `22-22`, `83-300` |
| `shatapatha_brahmana` | 248 | 1–444 | 51 | `6-6`, `9-9`, `26-31`, `34-34`, `36-36` |
| `shrimad_bhagavata_purana` | 305 | 1–425 | 17 | `94-94`, `96-105`, `107-107`, `109-114`, `151-151` |
| `vishnu_purana` | 109 | 1–160 | 7 | `27-27`, `30-30`, `32-33`, `57-100`, `131-131` |

---

## 4. `skanda_purana` Source Offset Defect

Direct inspection of `public/data/scriptures/skanda_purana/chapter_*.json` confirms a **khanda/chapter offset mismatch**:

- `chapter_1.json` (`ch=1`, 38 verses) points to:
  `https://sa.wikisource.org/wiki/स्कन्दपुराणम्/खण्डः_५_(अवन्तीखण्डः)/रेवा_खण्डम्/अध्यायः_०४६`
  *(Avanti Khanda / Reva Khanda, Chapter 46 — NOT Mahesvara Khanda Chapter 1)*
- `chapter_2.json` through `chapter_5.json`: `sections` schema (no top-level `sourceUrl`).
- `chapter_6.json` through `chapter_35.json`: consistently point to:
  `https://sa.wikisource.org/wiki/स्कन्दपुराणम्/खण्डः_१_(माहेश्वरखण्डः)/केदारखण्डः/अध्यायः_०६` .. `अध्यायः_३५`.

**Defect:** `skanda_purana/chapter_1.json` is mapped from the wrong khanda/chapter (`5/Reva/46` instead of `1/Kedara/1`).

---

## 5. URL Integrity — Hash-Locked URLs vs Duplicate/Shared URLs

- **Literal fragment/revision hash-locked URLs (`#`, `%23`, `oldid=`):** **0** found across all `chapter_*.json` files in `public/data/scriptures/`.
- **Duplicate / Shared `sourceUrl` Groups Found (`3` groups):**
  1. `adhyatma_ramayana`: `chapter_1.json`–`chapter_5.json` all share root page `https://sa.wikisource.org/wiki/अध्यात्मरामायणम्`
  2. `ganesh_purana`: `chapter_1.json` and `chapter_15.json` both share `https://sa.wikisource.org/wiki/गणेशपुराणम्/खण्डः_१(उपासनाखण्डम्)/अध्यायः_१५`
  3. `nyaya_darshana`: `chapter_1.json` and `chapter_3.json` both share `https://sa.wikisource.org/wiki/न्यायसूत्राणि/अध्यायः_३`

All 3 groups represent real provenance ambiguity (either multi-chapter book-root URL or duplicate chapter source mapping) and require editorial cleanup before declaring full provenance closure.

---

## 6. Agni Purana Chapter 6 Special Verification

- Source SHA-256 of joined Sanskrit `shlokas`: `1b4492ca0bf55d8e0e42324e428c1720f3dad0ce1e85d47fc00b24fc4c62bf12` (**EXACT MATCH**).
- Structure: **49** canonical numbered passages (`६.००१`–`६.०४९`), **1** trailing colophon (`इत्यादि`), and **1** 50th array element containing `टिप्पणी` + **11** textual variants (`पाठभेद`).
- **NO 50th verse exists and NO 50th verse has been invented.** See `12_AGNI_PURANA_50_VERSE_REVIEW.csv` (all 61 rows marked `REVIEW_REQUIRED`).

---

## 7. Overall Authenticity Verdict

- **Integrity / Checksums:** **PASS** (77/77 books, 3,147/3,147 chapter SHA-256 hashes, 1,019/1,019 published translation pack SHA-256 hashes verified).
- **Editorial Authenticity & Completeness:** **PARTIAL / REVIEW_REQUIRED** — 321 chapters flagged by automated guards, 11 books have numbering gaps, 236 single-entry chapters (235 `sections` + 1 `shlokas`), 1 `skanda_purana` khanda/chapter offset defect, and 3 duplicate/shared `sourceUrl` groups.
- **Human Review Status:** Zero machine-translated packs are labeled human-reviewed. All 1,019 `main` packs carry `SOURCE_BACKED_HUMAN_REVIEW_REQUIRED`.
