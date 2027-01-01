import type { Learned } from './learn';
import type { FoodState, MealEvent, Mode, Now } from './types';
import { dayName, daysBetween, median, norm, rupees, UNDATED } from './util';

export type QuizCard = { id: string; restaurant: string; dish: string | null; mode: Mode; question: string; detail: string; events: MealEvent[]; kind: 'group' | 'frequent' | 'stopped' | 'pricey' };

/**
 * Orders show what someone settled for. These are the questions whose answers
 * teach the most: what they order a lot, quietly stopped, or paid extra for.
 */
export function quizCards(l: Learned, state: FoodState, now: Now, max = 10): QuizCard[] {
  const cards: { card: QuizCard; value: number }[] = [];
  const answered = new Set(state.verdicts.map((v) => `${norm(v.restaurant)}|${v.mode}|${v.dish ? norm(v.dish) : ''}`));
  const spend = median(l.meals.flatMap((e) => (e.total != null && e.type === 'delivery' ? [e.total] : []))) ?? Infinity;

  for (const e of state.events.filter((x) => x.maybeGroup && x.forMe === null && x.type !== 'booking_only' && x.status !== 'cancelled' && x.status !== 'refunded'))
    cards.push({ value: 3.5 - daysBetween(e.date, now.date) / 120, card: {
      id: `group:${e.id}`, kind: 'group', restaurant: e.restaurant, dish: null, mode: e.type === 'dine_in' ? 'dine_in' : 'delivery', events: [e],
      question: `A big order from ${e.restaurant}. Was it yours?`, detail: `${e.items.map((i) => (i.quantity > 1 ? `${i.quantity} × ${i.name}` : i.name)).join(', ') || 'No dishes listed'}${e.total != null ? `. ${rupees(e.total)}` : ''}`,
    } });

  for (const p of l.places.values()) {
    for (const mode of ['delivery', 'dine_in'] as const) {
      const events = mode === 'delivery' ? p.deliveries : p.visits.filter((e) => e.forMe !== false && e.date !== UNDATED);
      if (!events.length) continue;
      const dishes = [...l.dishes.values()].filter((d) => d.placeKey === p.key && d.orders.length).sort((a, b) => b.orders.length - a.orders.length);
      // Ask about the dish when that is really what they go back for.
      const top = mode === 'delivery' && dishes[0] && dishes[0].orders.length >= 3 && dishes[0].orders.length >= events.length * 0.6 ? dishes[0] : null;
      const key = `${p.key}|${mode}|`;
      if (answered.has(key) || (top && answered.has(key + norm(top.dish)))) continue;
      const days = daysBetween(events[0].date, now.date);
      const since = l.meals.filter((e) => e.date > events[0].date).length;
      const base = { restaurant: p.restaurant, dish: top?.dish ?? null, mode, events };
      const name = top ? `${top.dish} from ${p.restaurant}` : p.restaurant;
      const verb = mode === 'delivery' ? 'Ordered' : 'Visited';
      if (events.length >= 3 && days >= 75 && since >= 6)
        cards.push({ value: 2.5 + Math.log(events.length), card: { ...base, id: `stopped:${key}`, kind: 'stopped', question: `You stopped ordering ${top ? name : `from ${name}`}. What happened?`, detail: `${verb} ${events.length} times, then nothing for ${Math.round(days / 30)} months` } });
      else if (events.length >= 2)
        cards.push({ value: 1.5 + 1.2 * Math.log(events.length), card: { ...base, id: `frequent:${key}`, kind: 'frequent', question: `${name}. Do you actually like it?`, detail: `${verb} ${events.length} times, last on ${dayName(events[0].date)} ${events[0].date.slice(8)}/${events[0].date.slice(5, 7)}` } });
      else if (mode === 'dine_in' || (events[0].total ?? 0) > spend * 1.6)
        cards.push({ value: mode === 'dine_in' ? 2 : 1.5, card: { ...base, id: `pricey:${key}`, kind: 'pricey', question: mode === 'dine_in' ? `You went to ${p.restaurant}. How was it?` : `${p.restaurant} cost more than usual. Worth it?`, detail: [dishes.slice(0, 3).map((d) => d.dish).join(', '), events[0].total != null ? rupees(events[0].total) : null].filter(Boolean).join('. ') || `${verb} once` } });
    }
  }
  const sorted = cards.sort((a, b) => b.value - a.value || (a.card.id < b.card.id ? -1 : 1));
  // Group orders matter, but never more than three of the ten questions.
  let groups = 0;
  return sorted.filter((c) => c.card.kind !== 'group' || ++groups <= 3).slice(0, max).map((c) => c.card);
}
