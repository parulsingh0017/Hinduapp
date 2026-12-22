"""
Measures the frames reel_check.ts rendered and says what a director would send back. See reel_check.ts.

    python3 reel_check.py <check dir> [music.wav]

Each line is ok, maybe (look at it) or FIX (fix before posting).
"""
import json
import os
import sys
import wave

import numpy as np
from PIL import Image

check, music = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else "")
meta = json.load(open(os.path.join(check, "meta.json")))
reel, times, spots, step = meta["reel"], meta["times"], meta["spots"], meta["step"]
S = 0.25  # the frames are quarter size
frames = [np.asarray(Image.open(os.path.join(check, "frames", f"{i:04d}.jpg")).convert("L"), dtype=np.float32) for i in range(len(times))]
H, W = frames[0].shape
yy, xx = np.mgrid[0:H, 0:W]
end_start = next((r["start"] for r in reel["runs"] if r["scene"] == "end"), reel["duration"])
scene_at = lambda t: next((r["scene"] for r in reel["runs"] if r["start"] <= t < r["end"]), "end")
ok, maybe, fix = [], [], []

# Frame one: worth stopping for. Not dark, and with a lit place to look.
f0 = frames[0]
if f0.mean() < 45:
    fix.append(f"FIRST FRAME TOO DARK  mean brightness {f0.mean():.0f}/255: frame one is the thumbnail in the feed")
else:
    ok.append(f"first frame is lit (mean {f0.mean():.0f}/255)")

# Too dark or burnt out, anywhere before the end card.
cuts = [r["start"] for r in reel["runs"][1:]]
at_cut = lambda t: any(abs(t - c) < 0.35 for c in cuts)  # scene changes dip through dark on purpose
dark = [t for t, f in zip(times, frames) if t < end_start and f.mean() < 38 and not at_cut(t)]
burnt = [t for t, f in zip(times, frames) if t < end_start and (f > 250).mean() > 0.04]
(fix if dark else ok).append(f"TOO DARK at {', '.join(f'{t:.1f}' for t in dark[:8])} s" if dark else "no frame too dark")
(maybe if burnt else ok).append(f"BURNT OUT at {', '.join(f'{t:.1f}' for t in burnt[:8])} s" if burnt else "nothing burnt out")

# Light: the spot each scene names should be the brightest place, the world around it darker.
ratios = {}
for t, f, sp in zip(times, frames, spots):
    if not sp or t >= end_start:
        continue
    x, y, r = sp[0] * S, sp[1] * S, max(8, sp[2] * S)
    d = np.hypot(xx - x, yy - y)
    inner, outer = f[d < r * 0.55], f[d > r * 1.2]
    if inner.size > 50 and outer.size > 50:
        ratios.setdefault(scene_at(t), []).append(inner.mean() / max(1, outer.mean()))
for sc, rs in ratios.items():
    m = float(np.median(rs))
    line = f"light in '{sc}': the spot is {m:.2f}x as bright as the rest"
    (fix if m < 1.1 else maybe if m < 1.35 else ok).append(("NO FOCAL POINT  " if m < 1.1 else "WEAK FOCUS  " if m < 1.35 else "") + line)

