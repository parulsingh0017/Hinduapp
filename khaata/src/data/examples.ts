import type { Rec } from '../engine/types';

/**
 * MADE-UP PEOPLE, so the recommending side can be tried before any friend has joined.
 * Each card says so. Shown only in the sample and the web preview, never in a real build,
 * and they go away once a real person's tip is saved.
 */
type Row = [by: string, restaurant: string, area: string, dish: string | null, why: string, goodFor: Rec['goodFor'], days: number];
const make = (rows: Row[]) => (on: (daysAgo: number) => string): Rec[] =>
  rows.map(([by, restaurant, area, dish, why, goodFor, days], i) => ({ id: `example:${i}`, by, restaurant, area, dish, why, goodFor, date: on(days), example: true }));

export const cityExamples = make([
  ['Ananya', 'CTR (Shri Sagar)', 'Malleshwaram', 'Benne masala dosa', 'Worth crossing the city for. Share a table and do not overthink it', 'solo', 2],
  ['Imran', 'Empire Restaurant', 'Brigade Road', 'Empire special kebab', 'Where the night ends after a late film', 'friends', 4],
  ['Nikhil', 'Toit', 'Indiranagar', 'Craft beer', 'Easy choice when six people cannot agree', 'friends', 6],
  ['Ananya', "Koshy's", 'MG Road', 'All-day breakfast', 'Slow morning, old Bangalore, nobody rushes you', 'family', 9],
  ['Nikhil', 'Burma Burma', 'Indiranagar', 'Khow suey', 'For when one person is veg and you still want it to feel special', 'date', 12],
  ['Imran', 'Meghana Foods', 'Koramangala', 'Chicken boneless biryani', 'Order one fewer than you think you need', 'office', 15],
  ['Ananya', 'Corner House', 'Indiranagar', 'Death by Chocolate', 'Two spoons, one bowl', 'date', 18],
]);
export const sampleExamples = make([
  ['Riya', 'Lime & Lemongrass', 'Lakeside', 'Green curry', 'Quiet enough to actually talk', 'date', 2],
  ['Aman', 'Coal & Skewer', 'Lakeside', 'Galouti kebab', 'Go hungry and go with people who share', 'friends', 5],
  ['Kabir', 'Small Plate Ramen', 'Station Road', 'Miso ramen', 'Best on a rainy evening at the counter', 'solo', 8],
  ['Riya', 'Forno Verde', 'Hill View', 'Margherita pizza', 'The one place my parents and I both like', 'family', 11],
]);
