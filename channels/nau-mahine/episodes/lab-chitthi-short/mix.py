"""Music and foley for lab-chitthi-short (the short, large-hand cut of lab-chitthi; same score and foley, re-fitted).

ALL timing is read from script.json: the bar length is stretched so the hanging A chord arrives just before "लव",
the music is cut dead by the first strike, resolves on "आप सच कहती थीं" (the line after the strike), turns to G/D
when the signature is done and ends on Dadd9 under the source line. Retime the letter in script.json and run this
again; nothing in here needs editing.

Felt-piano lullaby in D major whose first note lands at 0.05 s. The melody leads (it sits in octave 5 so it still
carries on a phone speaker), the pen is a quiet texture underneath it: one short burst per word, timed exactly like
the on-screen reveal in index.html (body of the word, a short lift, then the head-line swipe; gaps between words).
The music hangs on an unresolved A (V) chord, quietly, under the hesitant "लव यू माँ", and is cut dead by the
strike; the strike is the loudest, sharpest sound in the reel; then a full second of nothing but the room; the tonic D
finally resolves on "आप सच कहती थीं". A plagal G/D for the hold on the finished letter, D under the P.S., a Dadd9
under the end card.

    /home/user/tts-venv/bin/python mix.py        -> out/final_mix.wav (44.1 kHz, stereo, peak -3 dBFS)
                                                   out/final_master.wav (the same, -14 LUFS, true peak < -1.5 dBTP)

The whole reel (frames, this mix, the mux, and the audio-less copy): ./render.sh
"""
import json
import os
import re

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve

HERE = os.path.dirname(os.path.abspath(__file__))
S = json.load(open(os.path.join(HERE, "script.json"), encoding="utf-8"))
SR = 44100
DUR = float(S["duration"])
N = int(SR * DUR)
rng = np.random.default_rng(11)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, "low", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi, order=4):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x)


def db(x):
    return 10 ** (x / 20)


NOTE = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}


def m(name):
    return 12 * (int(name[-1]) + 1) + NOTE[name[:-1]]


def mf(mi):
    return 440.0 * 2 ** ((mi - 69) / 12)


piano = np.zeros(N)       # bars before the stop (hard-stopped)
piano_free = np.zeros(N)  # after the silence
pad = np.zeros(N)
pad_free = np.zeros(N)


def note(bus, name, t0, vel, dur=4.0):
    """Felt piano: three slightly detuned strings per note (slow beating), inharmonic partials with a fast
    then slow decay, brightness that follows velocity, a soft hammer thump and a damper release."""
    f = mf(m(name))
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    bright = 1.0 + 1.4 * vel                      # harder notes have more upper partials
    for k in range(1, 10):
        fk = f * k * np.sqrt(1 + 0.00035 * k * k)
        if fk > 7000:
            break
        amp = vel * k ** (-2.1 + 0.6 * min(1, vel / 0.35)) * (1 if k < 4 else 0.7)
        dec = np.exp(-t * (1.6 + 0.9 * k) / bright) * 0.55 + np.exp(-t * (0.35 + 0.22 * k)) * 0.45
        for c in (-0.9, 0.0, 0.8):                # three strings, a fraction of a cent apart
            y += amp / 3 * np.sin(2 * np.pi * fk * 2 ** (c / 1200) * t + rng.uniform(0, 6.28)) * dec
    y *= np.minimum(1, t / 0.006)
    th = int(0.02 * SR)
    y[:th] += lp(rng.standard_normal(th), 700) * 0.06 * vel * np.exp(-np.arange(th) / SR / 0.005)
    y = lp(y, 1600 + 5000 * vel)
    r = int(0.25 * SR)
    y[-r:] *= np.linspace(1, 0, r) ** 2           # the damper comes down
    i0 = int(t0 * SR)
    seg = y[: max(0, min(n, N - i0))]
    bus[i0:i0 + len(seg)] += seg


def saw(f, t):
    return 2 * ((f * t) % 1.0) - 1


