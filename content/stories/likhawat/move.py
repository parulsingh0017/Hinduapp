"""python move.py <FastWan2.2-TI2V-5B folder> <moves.pt> <out> <frames> <name=picture.png> [name=picture.png ...]
Makes the people in a still picture act. Free, Apache licence, on a plain processor; three passes a clip. moves.pt holds the descriptions from puppets.py, already read by the text encoder."""
import os, sys, time, numpy as np, torch
from PIL import Image
from diffusers import AutoencoderKLWan, WanTransformer3DModel
M, emb, out, F, jobs = sys.argv[1], torch.load(sys.argv[2]), sys.argv[3], int(sys.argv[4]), [a.split('=') for a in sys.argv[5:]]; os.makedirs(out, exist_ok=True); torch.set_num_threads(4)
W, H, B = int(os.environ.get('W', 544)), int(os.environ.get('H', 960)), torch.bfloat16; tick = time.time(); log = lambda *a: print(*a, round(time.time() - tick), 's', flush=True)
vae = AutoencoderKLWan.from_pretrained(f'{M}/vae', torch_dtype=B).eval(); net = WanTransformer3DModel.from_pretrained(f'{M}/transformer', torch_dtype=B, low_cpu_mem_usage=True).eval(); log('ready')
mean, std = [torch.tensor(getattr(vae.config, k)).view(1, -1, 1, 1, 1) for k in ('latents_mean', 'latents_std')]; h, w, f = H // 16, W // 16, (F - 1) // 4 + 1
with torch.no_grad():
    for name, src in jobs:
        g = torch.Generator().manual_seed(int(os.environ.get('SEED', 1))); im = Image.open(src).convert('RGB').resize((W, H), Image.LANCZOS); x = torch.from_numpy(np.asarray(im).copy()).permute(2, 0, 1)[None, :, None].float() / 127.5 - 1
        if os.environ.get('RESUME') and os.path.exists(f'{out}/{name}.pt'): z = torch.load(f'{out}/{name}.pt')  # the movement was saved before the machine stopped: only draw it
        else:
            first = (vae.encode(x.to(B)).latent_dist.mode().float() - mean) / std; keep = torch.zeros(1, 1, f, h, w); keep[:, :, 0] = 1; rnd = lambda: torch.randn(1, first.shape[1], f, h, w, generator=g); log(name, 'picture read')
            z = rnd(); S = [1.0, .757, .522]
            for i, s in enumerate(S):
                z = keep * first + (1 - keep) * z; t = ((1 - keep[0, 0]) * s * 1000)[:, ::2, ::2].flatten()[None]
                v = net(hidden_states=z.to(B), timestep=t, encoder_hidden_states=emb[name].to(B), return_dict=False)[0].float(); clean = z - s * v
                clean = keep * first + (1 - keep) * clean; z = clean if i == 2 else (1 - S[i + 1]) * clean + S[i + 1] * rnd(); log(name, 'pass', i + 1)
            torch.save(z, f'{out}/{name}.pt')
        y = vae.decode((z * std + mean).to(B)).sample[0].float().clamp(-1, 1); log(name, 'decoded')
        y = ((y.permute(1, 2, 3, 0) + 1) * 127.5).round().byte().numpy(); os.makedirs(f'{out}/{name}', exist_ok=True)
        ref = np.asarray(im).astype(np.float32); m0, d0 = ref.mean((0, 1)), ref.std((0, 1)); base = y[4:9].astype(np.float32); m1, d1 = base.mean((0, 1, 2)), base.std((0, 1, 2)); y = ((y - m1) / d1 * d0 + m0).clip(0, 255).astype(np.uint8)  # it likes to over-colour: bring every frame back to the drawn picture
        for k, a in enumerate(y): Image.fromarray(a).save(f'{out}/{name}/{k:03d}.png')
        log(name, 'saved', len(y))
