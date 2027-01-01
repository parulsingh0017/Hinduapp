export type Mode = 'delivery' | 'dine_in';
export type VerdictValue = 'loved' | 'fine' | 'never_again';
export type NeverReason = 'taste' | 'arrived_badly' | 'late' | 'wrong_item' | 'overpriced' | 'atmosphere';
export type EventType = 'delivery' | 'dine_in' | 'booking_only';
export type EventStatus = 'completed' | 'cancelled' | 'refunded' | 'unknown';

export type MealItem = { name: string; quantity: number; price: number | null };

/** One order, visit or booking. An event says what happened, never whether it was liked. */
export type MealEvent = {
  id: string;
  type: EventType;
  platform: string;
  restaurant: string;
  area: string | null;
  city: string | null;
  /** YYYY-MM-DD, local (IST) */
  date: string;
  /** HH:MM or null */
  time: string | null;
  items: MealItem[];
  total: number | null;
  status: EventStatus;
  maybeGroup: boolean;
  /** null = not asked. false = "that was for someone else", so it teaches nothing. */
  forMe: boolean | null;
  companions: string | null;
  note: string | null;
};

/** What the user said. This is the only strong source of taste. */
export type Verdict = {
  id: string;
  restaurant: string;
  dish: string | null;
  mode: Mode;
  value: VerdictValue;
  forMe: boolean;
  reason: NeverReason | null;
  date: string;
};

export type Comparison = { id: string; winner: string; loser: string; date: string };

export type Occasion = 'solo' | 'date' | 'friends' | 'family' | 'office' | 'celebration';
export type Mood = 'quiet' | 'lively' | 'quick' | 'special';
export type Diet = 'none' | 'veg' | 'pure_veg' | 'jain';

export type Place = {
  id: string;
  name: string;
  area: string | null;
  lat: number | null;
  lng: number | null;
  cuisines: string[];
  dishes: string[];
  priceForTwo: number | null;
  moods: (Mood | Occasion)[];
  /** null = the source does not say */
  pureVeg: boolean | null;
  vegOptions: boolean | null;
  jain: boolean | null;
  /** As OpenStreetMap writes it, such as "Mo-Su 12:00-23:00". Missing = not listed. */
  hours?: string | null;
  source: 'sample' | 'osm' | 'user';
};

export type Saved = { place: Place; date: string };

export type FlavourKey = 'spice' | 'tang' | 'sweet' | 'rich' | 'smoky' | 'crunch';
export type Flavour = Record<FlavourKey, number>;

export type Prefs = {
  diet: Diet;
  home: { label: string; lat: number; lng: number } | null;
  /** The user's own corrections to the learned flavour profile, -1 to 1. */
  flavourNudge: Partial<Flavour>;
};

export type FoodState = {
  events: MealEvent[];
  verdicts: Verdict[];
  comparisons: Comparison[];
  saved: Saved[];
  prefs: Prefs;
};

/** The moment a pick is made for. Passed in so the engine is testable. */
export type Now = { date: string; hour: number };

export type Confidence = 'high' | 'medium' | 'low';
/** evidence holds ids of events or verdicts, so every reason can be traced. */
export type Reason = { text: string; factor: string; evidence: string[] };
export type Pick = {
  key: string;
  slot: 'match' | 'stretch' | 'usual' | 'new_kitchen' | 'different';
  slotLabel: string;
  title: string;
  subtitle: string;
  place: Place | null;
  restaurant: string;
  dish: string | null;
  craving: string | null;
  flavour: Flavour | null;
  km: number | null;
  priceForTwo: number | null;
  score: number;
  factors: Record<string, number>;
  reason: Reason;
  confidence: Confidence;
};
