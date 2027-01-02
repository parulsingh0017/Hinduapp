import {
  cravingFlavour, cravingLabel, cravingOfDish, cravingsOfCuisines, dishBreaksDiet, flavourOfDish, FLAVOUR_WORD, meanFlavour, relatives, similarity, topFlavours,
} from './flavours';
import { specialityOf } from './clusters';
import { hasVisited, isBanned, type DishStat, type Learned, placeKey } from './learn';
import { recsByPlace } from './people';
import type { Confidence, Diet, Flavour, FoodState, Mood, Now, Occasion, Pick, Place, Prefs, Reason, Rec, Saved, Swipe } from './types';
import { ago, clamp, daypart, daysBetween, hourOf, kmBetween, rupees, weekday } from './util';

export type RejectReason = 'too_far' | 'too_pricey' | 'not_in_mood' | 'been_there' | 'other';
/** Lives for one sitting only. "Not in the mood" is never stored as a dislike. */
export type Rejection = { key: string; restaurant: string; craving: string | null; km: number | null; price: number | null; reason: RejectReason; /** Only set while dealing: the food of a card already in this deck. */ dealt?: string | null };
export type OutContext = {
  occasion?: Occasion | null; mood?: Mood | null; area?: string | null; maxPriceForTwo?: number | null;
  /** Dietary need of anyone at the table. The stricter of this and the user's own applies. */
  diet?: Diet; favourites?: boolean;
  /** Only these kinds of food, or only places saved for later. */
  only?: string[] | null; savedOnly?: boolean; near?: { lat: number; lng: number } | null; rejected?: Rejection[];
};

const WEIGHTS = { taste: 0.4, context: 0.15, distance: 0.12, novelty: 0.08, saved: 0.1, standing: 0.15 } as const;
/** Added on top: a tip from someone whose tips work is worth about as much as a rating of your own. */
const TIP = 0.24;
const RECENT_DAYS = 14;
/**
 * What people tend to eat on an occasion. A weak hint, used only where the source says
 * nothing about a place's mood, and never given as a reason.
 */
const SUITS: Partial<Record<Occasion, string[]>> = {
  date: ['pasta', 'japanese', 'thai', 'korean', 'pizza', 'cafe'], family: ['north', 'thali', 'dosa', 'biryani', 'andhra', 'kerala', 'seafood'],
  office: ['north', 'biryani', 'thali', 'chinese', 'pizza'], friends: ['pizza', 'kebab', 'chinese', 'burger', 'biryani', 'momo', 'chaat', 'mexican', 'korean'],
  solo: ['dosa', 'japanese', 'burger', 'cafe', 'roll', 'momo', 'salad'], celebration: ['north', 'seafood', 'kebab', 'pasta', 'japanese'],
};
const STRICT: Diet[] = ['none', 'veg', 'pure_veg', 'jain'];
export const stricter = (a: Diet, b: Diet) => (STRICT.indexOf(a) > STRICT.indexOf(b) ? a : b);

/** Places never change once loaded, so their food is worked out once. A city can hold hundreds. */
const once = <T,>(f: (p: Place) => T) => {
  const seen = new WeakMap<Place, { v: T }>();
  return (p: Place) => {
    let hit = seen.get(p);
    if (!hit) seen.set(p, (hit = { v: f(p) }));
    return hit.v;
  };
};
export const placeCravings = once((p: Place) => {
  if (p.kinds) return p.kinds;
  const out = cravingsOfCuisines(p.cuisines);
  for (const d of p.dishes) {
    const c = cravingOfDish(d);
    if (c && !out.includes(c)) out.push(c);
  }
  if (!out.length) {
    const c = cravingOfDish(p.name);
    if (c) out.push(c);
  }
  return out;
});
export const placeFlavour = once((p: Place): Flavour | null => {
  const fromDishes = p.dishes.map(flavourOfDish).filter((v): v is Flavour => !!v);
  const vs = fromDishes.length ? fromDishes : placeCravings(p).slice(0, 2).map(cravingFlavour).filter((v): v is Flavour => !!v);
  return meanFlavour(vs.map((v) => ({ v, w: 1 })));
});

/** Needs that matter for health or faith are never guessed: unknown fails pure veg and Jain. */
export const fitsDiet = (p: Place, diet: Diet) =>
  diet === 'none' ? true : diet === 'veg' ? p.pureVeg === true || p.vegOptions !== false : diet === 'pure_veg' ? p.pureVeg === true : p.jain === true;

const confidenceFor = (n: number): Confidence => (n >= 3 ? 'high' : n >= 1 ? 'medium' : 'low');

