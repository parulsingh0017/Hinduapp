import { useLocalSearchParams } from 'expo-router';
import { planOf, type Plan } from '../engine/plans';
import { PickDeck } from '../ui/PickDeck';

export default function Swipe() {
  const { plan, area, kinds } = useLocalSearchParams<{ plan?: string; area?: string; kinds?: string }>();
  // An area opens on what it is known for.
  const local: Plan | null = area ? { id: `area:${area}`, title: area, sub: '', photo: 'table', ctx: { area, only: kinds ? kinds.split(',') : null } } : null;
  return <PickDeck key={local?.id ?? plan ?? 'any'} mode="dine_in" plan={local ?? planOf(plan)} />;
}
