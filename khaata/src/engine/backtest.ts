import { dishKey, isOwnMeal, learn } from './learn';
import { rankUsual } from './picks';
import type { FoodState } from './types';
import { hourOf } from './util';

export type Backtest = { ok: true; tested: number; engine: number; baseline: number; repeatable: number } | { ok: false; why: string };

/**
 * Hides the newest 20% of orders and, walking forward through them, asks: did
 * the top 3 contain what was really ordered? The bar is "always suggest the
 * three most frequent orders". It can only judge repeats: old orders cannot
 * show whether a brand-new suggestion would have been liked.
 */
export function backtest(state: FoodState): Backtest {
  const orders = state.events.filter((e) => e.type === 'delivery' && isOwnMeal(e) && e.items.length).sort((a, b) => (a.date + (a.time ?? '') < b.date + (b.time ?? '') ? -1 : 1));
  const n = Math.floor(orders.length * 0.2);
  if (orders.length < 20) return { ok: false, why: `Needs at least 20 orders with dishes. You have ${orders.length}.` };
  let engine = 0;
  let baseline = 0;
  let repeatable = 0;
  for (let i = orders.length - n; i < orders.length; i++) {
    const target = orders[i];
    const truth = new Set(target.items.map((it) => dishKey(target.restaurant, it.name)));
    const past = orders.slice(0, i);
    // Verdicts given after the fact would leak the answer, so only older ones count.
    const l = learn({ ...state, events: past, verdicts: state.verdicts.filter((v) => v.date < target.date) }, { date: target.date, hour: hourOf(target) ?? 20 });
    const counts = new Map<string, number>();
    for (const e of past) for (const it of e.items) counts.set(dishKey(e.restaurant, it.name), (counts.get(dishKey(e.restaurant, it.name)) ?? 0) + 1);
    if ([...truth].some((k) => counts.has(k))) repeatable++;
    const frequent = [...counts.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 3).map((x) => x[0]);
    if (rankUsual(l, { date: target.date, hour: hourOf(target) ?? 20 }, state.prefs.diet).slice(0, 3).some((u) => truth.has(u.dish.key))) engine++;
    if (frequent.some((k) => truth.has(k))) baseline++;
  }
  return { ok: true, tested: n, engine, baseline, repeatable };
}
