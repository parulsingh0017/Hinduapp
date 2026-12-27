"""Still pictures with a camera on them:  python stills.py <story.js> <pictures folder> <upscaler.pth> <out folder> [times,...]
A quick, cheap version for testing a story. Each shot pushes in, drifts a little, and cuts closer on its second line. Writes one 1080x1920 jpg per frame."""
import sys, os, re, json, glob, cv2, numpy as np, torch
from spandrel import ModelLoader
js, D, esr, O = sys.argv[1:5]; P = json.loads(re.search(r'\] = (\{.*\});', open(js).read()).group(1))['parts'][0]; os.makedirs(O, exist_ok=True); torch.set_num_threads(4); W, H = 1080, 1920
net = ModelLoader(device='cpu').load_from_file(esr).model.eval()
newest = lambda name: sorted(glob.glob(f'{D}/{name}-[0-9]*.png'))[-1]  # a redrawn picture replaces the older one
def big(f, w=1512):  # sharp enough to push into
    a = cv2.imread(f); x = torch.from_numpy(a[..., ::-1].copy()).permute(2, 0, 1)[None].float() / 255
    with torch.no_grad(): y = net(x)[0].permute(1, 2, 0).clamp(0, 1).numpy()[..., ::-1] * 255
    h = w * 16 // 9; return (.65 * cv2.resize(y, (w, h), interpolation=cv2.INTER_AREA) + .35 * cv2.resize(a, (w, h), interpolation=cv2.INTER_CUBIC)).clip(0, 255).astype(np.uint8)
def printed(photo, table):  # the photograph itself, lying on the table
    t = cv2.GaussianBlur(table, (0, 0), 24) * .5; h, w = t.shape[:2]; pw, ph = int(w * .74), int(w * .74 * 1.3); q = photo[int(.06 * h):, :]; q = cv2.resize(q[:int(q.shape[1] * 1.3)], (pw, ph), interpolation=cv2.INTER_AREA); b = 34
    c = np.full((ph + 2 * b, pw + 2 * b, 3), (228, 238, 244), np.uint8); c[b:-b, b:-b] = q; M = cv2.getRotationMatrix2D((c.shape[1] / 2, c.shape[0] / 2), 3, 1); M[:, 2] += [w / 2 - c.shape[1] / 2, h * .42 - c.shape[0] / 2]
    k = cv2.warpAffine(c, M, (w, h), flags=cv2.INTER_CUBIC); m = cv2.warpAffine(np.ones(c.shape[:2], np.float32), M, (w, h)); s = cv2.GaussianBlur(np.roll(m, 26, 0), (0, 0), 26)[..., None]; m = m[..., None]; return (t * (1 - .7 * s) * (1 - m) + k * m).clip(0, 255).astype(np.uint8)
CAM = {'shout': [(0, 1.0, 1.1, .5, .34), (1, 1.22, 1.36, .5, .32)], 'party': [(0, 1.0, 1.08, .5, .45), (1, 1.3, 1.42, .5, .42)], 'ask': [(0, 1.0, 1.06, .5, .35), (1, 1.12, 1.24, .5, .32)], 'hush': [(0, 1.05, 1.1, .5, .55), (1, 1.2, 1.3, .5, .32)],
       'out': [(0, 1.0, 1.05, .5, .4), (1, 1.2, 1.32, .5, .32)], 'photo': [(0, 1.02, 1.3, .56, .6)], 'degree': [(0, 1.0, 1.06, .5, .42), (1, 1.18, 1.34, .62, .36)], 'other': [(0, 1.0, 1.06, .5, .35), (1, 1.2, 1.4, .5, .32)], 'turn': [(0, 1.0, 1.12, .5, .4)], 'knew': [(0, 1.0, 1.08, .5, .35), (1, 1.18, 1.42, .5, .32)]}  # beat, zoom from-to, the point it pushes towards
shots = []
for i, l in enumerate(P['lines']):
    for b, z0, z1, x, y in CAM[l['s']]: shots.append((0 if not shots else l['b'][min(b, len(l['b']) - 1)]['t'] - (.1 if b else .18), l['s'], z0, z1, x, y))
ends = [s[0] for s in shots[1:]] + [P['dur']]; pic = {}; n = round(P['dur'] * 30); todo = [round(float(t) * 30) for t in sys.argv[5].split(',')] if len(sys.argv) > 5 else range(n)
for f in todo:
    T = f / 30; k = max(i for i, s in enumerate(shots) if T >= s[0]); st, name, z0, z1, cx, cy = shots[k]; u = min(1, (T - st) / (ends[k] - st)); u = .7 * u + .3 * u * u * (3 - 2 * u)
    if name not in pic: pic = {name: big(newest(name))}; name == 'degree' and pic.update(degree=printed(pic[name], big(newest('photo'))))
    a = pic[name]; h, w = a.shape[:2]; punch = 1 + .05 * max(0, 1 - (T - st) / .14); z = (z0 + (z1 - z0) * u) * punch * W / w; j = 5 if name in ('shout', 'out') else 1.6
    sx = j * (np.sin(T * 1.9) + .6 * np.sin(T * 4.3 + 1) + (.5 * np.sin(T * 37) if j > 3 else 0)); sy = j * (np.sin(T * 2.3 + 2) + (.5 * np.sin(T * 43) if j > 3 else 0)); Z = z * w / W; ox = cx * W - cx * w * z + sx; oy = cy * H - cy * h * z + sy
    ox = min(0, max(W - w * z, ox)); oy = min(0, max(H - h * z, oy)); im = cv2.warpAffine(a, np.float32([[z, 0, ox], [0, z, oy]]), (W, H), flags=cv2.INTER_AREA if z < 1 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); cv2.imwrite(f'{O}/{f:05d}.jpg', im, [1, 93])
print('stills', len(list(todo)), 'frames')
