"""Speech -> chant: say the mantra slowly in the cloned voice, then move every syllable onto the
melody taken from the user's own chant (open on re/ga, settle on sa, dip to ni, resolve to sa),
lengthen vowels, and resynthesise with the WORLD vocoder."""
import sys, numpy as np, pyworld as pw, soundfile as sf, torch, torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
torch.set_num_threads(4)
SA = 223.0
text, out, seed = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 7
tts = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
torch.manual_seed(seed)
wav = tts.generate(text, language_id="hi", audio_prompt_path="voice/ref_her.wav", exaggeration=0.3, cfg_weight=0.3, temperature=0.6)
ta.save(out.replace(".wav", "_spoken.wav"), wav, tts.sr)
x = wav.squeeze().numpy().astype(np.float64); fs = tts.sr
fp = 5.0
f0, t = pw.harvest(x, fs, f0_floor=70, f0_ceil=500, frame_period=fp)
sp = pw.cheaptrick(x, f0, t, fs); ap = pw.d4c(x, f0, t, fs)
n = len(f0)
energy = np.log(sp.sum(axis=1) + 1e-9)
silent = energy < np.percentile(energy, 18)
voiced = f0 > 0
# voiced runs (syllable nuclei)
runs, i = [], 0
while i < n:
    if voiced[i]:
        j = i
        while j < n and voiced[j]: j += 1
        if j - i >= 6: runs.append([i, j])
        i = j
    else: i += 1
# split long voiced runs into syllables at loudness dips (Hindi keeps voicing across syllables)
sm = np.convolve(energy, np.ones(7) / 7, mode="same")
split = []
for a, b in runs:
    cuts, last = [a], a
    for i3 in range(a + 8, b - 8):
        if sm[i3] == sm[i3 - 6:i3 + 7].min() and min(sm[a:i3].max(), sm[i3:b].max()) - sm[i3] > 0.8 and i3 - last >= 18:
            cuts.append(i3); last = i3
    cuts.append(b)
    split += [[cuts[q], cuts[q + 1]] for q in range(len(cuts) - 1) if cuts[q + 1] - cuts[q] >= 6]
runs = split
# phrase boundaries: one per , । ॥ in the text, placed at the longest gaps between syllables
import re as _re
P = max(1, len(_re.findall(r"[,।॥]", text)))
gaps = [(runs[k + 1][0] - runs[k][1], k) for k in range(len(runs) - 1)]
ends = set(k for _, k in sorted(gaps, reverse=True)[: P - 1]) | {len(runs) - 1}
phrase_end = [k in ends for k in range(len(runs))]
# melody per phrase, in semitones from Sa, shaped like the user's chant
notes, k = [0] * len(runs), 0
while k < len(runs):
    e = k
    while not phrase_end[e]: e += 1
    m = e - k + 1
    for q in range(m):
        pos = q / max(1, m - 1)
        if q == m - 1: notes[k + q] = 0           # resolve on Sa
        elif q == m - 2: notes[k + q] = -1        # dip to Ni
        elif pos < 0.3: notes[k + q] = 3 if q % 2 == 0 else 2   # open on Ga/Re
        else: notes[k + q] = 0 if q % 3 else 2    # settle on Sa with a touch of Re
    k = e + 1
# time map: lengthen vowels (x1.7), phrase-final vowels (x3), keep consonants (x1.05)
fac = np.full(n, 1.05)
for (a, b), pe in zip(runs, phrase_end): fac[a:b] = 3.0 if pe else 1.7
src = []
acc = 0.0
for i2 in range(n):
    acc += fac[i2]
    while acc >= 1.0: src.append(i2); acc -= 1.0
src = np.array(src)
sp2, ap2, v2 = sp[src], ap[src], voiced[src]
# target pitch per new frame
target = np.zeros(len(src))
run_of = np.full(n, -1)
for r, (a, b) in enumerate(runs): run_of[a:b] = r
for j2, s in enumerate(src):
    r = run_of[s]
    target[j2] = SA * 2 ** (notes[r] / 12) if r >= 0 and v2[j2] else 0.0
# glide between notes (40 ms) and gentle vibrato on held notes
f2 = target.copy()
idx = np.where(f2 > 0)[0]
if len(idx):
    lf = np.log(np.where(f2 > 0, f2, np.interp(np.arange(len(f2)), idx, f2[idx])))
    kern = np.ones(9) / 9
    lf = np.convolve(lf, kern, mode="same")
    tt = np.arange(len(f2)) * fp / 1000
    vib = 0.010 * np.sin(2 * np.pi * 5.2 * tt)
    f2 = np.where(target > 0, np.exp(lf + vib), 0.0)
y = pw.synthesize(f2, np.ascontiguousarray(sp2), np.ascontiguousarray(ap2), fs, fp)
y = y / np.max(np.abs(y)) * 0.9
sf.write(out, y, fs)
print("runs", len(runs), "phrases", sum(phrase_end), "notes", notes, "duration %.1fs" % (len(y) / fs))
