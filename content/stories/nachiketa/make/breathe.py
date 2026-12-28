"""Gives a spoken line room: every real pause inside it grows, the words stay as they were.   python breathe.py <in.wav> <out.npy> [seconds to add, .3]"""
import sys, numpy as np, librosa
x, sr = librosa.load(sys.argv[1], sr=24000); add = float(sys.argv[3]) if len(sys.argv) > 3 else .3; h = 240
e = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); on = np.where(e > e.max() * .04)[0]; x = x[max(0, on[0] - 2) * h:(on[-1] + 12) * h]; e = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); q = e < e.max() * .06
out, i, last = [], 0, 0
while i < len(q):
    j = i
    while j < len(q) and q[j]: j += 1
    if i and j < len(q) and j - i >= 16: m = (i + j) // 2 * h; f = np.linspace(1, 0, 240); a = x[last:m].copy(); a[-240:] *= f; out += [a, np.zeros(int(add * sr))]; x[m:m + 240] *= f[::-1]; last = m
    i = max(j, i + 1)
y = np.concatenate(out + [x[last:]]).astype('f4'); np.save(sys.argv[2], y); print(sys.argv[2], round(len(x) / sr, 1), '->', round(len(y) / sr, 1), 's')
