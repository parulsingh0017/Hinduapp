import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { placeKey } from '../engine/learn';
import { GOOD_FOR, recText, YOU } from '../engine/people';
import type { Occasion, Rec } from '../engine/types';
import { norm } from '../engine/util';
import { newId, useFood } from '../store/food';
import { BackBtn, Btn, Card, Chip, Chips, Field, Line, Screen, T } from '../ui/kit';
import { openWhatsApp } from '../ui/links';

/** One place, one dish, one reason. Short enough that people finish it. */
export default function Recommend() {
  const params = useLocalSearchParams<{ name?: string }>();
  const { places, learned, state, now, addRec, setPrefs } = useFood();
  const [name, setName] = useState(params.name ?? '');
  const [chosen, setChosen] = useState(!!params.name);
  const [dish, setDish] = useState('');
  const [why, setWhy] = useState('');
  const [goodFor, setGoodFor] = useState<Occasion | null>(null);
  const [me, setMe] = useState(state.prefs.name ?? '');
  const q = norm(name);
  const loved = [...learned.places.values()].filter((p) => p.history.some((v) => v.value === 'loved')).map((p) => p.restaurant);
  const starts = (n: string) => Number(norm(n).startsWith(q));
  const options = chosen ? [] : [...new Map((q.length < 2 ? loved : [...loved, ...places.map((p) => p.name)].filter((n) => norm(n).includes(q)).sort((a, b) => starts(b) - starts(a))).map((n) => [placeKey(n), n])).values()].slice(0, 6);
  const place = places.find((p) => placeKey(p.name) === placeKey(name));
  const ready = chosen && !!why.trim() && !!me.trim();
  const save = (share: boolean) => {
    const r: Rec = { id: newId('r'), by: YOU, restaurant: name.trim(), area: place?.area ?? null, dish: dish.trim() || null, why: why.trim().replace(/\s*\n+\s*/g, ' '), goodFor, date: now.date };
    addRec(r);
    setPrefs({ name: me.trim() });
    if (share) openWhatsApp(recText(r, me.trim()));
    if (router.canGoBack()) router.back();
    else router.replace('/people');
  };
  return (
    <Screen footer={<><Btn kind="primary" label="Save and share on WhatsApp" icon="message-circle" disabled={!ready} onPress={() => save(true)} /><Btn kind="quiet" small label="Just save" disabled={!ready} onPress={() => save(false)} /></>}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><BackBtn /><T s="title" w="semi">Recommend a place</T></View>
      <Field label="Where" placeholder="Search for a place" value={name} onChangeText={(v) => { setName(v); setChosen(false); }} autoCorrect={false} />
      {!chosen && (options.length || q.length > 1) ? (
        <Card style={{ paddingVertical: 4, gap: 0 }}>
          {options.map((o, i) => (
            <View key={o}>
              {i ? <Line /> : null}
              <Pressable accessibilityRole="button" onPress={() => { setName(o); setChosen(true); }} style={{ minHeight: 48, justifyContent: 'center' }}><T>{o}</T></Pressable>
            </View>
          ))}
          {q.length > 1 && !options.some((o) => placeKey(o) === placeKey(name)) ? <Pressable accessibilityRole="button" onPress={() => { setName(name.trim()); setChosen(true); }} style={{ minHeight: 48, justifyContent: 'center' }}><T w="medium" c="accent">Use “{name.trim()}”</T></Pressable> : null}
        </Card>
      ) : null}
      <Field label="What to order (optional)" value={dish} onChangeText={setDish} maxLength={60} placeholder={place?.dishes[0] ?? 'The one dish you would order again'} />
      <Field label="Why, in a line" value={why} onChangeText={setWhy} maxLength={160} multiline placeholder="What would you tell a friend?" />
      <View style={{ gap: 8 }}>
        <T s="small" c="soft">Good for</T>
        <Chips>{GOOD_FOR.map((g) => <Chip key={g.v} label={g.label} on={goodFor === g.v} onPress={() => setGoodFor(goodFor === g.v ? null : g.v)} />)}</Chips>
      </View>
      <Field label="Your name, so friends know who it is from" value={me} onChangeText={(v) => setMe(v.replace(/[:\n]/g, ''))} maxLength={30} autoComplete="given-name" />
    </Screen>
  );
}
