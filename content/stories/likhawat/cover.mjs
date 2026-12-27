/* A reel cover like a film poster: one picture, one line.  node cover.mjs <out.png> <picture.jpg> <small line> <big line> <part>
   1080x1920; the profile grid shows only the middle 1080x1440 (from 240 to 1680), so the words stay inside it. */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, pic, small, big, part] = process.argv.slice(2), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await p.setContent(`<!doctype html><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rozha+One&family=Mukta:wght@600&display=swap"><style>*{margin:0}body{width:1080px;height:1920px;position:relative;overflow:hidden;font-family:'Rozha One'}
img{position:absolute;width:1080px;height:1920px;filter:contrast(1.08) saturate(1.05)}.d{position:absolute;inset:0;background:radial-gradient(ellipse 75% 55% at 50% 40%,#0000 45%,#0d0308b0 100%),linear-gradient(#0000 56%,#0d0308e8 77%,#0d0308 100%)}
.w{position:absolute;left:0;width:1080px;text-align:center;white-space:nowrap;text-shadow:0 4px 26px #000c}</style>
<img src="data:image/jpeg;base64,${readFileSync(pic).toString('base64')}"><div class="d"></div>
<div class="w" style="top:1330px;font-size:84px;line-height:1.25;color:#fbeeda">${small}</div><div class="w" style="top:1428px;line-height:1.3;color:#ffcf5c"><span id="b">${big}</span></div>
<div class="w" style="top:1612px;font:600 40px Mukta;letter-spacing:.06em;color:#fbeedacc">${part}</div>`);
await p.evaluate(async () => { await document.fonts.load('90px "Rozha One"', 'माँ'); await document.fonts.load('600 40px Mukta', 'भाग'); await document.fonts.ready; const e = document.getElementById('b'); let n = 170; do e.style.fontSize = (n -= 2) + 'px'; while (e.offsetWidth > 960); });
await p.screenshot({ path: out }); await b.close();
