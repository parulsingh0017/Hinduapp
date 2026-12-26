"""Makes a recorded voice sound like somebody else, keeping the words, the timing and the acting:  python make/disguise.py <takes> <out>
Smaller formants and pitch move her about as far from the original as a neural voice swap did, without blurring the Hindi. Needs praat-parselmouth."""
import glob, os, sys
import numpy as np, parselmouth
from parselmouth.praat import call
src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True); FORMANT, PITCH, RANGE = .84, .83, 1.25
for f in sorted(glob.glob(f'{src}/1-??.npy')):
    s = parselmouth.Sound(np.load(f).astype(np.float64), 24000); m = call(s.to_pitch(None, 100, 500), 'Get quantile', 0, 0, .5, 'Hertz')
    x = call(call(s, 'Change gender', 100, 500, FORMANT, m * PITCH, RANGE, 1.0), 'Resample', 24000, 50).values[0]; np.save(f'{out}/{os.path.basename(f)}', (x / np.abs(x).max() * .9).astype(np.float32)); print(os.path.basename(f), round(m), '->', round(m * PITCH))
