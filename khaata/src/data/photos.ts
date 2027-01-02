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
  biryani: [P('biryani', require('../../assets/food/biryani.webp'), 'biryani'), P('biryani2', require('../../assets/food/biryani2.webp'), 'chicken biryani', { meat: true, words: ['chicken', 'mutton'] }), P('biryani3', require('../../assets/food/biryani3.webp'), 'biryani', { meat: true }), P('biryani4', require('../../assets/food/biryani4.webp'), 'biryani', { meat: true })],
  seafood: [P('seafood', require('../../assets/food/seafood.webp'), 'prawns', { meat: true, words: ['prawn', 'prawns'] }), P('seafood2', require('../../assets/food/seafood2.webp'), 'grilled fish', { meat: true, words: ['fish'] }), P('seafood3', require('../../assets/food/seafood3.webp'), 'prawns', { meat: true })],
  dosa: [P('dosa', require('../../assets/food/dosa.webp'), 'dosa', { words: ['dosa'] }), P('dosa3', require('../../assets/food/dosa3.webp'), 'idli', { words: ['idli'] }), P('dosa4', require('../../assets/food/dosa4.webp'), 'dosa'), P('dosa5', require('../../assets/food/dosa5.webp'), 'dosa')],
  kebab: [P('kebab2', require('../../assets/food/kebab2.webp'), 'kebabs', { meat: true }), P('kebab', require('../../assets/food/kebab.webp'), 'kebabs on coal', { meat: true, words: ['seekh', 'tikka'] }), P('kebab3', require('../../assets/food/kebab3.webp'), 'grilled ribs', { meat: true }), P('kebab4', require('../../assets/food/kebab4.webp'), 'grilled chicken', { meat: true })],
  chaat: [P('chaat2', require('../../assets/food/chaat2.webp'), 'pav bhaji', { words: ['pav'] }), P('chaat', require('../../assets/food/chaat.webp'), 'samosa', { words: ['samosa', 'chaat'] }), P('chaat3', require('../../assets/food/chaat3.webp'), 'chaat')],
  momo: [P('momo2', require('../../assets/food/momo2.webp'), 'momos'), P('momo', require('../../assets/food/momo.webp'), 'momos'), P('momo3', require('../../assets/food/momo3.webp'), 'dumplings', { meat: true }), P('momo4', require('../../assets/food/momo4.webp'), 'momos')],
  chinese: [P('chinese', require('../../assets/food/chinese.webp'), 'noodles', { words: ['mapo', 'dan'] }), P('chinese2', require('../../assets/food/chinese2.webp'), 'noodles', { words: ['hakka', 'noodle', 'noodles', 'manchurian'] }), P('chinese3', require('../../assets/food/chinese3.webp'), 'fried rice', { meat: true })],
  thai: [P('thai', require('../../assets/food/thai.webp'), 'pad thai', { meat: true, words: ['pad'] }), P('thai2', require('../../assets/food/thai2.webp'), 'Thai curry', { meat: true, words: ['curry'] })],
  japanese: [P('japanese', require('../../assets/food/japanese.webp'), 'ramen', { meat: true, words: ['ramen'] }), P('japanese2', require('../../assets/food/japanese2.webp'), 'sushi', { meat: true, words: ['sushi'] })],
  korean: [P('korean2', require('../../assets/food/korean2.webp'), 'bibimbap', { meat: true }), P('korean', require('../../assets/food/korean.webp'), 'bibimbap', { meat: true })],
  pizza: [P('pizza2', require('../../assets/food/pizza2.webp'), 'pizza'), P('pizza', require('../../assets/food/pizza.webp'), 'pizza', { meat: true }), P('pizza3', require('../../assets/food/pizza3.webp'), 'pizza'), P('pizza4', require('../../assets/food/pizza4.webp'), 'pizza')],
  pasta: [P('pasta2', require('../../assets/food/pasta2.webp'), 'pasta')],
  burger: [P('burger', require('../../assets/food/burger.webp'), 'a burger', { meat: true }), P('burger2', require('../../assets/food/burger2.webp'), 'burgers', { meat: true }), P('burger3', require('../../assets/food/burger3.webp'), 'a burger', { meat: true })],
  fried_chicken: [P('fried', require('../../assets/food/fried.webp'), 'fried chicken', { meat: true }), P('fried2', require('../../assets/food/fried2.webp'), 'fried chicken', { meat: true }), P('fried3', require('../../assets/food/fried3.webp'), 'fried chicken', { meat: true })],
  mexican: [P('mexican2', require('../../assets/food/mexican2.webp'), 'tacos', { meat: true }), P('mexican', require('../../assets/food/mexican.webp'), 'tacos')],
  roll: [P('roll', require('../../assets/food/roll.webp'), 'a wrap', { meat: true })],
  kerala: [P('andhra2', require('../../assets/food/andhra2.webp'), 'a South Indian style curry', { meat: true })],
  andhra: [P('thali2', require('../../assets/food/thali2.webp'), 'a thali'), P('andhra2', require('../../assets/food/andhra2.webp'), 'a curry', { meat: true, words: ['chicken'] })],
  north: [P('north2', require('../../assets/food/north2.webp'), 'North Indian curries'), P('north', require('../../assets/food/north.webp'), 'butter chicken', { meat: true, words: ['butter'] }), P('north3', require('../../assets/food/north3.webp'), 'curry and naan', { meat: true, words: ['naan', 'rogan'] }), P('north4', require('../../assets/food/north4.webp'), 'a North Indian curry'), P('north5', require('../../assets/food/north5.webp'), 'chicken curry', { meat: true })],
  thali: [P('thali2', require('../../assets/food/thali2.webp'), 'a thali'), P('thali', require('../../assets/food/thali.webp'), 'a thali'), P('thali3', require('../../assets/food/thali3.webp'), 'a thali', { meat: true })],
  dessert: [P('dessert', require('../../assets/food/dessert.webp'), 'dessert'), P('dessert2', require('../../assets/food/dessert2.webp'), 'doughnuts'), P('dessert3', require('../../assets/food/dessert3.webp'), 'dessert'), P('dessert4', require('../../assets/food/dessert4.webp'), 'a sundae'), P('dessert5', require('../../assets/food/dessert5.webp'), 'ice cream'), P('dessert6', require('../../assets/food/dessert6.webp'), 'cake')],
  cafe: [P('cafe', require('../../assets/food/cafe.webp'), 'coffee'), P('cafe2', require('../../assets/food/cafe2.webp'), 'a café counter'), P('cafe3', require('../../assets/food/cafe3.webp'), 'iced coffee'), P('cafe4', require('../../assets/food/cafe4.webp'), 'a café'), P('cafe5', require('../../assets/food/cafe5.webp'), 'tea and biscuits')],
  salad: [P('salad', require('../../assets/food/salad.webp'), 'a salad bowl'), P('salad2', require('../../assets/food/salad2.webp'), 'a salad bowl', { meat: true })],
  pub: [P('pub', require('../../assets/food/pub.webp'), 'a bar'), P('pub2', require('../../assets/food/pub2.webp'), 'beer'), P('pub3', require('../../assets/food/pub3.webp'), 'a cocktail'), P('pub4', require('../../assets/food/pub4.webp'), 'beer on tap')],
  bakery: [P('bakery', require('../../assets/food/bakery.webp'), 'a croissant'), P('bakery2', require('../../assets/food/bakery2.webp'), 'pastries'), P('bakery3', require('../../assets/food/bakery3.webp'), 'a bakery')],
  indian: [P('north2', require('../../assets/food/north2.webp'), 'Indian curries'), P('thali2', require('../../assets/food/thali2.webp'), 'a thali'), P('north4', require('../../assets/food/north4.webp'), 'a curry')],
};
const ROOMS = [P('table2', require('../../assets/food/table2.webp'), 'a restaurant'), P('table3', require('../../assets/food/table3.webp'), 'a restaurant'), P('table4', require('../../assets/food/table4.webp'), 'a restaurant'), P('table5', require('../../assets/food/table5.webp'), 'a restaurant')];
const TABLE = P('table', require('../../assets/food/table.webp'), 'a restaurant table');
const byId = new Map([...Object.values(PHOTOS).flat(), ...ROOMS, TABLE].map((p) => [p.id, p]));
export const photoById = (id: string) => byId.get(id) ?? TABLE;

/** The same place always gets the same photo. A named dish beats the general kind of food. */
export function photoFor({ name, dish, craving, veg }: { name: string; dish?: string | null; craving?: string | null; veg?: boolean }): Photo {
  const c = (dish && cravingOfDish(dish)) || craving;
  const pool = (c ? (PHOTOS[c] ?? []) : []).filter((p) => !veg || !p.meat);
  const said = dish ? norm(dish).split(' ') : [];
  const match = pool.find((p) => p.words?.some((w) => said.includes(w)));
  if (match) return match;
  let h = 0;
  for (const ch of norm(name)) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  const from = pool.length ? pool : ROOMS;
  return from[h % from.length];
}
export const photoForPlace = (p: Place) => photoFor({ name: p.name, dish: p.dishes[0], craving: placeCravings(p)[0], veg: p.pureVeg === true });
export const photoForPick = (p: Pick) => photoFor({ name: p.restaurant, dish: p.dish ?? p.place?.dishes[0], craving: p.craving, veg: p.place?.pureVeg === true });
export const photoNote = (p: Photo) => (p.id.startsWith('table') ? 'Stock photo, not this place' : `Photo of ${p.of}, not from this place`);
