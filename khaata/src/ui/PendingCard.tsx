import type { MealEvent, Mode } from '../engine/types';
import { newId, useFood } from '../store/food';
import { Btn, Card, T } from './kit';
import { VerdictFlow } from './VerdictFlow';

const mealEvent = (restaurant: string, dish: string | null, mode: Mode, date: string, city: string | null, companions: string | null): MealEvent => ({
  id: newId('e'), type: mode, platform: 'manual', restaurant, area: null, city, date, time: null, items: dish ? [{ name: dish, quantity: 1, price: null }] : [], total: null,
  status: 'completed', maybeGroup: false, forMe: true, companions, note: null,
});
/** Turns "where did I go?" into one tap, the next time the app is opened. */
export function PendingCard() {
  const { pending, pendingDue, setPending, state } = useFood();
  if (!pending || !pendingDue) return null;
  const { restaurant, dish, mode, date } = pending;
  return (
    <Card>
      <T w="medium">{mode === 'dine_in' ? `Did you go to ${restaurant}?` : `Did you order ${dish ? `${dish} from ` : 'from '}${restaurant}?`}</T>
      <VerdictFlow restaurant={restaurant} dish={dish} mode={mode} event={mealEvent(restaurant, dish, mode, date, state.prefs.home?.city ?? state.prefs.home?.label ?? null, pending.companions ?? null)} onDone={() => setPending(null)} />
      <Btn kind="quiet" small label={mode === 'dine_in' ? "Didn't go" : "Didn't order"} onPress={() => setPending(null)} />
    </Card>
  );
}
