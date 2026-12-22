"""
F5-Hindi voice cloning (SPRINGLab/F5-Hindi-24KHz, CC-BY-4.0: credit "Voice model: F5-Hindi by SPRINGLab"),
run as a small helper so narrate.py can use it from its own Python. Started by narrate.py; it loads the model
once, then reads one JSON request per line on stdin:
    {"ref_wav": ".../pinky.wav", "ref_text": "what the sample says", "text": "line to speak",
     "seed": 101, "speed": 1.0, "nfe": 32, "out": ".../take.wav"}
and answers "ok" (or "error: …") on stdout when the file is written.

Install in its own environment (it conflicts with Chatterbox's libraries):
    uv venv -p 3.11 f5-venv && uv pip install --python f5-venv/bin/python torch==2.6.0 torchaudio==2.6.0 f5-tts soundfile
"""
import json, os, sys

import soundfile as sf
import torch
from f5_tts.api import F5TTS
from huggingface_hub import hf_hub_download

torch.set_num_threads(os.cpu_count() or 4)
tts = F5TTS(model="F5TTS_Small",
            ckpt_file=hf_hub_download("SPRINGLab/F5-Hindi-24KHz", "model_2500000.safetensors"),
            vocab_file=hf_hub_download("SPRINGLab/F5-Hindi-24KHz", "vocab.txt"),
            vocoder_local_path=os.path.dirname([hf_hub_download("charactr/vocos-mel-24khz", f) for f in ("pytorch_model.bin", "config.yaml")][-1]),
            device="cpu")
print("ready", flush=True)
for line in sys.stdin:
    try:
        r = json.loads(line)
        wav, sr, _ = tts.infer(ref_file=r["ref_wav"], ref_text=r["ref_text"], gen_text=" " + r["text"],
                               nfe_step=int(r.get("nfe", 32)), speed=float(r.get("speed", 1.0)),
                               remove_silence=False, seed=int(r.get("seed", 0)))
        sf.write(r["out"], wav, sr)
        print("ok", flush=True)
    except Exception as e:  # keep serving; narrate.py decides what to do
        print("error: " + str(e).replace("\n", " "), flush=True)
