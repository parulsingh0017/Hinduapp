"""
Build a one-page review of every rendered episode: video, caption, sources and what is still needed.

    python3 channels/tools/review_page.py <out dir>

Writes <out dir>/index.html, phone-sized copies of the videos in <out dir>/v/ (720×1280, small enough to
publish) and a poster frame for each. Captions come from each channel's POSTING.md.
"""
import html, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.abspath(sys.argv[1])
os.makedirs(os.path.join(OUT, "v"), exist_ok=True)

CHANNELS = [
    ("nau-mahine", "नौ महीने", "Pregnancy, one wonder a week. Narrated in the founder's cloned voice."),
    ("paanch-aur-pachaas", "पाँच और पचास", "How AI works, explained twice: for a 5-year-old, then for a 50-year-old."),
]

def captions(ch):
    text = open(os.path.join(ROOT, ch, "POSTING.md"), encoding="utf-8").read()
    out = {}
    for m in re.finditer(r"^## (\d\d) · .*?\n(.*?)(?=^## |\Z)", text, re.S | re.M):
        cap = re.search(r"\*\*Caption\*\*\n```\n(.*?)```", m.group(2), re.S)
        pin = re.search(r"\*\*Pinned comment:\*\* `(.*?)`", m.group(2))
        before = re.search(r"\*\*Before posting:\*\*\n(.*?)\n\n", m.group(2), re.S)
        out[m.group(1)] = (cap.group(1).strip() if cap else "", pin.group(1) if pin else "",
                           re.sub(r"^\s*-\s*", "", before.group(1), flags=re.M).replace("\n", " ").strip() if before else "")
    return out

def dur(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True)
    return float(r.stdout.strip() or 0)

e = html.escape
sections = []
count = 0
for ch, name, blurb in CHANNELS:
    caps = captions(ch)
    cards = []
    for ep in sorted(os.listdir(os.path.join(ROOT, ch, "episodes"))):
        d = os.path.join(ROOT, ch, "episodes", ep)
        mp4 = os.path.join(d, "out", f"{ch}-{ep}.mp4")
        if not os.path.exists(mp4):
            continue
        s = json.load(open(os.path.join(d, "script.json"), encoding="utf-8"))
        num = ep[:2]
        small = f"v/{ch}-{ep}.mp4"; poster = f"v/{ch}-{ep}.jpg"
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", mp4, "-vf", "scale=720:1280", "-c:v", "libx264", "-crf", "30",
                        "-preset", "medium", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", os.path.join(OUT, small)], check=True)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", "2.5", "-i", mp4, "-frames:v", "1", "-vf", "scale=360:640", "-q:v", "4", os.path.join(OUT, poster)], check=True)
        cap, pin, before = caps.get(num, ("", "", ""))
        needs = []
        if ch == "nau-mahine" and not s.get("reviewed_by"):
            needs.append("Needs a gynaecologist's review: the end card says DRAFT until then")
        if s.get("founder_ok_needed"):
            needs.append("Needs your yes or no: the last two lines say the narration is your cloned voice")
        check = os.path.join(d, "out", "check.json")
        weak = [r for r in json.load(open(check, encoding="utf-8")) if r["match"] < 0.85] if os.path.exists(check) else []
        if weak:
            needs.append(f"Listen to {len(weak)} line{'s' if len(weak) > 1 else ''} the speech check marked unclear")
        srcs = "".join(f"<li>{e(x)}</li>" for x in s.get("sources", []))
        need_html = "".join(f"<li>{e(x)}</li>" for x in needs) or "<li class=ok>Ready to post</li>"
        cards.append(f"""
<article class=ep id="{ch}-{num}">
  <video controls playsinline preload=none poster="{poster}" src="{small}"></video>
  <div class=info>
    <p class=num>Episode {int(num)} · {round(dur(mp4))} s{(' · week ' + e(s['week'])) if s.get('week') else ''}</p>
    <h3>{e(s['title'])}</h3>
    <ul class=needs>{need_html}</ul>
    <details><summary>Caption to post</summary><pre id="cap-{ch}-{num}">{e(cap)}</pre>
      <button data-copy="cap-{ch}-{num}">Copy caption</button>{f'<p class=pin>Pinned comment: {e(pin)}</p>' if pin else ''}</details>
    <details><summary>Sources ({len(s.get('sources', []))})</summary><ul class=src>{srcs}</ul></details>
  </div>
</article>""")
        count += 1
    sections.append(f"""
<section class="band {ch}">
  <h2>{e(name)}</h2><p class=blurb>{e(blurb)}</p>
  <div class=grid>{''.join(cards)}</div>
</section>""")

