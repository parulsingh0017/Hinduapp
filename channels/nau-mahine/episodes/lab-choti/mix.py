"""Music, foley and the one voice line for the choti reel (34 s).

    /home/user/tts-venv/bin/python mix.py            → out/final_mix.wav      (with the founder's line)
    /home/user/tts-venv/bin/python mix.py --novoice  → out/final_mix_novoice.wav

Music: a Karplus-Strong tanpura in C# (Pa Sa Sa low-Sa, every 4.4 s) under the whole reel, and a felt piano in
C# Bhupali (C# D# F G# A#). The piano lullaby plays through 1998 and 2008, lifts an octave for 2019, stops
for the role reversal (tanpura alone), one C# on "हिल मत, माँ", then returns under the science line and the
voice, and resolves on a C#add9 for the end card.
Foley gives each year its sound: birds and glass bangles (1998), a distant pressure-cooker whistle (2008),
a wedding-house murmur and bangles (2019), a ceiling fan and one bangle (today).
"""
import os
import sys

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve

HERE = os.path.dirname(os.path.abspath(__file__))
NOVOICE = "--novoice" in sys.argv
SR = 44100
DUR = 34.0
N = int(SR * DUR)
rng = np.random.default_rng(11)

# scene boundaries (image dissolves are 0.8 s starting at each boundary)
S = [0.0, 6.8, 12.0, 17.4, 24.4, 31.2, 34.0]


def db(x):
    return 10 ** (x / 20)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, "low", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x)


NOTE = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}


def m(name):
    return 12 * (int(name[-1]) + 1) + NOTE[name[:-1]]


def mf(mi):
    return 440.0 * 2 ** ((mi - 69) / 12)


def place(bus, y, t0, gain=1.0):
    i0 = int(round(t0 * SR))
    if i0 < 0:
        y, i0 = y[..., -i0:], 0
    if i0 >= bus.shape[-1]:
        return
    seg = y[..., : bus.shape[-1] - i0]
    bus[..., i0:i0 + seg.shape[-1]] += seg * gain


def rms(x):
    return np.sqrt(np.mean(x ** 2)) + 1e-12


def bed_env(t0, t1, fade=0.8):
    """0..1 envelope that cross-fades a foley bed with the image dissolves."""
    t = np.arange(N) / SR
    up = np.clip((t - t0) / fade, 0, 1) if t0 > 0 else np.ones(N)
    down = np.clip((t1 + fade - t) / fade, 0, 1) if t1 < DUR else np.ones(N)
    e = np.minimum(up, down)
    e[t < t0] = 0
    return e


# ================= tanpura =================
def ks(f, dur, bright=3000):
    """Karplus-Strong pluck: two-tap average × 0.9975, low-passed noise burst, slight jawari buzz."""
    P = int(SR / f)
    f0 = SR / (P + 0.5)
    n = int(dur * SR * f0 / f) + P + 2
    y = np.zeros(n)
    y[:P] = lp(rng.standard_normal(P), bright)
    y[:P] -= y[:P].mean()
    d = 0.9975
    k = 1
    while k * P < n:
        a, b = k * P, min(n, (k + 1) * P)
        prev = y[a - P:b - P]
        prev2 = np.concatenate([[y[a - P - 1]], y[a - P:b - P - 1]])
        y[a:b] = d * 0.5 * (prev + prev2)
        k += 1
    # retune: integer delay → exact pitch
    pos = np.arange(int(dur * SR)) * f / f0
    y = np.interp(pos, np.arange(n), y)
    y /= np.abs(y).max() + 1e-9
    y = np.tanh(1.4 * y) / np.tanh(1.4)
    att = int(0.004 * SR)
    y[:att] *= np.linspace(0, 1, att)
    y[-int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))
    return y


tan = np.zeros((2, N))
PATTERN = [("G#2", 0.0), ("C#3", 1.1), ("C#3", 2.2), ("C#2", 3.3)]
for cents, pan in ((0, -0.3), (2, 0.3)):
    gl, gr = np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)
    cyc = 0.0
    while cyc < DUR:
        for nm, off in PATTERN:
            t0 = cyc + off + rng.uniform(-0.01, 0.01) + (0.012 if cents else 0)
            if t0 >= DUR:
                continue
            y = ks(mf(m(nm)) * 2 ** (cents / 1200), 6.0) * (1.15 if nm == "C#2" else 1.0)
            place(tan[0:1], y[None], t0, gl)
            place(tan[1:2], y[None], t0, gr)
        cyc += 4.4

# ================= felt piano + pad =================
piano = np.zeros(N)
pad = np.zeros(N)


def note(midi, t0, vel, dur=4.0, bus=None):
    bus = piano if bus is None else bus
    f = mf(midi)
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
    y[:th] += lp(rng.standard_normal(th), 900) * 0.08 * vel * np.linspace(1, 0, th)
    y = lp(y, 3200)
    y[-int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))
    place(bus, y, t0)


def saw(f, t):
    return 2 * ((f * t) % 1.0) - 1


