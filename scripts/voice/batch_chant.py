"""One calm house style for every mantra: the founder's cloned voice, her chant melody, Sa = 223 Hz."""
import re, sys, json, numpy as np, pyworld as pw, soundfile as sf, torch
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
torch.set_num_threads(4)
SA, FP = 223.0, 5.0
tts = ChatterboxMultilingualTTS.from_pretrained(device="cpu")

def melodize(text, seed):
    torch.manual_seed(seed)
    wav = tts.generate(text, language_id="hi", audio_prompt_path="voice/ref_her.wav", exaggeration=0.3, cfg_weight=0.3, temperature=0.6)
    x = wav.squeeze().numpy().astype(np.float64); fs = tts.sr
    f0, t = pw.harvest(x, fs, f0_floor=70, f0_ceil=500, frame_period=FP)
    sp = pw.cheaptrick(x, f0, t, fs); ap = pw.d4c(x, f0, t, fs)
    n = len(f0); voiced = f0 > 0
    energy = np.log(sp.sum(axis=1) + 1e-9); sm = np.convolve(energy, np.ones(7) / 7, mode="same")
    runs, i = [], 0
    while i < n:
        if voiced[i]:
            j = i
            while j < n and voiced[j]: j += 1
            if j - i >= 6: runs.append((i, j))
            i = j
        else: i += 1
    split = []
    for a, b in runs:
        cuts, last = [a], a
        for k in range(a + 8, b - 8):
            if sm[k] == sm[k - 6:k + 7].min() and min(sm[a:k].max(), sm[k:b].max()) - sm[k] > 0.8 and k - last >= 18:
                cuts.append(k); last = k
        cuts.append(b)
        split += [(cuts[q], cuts[q + 1]) for q in range(len(cuts) - 1) if cuts[q + 1] - cuts[q] >= 6]
    runs = split
    P = max(1, len(re.findall(r"[,।॥]", text)))
    gaps = sorted(((runs[k + 1][0] - runs[k][1], k) for k in range(len(runs) - 1)), reverse=True)
    ends = set(k for _, k in gaps[: P - 1]) | {len(runs) - 1}
    notes, k = [0] * len(runs), 0
    while k < len(runs):
        e = k
        while e not in ends: e += 1
        m = e - k + 1
        for q in range(m):
            pos = q / max(1, m - 1)
            notes[k + q] = 0 if q == m - 1 else -1 if q == m - 2 else (3 if q % 2 == 0 else 2) if pos < 0.3 else (0 if q % 3 else 2)
        k = e + 1
    fac = np.full(n, 1.05)
    for r, (a, b) in enumerate(runs): fac[a:b] = 3.0 if r in ends else 1.7
    src, acc = [], 0.0
    for i2 in range(n):
        acc += fac[i2]
        while acc >= 1.0: src.append(i2); acc -= 1.0
    src = np.array(src)
    run_of = np.full(n, -1)
    for r, (a, b) in enumerate(runs): run_of[a:b] = r
    target = np.array([SA * 2 ** (notes[run_of[s]] / 12) if run_of[s] >= 0 and voiced[s] else 0.0 for s in src])
    idx = np.where(target > 0)[0]
    lf = np.log(np.where(target > 0, target, np.interp(np.arange(len(target)), idx, target[idx])))
    lf = np.convolve(lf, np.ones(9) / 9, mode="same")
    tt = np.arange(len(target)) * FP / 1000
    f2 = np.where(target > 0, np.exp(lf + 0.010 * np.sin(2 * np.pi * 5.2 * tt)), 0.0)
    y = pw.synthesize(f2, np.ascontiguousarray(sp[src]), np.ascontiguousarray(ap[src]), fs, FP)
    return y / np.max(np.abs(y)) * 0.9, fs, len(runs)

jobs = json.load(open(sys.argv[1]))
for job in jobs:
    parts = []
    for r in range(job["repeat"]):
        y, fs, nsyl = melodize(job["text"], 11 + r)
        parts.append(y); parts.append(np.zeros(int(fs * 1.3)))
        print(job["id"], "take", r, "syllables", nsyl, "%.1fs" % (len(y) / fs), flush=True)
    sf.write(f"voice/house_{job['id']}.wav", np.concatenate(parts), fs)
