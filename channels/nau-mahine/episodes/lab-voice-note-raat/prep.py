"""Cut the voice note from the founder's RAW recording (not in git), keep its natural pause after "माँ," and her
natural timing (v3: no breath moved into the middle). Her own inhale from the end of the take is placed BEFORE
"माँ," (a breath before you start speaking), with a small handling rustle and a faint phone-mic room tone under the
whole note so the gaps are not digitally dead (the online recorder gated the take). Tint it like a phone mic,
and write: out/vn.wav (44.1 kHz mono, not for git), script.json "wave" (36 bar heights), "vnWords", "vnDur".
Also writes the silent out/voice.wav and out/timeline.json that build.mjs needs.

    /home/user/tts-venv/bin/python prep.py

Word times: the 25b timeline words, aligned onto the raw take by cross-correlation (offset ~0.90 s, r > 0.9).
"""
import json
import os
import subprocess
import tempfile

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = "/root/.claude/uploads/6d7ab206-6856-5712-8cd6-716969079129/777277cc-Record_online-voice-recorder.com_7.mp3"
sc0 = json.load(open(os.path.join(HERE, "script.json"), encoding="utf-8"))
DUR = sc0["duration"]
VN_AT = next(m["play"] for m in sc0["chat"] if m["type"] == "voice")
SR = 44100
rng = np.random.default_rng(3)

# raw-take word starts (aligned from 25b timeline beats 0-1)
RAW_WORDS = [["माँ,", 1.22], ["आपका", 1.74], ["एक", 2.26], ["हिस्सा", 2.58], ["आज", 3.02], ["भी", 3.44], ["मेरे", 3.58],
             ["अंदर", 3.92], ["है,", 4.24], ["और", 4.50], ["मेरा", 4.80], ["एक", 5.10], ["हिस्सा", 5.36], ["आज", 5.72],
             ["भी", 6.12], ["आपके", 6.30], ["अंदर", 6.64], ["है।", 6.985]]

tmp = os.path.join(tempfile.gettempdir(), "vnraw_44k.wav")
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", RAW, "-ac", "1", "-ar", str(SR), tmp], check=True)
sr, x = wavfile.read(tmp)
x = x.astype(np.float64) / 32768.0


def quietest(a, b, win=0.02):
    w = int(win * SR)
    best, at = 1e9, int(a * SR)
    for i in range(int(a * SR), int(b * SR) - w, int(0.003 * SR)):
        r = np.sqrt(np.mean(x[i:i + w] ** 2))
        if r < best:
            best, at = r, i + w // 2
    return at


start = quietest(1.02, 1.14)
end = quietest(7.18, 7.32)
b0, b1 = int(7.38 * SR), int(7.90 * SR)   # her inhale before the next sentence of the take
breath = x[b0:b1].copy() * 10 ** (12 / 20)
bf = int(0.06 * SR)
breath[:bf] *= np.linspace(0, 1, bf)
breath[-bf:] *= np.linspace(1, 0, bf)
# a 0.12 s handling rustle (the thumb on the mic button), then her breath, then "माँ,"
rn = int(0.12 * SR)
rustle = sosfilt(butter(2, [300, 2500], "band", fs=SR, output="sos"), rng.standard_normal(rn))
rustle *= np.hanning(rn) * 10 ** (-46 / 20) / (np.sqrt(np.mean(rustle ** 2)) + 1e-12)
cf = int(0.01 * SR)
A = x[start:end].copy(); A[:cf] *= np.linspace(0, 1, cf)
lead = np.concatenate([rustle, np.zeros(int(0.10 * SR)), breath, np.zeros(int(0.06 * SR))])
y = np.concatenate([lead, A])
# phone-mic room tone under the whole note (about -58 dBFS before levelling)
room = sosfilt(butter(2, [200, 5000], "band", fs=SR, output="sos"), rng.standard_normal(len(y)))
room *= 10 ** (-58 / 20) / (np.sqrt(np.mean(room ** 2)) + 1e-12)
y = y + room
fi, fo = int(0.015 * SR), int(0.06 * SR)
y[:fi] *= np.linspace(0, 1, fi)
y[-fo:] *= np.linspace(1, 0, fo)

# phone tint
y = sosfilt(butter(2, 180, "high", fs=SR, output="sos"), y)
y = sosfilt(butter(4, 7000, "low", fs=SR, output="sos"), y)
band = sosfilt(butter(2, [1900, 3200], "band", fs=SR, output="sos"), y)
y = y + (10 ** (2 / 20) - 1) * band
n = int(0.25 * SR)
ti = np.arange(n) / SR
ir = rng.standard_normal(n) * np.exp(-ti / 0.06)
ir /= np.sqrt(np.sum(ir ** 2))
wet = fftconvolve(y, ir)[:len(y)]
wet *= np.sqrt(np.mean(y ** 2)) / (np.sqrt(np.mean(wet ** 2)) + 1e-12)
y = 0.92 * y + 0.08 * wet
y /= np.max(np.abs(y)) + 1e-12
y *= 10 ** (-6 / 20)
os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
wavfile.write(os.path.join(HERE, "out", "vn.wav"), SR, (y * 32767).astype(np.int16))
vn_dur = len(y) / SR

sl = np.array_split(y, 36)
rms = np.array([np.sqrt(np.mean(s ** 2)) for s in sl])
rms = rms / rms.max()
wave = [round(float(0.15 + 0.85 * v), 3) for v in rms]

s0, lead_d = start / SR, len(lead) / SR
words = [[w, round(VN_AT + lead_d + max(t, s0) - s0, 2)] for w, t in RAW_WORDS]

spath = os.path.join(HERE, "script.json")
sc = json.load(open(spath, encoding="utf-8"))
sc["wave"], sc["vnWords"], sc["vnDur"] = wave, words, round(vn_dur, 3)
json.dump(sc, open(spath, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

wavfile.write(os.path.join(HERE, "out", "voice.wav"), 24000, np.zeros(int(24000 * DUR), dtype=np.int16))
json.dump({"duration": DUR, "beats": [{"i": 0, "start": 0, "end": DUR, "words": []}]},
          open(os.path.join(HERE, "out", "timeline.json"), "w"))
print(f"raw {s0:.3f}-{end / SR:.3f}, lead {lead_d:.2f} s, vn {vn_dur:.2f} s "
      f"-> plays {VN_AT:.2f}-{VN_AT + vn_dur:.2f}")
print(words)
