"""python cut.py <story.js> <folder of moving shots> <small video upscaler .pth> <out folder>     Cuts the moving shots to the narration: one 1080x1920 picture per frame of the reel.
Each shot is a stretch of a clip played over a stretch of the voice. In-between frames are worked out from how things move, so nothing steps. film.js then adds the lipstick, petals, grain and captions."""
import glob, json, os, re, sys, numpy as np, cv2, torch
from spandrel import ModelLoader
from concurrent.futures import ThreadPoolExecutor
js, clips, esr, out = sys.argv[1:5]; FPS = 30; os.makedirs(out, exist_ok=True); torch.set_num_threads(4)
P = json.loads(re.search(r'\] = (.*);', open(js).read()).group(1))['parts'][0]; L = {l['s']: l for l in P['lines']}
at = lambda s, k=0: 0 if s == P['lines'][0]['s'] and not k else L[s]['b'][k]['t'] - (.2 if not k else .1)
# start, clip, first and last frame of it, zoom from-to, the point it zooms on, and whether it plays there and back
A = [l for l in P['lines'] if l['s'] == 'father']; second = lambda k: A[1]['b'][k]['t'] - .15
AGAIN = [(0, 'run', 14, 59, 1.08, 1.12, (.5, .3), 0), (at('recap', 1), 'calm', 5, 17, 1.15, 1.25, (.45, .28), 1), (at('recap', 2), 'calm', 5, 17, 1.0, 1.0, (.5, .5), 1), (at('shout'), 'shout', 30, 54, 1.0, 1.12, (.5, .3), 0), (at('hush'), 'stir', 20, 60, 1.0, 1.08, (.5, .35), 0),
         (at('answer'), 'answer', 8, 22, 1.0, 1.05, (.5, .3), 0), (at('answer', 1), 'answer', 29, 44, 1.18, 1.3, (.47, .28), 0), (A[0]['b'][0]['t'] - .2, 'father', 5, 12, 1.0, 1.08, (.5, .3), 1), (second(0), 'father', 20, 60, 1.12, 1.25, (.5, .25), 0), (at('again'), 'stir', 40, 60, 1.3, 1.42, (.5, .2), 0), (at('list'), 'shout', 5, 11, 1.0, 1.0, (.5, .5), 1), (at('list', 2), 'shop', 5, 50, 1.05, 1.25, (.4, .35), 0),
         (at('wrong'), 'wrong', 3, 45, 1.0, 1.1, (.5, .3), 0), (at('sold'), 'sold', 20, 60, 1.0, 1.14, (.5, .25), 0), (at('phone'), 'sold', 48, 60, 1.3, 1.36, (.5, .22), 0), (at('phone', 1), 'station', 5, 18, 1.0, 1.05, (.5, .3), 0), (at('deal'), 'station', 18, 58, 1.3, 1.42, (.5, .22), 0),
         (at('train'), 'train', 5, 60, 1.25, 1.45, (.55, .25), 0), (at('next'), 'sold', 30, 60, 1.3, 1.42, (.5, .22), 0)] if 'recap' in L else None  # Part 2 with four voices and a one-line recap
H = (.5, .3)
PART3 = [(0, 'train', 5, 40, 1.15, 1.25, (.55, .25), 0), (at('leave', 1), 'chase', 1, 26, 1.0, 1.05, H, 0), (at('stop'), 'chase', 24, 44, 1.05, 1.12, H, 0), (at('stop', 1) + .5, 'train', 3, 12, 1.3, 1.36, (.55, .25), 1), (at('know'), 'train', 12, 60, 1.3, 1.45, (.55, .25), 0), (at('slip'), 'slip', 5, 60, 1.0, 1.15, (.5, .35), 0), (at('slip', 1) + 1.5, 'bare', 5, 60, 1.0, 1.15, H, 0), (at('month', 1), 'types', 5, 50, 1.0, 1.1, H, 0), (at('month', 2), 'reads', 5, 60, 1.0, 1.12, H, 0),
         (at('dhol'), 'dhol', 5, 60, 1.0, 1.1, (.5, .4), 0), (at('where'), 'where', 5, 45, 1.0, 1.08, H, 0), (at('iam'), 'plays', 5, 60, 1.0, 1.12, H, 0), (at('smile'), 'smile', 5, 60, 1.0, 1.15, H, 0), (at('behind'), 'sorry', 5, 30, 1.0, 1.05, (.5, .5), 0), (at('mine'), 'too', 3, 60, 1.0, 1.12, H, 0), (at('sorry'), 'sorry', 28, 60, 1.15, 1.3, (.3, .3), 0),
         (at('cond'), 'cond', 3, 45, 1.0, 1.1, H, 0), (at('barat'), 'cond', 40, 60, 1.2, 1.25, H, 0), (at('barat', 1), 'barat', 5, 60, 1.0, 1.1, (.5, .4), 0), (P['dur'] - 1.5, 'joy', 5, 45, 1.0, 1.08, H, 0)] if 'barat' in L else None