function tasteReason(l: Learned, cravings: string[], exclude: string): Reason | null {
  const key = placeKey(exclude);
  const loved = cravings
    .flatMap((c) => (l.affinity.get(c)?.verdicts ?? []).map((v) => ({ v, c })))
    .filter((x) => x.v.value === 'loved' && placeKey(x.v.restaurant) !== key)
    .sort((a, b) => (l.places.get(placeKey(b.v.restaurant))?.rank ?? 0) - (l.places.get(placeKey(a.v.restaurant))?.rank ?? 0) || (b.v.dish ? 1 : 0) - (a.v.dish ? 1 : 0));
  if (loved[0]) {
    const { v, c } = loved[0];
    return { factor: 'taste', evidence: [v.id], text: v.dish ? `You loved the ${v.dish} at ${v.restaurant}. They do ${cravingLabel(c)} here too` : `You loved ${v.restaurant}. They do ${cravingLabel(c)} here too` };
  }
  const habit = cravings.map((c) => ({ c, o: l.affinity.get(c)?.orders ?? [] })).sort((a, b) => b.o.length - a.o.length)[0];
  if (habit && habit.o.length >= 3)
    return { factor: 'taste', evidence: habit.o.map((e) => e.id), text: `You've ordered ${cravingLabel(habit.c)} ${habit.o.length} times, though you haven't rated it` };
  return null;
}

/** What the last two weeks of swipes say about each kind of food. A skip counts a third of a like: it may only mean "not today". */
export function recentLean(swipes: Swipe[], now: Now) {
  const out = new Map<string, { lean: number; likes: number }>();
  for (const s of swipes) {
    const days = daysBetween(s.date, now.date);
    if (!s.craving || days < 0 || days > RECENT_DAYS) continue;
    const had = out.get(s.craving) ?? { lean: 0, likes: 0 };
    out.set(s.craving, { lean: had.lean + (s.how === 'super' ? 2 : s.how === 'like' ? 1 : -0.35) * (1 - days / (RECENT_DAYS + 1)), likes: had.likes + (s.how === 'nope' ? 0 : 1) });
  }
  return out;
}
/** How sure it is that this is a real, settled place. The sample and OpenStreetMap do not say, so they sit in the middle. */
const standingOf = once((p: Place) => (p.source !== 'city' ? 0.5 : clamp(0.1 + 0.5 * (p.listed ?? 0) + (p.classic ? 0.4 : 0) - Math.min(0.35, ((p.branches ?? 1) - 1) / 60) - (placeCravings(p).length ? 0 : 0.2))));
/** Shuffles near-equals once a day, so the city does not always start at the letter A. */
const shuffle = (s: string) => {
  let h = 7;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  return h / 9973;
};

type Scored = { rec: Rec | null; home: Prefs['home']; place: Place; cravings: string[]; flavour: Flavour | null; km: number | null; saved: Saved | null; taste: number; known: number; score: number; factors: Record<string, number>; reason: Reason };

/** Everything going out could suggest: nearby places, saved ones, and kitchens only ever ordered from. */
export function candidates(places: Place[], l: Learned, saved: Saved[], recs: Rec[] = []): Place[] {
  const out = new Map<string, Place>();
  for (const s of saved) out.set(placeKey(s.place.name), s.place);
  for (const p of places) {
    const k = placeKey(p.name);
    if (k && !out.has(k)) out.set(k, p);
  }
  for (const r of recs) {
    const k = placeKey(r.restaurant);
    if (k && !out.has(k)) out.set(k, { id: `tip:${k}`, name: r.restaurant, area: r.area, lat: null, lng: null, cuisines: [], moods: [], dishes: r.dish ? [r.dish] : [], priceForTwo: null, pureVeg: null, vegOptions: null, jain: null, source: 'user' });
  }
  for (const s of l.places.values())
    if (!out.has(s.key)) out.set(s.key, {
      id: `known:${s.key}`, name: s.restaurant, area: s.area, lat: null, lng: null, cuisines: [], moods: [],
      dishes: [...l.dishes.values()].filter((d) => d.placeKey === s.key).map((d) => d.dish),
      priceForTwo: null, pureVeg: null, vegOptions: null, jain: null, source: 'user',
    });
  return [...out.values()];
}

