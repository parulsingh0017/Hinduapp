/**
 * Hook checker that reads Devanagari, Hinglish and English.
 *
 * An uncalibrated heuristic. It checks a hook against rules, not against views. Use it to
 * catch a weak or dishonest opening, never as a promise that a strong one will work.
 *
 * Six properties, 0–100 each. The verdict is 60% the mean and 40% the weakest property,
 * because a hook leaks at its weakest point and an average hides that. Fear claims the
 * panchang cannot back ("warna barbaad ho jaoge") are flagged and pull the verdict down hard:
 * devotional feeds are full of them, and they are exactly what this brand must not sound like.
 */
import { CITIES } from '../../src/data/cities';
import { DEITIES } from '../../src/data/deities';
import { NAKSHATRA, RASHI, TITHI, WEEKDAY } from '../../src/lib/astro/names';

const lex = (...words: string[]) => new Set(words.map((w) => w.toLowerCase()));

// Named things a viewer can check: cities, tithis, nakshatras, rashis, deities, festivals.
const NAMED = lex(
  ...CITIES.flatMap((c) => [c.name.hi, c.name.en]),
  ...TITHI.flatMap((t) => [t.hi, t.en]),
  ...NAKSHATRA.flatMap((n) => [n.hi, n.en]),
  ...RASHI.flatMap((r) => [r.hi, r.en.split(' ')[0], r.en.match(/\((.+)\)/)?.[1] ?? '']),
  ...WEEKDAY.flatMap((w) => [w.hi, w.en]),
  ...DEITIES.flatMap((d) => [d.name.hi, d.name.en]),
  'राहु', 'rahu', 'अभिजीत', 'abhijit', 'चौघड़िया', 'choghadiya', 'ब्रह्म', 'brahma', 'मुहूर्त', 'muhurat', 'muhurta',
  'एकादशी', 'ekadashi', 'पूर्णिमा', 'purnima', 'अमावस्या', 'amavasya', 'प्रदोष', 'pradosh', 'संकष्टी', 'sankashti',
  'दिवाली', 'दीपावली', 'diwali', 'होली', 'holi', 'नवरात्रि', 'navratri', 'शिवरात्रि', 'shivaratri', 'shivratri',
  'जन्माष्टमी', 'janmashtami', 'छठ', 'chhath', 'करवा', 'karwa', 'संक्रांति', 'sankranti', 'तिथि', 'tithi', 'नक्षत्र', 'nakshatra',
);
const VAGUE = lex(
  'अद्भुत', 'चमत्कारी', 'ज़बरदस्त', 'जबरदस्त', 'रहस्य', 'रहस्यमय', 'गुप्त', 'शक्तिशाली', 'अचूक', 'सबसे',
  'adbhut', 'chamatkari', 'zabardast', 'jabardast', 'rahasya', 'gupt', 'shaktishali', 'achook', 'sabse',
  'amazing', 'incredible', 'insane', 'crazy', 'shocking', 'secret', 'powerful', 'ultimate', 'miracle', 'magical',
);
const FILLER = lex('दोस्तों', 'नमस्कार', 'वीडियो', 'चैनल', 'सब्सक्राइब', 'dosto', 'doston', 'namaskar', 'video', 'channel', 'subscribe', 'guys', 'hey', 'welcome', 'basically', 'actually', 'literally');
const YOU = lex('आप', 'आपका', 'आपकी', 'आपके', 'आपको', 'आपने', 'तुम', 'तुम्हारा', 'तुम्हें', 'aap', 'aapka', 'aapki', 'aapke', 'aapko', 'tum', 'tumhara', 'you', 'your', "you're", 'yourself');
const STAKE = lex(
  'मत', 'न', 'भूल', 'भूलकर', 'गलती', 'ग़लती', 'चूक', 'चूकें', 'पहले', 'सिर्फ़', 'सिर्फ', 'केवल', 'तक', 'टालें', 'बचें',
  'mat', 'na', 'bhool', 'bhoolkar', 'galti', 'chook', 'pehle', 'sirf', 'keval', 'tak', 'taalein', 'bachein', 'miss',
  "don't", 'dont', 'never', 'avoid', 'before', 'only', 'until', 'skip', 'stop',
);
const CURIOUS = lex('क्यों', 'कैसे', 'क्या', 'कौन', 'कौनसा', 'कब', 'लेकिन', 'पर', 'kyon', 'kyun', 'kaise', 'kya', 'kaun', 'kaunsa', 'kab', 'lekin', 'why', 'how', 'what', 'which', 'when', 'but', 'except');
const NOW = lex('आज', 'कल', 'अभी', 'इस', 'aaj', 'kal', 'abhi', 'today', 'tonight', 'tomorrow', 'now', 'this');
// Claims of harm or guaranteed reward that no panchang supports.
const SCARE = lex(
  'बर्बाद', 'सर्वनाश', 'अनर्थ', 'कंगाल', 'कंगाली', 'गरीबी', 'दरिद्र', 'दरिद्रता', 'मृत्यु', 'मौत', 'श्राप', 'गारंटी', 'चमत्कार', 'अनहोनी',
  'barbaad', 'barbad', 'sarvanash', 'anarth', 'kangal', 'kangaal', 'garibi', 'daridra', 'maut', 'shraap', 'guarantee', 'guaranteed', 'chamatkar', 'anhoni',
  'ruin', 'ruined', 'curse', 'cursed', 'destroy', 'destroyed', 'death', 'die', 'miracle',
);

