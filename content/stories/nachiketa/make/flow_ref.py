"""Makes a good passage for voice_reel.py to copy, out of lines someone recorded one at a time.
    python flow_ref.py <recording> <out.wav> <start-end> [start-end ...]
A clone copies how its sample is spoken, not only who speaks. Short single lines full of silence give a flat voice;
7-10 seconds that run on, with real rise and fall, give a live one. This joins lines, evens their loudness and shortens the gaps.
Measured on the groom: pitch range 3 semitones from single lines, 5.6 from this, 5.9 in his own voice."""
import sys, librosa, numpy as np, soundfile as sf
x, sr = librosa.load(sys.argv[1], sr=24000); out = []
for span in sys.argv[3:]:
    a, b = map(float, span.split('-')); w, _ = librosa.effects.trim(x[int(a * sr):int(b * sr)], top_db=34); r = np.sqrt((w[abs(w) > .02] ** 2).mean())
    iv = librosa.effects.split(w, top_db=32, frame_length=1024, hop_length=256)
    for j, (s, e) in enumerate(iv): out += [w[max(0, s - 480):e + 720] * .1 / r, np.zeros(int((.16 if j + 1 < len(iv) else .3) * sr))]
sf.write(sys.argv[2], np.concatenate(out).clip(-.98, .98), sr); print(round(sum(map(len, out)) / sr, 1), 's')