page = f"""<!DOCTYPE html>
<html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Overnight reels review</title>
<meta name="claude:search" content="A review page of short vertical explainer reels from two Hindi channels, one about pregnancy week by week and one about how AI works. Each episode has its video, the caption to post with a copy button, its sources, and what it still needs before posting. Like a content calendar or a review board.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Mukta:wght@400;600&display=swap" rel="stylesheet">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#fff8f2,#1b1016);--ink:light-dark(#2a1520,#f6e9ee);--mut:light-dark(#7a5a68,#c9aab8);--card:light-dark(#fff,#2a1922);--rose:#7a2e4a;--sky:#78ebf9;--night:#0b1020;--coral:#ff5770}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Mukta,system-ui,sans-serif;overflow-x:clip}}
header{{background:var(--rose);color:#fff4e6;padding:clamp(28px,5vw,64px) max(5vw,16px)}}
header h1{{font:800 clamp(34px,6vw,52px)/1.05 "Baloo 2",Mukta,sans-serif;margin:0 0 10px}}
header p{{margin:0;max-width:62ch;font-size:17px}}
.band{{padding:clamp(28px,4vw,56px) max(5vw,16px)}}
.band h2{{font:800 clamp(30px,5vw,44px)/1.05 "Baloo 2",Mukta,sans-serif;margin:0}}
.blurb{{margin:6px 0 22px;color:var(--mut)}}
.nau-mahine{{background:light-dark(#fde9e2,#2a1219)}}
.paanch-aur-pachaas{{background:light-dark(#e6fbfe,#0e1424)}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:20px;max-width:1240px}}
.ep{{background:var(--card);border-radius:20px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 6px 24px rgb(0 0 0/.08)}}
video{{width:100%;aspect-ratio:9/16;background:#000;display:block}}
.info{{padding:14px 16px 18px}}
.num{{margin:0;color:var(--mut);font-size:14px}}
h3{{margin:2px 0 8px;font:700 21px/1.2 "Baloo 2",Mukta,sans-serif}}
.needs{{margin:0 0 8px;padding-left:18px;font-size:15px}}.needs li{{color:light-dark(#b3261e,#ff8a80)}}.needs .ok{{color:light-dark(#1e7a3a,#7ddc98)}}
details{{margin-top:6px}}summary{{cursor:pointer;font-weight:600;min-height:44px;display:flex;align-items:center}}
pre{{white-space:pre-wrap;font:15px/1.5 Mukta,sans-serif;background:light-dark(#faf3ee,#1b1016);padding:12px;border-radius:12px;margin:4px 0 8px}}
button{{font:600 16px Mukta,sans-serif;min-height:44px;padding:0 18px;border-radius:22px;border:0;background:var(--coral);color:#fff;cursor:pointer}}
button:focus-visible,summary:focus-visible{{outline:3px solid var(--coral);outline-offset:2px}}
.src{{font-size:14px;color:var(--mut);padding-left:18px}}.pin{{font-size:14px;color:var(--mut)}}
footer{{padding:28px max(5vw,16px);color:var(--mut);font-size:14px}}
</style></head><body>
<header><h1>{count} reels, two channels, one night</h1>
<p>Each card has the video, the caption to post, its sources and anything still blocking it. Pregnancy episodes stay DRAFT until a gynaecologist reviews them. The voice is the founder's, cloned with Chatterbox and checked line by line with Whisper.</p></header>
{''.join(sections)}
<footer>Videos here are compressed previews. The full 1080×1920 files are in channels/*/episodes/*/out/ on the branch.</footer>
<script>{{document.addEventListener("click",ev=>{{const b=ev.target.closest("[data-copy]");if(!b)return;const t=document.getElementById(b.dataset.copy).textContent;navigator.clipboard.writeText(t).then(()=>{{b.textContent="Copied"}},()=>{{b.textContent="Select the text to copy"}})}})}}</script>
</body></html>"""
open(os.path.join(OUT, "index.html"), "w", encoding="utf-8").write(page)
print(f"{count} episodes → {OUT}/index.html")
