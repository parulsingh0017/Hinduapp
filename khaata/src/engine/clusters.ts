import { placeCravings } from './picks';
import type { Place } from './types';

/**
 * Groups a whole city by neighbourhood and kind of food, then asks what each
 * neighbourhood has more of than the city does. That is what turns nine
 * thousand pins into "go to Malleshwaram for dosa".
 */
export type Speciality = { kind: string; count: number; /** Share here divided by share across the city. */ lift: number };
export type Area = { name: string; total: number; lat: number; lng: number; strong: Speciality[] };
const MIN = 6;
const LIFT = 1.4;
// A label this vague says nothing about a neighbourhood.
const VAGUE = new Set(['indian']);

const done = new WeakMap<Place[], Map<string, Area>>();
export function areas(places: Place[]): Map<string, Area> {
  const hit = done.get(places);
  if (hit) return hit;
  const city = new Map<string, number>();
  const by = new Map<string, { total: number; lat: number; lng: number; kinds: Map<string, number> }>();
  let typed = 0;
  for (const p of places) {
    const kind = placeCravings(p)[0];
    if (!p.area || !kind || p.lat == null || p.lng == null) continue;
    typed++;
    city.set(kind, (city.get(kind) ?? 0) + 1);
    let a = by.get(p.area);
    if (!a) by.set(p.area, (a = { total: 0, lat: 0, lng: 0, kinds: new Map() }));
    a.total++;
    a.lat += p.lat;
    a.lng += p.lng;
    a.kinds.set(kind, (a.kinds.get(kind) ?? 0) + 1);
  }
  const out = new Map([...by].map(([name, a]): [string, Area] => [name, {
    name, total: a.total, lat: a.lat / a.total, lng: a.lng / a.total,
    strong: [...a.kinds].map(([kind, count]) => ({ kind, count, lift: count / a.total / (city.get(kind)! / typed) }))
      .filter((s) => s.count >= MIN && s.lift >= LIFT && !VAGUE.has(s.kind)).sort((x, y) => y.lift * Math.sqrt(y.count) - x.lift * Math.sqrt(x.count)).slice(0, 3),
  }]));
  done.set(places, out);
  return out;
}
export const specialityOf = (places: Place[], area: string | null, kind: string | undefined) => (area && kind ? areas(places).get(area)?.strong.find((s) => s.kind === kind) : undefined) ?? null;
