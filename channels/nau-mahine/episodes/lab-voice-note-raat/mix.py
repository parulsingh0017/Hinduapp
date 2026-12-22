"""Sound for voice-note-raat: the founder's voice note (out/vn.wav, phone-tinted by prep.py), keyboard taps,
send and receive pops (synthesised, not any app's tones), an Indian ceiling fan at night, pink room tone,
and a felt-piano + pad score in G major that stops resolving while माँ types and resolves on her reply.
All timings are read from script.json.

    /home/user/tts-venv/bin/python mix.py        → out/final_mix.wav (44.1 kHz, stereo, length from out/timeline.json)
"""
import json
import os

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 44100
DUR = json.load(open(os.path.join(HERE, "out", "timeline.json")))["duration"]
N = int(SR * DUR)
rng = np.random.default_rng(11)
S = json.load(open(os.path.join(HERE, "script.json"), encoding="utf-8"))


def db(x):
    return 10 ** (x / 20)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, "low", fs=SR, output="sos"), x)


def bp(x, lo, hi, order=4):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x)


def mf(m):
    return 440.0 * 2 ** ((m - 69) / 12)


NOTE = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}


def m(name):
    return 12 * (int(name[-1]) + 1) + NOTE[name[:-1]]


def add(bus, y, t0):
    i0 = int(t0 * SR)
    if i0 >= N:
        return
    seg = y[: N - i0]
    bus[i0:i0 + len(seg)] += seg


# ---------------- felt piano + saw pad ----------------
piano = np.zeros(N)
pad = np.zeros(N)


def note(bus, name, t0, vel, dur=4.0):
    f = mf(m(name))
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for k in range(1, 8):
        fk = f * k * np.sqrt(1 + 0.0004 * k * k)
        if fk > SR / 2 - 1000:
            break
        y += vel * k ** -1.6 * np.sin(2 * np.pi * fk * t + rng.uniform(0, 6.28)) * np.exp(-t * (0.9 + 0.55 * k))
    y *= np.minimum(1, t / 0.008)
    th = int(0.015 * SR)
    y[:th] += lp(rng.standard_normal(th), 900) * 0.08 * vel * np.linspace(1, 0, th)   # hammer
    y = lp(y, 3200)
    y[-int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))
    add(bus, y, t0)


def saw(f, t):
    return 2 * ((f * t) % 1.0) - 1


def pad_chord(names, t0, t1, gain=1.0, att=1.5, rel=1.5):
    i0, i1 = int(t0 * SR), min(N, int((t1 + rel) * SR))
    t = np.arange(i1 - i0) / SR
    y = np.zeros(len(t))
    for nm in names:
        f = mf(m(nm))
        for c in (-5, 0, 5):
            y += saw(f * 2 ** (c / 1200), t + rng.uniform(0, 1))
    y = lp(lp(y, 850), 850)
    env = np.minimum(1, t / att) * np.clip((t1 + rel - t0 - t) / rel, 0, 1)
    pad[i0:i1] += y * env * gain / len(names)


BEAT = 0.833
VN_AT = next(m_["play"] for m_ in S["chat"] if m_["type"] == "voice")
VN_END = VN_AT + S["vnDur"]
TYP = S["typing"]
K = {m_["key"]: m_["t"] for m_ in S["chat"] if m_.get("key") and not m_.get("pre")}
T_PAGLI, T_SCI, T_PATA, T_KARWAT, T_SO, T_LAST, T_SACH, T_PATATHA = (K[k] for k in ("pagli", "sci", "pata", "karwat", "so", "last", "sach", "patatha"))
UP, FL, DOWN = S["scroll"]["up"], S["scroll"]["flash"], S["scroll"]["down"]
T_END = S["end"]

# 0.0: a soft G chord and a lullaby phrase (she has just put her baby to sleep); ducked to -44 under the voice note
for nm in ("G2", "D3", "B3"):
    note(piano, nm, 0.0, 0.16, 6.0)
