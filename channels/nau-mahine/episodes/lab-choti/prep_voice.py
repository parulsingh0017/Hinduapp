"""Cut the founder's one closing line out of her original recording (the raw upload, not 25b's voice.wav,
whose cut loses the last "उनके अंदर"):
"आज भी उनका एक हिस्सा आपके अंदर, और आपका एक हिस्सा उनके अंदर।"

    /home/user/tts-venv/bin/python prep_voice.py   → out/vline.wav (44.1 kHz mono, not in git)

Cuts at the quietest 10 ms window in the gap before "आज" (16.70-16.80 s of the raw file; Whisper: "कि"
16.46-16.66, "आज" 16.66-17.02) and after the last "अंदर" (20.75-21.10 s; Whisper: 20.40-20.72),
20 ms fade-in, 120 ms fade-out, high-pass at 90 Hz, 12 % of a warm 1.2 s reverb.
"""
import os
import subprocess
import tempfile

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = "/root/.claude/uploads/6d7ab206-6856-5712-8cd6-716969079129/777277cc-Record_online-voice-recorder.com_7.mp3"
with tempfile.TemporaryDirectory() as td:
    SRC = os.path.join(td, "raw.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", RAW, "-ac", "1", "-ar", "44100", SRC], check=True)
    sr, x = wavfile.read(SRC)
x = x.astype(np.float64)
if x.ndim > 1:
    x = x.mean(axis=1)
if np.abs(x).max() > 2:
    x /= 32768.0


def quietest(a, b, win=0.010):
    n = int(win * sr)
    best, at = 1e9, a
    for i in range(int(a * sr), int(b * sr) - n, n // 4):
        r = np.sqrt(np.mean(x[i:i + n] ** 2))
        if r < best:
            best, at = r, i + n // 2
    return at, 20 * np.log10(best + 1e-12)


i0, d0 = quietest(16.70, 16.80)
i1, d1 = quietest(20.75, 21.10)
print(f"cut {i0 / sr:.3f}s ({d0:.1f} dB) → {i1 / sr:.3f}s ({d1:.1f} dB)")
y = x[i0:i1].copy()
fi, fo = int(0.020 * sr), int(0.120 * sr)
y[:fi] *= np.linspace(0, 1, fi)
y[-fo:] *= np.linspace(1, 0, fo)

SR = 44100
if sr != SR:
    y = resample_poly(y, SR, sr)
y = sosfilt(butter(2, 90, "high", fs=SR, output="sos"), y)

# warm reverb: exponentially decaying noise, low-passed, 1.2 s
rng = np.random.default_rng(3)
L = int(1.2 * SR)
t = np.arange(L) / SR
ir = rng.standard_normal(L) * np.exp(-t * 5.0)
ir = sosfilt(butter(2, 3200, "low", fs=SR, output="sos"), ir)
ir[: int(0.012 * SR)] = 0  # a little pre-delay
ir /= np.sqrt(np.sum(ir ** 2))
wet = fftconvolve(y, ir)[: len(y) + L]
wet = np.pad(wet, (0, len(y) + L - len(wet)))
dry = np.concatenate([y, np.zeros(L)])
wet *= np.sqrt(np.sum(dry ** 2) / max(1e-12, np.sum(wet ** 2)))
out = 0.88 * dry + 0.12 * wet
# trim the reverb tail to 0.6 s after the last word, with a fade
keep = len(y) + int(0.6 * SR)
out = out[:keep]
out[-int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))
out /= np.abs(out).max()
out *= 10 ** (-3 / 20)

head = out[: int(0.080 * SR)]
print(f"length {len(out) / SR:.2f}s; first 80 ms peak {20 * np.log10(np.abs(head).max() + 1e-12):.1f} dBFS, "
      f"rms {20 * np.log10(np.sqrt(np.mean(head ** 2)) + 1e-12):.1f} dBFS")
os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
wavfile.write(os.path.join(HERE, "out", "vline.wav"), SR, (out * 32767).astype(np.int16))
