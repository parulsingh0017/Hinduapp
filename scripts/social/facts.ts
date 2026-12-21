/**
 * Everything a social post is allowed to say, computed from the panchang
 * engine. Copy and cards read from this and nothing else, so every number in
 * a post can be traced back to facts.json.
 */
import { CITIES, type City } from '../../src/data/cities';
import { DEITIES } from '../../src/data/deities';
import { festivalsBetween, ruleOf, type Festival } from '../../src/lib/astro/festivals';
import { MASA, NAKSHATRA, PAKSHA, RASHI, WEEKDAY, YOGA, tithiName, type Bi } from '../../src/lib/astro/names';
import { computePanchang, type ChoghadiyaKind, type PanchangDay, type TimeWindow } from '../../src/lib/astro/panchang';
import { dailyReading } from '../../src/lib/astro/rashifal';
import { addDaysToKey, dateKey, parseDateKey, wallClock, zonedToUtc } from '../../src/lib/astro/time';

// ---------- time words ----------

const pad = (n: number) => String(n).padStart(2, '0');

/** "सुबह 8:26", "शाम 5:37". Hindi speakers say the part of day, not AM/PM. */
export function timeHi(d: Date, tz: string): string {
  const { hh, mm } = wallClock(d, tz);
  const part = hh < 4 ? 'रात' : hh < 12 ? 'सुबह' : hh < 16 ? 'दोपहर' : hh < 20 ? 'शाम' : 'रात';
  return `${part} ${hh % 12 || 12}:${pad(mm)}`;
}

/** "8:26 AM". */
export function timeEn(d: Date, tz: string): string {
  const { hh, mm } = wallClock(d, tz);
  return `${hh % 12 || 12}:${pad(mm)} ${hh < 12 ? 'AM' : 'PM'}`;
}

/** "सुबह 8:26–9:44", or both parts spelled out when the window crosses one. */
export function windowHi(w: TimeWindow, tz: string): string {
  const a = timeHi(w.start, tz);
  const b = timeHi(w.end, tz);
  const [pa, ta] = a.split(' ');
  const [pb, tb] = b.split(' ');
  return pa === pb ? `${pa} ${ta}–${tb}` : `${a} – ${b}`;
}

/** "8:26–9:44 AM", or "11:52 AM – 12:36 PM". */
export function windowEn(w: TimeWindow, tz: string): string {
  const a = timeEn(w.start, tz);
  const b = timeEn(w.end, tz);
  return a.slice(-2) === b.slice(-2) ? `${a.slice(0, -3)}–${b}` : `${a} – ${b}`;
}

/** "शाम 5:37 तक" / "until 5:37 PM", with "tomorrow" when it runs past midnight. */
export function untilBi(end: Date | null, todayKey: string, tz: string): Bi {
  if (!end) return { hi: 'पूरे दिन', en: 'all day' };
  const next = dateKey(end, tz) !== todayKey;
  return {
    hi: `${next ? 'कल ' : ''}${timeHi(end, tz)} तक`,
    en: `until ${timeEn(end, tz)}${next ? ' tomorrow' : ''}`,
  };
}

