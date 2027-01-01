"""Mixes a reel the way good ones sound: a clear voice, real pauses, and quiet recorded sounds only where something happens.
    python make/build_reel.py reel-hindi <folder of 1-NN.npy takes, 24 kHz>
No drone, no echo. A script may set "pace" (keep it under 1.1, or the voice sounds hurried) and "breath", the longest pause inside a line. Writes audio/<key>-1.mp3 and story.<key>.js. Needs numpy and ffmpeg."""
import glob, json, os, re, subprocess, sys
import numpy as np
key, takes = sys.argv[1:3]; H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 44100
D = next(d for d in [H, *glob.glob(f'{H}/../*')] if os.path.exists(f'{d}/script.{key}.json')); os.makedirs(f'{D}/audio', exist_ok=True)  # the story's own folder
S = json.load(open(f'{D}/script.{key}.json')); p = S['parts'][0]
def ff(args, x=None): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', *args, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], input=None if x is None else x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32).copy()
rms = lambda x: np.sqrt((x ** 2).mean() + 1e-12)
def env(x, h=441): n = len(x) // h; return np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1) + 1e-12)
def trim(x): e = env(x); on = np.where(e > e.max() * .03)[0]; return x[max(0, on[0] * 441 - 1300): on[-1] * 441 + 4400]
def loud(x): e = env(x); return np.sqrt((e[e > e.max() * .1] ** 2).mean())
EQ = {'groom': 'highpass=f=70,equalizer=f=220:t=q:w=1:g=1,equalizer=f=3200:t=q:w=0.9:g=2.5,highshelf=f=6500:g=2,acompressor=threshold=0.06:ratio=2.4:attack=8:release=160',  # a young man, close and hurt
      'soft': 'highpass=f=90,equalizer=f=2400:t=q:w=1:g=2,acompressor=threshold=0.09:ratio=1.8:attack=12:release=180',  # make/disguise.py has already shaped her
      'actor': 'highpass=f=80,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=2800:t=q:w=0.9:g=3,highshelf=f=6000:g=2.5,acompressor=threshold=0.09:ratio=2:attack=8:release=130',  # a clean studio take, disguised
      'woman': 'highpass=f=95,equalizer=f=320:t=q:w=1:g=-1.5,equalizer=f=3000:t=q:w=0.9:g=2,highshelf=f=6000:g=3,acompressor=threshold=0.09:ratio=2:attack=8:release=130',
      'note': 'highpass=f=75,equalizer=f=280:t=q:w=1:g=-2,equalizer=f=2200:t=q:w=0.7:g=6,highshelf=f=4000:g=6,aexciter=amount=1.6:drive=6:freq=5500,acompressor=threshold=0.09:ratio=2.2:attack=8:release=120',  # a dull phone voice note
      'studio': 'highpass=f=70,equalizer=f=180:t=q:w=1:g=2,equalizer=f=3200:t=q:w=1:g=-2,highshelf=f=5500:g=-4,acompressor=threshold=0.09:ratio=2:attack=8:release=140'}  # an already bright one
WHO = {'groom': 'groom', 'mother': 'mother', 'father': 'note', 'bride': 'call'}  # a script whose lines name a speaker gets each voice its own tone
EQ |= {'mother': 'highpass=f=100,equalizer=f=3000:t=q:w=1:g=1.5,acompressor=threshold=0.09:ratio=1.8:attack=10:release=160', 'call': 'highpass=f=260,equalizer=f=1700:t=q:w=1:g=2.5,lowpass=f=4600,acompressor=threshold=0.08:ratio=2.5:attack=6:release=120'}
if S['id'] == 'likhawat3' or S['id'].startswith('kk-'): WHO |= {'bride': 'soft', 'wife': 'soft', 'friend': 'soft', 'husband': 'groom', 'wife2': 'call'}  # in the room, not on the phone
if S['id'].startswith('sfo'): WHO |= {k: 'mother' for k in ('bride', 'step', 'groom', 'priest', 'dad', 'her', 'boss', 'girl')} | {'mom': 'call'}  # clean stock voices
VOICE = .1  # every line sits at this level; everything else is set in dB below it
def tighten(x, most):  # shorten long silences inside a line, never the words
    e = env(x); q = e < e.max() * .05; keep = np.ones(len(x), bool); i = 0
    while i < len(q):
        j = i
        while j < len(q) and q[j]: j += 1
        cut = (j - i) - int(most * 100)
        if cut > 0 and i and j < len(q): m = (i + j - cut) // 2; keep[m * 441:(m + cut) * 441] = False
        i = max(j, i + 1)
    return x[keep]
def voice(i):
    raw = np.load(f'{takes}/1-{i:02d}.npy').astype(np.float32)
    x = trim(ff(['-f', 'f32le', '-ar', '24000', '-ac', '1', '-i', '-', '-af', EQ[WHO[p['lines'][i]['who']] if 'who' in p['lines'][i] else S.get('voice', 'note')] + (f",atempo={S['pace']}" if 'pace' in S else '')], raw))
    if 'breath' in S: x = tighten(x, p['lines'][i].get('breath', S['breath']))
    x *= VOICE / loud(x); k = 220; x[:k] *= np.linspace(0, 1, k); x[-1800:] *= np.linspace(1, 0, 1800); return x
