import type { MealEvent, Mood, Occasion, Place } from '../engine/types';
import { addDays, weekday } from '../engine/util';

/**
 * SAMPLE DATA. Every restaurant here is made up, including its prices and
 * location. It exists so the app can be tried without personal history.
 */
export const SAMPLE_HOME = { label: 'Sample city', lat: 12.9716, lng: 77.5946 };
type Row = [string, string, number, number, string[], string[], number, (Mood | Occasion)[], boolean, boolean];
const rows: Row[] = [
  ['Tin Roof Biryani', 'Old Market', 1.2, 0.6, ['biryani'], ['Mutton dum biryani', 'Chicken biryani', 'Egg biryani'], 600, ['friends', 'lively', 'quick'], false, false],
  ['Nizam Lane', 'Station Road', -1.5, 2.1, ['hyderabadi'], ['Hyderabadi chicken biryani', 'Paneer biryani'], 900, ['family', 'friends', 'office'], false, false],
  ['Banana Leaf Mess', 'University', 2.4, -1.2, ['andhra'], ['Andhra meals', 'Guntur chilli chicken'], 450, ['solo', 'quick', 'friends'], false, false],
  ['Ghee & Gunpowder', 'Lakeside', 0.8, -0.9, ['south_indian'], ['Ghee roast dosa', 'Podi idli', 'Set dosa'], 300, ['solo', 'quick', 'family'], true, true],
  ['Morning Batter', 'Hill View', 3.1, 1.4, ['south_indian'], ['Benne dosa', 'Rava idli', 'Filter coffee'], 250, ['solo', 'quick', 'family'], true, false],
  ['Coal & Skewer', 'Lakeside', 1.0, -1.6, ['kebab'], ['Galouti kebab', 'Tandoori chicken', 'Paneer tikka'], 1400, ['friends', 'lively', 'celebration'], false, false],
  ['Sigdi Nights', 'Old Market', 1.6, 1.0, ['barbecue'], ['Seekh kebab', 'Malai tikka'], 1100, ['friends', 'lively', 'office'], false, false],
  ['Red Lantern Sichuan', 'Station Road', -1.1, 1.7, ['sichuan'], ['Mapo tofu', 'Dan dan noodles', 'Chilli chicken'], 1300, ['friends', 'date', 'lively'], false, false],
  ['Wok Junction', 'University', 2.0, -0.7, ['chinese'], ['Hakka noodles', 'Veg manchurian'], 500, ['solo', 'quick', 'friends'], false, false],
  ['Seoul Kitchenette', 'Hill View', 2.8, 0.9, ['korean'], ['Bibimbap', 'Kimchi stew', 'Korean fried chicken'], 1200, ['date', 'friends', 'quiet'], false, false],
  ['Lime & Lemongrass', 'Lakeside', 0.4, -1.3, ['thai'], ['Green curry', 'Pad thai', 'Som tam salad'], 1500, ['date', 'quiet', 'celebration'], false, false],
  ['Small Plate Ramen', 'Station Road', -0.8, 1.2, ['japanese'], ['Miso ramen', 'Chicken katsu'], 1400, ['date', 'solo', 'quiet'], false, false],
  ['Forno Verde', 'Hill View', 3.4, 0.5, ['pizza', 'italian'], ['Margherita pizza', 'Truffle pasta'], 1600, ['date', 'family', 'quiet', 'special'], true, false],
  ['Two Hands Pasta', 'Lakeside', 0.6, -0.5, ['italian'], ['Cacio e pepe pasta', 'Lasagna'], 1500, ['date', 'quiet', 'special'], false, false],
  ['Smash Counter', 'University', 2.2, -0.9, ['burger'], ['Double smash burger', 'Peri fries'], 700, ['solo', 'quick', 'friends'], false, false],
  ['Chaat Nukkad', 'Old Market', 1.4, 0.8, ['street_food'], ['Dahi puri chaat', 'Pani puri', 'Pav bhaji'], 250, ['friends', 'quick', 'lively', 'family'], true, false],
  ['Saffron Court', 'Hill View', 3.6, 1.1, ['north_indian'], ['Dal makhani', 'Butter chicken', 'Kashmiri korma'], 2400, ['celebration', 'family', 'special', 'office'], false, false],
  ['Amma Tiffin Room', 'University', 2.6, -1.4, ['gujarati'], ['Gujarati thali'], 500, ['family', 'office', 'quiet'], true, true],
  ['Backwater', 'Lakeside', 0.2, -1.8, ['kerala', 'seafood'], ['Prawn moilee', 'Appam with stew', 'Kerala parotta'], 1200, ['family', 'date', 'quiet'], false, false],
  ['Tide Table', 'Station Road', -1.8, 2.4, ['mangalorean'], ['Ghee roast prawns', 'Fish thali'], 1300, ['family', 'friends', 'office'], false, false],
  ['Taco Gali', 'Old Market', 1.1, 1.3, ['mexican'], ['Chipotle chicken taco', 'Bean burrito'], 800, ['friends', 'lively', 'quick'], false, false],
  ['Third Cup', 'Lakeside', 0.9, -0.2, ['cafe'], ['Sourdough sandwich', 'Pour over coffee'], 700, ['solo', 'quiet', 'date'], false, false],
  ['Kulfi & Co', 'Old Market', 1.5, 0.4, ['dessert'], ['Malai kulfi', 'Jalebi'], 300, ['family', 'date', 'quick'], true, false],
  ['Himalayan Steam', 'University', 1.9, -1.1, ['tibetan'], ['Chicken momos', 'Thukpa noodles'], 400, ['solo', 'friends', 'quick'], false, false],
];
export const SAMPLE_PLACES: Place[] = rows.map(([name, area, dy, dx, cuisines, dishes, priceForTwo, moods, pureVeg, jain], i) => ({
  id: `sample:${i}`, name, area, lat: SAMPLE_HOME.lat + dy / 111, lng: SAMPLE_HOME.lng + dx / 108, cuisines, dishes, priceForTwo, moods, pureVeg, vegOptions: true, jain, source: 'sample',
  hours: moods.includes('quick') ? '08:00-23:30' : i % 3 ? '12:00-15:30,18:30-23:30' : 'Mo-Su 12:00-00:30',
}));

