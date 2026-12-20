/**
 * Draft copy for a day, written only from Facts. These are starting drafts: the
 * sankalp-content skill rewrites them in the brand's voice, under the same rule
 * that no time or claim may appear unless it is in facts.json.
 */
import { rankHooks, type Panel } from './hookcheck';
import { timeEn, timeHi, windowEn, windowHi, type Facts, type FestivalFacts } from './facts';

const BRAND = { hi: 'संकल्प', en: 'Sankalp' };

/** The festival worth a post today: today's, else the nearest major one within three days, else the nearest vrat. */
export function featuredFestival(f: Facts): FestivalFacts | undefined {
  const soon = f.upcoming.filter((x) => x.daysAway <= 3);
  return f.today[0] ?? soon.find((x) => x.festival.kind === 'major') ?? soon[0];
}

export function whenBi(x: FestivalFacts) {
  if (x.daysAway === 0) return { hi: 'आज', en: 'today' };
  if (x.daysAway === 1) return { hi: 'कल', en: 'tomorrow' };
  return { hi: `${x.daysAway} दिन बाद`, en: `in ${x.daysAway} days` };
}

export function draftHooks(f: Facts): Panel[] {
  const tz = f.city.tz;
  const city = f.city.name;
  const rk = f.p.rahuKaal;
  const ab = f.p.abhijit;
  const hooks: string[] = [];
  if (rk) {
    hooks.push(
      `आज ${city.hi} में राहु काल ${windowHi(rk, tz)} — क्या आपका ज़रूरी काम इसी समय पर है?`,
      `Aaj ${city.en} mein Rahu kaal ${windowEn(rk, tz)} — aapka naya kaam iske pehle ya baad?`,
      `Rahu kaal in ${city.en} today: ${windowEn(rk, tz)}. Is your important call inside it?`,
    );
  }
  hooks.push(`आज ${f.tithi.name.hi} कब तक है? ${city.hi} में ${f.tithi.until.hi}`);
  // Ekadashi parana has to happen before Dwadashi ends: a true, dated, useful rule.
  if (f.p.tithi.value === 12 || f.p.tithi.value === 27) {
    hooks.push(`कल एकादशी का व्रत रखा? पारण द्वादशी खत्म होने से पहले करें — ${city.hi} में ${f.tithi.until.hi}`);
  }
  if (ab) hooks.push(`आज का सबसे शुभ समय कौनसा है? ${city.hi} में अभिजीत मुहूर्त ${windowHi(ab, tz)}`);
  const fest = featuredFestival(f);
  if (fest) {
    const w = whenBi(fest);
    const first = fest.keyTimes[0];
    hooks.push(`${fest.festival.name.hi} ${w.hi} है — आपके शहर में ${first.label.hi} कब? ${city.hi}: ${first.value.hi}`);
  }
  return rankHooks(hooks);
}

const tags = (f: Facts) => {
  const fest = featuredFestival(f);
  const t = ['#panchang', '#aajkapanchang', '#rahukaal', `#${f.tithi.name.en.toLowerCase().replace(/[^a-z]/g, '')}`];
  if (fest) t.push(`#${fest.festival.name.en.split(' /')[0].toLowerCase().replace(/[^a-z]/g, '')}`);
  return [...new Set(t)].slice(0, 5).join(' ');
};

export function captionHi(f: Facts): string {
  const tz = f.city.tz;
  const p = f.p;
  const fest = featuredFestival(f);
  const lines = [
    `🪔 आज का पंचांग · ${f.weekday.hi}, ${f.date.hi} · ${f.city.name.hi}`,
    '',
    `तिथि: ${f.tithi.paksha.hi} ${f.tithi.name.hi}, ${f.tithi.until.hi}`,
    `नक्षत्र: ${f.nakshatra.name.hi}, ${f.nakshatra.until.hi}`,
    `मास: ${f.masa.purnimanta.hi} (पूर्णिमांत) · विक्रम संवत ${f.vikramSamvat}`,
    p.sunrise && p.sunset ? `सूर्योदय ${timeHi(p.sunrise, tz)} · सूर्यास्त ${timeHi(p.sunset, tz)}` : '',
    p.abhijit ? `✅ अभिजीत मुहूर्त: ${windowHi(p.abhijit, tz)}` : '',
    p.rahuKaal ? `⛔ राहु काल: ${windowHi(p.rahuKaal, tz)}` : '',
    fest ? `\n📿 ${fest.festival.name.hi} ${whenBi(fest).hi}: ${fest.keyTimes.map((k) => `${k.label.hi} ${k.value.hi}`).join(' · ')}` : '',
    '',
    `समय ${f.city.name.hi} के लिए हैं। आपके शहर में ये कुछ मिनट आगे-पीछे होंगे — अपने शहर का सटीक पंचांग ${BRAND.hi} ऐप में (लिंक बायो में)।`,
    '',
    tags(f),
  ];
  return lines.filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
}

