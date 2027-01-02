import type { OutContext } from './picks';

/** Ready-made reasons to eat out. Each is only a set of filters, so all of them use the same engine. */
export type Plan = { id: string; title: string; sub: string; photo: string; ctx: Omit<OutContext, 'rejected' | 'near'>; empty?: string; /** Needs the full city list: the sample has no bars. */ city?: boolean };
export const PLANS: Plan[] = [
  { id: 'date', title: 'Date night', sub: 'Somewhere you can talk', photo: 'pasta2', ctx: { occasion: 'date' } },
  { id: 'family', title: 'With parents', sub: 'Easy for every age', photo: 'thali2', ctx: { occasion: 'family' } },
  { id: 'solo', title: 'Just me, quickly', sub: 'In and out', photo: 'japanese', ctx: { occasion: 'solo', mood: 'quick' } },
  { id: 'payday', title: 'Before payday', sub: 'Under ₹500 for two', photo: 'chaat2', ctx: { maxPriceForTwo: 500 } },
  { id: 'office', title: 'Team lunch', sub: 'Safe for a mixed crowd', photo: 'north2', ctx: { occasion: 'office' } },
  { id: 'celebrate', title: 'Celebrating', sub: 'Worth dressing up for', photo: 'table', ctx: { occasion: 'celebration' } },
  { id: 'visitor', title: 'Someone is visiting', sub: 'Only places you loved', photo: 'biryani', ctx: { favourites: true }, empty: 'This uses places you ate at and loved. Rate a few and they will be here when someone visits' },
  { id: 'sweet', title: 'Something sweet', sub: 'Dessert, not dinner', photo: 'dessert', ctx: { only: ['dessert'] } },
  { id: 'drinks', title: 'Drinks', sub: 'Breweries and bars', photo: 'pub2', ctx: { only: ['pub'] }, city: true },
  { id: 'coffee', title: 'Coffee and a chat', sub: 'Cafés and bakeries', photo: 'cafe2', ctx: { only: ['cafe', 'bakery'] }, city: true },
  { id: 'saved', title: 'Finally go', sub: 'Places you liked', photo: 'korean2', ctx: { savedOnly: true }, empty: 'Like a card and it will wait here' },
];
export const planOf = (id: string | undefined) => PLANS.find((p) => p.id === id) ?? null;