export function dateBi(key: string): Bi {
  const { y, m, d } = parseDateKey(key);
  const at = new Date(Date.UTC(y, m - 1, d, 12));
  const f = (loc: string) => new Intl.DateTimeFormat(loc, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(at);
  return { hi: f('hi-IN'), en: f('en-GB') };
}

/** Today's date in a time zone, as YYYY-MM-DD. */
export const todayKey = (tz: string) => dateKey(new Date(), tz);

// ---------- the facts ----------

export const CHOG_NAME: Record<ChoghadiyaKind, Bi & { good: boolean }> = {
  amrit: { hi: 'अमृत', en: 'Amrit', good: true },
  shubh: { hi: 'शुभ', en: 'Shubh', good: true },
  labh: { hi: 'लाभ', en: 'Labh', good: true },
  char: { hi: 'चर', en: 'Char', good: false },
  udveg: { hi: 'उद्वेग', en: 'Udveg', good: false },
  kaal: { hi: 'काल', en: 'Kaal', good: false },
  rog: { hi: 'रोग', en: 'Rog', good: false },
};

/** How a festival is timed, which decides what time is worth printing. */
const AT_SUNSET = new Set(['pradosh', 'karwa-chauth', 'dhanteras', 'diwali', 'holika-dahan', 'sankashti']);
const AT_MOONRISE = new Set(['karwa-chauth', 'sankashti']);
const AT_MIDNIGHT = new Set(['janmashtami', 'maha-shivaratri', 'masik-shivaratri']);

export const festivalRule = (f: Festival) => f.id.replace(/-\d{4}-\d{2}-\d{2}$/, '').replace(/^(sankranti)-.*/, '$1');

export type FestivalFacts = {
  festival: Festival;
  rule: string;
  daysAway: number;
  deity?: Bi;
  /** The time a devotee actually needs on the day, chosen by the festival's rule. */
  keyTimes: { label: Bi; value: Bi }[];
  /**
   * The festival's tithi is kshaya: it begins after this day's sunrise and ends before the next,
   * so no sunrise sees it. The engine keeps it on the day it falls in, as Drik Panchang does.
   */
  kshaya: boolean;
  /** Traditions split on this date: a kshaya Ekadashi is kept a day later by Vaishnava calendars. */
  checkDate: boolean;
};

export type CityFacts = { city: City; p: PanchangDay };

export type Facts = {
  dateKey: string;
  date: Bi;
  weekday: Bi;
  city: City;
  p: PanchangDay;
  tithi: { name: Bi; paksha: Bi; until: Bi };
  nextTithi: Bi;
  nakshatra: { name: Bi; until: Bi };
  yoga: { name: Bi; until: Bi };
  masa: { purnimanta: Bi; amanta: Bi; adhik: boolean };
  vikramSamvat: number;
  goodChoghadiya: { kind: Bi; window: TimeWindow }[];
  cities: CityFacts[];
  today: FestivalFacts[];
  upcoming: FestivalFacts[];
  rashifal: { rashi: (typeof RASHI)[number]; index: number; headline: Bi; focus: Bi; favourable: boolean; score: number; house: number }[];
  moonRashiAtNoon: Bi;
};

function festivalFacts(f: Festival, fromKey: string, city: City): FestivalFacts {
  const rule = festivalRule(f);
  const p = computePanchang(f.dateKey, city);
  const tz = city.tz;
  const keyTimes: FestivalFacts['keyTimes'] = [];
  const add = (label: Bi, value: Bi) => keyTimes.push({ label, value });

  if (AT_MIDNIGHT.has(rule) && p.sunset && p.nextSunrise) {
    // Nishita kaal: the 8th of 15 muhurtas of the night.
    const len = (p.nextSunrise.getTime() - p.sunset.getTime()) / 15;
    const w = { start: new Date(p.sunset.getTime() + 7 * len), end: new Date(p.sunset.getTime() + 8 * len) };
    add({ hi: 'निशीथ काल पूजा', en: 'Nishita puja' }, { hi: windowHi(w, tz), en: windowEn(w, tz) });
  }
  if (AT_MOONRISE.has(rule) && p.moonrise) {
    add({ hi: 'चंद्रोदय', en: 'Moonrise' }, { hi: timeHi(p.moonrise, tz), en: timeEn(p.moonrise, tz) });
  }
  if (AT_SUNSET.has(rule) && p.sunset) {
    add({ hi: 'सूर्यास्त', en: 'Sunset' }, { hi: timeHi(p.sunset, tz), en: timeEn(p.sunset, tz) });
  }
  if (keyTimes.length === 0 && p.sunrise) {
    add({ hi: 'सूर्योदय', en: 'Sunrise' }, { hi: timeHi(p.sunrise, tz), en: timeEn(p.sunrise, tz) });
  }
  if (p.abhijit && rule !== 'sankranti') {
    add({ hi: 'अभिजीत मुहूर्त', en: 'Abhijit muhurat' }, { hi: windowHi(p.abhijit, tz), en: windowEn(p.abhijit, tz) });
  }
  if (p.rahuKaal) {
    add({ hi: 'राहु काल (टालें)', en: 'Rahu kaal (avoid)' }, { hi: windowHi(p.rahuKaal, tz), en: windowEn(p.rahuKaal, tz) });
  }
  const next = computePanchang(addDaysToKey(f.dateKey, 1), city);
  const ruleTithis = ruleOf(rule)?.tithis ?? [];
  const kshaya =
    !ruleTithis.includes(p.tithi.value) && ruleTithis.includes(p.nextTithi.value) && next.tithi.value !== p.nextTithi.value;
  if (kshaya && p.tithi.ends) {
    // Print the festival's own tithi window: the udaya tithi would name a different tithi.
    const tn = tithiName(p.nextTithi.value);
    const w = { start: p.tithi.ends, end: p.nextTithi.ends ?? p.tithi.ends };
    const endsNext = dateKey(w.end, tz) !== f.dateKey;
    add(
      { hi: `${tn.hi} तिथि`, en: `${tn.en} tithi` },
      {
        hi: `${timeHi(w.start, tz)} से ${endsNext ? 'कल ' : ''}${timeHi(w.end, tz)} तक`,
        en: `${timeEn(w.start, tz)} to ${timeEn(w.end, tz)}${endsNext ? ' tomorrow' : ''}`,
      },
    );
  } else {
    const t = untilBi(p.tithi.ends, f.dateKey, tz);
    const tn = tithiName(p.tithi.value);
    add({ hi: 'उदया तिथि', en: 'Tithi at sunrise' }, { hi: `${tn.hi}, ${t.hi}`, en: `${tn.en}, ${t.en}` });
  }

  const daysAway = Math.round((Date.parse(f.dateKey) - Date.parse(fromKey)) / 86400000);
  const deity = DEITIES.find((d) => d.id === f.deityId)?.name;
  return { festival: f, rule, daysAway, deity, keyTimes, kshaya, checkDate: kshaya && /ekadashi/.test(rule) };
}

export function gatherFacts(key: string, city: City, tableCities: City[], lookahead = 7): Facts {
  const tz = city.tz;
  const p = computePanchang(key, city);
  const until = (d: Date | null) => untilBi(d, key, tz);

  const all = festivalsBetween(key, lookahead + 1, city);
  const today = all.filter((f) => f.dateKey === key).map((f) => festivalFacts(f, key, city));
  const upcoming = all
    .filter((f) => f.dateKey > key && f.dateKey <= addDaysToKey(key, lookahead))
    .map((f) => festivalFacts(f, key, city));

  const { y, m, d } = parseDateKey(key);
  const noon = zonedToUtc(y, m, d, 12, 0, tz);
  const rashifal = RASHI.map((rashi, index) => {
    const r = dailyReading(index, noon, p.weekday);
    // luckyNumber and luckyColor are left out on purpose: they have no astronomical basis.
    return { rashi, index, headline: r.headline, focus: r.focus, favourable: r.favourable, score: r.score, house: r.house };
  });
  const moonAtNoon = rashifal.find((r) => r.house === 1)!.rashi;

  const masaP = MASA[p.masaPurnimanta];
  const masaA = MASA[p.masaAmanta];
  return {
    dateKey: key,
    date: dateBi(key),
    weekday: WEEKDAY[p.weekday],
    city,
    p,
    tithi: { name: tithiName(p.tithi.value), paksha: PAKSHA[p.paksha], until: until(p.tithi.ends) },
    nextTithi: tithiName(p.nextTithi.value),
    nakshatra: { name: NAKSHATRA[p.nakshatra.value], until: until(p.nakshatra.ends) },
    yoga: { name: YOGA[p.yoga.value], until: until(p.yoga.ends) },
    masa: { purnimanta: masaP, amanta: masaA, adhik: p.adhikMasa },
    vikramSamvat: p.vikramSamvat,
    goodChoghadiya: (p.choghadiya?.day ?? [])
      .filter((c) => CHOG_NAME[c.kind].good)
      .map((c) => ({ kind: CHOG_NAME[c.kind], window: { start: c.start, end: c.end } })),
    cities: tableCities.map((c) => ({ city: c, p: c.id === city.id ? p : computePanchang(key, c) })),
    today,
    upcoming,
    rashifal,
    moonRashiAtNoon: { hi: moonAtNoon.hi, en: moonAtNoon.en },
  };
}

/** The flat, human-checkable record written next to every post. */
export function factsRecord(f: Facts) {
  const tz = f.city.tz;
  const w = (x: TimeWindow | null) => (x ? windowEn(x, tz) : null);
  const t = (x: Date | null) => (x ? timeEn(x, tz) : null);
  return {
    date: f.dateKey,
    city: f.city.name.en,
    timeZone: tz,
    method: 'Computed by src/lib/astro (astronomy-engine, Lahiri ayanamsa), udaya tithi.',
    weekday: f.weekday.en,
    tithi: `${f.tithi.paksha.en} ${f.tithi.name.en}, ${f.tithi.until.en}`,
    nakshatra: `${f.nakshatra.name.en}, ${f.nakshatra.until.en}`,
    yoga: `${f.yoga.name.en}, ${f.yoga.until.en}`,
    masa: { purnimanta: f.masa.purnimanta.en, amanta: f.masa.amanta.en, adhik: f.masa.adhik },
    vikramSamvat: f.vikramSamvat,
    sunrise: t(f.p.sunrise),
    sunset: t(f.p.sunset),
    moonrise: t(f.p.moonrise),
    rahuKaal: w(f.p.rahuKaal),
    yamaganda: w(f.p.yamaganda),
    gulika: w(f.p.gulika),
    abhijit: w(f.p.abhijit),
    brahmaMuhurta: w(f.p.brahmaMuhurta),
    goodChoghadiya: f.goodChoghadiya.map((c) => `${c.kind.en} ${windowEn(c.window, tz)}`),
    rahuKaalByCity: Object.fromEntries(f.cities.map((c) => [c.city.name.en, c.p.rahuKaal ? windowEn(c.p.rahuKaal, c.city.tz) : null])),
    festivalsToday: f.today.map((x) => ({ name: x.festival.name.en, ...(x.checkDate ? { checkDate: 'kshaya Ekadashi: Smarta date; Vaishnava calendars fast the next day' } : {}), keyTimes: x.keyTimes.map((k) => `${k.label.en}: ${k.value.en}`) })),
    upcoming: f.upcoming.map((x) => ({ date: x.festival.dateKey, inDays: x.daysAway, name: x.festival.name.en, ...(x.checkDate ? { checkDate: 'kshaya Ekadashi: Smarta date; Vaishnava calendars fast the next day' } : {}) })),
    moonSignAtNoon: f.moonRashiAtNoon.en,
    rashifal: f.rashifal.map((r) => ({ rashi: r.rashi.en, houseFromMoon: r.house, favourable: r.favourable, headline: r.headline.en })),
  };
}

export const findCity = (id: string): City | undefined => CITIES.find((c) => c.id === id.trim().toLowerCase());
export { CITIES };
