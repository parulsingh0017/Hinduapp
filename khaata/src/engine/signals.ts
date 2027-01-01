import { cravingLabel, cravingOfDish } from './flavours';
import { hasVisited, isBanned, type Learned } from './learn';
import type { MealEvent, Mode, Now } from './types';
import { ago, dayName, daypart, daysBetween, hourOf, median, rupees, weekday } from './util';

export type Signal = { kind: 'rut' | 'lost' | 'decline' | 'visit' | 'rhythm' | 'spend'; text: string; restaurant: string | null; evidence: string[] };
const PART = { morning: 'mornings', lunch: 'lunchtimes', snack: 'evenings', dinner: 'nights', late: 'late nights' } as const;

/** Patterns worth a line in the app. Each needs several repeats, so one odd week never becomes a "habit". */
export function signals(l: Learned, now: Now): Signal[] {
  const out: Signal[] = [];
  const since = (e: MealEvent) => daysBetween(e.date, now.date);

  for (const [c, a] of l.affinity) {
    const recent = a.orders.filter((e) => since(e) <= 9);
    if (recent.length >= 4) out.push({ kind: 'rut', restaurant: null, evidence: recent.map((e) => e.id), text: `${cravingLabel(c)[0].toUpperCase()}${cravingLabel(c).slice(1)} ${recent.length} times in 9 days. Want a change?` });
  }
  for (const p of l.places.values()) {
    for (const mode of ['delivery', 'dine_in'] as const) {
      const h = p.history.filter((v) => v.mode === mode && !v.dish);
      if (h.length >= 2 && h.some((v) => v.value === 'loved') && h[0].value !== 'loved' && h.findIndex((v) => v.value === 'loved') > 0)
        out.push({ kind: 'decline', restaurant: p.restaurant, evidence: h.map((v) => v.id), text: `You used to love ${p.restaurant}. Lately, not so much` });
    }
  }
  // Only call something lost if the user has kept eating elsewhere since.
  const lost = [...l.dishes.values()]
    .filter((d) => d.lastDate && !isBanned(l, d.restaurant, 'delivery') && d.verdict?.value !== 'never_again' && (d.verdict?.value === 'loved' || d.orders.length >= 4))
    .map((d) => ({ d, days: daysBetween(d.lastDate!, now.date) }))
    .filter((x) => x.days >= 60 && l.meals.filter((e) => e.date > x.d.lastDate!).length >= 5)
    .sort((a, b) => b.d.orders.length - a.d.orders.length)[0];
  if (lost) out.push({ kind: 'lost', restaurant: lost.d.restaurant, evidence: lost.d.orders.map((e) => e.id).concat(lost.d.verdict?.id ?? []), text: `${lost.d.dish} from ${lost.d.restaurant}: ${lost.d.orders.length >= 2 ? `ordered ${lost.d.orders.length} times` : 'you loved it'}, last ${ago(lost.days)}` });

  const visit = [...l.places.values()].filter((p) => p.deliveries.length >= 4 && !hasVisited(l, p.restaurant) && !isBanned(l, p.restaurant, 'dine_in')).sort((a, b) => b.deliveries.length - a.deliveries.length)[0];
  if (visit) out.push({ kind: 'visit', restaurant: visit.restaurant, evidence: visit.deliveries.map((e) => e.id), text: `${visit.deliveries.length} orders from ${visit.restaurant}, and you've never been` });

  const r = rhythm(l, now);
  if (r) out.push(r);

  const delivered = l.meals.filter((e) => e.type === 'delivery' && e.total != null && since(e) <= 180);
  const end = delivered.filter((e) => [0, 5, 6].includes(weekday(e.date)));
  const mid = delivered.filter((e) => ![0, 5, 6].includes(weekday(e.date)));
  if (end.length >= 5 && mid.length >= 5) out.push({ kind: 'spend', restaurant: null, evidence: delivered.map((e) => e.id), text: `You usually spend ${rupees(median(mid.map((e) => e.total!))!)} on a weekday order and ${rupees(median(end.map((e) => e.total!))!)} from Friday to Sunday` });
  return out;
}

/** The strongest food habit for this weekday and time of day, if there is one. */
function rhythm(l: Learned, now: Now): Signal | null {
  const part = daypart(now.hour);
  const here = l.meals.filter((e) => weekday(e.date) === weekday(now.date) && hourOf(e) != null && daypart(hourOf(e)!) === part);
  const counts = new Map<string, MealEvent[]>();
  for (const e of here) for (const c of new Set(e.items.map((i) => cravingOfDish(i.name)))) if (c) counts.set(c, [...(counts.get(c) ?? []), e]);
  const top = [...counts.entries()].sort((a, b) => b[1].length - a[1].length)[0];
  if (!top || top[1].length < 4 || top[1].length / here.length < 0.4) return null;
  return { kind: 'rhythm', restaurant: null, evidence: top[1].map((e) => e.id), text: `${dayName(now.date)} ${PART[part]} are usually ${cravingLabel(top[0])}: ${top[1].length} of ${here.length}` };
}

/** Which half of the app to open on. Null history falls back to weekend evenings out. */
export function likelyMode(l: Learned, now: Now): Mode {
  const part = daypart(now.hour);
  const here = l.meals.filter((e) => weekday(e.date) === weekday(now.date) && (hourOf(e) == null || daypart(hourOf(e)!) === part));
  if (here.length >= 4) return here.filter((e) => e.type === 'dine_in').length / here.length >= 0.5 ? 'dine_in' : 'delivery';
  return [5, 6, 0].includes(weekday(now.date)) && (part === 'dinner' || part === 'lunch' || part === 'snack') ? 'dine_in' : 'delivery';
}
