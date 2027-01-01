/* The one line over the last shot, as a see-through picture:  node line.mjs <out.png> <lang> <first row|second row> */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, lang, text] = process.argv.slice(2);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await p.goto(new URL('../nachiketa/make/reel.html', import.meta.url).href).catch(() => {});
await p.setContent(`<html lang="${lang}"><style>body{margin:0;background:transparent}div{position:absolute;left:60px;right:60px;top:1290px;text-align:center;font:700 ${lang === 'hi' ? 82 : 76}px/1.35 "Noto Sans Devanagari","Mukta",sans-serif;color:#fff;text-shadow:0 4px 18px rgba(0,0,0,.75),0 0 4px rgba(0,0,0,.6)}b{color:#ffc94d}</style><div>${text.split('|').join('<br>')}</div></html>`);
await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: out, omitBackground: true }); await b.close();
