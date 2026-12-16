#!/usr/bin/env python3
"""
Import delivered artwork into the app.

    python3 scripts/import_assets.py <folder-or-zip-with-delivered-files> [--dry-run]

Files must be named as in docs/asset-pack/asset_manifest.csv (e.g. portrait-durga-1.jpg,
murti-ganesha-1.png). Each file is checked, resized to the size the app uses, murtis get
their plain background cut out if they have no transparency, and src/data/generated-assets.ts
is rewritten so the app uses everything that has arrived. Files not in the manifest are
listed and skipped. Needs Pillow and numpy.
"""
import csv
import os
import re
import shutil
import sys
import tempfile
import zipfile
from collections import deque

import numpy as np
from PIL import Image, ImageFilter, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANIFEST = os.path.join(ROOT, 'docs', 'asset-pack', 'asset_manifest.csv')
OUT = os.path.join(ROOT, 'assets', 'gen')
TS = os.path.join(ROOT, 'src', 'data', 'generated-assets.ts')

# app size (w, h) per group; murtis keep their aspect at this height
SIZE = {
    'portraits': (1200, 1600),
    'journeys': (1080, 1920),
    'wallpapers': (1080, 2340),
    'banners': (1600, 900),
    'puja-cards': (1200, 900),
    'licensed-darshan': (1600, 1000),
    'branding': (1024, 1024),
}
MURTI_H = 1600

# manifest names -> ids the app already uses
DEITY_ALIAS = {'radha-krishna': 'radha-krishna', 'sai-baba': 'sai-baba'}
JOURNEY_ID = {
    'hanuman-protection': 'hanuman-saath', 'maa-comfort': 'maa-ki-god', 'vrindavan-night': 'vrindavan-neend',
    'family-prayer': 'apno-ke-liye', 'kedarnath': 'kedarnath', 'gratitude': 'aabhar',
}
WEEKDAY = {'sunday': 0, 'monday': 1, 'tuesday': 2, 'wednesday': 3, 'thursday': 4, 'friday': 5, 'saturday': 6}
FESTIVAL_IDS = {
    'makar-sankranti': ['makar-sankranti'], 'mahashivratri': ['maha-shivaratri'], 'holi': ['holika-dahan', 'holi'],
    'ram-navami': ['ram-navami'], 'hanuman-jayanti': ['hanuman-jayanti'], 'raksha-bandhan': ['raksha-bandhan'],
    'janmashtami': ['janmashtami'], 'ganesh-chaturthi': ['ganesh-chaturthi'], 'navratri': ['navratri-chaitra', 'navratri-sharad'],
    'dussehra': ['dussehra'], 'karva-chauth': ['karwa-chauth'], 'diwali': ['diwali'],
}
PUJA_ID = {
    'rudrabhishek': 'rudrabhishek', 'hanuman-chola': 'hanuman-sindoor', 'ganesh-atharvashirsha': 'ganesh-sankashti',
    'lakshmi-archana': 'lakshmi-archana', 'shani-tailabhishek': 'shani-tel', 'satyanarayan-katha': 'satyanarayan-katha',
}


def cover(im, w, h, focus_y=0.3):
    """Scale to fill w x h, cropping the excess; vertical crop anchored at focus_y."""
    scale = max(w / im.width, h / im.height)
    nw, nh = round(im.width * scale), round(im.height * scale)
    im = im.resize((nw, nh), Image.LANCZOS)
    x = (nw - w) // 2
    y = int(max(0, min(nh - h, (nh - h) * focus_y)))
    return im.crop((x, y, x + w, y + h)), scale


