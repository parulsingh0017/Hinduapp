/* A cover for one of these reels:  node cover.mjs <out.png> <scene> <seconds> <beat> <small line> <big line>
   Draws the scene itself with no caption. The words sit inside the middle 3:4, which is all the profile grid shows. */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, key, t, b, small, big] = process.argv.slice(2);
const br = await chromium.launch({ args: ['--allow-file-access-from-files'] }), p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
p.on('pageerror', (e) => console.log(e.message));
await p.goto('file://' + fileURLToPath(new URL('../nachiketa/make/reel.html', import.meta.url)));
await p.evaluate(async ([key, t, b, small, big]) => {
  await document.fonts.load('700 100px "Baloo 2"'); const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; c.style.cssText = 'position:fixed;inset:0;z-index:9'; const g = c.getContext('2d');
  window.Toon.frame(g, { key, prev: null, t: +t, d: 4, b: +b, beats: [0, 1, 2, 3], n: 1, u: 0, T: 1.3 });
  g.textAlign = 'center'; g.lineJoin = 'round';
  const put = (s, y, size, col) => { do { g.font = `700 ${size}px "Baloo 2"`; size -= 2; } while (g.measureText(s).width > 940); g.strokeStyle = '#160814'; g.lineWidth = 26; g.strokeText(s, 540, y); g.fillStyle = col; g.fillText(s, 540, y); };
  put(small, 1390, 74, '#fff3da'); big.split('|').forEach((s, i) => put(s, 1510 + i * 122, 128, '#ffc64a')); document.body.append(c);
}, [key, t, b, small, big]);
await p.screenshot({ path: out }); await br.close();
