import { useLocalSearchParams } from 'expo-router';
import { planOf } from '../engine/plans';
import { PickDeck } from '../ui/PickDeck';

export default function Swipe() {
  const { plan } = useLocalSearchParams<{ plan?: string }>();
  return <PickDeck key={plan ?? 'any'} mode="dine_in" plan={planOf(plan)} />;
}
