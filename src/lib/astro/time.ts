/**
 * Time-zone helpers that work on Hermes and the web without a tz database
 * dependency. All astronomy runs in UTC; these convert to and from a city's
 * wall clock using Intl.
 */

const partsCache = new Map<string, Intl.DateTimeFormat>();

function formatter(timeZone: string) {
  let f = partsCache.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    partsCache.set(timeZone, f);
  }
  return f;
}

export type WallClock = { y: number; m: number; d: number; hh: number; mm: number; ss: number };

/** The wall-clock reading in `timeZone` at instant `date`. */
export function wallClock(date: Date, timeZone: string): WallClock {
  const out: Record<string, number> = {};
  for (const p of formatter(timeZone).formatToParts(date)) {
    if (p.type !== 'literal') out[p.type] = Number(p.value);
  }
  return { y: out.year, m: out.month, d: out.day, hh: out.hour % 24, mm: out.minute, ss: out.second };
}

/** Offset of `timeZone` from UTC at `date`, in minutes (IST = +330). */
export function tzOffsetMinutes(date: Date, timeZone: string): number {
  const w = wallClock(date, timeZone);
  const asUtc = Date.UTC(w.y, w.m - 1, w.d, w.hh, w.mm, w.ss);
  return Math.round((asUtc - date.getTime()) / 60000);
}

/** The instant at which the wall clock in `timeZone` reads y-m-d hh:mm. */
export function zonedToUtc(y: number, m: number, d: number, hh: number, mm: number, timeZone: string): Date {
  const guess = new Date(Date.UTC(y, m - 1, d, hh, mm));
  const off1 = tzOffsetMinutes(guess, timeZone);
  const first = new Date(guess.getTime() - off1 * 60000);
  const off2 = tzOffsetMinutes(first, timeZone);
  return off1 === off2 ? first : new Date(guess.getTime() - off2 * 60000);
}

/** Calendar date (in `timeZone`) that contains `date`, as a stable key. */
export function dateKey(date: Date, timeZone: string): string {
  const w = wallClock(date, timeZone);
  return `${w.y}-${String(w.m).padStart(2, '0')}-${String(w.d).padStart(2, '0')}`;
}

export function parseDateKey(key: string): { y: number; m: number; d: number } {
  const [y, m, d] = key.split('-').map(Number);
  return { y, m, d };
}

export function addDaysToKey(key: string, days: number): string {
  const { y, m, d } = parseDateKey(key);
  const t = new Date(Date.UTC(y, m - 1, d + days));
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}-${String(t.getUTCDate()).padStart(2, '0')}`;
}

/** 0 = Sunday … 6 = Saturday, for a calendar date key. */
export function weekdayOfKey(key: string): number {
  const { y, m, d } = parseDateKey(key);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function formatTime(date: Date | null | undefined, timeZone: string, locale: 'hi' | 'en' = 'en'): string {
  if (!date) return '—';
  const w = wallClock(date, timeZone);
  const h12 = w.hh % 12 === 0 ? 12 : w.hh % 12;
  const ampm = w.hh < 12 ? (locale === 'hi' ? 'AM' : 'AM') : 'PM';
  return `${String(h12).padStart(2, '0')}:${String(w.mm).padStart(2, '0')} ${ampm}`;
}

/** Today's weekday (0 = Sunday) in the given time zone, so every screen agrees with the chosen city. */
export function todayWeekday(timeZone: string): number {
  return weekdayOfKey(dateKey(new Date(), timeZone));
}