def pad_chord(bus, names, t0, t1, gain=1.0, att=1.5, rel=1.5):
    i0, i1 = int(t0 * SR), min(N, int((t1 + rel) * SR))
    t = np.arange(i1 - i0) / SR
    y = np.zeros(len(t))
    for nm in names:
        f = mf(m(nm))
        for c in (-4, 0, 4):
            y += saw(f * 2 ** (c / 1200), t + rng.uniform(0, 1))
    y = lp(lp(y, 850), 850)
    env = np.minimum(1, t / att) * np.clip((t1 + rel - t0 - t) / rel, 0, 1)
    bus[i0:i1] += y * env * gain / max(1, len(names))


# ---------------- score (sparse: a few single notes, the left hand only on the downbeats) ----------------
BYID = {e["id"]: e for e in S["letter"] if e.get("id")}
LOVE = BYID["love1"]["t0"]
STOP = S["strike"][0]["t0"]      # dead stop: the first strike
RES = BYID["sach"]["t0"]         # "आप सच कहती थीं"
HOLD = BYID["sign"]["t1"]        # the finished letter
PSS = BYID["ps1"]["t0"]          # the P.S.
SRC = S.get("sources_t", max(e["t1"] for e in S["letter"]) - 0.3)
T0 = 0.05
BEAT = (LOVE - 0.45 - T0) / 16   # four bars of melody, the hanging A chord lands just before "लव"
BAR = 4 * BEAT


def at(bar, beat):
    return T0 + bar * BAR + (beat - 1) * BEAT


LH = [("D3", "A3"), ("B2", "F#3"), ("G2", "D3"), ("E2", "B2"), ("A2", "E3")]
for b in range(5):
    root, fifth = LH[b]
    note(piano, root, at(b, 1), 0.15, 4.2)
    if b < 4:
        note(piano, fifth, at(b, 3), 0.09, 2.6)
MEL = [(0, 1, "F#5", 0.30), (0, 3, "E5", 0.21), (0, 4, "D5", 0.23),
       (1, 1, "D5", 0.27), (1, 3, "B4", 0.21),
       (2, 1, "B4", 0.25), (2, 2.5, "D5", 0.19), (2, 3, "G5", 0.29),
       (3, 1, "G5", 0.24), (3, 3, "F#5", 0.21), (3, 4, "E5", 0.2),
       (4, 1, "E5", 0.26)]
for bar, beat, nm, vel in MEL:
    note(piano, nm, at(bar, beat), vel, 3.4)
# the pad comes in under "मेरा एक हिस्सा" and hangs on an A sus4 under "लव यू माँ"
pad_chord(pad, ["G3", "B3", "D4"], at(2, 1), at(3, 1), att=1.2, rel=0.4)
pad_chord(pad, ["E3", "G3", "B3"], at(3, 1), at(4, 1), att=0.6, rel=0.4)
pad_chord(pad, ["A3", "D4", "E4"], at(4, 1), STOP, att=0.4, rel=0.05)
for nm in ("A3", "D4"):
    note(piano, nm, at(4, 1) + 0.05, 0.13, 3.0)
# under "लव यू माँ" the chord just hangs, lower, so the pen is heard
tt0 = np.arange(N) / SR
pad *= np.interp(tt0, [0, LOVE - 0.2, LOVE + 0.6, N / SR], [1, 1, db(-5), db(-5)])

i = int(STOP * SR)
fade = int(0.06 * SR)
for bus in (piano, pad):
    bus[i:i + fade] *= np.linspace(1, 0, fade)
    bus[i + fade:] = 0

# the resolution: one low D chord, then the opening motif comes home
for nm, v in (("D3", 0.24), ("A3", 0.26), ("D4", 0.20), ("F#4", 0.28)):
    note(piano_free, nm, RES, v, 6.5)
for dt, nm, v in ((1.0, "F#5", 0.24), (1.9, "E5", 0.20), (2.35, "D5", 0.27)):
    note(piano_free, nm, RES + dt, v, 3.6)
