"""python make_pictures.py <Z-Image-Turbo folder, bf16> <out> <seed> <shot> [shot...]     Free, on a plain processor, a few minutes a picture. Needs torch and diffusers."""
import gc, os, sys, time
import torch
from diffusers import AutoencoderKL, FlowMatchEulerDiscreteScheduler, ZImagePipeline, ZImageTransformer2DModel
from transformers import AutoModelForCausalLM, AutoTokenizer
import importlib; SHOTS = importlib.import_module(os.environ.get("LIST", "shots")).SHOTS
M, out, seed, names = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4:]; os.makedirs(out, exist_ok=True); W, H, B = int(os.environ.get('W', 576)), int(os.environ.get('H', 1024)), torch.bfloat16
torch.set_num_threads(4); tick = time.time(); log = lambda *a: print(*a, round(time.time() - tick), 's', flush=True); sch = FlowMatchEulerDiscreteScheduler.from_pretrained(f'{M}/scheduler')
# the reader and the painter do not fit in memory together, so read every description first
tok = AutoTokenizer.from_pretrained(f'{M}/tokenizer'); te = AutoModelForCausalLM.from_pretrained(f'{M}/text_encoder', dtype=B).eval()
te = getattr(te, 'model', te); vae = AutoencoderKL.from_pretrained(f'{M}/vae', torch_dtype=torch.float32); vae.enable_tiling()
p = ZImagePipeline(scheduler=sch, vae=vae, text_encoder=te, tokenizer=tok, transformer=None)
with torch.no_grad(): emb = {n: p.encode_prompt(SHOTS[n], device='cpu', do_classifier_free_guidance=False)[0] for n in names}
del te; p.text_encoder = None; gc.collect(); log('read')
p.transformer = ZImageTransformer2DModel.from_pretrained(f'{M}/transformer', torch_dtype=B, low_cpu_mem_usage=True).eval(); log('ready')
for n in names:
    x = p(prompt=None, prompt_embeds=emb[n], height=H, width=W, num_inference_steps=int(os.environ.get('STEPS', 9)), guidance_scale=0.0, generator=torch.Generator().manual_seed(seed), output_type='latent', callback_on_step_end=lambda q, i, t, k: (log(n, i), k)[1]).images
    with torch.no_grad(): im = vae.decode(x.float() / vae.config.scaling_factor + vae.config.shift_factor).sample
    p.image_processor.postprocess(im)[0].save(f'{out}/{n}-{seed}.png'); log('saved', n)
