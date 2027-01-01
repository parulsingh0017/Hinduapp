import type { EventStatus, EventType, MealEvent, Verdict, VerdictValue } from './types';
import { isValidDate, norm } from './util';

export type ImportResult =
  | { ok: false; error: string }
  | { ok: true; events: MealEvent[]; verdicts: Verdict[]; duplicates: number; skipped: string[]; coverage: { from: string | null; to: string | null; gaps: string[] } };

const obj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const str = (x: unknown) => (typeof x === 'string' && x.trim() ? x.trim() : null);
const num = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : null);
const oneOf = <T extends string>(x: unknown, xs: readonly T[]) => (xs.includes(x as T) ? (x as T) : null);

const TYPES: readonly EventType[] = ['delivery', 'dine_in', 'booking_only'];
const STATUSES: readonly EventStatus[] = ['completed', 'cancelled', 'refunded', 'unknown'];
const VALUES: readonly VerdictValue[] = ['loved', 'fine', 'never_again'];
const REASONS = ['taste', 'arrived_badly', 'late', 'wrong_item', 'overpriced', 'atmosphere'] as const;

/** The quiz in Gmail returns free text, so common phrasings are mapped and anything else is left unset. */
const readReason = (x: unknown) => {
  const s = str(x);
  if (!s) return null;
  const exact = oneOf(s, REASONS);
  if (exact) return exact;
  const t = norm(s);
  if (/\b(late|slow|delay)/.test(t)) return 'late';
  if (/\b(wrong|missing)/.test(t)) return 'wrong_item';
  if (/\b(cold|soggy|spilt|spilled|leak)/.test(t)) return 'arrived_badly';
  if (/\b(expensive|overpriced|pricey|price)/.test(t)) return 'overpriced';
  if (/\b(noisy|crowd|ambience|atmosphere|service)/.test(t)) return 'atmosphere';
  if (/\b(taste|bland|oily|stale|bad food)/.test(t)) return 'taste';
  return null;
};
const fingerprint = (e: MealEvent) => `${e.type}|${norm(e.restaurant)}|${e.date}|${e.total ?? e.items.map((i) => norm(i.name)).sort().join(',')}`;

export function parseImport(text: string, existing: MealEvent[] = []): ImportResult {
  // Tolerates a file pasted with its ```json fence or a stray byte-order mark.
  const cleaned = text.replace(/^\uFEFF/, '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  let raw: unknown;
  try {
    raw = JSON.parse(cleaned);
  } catch {
    return { ok: false, error: 'This is not valid JSON. Ask for the file again, or check it copied completely.' };
  }
  if (!obj(raw) || !Array.isArray(raw.events)) return { ok: false, error: 'No "events" list found. This does not look like food_history.json.' };

  const skipped: string[] = [];
  const events: MealEvent[] = [];
  const seen = new Map<string, MealEvent[]>();
  const remember = (e: MealEvent) => seen.set(fingerprint(e), [...(seen.get(fingerprint(e)) ?? []), e]);
  existing.forEach(remember);
  const ids = new Set(existing.map((e) => e.id));
  let duplicates = 0;
  raw.events.forEach((x, i) => {
    const at = `Entry ${i + 1}`;
    if (!obj(x)) return void skipped.push(`${at}: not an entry`);
    const restaurant = str(x.restaurant);
    const type = oneOf(x.type, TYPES);
    if (!restaurant || !norm(restaurant)) return void skipped.push(`${at}: no restaurant name`);
    if (!type) return void skipped.push(`${at} (${restaurant}): unknown type`);
    if (!isValidDate(x.date)) return void skipped.push(`${at} (${restaurant}): no usable date`);
    const time = str(x.time);
    const e: MealEvent = {
      id: '', type, platform: str(x.platform) ?? 'other', restaurant, area: str(x.area), city: str(x.city), date: x.date,
      time: time && /^([01]\d|2[0-3]):[0-5]\d$/.test(time) ? time : null,
      items: (Array.isArray(x.items) ? x.items : []).flatMap((it) => {
        const name = obj(it) ? str(it.name) : str(it);
        return name ? [{ name, quantity: (obj(it) && num(it.quantity)) || 1, price: obj(it) ? num(it.price_inr) : null }] : [];
      }),
      total: num(x.total_inr), status: oneOf(x.status, STATUSES) ?? 'unknown', maybeGroup: x.maybe_group_order === true,
      forMe: typeof x.for_me === 'boolean' ? x.for_me : null, companions: str(x.companions), note: str(x.note),
    };
    // Without a total or dishes, two same-day entries cannot be told apart, so both are kept.
    const comparable = e.total != null || e.items.length > 0;
    // Two sources can both report one order, hours apart only if it is really a second order.
    if (comparable && seen.get(fingerprint(e))?.some((t) => !t.time || !e.time || Math.abs(minutes(t.time) - minutes(e.time)) <= 90)) {
      duplicates++;
      return;
    }
    let id = str(x.id) ?? `evt_${i + 1}`;
    while (ids.has(id)) id += '_2';
    ids.add(id);
    e.id = id;
    remember(e);
    events.push(e);
  });

  const date = isValidDate(raw.generated_on) ? raw.generated_on : (events.map((e) => e.date).sort().at(-1) ?? '2000-01-01');
  const verdicts: Verdict[] = (Array.isArray(raw.verdicts) ? raw.verdicts : []).flatMap((v, i) => {
    const restaurant = obj(v) ? str(v.restaurant) : null;
    const value = obj(v) ? oneOf(v.verdict, VALUES) : null;
    if (!obj(v) || !restaurant || !value) {
      skipped.push(`Verdict ${i + 1}: missing restaurant or verdict`);
      return [];
    }
    const mode = oneOf(v.mode, ['delivery', 'dine_in'] as const) ?? 'delivery';
    // The id comes from the content, so importing the same answers twice changes nothing.
    const at = isValidDate(v.date) ? v.date : date;
    return [{ id: `imp:${norm(restaurant)}|${norm(str(v.dish) ?? '')}|${mode}|${at}`, restaurant, dish: str(v.dish), mode, value, forMe: v.for_me !== false, reason: value === 'never_again' ? readReason(v.reason) : null, date: at }];
  });
  const c = obj(raw.coverage) ? raw.coverage : {};
  return { ok: true, events, verdicts, duplicates, skipped, coverage: { from: str(c.from), to: str(c.to), gaps: (Array.isArray(c.gaps) ? c.gaps : []).flatMap((g) => str(g) ?? []) } };
}
const minutes = (t: string) => +t.slice(0, 2) * 60 + +t.slice(3);
