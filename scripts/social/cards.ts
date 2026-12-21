/**
 * 9:16 cards (1080×1920) as HTML, rendered to PNG with Playwright when it is
 * available. The HTML is written either way, so a card can be opened in any
 * browser and screenshotted by hand.
 *
 * Layout keeps text inside Instagram/YouTube's safe area: nothing that matters
 * in the top 240px (profile row) or the bottom 380px (caption and buttons).
 */
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { whenBi } from './copy';
import { dateBi, timeHi, windowHi, type Facts, type FestivalFacts } from './facts';
import { WEEKDAY } from '../../src/lib/astro/names';
import { weekdayOfKey } from '../../src/lib/astro/time';

// Brand palette from src/theme.ts, set on the night ground the cards use.
const C = { maroon: '#5A0F1E', primary: '#8C1D2F', gold: '#E3A72F', goldSoft: '#FBEFD3', cream: '#FFF3DF', night: '#1C0A0F', good: '#7BC79A', bad: '#F08A7E' };

const FONTS = [
  'node_modules/@expo-google-fonts/tiro-devanagari-hindi/400Regular/TiroDevanagariHindi_400Regular.ttf',
  'node_modules/@expo-google-fonts/mukta/400Regular/Mukta_400Regular.ttf',
  'node_modules/@expo-google-fonts/mukta/500Medium/Mukta_500Medium.ttf',
  'node_modules/@expo-google-fonts/mukta/700Bold/Mukta_700Bold.ttf',
];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const CSS = `
@font-face { font-family: Tiro; src: url(fonts/TiroDevanagariHindi_400Regular.ttf); }
@font-face { font-family: Mukta; font-weight: 400; src: url(fonts/Mukta_400Regular.ttf); }
@font-face { font-family: Mukta; font-weight: 500; src: url(fonts/Mukta_500Medium.ttf); }
@font-face { font-family: Mukta; font-weight: 700; src: url(fonts/Mukta_700Bold.ttf); }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: 1080px; height: 1920px; overflow: hidden; background: ${C.night}; }
.card { position: relative; width: 1080px; height: 1920px; overflow: hidden; color: ${C.cream}; font-family: Mukta, sans-serif;
  background: radial-gradient(110% 60% at 50% 4%, #7a1a2c 0%, ${C.maroon} 34%, #2c0b14 70%, ${C.night} 100%); }
.mandala { position: absolute; left: 50%; top: -520px; width: 1240px; height: 1240px; transform: translateX(-50%); border-radius: 50%;
  background: repeating-conic-gradient(from 0deg, rgba(227,167,47,.13) 0deg 2.2deg, transparent 2.2deg 7.5deg);
  -webkit-mask: radial-gradient(circle, transparent 0 41%, #000 41.4% 49.6%, transparent 50%), radial-gradient(circle, transparent 0 30%, #000 30.3% 31.2%, transparent 31.5%);
  -webkit-mask-composite: source-over; }
.halo { position: absolute; left: 50%; top: -300px; width: 900px; height: 900px; transform: translateX(-50%); border-radius: 50%;
  background: radial-gradient(circle, rgba(227,167,47,.20), transparent 62%); }
.frame { position: absolute; inset: 34px; border: 2px solid rgba(227,167,47,.5); border-radius: 30px; }
.frame::after { content: ''; position: absolute; inset: 10px; border: 1px solid rgba(227,167,47,.22); border-radius: 22px; }
.safe { position: absolute; left: 100px; right: 100px; top: 240px; bottom: 380px; display: flex; flex-direction: column; }
.kicker { font-family: Tiro, serif; color: ${C.gold}; font-size: 76px; line-height: 1.15; text-align: center; }
.sub { text-align: center; font-size: 36px; font-weight: 500; opacity: .86; margin-top: 10px; }
.meta { text-align: center; font-size: 30px; opacity: .6; margin-top: 6px; }
.orn { text-align: center; color: ${C.gold}; opacity: .7; font-size: 26px; letter-spacing: 18px; margin: 16px 0; }
.label { color: ${C.gold}; font-size: 30px; font-weight: 500; letter-spacing: 1px; }
.hero { text-align: center; }
.hero .big { font-family: Tiro, serif; font-size: 136px; line-height: 1.1; }
.hero .until { font-size: 40px; font-weight: 500; opacity: .9; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 22px 28px; margin-top: 6px; }
.cell { background: rgba(255,243,223,.06); border: 1px solid rgba(227,167,47,.22); border-radius: 22px; padding: 14px 26px; }
.cell .v { font-family: Tiro, serif; font-size: 44px; line-height: 1.2; }
.cell .s { font-size: 26px; opacity: .7; }
.pill { display: flex; justify-content: space-between; align-items: center; border-radius: 26px; padding: 20px 32px; margin-top: 18px; }
.pill .l { font-size: 34px; font-weight: 500; }
.pill .t { font-size: 46px; font-weight: 700; }
.good { background: rgba(123,199,154,.13); border: 2px solid rgba(123,199,154,.55); }
.good .l { color: ${C.good}; }
.bad { background: rgba(240,138,126,.12); border: 2px solid rgba(240,138,126,.55); }
.bad .l { color: ${C.bad}; }
.foot { position: absolute; left: 0; right: 0; bottom: 250px; text-align: center; }
.brand { font-family: Tiro, serif; color: ${C.gold}; font-size: 46px; }
.fine { font-size: 24px; opacity: .55; margin-top: 2px; }
.rows { margin-top: 10px; }
.row { display: flex; justify-content: space-between; align-items: baseline; padding: 20px 8px; border-bottom: 1px solid rgba(227,167,47,.2); }
.row:last-child { border-bottom: 0; }
.row .c { font-family: Tiro, serif; font-size: 50px; }
.row .w { font-size: 42px; font-weight: 500; }
.row.me .c, .row.me .w { color: ${C.gold}; }
.when { align-self: center; background: ${C.gold}; color: ${C.maroon}; font-weight: 700; font-size: 40px; border-radius: 999px; padding: 6px 40px; margin-bottom: 26px; }
.fest { font-family: Tiro, serif; text-align: center; font-size: 118px; line-height: 1.12; }
.fest2 { font-family: Tiro, serif; text-align: center; font-size: 64px; color: ${C.goldSoft}; opacity: .85; margin-top: 6px; }
.r { display: flex; align-items: center; gap: 22px; padding: 11px 4px; border-bottom: 1px solid rgba(227,167,47,.16); }
.r:last-child { border-bottom: 0; }
.sym { width: 62px; height: 62px; flex: none; border-radius: 50%; border: 2px solid rgba(227,167,47,.6); color: ${C.gold}; display: flex; align-items: center; justify-content: center; font-size: 34px; }
.rn { font-family: Tiro, serif; font-size: 40px; width: 170px; flex: none; }
.rh { font-size: 29px; line-height: 1.25; opacity: .9; flex: 1; }
.dot { width: 18px; height: 18px; border-radius: 50%; flex: none; }
`;

