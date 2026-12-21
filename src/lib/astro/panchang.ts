/**
 * Panchang engine. Every value here is computed from planetary positions
 * (astronomy-engine, VSOP87/ELP based), not looked up from a table, so it
 * works for any city and any date.
 *
 * Conventions:
 *  - Sidereal longitudes use the Lahiri (Chitrapaksha) ayanamsa.
 *  - The "day" runs from local sunrise; tithi/nakshatra/yoga/karana are the
 *    ones current at sunrise, with the time each ends.
 *  - Lunar months are computed amanta (new moon to new moon); the purnimanta
 *    name used in North India is derived from it.
 */
import * as Astronomy from 'astronomy-engine';

import { addDaysToKey, parseDateKey, weekdayOfKey, zonedToUtc } from './time';

export type Place = { lat: number; lon: number; tz: string };

const DAY_MS = 86400000;
const SYNODIC = 29.530588;

const norm = (a: number) => ((a % 360) + 360) % 360;

/** Lahiri ayanamsa in degrees (≈1′ accuracy for 1900–2100). */
export function ayanamsa(date: Date): number {
  const years = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / (365.25 * DAY_MS);
  return 23.85306 + years * 0.0139694 + years * years * 3.1e-7;
}

export const sunTropical = (d: Date) => Astronomy.SunPosition(d).elon;
export const moonTropical = (d: Date) => Astronomy.EclipticGeoMoon(d).lon;
export const sunSidereal = (d: Date) => norm(sunTropical(d) - ayanamsa(d));
export const moonSidereal = (d: Date) => norm(moonTropical(d) - ayanamsa(d));
/** Moon − Sun elongation, 0..360. Tithi = 12° of this. */
export const elongation = (d: Date) => norm(Astronomy.MoonPhase(d));

/**
 * First instant after `start` at which an increasing angle crosses `boundary`
 * (degrees, mod 360). Steps in `stepH` hours, then bisects to ~1 second.
 */
function nextCrossing(angle: (d: Date) => number, boundary: number, start: Date, maxDays = 3, _stepH = 2): Date | null {
  return nextCrossingFrom(angle, norm(boundary), start, start.getTime() + maxDays * DAY_MS);
}

function nextCrossingFrom(angle: (d: Date) => number, target: number, start: Date, endMs: number): Date | null {
  let t0 = start.getTime();
  let a0 = angle(start);
  let left = norm(target - a0) || 360;
  const stepMs = 2 * 3600000;
  while (t0 < endMs) {
    const t1 = t0 + stepMs;
    const a1 = angle(new Date(t1));
    const moved = norm(a1 - a0);
    if (moved >= left) {
      let lo = t0;
      let hi = t1;
      const ref = a0;
      const need = left;
      while (hi - lo > 1000) {
        const mid = (lo + hi) / 2;
        if (norm(angle(new Date(mid)) - ref) >= need) hi = mid;
        else lo = mid;
      }
      return new Date(hi);
    }
    left -= moved;
    t0 = t1;
    a0 = a1;
  }
  return null;
}

export type Span<T> = { value: T; ends: Date | null };

export type TimeWindow = { start: Date; end: Date };

export type PanchangDay = {
  dateKey: string;
  weekday: number;
  sunrise: Date | null;
  sunset: Date | null;
  moonrise: Date | null;
  moonset: Date | null;
  nextSunrise: Date | null;
  /** Tithi number 1..30 at sunrise (1–15 Shukla, 16–30 Krishna). */
  tithi: Span<number>;
  nextTithi: Span<number>;
  nakshatra: Span<number>;
  yoga: Span<number>;
  /** Half-tithi index 0..59. */
  karana: Span<number>;
  paksha: 'shukla' | 'krishna';
  /** Index into MASA (0 = Chaitra), amanta reckoning. */
  masaAmanta: number;
  masaPurnimanta: number;
  adhikMasa: boolean;
  sunRashi: number;
  moonRashi: number;
  ritu: number;
  vikramSamvat: number;
  shakaSamvat: number;
  /** Fraction of the current tithi already elapsed at `now` (if today). */
  rahuKaal: TimeWindow | null;
  yamaganda: TimeWindow | null;
  gulika: TimeWindow | null;
  abhijit: TimeWindow | null;
  brahmaMuhurta: TimeWindow | null;
  /** Day and night choghadiya, 8 each. */
  choghadiya: { day: Choghadiya[]; night: Choghadiya[] } | null;
};