export function scoreOut(places: Place[], l: Learned, state: FoodState, now: Now, ctx: OutContext = {}): Scored[] {
  const diet = stricter(state.prefs.diet, ctx.diet ?? 'none');
  const from = ctx.near ?? state.prefs.home;
  const rejected = ctx.rejected ?? [];
  const maxKm = Math.min(...rejected.filter((r) => r.reason === 'too_far' && r.km != null).map((r) => r.km! * 0.8), Infinity);
  const maxPrice = Math.min(ctx.maxPriceForTwo ?? Infinity, ...rejected.filter((r) => r.reason === 'too_pricey' && r.price != null).map((r) => r.price! - 1));
  const offMood = new Set(rejected.filter((r) => r.reason === 'not_in_mood').map((r) => r.craving));
  const gone = new Set(rejected.map((r) => placeKey(r.restaurant)));

  const tips = recsByPlace(state.recs ?? [], state.verdicts);
  const recent = recentLean(state.swipes ?? [], now);
  // A chain counts as one place, so pick its branch in the area asked for, not just the nearest.
  const pool = ctx.area ? places.filter((p) => p.area === ctx.area) : places;
  const reach = ctx.area || ctx.near ? Infinity : (state.prefs.home?.reach ?? Infinity);
  const savedKeys = new Set(state.saved.map((s) => placeKey(s.place.name)));

  return candidates(pool, l, state.saved, state.recs).flatMap((place): Scored[] => {
    const key = placeKey(place.name);
    if (gone.has(key) || (ctx.savedOnly && !savedKeys.has(key)) || (ctx.area && place.area !== ctx.area)) return [];
    const tip = tips.get(key) ?? null;
    const visited = hasVisited(l, place.name);
    const stat = l.places.get(key);
    const cravings = placeCravings(place);
    const km = from && place.lat != null && place.lng != null ? kmBetween(from, { lat: place.lat, lng: place.lng }) : null;
    if (visited !== !!ctx.favourites) return [];
    if (km != null && km > reach && !tip && !savedKeys.has(key)) return [];
    if (isBanned(l, place.name, 'dine_in') || !fitsDiet(place, diet)) return [];
    if (ctx.favourites && ![stat?.verdict.dine_in, ...(stat?.history ?? [])].some((v) => v?.value === 'loved' && v.mode === 'dine_in')) return [];
    if (ctx.only && !cravings.some((c) => ctx.only!.includes(c))) return [];
    if (place.priceForTwo != null && place.priceForTwo > maxPrice) return [];
    if (km != null && km > maxKm) return [];
    if (cravings[0] && offMood.has(cravings[0])) return [];

    const flavour = placeFlavour(place);
    // Nothing known about a food? Lean half-way towards how its relatives went down.
    const feel = (c: string) => {
      const own = l.affinity.get(c)?.score;
      if (own != null) return own;
      const near = relatives(c).flatMap((r) => l.affinity.get(r)?.score ?? []);
      return near.length ? 0.5 + 0.5 * (near.reduce((a, b) => a + b, 0) / near.length - 0.5) : 0.5;
    };
    const best = Math.max(...cravings.map(feel), cravings.length ? 0 : 0.5);
    const target = (cravings[0] && l.flavourByCraving.get(cravings[0])) || l.flavour;
    const sim = flavour && target ? similarity(flavour, target) : 0.5;
    const mood = cravings[0] ? recent.get(cravings[0]) : undefined;
    const taste = clamp(0.75 * best + 0.25 * sim + clamp((mood?.lean ?? 0) * 0.06, -0.15, 0.2));
    const wants = [ctx.occasion, ctx.mood].filter((x): x is Occasion | Mood => !!x);
    const context = wants.length && place.moods.length ? wants.filter((w) => place.moods.includes(w)).length / wants.length
      : ctx.occasion && cravings.length ? (SUITS[ctx.occasion]?.includes(cravings[0]) ? 0.75 : 0.35) : 0.5;
    const distance = km == null || (!ctx.near && (state.prefs.home?.reach ?? 0) >= 15) ? 0.5 : 1 / (1 + (km / 5) ** 2);
    const gap = cravings[0] && l.lastCraving.get(cravings[0]) ? daysBetween(l.lastCraving.get(cravings[0])!, now.date) : 30;
    const novelty = clamp(gap / 14);
    const saved = state.saved.find((s) => placeKey(s.place.name) === key) ?? null;
    const factors = { taste, context, distance, novelty, saved: saved ? 1 : 0, standing: standingOf(place) };
    const score = (Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[]).reduce((s, k) => s + WEIGHTS[k] * factors[k], 0) + (tip ? TIP * tip.trust : 0) + (place.source === 'city' ? 0.03 * shuffle(key + now.date) : 0);
    const known = new Set(cravings.flatMap((c) => l.affinity.get(c)?.verdicts.map((v) => v.id) ?? [])).size;

    // The reason is whichever fact pushed this place up the most.
    const t = tasteReason(l, cravings, place.name);
    const options: { lift: number; reason: Reason }[] = [];
    if (t) options.push({ lift: WEIGHTS.taste * (taste - 0.5), reason: t });
    if (tip) options.push({ lift: TIP * tip.trust, reason: { factor: 'tip', evidence: [tip.rec.id], text: `${tip.rec.by}${tip.others ? ` and ${tip.others} more` : ''} ${tip.others ? 'recommend' : 'recommends'} ${tip.rec.dish ? `the ${tip.rec.dish} here` : 'this place'}` } });
    if (mood && mood.likes >= 2) options.push({ lift: 0.05 + 0.01 * mood.likes, reason: { factor: 'recent', evidence: (state.swipes ?? []).filter((s) => s.craving === cravings[0] && s.how !== 'nope').map((s) => `swipe:${s.key}`), text: `You have liked ${mood.likes} places for ${cravingLabel(cravings[0])} lately` } });
    if (saved) options.push({ lift: WEIGHTS.saved, reason: { factor: 'saved', evidence: [`saved:${key}`], text: `You liked this ${ago(daysBetween(saved.date, now.date))} and haven't gone yet` } });
    if (!visited && (stat?.deliveries.length ?? 0) >= 3) options.push({ lift: 0.12, reason: { factor: 'order_to_visit', evidence: stat!.deliveries.map((e) => e.id), text: `You've ordered from here ${stat!.deliveries.length} times but never been` } });
    if (ctx.favourites && stat) {
      const v = stat.history.find((x) => x.value === 'loved' && x.mode === 'dine_in');
      if (v) options.push({ lift: 1, reason: { factor: 'favourite', evidence: [v.id], text: `You loved it here${stat.lastDate ? `, last visit ${ago(daysBetween(stat.lastDate, now.date))}` : ''}` } });
    }
    if (wants.length && context === 1) options.push({ lift: WEIGHTS.context * 0.5, reason: { factor: 'context', evidence: [], text: `Fits what you asked for: ${wants.join(' and ')}` } });
    options.sort((a, b) => b.lift - a.lift);
    const strong = place.source === 'city' ? specialityOf(places, place.area, cravings[0]) : null;
    const reason = options[0]?.reason ?? (place.classic ? { factor: 'classic', evidence: [], text: `A city favourite${place.dishes[0] ? `, known for ${place.dishes.slice(0, 2).join(' and ')}` : ''}` }
      : strong ? { factor: 'area', evidence: [`area:${place.area}`], text: `${place.area} is strong on ${cravingLabel(cravings[0])}: ${strong.count} places, ${strong.lift.toFixed(1)} times the city average` } : null) ?? {
      factor: 'guess', evidence: [],
      text: place.source === 'city' && !l.affinity.size ? 'A guess. Like or skip a few and the cards start following you' : cravings[0] && !l.affinity.has(cravings[0]) ? `You have no ${cravingLabel(cravings[0])} logged yet, so this is a guess` : 'A guess: nothing you have rated is close to this yet',
    };
    return [{ rec: tip?.rec ?? null, home: ctx.near ? null : state.prefs.home, place, cravings, flavour, km, saved, taste, known, score, factors, reason }];
  }).sort((a, b) => b.score - a.score || (a.place.name < b.place.name ? -1 : 1));
}

