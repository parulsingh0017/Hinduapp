import type { Flavour, FlavourKey } from './types';
import { norm } from './util';

export const FLAVOURS: FlavourKey[] = ['spice', 'tang', 'sweet', 'rich', 'smoky', 'crunch'];
export const FLAVOUR_WORD: Record<FlavourKey, string> = {
  spice: 'spicy', tang: 'tangy', sweet: 'sweet', rich: 'rich', smoky: 'smoky', crunch: 'crunchy',
};
const f = (spice: number, tang: number, sweet: number, rich: number, smoky: number, crunch: number): Flavour => ({
  spice, tang, sweet, rich, smoky, crunch,
});

type Craving = { id: string; label: string; words: string[]; cuisines: string[]; flavour: Flavour };

/**
 * Typical values for a kind of food, guessed from its name. They are starting
 * estimates, shown as such, and the user's verdicts do the real teaching.
 * Order matters: the first match wins, so specific foods come before broad ones.
 */
export const CRAVINGS: Craving[] = [
  { id: 'biryani', label: 'biryani', words: ['biryani', 'biriyani', 'pulao'], cuisines: ['biryani', 'hyderabadi'], flavour: f(0.7, 0.2, 0.05, 0.7, 0.4, 0.1) },
  { id: 'seafood', label: 'seafood', words: ['fish', 'prawn', 'crab', 'squid', 'meen', 'surmai'], cuisines: ['seafood', 'mangalorean', 'goan', 'coastal', 'malvani'], flavour: f(0.65, 0.6, 0.05, 0.45, 0.25, 0.3) },
  { id: 'dosa', label: 'dosa and idli', words: ['dosa', 'dose', 'idli', 'idly', 'vada', 'uttapam', 'pongal', 'ghee roast', 'podi'], cuisines: ['south indian', 'udupi', 'dosa'], flavour: f(0.4, 0.5, 0.05, 0.4, 0.1, 0.8) },
  { id: 'kebab', label: 'kebabs', words: ['kebab', 'kabab', 'tikka', 'tandoori', 'seekh', 'galouti', 'shawarma', 'grill'], cuisines: ['kebab', 'barbecue', 'grill', 'mughlai', 'lebanese', 'middle eastern'], flavour: f(0.55, 0.3, 0.05, 0.6, 0.9, 0.3) },
  { id: 'chaat', label: 'chaat', words: ['chaat', 'pani puri', 'golgappa', 'bhel', 'sev puri', 'samosa', 'pav bhaji', 'vada pav', 'kachori'], cuisines: ['chaat', 'street food', 'snacks'], flavour: f(0.6, 0.85, 0.35, 0.2, 0.05, 0.9) },
  { id: 'momo', label: 'momos', words: ['momo', 'dimsum', 'dim sum', 'dumpling', 'bao'], cuisines: ['tibetan', 'nepali', 'dumpling'], flavour: f(0.5, 0.3, 0.1, 0.3, 0.1, 0.2) },
  { id: 'chinese', label: 'Chinese', words: ['noodle', 'manchurian', 'fried rice', 'schezwan', 'sichuan', 'hakka', 'chilli chicken', 'chilli paneer', 'mapo'], cuisines: ['chinese', 'sichuan', 'indo chinese'], flavour: f(0.7, 0.5, 0.25, 0.4, 0.4, 0.4) },
  { id: 'thai', label: 'Thai', words: ['pad thai', 'thai', 'tom yum', 'green curry', 'som tam'], cuisines: ['thai', 'vietnamese', 'burmese'], flavour: f(0.6, 0.7, 0.4, 0.4, 0.1, 0.35) },
  { id: 'japanese', label: 'Japanese', words: ['sushi', 'ramen', 'katsu', 'donburi', 'teriyaki'], cuisines: ['japanese', 'sushi', 'ramen'], flavour: f(0.15, 0.35, 0.25, 0.5, 0.2, 0.2) },
  { id: 'korean', label: 'Korean', words: ['bibimbap', 'kimchi', 'korean', 'tteokbokki', 'bulgogi'], cuisines: ['korean'], flavour: f(0.7, 0.6, 0.35, 0.45, 0.4, 0.45) },
  { id: 'pizza', label: 'pizza', words: ['pizza', 'calzone'], cuisines: ['pizza'], flavour: f(0.15, 0.4, 0.15, 0.75, 0.45, 0.45) },
  { id: 'pasta', label: 'pasta', words: ['pasta', 'spaghetti', 'penne', 'lasagna', 'lasagne', 'risotto', 'ravioli'], cuisines: ['italian'], flavour: f(0.1, 0.4, 0.1, 0.8, 0.05, 0.05) },
  { id: 'burger', label: 'burgers', words: ['burger', 'fries', 'hot dog'], cuisines: ['burger', 'american', 'fast food'], flavour: f(0.25, 0.3, 0.2, 0.75, 0.5, 0.5) },
  { id: 'fried_chicken', label: 'fried chicken', words: ['fried chicken', 'wings', 'chicken 65', 'kfc'], cuisines: ['chicken', 'fried chicken'], flavour: f(0.5, 0.2, 0.05, 0.7, 0.15, 0.95) },
  { id: 'mexican', label: 'Mexican', words: ['taco', 'burrito', 'nacho', 'quesadilla'], cuisines: ['mexican', 'tex mex'], flavour: f(0.5, 0.6, 0.1, 0.5, 0.35, 0.6) },
  { id: 'roll', label: 'rolls', words: ['roll', 'wrap', 'frankie'], cuisines: ['rolls', 'wrap'], flavour: f(0.5, 0.4, 0.05, 0.5, 0.5, 0.3) },
  { id: 'kerala', label: 'Kerala food', words: ['parotta', 'porotta', 'appam', 'puttu', 'beef fry', 'stew'], cuisines: ['kerala', 'malabar'], flavour: f(0.6, 0.35, 0.1, 0.6, 0.3, 0.3) },
  { id: 'andhra', label: 'Andhra meals', words: ['andhra', 'gongura', 'guntur', 'natukodi'], cuisines: ['andhra', 'telangana', 'chettinad', 'tamil'], flavour: f(0.95, 0.55, 0.05, 0.45, 0.2, 0.25) },
  { id: 'north', label: 'North Indian', words: ['butter chicken', 'paneer', 'dal makhani', 'naan', 'korma', 'rogan', 'kadhai', 'kadai', 'chole', 'bhature', 'paratha', 'rajma', 'curry', 'kulcha', 'masala'], cuisines: ['north indian', 'punjabi', 'indian', 'curry', 'awadhi', 'kashmiri', 'rajasthani'], flavour: f(0.5, 0.3, 0.2, 0.85, 0.4, 0.2) },
  { id: 'thali', label: 'thalis', words: ['thali', 'meals'], cuisines: ['thali', 'gujarati', 'maharashtrian', 'vegetarian'], flavour: f(0.45, 0.45, 0.4, 0.5, 0.1, 0.4) },
  { id: 'dessert', label: 'dessert', words: ['ice cream', 'kulfi', 'cake', 'brownie', 'gulab jamun', 'waffle', 'dessert', 'jalebi', 'halwa', 'pastry', 'kunafa', 'cheesecake'], cuisines: ['dessert', 'ice cream', 'sweets', 'confectionery', 'pastry', 'cake'], flavour: f(0, 0.1, 0.95, 0.7, 0.05, 0.25) },
  { id: 'cafe', label: 'cafe food', words: ['coffee', 'sandwich', 'croissant', 'latte', 'cappuccino', 'bagel', 'omelette', 'pancake'], cuisines: ['cafe', 'coffee', 'coffee shop', 'sandwich', 'breakfast', 'continental', 'european', 'french'], flavour: f(0.05, 0.2, 0.3, 0.5, 0.15, 0.4) },
  { id: 'bakery', label: 'bakes', words: ['puff', 'bun', 'bread', 'cookie'], cuisines: ['bakery'], flavour: f(0.1, 0.1, 0.65, 0.7, 0.1, 0.5) },
  { id: 'pub', label: 'drinks and bar food', words: ['beer', 'cocktail', 'cocktails'], cuisines: ['pub', 'bar', 'brewery', 'lounge'], flavour: f(0.4, 0.4, 0.15, 0.5, 0.35, 0.6) },
  { id: 'indian', label: 'Indian food', words: [], cuisines: [], flavour: f(0.5, 0.35, 0.2, 0.6, 0.35, 0.3) },
  { id: 'salad', label: 'salads and bowls', words: ['salad', 'bowl', 'poke', 'hummus'], cuisines: ['salad', 'healthy', 'mediterranean'], flavour: f(0.15, 0.55, 0.15, 0.2, 0.1, 0.6) },
];
const byId = new Map(CRAVINGS.map((c) => [c.id, c]));

