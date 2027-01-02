import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { cityExamples, sampleExamples } from '../data/examples';
import { BANGALORE, cityProvider, osmProvider, sampleProvider } from '../data/places';
import { SAMPLE_HOME, sampleHistory } from '../data/sample';
import { learn, placeKey, type Learned } from '../engine/learn';
import type { Comparison, FoodState, MealEvent, Mode, Now, Place, Prefs, Rec, Saved, Swipe, Verdict } from '../engine/types';
import type { GroupSession, PastGroup } from '../engine/group';
import { YOU } from '../engine/people';
import { addDays, daysBetween, nowFrom } from '../engine/util';
import { storage, type Row } from './storage';

/** A pick the user acted on. Asking about it next time is how meals get logged without effort. */
export type Pending = { restaurant: string; dish: string | null; mode: Mode; date: string; at: number; companions?: string | null };
type Kind = 'event' | 'verdict' | 'comparison' | 'saved' | 'setting' | 'places' | 'rec';
/** Places and dishes swiped away, with the day. They come back after a week: a skip is not a dislike. */
type Skips = Record<string, string>;
const SKIP_DAYS = 7;
const SWIPES_KEPT = 300;
/** On only in the web preview. A real build never shows made-up people. */
const EXAMPLES = process.env.EXPO_PUBLIC_EXAMPLES === '1';
type Settings = { prefs: Prefs; onboarded: boolean; sample: boolean; pending: Pending | null; skips: Skips; group: GroupSession | null; pastGroups: PastGroup[]; swipes: Swipe[]; hideExamples: boolean };
type PlacesStatus = 'idle' | 'loading' | 'ready' | 'error';

const EMPTY: FoodState = { events: [], verdicts: [], comparisons: [], saved: [], prefs: { diet: 'none', home: null, flavourNudge: {} } };
const NO_FLAGS: Omit<Settings, 'prefs'> = { onboarded: false, sample: false, pending: null, skips: {}, group: null, pastGroups: [], swipes: [], hideExamples: false };
const row = (kind: Kind, id: string, data: unknown): Row => ({ kind, id, data: JSON.stringify(data) });
export const newId = (p: string) => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

type Food = {
  ready: boolean;
  failed: string | null;
  state: FoodState;
  learned: Learned;
  now: Now;
  places: Place[];
  placesStatus: PlacesStatus;
  credit: string | null;
  onboarded: boolean;
  sample: boolean;
  pending: Pending | null;
  addEvents: (e: MealEvent[]) => void;
  updateEvent: (id: string, p: Partial<MealEvent>) => void;
  addVerdicts: (v: Verdict[]) => void;
  removeRecords: (ids: { events?: string[]; verdicts?: string[] }) => void;
  addComparison: (c: Comparison) => void;
  toggleSaved: (p: Place, top?: boolean) => void;
  /** Remembers the swipe, so the next cards follow it. Pass null to take one back. */
  logSwipe: (key: string, s: Omit<Swipe, 'key' | 'date'> | null) => void;
  recs: Rec[];
  addRec: (r: Rec) => void;
  removeRec: (id: string) => void;
  hideExamples: () => void;
  setPrefs: (p: Partial<Prefs>) => void;
  /** True once enough time has passed to have eaten there. */
  pendingDue: boolean;
  setPending: (p: Omit<Pending, 'at'> | null) => void;
  skips: Skips;
  skip: (keys: string | string[], on: boolean) => void;
  /** The plan being decided now. Kept on the phone, so replies can come in over hours. */
  group: GroupSession | null;
  setGroup: (g: GroupSession | null) => void;
  pastGroups: PastGroup[];
  addPastGroup: (g: PastGroup) => void;
  finishOnboarding: () => void;
  startSample: () => void;
  loadPlaces: (home: NonNullable<Prefs['home']>) => Promise<Place[]>;
  reset: () => Promise<void>;
};
const Ctx = createContext<Food | null>(null);
export const useFood = () => {
  const v = use(Ctx);
  if (!v) throw new Error('useFood needs FoodProvider');
  return v;
};

