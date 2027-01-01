import { router } from 'expo-router';
import { useState } from 'react';
import { Animated, PanResponder, View } from 'react-native';
import { cravingLabel } from '../engine/flavours';
import { hasVisited, placeKey } from '../engine/learn';
import { placeCravings, placeFlavour } from '../engine/picks';
import type { Place } from '../engine/types';
import { UNDATED } from '../engine/util';
import { newId, useFood } from '../store/food';
import { Btn, Card, Screen, T } from '../ui/kit';
import { Thali } from '../ui/Thali';
import { VerdictFlow } from '../ui/VerdictFlow';

const SWIPE = 90;
type Answer = 'been' | 'not' | 'want';

export default function Deck() {
  const { places, state, learned, toggleSaved, addEvents, finishOnboarding, onboarded } = useFood();
  // Fixed when the deck opens, so answering a card never reshuffles the rest.
  const [cards] = useState<Place[]>(() => {
    const seen = new Set(state.saved.map((s) => placeKey(s.place.name)));
    return places.filter((p) => { const k = placeKey(p.name); if (!k || seen.has(k) || hasVisited(learned, p.name)) return false; seen.add(k); return true; }).slice(0, 40);
  });
  const [i, setI] = useState(0);
  const [been, setBeen] = useState(0);
  const [rating, setRating] = useState(false);
  const [pos] = useState(() => new Animated.ValueXY());
  const card = cards[i];

  const next = () => { setRating(false); pos.setValue({ x: 0, y: 0 }); setI((n) => n + 1); };
  const answer = (a: Answer) => {
    if (!card) return;
    if (a === 'been') { pos.setValue({ x: 0, y: 0 }); return setRating(true); }
    if (a === 'want') toggleSaved(card);
    next();
  };
  const release = (dx: number, dy: number) => {
    const a: Answer | null = dy < -SWIPE && Math.abs(dy) > Math.abs(dx) ? 'want' : dx > SWIPE ? 'been' : dx < -SWIPE ? 'not' : null;
    if (!a) return Animated.timing(pos, { toValue: { x: 0, y: 0 }, duration: 160, useNativeDriver: true }).start();
    Animated.timing(pos, { toValue: a === 'want' ? { x: 0, y: -700 } : { x: a === 'been' ? 500 : -500, y: dy }, duration: 160, useNativeDriver: true }).start(() => answer(a));
  };
  const pan = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => !rating && (Math.abs(g.dx) > 8 || g.dy < -8),
    onPanResponderMove: (_, g) => pos.setValue({ x: g.dx, y: Math.min(20, g.dy) }),
    onPanResponderRelease: (_, g) => release(g.dx, g.dy),
    onPanResponderTerminate: () => release(0, 0),
  });
  const done = () => { if (!onboarded) finishOnboarding(); router.replace('/'); };
  const count = (n: number) => { setBeen((b) => b + n); next(); };

  if (!card)
    return (
      <Screen footer={<Btn kind="primary" label="See where to go" onPress={done} />}>
        <T s="title" w="semi">{been ? `${been} ${been === 1 ? 'place' : 'places'} remembered` : 'All done'}</T>
        <T c="soft">{been ? 'These will not be suggested as new places again' : 'No places you know in this set. Picks will start as guesses and improve as you log'}</T>
      </Screen>
    );
  const kinds = placeCravings(card).map(cravingLabel).join(', ');
  return (
    <Screen
      footer={
        rating ? undefined : (
          <>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Btn style={{ flex: 1 }} label="Not been" onPress={() => answer('not')} />
              <Btn style={{ flex: 1 }} label="Want to" onPress={() => answer('want')} />
              <Btn style={{ flex: 1 }} label="Been" onPress={() => answer('been')} />
            </View>
            <Btn kind="quiet" small label={been >= 5 ? 'That is enough, show my picks' : 'Skip the rest'} onPress={done} />
          </>
        )
      }>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <T s="title" w="semi">Been here?</T>
        <T s="small" c="mute" style={{ fontVariant: ['tabular-nums'] }}>{i + 1} of {cards.length}</T>
      </View>
      <Animated.View {...pan.panHandlers} style={{ transform: [{ translateX: pos.x }, { translateY: pos.y }, { rotate: pos.x.interpolate({ inputRange: [-300, 300], outputRange: ['-6deg', '6deg'] }) }] }}>
        <Card style={{ padding: 24, gap: 20, alignItems: 'center' }}>
          <Thali flavour={placeFlavour(card)} size={rating ? 120 : 208} />
          <View style={{ gap: 4, alignItems: 'center' }}>
            <T s="title" w="semi" style={{ textAlign: 'center' }}>{card.name}</T>
            <T c="soft" style={{ textAlign: 'center' }}>{[kinds, card.area].filter(Boolean).join(' · ') || 'Kind of food not listed'}</T>
          </View>
        </Card>
      </Animated.View>
      {!rating && i < 2 ? <T s="small" c="mute" style={{ textAlign: 'center' }}>Swipe right if you have been, left if not, up if you want to</T> : null}
      {rating ? (
        <View style={{ gap: 12 }}>
          <T s="head" w="medium">How was it?</T>
          <VerdictFlow key={card.id} restaurant={card.name} dish={null} mode="dine_in" onDone={() => count(1)} />
          <Btn kind="quiet" label="Been, can’t remember" onPress={() => {
            addEvents([{ id: newId('e'), type: 'dine_in', platform: 'manual', restaurant: card.name, area: card.area, city: state.prefs.home?.label ?? null, date: UNDATED, time: null, items: [], total: null, status: 'completed', maybeGroup: false, forMe: null, companions: null, note: null }]);
            count(1);
          }} />
        </View>
      ) : null}
    </Screen>
  );
}