def pad_chord(names, t0, t1, att=1.5, rel=1.0, gain=1.0):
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


MOTIF = ["G#4", "F4", "D#4", "C#4", "D#4", "F4", "G#4", None, "A#4", "G#4", "F4", "D#4", "F4", None, None, None]
SLOT = 0.75


def up(nm, k=1):
    return nm[:-1] + str(int(nm[-1]) + k)


# 1998 + 2008: one slow pass of the lullaby (0.4-12.0), soft left hand
for i, nm in enumerate(MOTIF):
    if nm:
        note(m(nm), 0.4 + i * SLOT, 0.22, 3.2 if i < 12 else 5.0)
for t0, lh in ((0.4, ["C#3", "G#3"]), (3.4, ["A#2", "F3"]), (6.4, ["F#2", "C#3"]), (9.4, ["C#3", "G#3"])):
    for nm in lh:
        note(m(nm), t0, 0.15, 4.0)

# 2019: the motif an octave up, a pad under it, then it hangs unresolved on G#5 as the wedding scene fades
for i, nm in enumerate(MOTIF[:7]):
    note(m(up(nm)), 12.2 + i * SLOT, 0.26 if i else 0.3, 3.0)
note(m("C#3"), 12.2, 0.16, 4.0)
note(m("A#2"), 14.9, 0.16, 4.0)
pad_chord(["C#3", "F3", "G#3"], 12.0, 14.9, att=1.2, rel=0.6)
pad_chord(["A#2", "C#3", "F3"], 14.9, 17.4, att=0.8, rel=1.0)

# 17.4: piano and pad stop with a 1 s release → tanpura alone for the role reversal
i, r = int(17.4 * SR), int(1.0 * SR)
for bus in (piano, pad):
    bus[i:i + r] *= np.linspace(1, 0, r) ** 2
    bus[i + r:] = 0

# 20.4: "हिल मत, माँ।" one note
note(m("C#5"), 20.4, 0.35, 6.0)
note(m("C#3"), 20.4, 0.30, 6.0)

# 24.4: the science line; pad C# → F# → C#, the lullaby returns, sparse under the voice
pad_chord(["C#3", "F3", "G#3"], 24.4, 27.5, att=1.8, rel=0.8)
pad_chord(["C#3", "F#3", "A#3"], 27.5, 29.5, att=0.8, rel=0.8)
pad_chord(["C#3", "F3", "G#3"], 29.5, 31.2, att=0.8, rel=0.8)
for i, nm in enumerate(MOTIF):
    tt = 24.6 + i * SLOT
    if nm and tt < 31.0 and (NOVOICE or not (26.4 < tt < 30.4)):
        note(m(nm), tt, 0.24, 3.2)
note(m("C#3"), 24.6, 0.16, 4.0)
note(m("F#2"), 27.5, 0.14, 3.0)

# 31.2: end card, C#add9 swell and two last notes
pad_chord(["C#3", "G#3", "D#4", "F4"], 31.2, 33.0, att=0.9, rel=1.0)
for nm in ("C#3", "G#3", "D#4", "F4"):
    note(m(nm), 31.2, 0.2, 3.0)
note(m("G#4"), 31.95, 0.2, 2.5)
note(m("C#5"), 32.6, 0.18, 2.0)

# music bus with reverb
pad = pad / (np.abs(pad).max() + 1e-9)
pk = np.abs(piano).max() + 1e-9
piano = piano / pk * db(-12)                     # piano peaks at -12 dBFS before the master
pad_rms_target = db(-28)
pad_live = pad[np.abs(pad) > 1e-4]
pad = pad / (rms(pad_live) if len(pad_live) else 1) * pad_rms_target
music_dry = piano + pad
irn = int(2.8 * SR)
ti = np.arange(irn) / SR
ir = np.stack([lp(rng.standard_normal(irn), 5000) * np.exp(-ti / 0.75) for _ in range(2)])
ir /= np.sqrt(np.sum(ir ** 2, axis=1, keepdims=True))
wet = np.stack([fftconvolve(music_dry, ir[c])[:N] for c in range(2)])
wet *= rms(music_dry) / rms(wet)
music = 0.62 * np.stack([music_dry, music_dry]) + 0.38 * wet

# tanpura: 35 % wet, -30 dBFS rms
tw = np.stack([fftconvolve(tan[c], ir[c])[:N] for c in range(2)])
tw *= rms(tan) / rms(tw)
tan = 0.65 * tan + 0.35 * tw
tan = tan / rms(tan) * db(-30)
# a fade-in so the reel does not open on a hard pluck, and a fade at the end
t = np.arange(N) / SR
tan *= np.clip(t / 0.5, 0, 1) * np.clip((DUR - t) / 1.0, 0, 1)

# duck the music (and the tanpura a little) under the voice
duck = np.ones(N)
if not NOVOICE:
    a0, a1, b0, b1 = 26.6, 26.85, 30.95, 31.2
    g = db(-8)
    duck = np.interp(t, [0, a0, a1, b0, b1, DUR], [1, 1, g, g, 1, 1])