/** Distance is from the home point, so it is left out when that is the whole city or the place's own area. */
const line = (p: Place, km: number | null, home?: Prefs['home']) =>
  [p.area, km != null && !((home?.reach ?? 0) >= 15) && p.area !== home?.label ? `${km < 10 ? km.toFixed(1) : Math.round(km)} km` : null, p.priceForTwo != null ? `${rupees(p.priceForTwo)} for two` : null].filter(Boolean).join(' · ');

const toPick = (s: Scored, slot: Pick['slot'], slotLabel: string, reason = s.reason): Pick => ({
  key: placeKey(s.place.name), slot, slotLabel, title: s.place.name, subtitle: line(s.place, s.km, s.home), place: s.place, restaurant: s.place.name, dish: null,
  craving: s.cravings[0] ?? null, flavour: s.flavour, km: s.km, priceForTwo: s.place.priceForTwo, score: s.score, factors: s.factors, reason, rec: s.rec,
  confidence: confidenceFor(s.known),
});

/** One familiar element, one new: shares a loved flavour but is a kind of food the user has barely had. */
export function bridgeReason(l: Learned, s: { cravings: string[]; flavour: Flavour | null }): Reason | null {
  const c = s.cravings[0];
  if (!c || !l.flavour || !s.flavour) return null;
  const target = l.flavour;
  const shared = topFlavours(target, 4).filter((k) => s.flavour![k] >= 0.5 && target[k] >= 0.25).sort((a, b) => s.flavour![b] * target[b] - s.flavour![a] * target[a])[0];
  if (!shared) return null;
  const from = [...l.affinity.entries()]
    .filter(([id, a]) => id !== c && a.score >= 0.5 && (a.verdicts.some((v) => v.value === 'loved') || a.orders.length >= 3) && (cravingFlavour(id)?.[shared] ?? 0) >= 0.5)
    .sort((a, b) => b[1].score * cravingFlavour(b[0])![shared] - a[1].score * cravingFlavour(a[0])![shared])[0];
  if (!from) return null;
  const evidence = from[1].verdicts.filter((v) => v.value === 'loved').map((v) => v.id);
  const word = FLAVOUR_WORD[shared];
  return {
    factor: 'bridge', evidence: evidence.length ? evidence : from[1].orders.map((e) => e.id),
    text: `${word[0].toUpperCase()}${word.slice(1)} like the ${cravingLabel(from[0])} you ${evidence.length ? 'love' : 'often order'}, but ${cravingLabel(c)}`,
  };
}
const isUnfamiliar = (l: Learned, cravings: string[]) => !!cravings[0] && cravings.every((c) => (l.affinity.get(c)?.orders.length ?? 0) + (l.affinity.get(c)?.verdicts.length ?? 0) <= 1);