export type Choghadiya = TimeWindow & { kind: ChoghadiyaKind };
export type ChoghadiyaKind = 'amrit' | 'shubh' | 'labh' | 'char' | 'udveg' | 'kaal' | 'rog';

// Eighth-of-day segment (1-based) that each period occupies, by weekday Sun..Sat.
const RAHU_SEG = [8, 2, 7, 5, 6, 4, 3];
const YAMA_SEG = [5, 4, 3, 2, 1, 7, 6];
const GULIKA_SEG = [7, 6, 5, 4, 3, 2, 1];

// Choghadiya sequence starts with the weekday lord's period and follows this order.
const CHOG_ORDER: ChoghadiyaKind[] = ['udveg', 'char', 'labh', 'amrit', 'kaal', 'shubh', 'rog'];
const CHOG_DAY_START: ChoghadiyaKind[] = ['udveg', 'amrit', 'rog', 'labh', 'shubh', 'char', 'kaal'];
const CHOG_NIGHT_START: ChoghadiyaKind[] = ['shubh', 'char', 'kaal', 'udveg', 'amrit', 'rog', 'labh'];

function segment(start: Date, end: Date, n: number, of: number): TimeWindow {
  const len = (end.getTime() - start.getTime()) / of;
  return { start: new Date(start.getTime() + (n - 1) * len), end: new Date(start.getTime() + n * len) };
}

function chogSequence(first: ChoghadiyaKind, start: Date, end: Date): Choghadiya[] {
  const i0 = CHOG_ORDER.indexOf(first);
  return Array.from({ length: 8 }, (_, i) => ({
    kind: CHOG_ORDER[(i0 + i) % 7],
    ...segment(start, end, i + 1, 8),
  }));
}

function riseSet(body: Astronomy.Body, obs: Astronomy.Observer, dir: 1 | -1, from: Date, days = 1): Date | null {
  const t = Astronomy.SearchRiseSet(body, obs, dir, from, days);
  return t ? t.date : null;
}

/** Most recent new moon at or before `d`. */
export function previousNewMoon(d: Date): Date {
  const daysSince = elongation(d) / (360 / SYNODIC);
  const start = new Date(d.getTime() - (daysSince + 1.5) * DAY_MS);
  const t = Astronomy.SearchMoonPhase(0, start, 4);
  return t ? t.date : start;
}

export function nextNewMoon(d: Date): Date {
  const t = Astronomy.SearchMoonPhase(0, d, 32);
  return t ? t.date : new Date(d.getTime() + SYNODIC * DAY_MS);
}

/** Amanta month at instant `d`: index (0 = Chaitra) and whether it is adhik. */
export function lunarMonth(d: Date): { masa: number; adhik: boolean } {
  const r1 = Math.floor(sunSidereal(previousNewMoon(d)) / 30);
  const r2 = Math.floor(sunSidereal(nextNewMoon(d)) / 30);
  return { masa: (r1 + 1) % 12, adhik: r1 === r2 };
}

const tithiAt = (d: Date) => Math.floor(elongation(d) / 12) + 1;

