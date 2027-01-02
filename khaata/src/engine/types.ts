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
  source: 'sample' | 'osm' | 'city' | 'user';
  /** Kinds of food the source already worked out, as craving ids. Missing = read from cuisines, dishes and name. */
  kinds?: string[];
  /** 0 to 1: how well documented the listing is. Not a rating of the food. */
  listed?: number;
  /** How many places in the city share this name. */
  branches?: number;
  /** On the short list of places most of the city knows. */
  classic?: boolean;
};

/** A like. `top` is a super like: the user means to go soon. */
export type Saved = { place: Place; date: string; top?: boolean };
/** One swipe. Recent ones lean the deck for two weeks, then fade. */
export type Swipe = { key: string; craving: string | null; how: 'nope' | 'like' | 'super'; date: string };
/** Someone vouching for a place. `by` is a person's name, or YOU for the user's own. */
export type Rec = { id: string; by: string; restaurant: string; area: string | null; dish: string | null; why: string; goodFor: Occasion | null; date: string; /** Made up, to show how it works. */ example?: boolean };

export type FlavourKey = 'spice' | 'tang' | 'sweet' | 'rich' | 'smoky' | 'crunch';
export type Flavour = Record<FlavourKey, number>;

export type Prefs = {
  diet: Diet;
  /** `label` may be a neighbourhood; then `city` is the city and `reach` how far out to look, in km. */
  home: { label: string; lat: number; lng: number; city?: string; reach?: number } | null;
  /** Signs the user's own recommendations. */
  name?: string;
  /** The user's own corrections to the learned flavour profile, -1 to 1. */
  flavourNudge: Partial<Flavour>;
};

export type FoodState = {
  events: MealEvent[];
  verdicts: Verdict[];
  comparisons: Comparison[];
  saved: Saved[];
  prefs: Prefs;
  swipes?: Swipe[];
  recs?: Rec[];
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
  /** Someone the user follows vouches for this place. */
  rec?: Rec | null;
  confidence: Confidence;
};
