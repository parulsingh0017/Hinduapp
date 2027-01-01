"""python film.py <pictures> <out.mp4> <soundtrack.wav> <folder of words>     The film without voices: clay pictures moved on twos (12 a second), like real stop motion. The mehndi is lifted off the skin and put back a little at a time."""
import json, os, subprocess, sys, numpy as np, cv2
src, out, wav, text = sys.argv[1:]; W, H, FPS = 1080, 1920, 12; rng = np.random.default_rng(3)
ease = lambda x: (lambda c: c * c * (3 - 2 * c))(min(1, max(0, x)))
pic = lambda n: cv2.resize(cv2.imread(f'{src}/{n}.png'), (W, H), interpolation=cv2.INTER_LANCZOS4)
Y, X = np.mgrid[0:H, 0:W].astype(np.float32); X /= W; Y /= H


def lift(a, boxes, dark=.62):
    """The picture without its mehndi, and where the mehndi was."""
    L = cv2.cvtColor(a, cv2.COLOR_BGR2LAB)[..., 0].astype(int); b = a.astype(int); M = np.zeros((H, W), np.uint8)
    for x0, y0, x1, y1 in boxes:
        s = np.s_[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)]; skin = (b[s][..., 2] > b[s][..., 0] + 25) & (L[s] > 125)
        M[s] = (L[s] < np.median(L[s][skin]) * dark) & (b[s][..., 2] > b[s][..., 1] + 12)
    M = cv2.dilate(cv2.morphologyEx(M, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), np.ones((13, 13), np.uint8))
    small = cv2.inpaint(cv2.resize(a, (W // 2, H // 2)), cv2.resize(M, (W // 2, H // 2), interpolation=cv2.INTER_NEAREST), 7, cv2.INPAINT_TELEA)
    soft = cv2.GaussianBlur(M.astype(np.float32), (0, 0), 2)[..., None]; return a * (1 - soft) + cv2.resize(small, (W, H)) * soft


def reveal(clean, full, when, k): return clean + (full - clean) * np.clip((k - when) / .04, 0, 1)[..., None]
def spin(cx, cy, turns=1): return ((np.arctan2((Y - cy) * 1.78, X - cx) / 6.2832 + .25) % 1 * turns)
def sway(a, spots, n):
    """Each spot leans a little every few pictures, the way a hand nudges a puppet."""
    dx, dy = np.zeros_like(X), np.zeros_like(X)
    for i, (cx, cy, r, d) in enumerate(spots):
        g = np.exp(-(((X - cx) / r) ** 2 + ((Y - cy) * 1.78 / r) ** 2)); q = np.random.default_rng(i * 97 + n // 2 + 5).uniform(-1, 1, 2); dx += g * d * q[0]; dy += g * d * .6 * q[1]
    return cv2.remap(a.astype(np.float32), X * W + dx * W, Y * H + dy * H, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
def cam(a, z, c, dx=0, dy=0): return cv2.warpAffine(a.astype(np.float32), np.float32([[z, 0, c[0] * W * (1 - z) + dx], [0, z, c[1] * H * (1 - z) + dy]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
def water(a, box, n, amp=7):
    x0, y0, x1, y1 = box; g = np.clip(np.minimum(np.minimum(X - x0, x1 - X) / .03, np.minimum(Y - y0, y1 - Y) / .03), 0, 1); t = n * 1.9
    return cv2.remap(a.astype(np.float32), X * W + g * amp * np.sin(Y * 70 - t), Y * H + g * amp * 1.5 * np.sin(Y * 45 + X * 30 - t * 1.3), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)



def bird():
    """The clay bird cut out of its white background: body and wings apart, so that the wings can beat."""
    a = pic('flap'); m = ((a.max(2).astype(int) - a.min(2) > 24) | (a.max(2) < 75)).astype(np.uint8); _, lab, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)))
    m = cv2.GaussianBlur(cv2.erode((lab == 1 + st[1:, 4].argmax()).astype(np.float32), np.ones((5, 5))), (0, 0), 1.2); w = np.zeros((H, W), np.float32)
    for poly in ([(.1, .22), (.25, .22), (.62, .505), (.5, .54), (.27, .475), (.1, .36)], [(.53, .47), (.62, .3), (.75, .24), (.9, .22), (.9, .36), (.77, .487), (.6, .495)]): cv2.fillPoly(w, [np.int32(np.float32(poly) * (W, H))], 1)
    w = cv2.GaussianBlur(w, (0, 0), 2); return np.dstack([a, m * (1 - w * (Y < .48))]).astype(np.float32), np.dstack([a, m * w]).astype(np.float32)


def fly(a, k, n):
    """Up from her palm, past us and out of the picture."""
    u = min(1, k * 1.9); x, y, z = .69 + .2 * u * u + .28 * u ** 4, .53 - .62 * u ** 1.3, .1 + .32 * u; a = a.copy(); beat = (1, .45, -.55, -.1)[n % 4]
    if u >= 1: return a
    for layer, f in ((BODY, 1), (WINGS, beat)):
        M = np.float32([[z, 0, x * W - z * .56 * W], [0, z * f, y * H - z * f * .5 * H]]); q = cv2.warpAffine(layer, M, (W, H), flags=cv2.INTER_AREA); o = q[..., 3:]; a = a * (1 - o) + q[..., :3] * o
    return a


BODY, WINGS = bird()
first, climb = pic('first').astype(np.float32), pic('climb').astype(np.float32)
first0 = lift(first.astype(np.uint8), [(.44, .69, .59, .79)]); climb0 = lift(climb.astype(np.uint8), [(.12, .35, .21, .405), (.14, .446, .215, .5), (.81, .328, .915, .386), (.842, .424, .908, .492)])
petals = np.minimum(np.floor(spin(.533, .741) * 8) / 8, 1) * .8 + .1
vines = np.where(Y < .415, np.hypot(X - np.where(X < .5, .167, .862), (Y - np.where(X < .5, .378, .357)) * 1.78) / .06 * .45, .5 + (Y - .42) / .08 * .45)
S = {k: pic(k).astype(np.float32) for k in ('whisper', 'cuffs', 'three', 'wash', 'draw', 'sky')}
SCENES = [(3.6, lambda k, n: cam(reveal(first0, first, petals, k * 1.5 - .15), 1 + .5 * ease(k * 1.1), (.53, .72))),
          (2.6, lambda k, n: cam(sway(S['whisper'], [(.36, .40, .12, .012), (.55, .40, .11, .012), (.72, .40, .11, .012)], n), 1 + .55 * k, (.53, .36))),
          (3.8, lambda k, n: cam(reveal(climb0, climb, vines, k * 1.35 - .1), 1 + .12 * ease(k), (.52, .3), *(rng.uniform(-3, 3, 2) * (k > .5)))),
          (3.0, lambda k, n: cam(S['cuffs'], 1.35 - .3 * ease(k * 5) + .1 * k, (.5, .5), *(rng.uniform(-14, 14, 2) * max(0, 1 - k * 6)))),
          (4.6, lambda k, n: cam(S['three'], 2.0 - .95 * ease((k - .62) / .3), (.02 + .96 * ease(k / .55), .62))),
          (4.0, lambda k, n: cam(water(S['wash'], WATER, n), 1 + .3 * ease(k), (.5, .62))),
          (3.6, lambda k, n: cam(reveal(DRAW0, S['draw'], DRAWN, k * 1.4 - .12), 1 + .6 * ease(k * 1.2), DRAWC)),
          (4.8, lambda k, n: cam(fly(S['sky'], k, n), 1.35 - .35 * ease(k * 2.2), (.6, .55)))]
WATER = (.5, .1, .74, .5)
DRAWC, DRAWBOX = (.58, .76), (.52, .727, .68, .78)
if __name__ == '__main__':
    DRAW0 = lift(S['draw'].astype(np.uint8), [DRAWBOX]); DRAWN = (X - DRAWBOX[0]) / (DRAWBOX[2] - DRAWBOX[0]) * .9
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', wav, '-r', '30', '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '20', '-maxrate', '5M', '-bufsize', '10M', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    WORDS = [(w['a'], w['b'], cv2.imread(f'{text}/{i}.png', cv2.IMREAD_UNCHANGED).astype(np.float32)) for i, w in enumerate(json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/words.json')))]; T = 0
    for d, f in SCENES:
        N = round(d * FPS)
        for n in range(N):
            a = f(n / (N - 1), n) * (1 + rng.uniform(-.012, .012))
            for t0, t1, w in WORDS:
                if t0 <= T < t1: o = w[..., 3:] / 255 * ease((T - t0 + .1) / .25) * ease((t1 - T) / .15); a = a * (1 - o) + w[..., :3] * o
            T += 1 / FPS
            p.stdin.write(np.clip(a, 0, 255).astype(np.uint8).tobytes())
    p.stdin.close(); sys.exit(p.wait())
