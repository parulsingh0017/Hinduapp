"""
Original soundtrack for the reel, synthesised from scratch so there is nothing to license:
a tanpura drone (Pa Sa' Sa' Sa), a soft shruti pad, a temple bell at each scene change,
water under the river scenes and a low rumble when the Ganga lands.

    python3 music.py timeline.json out.wav

timeline.json is written by `npm run social:reel` from window.REEL in reel.html.
Leaves headroom for a voice: the bed peaks well below full scale.
"""
import json
import sys
import wave

import numpy as np

SR = 44100
SA = 146.83  # D3

timeline = json.load(open(sys.argv[1]))
out_path = sys.argv[2]
dur = float(timeline["duration"])
n = int(dur * SR)
L = np.zeros(n)
Rt = np.zeros(n)
rng = np.random.default_rng(7)


def add(sig, start, gain_l=1.0, gain_r=1.0):
    i = int(start * SR)
    if i >= n:
        return
    seg = sig[: n - i]
    L[i : i + len(seg)] += seg * gain_l
    Rt[i : i + len(seg)] += seg * gain_r


def pluck(f, length=4.2):
    """A tanpura-like pluck: bright harmonics that fade, with a slow 'jawari' shimmer."""
    t = np.arange(int(length * SR)) / SR
    s = np.zeros_like(t)
    for h in range(1, 16):
        amp = 1 / h**0.85
        shimmer = 1 + 0.35 * np.sin(2 * np.pi * (0.6 + 0.05 * h) * t + h)
        s += amp * shimmer * np.sin(2 * np.pi * f * h * t + rng.random() * 6) * np.exp(-t * (0.55 + 0.12 * h))
    s *= np.minimum(1, t / 0.008)
    return s / 6


# Tanpura: Pa (lower), Sa', Sa', Sa, one string every 0.62 s, all through.
pattern = [SA * 0.75, SA * 2, SA * 2, SA]
t0, k = 0.2, 0
while t0 < dur:
    f = pattern[k % 4]
    detune = 1 + (rng.random() - 0.5) * 0.002
    add(pluck(f * detune), t0, 0.9 if k % 2 else 0.6, 0.6 if k % 2 else 0.9)
    t0 += 0.62 + (0.25 if k % 4 == 3 else 0)
    k += 1

# Shruti pad: Sa and Pa, breathing slowly.
t = np.arange(n) / SR
pad = (np.sin(2 * np.pi * SA * t) + 0.6 * np.sin(2 * np.pi * SA * 1.5 * t) + 0.3 * np.sin(2 * np.pi * SA * 2 * t)) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.08 * t))
L += pad * 0.05
Rt += pad * 0.05


def bell(f0=880.0, length=5.0):
    tt = np.arange(int(length * SR)) / SR
    partials = [(1, 1.0, 1.1), (2.76, 0.5, 1.8), (5.40, 0.25, 2.6), (8.93, 0.12, 3.5)]
    s = sum(a * np.sin(2 * np.pi * f0 * p * tt) * np.exp(-tt * d) for p, a, d in partials)
    return s * np.minimum(1, tt / 0.003) * 0.22


runs = timeline["runs"]
add(bell(880), 0.05)
for r in runs[1:]:
    add(bell(784 if r["scene"] != "end" else 988), max(0, r["start"] - 0.25), 0.8, 1.0)


def shaped_noise(length, lo, hi):
    """Band-limited noise via FFT shaping: water between lo and hi Hz."""
    m = int(length * SR)
    spec = np.fft.rfft(rng.standard_normal(m))
    freqs = np.fft.rfftfreq(m, 1 / SR)
    spec *= ((freqs > lo) & (freqs < hi)) / np.maximum(1, freqs / lo) ** 0.5
    s = np.fft.irfft(spec, m)
    return s / (np.abs(s).max() + 1e-9)


WATER = {"heaven": 0.05, "descent": 0.12, "mountain": 0.07, "journey": 0.06, "sea": 0.08}
for r in runs:
    g = WATER.get(r["scene"])
    if not g:
        continue
    length = r["end"] - r["start"]
    w = shaped_noise(length, 300, 3500)
    tt = np.arange(len(w)) / SR
    env = np.minimum(1, tt / 0.8) * np.minimum(1, (length - tt) / 0.8) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.3 * tt))
    add(w * env * g, r["start"], 0.9, 1.0)
    if r["scene"] == "descent":
        rum = shaped_noise(3.5, 25, 140)
        tt = np.arange(len(rum)) / SR
        add(rum * np.exp(-tt * 0.9) * np.minimum(1, tt / 0.05) * 0.5, r["start"] + 1.5)

# Master: fades, gentle limiting, headroom for a voiceover.
fade = np.minimum(1, t / 1.0) * np.minimum(1, (dur - t) / 2.5)
mix = np.stack([L, Rt], axis=1) * fade[:, None]
mix = np.tanh(mix * 1.4) / 1.4
mix *= 0.5 / (np.abs(mix).max() + 1e-9)
pcm = (mix * 32767).astype(np.int16)
with wave.open(out_path, "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes(pcm.tobytes())
print(f"{out_path}: {dur:.1f} s")
