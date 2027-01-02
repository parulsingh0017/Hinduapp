import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { placeKey } from '../engine/learn';
import type { MealEvent, Mode, VerdictValue } from '../engine/types';
import { norm } from '../engine/util';
import { newId, useFood } from '../store/food';
import { Btn, Card, Chip, Chips, Field, Icon, Line, Screen, Segment, T } from '../ui/kit';
import { useTheme } from '../ui/theme';
import { VerdictFlow } from '../ui/VerdictFlow';

export default function Log() {
  const params = useLocalSearchParams<{ name?: string; mode?: string; dish?: string }>();
  const { learned, places, state, now, updateEvent, removeRecords, addComparison } = useFood();
  const t = useTheme();
  const [name, setName] = useState(params.name ?? '');
  const [chosen, setChosen] = useState(!!params.name);
  const [mode, setMode] = useState<Mode>(params.mode === 'delivery' ? 'delivery' : 'dine_in');
  const [dish, setDish] = useState(params.dish ?? '');
  const [saved, setSaved] = useState<{ event: string; verdict: string; value: VerdictValue } | null>(null);
  const [compared, setCompared] = useState(false);
  const [more, setMore] = useState({ companions: '', total: '', note: '' });

  const q = norm(name);
  const known = [...learned.places.values()].sort((a, b) => ((a.lastDate ?? '') < (b.lastDate ?? '') ? 1 : -1)).map((p) => p.restaurant);
  const options = [...new Map([...known, ...state.saved.map((s) => s.place.name), ...places.map((p) => p.name)].map((n) => [placeKey(n), n])).values()].filter((n) => !q || norm(n).includes(q)).slice(0, 5);
  const dishes = [...learned.dishes.values()].filter((d) => d.placeKey === placeKey(name)).map((d) => d.dish).concat(places.find((p) => placeKey(p.name) === placeKey(name))?.dishes ?? []);
  const dishOptions = [...new Map(dishes.map((d) => [norm(d), d])).values()].slice(0, 6);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (saved) {
    const rival = [...learned.places.values()].filter((p) => p.key !== placeKey(name) && (p.verdict[mode]?.value === 'loved') && !state.comparisons.some((c) => [c.winner, c.loser].includes(p.key) && [c.winner, c.loser].includes(placeKey(name)))).sort((a, b) => Math.abs(a.rank - 1000) - Math.abs(b.rank - 1000))[0];
    const compare = (won: boolean) => { const me = placeKey(name); addComparison({ id: newId('c'), winner: won ? me : rival.key, loser: won ? rival.key : me, date: now.date }); setCompared(true); };
    const total = Number(more.total.replace(/[^\d.]/g, ''));
    const finish = () => { updateEvent(saved.event, { companions: more.companions.trim() || null, note: more.note.trim() || null, total: more.total.trim() && Number.isFinite(total) ? total : null }); back(); };
    return (
      <Screen footer={<><Btn kind="primary" label="Done" onPress={finish} /><Btn kind="quiet" small label="Undo" onPress={() => { removeRecords({ events: [saved.event], verdicts: [saved.verdict] }); setSaved(null); }} /></>}>
        <View style={{ gap: 4 }}>
          <T s="title" w="semi">In your khaata</T>
          <T c="soft">{[dish.trim(), name].filter(Boolean).join(', ')}</T>
        </View>
        {saved.value === 'loved' && !dish.trim() && rival && !compared ? (
          <Card>
            <T w="medium">Better than {rival.restaurant}?</T>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Btn style={{ flex: 1 }} label="Yes" onPress={() => compare(true)} />
              <Btn style={{ flex: 1 }} label="No" onPress={() => compare(false)} />
              <Btn kind="quiet" label="Can’t say" onPress={() => setCompared(true)} />
            </View>
          </Card>
        ) : null}
        <T s="small" c="soft">Anything you want to remember. All optional</T>
        <Field label="Who with" value={more.companions} onChangeText={(v) => setMore({ ...more, companions: v })} />
        <Field label="Spent (₹)" keyboardType="number-pad" value={more.total} onChangeText={(v) => setMore({ ...more, total: v })} />
        <Field label="Note to self" value={more.note} onChangeText={(v) => setMore({ ...more, note: v })} multiline />
      </Screen>
    );
  }
  const event: MealEvent = {
    id: newId('e'), type: mode, platform: 'manual', restaurant: name.trim(), area: places.find((p) => placeKey(p.name) === placeKey(name))?.area ?? null, city: state.prefs.home?.city ?? state.prefs.home?.label ?? null, date: now.date,
    time: `${String(now.hour).padStart(2, '0')}:00`, items: dish.trim() ? [{ name: dish.trim(), quantity: 1, price: null }] : [], total: null, status: 'completed', maybeGroup: false, forMe: true, companions: null, note: null,
  };
  return (
    <Screen>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <T s="title" w="semi">Log a meal</T>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={back} hitSlop={8} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><Icon name="x" size={20} color={t.soft} /></Pressable>
      </View>
      <Segment value={mode} onChange={setMode} options={[{ v: 'dine_in', label: 'Ate there' }, { v: 'delivery', label: 'Ordered in' }]} />
      <Field label="Where" value={name} onChangeText={(v) => { setName(v); setChosen(false); }} autoCorrect={false} placeholder="Restaurant name" />
      {!chosen ? (
        <Card style={{ paddingVertical: 4, gap: 0 }}>
          {options.map((o, i) => (
            <View key={o}>
              {i ? <Line /> : null}
              <Pressable accessibilityRole="button" onPress={() => { setName(o); setChosen(true); }} style={{ minHeight: 48, justifyContent: 'center' }}><T>{o}</T></Pressable>
            </View>
          ))}
          {norm(name) && !options.some((o) => placeKey(o) === placeKey(name)) ? (
            <View>{options.length ? <Line /> : null}<Pressable accessibilityRole="button" onPress={() => { setName(name.trim()); setChosen(true); }} style={{ minHeight: 48, justifyContent: 'center' }}><T w="medium" c="accent">Add “{name.trim()}”</T></Pressable></View>
          ) : null}
          {!options.length && !norm(name) ? <View style={{ minHeight: 48, justifyContent: 'center' }}><T c="soft">Type the name of any place</T></View> : null}
        </Card>
      ) : (
        <>
          <Field label={mode === 'delivery' ? 'Which dish' : 'Which dish (optional)'} value={dish} onChangeText={setDish} />
          {dishOptions.length ? <Chips>{dishOptions.map((d) => <Chip key={d} label={d} on={norm(d) === norm(dish)} onPress={() => setDish(norm(d) === norm(dish) ? '' : d)} />)}</Chips> : null}
          <View style={{ gap: 12 }}>
            <T s="head" w="medium">{dish.trim() ? 'Would you have it again?' : 'How was it?'}</T>
            <VerdictFlow restaurant={name.trim()} dish={dish.trim() || null} mode={mode} event={event} onDone={(value, verdict) => setSaved({ event: event.id, verdict, value })} />
          </View>
        </>
      )}
    </Screen>
  );
}