def cuts(x, chunks):  # where each caption starts: the pause nearest to where its share of the letters says
    w = np.cumsum([len(c) for c in chunks]) / sum(map(len, chunks)); e = env(x); q = e < e.max() * .08; runs = []; i = 0
    while i < len(q):
        j = i
        while j < len(q) and q[j]: j += 1
        if j - i >= 5: runs.append(((i + j) / 2 * .01, (j - i) * .01, j * .01))
        i = max(j, i + 1)
    out, T = [0.0], len(x) / SR
    for f in w[:-1]:
        g = f * T; c = [r for r in runs if abs(r[0] - g) < max(.6, T * .13) and r[2] > out[-1] + .35]; out.append(max(c, key=lambda r: min(r[1], .5) - abs(r[0] - g) * .5)[2] - .05 if c else g)
    return out
GAP = {'left': .75, 'mother': .7, 'shout': .9, 'hush': .5, 'answer': .6, 'father': .45, 'again': .45, 'list': .9, 'sold': 1.0, 'phone': .5, 'train': .6, 'stir': .6, 'call': .6, 'gossip': .4, 'doubt': .75, 'enter': .35, 'mehndi': .5, 'mirror': .7, 'paper': .55, 'open': .7, 'window': .45, 'meet': .4, 'find': .55, 'page': .55, 'face': .7, 'rain': .45, 'call': .4, 'bike': .45, 'house': .6, 'ring': .9, 'odd': .55, 'teach': .7, 'boons': .4, 'boon1': .4, 'third': .8, 'fade': .8, 'refuse': .5, 'reject': .7, 'curse': .75, 'walk': .4, 'ask': .35, 'door': .5, 'wait1': .8, 'bow': .55, 'happy': .35, 'house': .45, 'shop': .45, 'lake': .5, 'diary': .55, 'tie': .5, 'father': .8, 'last': .8, 'rhouse': .4, 'rshop': .4, 'rlake': .6, 'truth': .7, 'read': .8, 'empty': .45}  # seconds of air after a line
if S['id'].startswith('kk-'): GAP |= dict(zip('locked locked2 ex noise caught ask1 ask2 knock outside msg photo groom door dad room hand knew why warn laugh three voice hers beside peep there notme empty'.split(), [.35, .5, .4, .5, .6, .35, .5, .9, .7, .5, .6, .4, .5, .7, .4, .45, .8, .5, .5, .7, 1.2, .5, .6, .8, .5, .45, .9, .5]))
if S['id'] == 'doosra-beta': GAP |= {'shout': .7, 'party': .4, 'ask': .7, 'hush': .45, 'out': .7, 'photo': .45, 'degree': .8, 'other': .9, 'turn': .6}  # after the line
if key == 'reel-likhawat-2b': GAP |= {'recap': .3, 'shout': .75, 'hush': .3, 'answer': .55, 'father': .4, 'again': .35, 'list': .5, 'wrong': .6, 'sold': .8, 'phone': .4, 'deal': 1.15, 'train': .45}
if key == 'reel-likhawat-3': GAP |= {'leave': .3, 'stop': .45, 'know': .75, 'slip': 1.0, 'month': .7, 'dhol': .9, 'where': .6, 'iam': 1.3, 'smile': .7, 'behind': .4, 'mine': .5, 'sorry': .8, 'cond': .9}
if S['id'] == 'kk-teen2': GAP |= {'warn': .15, 'warn2': .8, 'laugh': .6, 'knock': 1.5, 'voice': .7, 'hears': .4, 'beside': .8, 'peep': .45, 'there': .5, 'notme': .9}
if S['id'] == 'kk-raat2': GAP |= {'msg': .7, 'photo': .6, 'ask': .3, 'groom': .6, 'shut': .8, 'dad': .8, 'room': .45, 'hand': .7, 'knew': 1.0}
if S['id'] == 'sfo1': GAP |= {'caught': .45, 'hid': .2, 'suspect': .7, 'tell': .45, 'calm': .6, 'groom': .9, 'veil': .7, 'priest': 1.0, 'object': .9, 'guests': .5, 'dad': .6, 'arm': .6, 'leave': .55}
if S['id'] == 'sfo2': GAP |= {'trained': .6, 'more': .6, 'why': .35, 'family': .8, 'so': .7, 'quit': 1.0, 'year': .35, 'chair': .7, 'you': .7, 'sign': .6}
if S['id'] == 'sfo3': GAP |= {'died': .5, 'calls': .4, 'nine': .8, 'ask': .6, 'stairs': .6, 'dial': .9, 'voicemail': 1.1, 'hear': .9, 'sit': .8, 'again': .9}
if S['id'] == 'sfo1b': GAP |= {'veil': .6, 'priest': .9, 'object': 1.0, 'told': .5, 'guests': .5, 'stood': .7, 'dad': 1.0, 'perfect': .8, 'too': 1.1, 'ring': .7}
if S['id'] == 'sfo1a': GAP |= {'caught': .45, 'hid': .2, 'suspect': .7, 'tie': .35, 'happy': .8, 'cant': .9, 'tell': .5, 'calm': .7}
if S['id'] == 'barbarik': GAP |= {'ask': .85, 'who': .35, 'arrows': .3, 'power': .45, 'test': .35, 'hide': .4, 'shot': .2, 'hover': .7, 'vow': .3, 'sides': .4, 'ask2': .7, 'choice': 1.7, 'give': .55, 'hill': .5, 'khatu': .6, 'q': .5}
t, L, V = .06, [], []
for i, l in enumerate(p['lines']):
    x = voice(i); ch = l['t'].split('|'); en = l.get('en', l['t']).split('|'); L.append({'s': l['s'], 't': round(t, 2), 'e': round(t + len(x) / SR, 2), 'b': [{'t': round(t + c, 2), 'x': a, 'y': en[k]} for k, (c, a) in enumerate(zip(l.get('at') or cuts(x, ch), ch))], **{k: l[k] for k in ('k', 'n') if k in l}}); V.append((t, x)); t += len(x) / SR + GAP.get(l['s'], .3)