for k, nm in enumerate(("B4", "A4", "G4", "D4", "G4")):
    note(piano, nm, 0.15 + k * 0.55, 0.12 if k < 4 else 0.10, 3.0)
pad_chord(["G2", "D3", "B3"], 0.0, VN_END, gain=0.5, att=0.6, rel=0.8)

# after the voice note: no rhythm, only the pad, Em while she types, Cmaj7 under the science; never resolves
pad_chord(["E3", "G3", "B3", "E4", "B4"], VN_END - 0.2, T_SCI, gain=0.46, att=1.2, rel=0.9)
note(piano, "B4", T_PAGLI, 0.10, 3.0)                   # a warm single note on "पगली"
pad_chord(["C3", "E3", "G3", "B3", "E4", "B4"], T_SCI, T_PATA - 0.15, gain=0.5, att=1.0, rel=0.3)

# the resolution on "ये तो मुझे डॉक्टरों से पहले पता था": G major, RH D5 B4 G4, then it just rings (2.5 s hold)
for nm in ("G2", "D3", "B3", "G4"):
    note(piano, nm, T_PATA, 0.3, 5.0)
for k, nm in enumerate(("D5", "B4", "G4")):
    note(piano, nm, T_PATA + (k + 1) * BEAT, 0.2, 3.5)
pad_chord(["G2", "D3", "B3"], T_PATA, T_KARWAT - 0.3, gain=0.4, att=0.5, rel=1.0)
# the tear: "नौ महीने तेरी हर करवट गिनी है मैंने", Em(add9), a slow falling line
for nm in ("E2", "B2", "G3", "F#4"):
    note(piano, nm, T_KARWAT, 0.24, 5.0)
for k, nm in enumerate(("B4", "A4", "G4")):
    note(piano, nm, T_KARWAT + 0.9 + k * 0.75, 0.15, 3.5)
pad_chord(["E3", "G3", "B3", "F#4"], T_KARWAT, T_SO, gain=0.45, att=0.8, rel=0.8)
# "अब सो जा": C, warm; "और खाना खाया था?": the smile, two light plucks
for nm in ("C3", "G3", "E4"):
    note(piano, nm, T_SO, 0.16, 4.0)
pad_chord(["C3", "G3", "E4"], T_SO, T_LAST + 0.6, gain=0.4, att=0.5, rel=1.0)
note(piano, "G5", T_LAST, 0.25, 2.2)
note(piano, "D5", T_LAST + 0.2, 0.25, 2.2)
# the callback: the lullaby phrase again as the 9:12 bubble lights up
for k, nm in enumerate(("B4", "A4", "G4")):
    note(piano, nm, FL[0] + 0.05 + k * 0.4, 0.14, 3.0)
# she starts typing "हाँ माँ", deletes it: a held D (dominant), suspense
pad_chord(["D3", "A3", "F#4"], DOWN[1], T_PATATHA, gain=0.38, att=0.8, rel=0.4)
# "पता था।": the laugh, G resolves with a pluck
for nm in ("G2", "D3", "B3"):
    note(piano, nm, T_PATATHA, 0.2, 4.0)
note(piano, "B5", T_PATATHA, 0.2, 2.0)
note(piano, "G5", T_PATATHA + 0.18, 0.2, 2.0)
# end card: Gadd9 swell
for nm in ("G2", "D3", "A3", "B3"):
    note(piano, nm, T_END, 0.24, 5.0)
note(piano, "D5", T_END + 1.0, 0.16, 3.5)
note(piano, "B4", T_END + 1.83, 0.13, 3.5)
pad_chord(["G2", "D3", "A3", "B3"], T_END, DUR - 1.0, gain=0.6, att=0.8, rel=0.8)

