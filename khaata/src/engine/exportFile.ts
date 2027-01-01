import type { FoodState } from './types';
import { UNDATED } from './util';

/** Same format as the import, so a file can leave the app and come back. */
export const toExport = (s: FoodState, today: string) => {
  const events = s.events.filter((e) => e.date !== UNDATED);
  const dates = events.map((e) => e.date).sort();
  return {
    generated_on: today,
    coverage: { from: dates[0] ?? null, to: dates.at(-1) ?? null, gaps: [] },
    events: events.map((e) => ({
      id: e.id, type: e.type, platform: e.platform, restaurant: e.restaurant, area: e.area, city: e.city, date: e.date, time: e.time, time_source: null,
      items: e.items.map((i) => ({ name: i.name, quantity: i.quantity, price_inr: i.price })), total_inr: e.total, status: e.status, maybe_group_order: e.maybeGroup,
      for_me: e.forMe, companions: e.companions, note: e.note,
    })),
    verdicts: s.verdicts.map((v) => ({ restaurant: v.restaurant, dish: v.dish, mode: v.mode, verdict: v.value, for_me: v.forMe, reason: v.reason, date: v.date })),
    want_to_go: s.saved.map((x) => ({ name: x.place.name, area: x.place.area, saved_on: x.date })),
  };
};