WED = [(0, 'caught', 6, 30, 1.0, 1.06, (.6, .35), 0), (at('caught', 2), 'caught', 30, 60, 1.25, 1.4, (.6, .35), 0), (at('hid'), 'shock', 6, 60, 1.0, 1.15, H, 0), (at('suspect'), 'suspect', 4, 27, 1.1, 1.3, (.4, .25), 0), (at('tie'), 'tie', 4, 15, 1.0, 1.06, (.5, .5), 0), (at('happy'), 'tie', 16, 60, 1.15, 1.28, H, 0),
       (at('cant'), 'cant', 5, 8, 1.1, 1.35, H, 1), (at('tell'), 'tell', 6, 46, 1.0, 1.12, H, 0), (at('calm'), 'groom', 4, 6, 1.0, 1.08, H, 1), (at('groom'), 'groom', 7, 60, 1.2, 1.4, H, 0)] if {'hid', 'caught', 'tie', 'calm'} <= set(L) else None  # Ten Minutes Before, Part 1
WED2 = [(0, 'veil', 5, 24, 1.0, 1.15, H, 0), (at('veil', 2) - .1, 'aisle', 6, 60, 1.0, 1.15, H, 0), (at('priest'), 'priest', 30, 60, 1.0, 1.12, H, 0), (at('object'), 'object', 6, 25, 1.0, 1.1, (.5, .35), 0), (at('told'), 'object', 31, 60, 1.3, 1.45, (.5, .35), 0),
        (at('guests'), 'guests', 10, 32, 1.1, 1.3, (.45, .25), 0), (at('stood'), 'dad', 5, 9, 1.0, 1.06, H, 1), (at('dad'), 'dad', 18, 36, 1.1, 1.25, H, 0), (at('perfect'), 'dad', 36, 60, 1.25, 1.45, H, 0), (at('too'), 'veil', 30, 60, 1.15, 1.35, H, 0),
        (at('ring'), 'object', 6, 25, 2.5, 2.7, (.98, .28), 1), (at('ring', 1), 'dad', 6, 16, 1.6, 1.7, (.35, .6), 0), (at('arm'), 'arm', 5, 58, 1.0, 1.12, (.5, .25), 0), (at('arm', 2), 'leave', 6, 60, 1.0, 1.1, H, 0)] if {'priest', 'perfect', 'ring'} <= {l['s'] for l in P['lines']} else None
LOOP = [(0, 'groom', 7, 60, 1.2, 1.35, H, 0), (at('caught'), 'caught', 6, 40, 1.0, 1.05, (.6, .35), 0), (at('caught', 1), 'shock', 8, 32, 1.1, 1.2, H, 0), (at('caught', 2), 'caught', 6, 34, 1.55, 1.75, (.78, .2), 0),
        (at('suspect'), 'suspect', 4, 16, 1.0, 1.06, (.4, .25), 0), (at('suspect', 1), 'suspect', 15, 27, 1.35, 1.45, (.4, .25), 0), (at('suspect', 1) + 1.1, 'shock', 30, 54, 1.25, 1.4, H, 0), (at('tie'), 'tie', 4, 28, 1.0, 1.08, H, 0), (at('happy'), 'tie', 28, 60, 1.15, 1.3, H, 0),
        (at('cant'), 'cant', 4, 9, 1.1, 1.45, H, 1), (at('tell'), 'tell', 6, 46, 1.0, 1.15, H, 0), (at('calm'), 'groom', 4, 6, 1.0, 1.04, H, 1), (at('calm', 1), 'groom', 5, 7, 1.1, 1.2, H, 0)] if P['lines'][0]['s'] == 'groom' else None  # played at the speed it was acted, a new picture every second or two, and the last one is the first one
