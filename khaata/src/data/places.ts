import type { Place } from '../engine/types';
import { kmBetween } from '../engine/util';
import city from './bangalore.json';
import { SAMPLE_PLACES } from './sample';

/** Where restaurants come from. Swap this to change the source without touching the engine. */
export interface PlaceProvider {
  readonly name: string;
  /** Shown wherever this source's data appears. */
  readonly credit: string | null;
  near(at: { lat: number; lng: number }, radiusKm: number): Promise<Place[]>;
}
export const sampleProvider: PlaceProvider = { name: 'Sample', credit: 'Sample restaurants, all made up', near: async () => SAMPLE_PLACES };

/**
 * Every food place we could find in Bangalore, shipped inside the app so it works with no signal.
 * Built by scripts/build-bangalore.py from open data. It has no ratings, prices or hours, and never pretends to.
 */
export const BANGALORE = 'Bengaluru';
const CENTRE = { lat: 12.9716, lng: 77.5946 };
type Row = [string, number, number, number, number[], number, number, number, number];
let decoded: Place[] | null = null;
const bangalore = () =>
  (decoded ??= (city.places as Row[]).map(([name, lat, lng, area, kinds, veg, listed, branches, known]): Place => ({
    id: `blr:${lat},${lng},${name}`, name, area: city.areas[area][0] as string, lat, lng, cuisines: [], kinds: kinds.map((k) => city.kinds[k]), dishes: known < 0 ? [] : city.knownFor[known], priceForTwo: null, moods: [],
    pureVeg: veg ? true : null, vegOptions: veg ? true : null, jain: null, source: 'city', listed: listed / 9, branches, classic: known >= 0,
  })));
export const cityProvider: PlaceProvider = {
  name: 'Bengaluru', credit: 'Places from Overture Maps, April 2026',
  // Nearest first, so a chain shows up as its closest branch.
  near: async (at) => bangalore().map((p) => ({ p, d: kmBetween(at, { lat: p.lat!, lng: p.lng! }) })).sort((a, b) => a.d - b.d).map((x) => x.p),
};
export type Home = NonNullable<import('../engine/types').Prefs['home']>;
export const ALL_BANGALORE: Home = { label: 'All of Bengaluru', city: BANGALORE, ...CENTRE, reach: 20 };
export const BANGALORE_AREAS: Home[] = (city.areas as [string, number, number][]).map(([label, lat, lng]) => ({ label, lat, lng, city: BANGALORE, reach: 7 }));
export const BANGALORE_COUNT = city.places.length;

type OsmElement = { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> };
const yes = (v?: string) => (v === 'yes' || v === 'only' ? true : v === 'no' ? false : null);

/** OpenStreetMap never says how good a place is, and has no prices, so those stay unknown. */
export const parseOsm = (elements: OsmElement[]): Place[] =>
  elements
    .flatMap((e) => {
      const t = e.tags ?? {};
      const name = t['name:en'] ?? t.name;
      const lat = e.lat ?? e.center?.lat;
      const lng = e.lon ?? e.center?.lon;
      if (!name || lat == null || lng == null) return [];
      const veg = t['diet:vegetarian'];
      const place: Place = {
        id: `osm:${e.type}/${e.id}`, name, area: t['addr:suburb'] ?? t['addr:neighbourhood'] ?? null, lat, lng,
        cuisines: (t.cuisine ?? '').split(';').map((c) => c.trim()).filter(Boolean), dishes: [], priceForTwo: null, moods: [],
        pureVeg: veg === 'only' ? true : veg ? false : null, vegOptions: yes(veg), jain: yes(t['diet:jain']), hours: t.opening_hours ?? null, source: 'osm',
      };
      // Well-documented places tend to be the better known ones, which suits the card deck.
      return [{ place, detail: Object.keys(t).length }];
    })
    .sort((a, b) => b.detail - a.detail)
    .map((x) => x.place);

export const overpassQuery = (at: { lat: number; lng: number }, radiusKm: number) =>
  `[out:json][timeout:25];nwr(around:${Math.round(radiusKm * 1000)},${at.lat},${at.lng})[amenity~"^(restaurant|cafe|fast_food)$"][name];out center 800;`;

/** Free and open, with storage allowed under the ODbL as long as it is credited. */
export const osmProvider: PlaceProvider = {
  name: 'OpenStreetMap',
  credit: '© OpenStreetMap contributors',
  async near(at, radiusKm) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30_000);
    try {
      const res = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: `data=${encodeURIComponent(overpassQuery(at, radiusKm))}`, signal: controller.signal,
      });
      if (!res.ok) throw new Error(`OpenStreetMap answered ${res.status}`);
      const json = (await res.json()) as { elements?: OsmElement[] };
      return parseOsm(json.elements ?? []);
    } finally {
      clearTimeout(timer);
    }
  },
};

export const CITIES = [
  { label: 'Mumbai', lat: 19.076, lng: 72.8777 }, { label: 'Delhi', lat: 28.6139, lng: 77.209 },
  { label: 'Gurugram', lat: 28.4595, lng: 77.0266 }, { label: 'Noida', lat: 28.5355, lng: 77.391 }, { label: 'Hyderabad', lat: 17.385, lng: 78.4867 },
  { label: 'Chennai', lat: 13.0827, lng: 80.2707 }, { label: 'Pune', lat: 18.5204, lng: 73.8567 }, { label: 'Kolkata', lat: 22.5726, lng: 88.3639 },
  { label: 'Ahmedabad', lat: 23.0225, lng: 72.5714 }, { label: 'Jaipur', lat: 26.9124, lng: 75.7873 }, { label: 'Lucknow', lat: 26.8467, lng: 80.9462 },
  { label: 'Chandigarh', lat: 30.7333, lng: 76.7794 }, { label: 'Kochi', lat: 9.9312, lng: 76.2673 }, { label: 'Goa', lat: 15.4909, lng: 73.8278 }, { label: 'Indore', lat: 22.7196, lng: 75.8577 },
];
