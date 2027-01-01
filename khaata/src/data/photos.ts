import type { ImageSource } from 'expo-image';
import { cravingOfDish } from '../engine/flavours';
import { placeCravings } from '../engine/picks';
import type { Pick, Place } from '../engine/types';
import { norm } from '../engine/util';

/**
 * Photos of a kind of food, never of a particular restaurant, and every card says so.
 * All from Unsplash (unsplash.com/license). Ids are in assets/food/SOURCES.md.
 * `meat` keeps meat off a pure veg place's card.
 */
type Photo = { id: string; src: number; of: string; words?: string[]; meat?: boolean };
const P = (id: string, src: ImageSource | number, of: string, o: Omit<Photo, 'id' | 'src' | 'of'> = {}): Photo => ({ id, src: src as number, of, ...o });
const PHOTOS: Record<string, Photo[]> = {
  biryani: [P('biryani', require('../../assets/food/biryani.webp'), 'biryani'), P('biryani2', require('../../assets/food/biryani2.webp'), 'chicken biryani', { meat: true, words: ['chicken', 'mutton'] })],
  seafood: [P('seafood', require('../../assets/food/seafood.webp'), 'prawns', { meat: true, words: ['prawn', 'prawns'] }), P('seafood2', require('../../assets/food/seafood2.webp'), 'grilled fish', { meat: true, words: ['fish'] })],
  dosa: [P('dosa', require('../../assets/food/dosa.webp'), 'dosa', { words: ['dosa'] }), P('dosa3', require('../../assets/food/dosa3.webp'), 'idli', { words: ['idli'] })],
  kebab: [P('kebab2', require('../../assets/food/kebab2.webp'), 'kebabs', { meat: true }), P('kebab', require('../../assets/food/kebab.webp'), 'kebabs on coal', { meat: true, words: ['seekh', 'tikka'] })],
  chaat: [P('chaat2', require('../../assets/food/chaat2.webp'), 'pav bhaji', { words: ['pav'] }), P('chaat', require('../../assets/food/chaat.webp'), 'samosa', { words: ['samosa', 'chaat'] })],
  momo: [P('momo2', require('../../assets/food/momo2.webp'), 'momos'), P('momo', require('../../assets/food/momo.webp'), 'momos')],
  chinese: [P('chinese', require('../../assets/food/chinese.webp'), 'noodles', { words: ['mapo', 'dan'] }), P('chinese2', require('../../assets/food/chinese2.webp'), 'noodles', { words: ['hakka', 'noodle', 'noodles', 'manchurian'] })],
  thai: [P('thai', require('../../assets/food/thai.webp'), 'pad thai', { meat: true, words: ['pad'] }), P('thai2', require('../../assets/food/thai2.webp'), 'Thai curry', { meat: true, words: ['curry'] })],
  japanese: [P('japanese', require('../../assets/food/japanese.webp'), 'ramen', { meat: true, words: ['ramen'] }), P('japanese2', require('../../assets/food/japanese2.webp'), 'sushi', { meat: true, words: ['sushi'] })],
  korean: [P('korean2', require('../../assets/food/korean2.webp'), 'bibimbap', { meat: true }), P('korean', require('../../assets/food/korean.webp'), 'bibimbap', { meat: true })],
  pizza: [P('pizza2', require('../../assets/food/pizza2.webp'), 'pizza'), P('pizza', require('../../assets/food/pizza.webp'), 'pizza', { meat: true })],
  pasta: [P('pasta2', require('../../assets/food/pasta2.webp'), 'pasta')],
  burger: [P('burger', require('../../assets/food/burger.webp'), 'a burger', { meat: true })],
  fried_chicken: [P('fried', require('../../assets/food/fried.webp'), 'fried chicken', { meat: true }), P('fried2', require('../../assets/food/fried2.webp'), 'fried chicken', { meat: true })],
  mexican: [P('mexican2', require('../../assets/food/mexican2.webp'), 'tacos', { meat: true }), P('mexican', require('../../assets/food/mexican.webp'), 'tacos')],
  roll: [P('roll', require('../../assets/food/roll.webp'), 'a wrap', { meat: true })],
  kerala: [P('andhra2', require('../../assets/food/andhra2.webp'), 'a South Indian style curry', { meat: true })],
  andhra: [P('thali2', require('../../assets/food/thali2.webp'), 'a thali'), P('andhra2', require('../../assets/food/andhra2.webp'), 'a curry', { meat: true, words: ['chicken'] })],
  north: [P('north2', require('../../assets/food/north2.webp'), 'North Indian curries'), P('north', require('../../assets/food/north.webp'), 'butter chicken', { meat: true, words: ['butter'] }), P('north3', require('../../assets/food/north3.webp'), 'curry and naan', { meat: true, words: ['naan', 'rogan'] })],
  thali: [P('thali2', require('../../assets/food/thali2.webp'), 'a thali'), P('thali', require('../../assets/food/thali.webp'), 'a thali')],
  dessert: [P('dessert', require('../../assets/food/dessert.webp'), 'dessert'), P('dessert2', require('../../assets/food/dessert2.webp'), 'doughnuts')],
  cafe: [P('cafe', require('../../assets/food/cafe.webp'), 'coffee')],
  salad: [P('salad', require('../../assets/food/salad.webp'), 'a salad bowl'), P('salad2', require('../../assets/food/salad2.webp'), 'a salad bowl', { meat: true })],
};
const TABLE = P('table', require('../../assets/food/table.webp'), 'a restaurant table');
const byId = new Map([...Object.values(PHOTOS).flat(), TABLE].map((p) => [p.id, p]));
export const photoById = (id: string) => byId.get(id) ?? TABLE;

/** The same place always gets the same photo. A named dish beats the general kind of food. */
export function photoFor({ name, dish, craving, veg }: { name: string; dish?: string | null; craving?: string | null; veg?: boolean }): Photo {
  const c = (dish && cravingOfDish(dish)) || craving;
  const pool = (c ? (PHOTOS[c] ?? []) : []).filter((p) => !veg || !p.meat);
  if (!pool.length) return TABLE;
  const said = dish ? norm(dish).split(' ') : [];
  const match = pool.find((p) => p.words?.some((w) => said.includes(w)));
  if (match) return match;
  let h = 0;
  for (const ch of norm(name)) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  return pool[h % pool.length];
}
export const photoForPlace = (p: Place) => photoFor({ name: p.name, dish: p.dishes[0], craving: placeCravings(p)[0], veg: p.pureVeg === true });
export const photoForPick = (p: Pick) => photoFor({ name: p.restaurant, dish: p.dish ?? p.place?.dishes[0], craving: p.craving, veg: p.place?.pureVeg === true });
export const photoNote = (p: Photo) => (p.id === 'table' ? 'Stock photo, not this place' : `Photo of ${p.of}, not from this place`);