/** Foods that tend to please the same people. Liking one is a mild hint about the others. */
const FAMILIES = [
  ['dosa', 'thali', 'andhra', 'kerala', 'seafood', 'indian'], ['biryani', 'kebab', 'north', 'roll', 'andhra', 'indian'], ['momo', 'chinese', 'thai', 'japanese', 'korean'],
  ['pizza', 'pasta', 'burger', 'mexican', 'fried_chicken'], ['dessert', 'bakery', 'cafe'], ['chaat', 'momo', 'roll', 'dosa'], ['pub', 'pizza', 'kebab'], ['salad', 'cafe', 'japanese', 'thai'],
];
const kin = new Map<string, string[]>();
for (const f of FAMILIES) for (const c of f) kin.set(c, [...new Set([...(kin.get(c) ?? []), ...f.filter((x) => x !== c)])]);
export const relatives = (id: string) => kin.get(id) ?? [];

const has = (text: string, word: string) => new RegExp(`(^| )${word}(s|es)?( |$)`).test(text);

export const cravingOfDish = (dish: string): string | null => {
  const t = norm(dish);
  // "Paneer tikka roll" is a roll: a roll or biryani in the name decides the dish.
  if (has(t, 'roll') || has(t, 'frankie')) return 'roll';
  // "Ghee roast" alone is a dosa; with meat or paneer it is a coastal dry curry.
  if (/\b(chicken|mutton|paneer|mushroom) ghee roast\b/.test(t)) return null;
  return CRAVINGS.find((c) => c.words.some((w) => has(t, w)))?.id ?? null;
};
export const cravingsOfCuisines = (cuisines: string[]): string[] => {
  const cs = cuisines.map((c) => norm(c.replace(/_/g, ' ')));
  return CRAVINGS.filter((c) => c.cuisines.some((w) => cs.includes(w))).map((c) => c.id);
};
export const cravingLabel = (id: string) => byId.get(id)?.label ?? id;
export const cravingFlavour = (id: string | null): Flavour | null => (id ? (byId.get(id)?.flavour ?? null) : null);

