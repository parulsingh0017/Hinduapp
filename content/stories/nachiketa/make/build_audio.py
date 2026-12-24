"""Mixes the spoken lines of one language into one MP3 per part and writes the timeline the page plays from.
    python3 make/build_audio.py hi|en|de|reel-a|reel-b|reel-en|reel-de <folder of NN-NN.npy takes, 24 kHz>
Writes audio/<lang>-<part>.mp3 and story.<lang>.js. Music and effects come from the app's own assets/ plus a
synthesised drum. Needs numpy, pyworld and ffmpeg."""
import json, os, re, subprocess, sys
import numpy as np, pyworld as pw
key, takes = sys.argv[1:3]; reel = key.startswith('reel'); lang = {'reel-en': 'en', 'reel-de': 'de'}.get(key, 'hi') if reel else key  # reels: quicker, louder, no lead-in
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ASSETS = os.path.join(HERE, '../../../assets')
SR = 24000; LEAD, GAP = (0.12, 0.26) if reel else (0.5, 0.42)
script = json.load(open(f"{HERE}/{'script.' + key if reel else 'script' if lang == 'hi' else 'script.west'}.json"))

def load(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).copy()
def fx(x, af):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', af, '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).copy()
def env(x, h=240):
    n = len(x) // h; return np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1) + 1e-12)
def trim(x):
    e = env(x); on = np.where(e > e.max() * .03)[0]; return x[max(0, on[0] * 240 - 480): on[-1] * 240 + 1800]
def level(x):
    e = env(x); return x * (.085 / np.sqrt((e[e > e.max() * .1] ** 2).mean()))
def deepen(x, st):  # Death: the same narrator, lower
    f, t = pw.harvest(x.astype(np.float64), SR, f0_floor=55, f0_ceil=400); sp = pw.cheaptrick(x.astype(np.float64), f, t, SR); ap = pw.d4c(x.astype(np.float64), f, t, SR)
    bins = np.arange(sp.shape[1]); warped = np.stack([np.interp(bins * 1.07, bins, s) for s in sp])  # a slightly larger chest
    return pw.synthesize(f * 2 ** (st / 12), warped.copy(order='C'), ap, SR).astype(np.float32)
def cuts(x, chunks):
    """Where each caption chunk starts: the pause nearest to where its share of the letters says it should be."""
    w = np.cumsum([len(c) for c in chunks]) / sum(len(c) for c in chunks); e = env(x); q = e < e.max() * .07; runs = []; i = 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if j - i >= 6: runs.append(((i + j) / 2 * .01, (j - i) * .01, j * .01))
            i = j
        else: i += 1
    out, T = [0.0], len(x) / SR
    for f in w[:-1]:
        g = f * T; c = [r for r in runs if abs(r[0] - g) < max(.7, T * .16) and r[2] > out[-1] + .4]
        out.append(max(c, key=lambda r: min(r[1], .5) - abs(r[0] - g) * .45)[2] - .06 if c else g)
    return out

tan = load(f'{ASSETS}/audio/tanpura.mp3'); sfx = {k: load(f'{ASSETS}/sfx/{k}.mp3') for k in ('bowl', 'chime', 'ghanti')}
sfx = {k: v / np.abs(v).max() for k, v in sfx.items()}
def drum(f=58, n=1.1):
    t = np.arange(int(SR * n)) / SR; return np.sin(2 * np.pi * (f * t + 26 * (1 - np.exp(-t * 28)) / 28 * 2)) * np.exp(-t * 5.2) + .25 * np.random.default_rng(3).normal(size=len(t)) * np.exp(-t * 60)
def drone(n, f=49):
    t = np.arange(int(SR * n)) / SR; return sum(np.sin(2 * np.pi * f * m * t + m) / m ** 1.4 * (1 + .3 * np.sin(2 * np.pi * (.11 * m) * t)) for m in (1, 1.5, 2, 3, 4.02)) * .4