pad_chord(pad_free, ["D3", "F#3", "A3"], RES + 0.6, HOLD, att=1.2, rel=0.6)
# the letter is signed; the P.S. is written over G/D
pad_chord(pad_free, ["D3", "G3", "B3"], HOLD, SRC, att=0.5, rel=0.5)
note(piano_free, "G3", HOLD + 0.05, 0.16, 3.2)
note(piano_free, "B4", HOLD + 0.1, 0.19, 3.0)
# under the source line: home, Dadd9
pad_chord(pad_free, ["D3", "A3", "E4", "F#4"], SRC, DUR - 0.3, att=0.6, rel=0.3)
note(piano_free, "D3", SRC + 0.05, 0.2, 3.5)
note(piano_free, "D5", SRC + 0.1, 0.24, 3.0)

# ---------------- music bus + reverb ----------------
dry = piano + piano_free
pk = np.max(np.abs(dry)) + 1e-9
pads = pad + pad_free
pads *= db(-14) * pk / (np.max(np.abs(pads)) + 1e-9) * 1.5
dry = dry + pads
irn = int(2.4 * SR)
ti = np.arange(irn) / SR
ir = np.stack([lp(rng.standard_normal(irn), 5000) * np.exp(-ti / 0.7) for _ in range(2)])
ir /= np.sqrt(np.sum(ir ** 2, axis=1, keepdims=True))
wet = np.stack([fftconvolve(dry, ir[c])[:N] for c in range(2)])
wet *= np.max(np.abs(dry)) / (np.max(np.abs(wet)) + 1e-9)
wenv = np.ones(N)
a, b, c = int(STOP * SR), int((STOP + 0.5) * SR), int((RES - 0.02) * SR)   # the reverb tail dies fast
wenv[a:b] = np.linspace(1, 0, b - a) ** 2
wenv[b:c] = 0
wet *= wenv
WETMIX = 0.40
music = (1 - WETMIX) * np.stack([dry, dry]) + WETMIX * wet
music = np.stack([hp(hp(music[c], 75, 4), 120, 1) for c in range(2)])   # nothing under 75 Hz: phones cannot play it
music /= np.max(np.abs(music)) + 1e-9
music *= db(-6)