export function computePanchang(dateKey: string, place: Place): PanchangDay {
  const { y, m, d } = parseDateKey(dateKey);
  const obs = new Astronomy.Observer(place.lat, place.lon, 0);
  const midnight = zonedToUtc(y, m, d, 0, 0, place.tz);
  const weekday = weekdayOfKey(dateKey);

  const sunrise = riseSet(Astronomy.Body.Sun, obs, 1, midnight);
  const sunset = riseSet(Astronomy.Body.Sun, obs, -1, sunrise ?? midnight);
  const nextSunrise = sunset ? riseSet(Astronomy.Body.Sun, obs, 1, sunset) : null;
  const nextMidnight = zonedToUtc(...ymd(addDaysToKey(dateKey, 1)), 0, 0, place.tz);
  const within = (t: Date | null) => (t && t < nextMidnight ? t : null);
  const moonrise = within(riseSet(Astronomy.Body.Moon, obs, 1, midnight));
  const moonset = within(riseSet(Astronomy.Body.Moon, obs, -1, midnight));

  const ref = sunrise ?? new Date(midnight.getTime() + 6 * 3600000);

  const e = elongation(ref);
  const tithi = Math.floor(e / 12) + 1;
  const tithiEnds = searchPhase(12 * tithi, ref);
  const nextT = (tithi % 30) + 1;
  const nextTithiEnds = tithiEnds ? searchPhase(12 * nextT, tithiEnds) : null;

  const halfIdx = Math.floor(e / 6);
  const karanaEnds = searchPhase(6 * (halfIdx + 1), ref);

  const NAK = 360 / 27;
  const msid = moonSidereal(ref);
  const nak = Math.floor(msid / NAK);
  const nakEnds = nextCrossing(moonSidereal, (nak + 1) * NAK, ref, 2, 1);

  const yogaAngle = (t: Date) => norm(sunSidereal(t) + moonSidereal(t));
  const ya = yogaAngle(ref);
  const yoga = Math.floor(ya / NAK);
  const yogaEnds = nextCrossing(yogaAngle, (yoga + 1) * NAK, ref, 2, 1);

  const ssid = sunSidereal(ref);
  const sunRashi = Math.floor(ssid / 30);
  const { masa, adhik } = lunarMonth(ref);
  const paksha = tithi <= 15 ? 'shukla' : 'krishna';

  // Vikram Samvat increments at Chaitra Shukla Pratipada; Shaka likewise.
  const beforeNewYear = m <= 4 && masa >= 9; // Pausha, Magha, Phalguna in Jan–Apr
  const vikramSamvat = y + (beforeNewYear ? 56 : 57);
  const shakaSamvat = y - (beforeNewYear ? 79 : 78);

  let rahuKaal: TimeWindow | null = null;
  let yamaganda: TimeWindow | null = null;
  let gulika: TimeWindow | null = null;
  let abhijit: TimeWindow | null = null;
  let brahmaMuhurta: TimeWindow | null = null;
  let choghadiya: PanchangDay['choghadiya'] = null;

  if (sunrise && sunset) {
    rahuKaal = segment(sunrise, sunset, RAHU_SEG[weekday], 8);
    yamaganda = segment(sunrise, sunset, YAMA_SEG[weekday], 8);
    gulika = segment(sunrise, sunset, GULIKA_SEG[weekday], 8);
    // Day = 15 muhurtas; Abhijit is the 8th.
    abhijit = segment(sunrise, sunset, 8, 15);
    // Night before sunrise = 15 muhurtas; Brahma muhurta is the 14th.
    const prevSunset = riseSet(Astronomy.Body.Sun, obs, -1, new Date(sunrise.getTime() - DAY_MS));
    if (prevSunset) brahmaMuhurta = segment(prevSunset, sunrise, 14, 15);
    if (nextSunrise) {
      choghadiya = {
        day: chogSequence(CHOG_DAY_START[weekday], sunrise, sunset),
        night: chogSequence(CHOG_NIGHT_START[weekday], sunset, nextSunrise),
      };
    }
  }

  return {
    dateKey,
    weekday,
    sunrise,
    sunset,
    moonrise,
    moonset,
    nextSunrise,
    tithi: { value: tithi, ends: tithiEnds },
    nextTithi: { value: nextT, ends: nextTithiEnds },
    nakshatra: { value: nak, ends: nakEnds },
    yoga: { value: yoga, ends: yogaEnds },
    karana: { value: halfIdx, ends: karanaEnds },
    paksha,
    masaAmanta: masa,
    masaPurnimanta: paksha === 'krishna' ? (masa + 1) % 12 : masa,
    adhikMasa: adhik,
    sunRashi,
    moonRashi: Math.floor(msid / 30),
    ritu: Math.floor(((sunRashi + 1) % 12) / 2),
    vikramSamvat,
    shakaSamvat,
    rahuKaal,
    yamaganda,
    gulika,
    abhijit: weekday === 3 ? null : abhijit, // Abhijit is not observed on Wednesdays
    brahmaMuhurta,
    choghadiya,
  };
}

