import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { cityById, DEFAULT_CITY, type City } from '@/data/cities';

import { addDaysToKey, dateKey } from './astro/time';
import { translate, type Lang, type StringKey } from './i18n';

export type Booking = {
  id: string;
  pujaId: string;
  packageId: string;
  dateKey: string;
  names: string[];
  gotra: string;
  wish: string;
  prasad: boolean;
  amount: number;
  createdAt: number;
};

export type Profile = {
  phone?: string;
  name?: string;
  gotra?: string;
  /** Janma rashi (moon sign), 0 = Mesha. */
  rashi?: number;
  nakshatra?: number;
};

type Persisted = {
  onboarded: boolean;
  lang: Lang;
  cityId: string;
  favorites: string[];
  recent: string[];
  streak: { count: number; best: number; last: string | null };
  profile: Profile;
  bookings: Booking[];
  morningReminder: boolean;
  /** Time of the daily puja reminder notification (phone's local time). */
  reminderTime: { hour: number; minute: number };
  reminderPromptSeen: boolean;
  /** Evening-before reminders for vrats and festivals. */
  vratReminders: boolean;
  /** Japa counter: lifetime count, completed malas, last mantra chosen. */
  japa: { total: number; malas: number; mantraId: string };
  meditation: { sessions: number; minutes: number };
  /** The user's mandir: their gods (built-in art or their own photo) and which one is in front. */
  mandir: { gods: MandirGod[]; current: number; plus: boolean };
  /** Daily puja: last day done (city date key), offerings done today, total days. */
  puja: { last: string | null; today: string[]; days: number };
  /** The wish the user is praying for: 40 days of puja. Days = date keys on which pranam was offered. */
  sankalp: { wish: string; start: string; days: string[] } | null;
};

export type MandirGod = { kind: 'art'; id: string } | { kind: 'photo'; uri: string; name: string };


const DEFAULTS: Persisted = {
  onboarded: false,
  lang: 'hi',
  cityId: DEFAULT_CITY,
  favorites: [],
  recent: [],
  streak: { count: 0, best: 0, last: null },
  profile: {},
  bookings: [],
  morningReminder: false,
  reminderTime: { hour: 7, minute: 0 },
  reminderPromptSeen: false,
  vratReminders: false,
  japa: { total: 0, malas: 0, mantraId: 'om-namah-shivaya' },
  meditation: { sessions: 0, minutes: 0 },
  mandir: { gods: [], current: 0, plus: false },
  puja: { last: null, today: [], days: 0 },
  sankalp: null,
};

const KEY = 'app-state-v1';

/** Diya levels earned by streak length. */
export const DIYA_LEVELS = [
  { min: 1, name: { hi: 'मिट्टी का दीप', en: 'Clay diya' }, color: '#B5651D' },
  { min: 7, name: { hi: 'पीतल का दीप', en: 'Brass diya' }, color: '#C9A227' },
  { min: 21, name: { hi: 'चाँदी का दीप', en: 'Silver diya' }, color: '#A7A9AC' },
  { min: 51, name: { hi: 'स्वर्ण दीप', en: 'Golden diya' }, color: '#E3A72F' },
  { min: 108, name: { hi: 'अखंड ज्योति', en: 'Akhand Jyoti' }, color: '#F06A1E' },
];

export const diyaLevel = (count: number) => [...DIYA_LEVELS].reverse().find((l) => count >= l.min) ?? null;

type Ctx = Persisted & {
  hydrated: boolean;
  city: City;
  t: (k: StringKey) => string;
  set: (patch: Partial<Persisted>) => void;
  /** Functional update for counters that change quickly (japa taps). */
  update: (fn: (s: Persisted) => Partial<Persisted>) => void;
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  addRecent: (id: string) => void;
  /** Records today's sadhana. Returns whether this was the first today. */
  checkIn: () => { first: boolean; count: number };
  addBooking: (b: Omit<Booking, 'id' | 'createdAt'>) => Booking;
  setProfile: (p: Partial<Profile>) => void;
  logout: () => void;
  /** Forgets everything except the language, so the app opens at the God picker again. */
  startOver: () => void;
};

const AppContext = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Persisted>(DEFAULTS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setState({ ...DEFAULTS, ...JSON.parse(raw) });
      })
      .catch(() => {})
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (hydrated) AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, [state, hydrated]);

  const set = useCallback((patch: Partial<Persisted>) => setState((s) => ({ ...s, ...patch })), []);

  const city = cityById(state.cityId);

  const checkIn = useCallback(() => {
    const today = dateKey(new Date(), city.tz);
    let result = { first: false, count: state.streak.count };
    if (state.streak.last !== today) {
      const count = state.streak.last === addDaysToKey(today, -1) ? state.streak.count + 1 : 1;
      result = { first: true, count };
      setState((s) => ({ ...s, streak: { count, best: Math.max(s.streak.best, count), last: today } }));
    }
    return result;
  }, [state.streak, city.tz]);

  const value = useMemo<Ctx>(
    () => ({
      ...state,
      hydrated,
      city,
      t: (k) => translate(state.lang, k),
      set,
      update: (fn) => setState((s) => ({ ...s, ...fn(s) })),
      toggleFavorite: (id) =>
        setState((s) => ({
          ...s,
          favorites: s.favorites.includes(id) ? s.favorites.filter((f) => f !== id) : [id, ...s.favorites],
        })),
      isFavorite: (id) => state.favorites.includes(id),
      addRecent: (id) => setState((s) => ({ ...s, recent: [id, ...s.recent.filter((r) => r !== id)].slice(0, 8) })),
      checkIn,
      addBooking: (b) => {
        const booking: Booking = { ...b, id: `BK${Date.now().toString(36).toUpperCase()}`, createdAt: Date.now() };
        setState((s) => ({ ...s, bookings: [booking, ...s.bookings] }));
        return booking;
      },
      setProfile: (p) => setState((s) => ({ ...s, profile: { ...s.profile, ...p } })),
      logout: () => setState((s) => ({ ...s, profile: { rashi: s.profile.rashi, nakshatra: s.profile.nakshatra } })),
      startOver: () => setState((s) => ({ ...DEFAULTS, lang: s.lang })),
    }),
    [state, hydrated, city, set, checkIn],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp outside AppProvider');
  return ctx;
}
