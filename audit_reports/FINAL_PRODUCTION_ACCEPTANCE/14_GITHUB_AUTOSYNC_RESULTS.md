# 14 — GitHub Auto-Sync & Free Batch Translation Results

- **Audited Commit (`HEAD`):** `f1ef5bc1bbb804de4d8441c8a79450bfe60b9751`
- **Repository:** `pranaycablo/aastha-puja-jaap` (branch: `main`)
- **Raw Base URL:** `https://raw.githubusercontent.com/pranaycablo/aastha-puja-jaap/main`
- **Workflow File:** `.github/workflows/translate-free-batch.yml`

---

## 1. Live Manifest & SHA-256 Verification

| Artifact | Recorded Value | Live Computed Value | Status |
| --- | --- | --- | --- |
| `public/data/content-version.json` → `manifestSha256` | `e0622ce1dde83ca3e2794f2b66ad9f608571df6fbdd4f113c26ca450bf8a0a90` | `e0622ce1dde83ca3e2794f2b66ad9f608571df6fbdd4f113c26ca450bf8a0a90` | **EXACT MATCH** |
| `public/data/content-manifest.json` → `translationIndexSha256` | `af29df7996121931bcd596e3940ff6e1181cb3391e94f9f76f657e637cfe4379` | `af29df7996121931bcd596e3940ff6e1181cb3391e94f9f76f657e637cfe4379` | **EXACT MATCH** |
| `totalBooks` | `77` | `77` | **MATCH** |
| `totalChapterFiles` | `3,147` | `3,147` | **MATCH** |
| `totalBytes` (LF-normalized) | `167,726,560` | `167,726,560` | **MATCH** *(disk CRLF checkout: `167,752,738`, diff `+26,178` bytes across 234 files)* |
| `updatedAt` | `2026-12-31T12:20:14.081Z` | — | Matches `content-manifest.json` `generatedAt` |
| Published Translation Packs on `main` | `1,019` (`509` hi, `510` en) | `1,019` (`0` missing files, all SHA-256 verified) | **PASS** (`check-book-sync.mjs`) |

---

## 2. 4-Hour Cron Workflow (`translate-free-batch.yml`)

- **Schedule:** `cron: '17 */4 * * *'` (every 4 hours = **6 runs/day**, **~180 runs/month**).
- **Runner Guard:** `if: github.event.repository.visibility == 'public' && github.ref == 'refs/heads/main'` (standard public GitHub-hosted `ubuntu-latest`, **\$0/minute**).
- **Timeout:** `timeout-minutes: 45`.
- **Concurrency:** `group: indictrans-review`, `cancel-in-progress: false`.
- **Language Rotation (15 target languages):**
  `hi, en, bn, as, ne, mai, kok, mr, gu, pa, ta, te, kn, ml, or`
  Selected deterministically by `slot = floor(epoch_seconds / 14400)`, `TARGET_LANG = langs[slot % 15]`, `BOOK_OFFSET = floor(slot / 15)`.
- **Deduplication:** Fetches prior `origin/review/indictrans2-${TARGET_LANG}-*` refs and builds `/tmp/already_drafted.txt` via `git ls-tree -r --name-only` so scheduled runs never redo already-drafted chapters.
- **Default Batch Size:** `max_chapters = 3` (workflow dispatch range `1–10`).
- **Safety Isolation:** Commits **ONLY** to `refs/heads/review/indictrans2-${TARGET_LANG}-${GITHUB_RUN_ID}-${GITHUB_RUN_ATTEMPT}` — never pushes unreviewed machine drafts directly to `main`.
- **Secret Dependency:** Requires `HF_TOKEN` (read-only Hugging Face token accepting MIT-licensed AI4Bharat IndicTrans2 models); fails closed with `::error::Missing HF_TOKEN secret` if absent.

---

## 3. Live `origin/review/indictrans2-*` Branch Inventory

- **Total Active Review Branches:** **31** remote branches (`git branch -r --list "origin/review/indictrans2-*"`).
- **Total Unique Draft Packs Across All Branches:** **1,123** (`104` draft-only not yet on `main`).

| Target Language | Review Branches | Published on `main` | Unique Packs in Branches | Draft-Only (Not on `main`) | Missing After Both |
| --- | ---: | ---: | ---: | ---: | ---: |
| `hi` | 9 | 509 | 545 | 36 | 2,602 |
| `en` | 9 | 510 | 552 | 42 | 2,595 |
| `bn` | 1 | 0 | 2 | 2 | 3,145 |
| `as` | 1 | 0 | 2 | 2 | 3,145 |
| `ne` | 1 | 0 | 2 | 2 | 3,145 |
| `mai` | 1 | 0 | 2 | 2 | 3,145 |
| `kok` | 1 | 0 | 2 | 2 | 3,145 |
| `mr` | 1 | 0 | 2 | 2 | 3,145 |
| `gu` | 1 | 0 | 2 | 2 | 3,145 |
| `pa` | 1 | 0 | 2 | 2 | 3,145 |
| `ta` | 1 | 0 | 2 | 2 | 3,145 |
| `te` | 1 | 0 | 2 | 2 | 3,145 |
| `kn` | 1 | 0 | 2 | 2 | 3,145 |
| `ml` | 1 | 0 | 2 | 2 | 3,145 |
| `or` | 1 | 0 | 2 | 2 | 3,145 |
| **Total (15 langs)** | **31** | **1,019** | **1,123** | **104** | **46,082** *(of 47,205 slots)* |

*(Note: Full 77 × 15 breakdown is in `13_TRANSLATION_LANGUAGE_MATRIX.csv`.)*

---

## 4. Defects & Operational Notes

1. **Review-Branch Throughput vs Remaining Corpus:** At 6 scheduled runs/day × up to 3 chapters/run = max **18 draft chapters/day** (~540/month), clearing **46,082** missing chapter-language slots would take **~7 years** without manual batched runs or selective prioritization.
2. **All 13 Regional Languages Have 0 Published Packs on `main`:** Only 2 unreviewed draft packs per regional language currently exist on review branches.
3. **Human Review Bottleneck:** Machine drafts remain intentionally quarantined on `review/indictrans2-*` branches; none are labeled human-reviewed.
4. **Windows CRLF Checkout Noise:** Running `Get-FileHash` on Windows without LF normalization shows a 26,178-byte difference across 234 scripture files; `scripts/check-book-sync.mjs` handles this correctly and passes.
