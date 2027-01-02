import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ALL_BANGALORE, BANGALORE_AREAS, BANGALORE_COUNT, cityProvider, parseOsm } from '../src/data/places';
import { areas } from '../src/engine/clusters';
import { outcome, parseRec, recordOf, recText, YOU } from '../src/engine/people';
import { SAMPLE_HOME, SAMPLE_PLACES, sampleHistory } from '../src/data/sample';
import { backtest } from '../src/engine/backtest';
import { cravingOfDish, dishBreaksDiet } from '../src/engine/flavours';
import { toExport } from '../src/engine/exportFile';
import { parseImport } from '../src/engine/importer';
import { hasVisited, learn } from '../src/engine/learn';
import { deckIn, deckOut, explore, nextBestNearby, picksIn, picksOut, scoreOut, sweetNearby } from '../src/engine/picks';
import { askText, owed, result, tableDiet, tellText, type GroupSession, type PastGroup } from '../src/engine/group';
import { openState } from '../src/engine/hours';
import { PLANS } from '../src/engine/plans';
import { quizCards } from '../src/engine/quiz';
import { signals } from '../src/engine/signals';
import type { Diet, FoodState, MealEvent, Pick, Place, Rec, Swipe, Verdict } from '../src/engine/types';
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

const party = (votes: Record<string, string>, diets: Partial<Record<string, Diet>> = {}): GroupSession => {
  const cards = deckOut(SAMPLE_PLACES, learn(rich(), now), rich(), now, { occasion: 'friends' }, 4);
  const V = { n: 'no', y: 'yes', l: 'love' } as const;
  return {
    id: 'g1', date: now.date, when: 'tonight', budget: null, seen: [], cards, members: Object.keys(votes).map((name) => ({ name, diet: diets[name] ?? 'none' })),
    votes: Object.fromEntries(Object.entries(votes).filter(([, v]) => v).map(([name, v]) => [name, Object.fromEntries(cards.map((c, i) => [c.key, V[v[i] as 'n']]))])),
  };
};
test('a group match is the place most people said yes to', () => {
  const s = party({ You: 'lynn', Riya: 'nyyn', Aman: 'nyyn' });
  const r = result(s);
  assert.equal(r.ranked[0].pick.key, s.cards[1].key);
  assert.ok(r.ranked[0].everyone);
  assert.ok(!r.ranked.some((x) => x.pick.key === s.cards[3].key), 'nobody wanted the last one');
});
test('unfinished voters are waited for, not counted as a no', () => {
  const r = result(party({ You: 'ynnn', Riya: 'ynnn', Aman: '' }));
  assert.deepEqual(r.waiting, ['Aman']);
  assert.ok(r.ranked[0].everyone);
  assert.equal(result(party({ You: 'nnnn', Riya: 'nnnn' })).ranked.length, 0);
  assert.equal(result(party({ You: 'ynnn', Riya: '' })).ranked[0].everyone, false, 'one person is not a group');
});
test('whoever gave way last time settles a tie, but cannot beat a bigger group', () => {
  const past: PastGroup[] = [{ id: 'p1', date: '2026-12-20', members: ['You', 'Riya'], restaurant: 'X', gaveWay: ['Riya'] }];
  const tie = party({ You: 'ynnn', Riya: 'nynn' });
  assert.equal(result(tie).ranked[0].pick.key, tie.cards[0].key);
  assert.equal(result(tie, past).ranked[0].pick.key, tie.cards[1].key);
  assert.deepEqual(result(tie, past).tieBreak, ['Riya']);
  const more = party({ You: 'ynnn', Riya: 'nynn', Aman: 'ynnn' });
  assert.equal(result(more, past).ranked[0].pick.key, more.cards[0].key);
  const later = [...past, { id: 'p2', date: '2026-12-27', members: ['You', 'Riya'], restaurant: 'Y', gaveWay: ['You'] }];
  assert.deepEqual(owed(['You', 'Riya'], later), ['You']);
});
test('the strictest diet at the table decides, and never lets an unknown place through', () => {
  const diet = tableDiet([{ name: 'You', diet: 'none' }, { name: 'A', diet: 'veg' }, { name: 'B', diet: 'jain' }]);
  assert.equal(diet, 'jain');
  const d = deckOut([...SAMPLE_PLACES, place('Mystery', { cuisines: ['pizza'] })], learn(rich(), now), rich(), now, { diet }, 8);
  assert.ok(d.length && d.every((p) => p.place?.jain === true));
});
test('the group message numbers every card', () => {
  const s = party({ You: 'ynnn', Riya: 'ynnn' });
  const text = askText(s);
  s.cards.forEach((c, i) => assert.ok(text.includes(`${i + 1}. ${c.title}`)));
  assert.match(tellText(s, result(s).ranked[0]), /All 2 of us said yes/);
});
test('opening hours: common forms are read, past midnight works, and odd ones stay unknown', () => {
  const at = (h: string, hour: number, date = '2027-01-01') => openState(h, { date, hour });
  assert.deepEqual(at('Mo-Su 12:00-23:00', 20), { open: true, text: 'Open until 11 pm' });
  assert.deepEqual(at('12:00-15:30,18:30-23:30', 16), { open: false, text: 'Opens at 6:30 pm' });
  assert.deepEqual(at('18:00-02:00', 1), { open: true, text: 'Open until 2 am' });
  assert.equal(at('Mo-Th 10:00-22:00; Fr off', 12)?.open, false);
  assert.equal(at('24/7', 4)?.text, 'Open all day');
  for (const odd of ['sunrise-sunset', 'Mo-Fr 10:00+', 'PH off', '', 'by appointment']) assert.equal(at(odd, 12), null, odd);
});
test('every plan gives cards on the sample, and plans still differ when a source has no moods', () => {
  const s = rich();
  s.saved = [{ place: SAMPLE_PLACES[12], date: now.date }];
  const l = learn(s, now);
  for (const p of PLANS.filter((x) => !x.city && (x.id !== 'visitor' || l.places.size))) assert.ok(deckOut(SAMPLE_PLACES, l, s, now, p.ctx, 5).length > 0, p.id);
  const bare = SAMPLE_PLACES.map((p) => ({ ...p, moods: [] }));
  const top = (id: string) => deckOut(bare, l, s, now, PLANS.find((p) => p.id === id)!.ctx, 5).map((p) => p.key).join();
  assert.notEqual(top('date'), top('office'));
  assert.ok(deckOut(bare, l, s, now, { occasion: 'date' }, 6).every((p) => p.reason.factor !== 'context'), 'a hint is never given as a reason');
});
test('dessert after dinner is close by', () => {
  const s = rich();
  const from = SAMPLE_PLACES.find((p) => p.name === 'Tin Roof Biryani')!;
  const d = sweetNearby(SAMPLE_PLACES, learn(s, now), s, now, from);
  assert.equal(d?.title, 'Kulfi & Co');
  assert.ok(d!.km! <= 2);
});

