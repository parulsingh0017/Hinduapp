import { cravingFlavour, cravingOfDish, cravingsOfCuisines, flavourOfDish, FLAVOURS, meanFlavour } from './flavours';
import type { Flavour, FoodState, MealEvent, Mode, Now, Verdict } from './types';
import { clamp, daysBetween, norm, UNDATED } from './util';

export type DishStat = {
  key: string; placeKey: string; restaurant: string; dish: string; craving: string | null;
  orders: MealEvent[]; lastDate: string | null; verdict: Verdict | null;
};
export type PlaceStat = {
  key: string; restaurant: string; area: string | null;
  deliveries: MealEvent[]; visits: MealEvent[]; lastDate: string | null;
  verdict: Record<Mode, Verdict | null>; history: Verdict[];
  cravings: string[]; rank: number;
};
export type Learned = {
  today: string;
  places: Map<string, PlaceStat>;
  dishes: Map<string, DishStat>;
  /** Events that count as the user's own meals, newest first. */
  meals: MealEvent[];
  affinity: Map<string, { score: number; verdicts: Verdict[]; orders: MealEvent[] }>;
  lastCraving: Map<string, string>;
  flavour: Flavour | null;
  flavourByCraving: Map<string, Flavour>;
};

export const placeKey = norm;
export const dishKey = (restaurant: string, dish: string) => `${norm(restaurant)}|${norm(dish)}`;

const HAPPENED = (e: MealEvent) => e.type !== 'booking_only' && e.status !== 'cancelled' && e.status !== 'refunded';
/** A group-sized order teaches nothing until the user says it was theirs. */
export const isOwnMeal = (e: MealEvent) => HAPPENED(e) && e.date !== UNDATED && e.forMe !== false && !(e.maybeGroup && e.forMe !== true);
/** Late, wrong or soggy is the delivery's fault, so the food itself is not marked down. */
export const isDeliveryFault = (v: Verdict) => v.value === 'never_again' && !!v.reason && ['late', 'wrong_item', 'arrived_badly'].includes(v.reason);
const isAboutTaste = (v: Verdict) => !isDeliveryFault(v) && v.reason !== 'atmosphere' && v.reason !== 'overpriced';

const VALUE = { loved: 1, fine: 0.5, never_again: 0 } as const;
const newest = <T extends { date: string }>(a: T, b: T) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0);

