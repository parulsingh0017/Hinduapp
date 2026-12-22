"""
Make a calm cloned voice sound more excited: widen the pitch swings around the speaker's own middle, lift the whole
voice a little, speed it up slightly and add presence. The cloner copies the mood of its sample; when the sample is
calm (the Rishi's), this brings a character like Forward Chacha to life without a new recording.

    python3 animate_voice.py in.wav out.wav [range] [semitones] [tempo]
        range      how much wider the pitch swings get (1.0 = unchanged; 1.7 = lively)
        semitones  how far the whole voice is lifted (1.5 = a little brighter and younger)
        tempo      speed (1.06 = a little quicker, without changing pitch)

Also importable: animate(samples, sr, range, semitones) -> samples. Needs numpy and pyworld; tempo needs ffmpeg.
"""
import os
import subprocess
import sys
import tempfile
import wave

import numpy as np


def animate(x, sr, k=1.7, st=1.5):
    import pyworld as pw
    x = np.asarray(x, dtype=np.float64)
    f0, t = pw.harvest(x, sr, f0_floor=60, f0_ceil=500)
    sp = pw.cheaptrick(x, f0, t, sr)
    ap = pw.d4c(x, f0, t, sr)
    v = f0 > 0
    if v.sum() > 10:
        lf = np.log(f0[v])
        mid = np.median(lf)
        # Smooth the contour a touch first so widening it doesn't amplify jitter, then widen and lift.
        sm = np.convolve(lf, np.ones(3) / 3, mode="same")
        f0[v] = np.exp(mid + (sm - mid) * k + (lf - sm)) * 2 ** (st / 12)
    y = pw.synthesize(f0, sp, ap, sr)
    return (y / (np.abs(y).max() or 1) * 0.89).astype(np.float32)


def read(path):
    with wave.open(path) as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768, w.getframerate()


def write(path, x, sr):
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())


def finish(x, sr, tempo):
    """Tempo without pitch change, a little presence and compression."""
    with tempfile.TemporaryDirectory() as tmp:
        a, b = os.path.join(tmp, "a.wav"), os.path.join(tmp, "b.wav")
        write(a, x, sr)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a, "-af",
                        f"atempo={tempo},equalizer=f=2800:t=q:w=1.2:g=3,acompressor=threshold=0.12:ratio=3:attack=5:release=80", b], check=True)
        return read(b)[0]


if __name__ == "__main__":
    src, dst, *rest = sys.argv[1:]
    k, st, tempo = (float(rest[0]) if len(rest) > 0 else 1.7, float(rest[1]) if len(rest) > 1 else 1.5, float(rest[2]) if len(rest) > 2 else 1.06)
    x, sr = read(src)
    write(dst, finish(animate(x, sr, k, st), sr, tempo), sr)
