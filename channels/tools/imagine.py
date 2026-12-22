"""
Generate still images for an episode with SDXL-Turbo, on the CPU (about 22 s an image).

    <sd-venv>/bin/python imagine.py <episode dir> cand [key ...]   # 4 candidates per prompt → out/cand/
    <sd-venv>/bin/python imagine.py <episode dir> pick key=seed ...  # refine the chosen seeds → img/<key>.jpg
                                                       # (key=other:seed reuses another shot's take)

Prompts live in <episode>/images.json: {"style": "...", "shots": {"w8": "an eight week ...", ...},
"sketch": {"w8": 0.6, ...}}. A key listed under "sketch" starts from <episode>/out/sketch/<key>.png (drawn by
sketch.mjs) and is painted over with that strength, so its shape stays ours: image models draw early embryos
badly from text alone.
SDXL-Turbo is under the Stability AI Community License (free for organisations under $1M annual revenue).
"""
import json, os, sys, time
import torch
from PIL import Image

ep = os.path.abspath(sys.argv[1]); mode = sys.argv[2]; args = sys.argv[3:]
spec = json.load(open(os.path.join(ep, "images.json")))
torch.set_num_threads(os.cpu_count() or 4)
from diffusers import StableDiffusionXLPipeline
pipe = StableDiffusionXLPipeline.from_pretrained("stabilityai/sdxl-turbo", torch_dtype=torch.bfloat16, variant="fp16").to(torch.bfloat16)
prompt = lambda k: f"{spec['shots'][k]}, {spec['style']}"
from diffusers import StableDiffusionXLImg2ImgPipeline as _I2I
i2i = _I2I(**pipe.components)
def base(k, seed):
    gen = torch.Generator().manual_seed(seed)
    if k in spec.get("sketch", {}):
        init = Image.open(os.path.join(ep, "out", "sketch", f"{k}.png")).convert("RGB").resize((512, 896), Image.LANCZOS)
        return i2i(prompt=prompt(k), image=init, num_inference_steps=4, strength=spec["sketch"][k], guidance_scale=0.0, generator=gen).images[0]
    return pipe(prompt=prompt(k), num_inference_steps=4, guidance_scale=0.0, width=512, height=896, generator=gen).images[0]

if mode == "cand":
    out = os.path.join(ep, "out", "cand"); os.makedirs(out, exist_ok=True)
    keys = args or list(spec["shots"])
    for k in keys:
        for seed in range(1, 5):
            t = time.time()
            im = base(k, seed)
            im.save(os.path.join(out, f"{k}_{seed}.png")); print(k, seed, f"{time.time() - t:.0f}s", flush=True)
else:
    os.makedirs(os.path.join(ep, "img"), exist_ok=True)
    for a in args:
        k, src = a.split("=")                      # w8=w12:2 saves w12's seed 2 as w8
        src_k, seed = (src.split(":") if ":" in src else (k, src)); seed = int(seed)
        up = base(src_k, seed).resize((768, 1344), Image.LANCZOS)
        fine = i2i(prompt=prompt(src_k), image=up, num_inference_steps=4, strength=0.5, guidance_scale=0.0,
                   generator=torch.Generator().manual_seed(seed)).images[0]
        fine.save(os.path.join(ep, "img", f"{k}.jpg"), quality=90); print("picked", k, seed, flush=True)
