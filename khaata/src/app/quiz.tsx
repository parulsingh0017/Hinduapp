import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { quizCards } from '../engine/quiz';
import { cravingFlavour, flavourOfDish } from '../engine/flavours';
import { placeKey } from '../engine/learn';
import { useFood } from '../store/food';
import { Btn, Card, Screen, T } from '../ui/kit';
import { Thali } from '../ui/Thali';
import { VerdictFlow } from '../ui/VerdictFlow';

export default function Quiz() {
  const { learned, state, now, updateEvent, finishOnboarding, onboarded, places } = useFood();
  const [cards] = useState(() => quizCards(learned, state, now));
  const [i, setI] = useState(0);
  const [answered, setAnswered] = useState(0);
  const card = cards[i];
  const next = (a = true) => { if (a) setAnswered((n) => n + 1); setI((n) => n + 1); };
  const done = () => {
    if (!onboarded) finishOnboarding();
    // Without a city there is nothing new to suggest, so ask for it once.
    if (!places.length) return router.replace('/start');
    router.replace('/');
  };
  if (!card)
    return (
      <Screen footer={<Btn kind="primary" label={places.length ? 'See my picks' : 'Choose my city'} onPress={done} />}>
        <T s="title" w="semi">{answered ? `${answered} answers, and now it knows something` : 'No questions this time'}</T>
        <T c="soft">{answered ? 'What you said counts for more than how often you ordered' : 'Questions come from your order history. Rate meals as you go and it will learn from those'}</T>
      </Screen>
    );
  const top = card.dish ?? card.events.flatMap((e) => e.items)[0]?.name;
  const flavour = (top && flavourOfDish(top)) || cravingFlavour(learned.places.get(placeKey(card.restaurant))?.cravings[0] ?? null);
  const group = card.kind === 'group';
  return (
    <Screen footer={<Btn kind="quiet" label="Skip the rest" onPress={done} />}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <T s="small" c="soft" style={{ flex: 1, paddingRight: 12 }}>Orders show what you bought, not what you liked</T>
        <T s="small" c="mute" style={{ fontVariant: ['tabular-nums'] }}>{i + 1} of {cards.length}</T>
      </View>
      <Card style={{ padding: 24, gap: 20 }}>
        <View style={{ alignItems: 'center' }}><Thali flavour={flavour} size={168} /></View>
        <View style={{ gap: 8 }}>
          <T s="title" w="semi">{card.question}</T>
          <T c="soft">{card.detail}</T>
        </View>
      </Card>
      {group ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Btn style={{ flex: 1 }} label="For others" onPress={() => { card.events.forEach((e) => updateEvent(e.id, { forMe: false })); next(); }} />
          <Btn style={{ flex: 1 }} label="Mine too" onPress={() => { card.events.forEach((e) => updateEvent(e.id, { forMe: true })); next(); }} />
        </View>
      ) : (
        <View style={{ gap: 8 }}>
          <VerdictFlow key={card.id} restaurant={card.restaurant} dish={card.dish} mode={card.mode} onDone={() => next()} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Btn kind="quiet" style={{ flex: 1 }} label="Wasn’t for me" onPress={() => { card.events.forEach((e) => updateEvent(e.id, { forMe: false })); next(); }} />
            <Btn kind="quiet" style={{ flex: 1 }} label="Not sure" onPress={() => next(false)} />
          </View>
        </View>
      )}
    </Screen>
  );
}
