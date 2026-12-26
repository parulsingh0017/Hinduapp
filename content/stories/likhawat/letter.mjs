/* node letter.mjs <pictures/open.jpg as drawn>   Wipes the made-up scribble off the letter and writes the mother's first lines in Hindi. */
import { Buffer } from 'node:buffer';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), f = process.argv[2], b = await chromium.launch(), p = await b.newPage();
await p.setContent('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kalam:wght@300&display=swap">');
const out = await p.evaluate(async (src) => {
  await document.fonts.load('300 40px Kalam', 'समधी जी'); const im = new Image(); im.src = src; await im.decode(); const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, 1080, 1920), s = new Uint8ClampedArray(d.data), px = (x, y) => (y * 1080 + x) * 4, zone = (x, y) => (y > 575 && y < 885 && x > 290 && x < 804) || (y >= 885 && y < 1030 && x > 388 && x < 706) || (y > 1140 && y < 1205 && x > 296 && x < 460),
    near = (x, y) => (y >= 883 && y < 1030 && x > 379 - Math.max(0, y - 960) * .55 && x <= 390) || (y >= 883 && y < 900 && x > 379 && x < 712) || (y >= 883 && y < 1020 && x >= 700 && x < 714), ink = (x, y) => y >= 878 && y < 1000 && ((x > 340 && x < 385) || (x > 705 && x < 745)) && s[px(x, y)] - s[px(x, y) + 2] < 34 && s[px(x, y)] < 185, skin = (k) => s[k] - s[k + 2] > 62 && s[k] + s[k + 1] + s[k + 2] < 470;
  for (let y = 575; y < 1205; y++) for (let x = 290; x < 804; x++) { if (!zone(x, y) && !near(x, y) && ![-2, 0, 2].some((i) => [-2, 0, 2].some((j) => ink(x + i, y + j)))) continue; const v = []; for (let j = -21; j <= 21; j += 3) for (let i = -21; i <= 21; i += 3) if ((zone(x + i, y + j) || near(x + i, y + j) || y + j < 575) && !skin(px(x + i, y + j))) { const k = px(x + i, y + j); v.push([s[k] + s[k + 1] + s[k + 2], k]); } v.sort((a, z) => z[0] - a[0]); const m = v.slice(Math.floor(v.length * (y > 883 ? .35 : .1)), Math.ceil(v.length * (y > 883 ? .7 : .4))), q = px(x, y), soft = Math.min(1, (y - 574) / 22, (x - 289) / 22, (805 - x) / 22, y > 1100 ? Math.min((1206 - y) / 14, (y - 1139) / 14, (461 - x) / 14) : 1); if (!m.length) continue; for (let n = 0; n < 3; n++) d.data[q + n] = s[q + n] * (1 - soft) + soft * (m.reduce((a, t) => a + s[t[1] + n], 0) / m.length + (Math.random() - .5) * 5); } // the bright paper between the ink
  g.putImageData(d, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(38,48,110,.82)'; g.filter = 'blur(.7px)'; g.font = '300 43px Kalam';
  ['समधी जी,', 'शादी से पहले ये सब', 'हो जाना चाहिए।'].forEach((t, i) => { g.save(); g.translate(330 + i * 3, 660 + i * 62); g.rotate(-.012 + i * .006); g.fillText(t, 0, 0); g.restore(); });
  g.filter = 'blur(3.2px)'; g.fillStyle = 'rgba(38,48,110,.62)'; g.font = '300 38px Kalam'; ['१. लड़के के लिए', '२. बहू के साथ', '३. काग़ज़ नाम पर'].forEach((t, i) => g.fillText(t, 400, 862 + i * 58)); // the list itself stays out of focus until Part 2
  return c.toDataURL('image/jpeg', .92);
}, 'data:image/jpeg;base64,' + readFileSync(f).toString('base64'));
writeFileSync(f, Buffer.from(out.split(',')[1], 'base64')); await b.close();