# ---------------- foley: the pen, word by word ----------------
fx = np.zeros(N)
rasp_src = bp(rng.standard_normal(N + SR), 1500, 4000)[SR // 2: SR // 2 + N]       # paper tooth
body_src = bp(rng.standard_normal(N + SR), 350, 1100, 2)[SR // 2: SR // 2 + N]      # the softer body of a stroke
DEVA = re.compile(r"[\u0900-\u097F]")


def burst(t0, t1, level_db, kind="body", swell=None):
    i0, i1 = int(t0 * SR), int(t1 * SR)
    n = i1 - i0
    if n <= 8:
        return
    t = np.arange(n) / SR
    if kind == "body":
        # strokes: overlapping soft pulses every 60-120 ms with random weight
        env = np.zeros(n)
        pos = 0.0
        while pos < n / SR:
            ln = rng.uniform(0.05, 0.12)
            a, b = int(pos * SR), min(n, int((pos + ln) * SR))
            if b > a:
                env[a:b] += np.hanning(b - a) * rng.uniform(0.55, 1.0)
            pos += ln * rng.uniform(0.7, 0.95)
    else:  # one smooth swipe (the head line)
        env = np.hanning(n) ** 0.7
    if swell is not None:
        env *= swell(t)
    e = min(int(0.008 * SR), n // 3)
    env[:e] *= np.linspace(0, 1, e)
    env[-e:] *= np.linspace(1, 0, e)
    y = (rasp_src[i0:i1] + 0.5 * body_src[i0:i1]) * env
    rms = np.sqrt(np.mean(y ** 2)) + 1e-9
    fx[i0:i1] += y / rms * db(level_db)


def level_for(t):
    if t < LOVE - 0.1:
        return -33      # under the music: texture, not hiss
    if t < RES - 0.05:
        return -29      # under the hanging chord: the pen is what we hear
    if t < PSS:
        return -31
    return -33


taps = np.zeros(N)


def tap(t, level_db):
    """the pen landing on the paper: a tiny dull click"""
    i0, n = int(t * SR), int(0.006 * SR)
    if i0 + n >= N:
        return
    y = hp(rng.standard_normal(n), 1200) * np.exp(-np.arange(n) / SR / 0.0012)
    taps[i0:i0 + n] += y / (np.max(np.abs(y)) + 1e-9) * db(level_db + 10)


onsets = []
DEFGAP = 0.07
for e in S["letter"]:
    if e["t1"] <= e["t0"]:
        continue
    words = e["text"].split()
    gap = e.get("gap", DEFGAP)
    wts = [len(w) + 1 for w in words]
    C = sum(wts)
    D = max(0.05, e["t1"] - e["t0"] - gap * (len(words) - 1))
    s = e["t0"]
    for w, wt in zip(words, wts):
        d = D * wt / C
        L = level_for(s)
        onsets.append(s)
        tap(s, L)
        if DEVA.search(w):
            burst(s, s + 0.74 * d, L, "body")
            burst(s + 0.76 * d, s + d, L + 2, "swipe")
        else:
            burst(s, s + d, L, "body")
        s += d + gap

for key, lv in (("underline", -36), ("underline_b", -36), ("underline2", -36), ("overwrite", -37), ("heart", -35)):
    if key not in S:
        continue
    u = S[key]
    burst(max(0.0, u["t0"]), u["t1"], lv, "swipe" if key != "overwrite" else "body")
# the strike: the loudest, sharpest thing in the reel. Hard ballpoint on paper is bright (2-7 kHz) with a rough
# body; every change of direction in the zigzag and the loops is a little crack; each stroke starts with a hard tap
hi_src = bp(rng.standard_normal(N + SR), 2200, 7000)[SR // 2: SR // 2 + N]
strike_fx = np.zeros(N)
for k, st in enumerate(S["strike"]):
    turns = (1, 9, 5.0)[k]
    i0, i1 = int(st["t0"] * SR), int(st["t1"] * SR)
    n = i1 - i0
    t = np.arange(n) / SR
    ph = np.pi * turns * t / t[-1]
    env = (0.5 + 0.5 * np.abs(np.sin(ph))) ** 0.7 * (0.75 + 0.25 * rng.random(n))
    env = lp(env, 140)
    a = int(0.004 * SR)
    env[:a] *= np.linspace(0, 1, a)
    env[-int(0.012 * SR):] *= np.linspace(1, 0, int(0.012 * SR))
    y = (1.0 * hi_src[i0:i1] + 0.8 * rasp_src[i0:i1] + 0.35 * body_src[i0:i1]) * env
    y = y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * db(-19 + 1.0 * (k == 0))
    for j in range(1, int(turns) + 1):              # the cracks at the turns
        c = int(i0 + n * min(0.98, (j - 0.5) / turns if turns > 1 else 0.02))
        m_ = int(0.009 * SR)
        if c + m_ < N:
            y[c - i0:c - i0 + m_] += hp(rng.standard_normal(m_), 1800) * np.exp(-np.arange(m_) / SR / 0.0022) * db(-15)
    strike_fx[i0:i1] += y
    tap(st["t0"], -21)
fx += strike_fx

# home: a ceiling fan, clear under the first seconds, then just the room
tt = np.arange(N) / SR
fan = bp(rng.standard_normal(N), 250, 1800, 2)
fan *= 0.72 + 0.28 * np.sin(2 * np.pi * 4.3 * tt + 0.4 * np.sin(2 * np.pi * 0.21 * tt))
fan += 0.25 * np.sin(2 * np.pi * 100 * tt) + 0.12 * np.sin(2 * np.pi * 200 * tt + 1.0)
fan = fan / (np.sqrt(np.mean(fan ** 2)) + 1e-9)
fan_lvl = np.interp(tt, [0, 4.0, 6.0, DUR], [db(-43), db(-43), db(-53), db(-53)])
cr = fan * fan_lvl

# room tone
spec = np.fft.rfft(rng.standard_normal(N))
spec /= np.sqrt(np.maximum(np.arange(len(spec)), 1))
pink = np.fft.irfft(spec, N)
pink = pink / (np.sqrt(np.mean(pink ** 2)) + 1e-9) * db(-62)

fx_st = np.stack([fx * 0.95, fx])
out = music + fx_st + np.stack([taps, taps]) + np.stack([pink, np.roll(pink, 1234)]) + np.stack([cr, np.roll(cr, 900) * 0.9])
f0 = int((DUR - 0.7) * SR)
out[:, f0:] *= np.linspace(1, 0, N - f0) ** 1.5
gain = db(-3) / (np.max(np.abs(out)) + 1e-9)
out *= gain
wavfile.write(os.path.join(HERE, "out", "final_mix.wav"), SR, (out.T * 32767).astype(np.int16))

# ---------------- checks ----------------
def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)


mus, fxx = music[0] * gain, fx * gain
rep = {"windows": []}
STR1 = S["strike"][-1]["t1"]
for a, b in ((0, 3), (3, 7), (7, LOVE), (LOVE, STOP), (STOP, STR1), (STR1, RES - 0.05), (RES, HOLD), (HOLD, DUR - 0.7)):
    sl = slice(int(a * SR), int(b * SR))
    mu_hp, fx_hp = hp(mus, 300, 4)[sl], hp(fxx, 300, 4)[sl]
    rep["windows"].append({"t": [a, b], "music_dB": round(rms_db(mus[sl]), 1), "pen_dB": round(rms_db(fxx[sl]), 1),
                           "phone_music_dB": round(rms_db(mu_hp), 1), "phone_pen_dB": round(rms_db(fx_hp), 1)})
sl = slice(int((STR1 + 0.05) * SR), int((RES - 0.05) * SR))
rep["silence_music_dB"] = round(rms_db(mus[sl]), 1)
rep["silence_total_dB"] = round(rms_db(out[0][sl]), 1)
rep["silence_s"] = round(RES - STR1, 2)
sp = np.abs(np.fft.rfft(mus)) ** 2
fr = np.fft.rfftfreq(len(mus), 1 / SR)
rep["music_energy_below_160Hz_pct"] = round(float(100 * sp[fr < 160].sum() / sp.sum()), 2)
rep["first_note_peak_t"] = round(float(np.argmax(np.abs(mus[: int(0.6 * SR)])) / SR), 3)
rep["beat_s"] = round(BEAT, 4)
rep["cues"] = {"love": LOVE, "stop": STOP, "res": RES, "hold": HOLD, "ps": PSS, "sources": SRC, "duration": DUR}
json.dump(rep, open(os.path.join(HERE, "out", "mix_report.json"), "w"), indent=1)
print(json.dumps(rep, indent=1))

# ---------------- master: -14 LUFS integrated, true peak under -1.5 dBTP (lookahead limiter, no pumping) ----------------
import pyloudnorm as pyln
from scipy.signal import resample_poly

meter = pyln.Meter(SR)
TP = db(-2.4)                        # leaves room for the AAC encoder's overshoot
LA = int(0.004 * SR)                 # 4 ms lookahead
REL = np.exp(-1 / (0.08 * SR))       # 80 ms release


def limit(y):
    """gain envelope that keeps the 4x-oversampled peak of y under TP"""
    up = np.abs(resample_poly(y, 4, 1, axis=0)).max(axis=1)[: 4 * len(y)].reshape(-1, 4).max(axis=1)
    need = np.minimum(1.0, TP / np.maximum(up, 1e-9))
    need = np.lib.stride_tricks.sliding_window_view(np.pad(need, (0, LA), constant_values=1), LA + 1).min(axis=1)
    env, cur = np.empty_like(need), 1.0
    for k_, v in enumerate(need):
        cur = v if v < cur else v + (cur - v) * REL
        env[k_] = cur
    w = np.hanning(2 * LA + 1)
    return np.minimum(np.convolve(env, w / w.sum(), mode="same"), need)


x = out.T.copy()
for _ in range(4):
    g = db(-14.0 - meter.integrated_loudness(x))
    x = x * g
    x *= limit(x)[:, None]
    if abs(meter.integrated_loudness(x) + 14.0) < 0.05:
        break
master = np.clip(x, -TP, TP)
wavfile.write(os.path.join(HERE, "out", "final_master.wav"), SR, (master * 32767).astype(np.int16))
print("master LUFS", round(meter.integrated_loudness(master), 2), "peak dBFS", round(20 * np.log10(np.abs(master).max()), 2))
