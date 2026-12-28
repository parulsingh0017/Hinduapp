"""A livelier clone than voice_reel.py, for speaking parts: Chatterbox Multilingual v3 (MIT licence), which copies how a voice rises and falls, not only its sound.
    python voice_cb.py <script.json> <refs.json> <out folder> <folder with t3_mtl23ls_v3 and s3gen_v3 .safetensors> [line numbers ...]
refs.json = {name: wav}, 5-12 seconds of the same person in the right mood; a line picks one with "ref". Writes 1-NN.<take>.wav for each line; it sometimes adds a word or drops one, so listen or transcribe before choosing.
Real voices stay out of git. LANG_ID (hi, en), TAKES, SEED, EX (acting, .5 is natural) and THREADS can be set."""
import glob, json, os, sys, time
from pathlib import Path
import numpy as np, soundfile as sf, torch
torch.set_num_threads(int(os.environ.get('THREADS', 3))); _l = torch.load; torch.load = lambda *a, **k: _l(*a, **{**k, 'map_location': 'cpu'})
import chatterbox.mtl_tts as m
from safetensors.torch import load_file
script, refs, out, W = sys.argv[1:5]; only = [int(x) for x in sys.argv[5:]]; R = json.load(open(refs)); os.makedirs(out, exist_ok=True)
home = Path(glob.glob(os.path.expanduser('~/.cache/huggingface/hub/models--ResembleAI--chatterbox/snapshots/*/ve.pt'))[0]).parent
plain = m.load_safetensors; m.load_safetensors = lambda p, *a, **k: plain(f'{W}/t3_mtl23ls_v3.safetensors' if 'v2' in str(p) else p, *a, **k)
tts = m.ChatterboxMultilingualTTS.from_local(home, 'cpu'); tts.s3gen.load_state_dict(load_file(f'{W}/s3gen_v3.safetensors'), strict=False)
for i, l in enumerate(json.load(open(script))['parts'][0]['lines']):
    if only and i not in only: continue
    for k in range(int(os.environ.get('TAKES', 4))):
        torch.manual_seed(int(os.environ.get('SEED', 40)) + k); t = time.time()
        w = tts.generate(l.get('say', l['t'].replace('|', ' ')), os.environ.get('LANG_ID', 'hi'), audio_prompt_path=R[l['ref']], exaggeration=float(os.environ.get('EX', .5)) + .1 * (k % 3), cfg_weight=.5).squeeze().numpy()
        sf.write(f'{out}/1-{i:02d}.{k}.wav', w, tts.sr); print(i, k, round(len(w) / tts.sr, 1), 's', round(time.time() - t), flush=True)