/** Two best matches that differ from each other, plus one deliberate stretch. */
export function picksOut(places: Place[], l: Learned, state: FoodState, now: Now, ctx: OutContext = {}): Pick[] {
  return threeOf(scoreOut(places, l, state, now, ctx), l, ctx);
}
function threeOf(ranked: Scored[], l: Learned, ctx: OutContext): Pick[] {
  const picks: Pick[] = [];
  const stretch = ctx.favourites ? undefined : ranked.map((s) => ({ s, r: isUnfamiliar(l, s.cravings) ? bridgeReason(l, s) : null })).find((x) => x.r);
  for (const s of ranked) {
    if (picks.length === (stretch ? 2 : 3)) break;
    if (s === stretch?.s) continue;
    if (picks.some((p) => p.craving && p.craving === s.cravings[0]) && ranked.some((o) => o !== s && o !== stretch?.s && !picks.some((p) => p.key === placeKey(o.place.name) || p.craving === o.cravings[0]))) continue;
    picks.push(toPick(s, 'match', ctx.favourites ? 'Favourite' : picks.length ? 'Also good' : 'Best match'));
  }
  if (stretch) picks.push(toPick(stretch.s, 'stretch', 'A stretch', stretch.r!));
  return picks;
}

const asRejected = (p: Pick): Rejection => ({ key: p.key, restaurant: p.restaurant, craving: null, km: null, price: null, reason: 'other', dealt: p.craving });
/** A swipe deck: rounds of three, so every few cards bring a stretch or a change, not fifteen of the same. */
function deal(round: (rejected: Rejection[]) => Pick[], rejected: Rejection[], size: number): Pick[] {
  const out: Pick[] = [];
  while (out.length < size) {
    const next = round([...rejected, ...out.map(asRejected)]).filter((p) => !out.some((o) => o.key === p.key));
    if (!next.length) break;
    out.push(...next.map((p) => (out.length ? { ...p, slotLabel: p.slot === 'match' && p.slotLabel === 'Best match' ? 'Also good' : p.slot === 'usual' ? 'You have had this' : p.slotLabel } : p)));
  }
  return out.slice(0, size);
}
export const deckOut = (places: Place[], l: Learned, state: FoodState, now: Now, ctx: OutContext = {}, size = 15): Pick[] => {
  // Scored once, since a city has thousands of places. Repeats of a food then sink a little each time it is dealt.
  const all = scoreOut(places, l, state, now, ctx);
  return deal((rejected) => {
    const gone = new Set(rejected.map((r) => r.key));
    const dealt = new Map<string | null, number>();
    for (const r of rejected) if (r.dealt) dealt.set(r.dealt, (dealt.get(r.dealt) ?? 0) + 1);
    const cost = (s: Scored) => s.score - 0.04 * (dealt.get(s.cravings[0] ?? null) ?? 0);
    const left = all.slice(0, 400).filter((s) => !gone.has(placeKey(s.place.name))).sort((a, b) => cost(b) - cost(a));
    const three = threeOf(ctx.savedOnly ? left : left.filter((s) => !s.rec), l, ctx);
    // At most one tip in each three cards, and never first, so a match stays worth something.
    const tip = ctx.savedOnly ? undefined : left.find((s) => s.rec);
    if (!tip) return three;
    return [...three.slice(0, 2), toPick(tip, 'match', 'Also good')];
  }, ctx.rejected ?? [], size);
};
const DELIVERS = ['biryani', 'north', 'indian', 'dosa', 'chinese', 'pizza', 'burger', 'roll', 'kebab', 'momo', 'andhra', 'kerala', 'thali', 'fried_chicken', 'chaat', 'salad', 'pasta', 'thai', 'mexican', 'dessert'];
export const deckIn = (places: Place[], l: Learned, state: FoodState, now: Now, ctx: InContext = {}, size = 15): Pick[] => {
  const own = deal((rejected) => picksIn(places, l, state, now, { ...ctx, rejected }), ctx.rejected ?? [], size);
  if (own.length >= 6) return own;
  // With little or no order history, fall back to kitchens near enough to deliver.
  const gone = new Set([...(ctx.rejected ?? []), ...own].map((r) => r.key));
  const near = deckOut(places, l, state, now, { diet: ctx.diet, only: DELIVERS }, size * 2).filter((p) => p.place?.source !== 'user' && DELIVERS.includes(p.craving ?? '') && (p.km == null || p.km <= 7) && !isBanned(l, p.restaurant, 'delivery'));
  return [...own, ...near.map((p): Pick => ({ ...p, key: `${p.key}|${p.craving}`, slot: 'new_kitchen', slotLabel: 'Kitchen near you' })).filter((p) => !gone.has(p.key))].slice(0, size);
};

