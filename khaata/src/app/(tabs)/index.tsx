import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { nextBestNearby, picksIn, picksOut, type OutContext, type RejectReason, type Rejection } from '../../engine/picks';
import { likelyMode, signals } from '../../engine/signals';
import type { Diet, MealEvent, Mode, Mood, Occasion, Pick } from '../../engine/types';
import { dayName, daypart, rupees } from '../../engine/util';
import { newId, useFood } from '../../store/food';
import { Btn, Card, Chip, Chips, Icon, Screen, Segment, T } from '../../ui/kit';
import { PickCard } from '../../ui/PickCard';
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

export default function Eat() {
  const food = useFood();
  const { state, learned, now, places, placesStatus, sample, credit } = food;
  const t = useTheme();
  const [chosen, setChosen] = useState<Mode | null>(null);
  const mode = chosen ?? likelyMode(learned, now);
  const [ctx, setCtx] = useState<Filters>({});
  const [filters, setFilters] = useState(false);
  const [rejected, setRejected] = useState<Rejection[]>([]);
  const [nearby, setNearby] = useState<Pick | null>(null);

  const full: OutContext = { ...ctx, rejected };
  const picks = mode === 'dine_in' ? picksOut(places, learned, state, now, full) : picksIn(places, learned, state, now, { rejected, diet: ctx.diet });
  const shown = mode === 'dine_in' && nearby ? [nearby, ...picks.filter((p) => p.key !== nearby.key)].slice(0, 3) : picks;
  const areas = [...new Set(places.map((p) => p.area).filter((a): a is string => !!a))].slice(0, 8);
  const active = [ctx.occasion && WHO.find((w) => w.v === ctx.occasion)?.label, ctx.mood && MOOD.find((m) => m.v === ctx.mood)?.label, ctx.maxPriceForTwo && `Under ${rupees(ctx.maxPriceForTwo)}`, ctx.area, ctx.diet && DIETS.find((d) => d.v === ctx.diet)?.label, ctx.favourites && 'Favourites'].filter(Boolean);
  const notes = signals(learned, now);
  // One note at a time, and the one most useful for this half of the app.
  const note = (mode === 'dine_in' ? ['visit', 'decline', 'rut'] : ['rut', 'rhythm', 'lost', 'decline', 'spend']).map((k) => notes.find((n) => n.kind === k)).find(Boolean);
  const toggle = <K extends keyof Filters>(k: K, v: Filters[K]) => { setNearby(null); setCtx((c) => ({ ...c, [k]: c[k] === v ? undefined : v })); };

  const reject = (p: Pick, r: RejectReason | 'full') => {
    if (r === 'full') setNearby(nextBestNearby(places, learned, state, now, p, full));
    else setNearby(null);
    if (r === 'been_there') return router.push({ pathname: '/log', params: { name: p.restaurant, mode: 'dine_in' } });
    setRejected((x) => [...x, { key: p.key, restaurant: p.restaurant, craving: p.craving, km: p.km, price: p.priceForTwo, reason: r === 'full' ? 'other' : r }]);
  };

  return (
    <Screen tabs>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <T s="title" w="semi">{dayName(now.date)} {PART[daypart(now.hour)]}</T>
        <Btn small label="Log a meal" icon="plus" onPress={() => router.push('/log')} />
      </View>
      {sample ? (
        <Pressable accessibilityRole="button" onPress={() => router.push('/settings')}>
          <T s="small" c="mute">Sample data: these restaurants and orders are made up. Use your own in settings</T>
        </Pressable>
      ) : null}
      <Segment big value={mode} onChange={(m) => { setChosen(m); setRejected([]); setNearby(null); }} options={[{ v: 'dine_in', label: 'Going out' }, { v: 'delivery', label: 'Ordering in' }]} />
      <PendingCard />

      {mode === 'dine_in' ? (
        <View style={{ gap: 12 }}>
          <Chips>{WHO.map((w) => <Chip key={w.v} label={w.label} on={ctx.occasion === w.v} onPress={() => toggle('occasion', w.v)} />)}</Chips>
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: filters }} onPress={() => setFilters(!filters)} style={{ minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name="sliders" size={16} color={t.soft} />
            <T s="small" w="medium" c="soft" style={{ flex: 1 }}>{active.length ? active.join(', ') : 'Budget, mood, area, diet'}</T>
            <Icon name={filters ? 'chevron-up' : 'chevron-down'} color={t.soft} />
          </Pressable>
          {filters ? (
            <View style={{ gap: 16 }}>
              <Group title="Budget for two">{BUDGET.map((b) => <Chip key={b} label={`Under ${rupees(b)}`} on={ctx.maxPriceForTwo === b} onPress={() => toggle('maxPriceForTwo', b)} />)}</Group>
              <Group title="Mood">{MOOD.map((m) => <Chip key={m.v} label={m.label} on={ctx.mood === m.v} onPress={() => toggle('mood', m.v)} />)}</Group>
              {areas.length ? <Group title="Area">{areas.map((a) => <Chip key={a} label={a} on={ctx.area === a} onPress={() => toggle('area', a)} />)}</Group> : null}
              <Group title="At the table">{DIETS.map((d) => <Chip key={d.v} label={d.label} on={ctx.diet === d.v} onPress={() => toggle('diet', d.v)} />)}</Group>
              <Group title="Or go back to"><Chip label="A favourite" icon="heart" on={!!ctx.favourites} onPress={() => toggle('favourites', true)} /></Group>
              {places.some((p) => p.priceForTwo == null) ? <T s="small" c="mute">This source has no prices or moods, so budget and mood cannot rule places out</T> : null}
            </View>
          ) : null}
        </View>
      ) : null}

      {shown.map((p, i) => <PickCard key={`${mode}:${p.key}`} pick={p} mode={mode} lead={i === 0} onReject={(r) => reject(p, r)} />)}

      {shown.length < 3 ? (
        <Card>
          {shown.length === 0 ? <T s="head" w="semi">{rejected.length || active.length ? 'Nothing left that fits' : mode === 'delivery' ? 'No orders to learn from yet' : 'Nowhere to suggest yet'}</T> : null}
          <T c="soft">
            {rejected.length || active.length ? 'Loosen a filter, or bring back what you skipped'
              : placesStatus === 'loading' ? 'Looking for restaurants near you'
              : !places.length ? 'Choose your city to get new places. Until then, picks come only from what you have logged'
              : mode === 'delivery' ? 'Log or import a few orders and this fills up' : 'Save places you want to try and they will show up here'}
          </T>
          {rejected.length || active.length ? <Btn label="Start again" icon="rotate-ccw" onPress={() => { setRejected([]); setCtx({}); setNearby(null); }} />
            : !places.length && placesStatus !== 'loading' ? <Btn label="Choose my city" icon="map-pin" onPress={() => router.push('/start')} />
            : <Btn label="Log a meal" icon="plus" onPress={() => router.push('/log')} />}
        </Card>
      ) : null}

      {note ? (
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
          <View style={{ paddingTop: 2 }}><Icon name="activity" color={t.mute} /></View>
          <T c="soft" style={{ flex: 1 }}>{note.text}</T>
        </View>
      ) : null}
      {credit && !sample && mode === 'dine_in' ? <T s="small" c="mute">{credit}</T> : null}
    </Screen>
  );
}
type Filters = Omit<OutContext, 'rejected' | 'near'>;
const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <View style={{ gap: 8 }}>
    <T s="small" c="soft">{title}</T>
    <Chips>{children}</Chips>
  </View>
);
