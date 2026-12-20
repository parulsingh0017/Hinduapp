/**
 * Festival and vrat calendar, computed from the tithi prevailing at local
 * sunrise (udaya tithi) plus the amanta lunar month. Festivals whose rule is
 * tied to a different time of day (Diwali at pradosh, Janmashtami at
 * midnight) can land a day apart from some printed calendars; the UI says so.
 */
import { RASHI, type Bi } from './names';
import { sankrantis, tithiAtSunrise, type Place } from './panchang';
import { addDaysToKey, dateKey } from './time';

export type FestivalKind = 'major' | 'vrat' | 'sankranti';

export type Festival = {
  id: string;
  dateKey: string;
  name: Bi;
  kind: FestivalKind;
  deityId?: string;
};

/** When the tithi must prevail: at sunrise (default), at sunset (pradosh) or at midnight (nishita). */
type At = 'sunrise' | 'sunset' | 'midnight';
type Rule = { masa: number; tithi: number; id: string; name: Bi; deityId?: string; at?: At };

const b = (hi: string, en: string): Bi => ({ hi, en });

// masa: 0 = Chaitra … 11 = Phalguna (amanta). tithi: 1–15 Shukla, 16–30 Krishna.
const MAJOR: Rule[] = [
  { masa: 0, tithi: 1, id: 'navratri-chaitra', name: b('चैत्र नवरात्रि / नव संवत्सर', 'Chaitra Navratri / Hindu New Year'), deityId: 'durga' },
  { masa: 0, tithi: 9, id: 'ram-navami', name: b('राम नवमी', 'Ram Navami'), deityId: 'ram' },
  { masa: 0, tithi: 15, id: 'hanuman-jayanti', name: b('हनुमान जयंती', 'Hanuman Jayanti'), deityId: 'hanuman' },
  { masa: 1, tithi: 3, id: 'akshaya-tritiya', name: b('अक्षय तृतीया', 'Akshaya Tritiya'), deityId: 'lakshmi' },
  { masa: 1, tithi: 15, id: 'buddha-purnima', name: b('बुद्ध पूर्णिमा', 'Buddha Purnima') },
  { masa: 2, tithi: 11, id: 'nirjala-ekadashi', name: b('निर्जला एकादशी', 'Nirjala Ekadashi'), deityId: 'vishnu' },
  { masa: 3, tithi: 11, id: 'devshayani-ekadashi', name: b('देवशयनी एकादशी', 'Devshayani Ekadashi'), deityId: 'vishnu' },
  { masa: 3, tithi: 15, id: 'guru-purnima', name: b('गुरु पूर्णिमा', 'Guru Purnima') },
  { masa: 4, tithi: 5, id: 'nag-panchami', name: b('नाग पंचमी', 'Nag Panchami'), deityId: 'shiva' },
  { masa: 4, tithi: 15, id: 'raksha-bandhan', name: b('रक्षा बंधन', 'Raksha Bandhan') },
  { masa: 4, tithi: 23, id: 'janmashtami', name: b('कृष्ण जन्माष्टमी', 'Krishna Janmashtami'), deityId: 'krishna', at: 'midnight' },
  { masa: 5, tithi: 3, id: 'hartalika-teej', name: b('हरतालिका तीज', 'Hartalika Teej'), deityId: 'shiva' },
  { masa: 5, tithi: 4, id: 'ganesh-chaturthi', name: b('गणेश चतुर्थी', 'Ganesh Chaturthi'), deityId: 'ganesha' },
  { masa: 5, tithi: 14, id: 'anant-chaturdashi', name: b('अनंत चतुर्दशी', 'Anant Chaturdashi'), deityId: 'vishnu' },
  { masa: 5, tithi: 16, id: 'pitru-paksha', name: b('पितृ पक्ष आरंभ', 'Pitru Paksha begins') },
  { masa: 6, tithi: 1, id: 'navratri-sharad', name: b('शारदीय नवरात्रि', 'Sharad Navratri'), deityId: 'durga' },
  { masa: 6, tithi: 8, id: 'durga-ashtami', name: b('दुर्गा अष्टमी', 'Durga Ashtami'), deityId: 'durga' },
  { masa: 6, tithi: 10, id: 'dussehra', name: b('दशहरा', 'Dussehra'), deityId: 'ram' },
  { masa: 6, tithi: 15, id: 'sharad-purnima', name: b('शरद पूर्णिमा', 'Sharad Purnima'), deityId: 'lakshmi' },
  { masa: 6, tithi: 19, id: 'karwa-chauth', name: b('करवा चौथ', 'Karwa Chauth'), deityId: 'shiva', at: 'sunset' },
  { masa: 6, tithi: 28, id: 'dhanteras', name: b('धनतेरस', 'Dhanteras'), deityId: 'lakshmi', at: 'sunset' },
  { masa: 6, tithi: 29, id: 'narak-chaturdashi', name: b('नरक चतुर्दशी', 'Narak Chaturdashi'), deityId: 'krishna' },
  { masa: 6, tithi: 30, id: 'diwali', name: b('दीपावली', 'Diwali'), deityId: 'lakshmi', at: 'sunset' },
  { masa: 7, tithi: 1, id: 'govardhan', name: b('गोवर्धन पूजा', 'Govardhan Puja'), deityId: 'krishna' },
  { masa: 7, tithi: 2, id: 'bhai-dooj', name: b('भाई दूज', 'Bhai Dooj') },
  { masa: 7, tithi: 6, id: 'chhath', name: b('छठ पूजा', 'Chhath Puja'), deityId: 'surya' },
  { masa: 7, tithi: 11, id: 'dev-uthani', name: b('देवउठनी एकादशी', 'Dev Uthani Ekadashi'), deityId: 'vishnu' },
  { masa: 7, tithi: 15, id: 'kartik-purnima', name: b('कार्तिक पूर्णिमा / देव दीपावली', 'Kartik Purnima / Dev Deepawali'), deityId: 'shiva' },
  { masa: 8, tithi: 5, id: 'vivah-panchami', name: b('विवाह पंचमी', 'Vivah Panchami'), deityId: 'ram' },
  { masa: 8, tithi: 11, id: 'gita-jayanti', name: b('गीता जयंती / मोक्षदा एकादशी', 'Gita Jayanti / Mokshada Ekadashi'), deityId: 'krishna' },
  { masa: 8, tithi: 15, id: 'datta-jayanti', name: b('दत्तात्रेय जयंती', 'Dattatreya Jayanti') },
  { masa: 9, tithi: 11, id: 'vaikuntha-ekadashi', name: b('पौष पुत्रदा / वैकुंठ एकादशी', 'Vaikuntha Ekadashi'), deityId: 'vishnu' },
  { masa: 10, tithi: 5, id: 'vasant-panchami', name: b('वसंत पंचमी', 'Vasant Panchami'), deityId: 'saraswati' },
  { masa: 10, tithi: 7, id: 'ratha-saptami', name: b('रथ सप्तमी', 'Ratha Saptami'), deityId: 'surya' },
  { masa: 10, tithi: 29, id: 'maha-shivaratri', name: b('महाशिवरात्रि', 'Maha Shivaratri'), deityId: 'shiva', at: 'midnight' },
  { masa: 11, tithi: 15, id: 'holika-dahan', name: b('होलिका दहन', 'Holika Dahan'), deityId: 'vishnu', at: 'sunset' },
];