/** A repeatable made-up year of eating, with real-life mess: habits, a dropped favourite, a party order, a cancellation. */
export function sampleHistory(today: string): MealEvent[] {
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const out: MealEvent[] = [];
  const add = (daysAgo: number, type: MealEvent['type'], restaurant: string, dishes: [string, number][], time: string, extra: Partial<MealEvent> = {}) => {
    const items = dishes.map(([name, price]) => ({ name, quantity: 1, price }));
    out.push({
      id: `sample_${out.length + 1}`, type, platform: rand() < 0.5 ? 'swiggy' : 'zomato', restaurant, area: null, city: 'Sample city', date: addDays(today, -daysAgo), time,
      items, total: items.reduce((s, i) => s + i.price!, 0) + 40, status: 'completed', maybeGroup: false, forMe: null, companions: null, note: null, ...extra,
    });
  };
  for (let d = 330; d >= 1; d--) {
    const wd = weekday(addDays(today, -d));
    const r = rand();
    if (wd === 5 && r < 0.6) add(d, 'delivery', 'Midnight Dum', [['Chicken biryani', 340]], '22:40');
    else if (wd === 1 && r < 0.5) add(d, 'delivery', 'Idli Express', [['Masala dosa', 130], ['Filter coffee', 50]], '20:10');
    else if (wd === 3 && r < 0.3) add(d, 'delivery', 'Roll Call', [['Paneer tikka roll', 190]], '20:45');
    else if (wd === 2 && d > 130 && r < 0.45) add(d, 'delivery', 'Dragon Box', [['Schezwan noodles', 260]], '21:00');
    else if (wd === 0 && r < 0.2) add(d, 'delivery', 'Punjab Junction', [['Butter chicken', 380], ['Garlic naan', 70]], '13:30');
    else if (wd === 4 && r < 0.14) add(d, 'delivery', 'Slice Theory', [['Farmhouse pizza', 450]], '21:10');
  }
  add(40, 'delivery', 'Slice Theory', [['Farmhouse pizza', 1800], ['Cheese garlic bread', 600]], '20:00', { maybeGroup: true, items: [{ name: 'Farmhouse pizza', quantity: 4, price: 1800 }, { name: 'Cheese garlic bread', quantity: 4, price: 600 }] });
  add(21, 'delivery', 'Punjab Junction', [['Dal makhani', 320]], '20:30', { status: 'cancelled' });
  add(150, 'dine_in', 'Coal & Skewer', [['Galouti kebab', 620]], '20:30', { platform: 'district' });
  add(95, 'dine_in', 'Two Hands Pasta', [['Cacio e pepe pasta', 690]], '20:00', { platform: 'eazydiner' });
  add(52, 'dine_in', 'Banana Leaf Mess', [['Andhra meals', 220]], '13:15', { platform: 'other' });
  add(17, 'dine_in', 'Third Cup', [['Sourdough sandwich', 340]], '11:00', { platform: 'other' });
  add(9, 'booking_only', 'Saffron Court', [], '20:30', { platform: 'district', total: null, status: 'unknown' });
  return out;
}
