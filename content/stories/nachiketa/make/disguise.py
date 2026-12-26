"""Makes a recorded woman's voice sound like a different, softer woman, keeping the words, the timing and the acting:
   python make/disguise.py <takes> <out> [formant] [pitch] [breath]
Always go up, not down: a longer throat and a lower pitch hide the speaker but make her sound like a man. Formants a tenth higher make a lighter voice,
the pitch barely moves so she does not turn into a child, and a little breath with less edge around 3 kHz makes it soft. Needs praat-parselmouth and scipy."""
import glob, os, sys
import numpy as np, parselmouth
from parselmouth.praat import call
from scipy.ndimage import uniform_filter1d
from scipy.signal import istft, stft
src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True); FORMANT, PITCH, BREATH = [float(a) for a in (sys.argv[3:6] + ['1.12', '1.03', '.3'][len(sys.argv) - 3:])]; SR = 24000; rng = np.random.default_rng(5)
def soften(x):  # breath is noise in the shape of her own voice, above 1.5 kHz
    f, _, Z = stft(x, SR, nperseg=768, noverlap=576); M = np.abs(Z); air = uniform_filter1d(M, 25, axis=0) * np.exp(2j * np.pi * rng.random(Z.shape)) * np.clip((f - 1500) / 2500, 0, 1)[:, None] * BREATH
    tone = np.interp(f, [0, 150, 450, 1200, 2200, 3200, 5000, 8000, 12000], [0, .5, 1.5, .5, -1.5, -3.5, -1.5, 1.5, 2])  # dB: a round low end, no edge, some air
    return istft((Z + air) * 10 ** (tone / 20)[:, None], SR, nperseg=768, noverlap=576)[1]
for p in sorted(glob.glob(f'{src}/1-??.npy')):
    s = parselmouth.Sound(np.load(p).astype(np.float64), SR); m = call(s.to_pitch(None, 100, 500), 'Get quantile', 0, 0, .5, 'Hertz')
    x = soften(call(call(s, 'Change gender', 100, 500, FORMANT, m * PITCH, 1.2, 1.0), 'Resample', SR, 50).values[0]); np.save(f'{out}/{os.path.basename(p)}', (x / np.abs(x).max() * .9).astype(np.float32))
