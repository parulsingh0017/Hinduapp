import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { photoFor, photoForPick } from '../../data/photos';
import { areas } from '../../engine/clusters';
import { FLAVOURS, FLAVOUR_WORD, cravingLabel } from '../../engine/flavours';
import { placeKey } from '../../engine/learn';
import { explore, type ExploreLevel } from '../../engine/picks';
import { PLANS } from '../../engine/plans';
import type { FlavourKey } from '../../engine/types';
import { useFood } from '../../store/food';
import { Btn, Card, Chip, Chips, Screen, Segment, T } from '../../ui/kit';
import { ON_PHOTO, Photo, PhotoTile } from '../../ui/Photo';

const EMPTY: Record<ExploreLevel, string> = {
  close: 'Rate a few meals first. This list grows from what you say you liked',
  stretch: 'Nothing new shares a flavour you like yet. Rate a few more meals',
  surprise: 'You have tried every kind of food around here',
};
const upper = (s: string) => s[0].toUpperCase() + s.slice(1);
const white = { color: ON_PHOTO.text };
export default function Explore() {
  const { places, learned, state, now, toggleSaved, credit, sample } = useFood();
  const [allAreas, setAllAreas] = useState(false);
  const plans = PLANS.filter((p) => p.id !== 'saved' && (!p.city || !sample));
  const unrated = state.events.length >= 5 && state.verdicts.length < 5;
  const home = state.prefs.home;
  const far = (a: { lat: number; lng: number }) => (home ? (a.lat - home.lat) ** 2 + (a.lng - home.lng) ** 2 : 0);
  const hoods = [...areas(places).values()].filter((a) => a.strong.length && a.total >= 20).sort((a, b) => far(a) - far(b));
  const [level, setLevel] = useState<ExploreLevel>('stretch');
  const [flavour, setFlavour] = useState<FlavourKey | null>(null);
  const list = explore(places, learned, state, now, level, flavour);
  return (
    <Screen tabs>
      <T s="title" w="semi">Explore</T>
      <Tile photo="mexican2" title="Decide with friends" sub="Everyone swipes the same eight places. What you all like wins" height={144} onPress={() => router.push('/group')} />
      {hoods.length ? (
        <View style={{ gap: 12 }}>
          <View>
            <T s="head" w="semi">What each area is good at</T>
            <T s="small" c="soft">Foods it has more of than the rest of the city</T>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {hoods.slice(0, allAreas ? undefined : 6).map((a) => <Tile key={a.name} half photo={photoFor({ name: a.name, craving: a.strong[0].kind }).src} title={a.name} sub={upper(a.strong.slice(0, 2).map((s) => cravingLabel(s.kind)).join(', '))} onPress={() => router.push({ pathname: '/swipe', params: { area: a.name, kinds: a.strong.map((s) => s.kind).join(',') } })} />)}
          </View>
          {hoods.length > 6 ? <Btn label={allAreas ? 'Show fewer' : `All ${hoods.length} areas`} onPress={() => setAllAreas(!allAreas)} /> : null}
        </View>
      ) : null}
      <View style={{ gap: 12 }}>
        <T s="head" w="semi">What is the plan?</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{plans.map((p) => <Tile key={p.id} half photo={p.photo} title={p.title} sub={p.sub} onPress={() => router.push({ pathname: '/swipe', params: { plan: p.id } })} />)}</View>
      </View>
      {unrated ? (
        <Card>
          <T w="medium">Make the picks smarter</T>
          <T s="small" c="soft">You have {state.events.length} meals here, but orders do not show what you liked. Ten quick questions fix that</T>
          <Btn label="Answer a few" onPress={() => router.push('/quiz')} />
        </Card>
      ) : !sample && places.length && learned.places.size < 5 ? (
        <Card>
          <T w="medium">Been around here before?</T>
          <T s="small" c="soft">Swipe the places you know, so they stop showing up as new</T>
          <Btn label="Show me some" onPress={() => router.push('/deck')} />
        </Card>
      ) : null}
      <View style={{ gap: 4 }}>
        <T s="head" w="semi">By taste</T>
        <T s="small" c="soft">How far from your usual do you want to go?</T>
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
          <Btn label="Like" icon="heart" onPress={() => toggleSaved(p.place!)} />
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

const Tile = ({ photo, title, sub, onPress, half, height = 120 }: { photo: string | number; title: string; sub: string; onPress: () => void; half?: boolean; height?: number }) => (
  <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [half ? { flexBasis: '45%', flexGrow: 1 } : null, { opacity: pressed ? 0.85 : 1 }]}>
    <PhotoTile photo={photo} style={{ height }}>
      <View style={{ padding: half ? 12 : 16 }}>
        <T s={half ? 'body' : 'title'} w="semi" style={white}>{title}</T>
        <T s="small" numberOfLines={2} style={white}>{sub}</T>
      </View>
    </PhotoTile>
  </Pressable>
);
