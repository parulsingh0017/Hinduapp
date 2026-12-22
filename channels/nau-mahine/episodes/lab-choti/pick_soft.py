"""A gentler 'pick' than imagine.py: the chosen candidate is upscaled and refined with strength 0.3 (8 steps),
so the refine keeps the composition and does not invent faces (imagine.py's 0.5 refine turned a wall picture
into a face and turned the daughter's head into a profile).

    /home/user/sd-venv/bin/python pick_soft.py key=src_key:seed ...   → img/<key>.jpg
"""
import json, os, sys
import torch
from PIL import Image

ep = os.path.dirname(os.path.abspath(__file__))
spec = json.load(open(os.path.join(ep, "images.json")))
torch.set_num_threads(os.cpu_count() or 4)
from diffusers import StableDiffusionXLPipeline, StableDiffusionXLImg2ImgPipeline
pipe = StableDiffusionXLPipeline.from_pretrained("stabilityai/sdxl-turbo", torch_dtype=torch.bfloat16, variant="fp16").to(torch.bfloat16)
i2i = StableDiffusionXLImg2ImgPipeline(**pipe.components)
prompt = lambda k: f"{spec['shots'][k]}, {spec['style']}"
STRENGTH = float(os.environ.get("STRENGTH", "0.3"))
for a in sys.argv[1:]:
    k, src = a.split("=")
    src_k, seed = src.split(":") if ":" in src else (k, src)
    seed = int(seed)
    cand = Image.open(os.path.join(ep, "out", "cand", f"{src_k}_{seed}.png")).convert("RGB")
    up = cand.resize((768, 1344), Image.LANCZOS)
    fine = i2i(prompt=prompt(src_k), image=up, num_inference_steps=8, strength=STRENGTH, guidance_scale=0.0,
               generator=torch.Generator().manual_seed(seed)).images[0]
    fine.save(os.path.join(ep, "img", f"{k}.jpg"), quality=92); print("picked", k, src_k, seed, flush=True)
