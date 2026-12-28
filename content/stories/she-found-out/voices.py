"""The English voices: stock Kokoro speakers, nobody is cloned.   python voices.py <script.json> <out folder>"""
import json, sys, os, numpy as np, torch
from kokoro import KPipeline
torch.set_num_threads(2); S = json.load(open(sys.argv[1])); O = sys.argv[2]; os.makedirs(O, exist_ok=True); P = KPipeline(lang_code='a')
WHO = {'bride': ('af_heart', 1.0), 'step': ('af_nicole', 1.12), 'groom': ('am_michael', .92), 'priest': ('am_onyx', .92), 'dad': ('am_fenrir', .9), 'her': ('af_bella', 1.0), 'boss': ('am_eric', .98), 'girl': ('af_heart', .93), 'mom': ('af_sarah', 1.0)}
for i, l in enumerate(S['parts'][0]['lines']):
    v, sp = WHO[l['who']]; a = np.concatenate([np.asarray(r.audio) for r in P(l['t'].replace('|', ' '), voice=v, speed=sp)]); np.save(f'{O}/1-{i:02d}.npy', a.astype('f4')); print(i, l['who'], round(len(a) / 24000, 1), flush=True)
