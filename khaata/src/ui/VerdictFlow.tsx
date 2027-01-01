import { useState } from 'react';
import { View } from 'react-native';
import type { MealEvent, Mode, NeverReason, VerdictValue } from '../engine/types';
import { newId, useFood } from '../store/food';
import { Chip, Chips, REASONS, T, VerdictRow } from './kit';

/** Verdict, then a reason only when it went badly. Calls onDone once the answer is complete. */
export function VerdictFlow({ restaurant, dish, mode, event, onDone }: { restaurant: string; dish: string | null; mode: Mode; event?: MealEvent; onDone: (v: VerdictValue, verdictId: string) => void }) {
  const { addVerdicts, addEvents, now } = useFood();
  const [asking, setAsking] = useState(false);
  const save = (value: VerdictValue, reason: NeverReason | null) => {
    const id = newId('v');
    if (event) addEvents([event]);
    addVerdicts([{ id, restaurant, dish, mode, value, forMe: true, reason, date: now.date }]);
    onDone(value, id);
  };
  if (asking)
    return (
      <View style={{ gap: 12 }}>
        <T w="medium">What went wrong?</T>
        <Chips>
          {REASONS.filter((r) => !r.only || r.only === mode).map((r) => <Chip key={r.v} label={r.label} onPress={() => save('never_again', r.v)} />)}
          <Chip label="Skip" onPress={() => save('never_again', null)} />
        </Chips>
      </View>
    );
  return <VerdictRow dish={!!dish} onPick={(v) => (v === 'never_again' ? setAsking(true) : save(v, null))} />;
}
