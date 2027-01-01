import { router } from 'expo-router';
import { useRef, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { placeKey } from '../../engine/learn';
import { deckIn, deckOut, nextBestNearby, type OutContext, type RejectReason, type Rejection } from '../../engine/picks';
import { likelyMode, signals } from '../../engine/signals';
import type { Diet, MealEvent, Mode, Mood, Occasion, Pick } from '../../engine/types';
import { dayName, daypart, rupees } from '../../engine/util';
import { newId, useFood } from '../../store/food';
import { Btn, Card, Chip, Chips, Icon, Screen, Segment, T, type IconName } from '../../ui/kit';
import { openMaps, openSwiggy, openZomato } from '../../ui/links';
import { PickFace } from '../../ui/PickFace';
import { SwipeCard, UnderCard, type Direction, type SwipeHandle } from '../../ui/SwipeCard';
import { Thali } from '../../ui/Thali';
import { useTheme } from '../../ui/theme';
import { VerdictFlow } from '../../ui/VerdictFlow';

const WHO: { v: Occasion; label: string }[] = [{ v: 'solo', label: 'Just me' }, { v: 'date', label: 'Date' }, { v: 'friends', label: 'Friends' }, { v: 'family', label: 'Family' }, { v: 'office', label: 'Office' }, { v: 'celebration', label: 'Celebration' }];
const MOOD: { v: Mood; label: string }[] = [{ v: 'quiet', label: 'Quiet' }, { v: 'lively', label: 'Lively' }, { v: 'quick', label: 'Quick' }, { v: 'special', label: 'Special' }];
const BUDGET = [500, 1000, 1500, 2500];
const DIETS: { v: Diet; label: string }[] = [{ v: 'veg', label: 'Someone is veg' }, { v: 'pure_veg', label: 'Pure veg only' }, { v: 'jain', label: 'Jain' }];
const PART = { morning: 'morning', lunch: 'afternoon', snack: 'evening', dinner: 'night', late: 'late night' } as const;

const mealEvent = (restaurant: string, dish: string | null, mode: Mode, date: string, city: string | null): MealEvent => ({
  id: newId('e'), type: mode, platform: 'manual', restaurant, area: null, city, date, time: null, items: dish ? [{ name: dish, quantity: 1, price: null }] : [], total: null,
  status: 'completed', maybeGroup: false, forMe: true, companions: null, note: null,
});

/** Turns "where did I go?" into one tap, the next time the app is opened. */
function PendingCard() {
  const { pending, pendingDue, setPending, state } = useFood();
  if (!pending || !pendingDue) return null;
  const { restaurant, dish, mode, date } = pending;
  return (
    <Card>
      <T w="medium">{mode === 'dine_in' ? `Did you go to ${restaurant}?` : `Did you order ${dish ? `${dish} from ` : 'from '}${restaurant}?`}</T>
      <VerdictFlow restaurant={restaurant} dish={dish} mode={mode} event={mealEvent(restaurant, dish, mode, date, state.prefs.home?.label ?? null)} onDone={() => setPending(null)} />
      <Btn kind="quiet" small label={mode === 'dine_in' ? "Didn't go" : "Didn't order"} onPress={() => setPending(null)} />
    </Card>
  );
}

const WHY: { v: RejectReason; label: string; out?: boolean; need?: 'km' | 'priceForTwo' }[] = [
  { v: 'not_in_mood', label: 'Not in the mood' }, { v: 'too_far', label: 'Too far', need: 'km' }, { v: 'too_pricey', label: 'Too pricey', out: true, need: 'priceForTwo' }, { v: 'been_there', label: 'Been there', out: true },
];
type Filters = Omit<OutContext, 'rejected' | 'near'>;
type Swiped = { pick: Pick; how: Direction };

export default function Eat() {
  const { state, learned, now, places, placesStatus, sample, credit, skips, skip, toggleSaved, setPending, pending, pendingDue } = useFood();
  const card = useRef<SwipeHandle>(null);
  const [chosen, setChosen] = useState<Mode | null>(null);
  const mode = chosen ?? likelyMode(learned, now);
  const out = mode === 'dine_in';
  const [ctx, setCtx] = useState<Filters>({});
  const [filters, setFilters] = useState(false);
  /** Only swipes with a reason narrow the deck. They last for this sitting. */
  const [limits, setLimits] = useState<Rejection[]>([]);
  const [swiped, setSwiped] = useState<Swiped[]>([]);
  const [match, setMatch] = useState<Pick | null>(null);
  /** Once they have left for a match, it gives way to "Did you go?" and does not come back after the answer. */
  const [left, setLeft] = useState(false);
  const [noNear, setNoNear] = useState(false);

  const seen = new Set(swiped.map((s) => s.pick.key));
  const resting: Rejection[] = Object.keys(skips).filter((k) => !seen.has(k)).map((k) => ({ key: k, restaurant: k.split('|')[0], craving: null, km: null, price: null, reason: 'other' }));
  // A skipped dish should not hide the whole restaurant when going out, so each half only minds its own skips.
  const rejected = [...limits, ...resting.filter((r) => r.key.includes('|') !== out)];
  const deck = (out ? deckOut(places, learned, state, now, { ...ctx, rejected }, 15 + swiped.length) : deckIn(places, learned, state, now, { rejected, diet: ctx.diet }, 15 + swiped.length)).filter((p) => !seen.has(p.key));
  const top = deck[0];
  const last = swiped.at(-1);
  const city = state.prefs.home?.label ?? null;
  const canSave = !!top?.place && top.place.source !== 'user' && !state.saved.some((s) => placeKey(s.place.name) === placeKey(top.restaurant));
  const areas = [...new Set(places.map((p) => p.area).filter((a): a is string => !!a))].slice(0, 8);
  const active = [ctx.occasion && WHO.find((w) => w.v === ctx.occasion)?.label, ctx.mood && MOOD.find((m) => m.v === ctx.mood)?.label, ctx.maxPriceForTwo && `Under ${rupees(ctx.maxPriceForTwo)}`, ctx.area, ctx.diet && DIETS.find((d) => d.v === ctx.diet)?.label, ctx.favourites && 'Favourites'].filter(Boolean);
  const notes = signals(learned, now);
  const note = (out ? ['visit', 'decline', 'rut'] : ['rut', 'rhythm', 'lost', 'decline', 'spend']).map((k) => notes.find((n) => n.kind === k)).find(Boolean);
  const toggle = <K extends keyof Filters>(k: K, v: Filters[K]) => setCtx((c) => ({ ...c, [k]: c[k] === v ? undefined : v }));
  const fresh = () => { setLimits([]); setSwiped([]); setMatch(null); };

  const swipe = (pick: Pick, how: Direction) => {
    setSwiped((s) => [...s, { pick, how }]);
    if (how === 'left') skip(pick.key, true);
    if (how === 'up') toggleSaved(pick.place!);
    if (how === 'right') { setNoNear(false); setLeft(false); setMatch(pick); }
  };
  const undo = () => {
    if (!last) return;
    if (last.how === 'left') skip(last.pick.key, false);
    if (last.how === 'up') toggleSaved(last.pick.place!);
    setLimits((x) => x.filter((r) => r.key !== last.pick.key));
    setSwiped((s) => s.slice(0, -1));
  };
  const because = (p: Pick, reason: RejectReason) => {
    if (reason === 'been_there') return router.push({ pathname: '/log', params: { name: p.restaurant, mode: 'dine_in' } });
    setLimits((x) => [...x.filter((r) => r.key !== p.key), { key: p.key, restaurant: p.restaurant, craving: p.craving, km: p.km, price: p.priceForTwo, reason }]);
  };

  if (filters)
    return (
      <Screen tabs footer={<Btn kind="primary" label="Show cards" onPress={() => setFilters(false)} />}>
        <T s="title" w="semi">Who and where</T>
        <Group title="Who is eating">{WHO.map((w) => <Chip key={w.v} label={w.label} on={ctx.occasion === w.v} onPress={() => toggle('occasion', w.v)} />)}</Group>
        <Group title="Budget for two">{BUDGET.map((b) => <Chip key={b} label={`Under ${rupees(b)}`} on={ctx.maxPriceForTwo === b} onPress={() => toggle('maxPriceForTwo', b)} />)}</Group>
        <Group title="Mood">{MOOD.map((m) => <Chip key={m.v} label={m.label} on={ctx.mood === m.v} onPress={() => toggle('mood', m.v)} />)}</Group>
        {areas.length ? <Group title="Area">{areas.map((a) => <Chip key={a} label={a} on={ctx.area === a} onPress={() => toggle('area', a)} />)}</Group> : null}
        <Group title="At the table">{DIETS.map((d) => <Chip key={d.v} label={d.label} on={ctx.diet === d.v} onPress={() => toggle('diet', d.v)} />)}</Group>
        <Group title="Or go back to"><Chip label="A favourite" icon="heart" on={!!ctx.favourites} onPress={() => toggle('favourites', true)} /></Group>
        {places.some((p) => p.priceForTwo == null) ? <T s="small" c="mute">This source has no prices or moods, so budget and mood cannot rule places out</T> : null}
      </Screen>
    );

  if (match && !pendingDue && !(left && !pending)) {
    const acted = () => { setLeft(true); setPending({ restaurant: match.restaurant, dish: match.dish, mode, date: now.date }); };
    const near = () => {
      const next = nextBestNearby(places, learned, state, now, match, { ...ctx, rejected: [...rejected, ...swiped.filter((s) => s.how !== 'up').map((s) => ({ key: s.pick.key, restaurant: s.pick.restaurant, craving: null, km: null, price: null, reason: 'other' as const }))] });
      if (!next) return setNoNear(true);
      setSwiped((s) => [...s, { pick: next, how: 'right' }]);
      setLeft(false);
      setMatch(next);
    };
    return (
      <Screen tabs>
        <View style={{ alignItems: 'center', gap: 20, paddingTop: 12 }}>
          <T s="head" w="medium" c="accent">{out ? 'You’re going here' : 'Good choice'}</T>
          <Thali flavour={match.flavour} size={184} />
          <View style={{ gap: 4, alignItems: 'center' }}>
            <T s="display" w="semi" style={{ textAlign: 'center' }}>{match.title}</T>
            {match.subtitle ? <T c="soft" style={{ textAlign: 'center' }}>{match.subtitle}</T> : null}
          </View>
          <T style={{ textAlign: 'center' }}>{match.reason.text}</T>
        </View>
        <View style={{ gap: 8 }}>
          {out ? <Btn kind="primary" label="Take me there" icon="navigation" onPress={() => { acted(); openMaps(match.place ?? { name: match.restaurant, area: null, lat: null, lng: null }, city); }} /> : (
            <>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Btn style={{ flex: 1 }} kind="primary" label="Swiggy" icon="external-link" onPress={() => { acted(); openSwiggy(match.restaurant); }} />
                <Btn style={{ flex: 1 }} kind="primary" label="Zomato" icon="external-link" onPress={() => { acted(); openZomato(match.restaurant, city); }} />
              </View>
              <T s="small" c="mute" style={{ textAlign: 'center' }}>Check there that it is open and delivers to you</T>
            </>
          )}
          {out && match.place?.lat != null ? <Btn label="Full or closed? Find one nearby" onPress={near} /> : null}
          {noNear ? <T s="small" c="soft" style={{ textAlign: 'center' }}>Nothing else within 4 km fits</T> : null}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Btn style={{ flex: 1 }} kind="quiet" label="Details" onPress={() => router.push({ pathname: '/place/[key]', params: { key: placeKey(match.restaurant) } })} />
            <Btn style={{ flex: 1 }} kind="quiet" label="Keep swiping" onPress={() => setMatch(null)} />
          </View>
        </View>
      </Screen>
    );
  }

  const reasons = last?.how === 'left' && !limits.some((r) => r.key === last.pick.key) ? WHY.filter((w) => (!w.out || out) && !(w.need && last.pick[w.need] == null)) : [];
  return (
    <Screen tabs fixed>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <T s="title" w="semi">{dayName(now.date)} {PART[daypart(now.hour)]}</T>
          {sample ? <T s="small" c="mute">Sample data, all made up</T> : null}
        </View>
        {out ? <RoundBtn icon="sliders" label={active.length ? `Filters: ${active.join(', ')}` : 'Filters'} on={active.length > 0} onPress={() => setFilters(true)} /> : null}
        <RoundBtn icon="plus" label="Log a meal" onPress={() => router.push('/log')} />
      </View>
      <Segment value={mode} onChange={(m) => { setChosen(m); fresh(); }} options={[{ v: 'dine_in', label: 'Going out' }, { v: 'delivery', label: 'Ordering in' }]} />

      {pendingDue ? <ScrollView style={{ flex: 1 }}><PendingCard /></ScrollView> : top ? (
        <>
          <View style={{ flex: 1, marginBottom: 12 }}>
            {deck[1] ? <UnderCard key={`u${deck[1].key}`}><PickFace pick={deck[1]} /></UnderCard> : null}
            <SwipeCard key={`${mode}:${top.key}`} ref={card} labels={{ right: out ? 'Let’s go' : 'Order it', left: 'Not now', up: canSave ? 'Want to go' : undefined }} onSwipe={(d) => swipe(top, d)}>
              <PickFace pick={top} />
            </SwipeCard>
          </View>
          <View style={{ height: 40, justifyContent: 'center' }}>
            {reasons.length ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 8, alignItems: 'center' }}>
                {reasons.map((w) => <Chip key={w.v} label={w.label} onPress={() => because(last!.pick, w.v)} />)}
              </ScrollView>
            ) : (
              <T s="small" c="soft" numberOfLines={2} style={{ textAlign: 'center' }}>{last?.how === 'up' ? `${last.pick.restaurant} saved to want to go` : last?.how === 'left' ? 'Got it. Showing others' : active.length ? active.join(', ') : (note?.text ?? 'Swipe right to choose, left to skip')}</T>
            )}
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
            <RoundBtn icon="rotate-ccw" label="Undo last swipe" disabled={!last} onPress={undo} />
            <RoundBtn big icon="x" label="Not now" onPress={() => card.current?.swipe('left')} />
            <RoundBtn big accent icon="heart" label={out ? 'Let’s go' : 'Order it'} onPress={() => card.current?.swipe('right')} />
            <RoundBtn icon="bookmark" label="Want to go" disabled={!canSave} onPress={() => card.current?.swipe('up')} />
          </View>
        </>
      ) : (
        <Card>
          <T s="head" w="semi">{swiped.length || limits.length || active.length ? 'That is everything that fits' : mode === 'delivery' ? 'No orders to learn from yet' : 'Nowhere to suggest yet'}</T>
          <T c="soft">
            {swiped.length || limits.length || active.length ? 'Start again, or loosen the filters'
              : placesStatus === 'loading' ? 'Looking for restaurants near you'
              : !places.length ? 'Choose your city to get new places. Until then, cards come only from what you have logged'
              : 'Log or rate a few meals and cards will appear here'}
          </T>
          {swiped.length || limits.length || active.length ? <Btn label="Start again" icon="rotate-ccw" onPress={() => { skip([...Object.keys(skips), ...swiped.map((s) => s.pick.key)], false); setCtx({}); fresh(); }} />
            : !places.length && placesStatus !== 'loading' ? <Btn label="Choose my city" icon="map-pin" onPress={() => router.push('/start')} />
            : <Btn label="Log a meal" icon="plus" onPress={() => router.push('/log')} />}
        </Card>
      )}
      {credit && !sample && out ? <T s="small" c="mute" style={{ textAlign: 'center' }}>{credit}</T> : null}
    </Screen>
  );
}

function RoundBtn({ icon, label, onPress, big, accent, on, disabled }: { icon: IconName; label: string; onPress: () => void; big?: boolean; accent?: boolean; on?: boolean; disabled?: boolean }) {
  const t = useTheme();
  const d = big ? 64 : 48;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => ({ width: d, height: d, borderRadius: d / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: accent ? t.accent : on ? t.text : big ? t.card : t.raised, borderWidth: big && !accent ? 1 : 0, borderColor: t.line, opacity: disabled ? 0.35 : pressed ? 0.75 : 1 })}>
      <Icon name={icon} size={big ? 26 : 20} color={accent ? t.onAccent : on ? t.bg : t.text} />
    </Pressable>
  );
}
const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <View style={{ gap: 8 }}>
    <T s="small" c="soft">{title}</T>
    <Chips>{children}</Chips>
  </View>
);
