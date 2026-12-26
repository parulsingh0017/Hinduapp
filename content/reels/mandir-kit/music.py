"""
Soundtrack for every "मंदिर का रहस्य" episode, synthesised from scratch so there is nothing to license.
A low mystery bed (tanpura drone, a slow two-note pulse, a breathy pad), temple bells, and a sound for each action:
pop, whoosh, splash, bubbles, a heavy stamp thud, a quake rumble, a tick under the countdown, a "ta-da" when Chacha is
proved right, a "wah-wah" when he isn't. The bed drops out under the verdict line: the episode's one silence.

    python3 music.py timeline.json out.wav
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
rng = np.random.default_rng(21)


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


def lowpass(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))


def bell(f0=880.0, length=3.0, amp=0.12):
    tt = np.arange(int(length * SR)) / SR
    parts = [(1, 1.0, 1.1), (2.76, 0.45, 1.9), (5.4, 0.22, 2.8), (8.93, 0.1, 3.6)]
    return sum(a * np.sin(2 * np.pi * f0 * p * tt) * np.exp(-tt * d) for p, a, d in parts) * np.minimum(1, tt / 0.003) * amp


def thud(f=48, length=0.6, decay=0.16, amp=0.9):
    tt, e = env(length, 0.003, decay)
    sweep = f * (1 + 1.2 * np.exp(-tt * 25))
    return np.sin(2 * np.pi * np.cumsum(sweep) / SR) * e * amp


def noise_burst(length, cutoff, shape_pow=2):
    x = lowpass(rng.standard_normal(int(length * SR)), cutoff)
    tt = np.arange(len(x)) / SR
    return x * np.sin(np.pi * tt / length) ** shape_pow


# The silence: the verdict line.
pay = next((l for l in tl["lines"] if l.get("silence")), None)
gate = np.ones(n)
if pay:
    a, b = pay["start"] - 0.2, pay["end"] + 0.2
    k = np.clip((t - a) / 0.3, 0, 1) * np.clip((b + 0.6 - t) / 0.6, 0, 1)
    gate = 1 - 0.95 * np.clip(k * 2, 0, 1)

# Bed: a tanpura-like drone on C, a slow low two-note pulse (mystery), a breathy pad. NO_BED (set by an episode's
# music.py) leaves it out: a clear voice and real sounds only where something happens.
C = 130.81
if not globals().get("NO_BED"):
    drone = sum((1 / h) * np.sin(2 * np.pi * C * h * t + h) for h in range(1, 7)) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.11 * t))
    L += drone * 0.03
    R += drone * 0.03
    for s in np.arange(0.2, dur, 1.6):
        add(thud(65.4, 0.9, 0.3, 0.18), s)
        add(thud(61.7, 0.9, 0.3, 0.14), s + 0.8)
    pad = lowpass(rng.standard_normal(n), 500) * 0.025 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.05 * t))
    L += pad
    R += pad[::-1] if len(pad) else pad


# HOME_AMBIENCE (set by an episode's music.py): under the courtyard and the bet card the mystery bed gives way to a
# home: soft room tone and birds now and then, so the two voices sound like people in a courtyard, not a voiceover.
if globals().get("HOME_AMBIENCE"):
    home = np.zeros(n)
    for r in tl["runs"]:
        if r["scene"] in ("aangan", "card"):
            a0, b0 = r["start"], r["end"]
            home = np.maximum(home, np.clip((t - a0) / 0.4, 0, 1) * np.clip((b0 - t) / 0.4, 0, 1))
    L *= 1 - 0.85 * home
    R *= 1 - 0.85 * home
    room = lowpass(rng.standard_normal(n), 900) * 0.012
    L += room * (0.4 + 0.6 * home)
    R += room[::-1] * (0.4 + 0.6 * home)
    for s0 in np.arange(1.3, dur, 3.7):
        if home[min(n - 1, int(s0 * SR))] < 0.5:
            continue
        for k in range(int(rng.integers(2, 5))):
            tt, e = env(0.09, 0.004, 0.03)
            f0 = rng.uniform(3200, 4600)
            chirp = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.25 * np.sin(2 * np.pi * 30 * tt))) / SR) * e * 0.035
            pan = rng.uniform(0.2, 0.8)
            add(chirp, s0 + k * 0.13 + rng.uniform(0, 0.05), pan, 1 - pan)


def sfx(kind):
    if kind == "pop":
        tt, e = env(0.18, 0.002, 0.04)
        return np.sin(2 * np.pi * (520 + 900 * np.exp(-tt * 40)) * tt) * e * 0.2
    if kind == "whoosh":
        return noise_burst(0.9, 1400) * 0.12
    if kind == "bell":
        return bell(880.0, 3.0, 0.14)
    if kind == "gong":
        return bell(196.0, 4.0, 0.2)
    if kind == "tick":  # three seconds of a clock: the countdown
        s = np.zeros(int(3.2 * SR))
        for k in range(6):
            tt, e = env(0.05, 0.001, 0.008)
            c = np.sin(2 * np.pi * (2600 if k % 2 else 2100) * tt) * e * 0.1
            i = int(k * 0.5 * SR)
            s[i:i + len(c)] += c
        return s
    if kind == "stamp":  # the verdict stamp: a heavy thud and a paper slap
        out = thud(42, 0.8, 0.2, 1.0)
        slap = noise_burst(0.08, 3500, 1) * 0.5
        out[:len(slap)] += slap
        return out
    if kind == "splash":
        out = noise_burst(0.7, 2600, 1.2) * 0.18
        drops = np.zeros_like(out)
        for k in range(5):
            tt, e = env(0.08, 0.002, 0.03)
            d = np.sin(2 * np.pi * (900 + k * 180) * tt) * e * 0.05
            i = int((0.15 + k * 0.09) * SR)
            drops[i:i + len(d)] += d[: len(drops) - i]
        return out + drops
    if kind == "bubbles":
        out = np.zeros(int(1.4 * SR))
        for k in range(9):
            tt, e = env(0.07, 0.002, 0.025)
            f = 500 + rng.random() * 700
            d = np.sin(2 * np.pi * (f + 2000 * tt) * tt) * e * 0.06
            i = int(k * 0.14 * SR)
            out[i:i + len(d)] += d
        return out
    if kind == "rumble":  # an earthquake: a low, rough shaking for two seconds
        x = lowpass(rng.standard_normal(int(2.2 * SR)), 90)
        tt = np.arange(len(x)) / SR
        return x * np.sin(np.pi * tt / 2.2) * (1 + 0.6 * np.sin(2 * np.pi * 6 * tt)) * 0.5
    if kind == "tada":  # Chacha was right: a bright rising arpeggio
        out = np.zeros(int(1.4 * SR))
        for k, f in enumerate([523.3, 659.3, 784.0, 1046.5]):
            b = bell(f, 1.2, 0.06)
            i = int(k * 0.09 * SR)
            out[i:i + len(b)] += b[: len(out) - i]
        return out
    if kind == "wahwah":  # Chacha was wrong: a sad falling trombone
        out = []
        for f, d in [(311, 0.35), (293, 0.35), (277, 0.35), (262, 0.9)]:
            tt = np.arange(int(d * SR)) / SR
            ph = 2 * np.pi * np.cumsum(f * (1 + 0.01 * np.sin(2 * np.pi * 6 * tt) * (d > 0.5))) / SR
            v = sum((1 / h) * np.sin(h * ph) for h in range(1, 6))
            out.append(lowpass(v, 1500) * np.minimum(1, tt / 0.03) * np.minimum(1, (d - tt) / 0.06))
        return np.concatenate(out) * 0.06
    return np.zeros(1)


for l in tl["lines"]:
    for kind in ([l["sfx"]] if isinstance(l.get("sfx"), str) else l.get("sfx") or []):
        add(sfx(kind), l["start"] + 0.12, 0.9, 0.9)

# Real recordings (content/reels/sounds, CC0) on the beats that ask for them: "snd": "fire" or ["bowl", -6] (dB).
import os as _os
import subprocess as _sp
_SND = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "sounds")  # content/reels/sounds
def recording(name, seconds=6.0):
    path = _os.path.join(_SND, name + ".mp3")
    raw = _sp.run(["ffmpeg", "-v", "error", "-i", path, "-t", str(seconds), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(np.float64)
    fade = min(len(x), int(0.4 * SR))
    if fade:
        x[-fade:] *= np.linspace(1, 0, fade)
    return x / (np.abs(x).max() or 1)
for l in tl["lines"]:
    if l.get("snd"):
        name, db = (l["snd"], -8) if isinstance(l["snd"], str) else l["snd"]
        add(recording(name) * 0.5 * 10 ** (db / 20), l["start"] + 0.05)
add(bell(1046.5, 3.0, 0.08), 0.05)
end = next((r for r in tl["runs"] if r["scene"] == "end"), None)
if end:
    add(bell(784.0, 3.0, 0.1), end["start"] + 0.1)

L *= gate
R *= gate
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