dur = L[-1]['e'] + S.get('tail', 2.4); N = int(dur * SR); mix = np.zeros(N)
def put(x, at, g=1.0):
    a = int(max(0, at) * SR); n = min(len(x), N - a)
    if n > 0: mix[a:a + n] += g * x[:n]
for a, x in V: put(x, a)
speech = mix.copy()
if os.environ.get('VOICE'): np.save(os.environ['VOICE'], env(mix))  # the voice alone, for the mouths
snd = lambda f: ff(['-i', f'{H}/sounds/{f}.mp3'])
def bed(f, a, b, db, fi=.25, fo=.5, af=None):  # one recording under one stretch of the story, faded at both ends
    x = snd(f) if not af else ff(['-i', f'{H}/sounds/{f}.mp3', '-af', af]); n = int((b - a) * SR)
    while len(x) < n: k = SR // 2; w = np.linspace(0, 1, k); x = np.concatenate([x[:-k], x[-k:] * (1 - w) + x[:k] * w, x[k:]])
    x = x[:n] * (VOICE * 10 ** (db / 20) / rms(x[:n])); k = int(fi * SR); x[:k] *= np.linspace(0, 1, k); k = int(fo * SR); x[-k:] *= np.linspace(1, 0, k); put(x, a)
def hit(f, at, db, n=None, fade=.4, skip=0):  # one sound at one moment; db is its peak against the voice's level
    x = snd(f)[int(skip * SR):]; x = x[:int(n * SR)] if n else x; k = min(len(x), int(fade * SR)); x[-k:] *= np.linspace(1, 0, k); put(x * (VOICE * 10 ** (db / 20) / np.abs(x).max()), at)
def at(s, k=0, line=0): return [l for l in L if l['s'] == s][line]['b'][k]['t']
def end(s, line=-1): return [l for l in L if l['s'] == s][line]['e']
A = {l['s']: l for l in L}
def part1():
    bed('fire', 0, at('walk') + .2, -20, .02); hit('ignite', 0, -4, 1.2); hit('impact', A['curse']['e'] - .12, 6, 2.6, 1.8)          # the shout: fire, then one blow
    bed('wind', at('walk') + .2, A['walk']['e'] + .3, -27); hit('steps', at('walk', 2) - .1, -4, 3.2, .8)                          # he walks away
    hit('cow', at('cows', 2) - .6, -6, 2.6); hit('cowbell', at('cows', 1), -16, 1.2); hit('cowbell', at('cows', 3) + .2, -20, 1.2)  # the old cows
    bed('fire', at('ask') - .1, A['ask2']['e'] + .1, -25); hit('impact', A['ask2']['e'] - .5, -2, 1.8, 1.4)
    bed('night-kerala', at('door'), at('bow') - .25, -21, .6, .9); hit('door', at('door', 3) - .5, -8, 2.2, .8, .6)                # night at Death's door
    hit('bowl', at('bow', 3) + .1, 0, 6, 4)                                                                                       # silence, and then the bow
    hit('impact', A['hookb']['e'] + .1, 2, 2.3, 1.8); bed('wind', at('hookb'), dur, -30, .5, .6)
def part2():
    bed('wind', 0, at('refuse') - .1, -26, .05, .4); hit('bowl', L[0]['e'] + .05, 2, 5, 3.5)                      # the question, then nothing at all
    bed('wind', at('refuse', 1) - .2, at('bow') - .1, -27, .4, .4)
    bed('night-kerala', at('bow') - .2, end('bow') + .2, -22, .3, .5); hit('chimes', at('boons', 2) - .1, -9, 3, 1.5)  # three nights, three wishes
    bed('birds', at('boon1'), end('boon1') + .2, -25, .5, .6)                                                    # home, and his father
    bed('fire', at('boon2') - .1, end('boon2') + .1, -22, .3, .4)                                                # the fire that leads to heaven
    hit('impact', end('third') - .1, 3, 2.2, 1.6)                                                                   # he asks for Death's secret
    hit('coins', at('gold', 0, 1) - .05, -8, 1.6); hit('gallop', at('gold', 1, 1), -12, 2, .8); hit('horse', at('gold', 1, 1) + .3, -13, 1.6)
    hit('chimes', at('land') - .1, -13, 2.5, 1.2); hit('steps', at('reject') - .3, -9, 1.6, .8)
    bed('wind', at('fade', 0, 1) - .2, dur, -26, .4, .6); hit('impact', end('fade') + .1, 3, 2.3, 1.8)