function ymd(key: string): [number, number, number] {
  const { y, m, d } = parseDateKey(key);
  return [y, m, d];
}

function searchPhase(lon: number, from: Date): Date | null {
  const t = Astronomy.SearchMoonPhase(norm(lon), from, 3);
  return t ? t.date : null;
}

/** Light-weight: tithi at sunrise, sunset, midnight and the evening's moonrise (used for calendars). */
export function tithiAtSunrise(
  dateKey: string,
  place: Place,
): { tithi: number; tithiSunset: number; tithiMidnight: number; tithiMoonrise: number; masa: number; adhik: boolean; sunrise: Date } {
  const { y, m, d } = parseDateKey(dateKey);
  const obs = new Astronomy.Observer(place.lat, place.lon, 0);
  const midnight = zonedToUtc(y, m, d, 0, 0, place.tz);
  const sunrise = riseSet(Astronomy.Body.Sun, obs, 1, midnight) ?? new Date(midnight.getTime() + 6 * 3600000);
  const sunset = riseSet(Astronomy.Body.Sun, obs, -1, sunrise) ?? new Date(sunrise.getTime() + 12 * 3600000);
  // Nishita ≈ midpoint between sunset and the next sunrise (≈ sunrise + 24h).
  const nishita = new Date((sunset.getTime() + sunrise.getTime() + DAY_MS) / 2);
  // The first moonrise after sunset: the moon a Sankashti or Karwa Chauth fast is broken at.
  const moonrise = riseSet(Astronomy.Body.Moon, obs, 1, sunset) ?? sunset;
  const { masa, adhik } = lunarMonth(sunrise);
  return { tithi: tithiAt(sunrise), tithiSunset: tithiAt(sunset), tithiMidnight: tithiAt(nishita), tithiMoonrise: tithiAt(moonrise), masa, adhik, sunrise };
}

/** Moon sign and nakshatra at a birth instant (for the "find your rashi" flow). */
export function birthChart(instant: Date): { moonRashi: number; nakshatra: number; pada: number; sunRashi: number } {
  const ms = moonSidereal(instant);
  const NAK = 360 / 27;
  const nak = Math.floor(ms / NAK);
  return {
    moonRashi: Math.floor(ms / 30),
    nakshatra: nak,
    pada: Math.floor((ms - nak * NAK) / (NAK / 4)) + 1,
    sunRashi: Math.floor(sunSidereal(instant) / 30),
  };
}

/** Sidereal sankrantis (sun entering a rashi) between two instants. */
export function sankrantis(from: Date, to: Date): { rashi: number; at: Date }[] {
  const out: { rashi: number; at: Date }[] = [];
  let cursor = from;
  while (cursor < to) {
    const r = Math.floor(sunSidereal(cursor) / 30);
    const next = (r + 1) % 12;
    const tropTarget = norm(next * 30 + ayanamsa(cursor));
    const t = Astronomy.SearchSunLongitude(tropTarget, cursor, 40);
    if (!t || t.date > to) break;
    out.push({ rashi: next, at: t.date });
    cursor = new Date(t.date.getTime() + DAY_MS);
  }
  return out;
}
