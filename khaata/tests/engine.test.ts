import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseOsm } from '../src/data/places';
import { SAMPLE_HOME, SAMPLE_PLACES, sampleHistory } from '../src/data/sample';
import { backtest } from '../src/engine/backtest';
import { cravingOfDish, dishBreaksDiet } from '../src/engine/flavours';
import { toExport } from '../src/engine/exportFile';
import { parseImport } from '../src/engine/importer';
import { hasVisited, learn } from '../src/engine/learn';
import { deckIn, deckOut, explore, nextBestNearby, picksIn, picksOut, scoreOut } from '../src/engine/picks';
import { quizCards } from '../src/engine/quiz';
import { signals } from '../src/engine/signals';
import type { FoodState, MealEvent, Pick, Place, Verdict } from '../src/engine/types';
import { addDays, norm, UNDATED } from '../src/engine/util';

const now = { date: '2027-01-01', hour: 20 };
const state = (p: Partial<FoodState> = {}): FoodState => ({ events: [], verdicts: [], comparisons: [], saved: [], prefs: { diet: 'none', home: SAMPLE_HOME, flavourNudge: {} }, ...p });
let n = 0;
const ev = (restaurant: string, dish: string | null, daysAgo: number, p: Partial<MealEvent> = {}): MealEvent => ({
  id: `e${++n}`, type: 'delivery', platform: 'swiggy', restaurant, area: null, city: null, date: addDays(now.date, -daysAgo), time: '20:00', items: dish ? [{ name: dish, quantity: 1, price: 200 }] : [], total: 200,
  status: 'completed', maybeGroup: false, forMe: null, companions: null, note: null, ...p,
});
const vd = (restaurant: string, dish: string | null, value: Verdict['value'], p: Partial<Verdict> = {}): Verdict => ({ id: `v${++n}`, restaurant, dish, mode: 'delivery', value, forMe: true, reason: null, date: addDays(now.date, -5), ...p });
const rich = () => state({
  events: sampleHistory(now.date),
  verdicts: [vd('Midnight Dum', 'Chicken biryani', 'loved'), vd('Idli Express', 'Masala dosa', 'fine'), vd('Coal & Skewer', null, 'loved', { mode: 'dine_in' }), vd('Dragon Box', 'Schezwan noodles', 'never_again', { reason: 'taste' })],
});
const out = (s: FoodState, ctx = {}) => picksOut(SAMPLE_PLACES, learn(s, now), s, now, ctx);
const inn = (s: FoodState, ctx = {}) => picksIn(SAMPLE_PLACES, learn(s, now), s, now, ctx);
const place = (name: string, p: Partial<Place> = {}): Place => ({ id: name, name, area: null, lat: null, lng: null, cuisines: [], dishes: [], priceForTwo: null, moods: [], pureVeg: null, vegOptions: null, jain: null, source: 'osm', ...p });