def story():  # the whole tale in one reel
    bed('fire', 0, at('walk') + .1, -20, .02); hit('ignite', 0, -4, 1.2); hit('impact', end('curse') - .1, 6, 2.6, 1.8)
    bed('wind', at('walk') + .1, end('walk') + .3, -27); hit('steps', at('walk', 2) - .1, -6, 2.6, .8)
    bed('night-kerala', at('wait1') - .1, at('bow') - .1, -21, .5, .7); hit('bowl', at('bow', 1), -3, 5, 3.5)
    bed('birds', at('boon1'), end('boon1') + .2, -25, .4, .5); bed('fire', at('boon2') - .1, end('boon2') + .1, -22, .3, .4)
    hit('bowl', end('third') + .05, 1, 4, 3); bed('wind', at('fade'), end('fade') + .2, -27, .4, .4)
    hit('coins', at('gold') - .05, -8, 1.6); hit('gallop', at('gold', 1), -12, 2, .8); hit('horse', at('gold', 1) + .2, -13, 1.6); hit('chimes', at('land') - .1, -13, 2.5, 1.2)
    hit('steps', at('reject') - .3, -10, 1.6, .8); bed('night-kerala', at('teach') - .2, at('you'), -27, .6, 1); hit('bowl', end('you') + .05, 0, 6, 3)  # his answer, and almost nothing under it
THROUGH = 'lowpass=f=420,lowpass=f=420'  # the wedding heard through a wall
def diary1():
    f, m, r, k, h, q, o, y, p, z = [at(n) for n in ('face', 'meet', 'rain', 'bike', 'house', 'ring', 'odd', 'find', 'page', 'father')]
    hit('impact', 0, 4, 1.6, 1.2); bed('dhol', 0, f - .1, -17, .01, .3); bed('parade', 0, f - .1, -21, .01, .3); hit('fireworks', 0, -10, 3, 1, 5.2)   # his party, and her on the wall
    bed('dhol', f - .1, m - .1, -25, .2, .4, THROUGH); bed('crickets', f - .1, m - .1, -30, .2, .3)
    bed('swarmandal', m - .5, o - .25, -27, .5, .12)                                                                  # love has a tune, and it stops dead
    bed('rain', r - .3, k - .1, -29, .3, .4); bed('bike', k - .2, h - .15, -28, .3, .4); bed('birds', h - .1, q, -30, .3, .4); hit('chimes', at('ring', 1) + .1, -17, 3, 1.5)
    bed('crickets', o - .1, y - .15, -30, .3, .1); bed('wind', o - .1, y - .15, -27, .3, .1); hit('pencil', at('odd', 2) - .1, -13, 1.6, .4); hit('bowl', end('odd', 0) + .02, -5, 4, 3)  # something is off
    v = at('find', 1) - .1; bed('dhol', y - .15, v, -10, .02, .15); bed('parade', y - .15, v, -15, .02, .15); hit('cheer', y - .15, -8, v - y + .15, .2); hit('fireworks', y - .15, -10, v - y + .15, .3, 5.2)  # the wedding day, all at once
    bed('dhol', v, z - .1, -24, .1, .6, THROUGH); hit('page', p - .15, -11, 1.6, .5); hit('impact', end('page') + .02, 4, 2.6, 2)
    bed('dhol', z, dur, -29, .6, 1, THROUGH); bed('crickets', z, dur, -30, .4, .8); hit('steps', z - .2, -11, 1.4, .6); hit('payal', end('payal') + .12, -5, 1.6, .9)
def diary2():
    bed('night-kerala', 0, at('rhouse') - .1, -25, .03, .4); hit('page', 0, -12, 1.4, .5); hit('impact', end('last') - .05, 4, 2.4, 1.8)
    bed('birds', at('rhouse') - .1, end('rlake'), -28, .4, .3)
    for k in ('rhouse', 'rshop', 'rlake'): hit('page', A[k]['b'][-1]['t'] - .2, -11, 1.0, .4)                            # each thing on the list
    hit('impact', end('truth') - .05, 4, 2.4, 1.8); bed('night-kerala', at('read') - .2, end('read') + .3, -25, .5, .5); hit('bowl', end('read') + .02, -2, 5, 3.5)
    bed('dhol', at('empty') - .2, at('empty', 1), -14, .1, .15); bed('parade', at('empty') - .2, at('empty', 1), -19, .1, .15); hit('door', at('empty') - .4, -8, 2.0, .8, .6)  # the band stops dead
    bed('night-kerala', at('empty', 1), dur, -28, .3, .8); hit('payal', end('line') + .15, -6, 1.6, .9)