# Instagram's own caption and buttons cover the bottom ~380 px of a reel: nothing that matters goes there.
SAFE = 1920 - 380
cap_y = reel.get("capY", {})
cap_lines = lambda text: max(1, -(-len(text) * 36 // 940))  # 74 px Devanagari: about 36 px a letter, 940 px a line
low = sorted({(round(l["start"], 1), l["text"]) for l in reel["lines"] if l.get("text") and (l.get("capY") or cap_y.get(l["scene"], 0)) - 46 + 90 * cap_lines(l["text"]) > SAFE})
(fix if low else ok).append("CAPTION UNDER INSTAGRAM'S BUTTONS  " + "; ".join(f"{t} s «{x}»" for t, x in low[:6]) if low else "every caption is clear of Instagram's buttons")
under = [t for t, sp in zip(times, spots) if sp and t < end_start and sp[1] > SAFE]
(maybe if under else ok).append(f"FOCUS UNDER THE BUTTONS  the bright spot sits in the bottom 380 px at {', '.join(f'{t:.1f}' for t in under[:6])} s" if under else "the bright spot stays above Instagram's buttons")

# Double exposures: two scenes showing at once at a cut.
dbl = [t for t, n in zip(times, meta.get("layers", [])) if n > 1]
(fix if dbl else ok).append("DOUBLE EXPOSURE  two scenes show at once at " + ", ".join(f"{t:.1f}" for t in dbl[:8]) + " s: fade out to dark, then in" if dbl else "scene changes never show two pictures at once")

# Dead stretches: nothing on screen changes for too long (narration alone doesn't hold small children).
diffs = [float(np.abs(frames[i + 1] - frames[i]).mean()) for i in range(len(frames) - 1)]
still, run0 = [], None
for i, d in enumerate(diffs):
    t = times[i]
    if d < 0.35 and t < end_start - 0.5:
        run0 = t if run0 is None else run0
    else:
        if run0 is not None and t - run0 >= 1.6:
            still.append((run0, t))
        run0 = None
(fix if still else ok).append("DEAD STRETCH  nothing moves " + ", ".join(f"{a:.1f}-{b:.1f} s" for a, b in still) if still else f"something moves every {1.6:.1f} s or sooner")

# Steady speed: a long stretch where the picture changes by the same amount frame after frame.
flat = []
for i in range(0, len(diffs) - 10):
    w = np.array(diffs[i:i + 10])
    if w.mean() > 2.0 and w.std() / w.mean() < 0.06 and times[i] < end_start:
        flat.append(times[i])
(maybe if flat else ok).append("STEADY SPEED?  even change frame to frame from " + ", ".join(f"{t:.1f}" for t in flat[:5]) + " s: check nothing glides at one speed" if flat else "no long steady-speed glide")

# Dead air: long gaps with no effect at all (the voice carries a lot, but not 8 seconds of nothing else).
events = sorted([l["start"] for l in reel["lines"] if l.get("sfx")] + [c["t"] for c in reel.get("cues", [])])
gaps = [(a, b) for a, b in zip([0] + events, events + [end_start]) if b - a > 8]
(maybe if gaps else ok).append("DEAD AIR  no effect " + ", ".join(f"{a:.1f}-{b:.1f} s" for a, b in gaps) if gaps else f"{len(events)} effects, no gap over 8 s")
if not reel.get("cues"):
    maybe.append("NO CONTACT SOUNDS  hits are on caption beats, not on the frame things touch (add REEL.cues)")

# The payoff is the loudest moment (needs the rendered music).
payoff = next((l for l in reel["lines"] if l.get("payoff")), None)
if not payoff:
    maybe.append("NO PAYOFF MARKED  mark the story's biggest beat payoff: true")
elif os.path.exists(music):
    w = wave.open(music)
    sr = w.getframerate()
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).mean(axis=1) / 32768
    def peak(t):
        a, b = int(t * sr), int((t + 1.5) * sr)
        seg = x[a:b]
        if len(seg) < sr // 10:
            return 0.0
        n = len(seg) // (sr // 10)
        return float(np.sqrt((seg[: n * (sr // 10)].reshape(n, -1) ** 2).mean(axis=1)).max())
    p = peak(payoff["start"])
    others = [(peak(t), t) for t in events if abs(t - payoff["start"]) > 1.5]
    top = max(others) if others else (0, 0)
    (ok if p >= top[0] else fix).append(f"payoff at {payoff['start']:.1f} s is the loudest moment" if p >= top[0] else f"PAYOFF NOT LOUDEST  {20 * np.log10(top[0] / max(p, 1e-9)):.1f} dB quieter than the sound at {top[1]:.1f} s")
else:
    maybe.append("payoff loudness not checked: render the reel first (npm run social:reel)")

if not meta.get("timed"):
    maybe.append("TIMED BY WORD COUNT  the narration hasn't been made yet, so times are estimates")

# A sheet of 16 frames across the story, for the reviewer's eye.
idx = [int(i * (len(times) - 1) / 15) for i in range(16)]
sheet = Image.new("RGB", (4 * W, 4 * H), "white")
for k, i in enumerate(idx):
    sheet.paste(Image.open(os.path.join(check, "frames", f"{i:04d}.jpg")), ((k % 4) * W, (k // 4) * H))
sheet.save(os.path.join(check, "sheet.jpg"), quality=88)

lines = [f"ok      {s}" for s in ok] + [f"maybe   {s}" for s in maybe] + [f"FIX     {s}" for s in fix]
lines.append(f"\n{len(fix)} to fix, {len(maybe)} to look at. Sheet: {os.path.join(check, 'sheet.jpg')} (frames at " + ", ".join(f"{times[i]:.1f}" for i in idx) + " s)")
open(os.path.join(check, "report.txt"), "w").write("\n".join(lines) + "\n")
print("\n".join(lines))
sys.exit(1 if fix else 0)
