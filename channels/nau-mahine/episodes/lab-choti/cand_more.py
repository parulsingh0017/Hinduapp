"""More candidates than imagine.py's four seeds, with the same pipeline (so imagine.py pick <key>=<seed> reproduces
any of them). Optional per-run sketch strength override.

    /home/user/sd-venv/bin/python cand_more.py <first seed> <last seed> key [key ...]   → out/cand/<key>_<seed>.png
"""
import json, os, sys, time
import torch
from PIL import Image

ep = os.path.dirname(os.path.abspath(__file__))
s0, s1, keys = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3:]
spec = json.load(open(os.path.join(ep, "images.json")))
torch.set_num_threads(os.cpu_count() or 4)
from diffusers import StableDiffusionXLPipeline, StableDiffusionXLImg2ImgPipeline
pipe = StableDiffusionXLPipeline.from_pretrained("stabilityai/sdxl-turbo", torch_dtype=torch.bfloat16, variant="fp16").to(torch.bfloat16)
i2i = StableDiffusionXLImg2ImgPipeline(**pipe.components)
prompt = lambda k: f"{spec['shots'][k]}, {spec['style']}"
out = os.path.join(ep, "out", "cand"); os.makedirs(out, exist_ok=True)
for k in keys:
    for seed in range(s0, s1 + 1):
        t = time.time()
        gen = torch.Generator().manual_seed(seed)
        if k in spec.get("sketch", {}):
            init = Image.open(os.path.join(ep, "out", "sketch", f"{k}.png")).convert("RGB").resize((512, 896), Image.LANCZOS)
            im = i2i(prompt=prompt(k), image=init, num_inference_steps=4, strength=spec["sketch"][k], guidance_scale=0.0, generator=gen).images[0]
        else:
            im = pipe(prompt=prompt(k), num_inference_steps=4, guidance_scale=0.0, width=512, height=896, generator=gen).images[0]
        im.save(os.path.join(out, f"{k}_{seed}.png")); print(k, seed, f"{time.time() - t:.0f}s", flush=True)