export function captionEn(f: Facts): string {
  const tz = f.city.tz;
  const p = f.p;
  const fest = featuredFestival(f);
  const lines = [
    `🪔 Today's Panchang · ${f.weekday.en}, ${f.date.en} · ${f.city.name.en}`,
    '',
    `Tithi: ${f.tithi.paksha.en} ${f.tithi.name.en}, ${f.tithi.until.en}`,
    `Nakshatra: ${f.nakshatra.name.en}, ${f.nakshatra.until.en}`,
    p.sunrise && p.sunset ? `Sunrise ${timeEn(p.sunrise, tz)} · Sunset ${timeEn(p.sunset, tz)}` : '',
    p.abhijit ? `✅ Abhijit muhurat: ${windowEn(p.abhijit, tz)}` : '',
    p.rahuKaal ? `⛔ Rahu kaal: ${windowEn(p.rahuKaal, tz)}` : '',
    fest ? `\n📿 ${fest.festival.name.en} ${whenBi(fest).en}: ${fest.keyTimes.map((k) => `${k.label.en} ${k.value.en}`).join(' · ')}` : '',
    '',
    `Times are for ${f.city.name.en}; your city will differ by a few minutes. Exact times for your city in the ${BRAND.en} app (link in bio).`,
    '',
    tags(f),
  ];
  return lines.filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
}

/** A faceless voiceover of about 30–45 seconds in Hindi, with what is on screen for every beat. */
export function voiceover(f: Facts, hook: string): { beats: { say: string; screen: string }[]; words: number; seconds: number } {
  const tz = f.city.tz;
  const p = f.p;
  const fest = featuredFestival(f);
  const beats: { say: string; screen: string }[] = [{ say: hook, screen: 'Card 2 (Rahu kaal by city), held; the hook as on-screen text' }];
  beats.push({
    say: `आज ${f.weekday.hi} है, ${f.tithi.paksha.hi} पक्ष की ${f.tithi.name.hi}, जो ${f.tithi.until.hi} रहेगी। नक्षत्र ${f.nakshatra.name.hi}।`,
    screen: 'Card 1 (panchang), slow push-in on the tithi',
  });
  if (p.rahuKaal && p.abhijit) {
    beats.push({
      say: `${f.city.name.hi} में राहु काल ${windowHi(p.rahuKaal, tz)} है — इस समय नया काम शुरू न करें। शुभ काम के लिए अभिजीत मुहूर्त ${windowHi(p.abhijit, tz)}।`,
      screen: 'Card 1, the Rahu kaal and Abhijit rows highlighted in turn',
    });
  }
  beats.push({ say: 'दूसरे शहरों में समय अलग है — अपना शहर स्क्रीन पर देखिए।', screen: 'Card 2, cities table, pause 2 s' });
  if (fest) {
    const k = fest.keyTimes[0];
    beats.push({
      say: `और ${whenBi(fest).hi} ${fest.festival.name.hi} है — ${f.city.name.hi} में ${k.label.hi} ${k.value.hi}।`,
      screen: 'Card 3 (festival)',
    });
  }
  beats.push({ say: `अपने शहर का सटीक समय रोज़ सुबह चाहिए, तो ${BRAND.hi} ऐप — लिंक बायो में।`, screen: 'App screen recording: the panchang for a different city' });
  const words = beats.reduce((n, b) => n + b.say.split(/\s+/).filter(Boolean).length, 0);
  // Assumes a calm narration pace of ~130 words a minute. Time one real read and adjust.
  return { beats, words, seconds: Math.round((words / 130) * 60) };
}

export function rashifalCaption(f: Facts): string {
  const rows = f.rashifal.map((r) => `${r.rashi.symbol} ${r.rashi.hi}: ${r.headline.hi}`);
  return [
    `🌙 आज का राशिफल · ${f.date.hi}`,
    `चंद्रमा दोपहर में ${f.moonRashiAtNoon.hi} राशि में। हर राशि का फल चंद्र गोचर से — चंद्रमा आपकी चंद्र राशि से किस भाव में है।`,
    '',
    ...rows,
    '',
    'अपनी चंद्र राशि नहीं पता? जन्म तिथि, समय और स्थान से संकल्प ऐप में निकालें (लिंक बायो में)।',
    '#rashifal #aajkarashifal #horoscope',
  ].join('\n');
}