/** Somewhere sweet within a short walk or drive of where they are eating. */
export function sweetNearby(places: Place[], l: Learned, state: FoodState, now: Now, from: Place | null, diet: Diet = 'none'): Pick | null {
  if (from?.lat == null || from.lng == null || placeCravings(from).includes('dessert')) return null;
  const near = { lat: from.lat, lng: from.lng };
  const best = [false, true].flatMap((favourites) => scoreOut(places, l, state, now, { near, diet, favourites, only: ['dessert'] })).filter((s) => s.km != null && s.km <= 2 && s.place.name !== from.name).sort((a, b) => a.km! - b.km!)[0];
  return best ? toPick(best, 'match', 'Dessert') : null;
}

/** When the first choice is full or closed: the best remaining place within reach of it. */
export function nextBestNearby(places: Place[], l: Learned, state: FoodState, now: Now, from: Pick, ctx: OutContext = {}): Pick | null {
  const at = from.place;
  if (at?.lat == null || at.lng == null) return null;
  const near = { lat: at.lat, lng: at.lng };
  const rejected = [...(ctx.rejected ?? []), { key: from.key, restaurant: from.restaurant, craving: null, km: null, price: null, reason: 'other' as const }];
  for (const radius of [1, 2, 4]) {
    const s = scoreOut(places, l, state, now, { ...ctx, area: null, near, rejected }).find((x) => x.km != null && x.km <= radius);
    if (s) return { ...toPick(s, 'match', `${s.km!.toFixed(1)} km from there`) };
  }
  return null;
}

/** Ranks dishes worth having again. Used for "the usual" and by the offline test. */
export function rankUsual(l: Learned, now: Now, diet: Diet = 'none') {
  const part = daypart(now.hour);
  const weekend = [0, 5, 6].includes(weekday(now.date));
  const most = Math.max(1, ...[...l.dishes.values()].map((d) => d.orders.length));
  return [...l.dishes.values()].flatMap((d) => {
    const orders = d.orders.filter((e) => e.type === 'delivery');
    const place = l.places.get(d.placeKey);
    if (!orders.length || d.verdict?.value === 'never_again' || isBanned(l, d.restaurant, 'delivery') || dishBreaksDiet(d.dish, diet)) return [];
    const pv = place?.verdict.delivery?.value;
    const like = d.verdict ? (d.verdict.value === 'loved' ? 1 : 0.5) : pv ? (pv === 'loved' ? 0.8 : 0.5) : Math.min(0.7, 0.3 + 0.06 * orders.length);
    const same = orders.filter((e) => {
      const h = hourOf(e);
      return (h == null || daypart(h) === part) && [0, 5, 6].includes(weekday(e.date)) === weekend;
    });
    const rhythm = (same.length + 0.5) / (orders.length + 1);
    const freq = Math.log1p(orders.length) / Math.log1p(most);
    const days = daysBetween(d.lastDate!, now.date);
    const fresh = 1 - Math.exp(-days / 5);
    const cd = d.craving && l.lastCraving.get(d.craving) ? daysBetween(l.lastCraving.get(d.craving)!, now.date) : 30;
    const fatigue = 0.6 + 0.4 * (1 - Math.exp(-cd / 2));
    // A dish dropped for months is a "lost favourite" signal, not tonight's usual.
    const current = 0.5 ** (Math.max(0, days - 30) / 60);
    const factors = { like, habit: freq, rhythm, fresh };
    const score = (0.4 * like + 0.25 * freq * current + 0.2 * rhythm + 0.15 * fresh) * fatigue;
    return [{ dish: d, orders, same, days, factors, score }];
  }).sort((a, b) => b.score - a.score || (a.dish.key < b.dish.key ? -1 : 1));
}

