import type { MealEvent, Now } from './types';

/** Same restaurant across platforms and branches: case, accents, punctuation and bracketed branch names are ignored. */
export const norm = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\(.*?\)/g, ' ')
    .replace(/&/g, ' and ')
    .replace(/['’`]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

const DAY = 86_400_000;
const utc = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
export const daysBetween = (from: string, to: string) => Math.round((utc(to) - utc(from)) / DAY);
export const addDays = (d: string, n: number) => new Date(utc(d) + n * DAY).toISOString().slice(0, 10);
export const weekday = (d: string) => new Date(utc(d)).getUTCDay();
export const isValidDate = (d: unknown): d is string =>
  typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(utc(d)) && new Date(utc(d)).toISOString().slice(0, 10) === d;

/** Marks a place as visited when the user can't say when. Never treated as a real date. */
export const UNDATED = '1970-01-01';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const dayName = (d: string) => DAYS[weekday(d)];

export type Daypart = 'morning' | 'lunch' | 'snack' | 'dinner' | 'late';
export const daypart = (hour: number): Daypart =>
  hour < 5 ? 'late' : hour < 11 ? 'morning' : hour < 16 ? 'lunch' : hour < 19 ? 'snack' : hour < 23 ? 'dinner' : 'late';
export const hourOf = (e: MealEvent) => (e.time ? +e.time.slice(0, 2) : null);

export const nowFrom = (d: Date): Now => ({
  date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
  hour: d.getHours(),
});

export const kmBetween = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const r = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * r) / 2) ** 2 +
    Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};

export const ago = (days: number) =>
  days <= 0 ? 'today' : days === 1 ? 'yesterday' : days < 14 ? `${days} days ago` : days < 60 ? `${Math.round(days / 7)} weeks ago` : `${Math.round(days / 30)} months ago`;
export const rupees = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
export const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
export const median = (xs: number[]) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