def likhawat1():
    hit('impact', end('left') + .06, 4, 2.4, 1.8); q = at('left', 1) + .45; bed('dhol', 0, q, -20, .01, .04); bed('parade', 0, q, -25, .01, .04); bed('fire', 0, at('stir'), -25, .02, .2)  # the band is still playing, and then it is not
    v = at('stir', 1); hit('bowl', v - .35, -7, 4, 3); bed('wind', at('stir') - .1, at('call') - .15, -27, .1, .3)
    c, q = at('call') - .1, at('gossip') - .15; bed('crickets', c, q, -30, .3, .1); bed('swarmandal', c, q, -26, .3, .12)          # last night was happy, and it stops dead
    bed('fire', q, at('enter') - .1, -28, .1, .2); hit('impact', end('doubt') - .05, -2, 2, 1.6)
    e = at('enter'); hit('door', e - .45, -8, 2.2, .8, .6); hit('steps', at('mehndi') - .5, -14, 1.8, .6); bed('dhol', e, at('mirror') - .1, -29, .4, .8, THROUGH); bed('night-kerala', e, at('open') - .1, -29, .4, .3)
    hit('bowl', at('mirror') - .1, -9, 4, 3); hit('swarmandal-run', end('mirror') - .2, -18, 2.4, 1.6)
    hit('page', at('open') - .05, -9, 1.6, .5); bed('wind', at('open'), dur, -27, .3, .8); hit('impact', at('open', 1), -4, 1.6, 1.2); hit('impact', at('mother', 1) + .05, 6, 2.8, 2.2); bed('dhol', end('mother') + .1, dur, -27, .3, .8, THROUGH); hit('bowl', at('next', 1) - .1, -8, 3, 2)
def likhawat2():
    hit('impact', 0, 2, 1.6, 1.2); hit('impact', end('shout') - .05, 6, 2.6, 2); bed('fire', 0, at('hush') - .1, -22, .02, .1)                     # he shouts, and the whole wedding goes silent
    bed('wind', at('hush'), at('father') - .1, -28, .3, .3); hit('bowl', end('answer') + .02, -7, 4, 3); bed('fire', at('answer') - .1, at('again') - .1, -28, .3, .3)
    hit('page', at('again') - .1, -9, 1.6, .5); bed('night-kerala', at('again'), at('sold') - .1, -28, .4, .1)
    for k in range(3): hit('pencil', at('list', k) - .1, -14, 1.0, .4); hit('impact', at('list', k), -5 + 3 * k, 1.4, 1.1)                          # each thing on the list lands harder
    hit('impact', end('sold') - .05, 7, 3, 2.4)
    p = at('phone'); bed('crickets', p - .2, dur, -30, .4, .6); bed('wind', at('train') - .1, dur, -26, .4, .8); hit('impact', at('train', 1), 3, 2.6, 2)
def likhawat2b():  # four voices, and one line for anyone who missed Part 1
    bed('wind', 0, at('shout') - .02, -27, .05, .05); hit('bowl', at('recap', 1) - .1, -9, 3, 2); hit('page', at('recap', 2) - .15, -9, 1.4, .5)
    hit('impact', at('shout') - .03, 2, 1.6, 1.2); hit('impact', end('shout') - .05, 6, 2.6, 2)                                                    # he shouts, and the whole wedding goes silent
    bed('fire', at('hush') - .1, at('again') - .1, -29, .3, .3); hit('bowl', end('answer') + .02, -7, 4, 3); hit('steps', at('father') - .4, -15, 1.8, .6)
    hit('page', at('again') - .1, -9, 1.6, .5); bed('night-kerala', at('again'), at('sold') - .1, -29, .4, .1)
    for k in range(3): hit('pencil', at('list', k) - .1, -14, 1.0, .4); hit('impact', at('list', k), -5 + 3 * k, 1.4, 1.1)                          # each thing on the list lands harder
    hit('bowl', end('wrong') + .02, -9, 3, 2.4); hit('impact', end('sold') - .05, 7, 3, 2.4)
    q = at('phone'); bed('crickets', q - .2, dur, -30, .4, .6); hit('bowl', end('deal') + .02, -5, 4, 3); bed('wind', at('train') - .1, dur, -26, .4, .8); hit('impact', at('train', 1), 3, 2.6, 2)
def raat2():  # the same story, one voice per person
    hit('swarmandal-run', 0, -19, 2, 1.2); bed('crickets', 0, at('shut') - .1, -31, .1, .2); hit('impact', at('msg', 2) + .1, 5, 2.6, 2); hit('page', at('photo') - .15, -9, 1.4, .5); hit('impact', at('photo', 2), 3, 2.2, 1.6); hit('steps', at('ask') - .1, -11, 1.9, .4)
    hit('bowl', end('groom') + .02, -7, 4, 3); hit('steps', at('shut') - .1, -12, 1.2, .4); hit('door', end('shut') - .3, -3, 2.2, .9, .6); bed('wind', at('dad') - .1, at('room') - .2, -27, .2, .4); hit('impact', end('dad') - .05, 1, 2.2, 1.6)
    bed('swarmandal', at('room') - .1, at('hand', 1) - .05, -27, .4, .05); hit('payal', at('room') + .3, -14, 1.2, .6); hit('bowl', at('hand', 1), -6, 4, 3); bed('wind', at('knew') - .1, dur, -27, .2, .8); hit('impact', end('knew') - .05, 6, 2.8, 2.2); hit('bowl', at('why', 1), -5, 4, 3)
