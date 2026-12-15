import { useEffect, useMemo, useState } from 'react';

import type { City } from '@/data/cities';

import { festivalsBetween } from './astro/festivals';
import { computePanchang, type PanchangDay } from './astro/panchang';
import { dateKey } from './astro/time';

const cache = new Map<string, PanchangDay>();

export function panchangFor(key: string, city: City): PanchangDay {
  const k = `${key}|${city.id}`;
  let p = cache.get(k);
  if (!p) {
    p = computePanchang(key, city);
    cache.set(k, p);
  }
  return p;
}

/** Re-renders every minute so "current" values roll over on time. */
export function useNow(intervalMs = 60000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

/**
 * The panchang "day" begins at sunrise: before sunrise we still show
 * yesterday's panchang, like a printed calendar would.
 */
export function useTodayPanchang(city: City) {
  const now = useNow();
  const key = dateKey(now, city.tz);
  const today = useMemo(() => panchangFor(key, city), [key, city]);
  return { now, key, p: today };
}

/** Tithi in force right now (rolls over at its end time, as the screenshots do). */
export function currentTithi(p: PanchangDay, now: Date) {
  if (p.tithi.ends && now >= p.tithi.ends) {
    return { value: p.nextTithi.value, ends: p.nextTithi.ends, started: p.tithi.ends };
  }
  return { value: p.tithi.value, ends: p.tithi.ends, started: null as Date | null };
}

export function useFestivals(city: City, fromKey: string, days = 60) {
  return useMemo(() => festivalsBetween(fromKey, days, city), [city, fromKey, days]);
}
