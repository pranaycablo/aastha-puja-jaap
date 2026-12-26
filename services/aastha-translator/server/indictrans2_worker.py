"""
Aastha Independent AI Translation Worker — AI4Bharat IndicTrans2 Inference Server.

Requires optional Python dependencies (NOT bundled in APK or git repo):
  pip install fastapi uvicorn torch transformers IndicTransToolkit sentencepiece

Model weights (MIT License — commercial deployment permitted):
  - Indic -> Indic (15 Aastha Indic langs incl. san_Deva):
      ai4bharat/indictrans2-indic-indic-dist-320M  (~1.3 GB, CPU/GPU)
      or ai4bharat/indictrans2-indic-indic-1B      (~4.2 GB, GPU recommended)
  - Indic -> English:
      ai4bharat/indictrans2-indic-en-dist-200M     (~0.9 GB, CPU/GPU)
      or ai4bharat/indictrans2-indic-en-1B         (~4.0 GB, GPU recommended)

Run locally:
  INDICTRANS2_MODEL=ai4bharat/indictrans2-indic-indic-dist-320M uvicorn indictrans2_worker:app --host 127.0.0.1 --port 8000
"""
import os
from typing import Optional

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

INDIC_INDIC_MODEL = os.getenv("INDICTRANS2_MODEL", "ai4bharat/indictrans2-indic-indic-dist-320M")
INDIC_EN_MODEL = os.getenv("INDICTRANS2_EN_MODEL", "ai4bharat/indictrans2-indic-en-dist-200M")
DEVICE_PREF = os.getenv("INDICTRANS2_DEVICE", "auto")

app = FastAPI(title="Aastha IndicTrans2 Worker", version="1.0.0")

_loaded = {}


def _get_device():
    import torch
    if DEVICE_PREF == "cpu":
        return "cpu"
    if DEVICE_PREF == "cuda" or (DEVICE_PREF == "auto" and torch.cuda.is_available()):
        return "cuda"
    return "cpu"


def _load_model(model_name: str):
    if model_name in _loaded:
        return _loaded[model_name]
    import torch
    from transformers import AutoModelForSeq2SeqLM, AutoTokenizer
    from IndicTransToolkit import IndicProcessor

    device = _get_device()
    tokenizer = AutoTokenizer.from_pretrained(model_name, trust_remote_code=True)
    model = AutoModelForSeq2SeqLM.from_pretrained(model_name, trust_remote_code=True).to(device)
    model.eval()
    processor = IndicProcessor(inference=True)
    bundle = (tokenizer, model, processor, device)
    _loaded[model_name] = bundle
    return bundle


class TranslateRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=2000)
    source_lang: str = Field(default="san_Deva")
    target_lang: str = Field(..., min_length=4, max_length=12)
    num_beams: Optional[int] = Field(default=4, ge=1, le=8)


@app.get("/health")
def health():
    return {
        "status": "ok",
        "indic_indic_model": INDIC_INDIC_MODEL,
        "indic_en_model": INDIC_EN_MODEL,
        "loaded_models": list(_loaded.keys()),
    }


@app.post("/translate")
def translate(req: TranslateRequest):
    import torch
    model_name = INDIC_EN_MODEL if req.target_lang == "eng_Latn" else INDIC_INDIC_MODEL
    try:
        tokenizer, model, processor, device = _load_model(model_name)
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"Model unavailable: {exc}")

    batch = processor.preprocess_batch([req.text], src_lang=req.source_lang, tgt_lang=req.target_lang)
    inputs = tokenizer(batch, truncation=True, padding="longest", return_tensors="pt").to(device)
    with torch.no_grad():
        generated = model.generate(
            **inputs,
            use_cache=True,
            min_length=1,
            max_length=512,
            num_beams=req.num_beams,
            num_return_sequences=1,
        )
    decoded = tokenizer.batch_decode(generated, skip_special_tokens=True, clean_up_tokenization_spaces=True)
    post = processor.postprocess_batch(decoded, lang=req.target_lang)
    return {
        "translation": post[0] if post else "",
        "model_version": model_name,
        "device": device,
    }
