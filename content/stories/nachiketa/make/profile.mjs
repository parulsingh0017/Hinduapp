/* Draws the page's profile picture: the lamp behind the cloth, which every story shares.  node make/profile.mjs <out.png> */
import { Buffer } from 'node:buffer';
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', (e) => { throw e; });
const png = await p.evaluate(() => {
  const c = document.createElement('canvas'); c.width = c.height = 1080; const g = c.getContext('2d'), INK = '#1e0b0d', RED = '#a3202a', GOLD = '#f2bb3f';
  const r = g.createRadialGradient(540, 520, 40, 540, 540, 600); r.addColorStop(0, '#fff3c4'); r.addColorStop(.4, '#fbb437'); r.addColorStop(.75, '#e2621b'); r.addColorStop(1, '#8e1a1c'); g.fillStyle = r; g.fillRect(0, 0, 1080, 1080);
  g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK;
  const draw = (d, fill, w) => { const q = new Path2D(d); g.fillStyle = fill; g.fill(q); if (w) { g.lineWidth = w; g.stroke(q); } }, dot = (x, y, s) => { g.fillStyle = GOLD; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); };
  // the curtain, drawn up at the top
  draw('M-20,-20 L1100,-20 L1100,150 Q990,270 870,165 Q705,290 540,165 Q375,290 210,165 Q90,270 -20,150Z', RED, 20);
  for (const x of [292, 375, 458, 622, 705, 788]) dot(x, x === 375 || x === 705 ? 182 : 158, 13);
  // the flame
  draw('M548,268 C600,400 706,470 700,606 C696,708 626,764 540,764 C454,764 384,708 380,606 C376,500 500,440 548,268Z', '#ee6a1c', 24);
  draw('M548,440 C580,520 640,560 634,640 C630,706 588,744 540,744 C492,744 450,706 446,640 C442,566 520,530 548,440Z', '#ffc93c');
  draw('M544,580 C560,620 588,644 584,682 C580,714 562,734 540,734 C518,734 500,714 496,682 C492,644 530,620 544,580Z', '#fff8dc');
  // the lamp
  draw('M250,742 Q540,822 830,742 C818,866 712,936 540,936 C368,936 262,866 250,742Z', RED, 24);
  for (let i = -3; i <= 3; i++) dot(540 + i * 76, 852 - i * i * 5, 15);
  return c.toDataURL('image/png').split(',')[1];
});
writeFileSync(process.argv[2], Buffer.from(png, 'base64')); await b.close();