export function FoodProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const [state, setState] = useState<FoodState>(EMPTY);
  const [flags, setFlags] = useState<Omit<Settings, 'prefs'>>(NO_FLAGS);
  const [places, setPlaces] = useState<Place[]>([]);
  const [placesStatus, setPlacesStatus] = useState<PlacesStatus>('idle');
  const [now, setNow] = useState<Now>(() => nowFrom(new Date()));
  const [clock, setClock] = useState(() => Date.now());

  const write = useCallback((job: Promise<void>) => void job.catch(() => setFailed('Could not save to this phone. Check free storage.')), []);
  const put = useCallback((rows: Row[]) => write(storage.put(rows)), [write]);

  useEffect(() => {
    const t = setInterval(() => {
      const n = nowFrom(new Date());
      setClock(Date.now());
      setNow((o) => (o.date === n.date && o.hour === n.hour ? o : n));
    }, 60_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    storage.all().then(
      async (rows) => {
        const of = <T,>(k: Kind) => rows.filter((r) => r.kind === k).map((r) => JSON.parse(r.data) as T);
        const setting = (id: string) => {
          const r = rows.find((x) => x.kind === 'setting' && x.id === id);
          return r ? JSON.parse(r.data) : undefined;
        };
        setState({ events: of('event'), verdicts: of('verdict'), comparisons: of('comparison'), saved: of('saved'), recs: of('rec'), prefs: { ...EMPTY.prefs, ...setting('prefs') } });
        setFlags({ onboarded: !!setting('onboarded'), sample: !!setting('sample'), pending: setting('pending') ?? null, skips: setting('skips') ?? {}, group: setting('group') ?? null, pastGroups: setting('pastGroups') ?? [], swipes: setting('swipes') ?? [], hideExamples: !!setting('hideExamples') });
        const home = setting('prefs')?.home as Prefs['home'];
        const cached = home?.city === BANGALORE ? await cityProvider.near(home, 0) : of<Place[]>('places')[0];
        if (cached) {
          setPlaces(cached);
          setPlacesStatus('ready');
        }
        setReady(true);
      },
      () => {
        setFailed('Could not open your khaata on this phone.');
        setReady(true);
      },
    );
  }, []);

  const city = state.prefs.home?.city === BANGALORE;
  const own = state.recs ?? [];
  const examples = (flags.sample || (EXAMPLES && city)) && !flags.hideExamples && !own.some((r) => r.by !== YOU) ? (flags.sample ? sampleExamples : cityExamples)((d) => addDays(now.date, -d)) : [];
  const recs = [...own, ...examples].sort((a, b) => (a.date < b.date ? 1 : -1));
  const full: FoodState = { ...state, recs, swipes: flags.swipes };
  const learned = useMemo(() => learn(state, now), [state, now]);

  const value: Food = {
    ready, failed, state: full, recs, learned, now, places, placesStatus, ...flags,
    skips: Object.fromEntries(Object.entries(flags.skips).filter(([, d]) => daysBetween(d, now.date) < SKIP_DAYS)),
    credit: places.length ? (flags.sample ? sampleProvider : city ? cityProvider : osmProvider).credit : null,
    addEvents(e) {
      setState((s) => ({ ...s, events: [...s.events, ...e] }));
      put(e.map((x) => row('event', x.id, x)));
    },
    updateEvent(id, p) {
      const old = state.events.find((e) => e.id === id);
      if (!old) return;
      const next = { ...old, ...p };
      setState((s) => ({ ...s, events: s.events.map((e) => (e.id === id ? next : e)) }));
      put([row('event', id, next)]);
    },
    addVerdicts(v) {
      const ids = new Set(v.map((x) => x.id));
      setState((s) => ({ ...s, verdicts: [...s.verdicts.filter((x) => !ids.has(x.id)), ...v] }));
      put(v.map((x) => row('verdict', x.id, x)));
    },
    removeRecords({ events = [], verdicts = [] }) {
      setState((s) => ({ ...s, events: s.events.filter((e) => !events.includes(e.id)), verdicts: s.verdicts.filter((v) => !verdicts.includes(v.id)) }));
      if (events.length) write(storage.remove('event', events));
      if (verdicts.length) write(storage.remove('verdict', verdicts));
    },
    addComparison(c) {
      setState((s) => ({ ...s, comparisons: [...s.comparisons, c] }));
      put([row('comparison', c.id, c)]);
    },
    logSwipe(key, s) {
      const swipes = [...flags.swipes.filter((x) => x.key !== key), ...(s ? [{ ...s, key, date: now.date }] : [])].slice(-SWIPES_KEPT);
      setFlags((f) => ({ ...f, swipes }));
      put([row('setting', 'swipes', swipes)]);
    },
    addRec(r) {
      setState((s) => ({ ...s, recs: [...(s.recs ?? []).filter((x) => x.id !== r.id), r] }));
      put([row('rec', r.id, r)]);
    },
    removeRec(id) {
      setState((s) => ({ ...s, recs: (s.recs ?? []).filter((x) => x.id !== id) }));
      write(storage.remove('rec', [id]));
    },
    hideExamples() {
      setFlags((f) => ({ ...f, hideExamples: true }));
      put([row('setting', 'hideExamples', true)]);
    },
    toggleSaved(p, top) {
      const key = placeKey(p.name);
      if (state.saved.some((s) => placeKey(s.place.name) === key)) {
        setState((s) => ({ ...s, saved: s.saved.filter((x) => placeKey(x.place.name) !== key) }));
        write(storage.remove('saved', [key]));
      } else {
        const s: Saved = { place: p, date: now.date, ...(top ? { top } : {}) };
        setState((o) => ({ ...o, saved: [...o.saved, s] }));
        put([row('saved', key, s)]);
      }
    },
    setPrefs(p) {
      const next = { ...state.prefs, ...p };
      setState((s) => ({ ...s, prefs: next }));
      put([row('setting', 'prefs', next)]);
    },
    pendingDue: !!flags.pending && clock - flags.pending.at > 45 * 60_000,
    setPending(p) {
      const next = p && { ...p, at: Date.now() };
      setFlags((f) => ({ ...f, pending: next }));
      put([row('setting', 'pending', next)]);
    },
    skip(keys, on) {
      const list = Array.isArray(keys) ? keys : [keys];
      const next = Object.fromEntries(Object.entries(flags.skips).filter(([k, d]) => !list.includes(k) && daysBetween(d, now.date) < SKIP_DAYS));
      if (on) for (const k of list) next[k] = now.date;
      setFlags((f) => ({ ...f, skips: next }));
      put([row('setting', 'skips', next)]);
    },
    setGroup(g) {
      setFlags((f) => ({ ...f, group: g }));
      put([row('setting', 'group', g)]);
    },
    addPastGroup(g) {
      const next = [...flags.pastGroups.filter((x) => x.id !== g.id), g].slice(-50);
      setFlags((f) => ({ ...f, pastGroups: next }));
      put([row('setting', 'pastGroups', next)]);
    },
    finishOnboarding() {
      setFlags((f) => ({ ...f, onboarded: true }));
      put([row('setting', 'onboarded', true)]);
    },
    startSample() {
      const events = sampleHistory(now.date);
      const prefs: Prefs = { ...EMPTY.prefs, home: SAMPLE_HOME };
      setState({ ...EMPTY, events, prefs });
      setFlags((f) => ({ ...f, sample: true }));
      void sampleProvider.near(SAMPLE_HOME, 10).then((ps) => {
        setPlaces(ps);
        setPlacesStatus('ready');
        put([row('places', 'near', ps)]);
      });
      put([...events.map((e) => row('event', e.id, e)), row('setting', 'prefs', prefs), row('setting', 'sample', true)]);
    },
    async loadPlaces(home) {
      const prefs = { ...state.prefs, home };
      setState((s) => ({ ...s, prefs: { ...s.prefs, home } }));
      put([row('setting', 'prefs', prefs)]);
      setPlacesStatus('loading');
      try {
        const inCity = home.city === BANGALORE;
        const ps = await (inCity ? cityProvider : osmProvider).near(home, 6);
        setPlaces(ps);
        setPlacesStatus(ps.length ? 'ready' : 'error');
        // The city list ships with the app, so there is nothing to store.
        if (ps.length && !inCity) put([row('places', 'near', ps)]);
        return ps;
      } catch {
        setPlacesStatus('error');
        return [];
      }
    },
    async reset() {
      await storage.clear();
      setState(EMPTY);
      setFlags(NO_FLAGS);
      setPlaces([]);
      setPlacesStatus('idle');
      setFailed(null);
    },
  };
  return <Ctx value={value}>{children}</Ctx>;
}
