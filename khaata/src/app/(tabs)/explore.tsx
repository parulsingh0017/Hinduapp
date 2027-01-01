import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { photoForPick } from '../../data/photos';
import { FLAVOURS, FLAVOUR_WORD } from '../../engine/flavours';
import { placeKey } from '../../engine/learn';
import { explore, type ExploreLevel } from '../../engine/picks';
import type { FlavourKey } from '../../engine/types';
import { useFood } from '../../store/food';
import { Btn, Card, Chip, Chips, Screen, Segment, T } from '../../ui/kit';
import { Photo } from '../../ui/Photo';

const EMPTY: Record<ExploreLevel, string> = {
  close: 'Rate a few meals first. This list grows from what you say you liked',
  stretch: 'Nothing new shares a flavour you like yet. Rate a few more meals',
  surprise: 'You have tried every kind of food around here',
};
export default function Explore() {
  const { places, learned, state, now, toggleSaved, credit } = useFood();
  const [level, setLevel] = useState<ExploreLevel>('stretch');
  const [flavour, setFlavour] = useState<FlavourKey | null>(null);
  const list = explore(places, learned, state, now, level, flavour);
  return (
    <Screen tabs>
      <View style={{ gap: 4 }}>
        <T s="title" w="semi">Explore</T>
        <T c="soft">How far from your usual do you want to go?</T>
      </View>
      <Segment value={level} onChange={setLevel} options={[{ v: 'close', label: 'Close' }, { v: 'stretch', label: 'A stretch' }, { v: 'surprise', label: 'Surprise me' }]} />
      <Chips>{FLAVOURS.map((f) => <Chip key={f} label={FLAVOUR_WORD[f][0].toUpperCase() + FLAVOUR_WORD[f].slice(1)} on={flavour === f} onPress={() => setFlavour(flavour === f ? null : f)} />)}</Chips>
      {list.map((p) => (
        <Card key={p.key}>
          <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/place/[key]', params: { key: placeKey(p.restaurant) } })} style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
              <View style={{ flex: 1, gap: 4 }}>
                <T s="head" w="semi">{p.title}</T>
                <T s="small" c="soft">{[p.slotLabel && p.slotLabel[0].toUpperCase() + p.slotLabel.slice(1), p.subtitle].filter(Boolean).join(' · ')}</T>
              </View>
              <Photo src={photoForPick(p).src} style={{ width: 88, height: 88, borderRadius: 12 }} />
            </View>
            <T>{p.reason.text}</T>
          </Pressable>
          <Btn label="Want to go" icon="bookmark" onPress={() => toggleSaved(p.place!)} />
        </Card>
      ))}
      {!list.length ? (
        <Card>
          <T c="soft">{places.length ? (flavour ? `Nothing ${FLAVOUR_WORD[flavour]} at this distance. Try another` : EMPTY[level]) : 'Choose your city to see what is around'}</T>
          {places.length ? null : <Btn label="Choose my city" icon="map-pin" onPress={() => router.push('/start')} />}
        </Card>
      ) : null}
      {credit ? <T s="small" c="mute">{credit}. Flavours are estimates, and photos show the kind of food, not the restaurant</T> : null}
    </Screen>
  );
}
