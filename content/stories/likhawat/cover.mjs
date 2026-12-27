/* Reel covers: node cover.mjs <out.png> <top.jpg> <top y%> <bottom.jpg> <bottom y%> <line 1> <line 2> <part>
   1080x1920; everything that matters sits in the middle 1080x1440, which is what the profile grid shows. */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, top, ty, low, ly, one, two, part] = process.argv.slice(2), img = (f) => `data:image/jpeg;base64,${readFileSync(f).toString('base64')}`;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await p.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&display=swap"><style>*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;position:relative;background:#14060a;font-family:'Baloo 2';overflow:hidden}
.h{position:absolute;left:0;width:1080px;background-size:1300px auto;background-position-x:50%}.t{top:0;height:1010px;background-image:url(${img(top)});background-position-y:${ty}}.l{top:1010px;height:910px;background-size:1120px auto;background-image:url(${img(low)});background-position-y:${ly}}
.s{position:absolute;left:0;top:790px;width:1080px;height:440px;background:linear-gradient(#14060a00,#14060af2 28%,#14060af2 72%,#14060a00)}
.w{position:absolute;left:40px;width:1000px;text-align:center;line-height:1.25;-webkit-text-stroke:14px #14060a;paint-order:stroke fill;font-weight:800}
.p{position:absolute;left:44px;top:280px;background:#b3182b;color:#fff3dc;font-size:52px;font-weight:800;padding:10px 30px;border-radius:14px}</style>
<div class="h t"></div><div class="h l"></div><div class="s"></div><div class="w" id="a" style="top:850px;color:#fff3dc">${one}</div><div class="w" id="b" style="top:1000px;color:#ffc83d">${two}</div><div class="p">${part}</div>`);
await p.evaluate(async () => { await document.fonts.load('800 90px "Baloo 2"', 'माँ'); await document.fonts.ready; for (const i of ['a', 'b']) { const e = document.getElementById(i); let n = 138; e.style.whiteSpace = 'nowrap'; do e.style.fontSize = (n -= 2) + 'px'; while (e.scrollWidth > 1000); } });
await p.screenshot({ path: out }); await b.close();