def teen2():
    k = at('knock'); bed('crickets', 0, k - .1, -29, .05, .1); hit('impact', end('warn2') - .05, 3, 2.4, 1.8); hit('bowl', at('laugh', 1) - .1, -9, 3.5, 2.5)
    for j in range(3): hit('pencil', k - .1 + j * .4, -9, .12, .08); hit('door', end('knock') + .1 + j * .4, -1, .38, .2, .5)
    bed('wind', at('voice') - .1, at('empty') - .1, -27, .3, .3); hit('impact', at('hears', 1), 4, 2.4, 1.8); hit('impact', at('beside', 1) + .3, 6, 2.8, 2.2); hit('steps', at('peep') + .1, -15, 1.4, .5)
    hit('impact', at('there') + .1, 3, 2.4, 1.8); hit('impact', end('notme') - .05, 6, 2.8, 2.2); hit('bowl', at('empty', 1) - .15, -3, 5, 3.5); hit('impact', at('empty', 1), 6, 3, 2.4); bed('night-kerala', at('empty', 1), dur, -27, .2, .8)
def likhawat3():  # a loud platform, a lonely month, and a bridegroom who is his own band
    g = end('slip'); hit('steps', .1, -13, 3, .8); bed('wind', 0, g + .6, -24, .03, .7); hit('impact', at('leave', 1), 1, 2, 1.5); hit('impact', end('stop') - .05, 4, 2.4, 1.8); hit('bowl', end('know') + .02, -7, 4, 3); hit('impact', g - .1, 5, 2.8, 2.2)
    m, d = at('month'), at('dhol'); bed('rain', m - .2, d - .15, -27, .5, .3); bed('swarmandal', m, d - .15, -30, .8, .2); hit('chimes', at('month', 1) - .1, -20, 1, .6)
    q = at('dhol', 1); bed('birds', d - .1, at('behind'), -29, .3, .5); bed('dhol', q - .05, at('where') - .15, -14, .02, .1); hit('bowl', end('where') + .02, -12, 2, 1.5)      # the drum, and then her father's question
    e = end('iam'); bed('dhol', e + .05, at('smile') + .1, -11, .01, .3); bed('dhol', at('smile'), end('smile') + .4, -25, .1, .5); hit('chimes', at('smile', 1), -14, 3, 1.5)
    bed('swarmandal', at('behind') - .1, at('cond') - .2, -27, .4, .3); hit('bowl', end('mine') + .02, -9, 4, 3)
    b = at('barat', 1); hit('bowl', end('cond') + .02, -9, 2.5, 2); bed('dhol', b - .05, dur, -13, .02, .9); bed('parade', b - .05, dur, -18, .02, .9); hit('horse', end('barat') - .1, -9, 1.6, .5); hit('cheer', end('barat') + .05, -8, 2.4, 1); hit('fireworks', end('barat'), -12, 2.6, 1, 5.2)
def sfo1():  # church bells, two words that stop the room, and a door into the sun
    hit('bowl', 0, -11, 3, 2); hit('impact', at('caught', 2), 4, 2.4, 1.8); hit('door', at('hid') - .2, -13, 1.2, .5, .5); bed('wind', at('hid') - .1, at('tell') - .1, -29, .3, .2); hit('steps', at('tell') - .2, -11, 1.8, .4)
    hit('impact', end('groom') - .05, 5, 2.6, 2); hit('chimes', at('veil'), -18, 2, 1.2); hit('steps', at('veil', 1), -15, 2, .5); hit('bowl', at('veil', 1), -9, 4, 3)
    hit('impact', end('object') - .02, 7, 2.8, 2.2); hit('cheer', end('object') + .1, -21, 1.2, .6); bed('wind', at('dad') - .1, at('leave') - .3, -30, .3, .4); hit('coins', at('arm') + .5, -15, .8, .4)
    hit('door', end('arm') + .1, -8, 2, .8, .6); bed('birds', at('leave') - .3, dur, -25, .4, .8); hit('bowl', end('pay') - .05, -7, 2.4, 2); hit('cheer', end('pay') + .05, -10, 2.2, 1)
def sfo1a():  # the same find, then the one person she cannot tell
    hit('bowl', 0, -11, 3, 2); hit('impact', at('caught', 2), 4, 2.4, 1.8); hit('door', at('hid') - .2, -13, 1.2, .5, .5); bed('wind', at('hid') - .1, at('tie') - .2, -29, .3, .2); hit('impact', end('suspect') + .02, 2, 2.4, 1.8)
    hit('steps', at('tie') - .3, -11, 1.8, .4); bed('birds', at('tie'), at('cant') - .1, -30, .3, .3); hit('bowl', end('happy') + .02, -8, 4, 3); hit('steps', at('tell') - .3, -11, 1.8, .4); bed('wind', at('tell'), dur, -28, .3, .8)
    hit('bowl', end('calm') + .02, -8, 3, 2); hit('impact', end('groom') - .02, 6, 2.8, 2.2)
def sfo1b():  # two words stop the room, and then one man who already knew
    hit('bowl', 0, -11, 3, 2); hit('impact', at('veil', 1), 3, 2.4, 1.8); hit('steps', at('veil', 2), -14, 2, .5); hit('bowl', end('priest') + .05, -9, 3, 2); hit('impact', end('object') - .02, 7, 2.8, 2.2); hit('cheer', end('object') + .1, -21, 1.2, .6)
    bed('wind', at('told') - .1, at('guests') - .1, -30, .2, .2); hit('steps', at('stood') + .2, -12, 1.6, .5); hit('impact', at('dad', 1) - .05, 5, 2.6, 2); hit('bowl', end('dad') + .02, -7, 4, 3)
    bed('wind', at('perfect') - .1, at('ring') - .1, -29, .3, .4); hit('coins', end('ring') + .05, -15, .8, .4); hit('door', at('arm', 1) - .5, -14, 1.6, .6, .6); bed('birds', at('arm') - .2, dur, -25, .4, .8); hit('cheer', end('arm') + .05, -10, 2.2, 1)
