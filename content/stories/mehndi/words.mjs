/* The lines on the screen, as see-through pictures:  node words.mjs <out folder> <hi|en> */
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, lang] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const words = JSON.parse(readFileSync(new URL('words.json', import.meta.url), 'utf8'));
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
for (const [i, w] of words.entries()) {
  await p.setContent(`<html lang="${lang}"><style>body{margin:0;background:transparent}div{position:absolute;left:40px;right:40px;top:${w.y}px;text-align:center}span{display:inline;font:700 ${lang === 'hi' ? 74 : 64}px/1.62 "Noto Sans Devanagari",sans-serif;color:#fff;background:rgba(20,28,30,.78);padding:8px 26px;border-radius:20px;-webkit-box-decoration-break:clone;box-decoration-break:clone}b{color:#ffc94d}</style><div><span>${w[lang].split('|').join('<br>')}</span></div></html>`);
  await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `${out}/${i}.png`, omitBackground: true });
}
await b.close();
