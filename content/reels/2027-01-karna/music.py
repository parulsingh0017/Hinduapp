"""
Original soundtrack for the Karna reel, synthesised from scratch so there is nothing to license:
a tanpura drone (Pa Sa' Sa' Sa), a soft shruti pad, and a sound for every big move on screen
(a war drum on the first frame, water poured to the sun, a jeering crowd, a crown landing, a countdown).
The music drops out for the question and the countdown: the reel's one silence, before Karna answers.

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


def shaped_noise(length, lo, hi):
    """Band-limited noise via FFT shaping: water between lo and hi Hz."""
    m = max(1, int(length * SR))
    spec = np.fft.rfft(rng.standard_normal(m))
    freqs = np.fft.rfftfreq(m, 1 / SR)
    spec *= ((freqs > lo) & (freqs < hi)) / np.maximum(1, freqs / lo) ** 0.5
    s = np.fft.irfft(spec, m)
    return s / (np.abs(s).max() + 1e-9)


def env(n, attack, release):
    tt = np.arange(n) / SR
    return np.minimum(1, tt / attack) * np.minimum(1, (n / SR - tt) / release)


WATER = {}
for r in runs:
    g = WATER.get(r["scene"])
    if not g:
        continue
    length = r["end"] - r["start"]
    w = shaped_noise(length, 300, 3500)
    tt = np.arange(len(w)) / SR
    add(w * env(len(w), 0.8, 0.8) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.3 * tt)) * g, r["start"], 0.9, 1.0)


def sfx(kind):
    """One short effect, synthesised: each is tied to the action on screen."""
    if kind == "pop":
        tt = np.arange(int(0.12 * SR)) / SR
        return np.sin(2 * np.pi * (700 + 900 * tt / 0.12) * tt) * np.exp(-tt * 30) * 0.35
    if kind == "bell":
        return bell(784)
    if kind == "gong":
        tt = np.arange(int(6 * SR)) / SR
        f0 = 98.0
        s = sum(a * np.sin(2 * np.pi * f0 * p * tt) * np.exp(-tt * d) for p, a, d in [(1, 1, 0.5), (2.02, 0.6, 0.8), (2.98, 0.4, 1.2), (4.2, 0.25, 1.8), (5.6, 0.15, 2.5)])
        return s * np.minimum(1, tt / 0.01) * 0.3
    if kind == "whoosh":
        n = int(1.6 * SR)
        w = shaped_noise(1.6, 200, 6000)
        tt = np.arange(n) / SR
        return w * np.sin(np.pi * tt / 1.6) ** 2 * 0.45
    if kind == "rumble":
        n = int(3.2 * SR)
        w = shaped_noise(3.2, 25, 160)
        return w * env(n, 0.05, 2.2) * 0.75
    if kind == "shimmer":
        tt = np.arange(int(2.4 * SR)) / SR
        s = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * (1.5 + i * 0.3)) * np.minimum(1, np.maximum(0, tt - i * 0.07) / 0.01) for i, f in enumerate([1760, 2217, 2637, 3136, 3520, 4186]))
        return s * 0.06
    if kind in ("water", "rain", "waves"):
        lo, hi, n_s = {"water": (300, 2500, 2.6), "rain": (1500, 9000, 3.0), "waves": (120, 1500, 3.4)}[kind]
        w = shaped_noise(n_s, lo, hi)
        tt = np.arange(len(w)) / SR
        swell = np.sin(np.pi * tt / n_s) ** (1 if kind != "waves" else 2)
        return w * swell * (0.22 if kind != "rain" else 0.16)
    if kind == "flutter":
        n = int(1.4 * SR)
        w = shaped_noise(1.4, 800, 5000)
        tt = np.arange(n) / SR
        return w * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 14 * tt))) * env(n, 0.05, 0.6) * 0.2
    if kind == "thunder":
        n = int(3.0 * SR)
        crack = shaped_noise(3.0, 400, 9000) * np.exp(-np.arange(n) / SR * 9)
        roll = shaped_noise(3.0, 30, 300) * env(n, 0.08, 2.4)
        return crack * 0.5 + roll * 0.8
    if kind == "wind":
        n = int(3.0 * SR)
        w = shaped_noise(3.0, 250, 2500)
        tt = np.arange(n) / SR
        return w * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * tt)) * np.clip(1 - tt / 3.0, 0, 1) * 0.35
    if kind == "coins":
        # a shower of small bright clinks
        m = int(2.2 * SR)
        s = np.zeros(m)
        for _ in range(18):
            st = int(rng.random() * 1.6 * SR)
            f = 2400 + rng.random() * 2600
            tt = np.arange(int(0.25 * SR)) / SR
            c = (np.sin(2 * np.pi * f * tt) + 0.6 * np.sin(2 * np.pi * f * 1.48 * tt)) * np.exp(-tt * 28)
            s[st : st + len(c)] += c[: m - st]
        return s * 0.08
    if kind in ("munch", "crunch"):
        # three bites: soft for food, sharper with a metal ring for the golden plates
        lo, hi, g = (500, 3500, 0.3) if kind == "munch" else (1500, 8000, 0.32)
        m = int(1.2 * SR)
        s = np.zeros(m)
        for i in range(3):
            st = int(i * 0.3 * SR)
            b = shaped_noise(0.14, lo, hi) * np.exp(-np.arange(int(0.14 * SR)) / SR * 24)
            if kind == "crunch":
                tt = np.arange(len(b)) / SR
                b = b + 0.5 * np.sin(2 * np.pi * 3100 * tt) * np.exp(-tt * 30)
            s[st : st + len(b)] += b
        return s * g
    if kind == "gulp":
        T = 0.35
        tt = np.arange(int(T * SR)) / SR
        return np.sin(2 * np.pi * (320 * tt - 100 * tt**2 / T)) * np.sin(np.pi * tt / T) ** 2 * 0.4
    if kind == "chime":
        s = np.zeros(int(3.0 * SR))
        for i, f in enumerate([1568, 1976, 2349]):
            b = bell(f, 2.6) * 0.5
            st = int(i * 0.14 * SR)
            s[st : st + len(b)] += b[: len(s) - st]
        return s
    if kind == "bite":
        b = shaped_noise(0.13, 500, 3500) * np.exp(-np.arange(int(0.13 * SR)) / SR * 26)
        return b * 0.32
    if kind == "clink":
        tt = np.arange(int(0.5 * SR)) / SR
        ring = sum(a * np.sin(2 * np.pi * f * tt) * np.exp(-tt * d) for f, a, d in [(2600, 1, 9), (3900, 0.5, 12), (5200, 0.3, 16)])
        crunch = np.zeros_like(tt)
        c = shaped_noise(0.1, 1500, 8000) * np.exp(-np.arange(int(0.1 * SR)) / SR * 30)
        crunch[: len(c)] = c
        return (ring * 0.08 + crunch * 0.42)  # mostly a crunch: he bites the plate
    if kind == "thud":
        tt = np.arange(int(0.45 * SR)) / SR
        return (np.sin(2 * np.pi * (95 - 30 * tt) * tt) * np.exp(-tt * 11) + 0.3 * np.pad(shaped_noise(0.06, 80, 900), (0, len(tt) - int(0.06 * SR)))) * 0.7
    if kind == "pat":
        b = shaped_noise(0.12, 300, 1800) * np.exp(-np.arange(int(0.12 * SR)) / SR * 30)
        return b * 0.45
    if kind == "paper":
        b = shaped_noise(0.25, 2000, 7000) * env(int(0.25 * SR), 0.01, 0.15)
        return b * 0.25
    if kind == "tap":
        tt = np.arange(int(0.15 * SR)) / SR
        return np.sin(2 * np.pi * 700 * tt) * np.exp(-tt * 40) * 0.25
    if kind == "puff":
        b = shaped_noise(0.4, 150, 1200) * env(int(0.4 * SR), 0.05, 0.3)
        return b * 0.35
    if kind == "crack":
        # a clay pot breaking: a sharp crack, clattering pieces, a low knock
        m_ = int(1.0 * SR)
        s = np.zeros(m_)
        c = shaped_noise(0.08, 1200, 9000) * np.exp(-np.arange(int(0.08 * SR)) / SR * 35)
        s[: len(c)] += c * 1.2
        for i in range(6):
            st = int((0.06 + 0.08 * i + rng.random() * 0.05) * SR)
            p = shaped_noise(0.05, 800, 6000) * np.exp(-np.arange(int(0.05 * SR)) / SR * 50)
            s[st : st + len(p)] += p * (0.6 - i * 0.07)
        tt = np.arange(int(0.3 * SR)) / SR
        s[: len(tt)] += np.sin(2 * np.pi * 140 * tt) * np.exp(-tt * 14) * 0.6
        return s * 0.5
    if kind == "drum":
        # two deep dhol hits
        n_ = int(1.2 * SR)
        tt = np.arange(n_) / SR
        s = np.zeros(n_)
        for st in (0.0, 0.32):
            i0 = int(st * SR); u = tt[: n_ - i0]
            s[i0:] += np.sin(2 * np.pi * (70 - 25 * u) * u) * np.exp(-u * 7) + 0.3 * np.pad(shaped_noise(0.05, 100, 2000), (0, len(u) - int(0.05 * SR)))[: len(u)] * np.exp(-u * 30)
        return s * 0.6
    if kind == "pour":
        n_ = int(2.4 * SR)
        return shaped_noise(2.4, 500, 5000) * env(n_, 0.2, 0.8) * 0.18
    if kind == "crowd":
        # a crowd laughing and jeering: many voices, rising and falling
        n_ = int(2.8 * SR)
        tt = np.arange(n_) / SR
        s = shaped_noise(2.8, 250, 2200) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 3.1 * tt)) * np.abs(np.sin(2 * np.pi * 1.3 * tt + 1)))
        return s * env(n_, 0.2, 1.0) * 0.35
    if kind == "creak":
        n_ = int(0.9 * SR)
        tt = np.arange(n_) / SR
        f = 180 + 120 * np.sin(np.pi * tt / 0.9)
        saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
        return saw * (0.5 + 0.5 * np.sin(2 * np.pi * 23 * tt)) * env(n_, 0.1, 0.4) * 0.08
    if kind == "churn":
        # a churn swishing back and forth in curd, 1.6 times a second, for 7 seconds
        n_ = int(7 * SR)
        tt = np.arange(n_) / SR
        return shaped_noise(7, 200, 1800) * (0.5 + 0.5 * np.abs(np.sin(np.pi * 1.6 * tt))) * env(n_, 0.4, 1.5) * 0.3
    if kind == "splat":
        n_ = int(0.3 * SR)
        tt = np.arange(n_) / SR
        return (shaped_noise(0.3, 150, 1500) * np.exp(-tt * 18) + np.sin(2 * np.pi * (300 - 500 * tt) * tt) * np.exp(-tt * 20) * 0.5) * 0.4
    if kind == "air":
        return sfx("whoosh") * 0.6
    return np.zeros(1)


# The one silence: the bed fades out just before the first "silence" beat and comes back after the last.
quiet = [line for line in timeline["lines"] if line.get("silence")]
if quiet:
    a, b = quiet[0]["start"] - 0.1, quiet[-1]["end"]
    gate = 1 - np.clip((t - (a - 0.5)) / 0.5, 0, 1) * np.clip(((b + 1.2) - t) / 1.2, 0, 1)
    L *= gate
    Rt *= gate

for line in timeline["lines"]:
    if line.get("sfx"):
        # Effects sit under the voice: the narrator carries the reel. The payoff is the loudest moment.
        gain = 1.4 if line.get("payoff") else 1.0 if line["sfx"] == "pop" else 0.5
        s = sfx(line["sfx"])
        if line.get("payoff"):
            s = np.pad(s, (0, max(0, int(3 * SR) - len(s)))) + np.pad(bell(587, 3.0) * 1.2, (0, max(0, len(s) - int(3 * SR))))
        add(s * gain, max(0, line["start"] - 0.05), 0.9 * gain, 1.0 * gain)

# Sounds of things touching, on the frame they touch (reel.html works these out as REEL.cues).
for c in timeline.get("cues", []):
    gain = 0.5 * 10 ** (c.get("db", 0) / 20)
    add(sfx(c["s"]) * gain, c["t"], 0.95 * gain, 1.0 * gain)

# Master: fades, gentle limiting, headroom for a voiceover.
fade = np.minimum(1, t / 0.15) * np.minimum(1, (dur - t) / 2.5)  # the cold open starts at full level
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