def cut_background(im):
    """Plain or softly graded studio background: flood from the border through pixels that are low in colour
    and change only gradually from their neighbour, so a lighter top or vignette is followed while the murti's
    edges (sharp changes, or colour) stop the flood."""
    rgb = np.asarray(im.convert('RGB')).astype(np.int16)
    h, w, _ = rgb.shape
    sat = rgb.max(axis=2) - rgb.min(axis=2)
    lum = rgb.mean(axis=2)
    border = np.concatenate([lum[0], lum[-1], lum[:, 0], lum[:, -1]])
    low = (sat < 34) & (lum > np.percentile(border, 5) - 25)
    seen = np.zeros((h, w), bool)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if low[y, x] and not seen[y, x]:
                seen[y, x] = True
                q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if low[y, x] and not seen[y, x]:
                seen[y, x] = True
                q.append((y, x))
    while q:
        y, x = q.popleft()
        c = rgb[y, x]
        for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= ny < h and 0 <= nx < w and not seen[ny, nx] and low[ny, nx]:
                if np.abs(rgb[ny, nx] - c).max() <= 10:
                    seen[ny, nx] = True
                    q.append((ny, nx))
    alpha = Image.fromarray(np.where(seen, 0, 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.0))
    out = im.convert('RGBA')
    out.putalpha(alpha)
    return out, float(seen.mean())


def gather(src):
    if os.path.isfile(src) and src.lower().endswith('.zip'):
        tmp = tempfile.mkdtemp(prefix='assets-')
        with zipfile.ZipFile(src) as z:
            for n in z.namelist():
                base = os.path.basename(n)
                if base and not n.endswith('/') and '..' not in n:
                    with z.open(n) as f, open(os.path.join(tmp, base), 'wb') as o:
                        shutil.copyfileobj(f, o)
        src = tmp
    files = {}
    for dirpath, _, names in os.walk(src):
        for n in names:
            files[n.lower()] = os.path.join(dirpath, n)
    return files


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    if sys.argv[1] == '--map-only':
        write_ts()
        return
    dry = '--dry-run' in sys.argv
    files = gather(sys.argv[1])
    rows = list(csv.DictReader(open(MANIFEST)))
    by_name = {}
    for r in rows:
        stem = os.path.splitext(r['filename'])[0].lower()
        by_name[stem] = r
    report, unknown = [], []
    for lname, path in sorted(files.items()):
        stem, ext = os.path.splitext(lname)
        if ext not in ('.jpg', '.jpeg', '.png', '.webp'):
            continue
        r = by_name.get(stem)
        if not r:
            unknown.append(os.path.basename(path))
            continue
        g = r['group']
        im = ImageOps.exif_transpose(Image.open(path))
        notes = []
        os.makedirs(os.path.join(OUT, g), exist_ok=True)
        if g == 'murtis':
            has_alpha = im.mode in ('RGBA', 'LA') and np.asarray(im.getchannel('A')).min() < 250
            if not has_alpha:
                im, frac = cut_background(im)
                notes.append(f'background cut out ({frac:.0%} removed)')
                if frac < 0.15 or frac > 0.9:
                    notes.append('CHECK: cut-out looks wrong, use a real transparent PNG')
            im = im.convert('RGBA')
            bbox = im.getchannel('A').point(lambda a: 255 if a > 20 else 0).getbbox()
            if bbox:
                im = im.crop(bbox)
            scale = MURTI_H / im.height
            if scale > 1.6:
                notes.append(f'upscaled {scale:.1f}x: may look soft')
            im = im.resize((round(im.width * scale), MURTI_H), Image.LANCZOS)
            dest = os.path.join(OUT, g, stem + '.png')
            if not dry:
                im.save(dest, optimize=True)
        else:
            w, h = SIZE[g]
            focus = 0.25 if g in ('portraits', 'wallpapers', 'journeys') else 0.5
            out, scale = cover(im.convert('RGB'), w, h, focus)
            if scale > 1.6:
                notes.append(f'upscaled {scale:.1f}x: may look soft')
            ar_in, ar_out = im.width / im.height, w / h
            if abs(ar_in - ar_out) / ar_out > 0.2:
                notes.append(f'aspect {im.width}x{im.height} cropped to {w}x{h}')
            dest = os.path.join(OUT, g, stem + '.jpg')
            if not dry:
                out.save(dest, quality=85, optimize=True, progressive=True)
        report.append((g, os.path.basename(path), '; '.join(notes) or 'ok'))
    if not dry:
        write_ts()
    for g, n, note in report:
        print(f'{g:16} {n:40} {note}')
    if unknown:
        print('\nNot in the manifest (skipped):', ', '.join(unknown))
    present = set()
    for dirpath, _, names in os.walk(OUT):
        present |= {os.path.splitext(n)[0].lower() for n in names}
    missing = [r['filename'] for r in rows if os.path.splitext(r['filename'])[0].lower() not in present and r['group'] != 'licensed-darshan']
    print(f'\n{len(report)} imported now; {len(missing)} generated assets still to come.')