def sfo2():  # office hush, a box packed, and a different room a year later
    hit('page', 0, -10, 1.4, .5); hit('impact', at('trained', 2), 4, 2.4, 1.8); bed('wind', at('more') - .1, at('quit'), -31, .2, .3); hit('impact', end('family') - .05, 3, 2.4, 1.8); hit('bowl', end('so') + .02, -8, 3, 2)
    hit('steps', at('quit', 1), -11, 2, .5); hit('door', end('quit') + .2, -6, 2, .8, .6); hit('door', at('year', 1) - .1, -12, 1.4, .6, .6); hit('impact', at('chair'), 4, 2.6, 2); hit('bowl', end('you') + .02, -9, 3, 2)
    hit('pencil', at('sign', 1) + .2, -14, .6, .2); hit('impact', end('pay') - .02, 5, 2.6, 2); hit('cheer', end('pay') + .1, -10, 2.2, 1)
def sfo3():  # a quiet house, and one voice in it
    hit('bowl', 0, -11, 3.5, 2.5); hit('impact', at('died', 2), 3, 2.4, 1.8); bed('crickets', at('calls') - .1, at('voicemail') - .5, -32, .5, .4); hit('bowl', end('nine') + .02, -7, 4, 3); hit('steps', at('stairs') + .2, -16, 1.6, .5)
    hit('phone', end('dial') + .05, -12, .8, .2); bed('birds', at('voicemail') - .1, end('voicemail') + .3, -29, .2, .3); hit('chimes', end('voicemail') + .1, -17, 3, 1.5)
    bed('swarmandal', at('hear') - .1, dur, -29, .8, .9); hit('chimes', at('both', 1), -16, 3, 1.5)
def doosra():
    q = end('shout') + .02; bed('swarmandal', 0, q, -24, .01, .03); hit('impact', q, 5, 2.6, 2)                                  # the party music, and then nothing
    bed('wind', at('party'), at('out') - .1, -29, .2, .3); hit('bowl', end('ask') + .02, -7, 4, 3); hit('impact', end('out') - .05, 3, 2.2, 1.6); hit('door', end('out') + .05, -9, 2, .8, .6)
    hit('page', at('photo', 1) - .1, -8, 1.6, .5); bed('night-kerala', at('photo') - .2, at('other') - .1, -29, .3, .2); hit('swarmandal-run', at('degree') + .1, -20, 2.4, 1.6)
    hit('impact', at('other', 1) + .02, 6, 2.8, 2.2); bed('wind', at('turn') - .1, dur, -28, .2, .8); hit('bowl', at('knew', 1) - .1, -4, 4.5, 3); hit('impact', at('knew', 1), 2, 2.6, 2)
def store():  # muffled wedding outside, a dead room inside
    bed('dhol', 0, at('caught') - .1, -29, .05, .1, THROUGH); hit('impact', at('locked', 2), 3, 2.4, 1.8); bed('crickets', at('locked2') - .1, at('ex') - .1, -31, .2, .2); hit('bowl', at('locked2', 2), -9, 3, 2)
    hit('door', at('noise') + .35, -7, 1.6, .6, .5); hit('door', at('caught') - .15, -4, 2, .8, .6); hit('impact', at('caught', 2), 5, 2.4, 1.8); bed('wind', at('caught'), at('knock') - .1, -29, .2, .1)
    for k in range(3): hit('door', at('knock') + .1 + k * .42, -4, .4, .15, .5)
    bed('parade', at('outside'), at('you') - .1, -25, .05, .2); bed('fire', at('outside'), at('you') - .1, -29, .05, .2); hit('impact', at('outside', 2), 6, 2.8, 2.2); bed('wind', at('you') - .1, dur, -27, .2, .8); hit('bowl', at('you', 1), -5, 4.5, 3)
def raat():
    hit('swarmandal-run', 0, -19, 2, 1.2); bed('crickets', 0, at('door') - .1, -31, .1, .2); hit('impact', at('msg', 2) + .25, 5, 2.6, 2); hit('page', at('photo') - .15, -9, 1.4, .5); hit('impact', at('photo', 2), 3, 2.2, 1.6)
    hit('steps', at('door') - .1, -11, 1.9, .4); hit('door', at('door', 1) + .65, -2, 2.2, .9, .6); bed('wind', at('dad') - .1, at('room') - .2, -27, .2, .4); hit('impact', at('dad', 2), 1, 2.2, 1.6)
    bed('swarmandal', at('room') - .1, at('hand', 2) - .05, -27, .4, .05); hit('payal', at('room') + .3, -14, 1.2, .6); hit('bowl', at('hand', 2), -6, 4, 3); bed('wind', at('knew') - .1, dur, -27, .2, .8); hit('impact', at('knew', 1), 6, 2.8, 2.2); hit('bowl', at('why', 2), -5, 4, 3)