music = music * duck
tan = tan * np.interp(duck, [db(-8), 1], [db(-4), 1])
music *= np.clip((DUR - t) / 1.0, 0, 1)

# ================= foley =================
fx = np.zeros((2, N))


def pan2(y, p):
    return np.stack([y * np.sqrt((1 - p) / 2), y * np.sqrt((1 + p) / 2)])


# birds 0-6.8: 14 chirps of 2-4 quick sine sweeps
birds = np.zeros((2, N))
for _ in range(14):
    t0 = rng.uniform(0.3, 6.9)
    p = rng.uniform(-0.7, 0.7)
    for j in range(rng.integers(2, 5)):
        dur = rng.uniform(0.06, 0.09)
        n = int(dur * SR)
        f = np.linspace(rng.uniform(3200, 3900), rng.uniform(4100, 4800), n)
        if rng.random() < 0.4:
            f = f[::-1]
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * np.arange(n) / n) ** 2
        place(birds, pan2(y, p), t0 + j * rng.uniform(0.09, 0.13))
birds = birds / np.abs(birds).max() * db(-38)
fx += birds * bed_env(0, S[1])


def bangle(t0, level=-30, p=0.15):
    n = int(0.6 * SR)
    tt = np.arange(n) / SR
    y = np.zeros(n)
    for k, f in enumerate(rng.permutation([2900, 4100, 5300, 6600])[: rng.integers(3, 5)]):
        f *= rng.uniform(0.97, 1.03)
        st = int(k * 0.015 * SR)
        y[st:] += np.sin(2 * np.pi * f * tt[: n - st]) * np.exp(-tt[: n - st] / 0.12) * rng.uniform(0.6, 1.0)
    y += hp(rng.standard_normal(n), 3000) * np.exp(-tt / 0.004) * 0.3   # the glass tick
    y = y / np.abs(y).max() * db(level)
    place(fx, pan2(y, p), t0)


for tb in (1.0, 3.2, 5.0, 13.2, 15.8):
    bangle(tb)
bangle(18.1, -31, -0.1)

# pressure-cooker whistle at 8.0, distant
n = int(1.6 * SR)
tt = np.arange(n) / SR
noise = rng.standard_normal(n)
wh = np.zeros(n)
hop = int(0.02 * SR)
for i0 in range(0, n - hop, hop):          # a band-pass whose centre rises 1.6 → 2.1 kHz over 1.2 s
    fc = 1600 + 500 * min(1, i0 / SR / 1.2)
    seg = bp(noise[max(0, i0 - hop): i0 + hop], fc * 0.94, fc * 1.06)[-hop:]
    wh[i0:i0 + hop] = seg
wh = lp(wh, 4000)
env = np.clip(tt / 0.25, 0, 1) * np.clip((1.6 - tt) / 0.35, 0, 1) * (0.8 + 0.2 * np.sin(2 * np.pi * 7 * tt))
wh = wh * env
wh = wh / np.abs(wh).max() * db(-34)
place(fx, pan2(wh, -0.45), 8.0)


def brown(n):
    b = np.cumsum(rng.standard_normal(n))
    b = hp(b, 20)
    return b / rms(b)


# wedding-house murmur 2019
mur = bp(brown(N), 200, 900)
sw = lp(rng.standard_normal(N), 0.6)
sw = 0.6 + 0.4 * (sw - sw.min()) / (sw.max() - sw.min() + 1e-9)
mur = mur / rms(mur) * sw * db(-42)
mur2 = bp(brown(N), 200, 900)
mur2 = mur2 / rms(mur2) * sw[::-1] * db(-42)
fx += np.stack([mur, mur2]) * bed_env(S[2], S[3])

# ceiling fan, today
fan = lp(brown(N), 400)
fan = fan / rms(fan) * (1 + 0.25 * np.sin(2 * np.pi * 2.7 * t)) * db(-46)
fx += np.stack([fan, np.roll(fan, 777)]) * bed_env(S[3], S[5])

# soft room tone throughout so nothing is digital silence
room = lp(brown(N), 1200)
room = room / rms(room) * db(-58)
fx += np.stack([room, np.roll(room, 2345)])

# ================= voice =================
voice = np.zeros((2, N))
if not NOVOICE:
    vsr, v = wavfile.read(os.path.join(HERE, "out", "vline.wav"))
    v = v.astype(np.float64) / 32768.0
    assert vsr == SR
    v = v / np.abs(v).max() * db(-7)
    place(voice, np.stack([v, v]), 26.7)

# ================= master =================
out = tan + music + fx + voice
out *= np.clip((DUR - t) / 1.0, 0, 1)
out /= np.abs(out).max() + 1e-9
out *= db(-1)
name = "final_mix_novoice.wav" if NOVOICE else "final_mix.wav"
wavfile.write(os.path.join(HERE, "out", name), SR, (out.T * 32767).astype(np.int16))
lv = [round(20 * np.log10(rms(out[:, int(a * SR):int((a + 1) * SR)])), 1) for a in range(int(DUR))]
print("wrote", name, "rms per second:", lv)