def write_ts():
    def entries(group, keyfn, ext):
        out = {}
        d = os.path.join(OUT, group)
        if not os.path.isdir(d):
            return out
        for n in sorted(os.listdir(d)):
            if not n.endswith(ext):
                continue
            stem = n[: -len(ext)]
            key = keyfn(stem)
            if key is not None:
                out.setdefault(key, []).append(f"require('../../assets/gen/{group}/{n}')")
        return out

    def strip(prefix, stem):
        return re.sub(r'-\d+$', '', stem[len(prefix):])

    portraits = entries('portraits', lambda s: DEITY_ALIAS.get(strip('portrait-', s), strip('portrait-', s)), '.jpg')
    murtis = entries('murtis', lambda s: strip('murti-', s), '.png')
    journeys = entries('journeys', lambda s: JOURNEY_ID.get(strip('journey-', s)), '.jpg')
    walls = entries('wallpapers', lambda s: strip('wallpaper-', s), '.jpg')
    banners = entries('banners', lambda s: strip('banner-', s), '.jpg')
    pujas = entries('puja-cards', lambda s: PUJA_ID.get(strip('puja-', s)), '.jpg')
    darshan = entries('licensed-darshan', lambda s: strip('darshan-', s), '.jpg')

    def obj(d, single=True):
        lines = [f"  '{k}': {v[0] if single else '[' + ', '.join(v) + ']'}," for k, v in sorted(d.items())]
        return '{\n' + '\n'.join(lines) + '\n}' if lines else '{}'

    weekday = {str(WEEKDAY[k]): v for k, v in banners.items() if k in WEEKDAY}
    festival = {}
    for k, v in banners.items():
        for fid in FESTIVAL_IDS.get(k, []):
            festival[fid] = v
    ts = f"""// Written by scripts/import_assets.py. Do not edit by hand: re-run the script.
type Map = Record<string, number>;

/** Commissioned deity portraits (3:4), by deity id. */
export const GEN_PORTRAITS: Map = {obj(portraits)};
/** Transparent murti cut-outs for the 3D altar, by deity id. */
export const GEN_MURTIS: Map = {obj(murtis)};
/** Guided journey scenes, by meditation id. */
export const GEN_JOURNEYS: Map = {obj(journeys)};
/** Lock-screen wallpapers, several per deity id. */
export const GEN_WALLPAPERS: Record<string, number[]> = {obj(walls, single=False)};
/** Weekday vrat banners, by weekday (0 = Sunday). */
export const GEN_VRAT_BANNERS: Map = {obj(weekday)};
/** Festival banners, by festival id. */
export const GEN_FESTIVAL_BANNERS: Map = {obj(festival)};
/** Puja cards, by puja id. */
export const GEN_PUJA_CARDS: Map = {obj(pujas)};
/** Licensed darshan photos, by temple slug. */
export const GEN_DARSHAN: Map = {obj(darshan)};
"""
    open(TS, 'w').write(ts)


if __name__ == '__main__':
    main()