export function learn(state: FoodState, now: Now): Learned {
  const today = now.date;
  const events = state.events.filter((e) => e.date <= today);
  const places = new Map<string, PlaceStat>();
  const dishes = new Map<string, DishStat>();
  const meals = events.filter(isOwnMeal).sort(newest);

  const placeFor = (restaurant: string, area: string | null) => {
    const key = placeKey(restaurant);
    let p = places.get(key);
    if (!p) {
      p = { key, restaurant, area, deliveries: [], visits: [], lastDate: null, verdict: { delivery: null, dine_in: null }, history: [], cravings: [], rank: 1000 };
      places.set(key, p);
    }
    p.area ??= area;
    return p;
  };
  const dishFor = (restaurant: string, dish: string) => {
    const key = dishKey(restaurant, dish);
    let d = dishes.get(key);
    if (!d) {
      d = { key, placeKey: placeKey(restaurant), restaurant, dish, craving: cravingOfDish(dish), orders: [], lastDate: null, verdict: null };
      dishes.set(key, d);
    }
    return d;
  };

  // A visit counts as "been there" even when the meal was for someone else.
  for (const e of events.filter(HAPPENED).sort(newest)) {
    const p = placeFor(e.restaurant, e.area);
    if (e.type === 'dine_in') p.visits.push(e);
    if (!isOwnMeal(e)) continue;
    if (e.type === 'delivery') p.deliveries.push(e);
    p.lastDate ??= e.date;
    for (const it of e.items) {
      const d = dishFor(e.restaurant, it.name);
      if (!d.orders.includes(e)) d.orders.push(e);
      d.lastDate ??= e.date;
      if (d.craving && !p.cravings.includes(d.craving)) p.cravings.push(d.craving);
    }
  }
  // Same-day ties go to the one recorded last.
  const verdicts = state.verdicts.filter((v) => v.forMe && v.date <= today).map((v, i) => ({ v, i })).sort((a, b) => newest(a.v, b.v) || b.i - a.i).map((x) => x.v);
  for (const v of verdicts) {
    const p = placeFor(v.restaurant, null);
    p.history.push(v);
    if (v.dish) {
      const d = dishFor(v.restaurant, v.dish);
      d.verdict ??= v;
      if (d.craving && !p.cravings.includes(d.craving)) p.cravings.push(d.craving);
    } else p.verdict[v.mode] ??= v;
  }
  // Places known only by name can still say what they serve ("Anand Biryani House").
  for (const s of state.saved) {
    const p = places.get(placeKey(s.place.name));
    if (p) for (const c of cravingsOfCuisines(s.place.cuisines)) if (!p.cravings.includes(c)) p.cravings.push(c);
  }
  for (const p of places.values()) {
    if (!p.cravings.length) {
      const c = cravingOfDish(p.restaurant);
      if (c) p.cravings.push(c);
    }
  }
  // Pairwise "better than" answers, replayed as simple Elo.
  for (const c of [...state.comparisons].sort((a, b) => (a.date < b.date ? -1 : 1))) {
    const w = places.get(c.winner);
    const l = places.get(c.loser);
    if (!w || !l) continue;
    const delta = 32 * (1 - 1 / (1 + 10 ** ((l.rank - w.rank) / 400)));
    w.rank += delta;
    l.rank -= delta;
  }

  // Taste for a kind of food: verdicts count fully, repeat orders only a little.
  const affinity: Learned['affinity'] = new Map();
  const lastCraving = new Map<string, string>();
  const slot = (c: string) => {
    let a = affinity.get(c);
    if (!a) affinity.set(c, (a = { score: 0.5, verdicts: [], orders: [] }));
    return a;
  };
  for (const e of meals) {
    const cs = new Set(e.items.map((i) => cravingOfDish(i.name)).filter((c): c is string => !!c));
    if (!cs.size) places.get(placeKey(e.restaurant))?.cravings.slice(0, 1).forEach((c) => cs.add(c));
    for (const c of cs) {
      slot(c).orders.push(e);
      if (!lastCraving.has(c)) lastCraving.set(c, e.date);
    }
  }
  const latest = [...dishes.values()].flatMap((d) => (d.verdict ? [d.verdict] : []))
    .concat([...places.values()].flatMap((p) => [p.verdict.delivery, p.verdict.dine_in].filter((v): v is Verdict => !!v)));
  for (const v of latest.filter(isAboutTaste)) {
    const cs = v.dish ? [cravingOfDish(v.dish)] : (places.get(placeKey(v.restaurant))?.cravings.slice(0, 2) ?? []);
    for (const c of cs) if (c) slot(c).verdicts.push(v);
  }
  const fade = (d: string) => 0.5 ** (daysBetween(d, today) / 240);
  for (const a of affinity.values()) {
    let sum = 0.5 * 1.5;
    let weight = 1.5;
    for (const v of a.verdicts) {
      const w = (v.dish ? 1 : 0.7) * Math.max(0.3, fade(v.date));
      sum += VALUE[v.value] * w;
      weight += w;
    }
    // Ordering a lot is a hint, not a verdict: capped so a single rating outweighs it.
    const habit = Math.min(0.8, a.orders.reduce((s, e) => s + 0.1 * fade(e.date), 0));
    if (a.orders.length >= 3) {
      sum += 0.7 * habit;
      weight += habit;
    }
    a.score = clamp(sum / weight);
  }

  const liked: { v: Flavour; w: number; c: string | null }[] = [];
  for (const d of dishes.values()) {
    const v = flavourOfDish(d.dish);
    if (!v) continue;
    if (d.verdict && isAboutTaste(d.verdict)) {
      if (d.verdict.value !== 'never_again') liked.push({ v, c: d.craving, w: d.verdict.value === 'loved' ? 1 : 0.3 });
    } else if (!d.verdict && d.orders.length >= 3) liked.push({ v, c: d.craving, w: 0.2 });
  }
  for (const p of places.values())
    for (const v of [p.verdict.delivery, p.verdict.dine_in])
      if (v?.value === 'loved') for (const c of p.cravings.slice(0, 2)) {
        const cf = cravingFlavour(c);
        if (cf) liked.push({ v: cf, c, w: 0.5 });
      }
  const nudge = (v: Flavour | null) =>
    v && (Object.fromEntries(FLAVOURS.map((k) => [k, clamp(v[k] + 0.25 * (state.prefs.flavourNudge[k] ?? 0))])) as Flavour);
  const flavourByCraving = new Map<string, Flavour>();
  for (const c of new Set(liked.map((l) => l.c)))
    if (c) flavourByCraving.set(c, nudge(meanFlavour(liked.filter((l) => l.c === c)))!);

  return { today, places, dishes, meals, affinity, lastCraving, flavour: nudge(meanFlavour(liked)), flavourByCraving };
}

export const hasVisited = (l: Learned, name: string) => {
  const p = l.places.get(placeKey(name));
  return !!p && (p.visits.length > 0 || !!p.verdict.dine_in || p.history.some((v) => v.mode === 'dine_in'));
};
/** Hard filter. A bad-tasting delivery also rules out a visit; a late one does not. */
export const isBanned = (l: Learned, name: string, mode: Mode) => {
  const p = l.places.get(placeKey(name));
  if (!p) return false;
  if (p.verdict[mode]?.value === 'never_again') return true;
  const other = p.verdict[mode === 'delivery' ? 'dine_in' : 'delivery'];
  return other?.value === 'never_again' && (other.reason === 'taste' || other.reason === null) && p.verdict[mode]?.value !== 'loved';
};