test('going out never suggests a place already visited', () => {
  const s = rich();
  const l = learn(s, now);
  for (const x of scoreOut(SAMPLE_PLACES, l, s, now)) assert.equal(hasVisited(l, x.place.name), false, x.place.name);
  assert.equal(out(s).length, 3);
});
test('a visit at another branch, or for someone else, still counts as visited', () => {
  const s = state({ events: [ev('TIN ROOF Biryani (Airport)', 'Chicken biryani', 10, { type: 'dine_in', forMe: false })] });
  assert.ok(hasVisited(learn(s, now), 'Tin Roof Biryani'));
});
test('a booking is not proof of a visit, and cancelled orders are not meals', () => {
  const s = state({ events: [ev('Saffron Court', null, 9, { type: 'booking_only' }), ev('Punjab Junction', 'Dal makhani', 3, { status: 'cancelled' })] });
  const l = learn(s, now);
  assert.equal(hasVisited(l, 'Saffron Court'), false);
  assert.equal(l.meals.length, 0);
});
test('"been, can\'t remember" counts as visited but is not a dated meal', () => {
  const s = state({ events: [ev('Tin Roof Biryani', null, 0, { type: 'dine_in', date: UNDATED })] });
  const l = learn(s, now);
  assert.ok(hasVisited(l, 'Tin Roof Biryani'));
  assert.equal(l.meals.length, 0);
  assert.equal(l.places.get('tin roof biryani')!.lastDate, null);
  assert.equal(quizCards(l, s, now).length, 0);
});
test('favourites mode returns only visited places the user loved', () => {
  assert.deepEqual(out(rich(), { favourites: true }).map((p) => p.restaurant), ['Coal & Skewer']);
});
test('never again is a hard filter per mode', () => {
  const late = state({ events: [ev('Tin Roof Biryani', 'Chicken biryani', 5)], verdicts: [vd('Tin Roof Biryani', null, 'never_again', { reason: 'late' })] });
  assert.ok(scoreOut(SAMPLE_PLACES, learn(late, now), late, now).some((x) => x.place.name === 'Tin Roof Biryani'), 'late delivery should not rule out a visit');
  assert.ok(!inn(late).some((p) => p.restaurant === 'Tin Roof Biryani'));
  const bad = state({ verdicts: [vd('Tin Roof Biryani', null, 'never_again', { reason: 'taste' })] });
  assert.ok(!scoreOut(SAMPLE_PLACES, learn(bad, now), bad, now).some((x) => x.place.name === 'Tin Roof Biryani'));
});
test('a late delivery does not lower the taste for that food', () => {
  const late = learn(state({ verdicts: [vd('A', 'Chicken biryani', 'never_again', { reason: 'late' })] }), now);
  const taste = learn(state({ verdicts: [vd('A', 'Chicken biryani', 'never_again', { reason: 'taste' })] }), now);
  assert.equal(late.affinity.get('biryani')?.score ?? 0.5, 0.5);
  assert.ok(taste.affinity.get('biryani')!.score < 0.5);
});
test('dietary needs are hard filters and unknown fails pure veg and Jain', () => {
  const s = state();
  const l = learn(s, now);
  const names = (diet: 'pure_veg' | 'jain') => scoreOut([...SAMPLE_PLACES, place('Mystery')], l, s, now, { diet }).map((x) => x.place);
  assert.ok(names('pure_veg').length && names('pure_veg').every((p) => p.pureVeg));
  assert.ok(names('jain').length && names('jain').every((p) => p.jain));
  const v = { ...rich(), prefs: { ...rich().prefs, diet: 'veg' as const } };
  for (const p of inn(v)) assert.equal(p.dish ? dishBreaksDiet(p.dish, 'veg') : false, false, p.dish ?? '');
  assert.equal(dishBreaksDiet('Veg chicken-style soya', 'veg'), false);
  assert.equal(dishBreaksDiet('Aloo paratha', 'jain'), true);
});
test('meals for someone else and unconfirmed group orders teach nothing', () => {
  const s = state({ events: [1, 2, 3, 4].map((d) => ev('X', 'Chicken biryani', d, { forMe: false })).concat(ev('Y', 'Pizza', 1, { maybeGroup: true })), verdicts: [vd('X', 'Chicken biryani', 'loved', { forMe: false })] });
  assert.equal(learn(s, now).affinity.size, 0);
  s.events.at(-1)!.forMe = true;
  assert.ok(learn(s, now).affinity.has('pizza'));
});
test('one honest verdict outweighs a long ordering habit', () => {
  const events = Array.from({ length: 20 }, (_, i) => ev('Z', 'Hakka noodles', i + 1));
  assert.ok(learn(state({ events }), now).affinity.get('chinese')!.score > 0.5);
  assert.ok(learn(state({ events, verdicts: [vd('Z', 'Hakka noodles', 'never_again', { reason: 'taste' })] }), now).affinity.get('chinese')!.score < 0.5);
});
test('every reason is traceable, or is openly a guess', () => {
  const s = rich();
  const ids = new Set([...s.events.map((e) => e.id), ...s.verdicts.map((v) => v.id)]);
  const l = learn(s, now);
  const all: Pick[] = [...out(s), ...inn(s), ...explore(SAMPLE_PLACES, l, s, now, 'close'), ...explore(SAMPLE_PLACES, l, s, now, 'stretch')];
  assert.ok(all.length > 8);
  for (const p of all) {
    if (['guess', 'context'].includes(p.reason.factor)) continue;
    assert.ok(p.reason.evidence.length, p.reason.text);
    for (const id of p.reason.evidence) assert.ok(ids.has(id), `${id} for ${p.reason.text}`);
  }
});
test('with nothing logged, picks admit low confidence', () => {
  for (const p of out(state())) {
    assert.equal(p.confidence, 'low');
    assert.equal(p.reason.factor, 'guess');
  }
  assert.equal(inn(state()).length, 0);
});
test('ordering in gives the usual, a new kitchen and a change', () => {
  const p = inn(rich());
  assert.deepEqual(p.map((x) => x.slot), ['usual', 'new_kitchen', 'different']);
  assert.equal(new Set([p[0].craving, p[2].craving]).size, 2);
  assert.equal(p[1].craving, p[0].craving);
  assert.ok(!p.some((x) => x.restaurant === 'Dragon Box'));
});
test('a dish eaten last night is not the usual tonight', () => {
  const s = state({ events: [...[1, 8, 15, 22].map((d) => ev('A', 'Chicken biryani', d)), ...[9, 16, 23, 30].map((d) => ev('B', 'Masala dosa', d))] });
  assert.equal(inn(s)[0].dish, 'Masala dosa');
});
test('rejections narrow the next picks without teaching a dislike', () => {
  const s = rich();
  const first = out(s)[0];
  const rej = (reason: 'not_in_mood' | 'too_pricey' | 'too_far') => ({ rejected: [{ key: first.key, restaurant: first.restaurant, craving: first.craving, km: first.km, price: first.priceForTwo, reason }] });
  assert.ok(out(s, rej('not_in_mood')).every((p) => p.craving !== first.craving));
  assert.ok(out(s, rej('too_pricey')).every((p) => p.priceForTwo == null || p.priceForTwo < first.priceForTwo!));
  assert.ok(out(s, rej('too_far')).every((p) => p.km == null || p.km < first.km!));
  assert.equal(out(s)[0].key, first.key);
});
test('the swipe deck has no repeats or visited places, and keeps mixing in stretches', () => {
  const s = rich();
  const l = learn(s, now);
  const going = deckOut(SAMPLE_PLACES, l, s, now);
  const ordering = deckIn(SAMPLE_PLACES, l, s, now);
  assert.deepEqual(going.slice(0, 3).map((p) => p.key), out(s).map((p) => p.key));
  for (const d of [going, ordering]) {
    assert.ok(d.length >= 8);
    assert.equal(new Set(d.map((p) => p.key)).size, d.length);
  }
  assert.ok(going.every((p) => !hasVisited(l, p.restaurant)));
  assert.ok(going.filter((p) => p.slot === 'stretch').length >= 2);
  assert.equal(going.filter((p) => p.slotLabel === 'Best match').length, 1);
});
test('budget and area are respected', () => {
  assert.ok(out(rich(), { maxPriceForTwo: 600 }).every((p) => p.priceForTwo == null || p.priceForTwo <= 600));
  assert.ok(out(rich(), { area: 'Lakeside' }).every((p) => p.place?.area === 'Lakeside'));
});
test('full or closed: the next pick is close to the first and different', () => {
  const s = rich();
  const first = out(s)[0];
  const next = nextBestNearby(SAMPLE_PLACES, learn(s, now), s, now, first)!;
  assert.ok(next && next.key !== first.key && next.km! <= 4);
});
test('import keeps good rows, explains bad ones and removes duplicates', () => {
  const row = { id: 'evt_001', type: 'delivery', platform: 'swiggy', restaurant: "Meena's Kitchen", date: '2026-12-01', time: '20:15', items: [{ name: 'Masala dosa', quantity: 1, price_inr: 120 }], total_inr: 150, status: 'completed' };
  const r = parseImport('```json\n' + JSON.stringify({ generated_on: '2027-01-01', events: [row, { ...row, id: 'evt_002', platform: 'zomato', restaurant: 'MEENAS KITCHEN' }, { ...row, id: 'evt_003', time: '13:00' }, { ...row, date: '2026-13-40' }, { type: 'delivery' }, null], verdicts: [{ restaurant: "Meena's Kitchen", dish: 'Masala dosa', mode: 'delivery', verdict: 'never_again', for_me: true, reason: 'came cold and soggy' }, { verdict: 'loved' }] }) + '\n```');
  assert.ok(r.ok);
  assert.equal(r.events.length, 2);
  assert.equal(r.duplicates, 1);
  assert.equal(r.skipped.length, 4);
  assert.equal(r.verdicts[0].reason, 'arrived_badly');
  const again = parseImport(JSON.stringify({ events: [row] }), r.events);
  assert.ok(again.ok && again.events.length === 0 && again.duplicates === 1);
  assert.equal(parseImport('{oops').ok, false);
  assert.equal(parseImport('[]').ok, false);
});
test('an exported file imports back the same', () => {
  const s = rich();
  s.events[0].forMe = false;
  const r = parseImport(JSON.stringify(toExport(s, now.date)));
  assert.ok(r.ok);
  assert.deepEqual(r.events, s.events);
  assert.deepEqual(r.verdicts.map((v) => [v.restaurant, v.dish, v.value, v.reason, v.date]), s.verdicts.map((v) => [v.restaurant, v.dish, v.value, v.reason, v.date]));
});
test('the quiz asks about unknowns only, and at most ten', () => {
  const s = rich();
  const cards = quizCards(learn(s, now), s, now);
  assert.ok(cards.length >= 4 && cards.length <= 10);
  assert.ok(cards.some((c) => c.kind === 'group'));
  assert.ok(!cards.some((c) => c.restaurant === 'Midnight Dum'));
  const fresh = state({ events: sampleHistory(now.date) });
  assert.ok(quizCards(learn(fresh, now), fresh, now).some((c) => c.kind === 'stopped' && c.restaurant === 'Dragon Box'));
});
test('signals need repeats', () => {
  const rut = state({ events: [1, 3, 5, 7].map((d) => ev('A', 'Paneer butter masala', d)) });
  assert.ok(signals(learn(rut, now), now).some((x) => x.kind === 'rut'));
  assert.equal(signals(learn(state({ events: [ev('A', 'Paneer', 1)] }), now), now).length, 0);
});
test('OpenStreetMap rows are read without inventing anything', () => {
  const [p] = parseOsm([{ type: 'way', id: 5, center: { lat: 1, lon: 2 }, tags: { name: 'Udupi Grand', cuisine: 'south_indian;dosa', 'diet:vegetarian': 'only' } }, { type: 'node', id: 6, tags: { name: 'No position' } }]);
  assert.deepEqual([p.pureVeg, p.priceForTwo, p.jain, p.cuisines.length], [true, null, null, 2]);
});
test('dish names map to the right food', () => {
  for (const [d, c] of [['Paneer Tikka Roll', 'roll'], ['Hyderabadi Chicken Dum Biryani', 'biryani'], ['Ghee Roast Dosa', 'dosa'], ['Butter Naan', 'north'], ['Ghee Roast Prawns', 'seafood'], ['Prawn Biryani', 'biryani'], ['Chicken Ghee Roast', null], ['Chicken Fried Rice', 'chinese'], ['Mystery Special', null]] as const) assert.equal(cravingOfDish(d), c, d);
  assert.equal(norm('Café Zoë & Co. (HSR)'), 'cafe zoe and co');
});
test('the offline test refuses to judge too little history', () => {
  assert.equal(backtest(state({ events: [ev('A', 'Pizza', 1)] })).ok, false);
  assert.equal(backtest(state({ events: sampleHistory(now.date) })).ok, true);
});
