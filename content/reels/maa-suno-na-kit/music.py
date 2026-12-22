"""
Soundtrack for every "माँ, सुनो ना…" episode, synthesised from scratch so there is nothing to license.
What the baby hears: the mother's heartbeat (about 75 a minute) all the way through, a warm low pad, the hush
of water, and a soft sound for each action on screen (pop, shimmer, whoosh, the flow down the cord, a low
note for the smoke). Everything drops out under the payoff line: the episode's one silence.

    python3 music.py timeline.json out.wav

timeline.json is written by `npm run social:reel` from window.REEL in reel.html.
"""
import json
import sys
import wave

import numpy as np

SR = 44100
tl = json.load(open(sys.argv[1]))
out_path = sys.argv[2]
dur = float(tl["duration"])
n = int(dur * SR)
t = np.arange(n) / SR
L = np.zeros(n)
R = np.zeros(n)
rng = np.random.default_rng(12)


def add(sig, start, gl=1.0, gr=1.0):
    i = int(start * SR)
    if i >= n or i < 0:
        return
    seg = sig[: n - i]
    L[i:i + len(seg)] += seg * gl
    R[i:i + len(seg)] += seg * gr


def env(length, attack=0.01, decay=0.3):
    tt = np.arange(int(length * SR)) / SR
    return tt, np.minimum(1, tt / attack) * np.exp(-tt / decay)


def thump(f=52, length=0.35, decay=0.09):
    tt, e = env(length, 0.004, decay)
    sweep = f * (1 + 0.6 * np.exp(-tt * 30))
    return np.sin(2 * np.pi * np.cumsum(sweep) / SR) * e


def lowpass(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))


# The silence: everything fades out under the payoff line and the end card stays soft.
pay = next((l for l in tl["lines"] if l.get("silence")), None)
gate = np.ones(n)
if pay:
    a, b = pay["start"] - 0.2, pay["end"] + 0.3
    k = np.clip((t - a) / 0.5, 0, 1) * np.clip((b + 0.8 - t) / 0.8, 0, 1)
    gate = 1 - 0.92 * np.clip(k * 2, 0, 1)

# The mother's heartbeat: lub-dub, 75 a minute, felt more than heard.
beat = 60 / 75
for s in np.arange(0.15, dur, beat):
    add(thump(50, 0.4, 0.1) * 0.55, s)
    add(thump(44, 0.35, 0.08) * 0.38, s + 0.28)

# A warm pad: D and A with a soft third, breathing slowly; low-passed so it sits behind the voice.
D = 146.83
pad = (np.sin(2 * np.pi * D * t) + 0.55 * np.sin(2 * np.pi * D * 1.5 * t + 1) + 0.35 * np.sin(2 * np.pi * D * 1.25 * t + 2)
       + 0.25 * np.sin(2 * np.pi * D * 2 * t + 3)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t))
pad *= np.minimum(1, t / 2.0)
L += pad * 0.045
R += pad * 0.045

# Water: a hush of low-passed noise, slowly moving left and right.
water = lowpass(rng.standard_normal(n), 420) * 0.05
pan = 0.5 + 0.3 * np.sin(2 * np.pi * 0.05 * t)
L += water * pan
R += water * (1 - pan)


def bell(f0=1046.5, length=2.5, amp=0.12):
    tt = np.arange(int(length * SR)) / SR
    parts = [(1, 1.0, 1.3), (2.76, 0.45, 2.2), (5.4, 0.2, 3.2)]
    return sum(a * np.sin(2 * np.pi * f0 * p * tt) * np.exp(-tt * d) for p, a, d in parts) * np.minimum(1, tt / 0.003) * amp


