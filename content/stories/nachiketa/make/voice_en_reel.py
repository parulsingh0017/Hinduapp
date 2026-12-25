"""English narration with Chatterbox.  python voice_en_reel.py <script.json> <out folder> <voice.wav or -> [line numbers ...]
"-" is the model's own stock voice, so nobody is cloned. TAKES, SEED, EXAG and CFG tune it. Takes are 1-NN.<sentence>.<seed>.npy, 24 kHz."""
import json, os, re, sys, time, numpy as np, torch
torch.set_num_threads(int(os.environ.get('THREADS', '2'))); _l = torch.load; torch.load = lambda *a, **k: _l(*a, **{**k, 'map_location': 'cpu'})
from chatterbox.tts import ChatterboxTTS
script, O, ref = sys.argv[1:4]; only = [int(x) for x in sys.argv[4:]]; os.makedirs(O, exist_ok=True); m = ChatterboxTTS.from_pretrained('cpu'); E = os.environ.get
for i, l in enumerate(json.load(open(script))['parts'][0]['lines']):
    if only and i not in only: continue
    for k, text in enumerate(re.split(r'(?<=[.?!]) ', l['t'].replace('|', ' '))):  # one sentence at a time: read together they rush
        for s in range(int(E('SEED', '1')), int(E('SEED', '1')) + int(E('TAKES', '2'))):
            t = time.time(); torch.manual_seed(s); w = m.generate(text, audio_prompt_path=None if ref == '-' else ref, exaggeration=float(E('EXAG', '.5')) + (.3 if i == 0 else 0), cfg_weight=float(E('CFG', '.3')), temperature=.7).squeeze().cpu().numpy()
            np.save(f'{O}/1-{i:02d}.{k}.{s}.npy', w); print(i, k, s, f'{len(w) / 24000:.1f}s {len(text.split()) / len(w) * 24000 * 60:.0f}wpm {time.time() - t:.0f}', text, flush=True)
print('DONE')