CUT = LOOP if LOOP else PART3 if PART3 else WED if WED else WED2 if WED2 else AGAIN or [(0, 'shout', 33, 54, 1.0, 1.12, (.5, .3), 0), (at('hush'), 'stir', 20, 60, 1.0, 1.08, (.5, .35), 0), (at('answer'), 'answer', 8, 44, 1.0, 1.08, (.5, .3), 0),
       (A[0]['b'][0]['t'] - .2 if A else 0, 'father', 5, 12, 1.0, 1.08, (.5, .3), 1), (second(0), 'father', 20, 60, 1.12, 1.25, (.5, .25), 0), (at('again'), 'shout', 5, 11, 1.0, 1.15, (.5, .5), 1), (at('list', 2), 'shop', 5, 50, 1.05, 1.25, (.4, .35), 0),
       (at('sold'), 'sold', 9, 60, 1.0, 1.14, (.5, .25), 0), (at('phone'), 'station', 5, 55, 1.1, 1.24, (.5, .25), 0), (at('train'), 'train', 5, 60, 1.25, 1.45, (.55, .25), 0), (at('next'), 'sold', 30, 60, 1.3, 1.45, (.5, .22), 0)] if 'shout' in L else [(at('left'), 'left', 5, 60, 1.0, 1.1, (.5, .3), 0), (at('stir'), 'stir', 5, 40, 1.0, 1.06, (.5, .4), 0), (at('stir', 1), 'calm', 5, 17, 1.2, 1.34, (.45, .28), 1),
       (at('call'), 'call', 5, 20, 1.0, 1.05, (.5, .35), 0), (at('call', 2), 'call', 20, 60, 1.28, 1.36, (.45, .25), 0), (at('gossip'), 'gossip', 6, 34, 1.0, 1.06, (.5, .35), 0),
       (at('doubt'), 'doubt', 5, 60, 1.0, 1.12, (.5, .4), 0), (at('enter'), 'enter', 5, 33, 1.0, 1.08, (.6, .35), 0), (at('mehndi'), 'enter', 56, 60, 1.12, 1.45, (.45, .62), 1),
       (at('mirror'), 'mirror', 5, 14, 1.0, 1.08, (.6, .35), 1), (at('paper'), 'paper', 5, 60, 1.0, 1.08, (.5, .5), 0), (at('open'), 'open', 5, 40, 1.0, 1.1, (.5, .35), 0),
       (at('mother'), 'open', 30, 46, 1.4, 1.5, (.45, .25), 0), (at('mother', 1), 'mother', 5, 60, 1.0, 1.0, (.5, .3), 0)]
net = ModelLoader(device='cpu').load_from_file(esr).model.eval(); cache = {}
BLUE = {'call': 1, 'calm': .4, 'mother': .4, 'gossip': .55, 'doubt': .6, 'left': .4}  # how far down the picture to look
EYES = {'types': (330, 720, 570, 790, 80), 'answer': (300, 830, 400, 640, 38), 'wrong': (330, 850, 350, 680, 66)}  # a small box where the clothes or the train share the colour
def brown(im, name):  # the movement sometimes turns brown eyes blue: turn them back
    n = int(1920 * BLUE.get(name, 0))
    if name in EYES:
        x0, x1, y0, y1, lo = EYES[name]; im[y0:y1, x0:x1] = tint(im[y0:y1, x0:x1], lo); return im
    if not n: return im
    im[:n] = tint(im[:n], 80); return im
def tint(a, lo):
    h, s, v = [c.astype(np.float32) for c in cv2.split(cv2.cvtColor(a, cv2.COLOR_BGR2HSV))]; m = np.clip((s - 40) / 40, 0, 1) * np.clip((h - lo) / 6, 0, 1) * np.clip((119 - h) / 5, 0, 1)
    m = cv2.GaussianBlur(m, (0, 0), 1.5)[..., None]; return (a * (1 - m) + (v * .55)[..., None] * np.float32([.38, .58, .95]) * m).clip(0, 255).astype(np.uint8)
