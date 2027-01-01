import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { placeKey } from '../../engine/learn';
import { ago, daysBetween, norm, rupees, UNDATED } from '../../engine/util';
import { useFood } from '../../store/food';
import { Btn, Card, Field, Icon, Line, Screen, Segment, T, verdictWord } from '../../ui/kit';
import { useTheme } from '../../ui/theme';

type Tab = 'places' | 'meals' | 'saved';
export default function Khaata() {
  const { state, learned, now } = useFood();
  const t = useTheme();
  const [tab, setTab] = useState<Tab>('places');
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(40);
  const find = norm(q);
  const hit = (...xs: (string | null | undefined)[]) => !find || norm(xs.filter(Boolean).join(' ')).includes(find);
  const open = (name: string) => router.push({ pathname: '/place/[key]', params: { key: placeKey(name) } });

  const VALUE = { loved: 3, fine: 1, never_again: 0 };
  const places = [...learned.places.values()]
    .filter((p) => hit(p.restaurant, p.area, ...[...learned.dishes.values()].filter((d) => d.placeKey === p.key).map((d) => d.dish)))
    .map((p) => {
      const v = p.verdict.dine_in ?? p.verdict.delivery ?? [...learned.dishes.values()].find((d) => d.placeKey === p.key && d.verdict)?.verdict ?? null;
      return { p, v, n: p.deliveries.length + p.visits.length };
    })
    .sort((a, b) => (b.v ? VALUE[b.v.value] : 2) - (a.v ? VALUE[a.v.value] : 2) || b.p.rank - a.p.rank || b.n - a.n);
  const meals = state.events
    .filter((e) => e.date !== UNDATED && hit(e.restaurant, e.area, e.companions, e.note, e.date, ...e.items.map((i) => i.name)))
    .sort((a, b) => (a.date + (a.time ?? '') < b.date + (b.time ?? '') ? 1 : -1));
  const saved = state.saved.filter((s) => hit(s.place.name, s.place.area));
  const count = { places: places.length, meals: meals.length, saved: saved.length }[tab];

  const Row = ({ title, sub, right, onPress, dim }: { title: string; sub: string; right?: string; onPress: () => void; dim?: boolean }) => (
    <Pressable accessibilityRole="button" onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 12, opacity: dim ? 0.6 : 1 }}>
      <View style={{ flex: 1 }}>
        <T w="medium">{title}</T>
        {sub ? <T s="small" c="soft">{sub}</T> : null}
      </View>
      {right ? <T s="small" c="soft">{right}</T> : null}
      <Icon name="chevron-right" color={t.mute} />
    </Pressable>
  );
  const rows =
    tab === 'places' ? places.map(({ p, v, n }) => <Row key={p.key} title={p.restaurant} sub={[p.visits.length ? `${p.visits.length} ${p.visits.length === 1 ? 'visit' : 'visits'}` : null, p.deliveries.length ? `${p.deliveries.length} ${p.deliveries.length === 1 ? 'order' : 'orders'}` : null, p.lastDate ? ago(daysBetween(p.lastDate, now.date)) : null].filter(Boolean).join(' · ') || (n ? '' : 'Rated only')} right={v ? verdictWord(v.value) : 'Not rated'} onPress={() => open(p.restaurant)} />)
    : tab === 'meals' ? meals.map((e) => <Row key={e.id} dim={e.status === 'cancelled' || e.status === 'refunded' || e.forMe === false} title={e.items.map((i) => i.name).join(', ') || e.restaurant} sub={[e.items.length ? e.restaurant : null, ago(daysBetween(e.date, now.date)), e.companions ? `with ${e.companions}` : null, e.type === 'booking_only' ? 'booked, not confirmed' : null, e.status === 'cancelled' || e.status === 'refunded' ? e.status : null, e.forMe === false ? 'not for me' : null].filter(Boolean).join(' · ')} right={e.total != null ? rupees(e.total) : undefined} onPress={() => open(e.restaurant)} />)
    : saved.map((s) => <Row key={s.place.id} title={s.place.name} sub={[s.place.area, `saved ${ago(daysBetween(s.date, now.date))}`].filter(Boolean).join(' · ')} onPress={() => open(s.place.name)} />);

  return (
    <Screen tabs>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <T s="title" w="semi">Everything you have eaten</T>
        <Pressable accessibilityRole="button" accessibilityLabel="Settings and your taste" onPress={() => router.push('/settings')} hitSlop={8} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><Icon name="settings" size={20} color={t.soft} /></Pressable>
      </View>
      <Field label="Search your khaata" hideLabel placeholder="Dish, place, area or person" value={q} onChangeText={setQ} autoCorrect={false} />
      <Segment value={tab} onChange={(v) => { setTab(v); setLimit(40); }} options={[{ v: 'places', label: 'Places' }, { v: 'meals', label: 'Meals' }, { v: 'saved', label: 'Want to go' }]} />
      {rows.length ? (
        <Card style={{ paddingVertical: 4, gap: 0 }}>{rows.slice(0, limit).map((r, i) => <View key={r.key}>{i ? <Line /> : null}{r}</View>)}</Card>
      ) : (
        <Card>
          <T c="soft">{q ? `Nothing for "${q}"` : tab === 'saved' ? 'Save places from Explore and they will wait here' : 'Log a meal or import your orders to begin'}</T>
          {q ? null : <Btn label={tab === 'saved' ? 'Explore' : 'Log a meal'} onPress={() => (tab === 'saved' ? router.push('/explore') : router.push('/log'))} />}
        </Card>
      )}
      {count > limit ? <Btn label={`Show more (${count - limit} left)`} onPress={() => setLimit(limit + 60)} /> : null}
    </Screen>
  );
}