const TIME = /(\d{1,2}|[०-९]{1,2})[:.](\d{2}|[०-९]{2})|\b\d{1,2}\s?(am|pm)\b/giu;
const NUMBER = /[0-9०-९]+/gu;

export type Panel = {
  hook: string;
  script: 'devanagari' | 'latin' | 'mixed';
  scores: Record<'specificity' | 'timeliness' | 'address' | 'stakes' | 'curiosity' | 'brevity', number>;
  verdict: number;
  label: 'STRONG' | 'OK' | 'WEAK' | "DON'T POST";
  weakest: string;
  flags: string[];
};

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
const tokens = (t: string) => (t.toLowerCase().match(/[\p{L}\p{M}\p{N}'’]+/gu) ?? []).map((w) => w.replace(/’/g, "'"));
const count = (ws: string[], set: Set<string>) => ws.filter((w) => set.has(w)).length;

const ADVICE: Record<keyof Panel['scores'], string> = {
  specificity: 'name the city, the tithi or the exact time; cut the adjective',
  timeliness: 'say when: aaj, kal, or the date. A panchang post that could run any day is a wallpaper',
  address: 'speak to one person: aap / you, in the first few words',
  stakes: 'say what they should do or avoid, and by when',
  curiosity: 'open a question the card answers: kab, kyon, kaunsa',
  brevity: 'it has to be said in about four seconds: cut to 6–14 words',
};

export function checkHook(hook: string): Panel {
  const ws = tokens(hook);
  const n = ws.length;
  const deva = /[\u0900-\u097F]/.test(hook);
  const latin = /[a-z]/i.test(hook);
  const times = (hook.match(TIME) ?? []).length;
  const numbers = (hook.match(NUMBER) ?? []).length;
  const named = count(ws, NAMED);
  const vague = count(ws, VAGUE);
  const filler = count(ws, FILLER);
  const youFirst = ws.slice(0, 6).some((w) => YOU.has(w));
  const scare = ws.filter((w) => SCARE.has(w));

  const scores: Panel['scores'] = {
    specificity: clamp(30 + Math.min(times, 2) * 22 + Math.min(named, 3) * 12 + (numbers > times * 2 ? 8 : 0) - vague * 15 - filler * 6),
    timeliness: clamp(20 + (count(ws, NOW) > 0 ? 45 : 0) + (times > 0 ? 25 : 0)),
    address: clamp(26 + count(ws, YOU) * 20 + (youFirst ? 30 : 0)),
    stakes: clamp(22 + Math.min(count(ws, STAKE), 3) * 22 + (times > 0 ? 10 : 0)),
    curiosity: clamp(24 + Math.min(count(ws, CURIOUS), 3) * 17 + (hook.trim().endsWith('?') ? 18 : 0)),
    brevity: clamp(n === 0 ? 0 : n < 5 ? 55 + n * 8 : n <= 14 ? 100 : 100 - (n - 14) * 9),
  };
  const vals = Object.values(scores);
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  let verdict = clamp(0.6 * mean + 0.4 * Math.min(...vals));
  const flags: string[] = [];
  if (scare.length) {
    verdict = clamp(verdict - 30);
    flags.push(`fear claim the panchang does not support: "${[...new Set(scare)].join('", "')}"`);
  }
  if (vague) flags.push(`${vague} vague word(s): swap for a name, a time or a number`);
  if (filler) flags.push('channel filler (dosto / subscribe / video): the first four seconds are not for that');

  const weakestKey = (Object.keys(scores) as (keyof Panel['scores'])[]).reduce((a, b) => (scores[b] < scores[a] ? b : a));
  const label = scare.length ? "DON'T POST" : verdict >= 62 ? 'STRONG' : verdict >= 48 ? 'OK' : 'WEAK';
  return {
    hook,
    script: deva && latin ? 'mixed' : deva ? 'devanagari' : 'latin',
    scores,
    verdict,
    label,
    weakest: `${weakestKey.toUpperCase()}: ${ADVICE[weakestKey]}`,
    flags,
  };
}

export function rankHooks(hooks: string[]): Panel[] {
  return hooks.map(checkHook).sort((a, b) => b.verdict - a.verdict);
}

export function formatPanel(p: Panel): string {
  const bar = (v: number) => '#'.repeat(Math.round(v / 5)).padEnd(20, '.');
  const lines = [
    p.hook,
    `  ${'-'.repeat(Math.min(60, p.hook.length))}`,
    ...Object.entries(p.scores).map(([k, v]) => `  ${k.toUpperCase().padEnd(12)} ${String(v).padStart(3)}  ${bar(v)}`),
    `  ${'VERDICT'.padEnd(12)} ${String(p.verdict).padStart(3)}  ${p.label}  (${p.script})`,
    `  weakest      ${p.weakest}`,
    ...p.flags.map((f) => `  FLAG         ${f}`),
  ];
  return lines.join('\n');
}
