import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { photoForPlace, photoNote } from '../data/photos';
import { cravingLabel } from '../engine/flavours';
import { hasVisited, placeKey } from '../engine/learn';
import { placeCravings } from '../engine/picks';
import type { Place } from '../engine/types';
import { UNDATED } from '../engine/util';
import { newId, useFood } from '../store/food';
import { Btn, Card, Screen, T } from '../ui/kit';
import { ON_PHOTO, Photo, Shade } from '../ui/Photo';
import { SwipeCard, UnderCard, type Direction, type SwipeHandle } from '../ui/SwipeCard';
import { VerdictFlow } from '../ui/VerdictFlow';

export default function Deck() {
  const { places, state, learned, toggleSaved, addEvents, finishOnboarding, onboarded } = useFood();
  // Fixed when the deck opens, so answering a card never reshuffles the rest.
  const [cards] = useState<Place[]>(() => {
    const seen = new Set(state.saved.map((s) => placeKey(s.place.name)));
    return places.filter((p) => { const k = placeKey(p.name); if (!k || seen.has(k) || hasVisited(learned, p.name)) return false; seen.add(k); return true; }).sort((a, b) => Number(!!b.classic) - Number(!!a.classic)).slice(0, 40);
  });
  const [i, setI] = useState(0);
  const [been, setBeen] = useState(0);
  const [rating, setRating] = useState(false);
  const swiper = useRef<SwipeHandle>(null);
  const card = cards[i];

  const next = () => { setRating(false); setI((n) => n + 1); };
  const answer = (d: Direction) => {
    if (d === 'right') return setRating(true);
    if (d === 'up') toggleSaved(card);
    next();
  };
  const done = () => { if (!onboarded) finishOnboarding(); router.replace('/'); };
  const count = (n: number) => { setBeen((b) => b + n); next(); };

  if (!card)
    return (
      <Screen footer={<Btn kind="primary" label="See where to go" onPress={done} />}>
        <T s="title" w="semi">{been ? `${been} ${been === 1 ? 'place' : 'places'} remembered` : 'All done'}</T>
        <T c="soft">{been ? 'These will not be suggested as new places again' : 'No places you know in this set. Picks will start as guesses and improve as you log'}</T>
      </Screen>
    );
  const face = (p: Place) => (
    <View style={{ flex: 1, justifyContent: 'flex-end' }}>
      <Photo src={photoForPlace(p).src} style={StyleSheet.absoluteFill} />
      <Shade />
      <View style={{ padding: 20, gap: 4 }}>
        <T s="display" w="semi" numberOfLines={2} style={{ color: ON_PHOTO.text }}>{p.name}</T>
        <T numberOfLines={2} style={{ color: ON_PHOTO.text }}>{[placeCravings(p).slice(0, 3).map(cravingLabel).join(', '), p.area].filter(Boolean).join(' · ') || 'Kind of food not listed'}</T>
        <T s="tiny" style={{ color: ON_PHOTO.soft }}>{photoNote(photoForPlace(p))}</T>
      </View>
    </View>
  );
  const top = (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
      <T s="title" w="semi">Been here?</T>
      <T s="small" c="mute" style={{ fontVariant: ['tabular-nums'] }}>{i + 1} of {cards.length}</T>
    </View>
  );
  if (rating)
    return (
      <Screen>
        {top}
        <Card style={{ height: 240, padding: 0, overflow: 'hidden' }}>{face(card)}</Card>
        <T s="head" w="medium">How was it?</T>
        <VerdictFlow key={card.id} restaurant={card.name} dish={null} mode="dine_in" onDone={() => count(1)} />
        <Btn kind="quiet" label="Been, can’t remember" onPress={() => {
          addEvents([{ id: newId('e'), type: 'dine_in', platform: 'manual', restaurant: card.name, area: card.area, city: state.prefs.home?.city ?? state.prefs.home?.label ?? null, date: UNDATED, time: null, items: [], total: null, status: 'completed', maybeGroup: false, forMe: null, companions: null, note: null }]);
          count(1);
        }} />
      </Screen>
    );
  return (
    <Screen fixed>
      {top}
      <View style={{ flex: 1, marginBottom: 12 }}>
        {cards[i + 1] ? <UnderCard key={`u${i}`}>{face(cards[i + 1])}</UnderCard> : null}
        <SwipeCard key={card.id} ref={swiper} labels={{ right: 'Been', left: 'Not been', up: 'Like' }} onSwipe={answer}>{face(card)}</SwipeCard>
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Btn style={{ flex: 1 }} label="Not been" onPress={() => swiper.current?.swipe('left')} />
        <Btn style={{ flex: 1 }} label="Like" onPress={() => swiper.current?.swipe('up')} />
        <Btn style={{ flex: 1 }} label="Been" onPress={() => swiper.current?.swipe('right')} />
      </View>
      <Btn kind="quiet" small label={been >= 5 ? 'That is enough, show my picks' : 'Skip the rest'} onPress={done} />
    </Screen>
  );
}