const usualReason = (u: ReturnType<typeof rankUsual>[number], now: Now): Reason => {
  const d = u.dish;
  const last = ago(u.days);
  if (d.verdict?.value === 'loved') return { factor: 'like', evidence: [d.verdict.id, u.orders[0].id], text: `You'd have this again. Last time was ${last}` };
  if (u.same.length >= 3) return { factor: 'rhythm', evidence: u.same.map((e) => e.id), text: `${u.same.length} of your ${u.orders.length} orders were at a time like this. Last one ${last}` };
  return { factor: 'habit', evidence: u.orders.map((e) => e.id), text: `Ordered ${u.orders.length} ${u.orders.length === 1 ? 'time' : 'times'}, last ${last}${d.verdict ? '. You found it fine' : '. You haven\'t said if you like it'}` };
};
const dishPick = (d: DishStat, slot: Pick['slot'], label: string, score: number, factors: Record<string, number>, reason: Reason, n: number): Pick => ({
  key: d.key, slot, slotLabel: label, title: d.dish, subtitle: d.restaurant, place: null, restaurant: d.restaurant, dish: d.dish, craving: d.craving,
  flavour: flavourOfDish(d.dish), km: null, priceForTwo: null, score, factors, reason, confidence: confidenceFor(n),
});

export type InContext = { rejected?: Rejection[]; diet?: Diet };
/** The usual, the same craving from a new kitchen, and something different from this week. */
export function picksIn(places: Place[], l: Learned, state: FoodState, now: Now, ctx: InContext = {}): Pick[] {
  const diet = stricter(state.prefs.diet, ctx.diet ?? 'none');
  const rejected = ctx.rejected ?? [];
  const gone = new Set(rejected.map((r) => r.key));
  const offMood = new Set(rejected.filter((r) => r.reason === 'not_in_mood').map((r) => r.craving).filter(Boolean));
  const maxKm = Math.min(...rejected.filter((r) => r.reason === 'too_far' && r.km != null).map((r) => r.km! * 0.8), Infinity);
  const usual = rankUsual(l, now, diet).filter((u) => !gone.has(u.dish.key) && !(u.dish.craving && offMood.has(u.dish.craving)));
  const verdictsFor = (c: string | null) => (c ? (l.affinity.get(c)?.verdicts.length ?? 0) : 0);
  const picks: Pick[] = [];

  const first = usual[0];
  if (first) picks.push(dishPick(first.dish, 'usual', 'The usual', first.score, first.factors, usualReason(first, now), first.dish.verdict ? 3 : 1));

  // Same craving as the usual if possible, so the label is true; otherwise the best liked one.
  const wanted = [...l.affinity.entries()]
    .filter(([c, a]) => !offMood.has(c) && a.score >= 0.5 && (a.verdicts.some((v) => v.value === 'loved') || a.orders.length >= 3))
    .sort((a, b) => Number(b[0] === first?.dish.craving) - Number(a[0] === first?.dish.craving) || b[1].score - a[1].score);
  const week = (c: string) => (l.lastCraving.get(c) ? daysBetween(l.lastCraving.get(c)!, now.date) : 99);
  const kitchens = (craving: string) => {
    const all = new Map<string, Place>();
    for (const p of [...state.saved.map((s) => s.place), ...places]) if (!all.has(placeKey(p.name))) all.set(placeKey(p.name), p);
    return [...all.values()].flatMap((p) => {
      const stat = l.places.get(placeKey(p.name));
      if (stat?.deliveries.length || isBanned(l, p.name, 'delivery') || !fitsDiet(p, diet) || !placeCravings(p).includes(craving)) return [];
      const dish = p.dishes.find((d) => cravingOfDish(d) === craving && !dishBreaksDiet(d, diet)) ?? null;
      const key = `${placeKey(p.name)}|${dish ? placeKey(dish) : craving}`;
      if (gone.has(key) || (p.dishes.length && !dish)) return [];
      const km = state.prefs.home && p.lat != null && p.lng != null ? kmBetween(state.prefs.home, { lat: p.lat, lng: p.lng }) : null;
      if (km != null && km > Math.min(maxKm, 10)) return [];
      const v = dish ? flavourOfDish(dish) : cravingFlavour(craving);
      const target = l.flavourByCraving.get(craving);
      const factors = { taste: l.affinity.get(craving)?.score ?? 0.5, flavour: v && target ? similarity(v, target) : 0.5, distance: km == null ? 0.5 : 1 / (1 + (km / 4) ** 2) };
      return [{ p, dish, key, km, v, factors, score: 0.5 * factors.taste + 0.3 * factors.flavour + 0.2 * factors.distance }];
    }).sort((a, b) => b.score - a.score);
  };
  const kitchenPick = (c: string, slot: Pick['slot'], label: string, reason: Reason | null): Pick | null => {
    const k = kitchens(c)[0];
    if (!k) return null;
    const r = reason ?? tasteReason(l, [c], k.p.name);
    if (!r) return null;
    return {
      key: k.key, slot, slotLabel: label, title: k.dish ?? `${cravingLabel(c)[0].toUpperCase()}${cravingLabel(c).slice(1)}`, subtitle: [k.p.name, line(k.p, k.km, state.prefs.home)].filter(Boolean).join(' · '),
      place: k.p, restaurant: k.p.name, dish: k.dish, craving: c, flavour: k.v, km: k.km, priceForTwo: k.p.priceForTwo, score: k.score, factors: k.factors, reason: r, confidence: confidenceFor(verdictsFor(c)),
    };
  };
  for (const [c] of wanted) {
    const p = kitchenPick(c, 'new_kitchen', c === first?.dish.craving ? 'Same craving, new kitchen' : 'A kitchen you haven\'t tried', null);
    if (p) {
      picks.push(p);
      break;
    }
  }

  // Something different: a kind of food not eaten this week, from a dish they know or a place they don't.
  const used = new Set(picks.map((p) => p.craving));
  const other = usual.find((u) => u.dish.craving && !used.has(u.dish.craving) && week(u.dish.craving) >= 7);
  if (other) {
    const d = week(other.dish.craving!);
    picks.push(dishPick(other.dish, 'different', 'Something different', other.score, other.factors, {
      factor: 'variety', evidence: [other.orders[0].id], text: `No ${cravingLabel(other.dish.craving!)} for ${d} days${other.dish.verdict?.value === 'loved' ? ", and you'd have this again" : ''}`,
    }, verdictsFor(other.dish.craving)));
  } else {
    for (const c of new Set(places.flatMap(placeCravings))) {
      if (used.has(c) || offMood.has(c) || week(c) < 7 || (l.affinity.get(c)?.score ?? 0.5) < 0.4) continue;
      const f = cravingFlavour(c);
      const p = kitchenPick(c, 'different', 'Something different', bridgeReason(l, { cravings: [c], flavour: f }));
      if (p) {
        picks.push(p);
        break;
      }
    }
  }
  return picks;
}