# music bus: pad under the piano, a 2.4 s noise-IR reverb at 30 % wet
pk = np.max(np.abs(piano)) + 1e-9
pad *= db(-10) * pk / (np.max(np.abs(pad)) + 1e-9)
dry = piano + pad
irn = int(2.4 * SR)
ti = np.arange(irn) / SR
ir = np.stack([lp(rng.standard_normal(irn), 5000) * np.exp(-ti / 0.6) for _ in range(2)])
ir /= np.sqrt(np.sum(ir ** 2, axis=1, keepdims=True))
wet = np.stack([fftconvolve(dry, ir[c])[:N] for c in range(2)])
wet *= np.max(np.abs(dry)) / (np.max(np.abs(wet)) + 1e-9)
music = 0.7 * np.stack([dry, dry]) + 0.3 * wet

# level: the resolution (T_PATA..+2) at about -30 dBFS RMS (before the final peak normalise), under the voice
seg = music[:, int(T_PATA * SR): int((T_PATA + 2) * SR)]
music *= db(-30) / (np.sqrt(np.mean(seg ** 2)) + 1e-9)
tt = np.arange(N) / SR


def env_dip(t0, t1, depth_db, r=0.3):
    up = np.clip((tt - t0) / r, 0, 1) * np.clip((t1 - tt) / r, 0, 1)
    up = 0.5 - 0.5 * np.cos(np.pi * up)
    return db(depth_db * up)


music *= env_dip(VN_AT - 0.3, VN_END + 0.1, -14.0)
# lift the unresolved middle so a phone speaker never feels empty
music *= env_dip(VN_END + 0.1, T_PATA - 0.05, +8.0, r=0.5)
# the felt pause: माँ stops typing (between the first two typing spells), the music almost goes
music *= env_dip(TYP[0][1] - 0.05, TYP[1][0] + 0.05, -16.0, r=0.2)
# the daughter deciding what to answer: lift the held D a little
music *= env_dip(DOWN[1], T_PATATHA, +4.0, r=0.4)
music[:, int((DUR - 1.0) * SR):] *= np.linspace(1, 0, N - int((DUR - 1.0) * SR))

# ---------------- foley ----------------
fx = np.zeros(N)


def tap(t0, level):
    n = int(0.005 * SR)
    y = bp(rng.standard_normal(n + 400), 2000, 4500)[200:200 + n] * np.hanning(n)
    y = y / (np.max(np.abs(y)) + 1e-9) * db(level + rng.uniform(-3, 3))
    add(fx, y, t0)


def glide(f0, f1, dur, level, attack=None):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = np.linspace(f0, f1, n)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR)
    if attack is None:
        y *= 0.5 - 0.5 * np.cos(2 * np.pi * t / dur)            # raised cosine
    else:
        y *= np.minimum(1, t / attack) * np.exp(-np.maximum(0, t - attack) / (dur / 3))
        y[-int(0.004 * SR):] *= np.linspace(1, 0, int(0.004 * SR))
    return y / (np.max(np.abs(y)) + 1e-9) * db(level)


# keyboard taps: exactly one per grapheme, at the moment index.html draws it; a firmer tap on send
import unicodedata


def graphemes(txt):
    # Devanagari grapheme clusters: a base character followed by its marks (matras, nukta, virama + next)
    out = []
    for ch in txt:
        cat = unicodedata.category(ch)
        if out and (cat in ("Mn", "Mc") or (out[-1].endswith("\u094d"))):
            out[-1] += ch
        else:
            out.append(ch)
    return out


for inp in S["input"]:
    G = len(graphemes(inp["text"])) - inp["pre"]
    for k in range(1, G + 1):
        tap(inp["t0"] + (k - 0.5) / G * (inp["t1"] - inp["t0"]), -36)
    if inp.get("erase"):      # backspace held: a quick run of softer taps
        e0, e1 = inp["erase"]
        for k in range(G):
            tap(e0 + (k + 0.5) / G * (e1 - e0), -39)
    else:
        tap(inp["send"] - 0.03, -33)