const MONTHLY: { tithis: number[]; id: string; name: Bi; deityId?: string; at?: At }[] = [
  { tithis: [11, 26], id: 'ekadashi', name: b('एकादशी व्रत', 'Ekadashi'), deityId: 'vishnu' },
  { tithis: [15], id: 'purnima', name: b('पूर्णिमा', 'Purnima'), deityId: 'vishnu' },
  { tithis: [30], id: 'amavasya', name: b('अमावस्या', 'Amavasya') },
  { tithis: [4], id: 'vinayaka-chaturthi', name: b('विनायक चतुर्थी', 'Vinayaka Chaturthi'), deityId: 'ganesha' },
  { tithis: [19], id: 'sankashti', name: b('संकष्टी चतुर्थी', 'Sankashti Chaturthi'), deityId: 'ganesha', at: 'sunset' },
  { tithis: [13, 28], id: 'pradosh', name: b('प्रदोष व्रत', 'Pradosh Vrat'), deityId: 'shiva', at: 'sunset' },
  { tithis: [29], id: 'masik-shivaratri', name: b('मासिक शिवरात्रि', 'Masik Shivaratri'), deityId: 'shiva', at: 'midnight' },
];

const SANKRANTI_NAMES: Record<number, Bi> = {
  0: b('मेष संक्रांति (बैसाखी)', 'Mesha Sankranti (Baisakhi)'),
  3: b('कर्क संक्रांति', 'Karka Sankranti'),
  9: b('मकर संक्रांति', 'Makar Sankranti'),
};

/** A festival rule's tithi(s) and the time of day they must prevail, by rule id (a Festival's id without its date). */
export function ruleOf(ruleId: string): { tithis: number[]; at: At } | undefined {
  const major = MAJOR.find((r) => r.id === ruleId);
  if (major) return { tithis: [major.tithi], at: major.at ?? 'sunrise' };
  const monthly = MONTHLY.find((r) => r.id === ruleId);
  return monthly && { tithis: monthly.tithis, at: monthly.at ?? 'sunrise' };
}

const cache = new Map<string, Festival[]>();

type DayInfo = { key: string; masa: number; adhik: boolean; tithi: Record<At, number> };