def sfx(kind):
    if kind == "pop":
        tt, e = env(0.18, 0.002, 0.04)
        return np.sin(2 * np.pi * (520 + 900 * np.exp(-tt * 40)) * tt) * e * 0.2
    if kind == "shimmer":
        s = np.zeros(int(1.6 * SR))
        for k, f in enumerate([1174.7, 1318.5, 1568.0, 1760.0, 2093.0]):
            b = bell(f, 1.6 - k * 0.1, 0.05)
            i = int(k * 0.07 * SR)
            s[i:i + len(b)] += b[: len(s) - i]
        return s
    if kind == "whoosh":
        length = 0.9
        x = rng.standard_normal(int(length * SR))
        tt = np.arange(len(x)) / SR
        x = lowpass(x, 1400) * np.sin(np.pi * tt / length) ** 2
        return x * 0.12
    if kind == "flow":
        length = 2.4
        tt = np.arange(int(length * SR)) / SR
        s = np.zeros_like(tt)
        for k in range(9):  # little drops of light running down the cord
            b = bell(880 * 2 ** (-(k % 5) / 12), 0.6, 0.04)
            i = int(k * 0.24 * SR)
            s[i:i + len(b)] += b[: len(s) - i]
        return s
    if kind == "low":
        length = 2.6
        tt = np.arange(int(length * SR)) / SR
        return (np.sin(2 * np.pi * 73.4 * tt) + 0.4 * np.sin(2 * np.pi * 77.8 * tt)) * np.sin(np.pi * tt / length) * 0.13
    if kind == "thump":  # a soft kick from inside: a low, round knock
        out = thump(70, 0.5, 0.12) * 0.9
        knock = thump(140, 0.3, 0.05) * 0.2
        out[:len(knock)] += knock
        return out
    if kind == "tick":  # a clock, ticking for two seconds
        s = np.zeros(int(2.2 * SR))
        for k in range(4):
            tt, e = env(0.05, 0.001, 0.008)
            c = np.sin(2 * np.pi * (2600 if k % 2 else 2200) * tt) * e * 0.07
            i = int(k * 0.55 * SR)
            s[i:i + len(c)] += c
        return s
    if kind == "flute":  # a soft bansuri phrase: breathy, with a little vibrato (Sa Re Ga Pa, falling back to Ga)
        notes = [(587.3, 0.35), (659.3, 0.35), (740.0, 0.45), (880.0, 0.7), (740.0, 0.9)]
        out = []
        for f, d in notes:
            tt = np.arange(int(d * SR)) / SR
            vib = 1 + 0.006 * np.sin(2 * np.pi * 5.5 * tt) * np.clip(tt / 0.25, 0, 1)
            tone = np.sin(2 * np.pi * np.cumsum(f * vib) / SR) + 0.25 * np.sin(2 * np.pi * np.cumsum(2 * f * vib) / SR)
            breath = lowpass(rng.standard_normal(len(tt)), 3000) * 0.15
            e = np.minimum(1, tt / 0.06) * np.minimum(1, (d - tt) / 0.08)
            out.append((tone + breath) * e)
        return np.concatenate(out) * 0.09
    if kind == "hic":  # a tiny hiccup: a short, soft upward blip
        tt, e = env(0.12, 0.003, 0.03)
        return np.sin(2 * np.pi * (300 + 500 * tt / 0.12) * tt) * e * 0.18
    if kind == "cry":  # a newborn's first cry, kept soft: two short "waa" sounds with a falling pitch
        out = np.zeros(int(1.6 * SR))
        for k, start in enumerate([0.0, 0.75]):
            d = 0.6
            tt = np.arange(int(d * SR)) / SR
            f = 480 - 90 * tt / d + 15 * np.sin(2 * np.pi * 7 * tt)
            ph = 2 * np.pi * np.cumsum(f) / SR
            v = sum((1 / h) * np.sin(h * ph) for h in range(1, 9))
            v = lowpass(v, 2600) * np.sin(np.pi * tt / d) ** 0.6
            i = int(start * SR)
            out[i:i + len(v)] += v * 0.05
        return out
    if kind == "bell":
        return bell(880.0, 3.0, 0.12)
    if kind == "snore":  # papa's snore: a slow, rough, low rumble going in and out, twice
        length = 2.4
        tt = np.arange(int(length * SR)) / SR
        rough = lowpass(rng.standard_normal(len(tt)), 260) * (1 + 0.8 * np.sin(2 * np.pi * 38 * tt))
        env2 = np.clip(np.sin(2 * np.pi * tt / 1.2), 0, 1) ** 1.5
        return rough * env2 * 0.22
    if kind == "horn":  # a rickshaw horn: two quick nasal beeps (the traffic jam)
        out = np.zeros(int(0.7 * SR))
        for k, f in enumerate([520, 440]):
            tt = np.arange(int(0.18 * SR)) / SR
            sq = np.sign(np.sin(2 * np.pi * f * tt)) * 0.5 + np.sin(2 * np.pi * f * 2 * tt) * 0.2
            v = lowpass(sq, 2400) * np.minimum(1, tt / 0.01) * np.minimum(1, (0.18 - tt) / 0.02)
            i = int(k * 0.25 * SR)
            out[i:i + len(v)] += v * 0.08
        return out
    if kind == "boing":  # a comic spring: a pitch that wobbles down
        tt, e = env(0.6, 0.004, 0.25)
        f = 380 * (1 + 0.35 * np.sin(2 * np.pi * 9 * tt) * np.exp(-tt * 4)) * (1 - 0.3 * tt)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * e * 0.18
    if kind == "heartbeat":
        return thump(50, 0.4, 0.1) * 0.6
    if kind == "water":
        length = 1.4
        x = lowpass(rng.standard_normal(int(length * SR)), 700)
        tt = np.arange(len(x)) / SR
        return x * np.sin(np.pi * tt / length) * 0.08
    return np.zeros(1)


for l in tl["lines"]:
    if l.get("sfx"):
        add(sfx(l["sfx"]), l["start"] + 0.15, 0.9, 0.9)

# A soft bell to open and to close on the end card.
add(bell(1046.5, 3.0, 0.08), 0.05)
end = next((r for r in tl["runs"] if r["scene"] == "end"), None)
if end:
    add(bell(784.0, 3.0, 0.09), end["start"] + 0.1)
    add(bell(1174.7, 3.0, 0.06), end["start"] + 0.5)

L *= gate
R *= gate
# Leave headroom: the bed peaks well below full scale so the voice sits on top.
peak = max(np.abs(L).max(), np.abs(R).max(), 1e-9)
g = 0.5 / peak
fade = np.minimum(1, (dur - t) / 0.8)
stereo = np.stack([L * g * fade, R * g * fade], axis=1)
with wave.open(out_path, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((np.clip(stereo, -1, 1) * 32767).astype(np.int16).tobytes())
print(f"{out_path}: {dur:.1f} s")