def big(name, k):  # one frame of a clip, sharpened
    if (name, k) not in cache:
        im = cv2.imread(f'{clips}/{name}/{k:03d}.png'); f = f'{clips}/{name}/big{k:03d}.jpg'
        if not os.path.exists(f):
            with torch.no_grad(): y = net(torch.from_numpy(im[:, :, ::-1].copy()).permute(2, 0, 1)[None].float() / 255)[0].permute(1, 2, 0).clamp(0, 1).numpy()[:, :, ::-1]
            y = cv2.resize((y * 255).astype(np.uint8), (1080, 1920), interpolation=cv2.INTER_AREA); cv2.imwrite(f, brown(cv2.addWeighted(y, .8, cv2.resize(im, (1080, 1920), interpolation=cv2.INTER_CUBIC), .2, 0), name), [cv2.IMWRITE_JPEG_QUALITY, 95])
        cache[name, k] = cv2.imread(f)
        for old in list(cache)[:-6]: del cache[old]
    return cache[name, k]
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); GX, GY = np.meshgrid(np.arange(1080, dtype=np.float32), np.arange(1920, dtype=np.float32)); flows = {}
def flow(name, k):
    if (name, k) not in flows:
        a, b = [cv2.cvtColor(cv2.resize(big(name, j), (540, 960), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY) for j in (k, k + 1)]; up = lambda f: cv2.resize(cv2.GaussianBlur(f, (0, 0), 2), (1080, 1920)) * 2
        flows.clear(); flows[name, k] = up(dis.calc(a, b, None)), up(dis.calc(b, a, None))
    return flows[name, k]
def between(name, x):  # the picture at a fractional frame number
    x = float(x); k = int(x); u = x - k
    if u < .04: return big(name, k)
    if u > .96: return big(name, k + 1)
    a, b = big(name, k), big(name, k + 1); f, r = flow(name, k)
    p = cv2.remap(a, GX - u * f[..., 0], GY - u * f[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); q = cv2.remap(b, GX - (1 - u) * r[..., 0], GY - (1 - u) * r[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return cv2.addWeighted(p, 1 - u, q, u, 0)
# Mouths: a speaking shot moves on while the voice is speaking and almost stops when it pauses, so nobody talks through a silence
TALK = {'left', 'doubt', 'call', 'gossip', 'shout', 'father', 'sold', 'answer', 'station', 'wrong', 'chase', 'too', 'sorry', 'cond', 'where', 'suspect', 'tie', 'groom', 'priest', 'object', 'dad', 'veil'}; VOICE = os.environ.get('VOICE'); heard = np.load(VOICE) if VOICE else None  # how loud the voice alone is, 100 times a second
def talk(name, a, b, st, en, T):
    if heard is None: return a + (b - a) * min(1, (T - st) / (en - st))
    seg = heard[int(st * 100):int(en * 100) + 1]; w = np.convolve(np.pad((seg > heard.max() * .06).astype(float), 5, mode='edge'), np.ones(11) / 11, 'valid') * .92 + .08; c = np.cumsum(w); rate = min((b - a) / c[-1], 24 / 100)  # never faster than it was acted
    return a + rate * c[min(len(c) - 1, int((T - st) * 100))]
N = round(P['dur'] * FPS); only = [round(float(t) * FPS) for t in sys.argv[5].split(',')] if len(sys.argv) > 5 else range(N); pool = ThreadPoolExecutor(3); jobs = []
for n in only:
    T = n / FPS; i = max(j for j, c in enumerate(CUT) if T >= c[0] - 1e-6); st, name, a, b, z0, z1, c, back = CUT[i]; en = CUT[i + 1][0] if i + 1 < len(CUT) else P['dur']; u = min(1, (T - st) / (en - st))
    if name == 'mother': u = min(1, (T - st) / (en - st - .3)) ** .8   # she keeps coming, right up to the last word
    if name in TALK and not back: x = talk(name, a, b, st, en, T)
    else: x = a + (b - a) * ((1 - np.cos(u * 4 * np.pi)) / 2 if back else u)
    im = between(name, x); z = z0 + (z1 - z0) * (u * u * (3 - 2 * u))
    M = np.float32([[z, 0, c[0] * 1080 * (1 - z)], [0, z, c[1] * 1920 * (1 - z)]]); im = cv2.warpAffine(im, M, (1080, 1920), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    jobs.append(pool.submit(cv2.imwrite, f'{out}/{n:05d}.jpg', im, [cv2.IMWRITE_JPEG_QUALITY, 92])); jobs = jobs[-1:] if len(jobs) > 40 and not [j.result() for j in jobs[:-1]].count(False) else jobs
pool.shutdown(); print('cut', len(list(only)), 'frames')