# how loud the tanpura is under each scene (dB); None = silence, kept for the moments that need it
BED = dict(hook=-29, hookb=-29, curse=-60, question=-60, fade=-60, refuse=-36, bow=-34, choice=-60, parade=-32, reveal=-25, you=-30, return_=-40, yama=-60)
PULSE = {'hook', 'hookb', 'return', 'yama', 'refuse', 'fade'}  # a slow heartbeat
out = {'id': script['id'], 'lang': lang, 'title': script['title'], 'parts': []}
os.makedirs(f'{HERE}/audio', exist_ok=True)
for p in script['parts']:
    t, lines, voice = LEAD, [], []
    for i, l in enumerate(p['lines']):
        f = f"{takes}/{p['id']}-{i:02d}.npy"; txt = l['t'] if lang == 'hi' else l[lang]; ch = txt.split('|')
        x = level(trim(np.load(f).astype(np.float32)))
        if lang == 'hi': x = fx(x, 'atempo=1.13' if reel else 'atempo=1.05')
        elif reel: x = fx(x, 'atempo=1.1')
        if l.get('w') == 'yama': x = level(deepen(x, -3.2 if lang != 'en' else -4)); x = fx(np.pad(x, (0, 7200)), 'aecho=0.85:0.55:58|117|190:0.30|0.2|0.12,bass=g=3:f=110')
        else: x = fx(np.pad(x, (0, 3600)), 'highpass=f=65,aecho=0.9:0.5:46|93:0.10|0.06')
        cs = cuts(x[:len(x) - (7200 if l.get('w') else 3600)], ch); en = l['en'].split('|') if lang == 'hi' else None
        lines.append({'s': l['s'], 't': round(t, 2), 'e': round(t + len(x) / SR, 2), **({'w': 1} if l.get('w') else {}), **({'choice': 1} if l.get('choice') else {}),
                      'b': [{'t': round(t + c, 2), 'x': a, **({'y': en[k]} if en else {})} for k, (c, a) in enumerate(zip(cs, ch))], **({'k': l['k']} if l.get('k') else {}), **({'poster': l['poster'], 'gold': l['gold']} if l.get('poster') else {})})
        voice.append((t, x)); t += len(x) / SR + l.get('gap', GAP)
    dur = t + (1.0 if p['id'] < 5 else 1.5); N = int(dur * SR); v, m = np.zeros(N), np.zeros(N)
    add = lambda b, at, x, g: b.__setitem__(slice(int(at * SR), min(N, int(at * SR) + len(x))), b[int(at * SR):min(N, int(at * SR) + len(x))] + g * x[:max(0, N - int(at * SR))])
    for a, x in voice: add(v, a, x, 1)
    bed = np.resize(tan, N) / (np.sqrt((tan ** 2).mean()) + 1e-9); g = np.full(N, -31.0)
    for k, l in enumerate(lines):
        a = 0 if k == 0 else int((l['t'] - .25) * SR); g[a:] = BED.get(l['s'] + ('_' if l['s'] == 'return' else ''), -31)
    if p['id'] == 5: g[int((lines[5]['t'] + .4) * SR):int((lines[6]['t'] - .1) * SR)] = -60  # the held breath before the reveal
    amp = 10 ** (g / 20); w = SR // 3; cs = np.cumsum(np.pad(amp, (w, w), 'edge')); amp = (cs[2 * w:] - cs[:-2 * w])[:N] / (2 * w); m += bed * np.resize(amp, N)
    first = {}
    for l in lines: first.setdefault(l['s'], l)
    ends = {l['s']: l['e'] for l in lines}
    for s, l in first.items():
        a = l['t']
        if s in PULSE:
            q = max(0, a - .3)
            while q < ends[s]: add(m, q, drum(), .10); add(m, min(q + .30, dur - .1), drum(50), .06); q += 1.75
        if s in ('yama', 'fade', 'refuse'): d = drone(ends[s] - a + 1.6); d *= np.minimum(1, np.minimum(np.arange(len(d)), np.arange(len(d))[::-1]) / SR); add(m, max(0, a - .4), d, .035)
        if s == 'curse': add(m, l['b'][-1]['t'] - .05, drum(46, 1.8), .5); add(m, l['b'][-1]['t'] - .05, sfx['bowl'], .10)
        if s == 'return': add(m, l['b'][-1]['t'] + .3, sfx['ghanti'][:SR * 3], .07); add(m, l['e'] + .1, sfx['ghanti'][:SR * 3], .12)
        if s == 'bow': add(m, l['b'][-1]['t'], sfx['bowl'], .16)
        if s == 'boons': [add(m, a + .25 + i * .7, sfx['chime'], .09) for i in range(3)]
        if s in ('boon1', 'boon2', 'third', 'yield', 'walk'): add(m, max(0, a - .1), sfx['chime'], .05)
        if s == 'land': add(m, a, drum(70), .16)
        if s == 'reveal': add(m, a - .1, sfx['bowl'], .26)
        if s == 'you': add(m, a - .3, sfx['bowl'], .10); add(m, l['e'] + .2, sfx['chime'], .08)
    if p['id'] == 1: add(m, 0, drum(46, 1.8), .4)
    if p['id'] < 5: add(m, lines[-1]['e'] + .1, drum(46, 1.8), .3)
    x = v + m; x[-int(.35 * SR):] *= np.linspace(1, 0, int(.35 * SR))
    f = f'{HERE}/audio/{key}-{p["id"]}.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'loudnorm=I={-14 if reel else -16}:TP=-1.5:LRA=11', '-ar', '44100', '-b:a', '96k', f], input=x.astype(np.float32).tobytes(), check=True)
    out['parts'].append({'id': p['id'], 'title': p['title'][lang], 'audio': f'audio/{key}-{p["id"]}.mp3', 'dur': round(dur, 2), 'lines': lines}); print(key, p['id'], round(dur, 1), 's')
open(f'{HERE}/story.{key}.js', 'w').write(f'// Written by make/build_audio.py. Do not edit.\n(window.STORIES ||= {{}})["{key}"] = {json.dumps(out, ensure_ascii=False)};\n'); print('total', round(sum(p['dur'] for p in out['parts'])))