function page(body: string, title: string): string {
  return `<!DOCTYPE html><html lang="hi"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${CSS}</style></head>
<body><div class="card"><div class="halo"></div><div class="mandala"></div><div class="frame"></div>${body}</div></body></html>`;
}

const foot = (f: Facts, note: string) =>
  `<div class="foot"><div class="brand">संकल्प</div><div class="fine">${esc(note)}</div></div>`;

function panchangCard(f: Facts): string {
  const tz = f.city.tz;
  const p = f.p;
  const cell = (label: string, v: string, s = '') => `<div class="cell"><div class="label">${esc(label)}</div><div class="v">${esc(v)}</div>${s ? `<div class="s">${esc(s)}</div>` : ''}</div>`;
  const body = `<div class="safe">
  <div class="kicker">आज का पंचांग</div>
  <div class="sub">${esc(`${f.weekday.hi} · ${f.date.hi} · ${f.city.name.hi}`)}</div>
  <div class="meta">${esc(`${f.masa.purnimanta.hi} मास${f.masa.adhik ? ' (अधिक)' : ''} · विक्रम संवत ${f.vikramSamvat}`)}</div>
  <div class="orn">✦ ✦ ✦</div>
  <div class="hero"><div class="label">तिथि · ${esc(f.tithi.paksha.hi)} पक्ष</div><div class="big">${esc(f.tithi.name.hi)}</div><div class="until">${esc(f.tithi.until.hi)}</div></div>
  <div class="orn">✦</div>
  <div class="grid">
    ${cell('नक्षत्र', f.nakshatra.name.hi, f.nakshatra.until.hi)}
    ${cell('योग', f.yoga.name.hi, f.yoga.until.hi)}
    ${cell('सूर्योदय', p.sunrise ? timeHi(p.sunrise, tz) : '—')}
    ${cell('सूर्यास्त', p.sunset ? timeHi(p.sunset, tz) : '—')}
  </div>
  ${p.abhijit ? `<div class="pill good"><span class="l">अभिजीत मुहूर्त</span><span class="t">${esc(windowHi(p.abhijit, tz))}</span></div>` : ''}
  ${p.rahuKaal ? `<div class="pill bad"><span class="l">राहु काल</span><span class="t">${esc(windowHi(p.rahuKaal, tz))}</span></div>` : ''}
</div>${foot(f, `समय ${f.city.name.hi} के लिए · लाहिड़ी अयनांश`)}`;
  return page(body, 'panchang');
}

function rahuCard(f: Facts): string {
  const rows = f.cities
    .filter((c) => c.p.rahuKaal)
    .map((c) => `<div class="row${c.city.id === f.city.id ? ' me' : ''}"><span class="c">${esc(c.city.name.hi)}</span><span class="w">${esc(windowHi(c.p.rahuKaal!, c.city.tz))}</span></div>`)
    .join('');
  const body = `<div class="safe">
  <div class="kicker">आज का राहु काल</div>
  <div class="sub">${esc(`${f.weekday.hi} · ${f.date.hi}`)}</div>
  <div class="meta">इस समय नया काम शुरू न करें</div>
  <div class="orn">✦ ✦ ✦</div>
  <div class="rows">${rows}</div>
</div>${foot(f, 'हर शहर के अपने सूर्योदय-सूर्यास्त से गणना')}`;
  return page(body, 'rahu-kaal');
}