/** Festivals from `startKey` for `days` days, for a place. Results are cached. */
export function festivalsBetween(startKey: string, days: number, place: Place): Festival[] {
  const cacheKey = `${startKey}|${days}|${place.lat}|${place.lon}`;
  const hit = cache.get(cacheKey);
  if (hit) return hit;

  // One day either side of the range: the day before decides vriddhi, the day after decides kshaya.
  const info: DayInfo[] = [];
  for (let i = -1; i <= days; i++) {
    const key = addDaysToKey(startKey, i);
    const s = tithiAtSunrise(key, place);
    info.push({ key, masa: s.masa, adhik: s.adhik, tithi: { sunrise: s.tithi, sunset: s.tithiSunset, midnight: s.tithiMidnight } });
  }

  const out: Festival[] = [];
  const push = (r: { id: string; name: Bi; deityId?: string }, key: string, kind: FestivalKind) =>
    out.push({ id: `${r.id}-${key}`, dateKey: key, name: r.name, kind, deityId: r.deityId });

  for (let i = 1; i < info.length - 1; i++) {
    const day = info[i];
    const prevDay = info[i - 1];
    const nextDay = info[i + 1];
    // Tithis "owned" by this day for each reference time.
    const owned = (at: At): number[] => {
      const t = day.tithi[at];
      const p = prevDay.tithi[at];
      if (at === 'sunrise') {
        // The udaya tithi, unless yesterday's sunrise already had it (a vriddhi tithi belongs to
        // the first of its two days only). A kshaya tithi touches no sunrise: it begins after this
        // sunrise and ends before the next, so it falls wholly within this day and is kept here.
        const out = t === p ? [] : [t];
        const gap = (nextDay.tithi.sunrise - t + 30) % 30;
        for (let k = 1; k < gap && k < 3; k++) out.push(((t + k - 1) % 30) + 1);
        return out;
      }
      // Sunset and midnight rules: a tithi skipped between two reference times goes to the later
      // day, the first one on which it has begun by that time.
      if (t === p) return [];
      const covered: number[] = [];
      for (let x = (p % 30) + 1; covered.length < 3; x = (x % 30) + 1) {
        covered.push(x);
        if (x === t) break;
      }
      return covered;
    };
    const ownedBy: Record<At, number[]> = { sunrise: owned('sunrise'), sunset: owned('sunset'), midnight: owned('midnight') };

    // Tithis already marked by a named festival today, so the generic monthly
    // entry (e.g. plain "Ekadashi" on Gita Jayanti) is not listed twice.
    const named = new Set<number>();
    // A tithi owned by this day can belong to the next lunar month: the amanta month turns at
    // Shukla Pratipada, so a Shukla tithi held by a day that began in Krishna paksha (a kshaya
    // Pratipada, say) takes the month of the next sunrise.
    const monthOf = (x: number) => (day.tithi.sunrise >= 16 && x <= 15 ? nextDay : day);
    for (const r of MAJOR) {
      const month = monthOf(r.tithi);
      if (!month.adhik && r.masa === month.masa && ownedBy[r.at ?? 'sunrise'].includes(r.tithi)) {
        push(r, day.key, 'major');
        named.add(r.tithi);
      }
    }
    for (const r of MONTHLY) {
      for (const t of ownedBy[r.at ?? 'sunrise']) if (r.tithis.includes(t) && !named.has(t)) push(r, day.key, 'vrat');
    }
  }

// Rangwali Holi is always the day after Holika Dahan.
  for (const f of out.filter((x) => x.id.startsWith('holika-dahan-'))) {
    const key = addDaysToKey(f.dateKey, 1);
    out.push({ id: `holi-${key}`, dateKey: key, name: b('होली', 'Holi'), kind: 'major', deityId: 'krishna' });
  }

  const startDate = new Date(`${startKey}T00:00:00Z`);
  const endDate = new Date(startDate.getTime() + days * 86400000);
  for (const s of sankrantis(startDate, endDate)) {
    out.push({
      id: `sankranti-${s.rashi}-${s.at.getTime()}`,
      dateKey: dateKey(s.at, place.tz),
      name: SANKRANTI_NAMES[s.rashi] ?? b(`${RASHI[s.rashi].hi} संक्रांति`, `${RASHI[s.rashi].en.split(' (')[1]?.replace(')', '') ?? RASHI[s.rashi].en} Sankranti`),
      kind: SANKRANTI_NAMES[s.rashi] ? 'major' : 'sankranti',
      deityId: 'surya',
    });
  }

  out.sort((a, c) => (a.dateKey === c.dateKey ? rank(a.kind) - rank(c.kind) : a.dateKey < c.dateKey ? -1 : 1));
  cache.set(cacheKey, out);
  return out;
}

const rank = (k: FestivalKind) => (k === 'major' ? 0 : k === 'vrat' ? 1 : 2);