if S.get("record"):          # press and release of the mic button
    tap(S["record"][0] - 0.02, -31)
    tap(S["record"][1] - 0.02, -33)

for msg in S["chat"]:
    if msg.get("pre"):
        continue
    if msg["type"] == "voice":
        continue
    if msg["from"] == "me":
        add(fx, glide(650, 1050, 0.07, -28), msg["t"])
    else:
        add(fx, glide(900, 650, 0.06, -24, attack=0.005), msg["t"])

# ceiling fan: brown noise low-passed at 400 Hz, a slow 2.7 Hz swish, a faint 95 Hz hum; pink room tone
brown = np.cumsum(rng.standard_normal(N))
brown = brown - lp(brown, 8)           # remove the drift
brown = lp(brown, 400, order=4)
brown *= 1 + 0.25 * np.sin(2 * np.pi * 2.7 * tt)
hum = 0.25 * np.sin(2 * np.pi * 95 * tt) + 0.08 * np.sin(2 * np.pi * 190 * tt)
fan = brown / (np.sqrt(np.mean(brown ** 2)) + 1e-9) + hum
fan = fan / (np.sqrt(np.mean(fan ** 2)) + 1e-9) * db(-46)
white = rng.standard_normal(N)
spec = np.fft.rfft(white)
spec /= np.sqrt(np.maximum(np.arange(len(spec)), 1))
pink = np.fft.irfft(spec, N)
pink = pink / (np.sqrt(np.mean(pink ** 2)) + 1e-9) * db(-60)
amb = np.stack([fan + pink, np.roll(fan, 2205) + np.roll(pink, 1234)])
amb[:, int((DUR - 1.0) * SR):] *= np.linspace(1, 0.3, N - int((DUR - 1.0) * SR))

# ---------------- voice note ----------------
vsr, vn = wavfile.read(os.path.join(HERE, "out", "vn.wav"))
assert vsr == SR
vn = vn.astype(np.float64) / 32768.0
vn = vn / (np.max(np.abs(vn)) + 1e-9) * db(-6)
voice = np.zeros(N)
add(voice, vn, VN_AT)
tap(VN_AT - 0.04, -32)   # the soft press of the play button

out = music + amb + np.stack([fx * 0.97, fx]) + np.stack([voice, voice])
out /= np.max(np.abs(out)) + 1e-9
out *= db(-1)
wavfile.write(os.path.join(HERE, "out", "final_mix.wav"), SR, (out.T * 32767).astype(np.int16))

# report: RMS per 0.1 s and the music bus around the pause
rms = [20 * np.log10(np.sqrt(np.mean(out[:, int(x * SR):int((x + 0.1) * SR)] ** 2)) + 1e-9) for x in np.arange(0, DUR, 0.1)]
json.dump({"rms_db_per_100ms": [round(float(r), 1) for r in rms]}, open(os.path.join(HERE, "out", "rms.json"), "w"))
print("wrote out/final_mix.wav")
for name, (x0, x1) in {"opening": (0, VN_AT), "voice": (VN_AT, VN_END), "pad after vn": (VN_END + 0.3, TYP[0][1]), "pause": (TYP[0][1], TYP[1][0]),
                       "science/typing": (T_SCI, T_PATA), "resolve+hold": (T_PATA, T_KARWAT - 1.7), "tear": (T_KARWAT, T_SO),
                       "callback": (UP[0], DOWN[1]), "deciding": (DOWN[1], T_PATATHA), "end": (T_END, DUR - 1)}.items():
    s_ = out[:, int(x0 * SR):int(x1 * SR)]
    print(f"{name:16s} {x0:5.2f}-{x1:5.2f} rms {20 * np.log10(np.sqrt(np.mean(s_ ** 2)) + 1e-9):6.1f} dBFS  peak {20 * np.log10(np.max(np.abs(s_)) + 1e-9):6.1f}")