def teen():  # almost nothing, so every knock is loud
    bed('crickets', 0, at('three') - .1, -29, .05, .1); hit('impact', at('warn', 2), 3, 2.4, 1.8); hit('bowl', at('laugh', 1) - .1, -9, 3.5, 2.5)
    for k in range(3): hit('pencil', at('three') - .1 + k * .5, -9, .12, .08)
    for k in range(3): hit('door', at('three', 1) + .05 + k * .5, -1, .45, .2, .5)
    bed('wind', at('voice') - .1, at('empty') - .1, -27, .3, .3); hit('impact', at('hers', 1), 4, 2.4, 1.8); hit('impact', at('beside', 1) + .3, 6, 2.8, 2.2); hit('steps', at('peep') + .1, -15, 1.4, .5); hit('bowl', at('peep', 1), -6, 3.5, 2.5)
    hit('impact', at('there') + .1, 2, 2.4, 1.8); hit('impact', at('notme', 2), 6, 2.8, 2.2); hit('bowl', at('empty', 1) - .15, -3, 5, 3.5); hit('impact', at('empty', 1), 6, 3, 2.4); bed('night-kerala', at('empty', 1), dur, -27, .2, .8)
def barbarik():  # a night camp, the arrow's hits, one silence for the choice, and Khatu Shyam's crowd at the end
    q = at('choice'); bed('crickets', 0, q - .1, -30, .05, .3); bed('bonfire', 0, at('test') - .1, -29, .05, .3)
    hit('impact', at('ask', 1) - .05, 2, 2.2, 1.6)                                              # 'तुम्हारा सिर'
    hit('chimes', at('arrows', 1) - .05, -14, 2, 1.2); hit('impact', at('power', 1) - .05, -1, 2, 1.5)
    hit('wings', at('shot') - .1, -10, 1.6, .6); hit('bowl', end('hover') - .2, -6, 3.5, 2.5)
    bed('dhol', at('sides'), end('sides', 1) + .1, -20, .2, .4); hit('impact', at('ask2', 1) - .05, 0, 2, 1.5)
    g0 = at('give'); hit('bowl', g0 - .1, -8, 4, 3); bed('swarmandal', g0, end('give', 1) + .2, -24, .4, .6)
    bed('wind', at('hill') - .1, at('khatu') - .1, -26, .3, .4)
    k = at('khatu', 2); hit('chimes', k - .1, -10, 2.5, 1.5); bed('cheer', k - .1, dur, -22, .3, 1.0); bed('dhol', at('khatu', 0, 1), dur, -18, .2, 1.0)
{'kk-store': store, 'kk-raat': raat, 'kk-teen': teen, 'kk-raat2': raat2, 'kk-teen2': teen2}[S['id']]() if S['id'].startswith('kk-') else {'sfo1': sfo1, 'sfo1a': sfo1a, 'sfo1b': sfo1b, 'sfo2': sfo2, 'sfo3': sfo3}[S['id']]() if S['id'].startswith('sfo') else doosra() if S['id'] == 'doosra-beta' else likhawat1() if key == 'reel-likhawat-1' else likhawat2() if key == 'reel-likhawat-2' else likhawat2b() if key == 'reel-likhawat-2b' else likhawat3() if key == 'reel-likhawat-3' else barbarik() if S['id'] == 'barbarik' else diary1() if key == 'reel-diary-1' else diary2() if key == 'reel-diary-2' else story() if 'story' in key else part2() if key.endswith('-2') else part1()
mix[-int(.3 * SR):] *= np.linspace(1, 0, int(.3 * SR)); f = f'{D}/audio/{key}-1.mp3'
m = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], input=mix.astype(np.float32).tobytes(), capture_output=True).stderr.decode(); I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'volume={-14.5 - I}dB,alimiter=limit=0.84:attack=3:release=60:level=0', '-ar', str(SR), '-b:a', '192k', f], input=mix.astype(np.float32).tobytes(), check=True)  # one fixed gain: nothing lifts the pauses
if os.environ.get('QUIET'): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'volume={-14.5 - I}dB,alimiter=limit=0.84:level=0', '-b:a', '192k', os.environ['QUIET']], input=(mix - speech).astype(np.float32).tobytes(), check=True)  # the same sound without anyone speaking, to put a voice on later
out = {'id': S['id'], 'lang': S.get('lang', 'hi'), 'follow': S.get('follow'), 'title': S['title'], 'open': S.get('open'), 'fiction': S.get('fiction', False), 'next': S.get('next'), 'parts': [{'id': 1, 'title': p['title'], 'audio': f'audio/{key}-1.mp3', 'dur': round(dur, 2), 'lines': L}]}
if 'art' in S: out['art'] = S['art']
if S.get('roman'): out['roman'] = True  # captions in English letters
open(f'{D}/story.{key}.js', 'w').write(f'// Written by make/build_reel.py. Do not edit.\n(window.STORIES ||= {{}})["{key}"] = {json.dumps(out, ensure_ascii=False)};\n'); print(key, round(dur, 1), 's', 'loudness before', I)
for l in L: print(l['s'], l['t'], l['e'], [b['t'] for b in l['b']])