const home = BANGALORE_AREAS.find((a) => a.label === 'Koramangala')!;
const blr = (p: Partial<FoodState> = {}) => state({ prefs: { diet: 'none', home, flavourNudge: {} }, ...p });
const tip = (p: Partial<Rec> = {}): Rec => ({ id: 'r1', by: 'Meera', restaurant: 'Truffles', area: 'Koramangala', dish: 'Cheese burger', why: 'Go early', goodFor: 'friends', date: '2026-12-20', ...p });
const ids = (ps: Pick[]) => ps.map((p) => p.key);

test('the city list is real, in Bengaluru, and nearest first', async () => {
  const ps = await cityProvider.near(home, 0);
  assert.ok(ps.length === BANGALORE_COUNT && ps.length > 8000);
  assert.ok(ps.every((p) => p.lat! > 12.7 && p.lat! < 13.2 && p.lng! > 77.3 && p.lng! < 77.9 && p.area && p.priceForTwo === null));
  assert.equal(new Set(ps.map((p) => p.id)).size, ps.length);
  for (const n of ['Vidyarthi Bhavan', 'CTR (Shri Sagar)', "Koshy's", 'Toit', 'MTR']) assert.ok(ps.some((p) => p.name === n), n);
});
test('a new user in the city gets a varied deck with no repeats', async () => {
  const ps = await cityProvider.near(home, 0);
  const s = blr();
  const deck = deckOut(ps, learn(s, now), s, now, {}, 15);
  assert.equal(new Set(ids(deck)).size, 15);
  assert.ok(new Set(deck.map((p) => p.craving)).size >= 9);
  assert.ok(deck.every((p) => p.km! <= home.reach!));
});
test('recent likes pull the deck towards that food, and fade after two weeks', async () => {
  const ps = await cityProvider.near(home, 0);
  const likes = (date: string): Swipe[] => ['a', 'b', 'c', 'd'].map((key) => ({ key, craving: 'pub', how: 'like', date }));
  const rank = (swipes: Swipe[]) => { const s = blr({ swipes }); return scoreOut(ps, learn(s, now), s, now).findIndex((x) => x.cravings[0] === 'pub'); };
  assert.ok(rank(likes(now.date)) < rank([]));
  assert.equal(rank(likes('2026-12-01')), rank([]));
});
test('a tip lifts a place and names who gave it, and failed tips count for less', async () => {
  const ps = await cityProvider.near(ALL_BANGALORE, 0);
  const recs = [tip({ restaurant: 'Gramin', dish: null }), tip({ id: 'r2', restaurant: 'X one' }), tip({ id: 'r3', restaurant: 'X two' })];
  const score = (p: Partial<FoodState>) => { const s = blr(p); return scoreOut(ps, learn(s, now), s, now).find((x) => x.place.name === 'Gramin')!; };
  const plain = score({});
  const tipped = score({ recs });
  assert.ok(tipped.score > plain.score);
  assert.match(tipped.reason.text, /^Meera recommends/);
  const bad = ['X one', 'X two'].map((r) => vd(r, null, 'never_again', { mode: 'dine_in', date: '2026-12-28' }));
  assert.ok(score({ recs, verdicts: bad }).score < tipped.score);
});
test('only ratings after a tip count towards it, and your own tips never match you', () => {
  const r = tip();
  assert.equal(outcome(r, [vd('Truffles', null, 'loved', { date: '2026-12-01' })]), null);
  assert.deepEqual(recordOf('Meera', [r], [vd('Truffles', null, 'loved', { date: '2026-12-25' })]), { given: 1, tried: 1, loved: 1, trust: 2 / 3 });
  const s = blr({ recs: [tip({ by: YOU, restaurant: 'Nowhere Cafe' })] });
  assert.ok(scoreOut([], learn(s, now), s, now).every((x) => !x.rec));
});
test('a tip survives being shared as a message, even forwarded', () => {
  const r = tip();
  const text = recText({ ...r, by: YOU }, 'Meera');
  assert.deepEqual(parseRec(text, 'r1', r.date), r);
  assert.equal(parseRec(`[10:32 pm, 02/01/2027] Meera K: ${text}`, 'r1', r.date)?.by, 'Meera');
  assert.equal(parseRec('Lunch at one?', 'x', r.date), null);
  assert.equal(parseRec(recText(r, 'You'), 'x', r.date), null);
});
test('areas are strong only where they beat the city', async () => {
  const a = areas(await cityProvider.near(ALL_BANGALORE, 0));
  assert.ok(a.size > 35);
  assert.equal(a.get('Frazer Town')!.strong[0].kind, 'kebab');
  for (const x of a.values()) for (const s of x.strong) assert.ok(s.lift >= 1.4 && s.count >= 6);
});
test('asking for an area picks the chain’s branch there', async () => {
  const ps = await cityProvider.near(home, 0);
  const s = blr();
  const x = scoreOut(ps, learn(s, now), s, now, { area: 'Indiranagar' });
  assert.ok(x.length > 50 && x.every((p) => p.place.area === 'Indiranagar'));
  assert.ok(x.some((p) => p.place.name === 'Truffles'));
});
test('ordering in works in the city with no history, and never offers a bar', async () => {
  const ps = await cityProvider.near(home, 0);
  const s = blr();
  const deck = deckIn(ps, learn(s, now), s, now, {}, 10);
  assert.equal(deck.length, 10);
  assert.ok(deck.every((p) => p.craving !== 'pub' && p.km! <= 7));
});

test('tips are spaced out, so a match is never the first card or back to back', async () => {
  const ps = await cityProvider.near(ALL_BANGALORE, 0);
  const recs = ['Truffles', 'Toit', 'MTR', "Koshy's"].map((restaurant, i) => tip({ id: `t${i}`, restaurant }));
  const s = blr({ recs });
  const at = deckOut(ps, learn(s, now), s, now, {}, 12).map((p, i) => (p.rec ? i : -1)).filter((i) => i >= 0);
  assert.deepEqual(at, [2, 5, 8, 11]);
});