const WORDS: [RegExp, Partial<Flavour>][] = [
  [/\b(spicy|chilli|schezwan|sichuan|mirchi|guntur|andhra|podi|masala)\b/, { spice: 0.2 }],
  [/\b(butter|ghee|cheese|cream|creamy|malai|makhani|rich)\b/, { rich: 0.2 }],
  [/\b(tandoori|smoked|smoky|grilled|charcoal|peri)\b/, { smoky: 0.25 }],
  [/\b(crispy|crunchy|fried|roast|rava)\b/, { crunch: 0.2 }],
  [/\b(lemon|tamarind|imli|tangy|pickle|gongura|tomato)\b/, { tang: 0.25 }],
  [/\b(sweet|honey|chocolate|jaggery|caramel)\b/, { sweet: 0.25 }],
];
/** Estimated flavour of a dish: its kind of food, adjusted by words in its name. */
export const flavourOfDish = (dish: string): Flavour | null => {
  const base = cravingFlavour(cravingOfDish(dish));
  if (!base) return null;
  const out = { ...base };
  const t = norm(dish);
  for (const [re, add] of WORDS)
    if (re.test(t)) for (const k of FLAVOURS) out[k] = Math.min(1, out[k] + (add[k] ?? 0));
  return out;
};
export const meanFlavour = (xs: { v: Flavour; w: number }[]): Flavour | null => {
  const total = xs.reduce((a, x) => a + x.w, 0);
  if (total <= 0) return null;
  return Object.fromEntries(FLAVOURS.map((k) => [k, xs.reduce((a, x) => a + x.v[k] * x.w, 0) / total])) as Flavour;
};
/** 1 = same flavour, 0 = opposite. */
export const similarity = (a: Flavour, b: Flavour) =>
  1 - Math.sqrt(FLAVOURS.reduce((s, k) => s + (a[k] - b[k]) ** 2, 0) / FLAVOURS.length);
export const topFlavours = (v: Flavour, n = 2) => [...FLAVOURS].sort((a, b) => v[b] - v[a]).slice(0, n);

const MEAT = ['chicken', 'mutton', 'lamb', 'beef', 'pork', 'fish', 'prawn', 'prawns', 'crab', 'squid', 'egg', 'eggs', 'keema', 'meen', 'wings', 'bacon', 'ham', 'pepperoni', 'surmai', 'galouti', 'seekh', 'omelette', 'bulgogi', 'natukodi', 'gosht', 'nihari'];
const ROOTS = ['onion', 'garlic', 'potato', 'aloo', 'batata', 'masala dosa', 'pav bhaji', 'samosa', 'fries', 'vada pav', 'beetroot', 'carrot', 'gajar'];
/** True = clearly not allowed. Names only reveal so much, so this catches the obvious cases. */
export const dishBreaksDiet = (dish: string, diet: string) => {
  const t = ` ${norm(dish)} `;
  if (diet === 'none') return false;
  const vegMarked = / (veg|vegetarian|eggless|paneer|soya) /.test(t);
  if (!vegMarked && MEAT.some((m) => t.includes(` ${m} `))) return true;
  return diet === 'jain' && !/ jain /.test(t) && ROOTS.some((m) => t.includes(` ${m} `));
};