export type ExploreLevel = 'close' | 'stretch' | 'surprise';
/** Browsing, for curiosity. Close = same foods, stretch = shared flavour, surprise = never tried. */
export function explore(places: Place[], l: Learned, state: FoodState, now: Now, level: ExploreLevel, flavour: keyof Flavour | null = null): Pick[] {
  const ranked = scoreOut(places, l, state, now).filter((s) => !s.saved && s.place.source !== 'user' && (!flavour || (s.flavour?.[flavour] ?? 0) >= 0.55));
  const out: Pick[] = [];
  for (const s of ranked) {
    const fresh = isUnfamiliar(l, s.cravings);
    if (level === 'close' && !fresh && s.reason.factor !== 'guess' && s.taste >= 0.5) out.push(toPick(s, 'match', cravingLabel(s.cravings[0] ?? '')));
    if (level === 'stretch' && fresh) {
      const r = bridgeReason(l, s);
      if (r) out.push(toPick(s, 'stretch', cravingLabel(s.cravings[0]), r));
    }
    if (level === 'surprise' && s.cravings[0] && !l.affinity.has(s.cravings[0]))
      out.push(toPick(s, 'stretch', cravingLabel(s.cravings[0]), { factor: 'gap', evidence: [], text: `Nothing like ${cravingLabel(s.cravings[0])} in your khaata yet` }));
  }
  // Variety over repetition: the best of each kind of food first.
  const seen = new Map<string, number>();
  return out.map((p, i) => {
    const n = seen.get(p.craving ?? '') ?? 0;
    seen.set(p.craving ?? '', n + 1);
    return { p, o: n * 100 + i };
  }).sort((a, b) => a.o - b.o).map((x) => x.p).slice(0, 20);
}