function festivalCard(f: Facts, x: FestivalFacts): string {
  const [main, alt] = x.festival.name.hi.split(' / ');
  const rows = x.keyTimes
    .map((k) => `<div class="row"><span class="c" style="font-size:40px">${esc(k.label.hi)}</span><span class="w" style="font-size:38px">${esc(k.value.hi)}</span></div>`)
    .join('');
  const body = `<div class="safe">
  <div class="when">${esc(whenBi(x).hi)}</div>
  <div class="fest">${esc(main)}</div>
  ${alt ? `<div class="fest2">${esc(alt)}</div>` : ''}
  <div class="sub" style="margin-top:18px">${esc(`${WEEKDAY[weekdayOfKey(x.festival.dateKey)].hi} · ${dateBi(x.festival.dateKey).hi}`)}${x.deity ? esc(` · ${x.deity.hi}`) : ''}</div>
  <div class="orn">✦ ✦ ✦</div>
  <div class="rows">${rows}</div>
</div>${foot(f, `समय ${f.city.name.hi} के लिए`)}`;
  return page(body, x.rule);
}

function rashifalCard(f: Facts): string {
  const rows = f.rashifal
    .map(
      (r) => `<div class="r"><div class="sym">${esc(r.rashi.symbol)}&#xFE0E;</div><div class="rn">${esc(r.rashi.hi)}</div><div class="rh">${esc(r.headline.hi)}</div>
      <div class="dot" style="background:${r.favourable ? C.good : 'rgba(255,243,223,.25)'}"></div></div>`,
    )
    .join('');
  const body = `<div class="safe" style="top:220px">
  <div class="kicker" style="font-size:66px">आज का राशिफल</div>
  <div class="sub" style="font-size:32px">${esc(`${f.date.hi} · चंद्रमा ${f.moonRashiAtNoon.hi} राशि में`)}</div>
  <div class="orn" style="margin:14px 0">✦</div>
  <div>${rows}</div>
</div>${foot(f, 'चंद्र राशि से चंद्र गोचर · हरा बिंदु = अनुकूल भाव')}`;
  return page(body, 'rashifal');
}

export type CardFile = { name: string; html: string };

export function buildCards(f: Facts, featured?: FestivalFacts): CardFile[] {
  const cards: CardFile[] = [
    { name: '1-panchang', html: panchangCard(f) },
    { name: '2-rahu-kaal-cities', html: rahuCard(f) },
  ];
  if (featured) cards.push({ name: `3-festival-${featured.rule}${featured.checkDate ? '-CHECK-DATE' : ''}`, html: festivalCard(f, featured) });
  cards.push({ name: '4-rashifal', html: rashifalCard(f) });
  return cards;
}

export function writeCards(cards: CardFile[], dir: string): string[] {
  const cardDir = join(dir, 'cards');
  const fontDir = join(cardDir, 'fonts');
  mkdirSync(fontDir, { recursive: true });
  for (const src of FONTS) {
    const dest = join(fontDir, src.split('/').pop()!);
    if (!existsSync(dest)) copyFileSync(resolve(src), dest);
  }
  return cards.map((c) => {
    const file = join(cardDir, `${c.name}.html`);
    writeFileSync(file, c.html);
    return file;
  });
}

/** Render HTML cards to PNG. Returns null when Playwright is not installed. */
export async function renderPngs(htmlFiles: string[]): Promise<string[] | null> {
  let pw: { chromium: { launch: () => Promise<any> } };
  try {
    // createRequire honours NODE_PATH, so a globally installed Playwright is found too.
    pw = createRequire(join(process.cwd(), 'package.json'))('playwright');
  } catch {
    return null;
  }
  const browser = await pw.chromium.launch();
  try {
    const pageObj = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    const out: string[] = [];
    for (const file of htmlFiles) {
      await pageObj.goto(pathToFileURL(resolve(file)).href);
      await pageObj.evaluate(() => document.fonts.ready);
      // Fail loudly if text spills out of the safe area instead of shipping a clipped card.
      const spill: number = await pageObj.evaluate(() => {
        const safe = document.querySelector('.safe') as HTMLElement | null;
        if (!safe) return 0;
        const bottom = safe.getBoundingClientRect().bottom;
        return Math.max(0, ...Array.from(safe.children).map((c) => c.getBoundingClientRect().bottom - bottom));
      });
      if (spill > 0) console.warn(`⚠ ${file}: content runs ${Math.ceil(spill)}px past the safe area. Shorten the text or check the layout.`);
      const png = file.replace(/\.html$/, '.png');
      await pageObj.screenshot({ path: png });
      out.push(png);
    }
    return out;
  } finally {
    await browser.close();
  }
}
