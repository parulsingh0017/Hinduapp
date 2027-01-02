import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { photoFor, photoForPlace } from '../../data/photos';
import { placeKey } from '../../engine/learn';
import { GOOD_FOR, outcome, parseRec, recordOf, recordText, recText, YOU } from '../../engine/people';
import { ago, daysBetween } from '../../engine/util';
import { newId, useFood } from '../../store/food';
import { Btn, Card, Chip, Chips, Field, RoundBtn, Screen, T, verdictWord } from '../../ui/kit';
import { openWhatsApp } from '../../ui/links';
import { Avatar, Example } from '../../ui/Person';
import { Photo } from '../../ui/Photo';

/** What people you trust vouch for. Their standing is how often their tips worked for you, not how many follow them. */
export default function People() {
  const { recs, state, now, places, toggleSaved, addRec, removeRec, hideExamples } = useFood();
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [who, setWho] = useState<string | null>(null);
  const people = [...new Set(recs.map((r) => r.by))].filter((n) => n !== YOU).map((n) => ({ n, r: recordOf(n, recs, state.verdicts), example: recs.some((x) => x.by === n && x.example) })).sort((a, b) => b.r.trust - a.r.trust || b.r.given - a.r.given);
  const shown = recs.filter((r) => !who || r.by === who);
  const save = () => {
    const r = parseRec(text, newId('r'), now.date);
    if (!r) return setProblem('That does not look like a Khaata tip. Copy the whole message, from the name to the last line');
    addRec(r);
    setText('');
    setProblem(null);
    setAdding(false);
  };
  return (
    <Screen tabs>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <T s="title" w="semi">People</T>
          <T s="small" c="soft">Places they vouch for. Like one and it is a match</T>
        </View>
        <RoundBtn icon="user-plus" label="Add a friend’s tip" on={adding} onPress={() => setAdding(!adding)} />
      </View>
      {adding ? (
        <Card>
          <T w="medium">Add a friend’s tip</T>
          <T s="small" c="soft">When a friend shares a tip from Khaata on WhatsApp, paste the message here</T>
          <Field label="Message" hideLabel placeholder="Paste the message" value={text} onChangeText={(v) => { setText(v); setProblem(null); }} multiline style={{ minHeight: 120, textAlignVertical: 'top' }} />
          {problem ? <T s="small" c="bad">{problem}</T> : null}
          <Btn kind="primary" label="Save tip" disabled={!text.trim()} onPress={save} />
        </Card>
      ) : null}
      <Btn kind={recs.some((r) => r.by === YOU) ? 'secondary' : 'primary'} label="Recommend a place" icon="edit-3" onPress={() => router.push('/recommend')} />
      {people.length ? <Chips>{people.map(({ n }) => <Chip key={n} label={n} on={who === n} onPress={() => setWho(who === n ? null : n)} />)}</Chips> : null}
      {who ? <T s="small" c="soft">{who}: {recordText(recordOf(who, recs, state.verdicts))}. The more that work, the higher their places go in your cards</T> : null}

      {shown.map((r) => {
        const place = places.find((p) => placeKey(p.name) === placeKey(r.restaurant)) ?? null;
        const mine = r.by === YOU;
        const liked = state.saved.some((s) => placeKey(s.place.name) === placeKey(r.restaurant));
        const done = mine ? null : outcome(r, state.verdicts);
        const photo = place ? photoForPlace(place) : photoFor({ name: r.restaurant, dish: r.dish });
        const open = () => router.push({ pathname: '/place/[key]', params: { key: placeKey(r.restaurant) } });
        return (
          <Card key={r.id}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Avatar name={mine ? (state.prefs.name ?? YOU) : r.by} />
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><T w="medium">{r.by}</T>{r.example ? <Example /> : null}</View>
                <T s="small" c="soft">{mine ? 'Your recommendation' : recordText(recordOf(r.by, recs, state.verdicts))} · {ago(daysBetween(r.date, now.date))}</T>
              </View>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel={`Open ${r.restaurant}`} onPress={open} style={({ pressed }) => ({ gap: 12, opacity: pressed ? 0.8 : 1 })}>
              {r.why ? <T>{r.why}</T> : null}
              <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                <Photo src={photo.src} style={{ width: 72, height: 72, borderRadius: 10 }} />
                <View style={{ flex: 1 }}>
                  <T w="semi">{r.restaurant}</T>
                  {r.dish ? <T s="small">Order the {r.dish}</T> : null}
                  <T s="small" c="soft">{[r.area ?? place?.area, r.goodFor ? `Good for: ${GOOD_FOR.find((g) => g.v === r.goodFor)!.label.toLowerCase()}` : null].filter(Boolean).join(' · ')}</T>
                </View>
              </View>
            </Pressable>
            {mine ? (
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Btn style={{ flex: 1 }} small label="Share" icon="message-circle" onPress={() => openWhatsApp(recText(r, state.prefs.name ?? 'A friend'))} />
                <Btn style={{ flex: 1 }} small kind="quiet" label="Remove" onPress={() => removeRec(r.id)} />
              </View>
            ) : done ? (
              <T s="small" c="soft">You went: {verdictWord(done).toLowerCase()}. {done === 'loved' ? `${r.by}’s places now rank higher for you` : `${r.by}’s places now count for less`}</T>
            ) : (
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Btn style={{ flex: 1 }} small label={liked ? 'In your likes' : 'Want to try'} icon={liked ? 'check' : 'heart'} disabled={!place} onPress={() => place && toggleSaved(place, false)} />
                <Btn style={{ flex: 1 }} small label="I tried it" onPress={() => router.push({ pathname: '/log', params: { name: r.restaurant, mode: 'dine_in' } })} />
              </View>
            )}
          </Card>
        );
      })}
      {recs.some((r) => r.example) ? (
        <Card>
          <T w="medium">These people are made up</T>
          <T s="small" c="soft">They show how this works. They go away once you save a real friend’s tip, or you can hide them now</T>
          <Btn small label="Hide examples" onPress={() => { hideExamples(); setWho(null); }} />
        </Card>
      ) : !recs.length ? (
        <Card>
          <T w="medium">Nobody here yet</T>
          <T c="soft">Recommend a place you love and share it on WhatsApp. When a friend sends one back, add it here and it joins your cards</T>
        </Card>
      ) : null}
    </Screen>
  );
}
