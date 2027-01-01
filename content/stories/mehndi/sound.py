"""python sound.py <out.wav>     The sounds of the film, timed to the scenes in film.py. No song: that is added in Instagram."""
import subprocess, sys, os, numpy as np, soundfile as sf
R = 44100; D = os.path.dirname(os.path.abspath(__file__)) + '/../nachiketa/sounds/'; mix = np.zeros(R * 30 + R)


def put(name, at, dur, vol, skip=0, fin=.05, fout=.3, rate=1):
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(skip), '-i', D + name + '.mp3', '-ac', '1', '-ar', str(int(R / rate)), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4')[:int(dur * R)].copy()
    n = len(a); a *= vol * np.minimum(1, np.minimum(np.arange(n) / (fin * R + 1), np.arange(n)[::-1] / (fout * R + 1))); i = int(at * R); mix[i:i + n] += a[:len(mix) - i]


put('swarmandal', 0, 4, 1.1, fout=1); put('payal', .1, 2, .4); put('birds', 0, 3.6, .4, fout=1)
for i in range(4): put('pencil', .35 + i * .5, .45, 2.2, fout=.1)
put('whisper', 3.5, 6.5, .9, skip=2, fin=.3, fout=.05); put('whisper-2', 5.6, 4.4, .9, skip=3, fin=1.5, fout=.05); put('whisper', 7.4, 2.6, .8, skip=8.5, fin=1, fout=.05, rate=.8)
for i in range(7): put('pencil', 6.4 + i * .48, .4, 1.2 + i * .2, fout=.08, rate=.85)
put('impact', 10, 3, .6, fout=1.5); put('chain', 10.05, 2.2, .7, fout=.8)
put('wind', 12.4, 5.4, .6, fin=1, fout=1); put('chain', 14.6, .6, .18); put('chain', 15.8, .6, .12); put('bowl', 13, 5, .5, fout=2)
put('pour', 17.5, 4.3, 1, fin=.3, fout=.8); put('chimes', 19.6, 3.5, .15, fin=.8, fout=1.5)
for i in range(5): put('pencil', 21.9 + i * .5, .45, 2.2, fout=.1)
put('birds', 23.8, 4.1, .3, fin=1); put('swarmandal-run', 25, 5, .5, fout=1.5); put('wings', 25.4, 4, .9, skip=.8, fout=1.5); put('birds', 26.6, 3.4, .35, fout=1); put('payal', 26, 2.5, .2)
mix = np.tanh(mix[:R * 30] / (np.abs(mix).max() * .8)) * .85; sf.write(sys.argv[1], np.stack([mix, mix], 1), R); print('sound', [round(float(np.sqrt((mix[i * R:(i + 1) * R] ** 2).mean())), 2) for i in range(30)])
