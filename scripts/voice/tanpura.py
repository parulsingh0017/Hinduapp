"""A simple synthesised tanpura drone tuned to Sa (plucks Pa, Sa', Sa', Sa), our own sound with no rights issues."""
import numpy as np, sys, soundfile as sf
sa, dur, out = float(sys.argv[1]), float(sys.argv[2]), sys.argv[3]
sr = 44100
def pluck(f, length=4.5):
    t = np.arange(int(sr * length)) / sr
    y = np.zeros_like(t)
    for h in range(1, 18):  # rich harmonics, slowly beating like a jawari bridge
        amp = (1.0 / h ** 0.9) * np.exp(-t * (0.35 + 0.05 * h))
        y += amp * np.sin(2 * np.pi * f * h * t * (1 + 0.0004 * np.sin(2 * np.pi * 0.7 * t)) + h)
    att = np.minimum(1, t / 0.02)
    return y * att
seq = [sa * 1.5 / 2, sa, sa, sa / 2]  # Pa (low), Sa, Sa, Sa (low)
y = np.zeros(int(sr * (dur + 5)))
step, i, pos = 1.15, 0, 0.0
while pos < dur:
    p = pluck(seq[i % 4]); s = int(pos * sr)
    y[s:s + len(p)] += p[: len(y) - s]
    pos += step; i += 1
y = y[: int(sr * dur)]
fade = int(sr * 2.5); y[-fade:] *= np.linspace(1, 0, fade); y[: int(sr * 1.5)] *= np.linspace(0, 1, int(sr * 1.5))
y = y / np.max(np.abs(y)) * 0.5
sf.write(out, y, sr)
