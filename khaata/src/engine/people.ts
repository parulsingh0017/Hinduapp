import { placeKey } from './learn';
import type { Occasion, Rec, Verdict } from './types';
import { norm } from './util';

/**
 * People vouch for places. What earns someone trust is not followers but how often
 * their tips worked for this user, so the record is built from the user's own ratings.
 */
export const YOU = 'You';
export type Record_ = { given: number; tried: number; loved: number; /** 0 to 1. Starts at a half and moves with every tip tried. */ trust: number };

/** A tip counts as tried only if the rating came on or after the day it was given. */
export const outcome = (r: Rec, verdicts: Verdict[]) =>
  verdicts.filter((v) => placeKey(v.restaurant) === placeKey(r.restaurant) && v.forMe && v.date >= r.date).sort((a, b) => (a.date < b.date ? 1 : -1))[0]?.value ?? null;
export function recordOf(by: string, recs: Rec[], verdicts: Verdict[]): Record_ {
  const own = recs.filter((r) => r.by === by);
  const results = own.map((r) => outcome(r, verdicts)).filter((v) => v !== null);
  const loved = results.filter((v) => v === 'loved').length;
  return { given: own.length, tried: results.length, loved, trust: (loved + 1) / (results.length + 2) };
}
export const recordText = (r: Record_) => (r.tried ? `${r.loved} of ${r.tried} tips worked for you` : 'None of their tips tried yet');

/** The best tip for each place, from the person whose tips work most often. */
export function recsByPlace(recs: Rec[], verdicts: Verdict[]): Map<string, { rec: Rec; trust: number; others: number }> {
  const trust = new Map([...new Set(recs.map((r) => r.by))].map((by) => [by, recordOf(by, recs, verdicts).trust]));
  const out = new Map<string, { rec: Rec; trust: number; others: number }>();
  for (const rec of recs) {
    if (rec.by === YOU) continue;
    const k = placeKey(rec.restaurant);
    const t = trust.get(rec.by)!;
    const had = out.get(k);
    if (!had) out.set(k, { rec, trust: t, others: 0 });
    else out.set(k, t > had.trust ? { rec, trust: t, others: had.others + 1 } : { ...had, others: had.others + 1 });
  }
  return out;
}

export const GOOD_FOR: { v: Occasion; label: string }[] = [{ v: 'friends', label: 'Friends' }, { v: 'date', label: 'A date' }, { v: 'family', label: 'Family' }, { v: 'solo', label: 'Going alone' }, { v: 'office', label: 'Team lunch' }, { v: 'celebration', label: 'Celebrating' }];
const HEAD = ' recommends a place to eat';
/** Readable by a person, and by parseRec. That is how tips travel before there is a server. */
export const recText = (r: Rec, name: string) =>
  [`${name}${HEAD}`, '', `Place: ${[r.restaurant, r.area].filter(Boolean).join(' | ')}`, r.dish ? `Order: ${r.dish}` : null, `Why: ${r.why}`, r.goodFor ? `Good for: ${GOOD_FOR.find((g) => g.v === r.goodFor)!.label}` : null, '', 'Copy this whole message into Khaata to save it.'].filter((x) => x !== null).join('\n');

export function parseRec(text: string, id: string, date: string): Rec | null {
  const lines = text.split(/\r?\n/).map((l) => l.replace(/[*_]/g, '').trim());
  const head = lines.find((l) => l.endsWith(HEAD.trim()));
  const get = (k: string) => lines.find((l) => l.toLowerCase().startsWith(`${k}:`))?.slice(k.length + 1).trim() || null;
  const place = get('place');
  // Forwarded messages can carry a "[10:32 pm] Riya: " prefix before the name.
  const by = head?.slice(0, -HEAD.trim().length).replace(/^\[[^\]]*\]\s*/, '').split(':').at(-1)?.trim().slice(0, 30);
  if (!by || !place || norm(by) === norm(YOU)) return null;
  const [restaurant, area] = place.split('|').map((x) => x.trim());
  if (!norm(restaurant)) return null;
  return { id, by, restaurant: restaurant.slice(0, 60), area: area || null, dish: get('order')?.slice(0, 60) ?? null, why: (get('why') ?? '').slice(0, 200), goodFor: GOOD_FOR.find((g) => g.label === get('good for'))?.v ?? null, date };
}
