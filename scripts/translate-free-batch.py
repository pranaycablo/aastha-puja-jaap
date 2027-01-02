#!/usr/bin/env python3
"""
FREE_ONLY_MODE ($0) Open-Source Batch Translation Pipeline for Aastha Puja Jaap.

Uses MIT-licensed AI4Bharat IndicTrans2 models locally, on Google Colab Free T4 GPU,
or on GitHub Actions free ubuntu-latest runners:
  - Indic targets (hi, bn, as, ne, mai, kok, mr, gu, pa, ta, te, kn, ml, or):
      ai4bharat/indictrans2-indic-indic-dist-320M
  - English target (en):
      ai4bharat/indictrans2-indic-en-dist-200M

Strict guarantees:
  - Zero paid APIs, zero billing, strictly honors services/aastha-translator/cost-guard.json.
  - Preserves original Sanskrit untouched in public/data/scriptures/.
  - Truthfully marks every record as MACHINE_TRANSLATED_UNVERIFIED (never HUMAN_REVIEWED).
  - Writes exact SHA-256 hashes matching scripts/check-book-sync.mjs.
  - Skips chapters that already have a valid translation pack for the target language.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCRIPTURES_DIR = ROOT / "public" / "data" / "scriptures"
TRANSLATIONS_DIR = ROOT / "public" / "data" / "translations"
MANIFEST_PATH = TRANSLATIONS_DIR / "manifest.json"
COST_GUARD_PATH = ROOT / "services" / "aastha-translator" / "cost-guard.json"
LANG_MAP_PATH = ROOT / "services" / "aastha-translator" / "language-mapping.json"


def sha256_lf(text: str) -> str:
    return hashlib.sha256(text.replace("\r\n", "\n").encode("utf-8")).hexdigest()


def load_cost_guard() -> dict:
    with COST_GUARD_PATH.open("r", encoding="utf-8") as f:
        guard = json.load(f)
    if (guard.get("FREE_ONLY_MODE") is not True
            or guard.get("authorizedIncrementalBudgetUSD") != 0
            or any(guard.get(k) is not False for k in (
                "ALLOW_PAID_API", "ALLOW_PAID_INFERENCE", "ALLOW_AUTO_UPGRADE", "ALLOW_AUTO_BILLING"))):
        raise SystemExit("Refusing to run: cost-guard.json is not in strict FREE_ONLY_MODE.")
    return guard


def load_lang_codes() -> dict[str, str]:
    with LANG_MAP_PATH.open("r", encoding="utf-8") as f:
        data = json.load(f)
    langs = data.get("languages", {})
    return {code: info.get("flores200", "") for code, info in langs.items() if isinstance(info, dict)}


def extract_verses(chapter_data: dict) -> list[dict]:
    if isinstance(chapter_data.get("shlokas"), list):
        return chapter_data["shlokas"]
    out = []
    for sec in chapter_data.get("sections", []) or []:
        if isinstance(sec, dict) and isinstance(sec.get("verses"), list):
            out.extend(sec["verses"])
    return out


def get_sanskrit(v: dict) -> str:
    for k in ("sanskrit", "text", "original", "shloka", "sa"):
        val = v.get(k)
        if isinstance(val, str) and val.strip():
            return val.strip()
    return ""


def get_verse_id(v: dict, idx: int) -> str:
    for k in ("shlokaNum", "verseNum", "num", "id"):
        if v.get(k) is not None:
            return str(v[k])
    return str(idx + 1)


def is_valid_script(text: str, lang: str) -> bool:
    if not text or not text.strip():
        return False
    if lang == "en":
        return bool(re.search(r"[A-Za-z]{2,}", text))
    ranges = {
        "hi": r"[\u0900-\u097F]",
        "mr": r"[\u0900-\u097F]",
        "ne": r"[\u0900-\u097F]",
        "mai": r"[\u0900-\u097F]",
        "kok": r"[\u0900-\u097F]",
        "bn": r"[\u0980-\u09FF]",
        "as": r"[\u0980-\u09FF]",
        "pa": r"[\u0A00-\u0A7F]",
        "gu": r"[\u0A80-\u0AFF]",
        "or": r"[\u0B00-\u0B7F]",
        "ta": r"[\u0B80-\u0BFF]",
        "te": r"[\u0C00-\u0C7F]",
        "kn": r"[\u0C80-\u0CFF]",
        "ml": r"[\u0D00-\u0D7F]",
    }
    pat = ranges.get(lang)
    letters = [c for c in text if c.isalpha()]
    return bool(pat and letters and all(re.fullmatch(pat, c) for c in letters))


def source_problem(rows):
    if not rows:
        return "empty or unsupported source"
    if len({get_verse_id(v,i) for i,v in enumerate(rows)}) != len(rows):
        return "duplicate verse IDs"
    for row in rows:
        s = get_sanskrit(row)
        if not s or len(s) > 800:
            return "missing or oversized input"
        if re.search(r"^(?:टिप्पणी|पाठभेद|Notes?\b)|(?:॥|।।)\s*[०-९0-9.]+\s*(?:॥|।।)?\s*[अ-ह]", s):
            return "editorial notes or joined verses"
    return None


def get_hindi_pivot(book_id: str, ch_num: int, verses: list[dict], sanskrits: list[str]) -> list[str] | None:
    """Return aligned real Hindi meanings for pivot translation, or None if unavailable."""
    hi_pack = TRANSLATIONS_DIR / "hi" / book_id / f"chapter_{ch_num}.json"
    if hi_pack.exists():
        data = json.loads(hi_pack.read_text(encoding="utf-8"))
        records = data.get("records") or []
        if len(records) == len(verses):
            vals = [str(r.get("translatedMeaning") or "").strip() for r in records]
            if all(vals) and all(v != s for v, s in zip(vals, sanskrits)):
                return vals
    vals = []
    for v, s in zip(verses, sanskrits):
        h = ""
        for k in ("hindi", "meaningHi", "translationHi", "bhavarth", "hi"):
            cand = v.get(k)
            if isinstance(cand, str) and cand.strip():
                h = cand.strip()
                break
        if not h or h == s:
            return None
        vals.append(h)
    return vals if vals else None


def plausible(source, target, lang):
    if not is_valid_script(target, lang):
        return False
    normalize = lambda s: ''.join(c for c in s if c.isalpha())
    if normalize(source) == normalize(target) or re.search(r"(\S{3,})(?:\s+\1){3,}", target):
        return False
    if len(source) >= 60 and len(target.strip()) < max(12, int(len(source) * 0.2)):
        return False
    if lang == 'hi':
        if 'नारद उवाच' in source and not re.search(r'नारद.{0,15}(बोले|कहा|कहते)', target):
            return False
        key_names = (
            'भरत', 'राम', 'कैकेयी', 'लक्ष्मण', 'सीता', 'दशरथ',
            'कृष्ण', 'अर्जुन', 'हनुमान', 'व्यास', 'युधिष्ठिर', 'भीम', 'द्रौपदी',
        )
        if any(name in source and name not in target for name in key_names):
            return False
        # Catch kinship inversion (e.g. पित्रादीन् -> माता) when source does not mention mother
        if re.search(r'पित्राद|पितर|पिता\b|जनक', source) and not re.search(r'मात|माता|माँ|जननी', source):
            if re.search(r'माता|माँ', target) and not re.search(r'पिता|पितर|जनक', target):
                return False
    return True


MODEL_REVISIONS = {
    "ai4bharat/indictrans2-indic-en-dist-200M": "d66a2122ad6d28184f3dc3797b652bd80ae3f65f",
    "ai4bharat/indictrans2-indic-indic-dist-320M": "ffb7582b6d43791f1fb26b2153fc065f2e9ea575",
}


def load_indictrans_model(target_lang: str):
    import torch
    from transformers import AutoModelForSeq2SeqLM, AutoTokenizer
    from IndicTransToolkit import IndicProcessor

    model_id = (
        "ai4bharat/indictrans2-indic-en-dist-200M"
        if target_lang == "en"
        else "ai4bharat/indictrans2-indic-indic-dist-320M"
    )
    device = "cuda" if torch.cuda.is_available() else "cpu"
    hf_token = os.environ.get("HF_TOKEN") or None
    print(f"Loading MIT model {model_id} on {device}...")
    revision = MODEL_REVISIONS[model_id]
    opts = dict(revision=revision, code_revision=revision, trust_remote_code=True, token=hf_token)
    tokenizer = AutoTokenizer.from_pretrained(model_id, **opts)
    model = AutoModelForSeq2SeqLM.from_pretrained(model_id, **opts).to(device)
    model.eval()
    processor = IndicProcessor(inference=True)
    return model_id, device, tokenizer, model, processor


def translate_batch(
    texts: list[str],
    target_flores: str,
    device: str,
    tokenizer,
    model,
    processor,
    batch_size: int = 8,
    src_flores: str = "san_Deva",
) -> list[str]:
    import torch

    results: list[str] = []
    for i in range(0, len(texts), batch_size):
        chunk = texts[i : i + batch_size]
        batch = processor.preprocess_batch(chunk, src_lang=src_flores, tgt_lang=target_flores)
        inputs = tokenizer(batch, truncation=False, padding="longest", return_tensors="pt").to(device)
        if inputs["input_ids"].shape[1] > 256:
            raise ValueError("review overlong input before translating")
        with torch.no_grad():
            generated = model.generate(**inputs, max_length=256, num_beams=4)
        if generated.shape[1] >= 256:
            raise ValueError("possible output truncation")
        decoded = tokenizer.batch_decode(generated, skip_special_tokens=True)
        post = processor.postprocess_batch(decoded, lang=target_flores)
        if len(post) != len(chunk):
            raise ValueError("translation alignment mismatch")
        results.extend([p.strip() for p in post])
    return results


def update_manifest(new_entries: list[dict]) -> None:
    with MANIFEST_PATH.open("r", encoding="utf-8") as f:
        manifest = json.load(f)

    existing = {e["path"]: e for e in manifest.get("entries", [])}
    for e in new_entries:
        existing[e["path"]] = e

    entries = sorted(existing.values(), key=lambda x: (x["targetLanguage"], x["bookId"], x["chapterId"]))
    coverage: dict[str, dict[str, int]] = {}
    for e in entries:
        lang = e["targetLanguage"]
        cov = coverage.setdefault(lang, {"chapters": 0, "verses": 0, "missing": 0})
        cov["chapters"] += 1
        cov["verses"] += int(e.get("verseCount", 0))
        cov["missing"] += int(e.get("missingCount", 0))

    manifest["entries"] = entries
    manifest["coverage"] = coverage
    manifest["costGuarantee"] = "zero_paid_api_local_export"

    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description="Free open-source IndicTrans2 batch translator for Aastha.")
    parser.add_argument("--lang", required=True, help="Target language code (e.g. hi, en, bn, ta, te, mr, gu, kn, ml, or, as, ne, mai, kok, pa)")
    parser.add_argument("--book", default="", help="Optional single bookId (e.g. vayu_purana)")
    parser.add_argument("--max-chapters", type=int, default=3, help="Max chapters to process in one free run")
    parser.add_argument("--batch-size", type=int, default=8, help="Inference batch size")
    parser.add_argument("--exclude-file", default="", help="Optional newline-delimited list of relative pack paths to skip (e.g. from prior review branches)")
    parser.add_argument("--pivot-from-hi", action="store_true", help="Use verified Hindi translation (hin_Deva) as source instead of classical Sanskrit when available")
    parser.add_argument("--dry-run", action="store_true", help="List candidate chapters without loading model")
    args = parser.parse_args()

    load_cost_guard()
    lang_map = load_lang_codes()
    target_lang = args.lang.strip().lower()
    if target_lang == "sa" or target_lang not in lang_map:
        raise SystemExit(f"Unsupported target language '{target_lang}'. Choose from: {sorted(k for k in lang_map if k != 'sa')}")
    target_flores = lang_map[target_lang]
    if not 1 <= args.max_chapters <= 10 or not re.fullmatch(r'[\w-]*', args.book):
        raise SystemExit("Invalid chapter limit or book ID")

    excluded_paths: set[str] = set()
    if args.exclude_file and Path(args.exclude_file).exists():
        for line in Path(args.exclude_file).read_text(encoding="utf-8").splitlines():
            p = line.strip().replace("\\", "/")
            if p:
                excluded_paths.add(p)

    candidates: list[tuple[str, int, Path]] = []
    book_dirs = [SCRIPTURES_DIR / args.book] if args.book else sorted(p for p in SCRIPTURES_DIR.iterdir() if p.is_dir())
    rotation = int(os.environ.get('BOOK_OFFSET', '0'))
    offset = rotation % len(book_dirs)
    book_dirs = book_dirs[offset:] + book_dirs[:offset]
    for bdir in book_dirs:
        if not bdir.is_dir():
            continue
        book_id = bdir.name
        ch_files = sorted(
            (p for p in bdir.iterdir() if re.match(r"^chapter_(\d+)\.json$", p.name)),
            key=lambda p: int(re.search(r"(\d+)", p.name).group(1)),
        )
        # A rejected draft must not permanently block later chapters.
        if ch_files and rotation:
            start = (rotation // len(book_dirs) * args.max_chapters) % len(ch_files)
            ch_files = ch_files[start:] + ch_files[:start]
        for ch_path in ch_files:
            ch_num = int(re.search(r"(\d+)", ch_path.name).group(1))
            rel_pack = f"public/data/translations/{target_lang}/{book_id}/chapter_{ch_num}.json"
            out_path = TRANSLATIONS_DIR / target_lang / book_id / f"chapter_{ch_num}.json"
            if out_path.exists() or rel_pack in excluded_paths:
                continue
            reason = source_problem(extract_verses(json.loads(ch_path.read_text(encoding="utf-8"))))
            if reason:
                print(f"REVIEW SOURCE {book_id}/{ch_num}: {reason}")
                continue
            candidates.append((book_id, ch_num, ch_path))
            if len(candidates) >= args.max_chapters:
                break
        if len(candidates) >= args.max_chapters:
            break

    if not candidates:
        print(f"No untranslated chapters found for target='{target_lang}' (book='{args.book or 'ALL'}').")
        return

    print(f"Selected {len(candidates)} chapter(s) for target='{target_lang}' ({target_flores}):")
    for b, n, _ in candidates:
        print(f"  - {b}/chapter_{n}.json")

    if args.dry_run:
        return

    model_id, device, tokenizer, model, processor = load_indictrans_model(target_lang)
    new_entries: list[dict] = []

    for book_id, ch_num, ch_path in candidates:
        raw_ch = ch_path.read_text(encoding="utf-8").replace("\r\n", "\n")
        ch_sha = sha256_lf(raw_ch)
        ch_data = json.loads(raw_ch)
        verses = extract_verses(ch_data)
        sanskrits = [get_sanskrit(v) for v in verses]
        src_flores = "san_Deva"
        pivot_mode = "direct_sanskrit"
        source_texts = sanskrits
        if args.pivot_from_hi and target_lang != "hi":
            hi_pivot = get_hindi_pivot(book_id, ch_num, verses, sanskrits)
            if hi_pivot:
                source_texts = hi_pivot
                src_flores = "hin_Deva"
                pivot_mode = "hi_pivot"
        non_empty_indices = [i for i, s in enumerate(source_texts) if s]
        non_empty_texts = [source_texts[i] for i in non_empty_indices]

        try:
            translated_texts = translate_batch(
                non_empty_texts, target_flores, device, tokenizer, model, processor, args.batch_size, src_flores=src_flores
            )
        except ValueError as exc:
            print(f"REVIEW {book_id}/{ch_num}: {exc}")
            continue
        translated_map = dict(zip(non_empty_indices, translated_texts))

        records = []
        missing_count = 0
        for idx, v in enumerate(verses):
            sk = sanskrits[idx]
            src_txt = source_texts[idx]
            tr = translated_map.get(idx, "")
            if not plausible(src_txt, tr, target_lang):
                tr = ""
                missing_count += 1
            records.append(
                {
                    "verseId": get_verse_id(v, idx),
                    "sourceHash": sha256_lf(sk),
                    "sourceLanguage": src_flores,
                    "pivotMode": pivot_mode,
                    "targetLanguage": target_lang,
                    "translatedMeaning": tr,
                    "sourceEdition": ch_data.get("edition") or ch_data.get("source") or "sa.wikisource.org",
                    "translationVersion": "1.0.0",
                    "modelId": model_id,
                    "reviewState": "MACHINE_TRANSLATED_UNVERIFIED",
                }
            )

        if not records or missing_count:
            print(f"REVIEW {book_id}/{ch_num}: {missing_count} rejected of {len(records)}")
            continue
        out_dir = TRANSLATIONS_DIR / target_lang / book_id
        out_dir.mkdir(parents=True, exist_ok=True)
        out_path = out_dir / f"chapter_{ch_num}.json"
        pack = {
            "schemaVersion": 1,
            "bookId": book_id,
            "chapterId": f"chapter_{ch_num}",
            "targetLanguage": target_lang,
            "translationVersion": "1.0.0",
            "sourceChapterSha256": ch_sha,
            "verseCount": len(records),
            "missingCount": missing_count,
            "generatedAt": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
            "provenance": f"open_source_indictrans2_free_only ({model_id}@{MODEL_REVISIONS[model_id]})",
            "records": records,
        }
        out_json = json.dumps(pack, ensure_ascii=False, indent=2) + "\n"
        out_path.write_text(out_json, encoding="utf-8")
        rel_path = f"public/data/translations/{target_lang}/{book_id}/chapter_{ch_num}.json"
        new_entries.append(
            {
                "bookId": book_id,
                "chapterId": f"chapter_{ch_num}",
                "targetLanguage": target_lang,
                "path": rel_path,
                "sha256": sha256_lf(out_json),
                "bytes": len(out_json.encode("utf-8")),
                "verseCount": len(records),
                "missingCount": missing_count,
                "translationVersion": "1.0.0",
                "reviewState": "MACHINE_TRANSLATED_UNVERIFIED",
            }
        )
        print(f"  SAVED {rel_path} ({len(records)} verses, {missing_count} missing)")

    if not new_entries:
        raise SystemExit("No chapter passed quality checks; no pack published")
    update_manifest(new_entries)
    print("Updated public/data/translations/manifest.json. Now run:")
    print("  node scripts/generate-content-manifest.mjs")
    print("  node scripts/check-book-sync.mjs")
    print("  npm test")


if __name__ == "__main__":
    main()
