/**
 * Checks the panchang engine against known reference values.
 * Run: npm test
 *
 * References: the competitor screenshot for Ujjain on 15–16 Dec 2026, and
 * widely published 2027 festival dates (Delhi).
 */
import { festivalsBetween, ruleOf } from '../src/lib/astro/festivals';
import { MASA, tithiName } from '../src/lib/astro/names';
import { computePanchang } from '../src/lib/astro/panchang';
import { addDaysToKey, dateKey, formatTime } from '../src/lib/astro/time';

let failures = 0;
function check(label: string, actual: string, expected: string) {
  const ok = actual === expected;
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: ${actual}${ok ? '' : `  (expected ${expected})`}`);
}
/** Times within `tol` minutes. */
function near(label: string, actual: Date | null, expectedHHMM: string, tz: string, tol: number) {
  const a = actual ? formatTime(actual, tz) : '—';
  const [h, m] = expectedHHMM.split(':').map(Number);
  const w = actual ? new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(actual) : '';
  const [ah, am] = w.split(':').map(Number);
  const diff = Math.abs(ah * 60 + am - (h * 60 + m));
  const ok = diff <= tol;
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: ${a} (ref ${expectedHHMM}, Δ${diff}m, tol ${tol}m)`);
}

const ujjain = { lat: 23.1765, lon: 75.7885, tz: 'Asia/Kolkata' };
const delhi = { lat: 28.6139, lon: 77.209, tz: 'Asia/Kolkata' };

const d16 = computePanchang('2026-12-16', ujjain);
check('Ujjain 16 Dec 2026 tithi', tithiName(d16.tithi.value).en, 'Saptami');
near('Saptami ends', d16.tithi.ends, '22:46', ujjain.tz, 1);
check('Saptami ends on', dateKey(d16.tithi.ends!, ujjain.tz), '2026-12-16');
check('Month (amanta)', MASA[d16.masaAmanta].en, 'Margashirsha');
check('Vikram Samvat', String(d16.vikramSamvat), '2083');

const d15 = computePanchang('2026-12-15', ujjain);
near('Moonrise 15 Dec', d15.moonrise, '11:21', ujjain.tz, 3);
near('Moonset 15 Dec', d15.moonset, '23:06', ujjain.tz, 3);
// Reference app uses the disc centre without refraction; we use the civil
// definition (upper limb + refraction), which is ~4 min earlier/later.
near('Sunrise 15 Dec (civil)', d15.sunrise, '07:04', ujjain.tz, 6);
near('Sunset 15 Dec (civil)', d15.sunset, '17:39', ujjain.tz, 6);

const fest = festivalsBetween('2026-12-15', 365, delhi);
const on = (id: string) => fest.find((f) => f.id.startsWith(id + '-'))?.dateKey ?? '—';
check('Maha Shivaratri 2027', on('maha-shivaratri'), '2027-03-06');
check('Holi 2027', on('holi'), '2027-03-22');
check('Ram Navami 2027', on('ram-navami'), '2027-04-15');
check('Raksha Bandhan 2027', on('raksha-bandhan'), '2027-08-17');
check('Ganesh Chaturthi 2027', on('ganesh-chaturthi'), '2027-09-04');
check('Dussehra 2027', on('dussehra'), '2027-10-10');
check('Diwali 2027', on('diwali'), '2027-10-29');
check('Makar Sankranti 2027', fest.find((f) => f.name.en === 'Makar Sankranti')?.dateKey ?? '—', '2027-01-14');

// Kshaya tithis: one that begins after a sunrise and ends before the next belongs to the day it
// falls in, not the day after (which by then has a different tithi all day). Expected dates are
// Drik Panchang's (New Delhi / New York, checked Dec 2026). For Ekadashi, Drik lists the Smarta
// fast on this date and the Vaishnava fast a day later; the engine follows the Smarta date.
check('Datta Jayanti 2026 (kshaya Purnima)', on('datta-jayanti'), '2026-12-23');
check('Sharad Navratri 2027 (kshaya Pratipada)', on('navratri-sharad'), '2027-09-30');
check('Magha Purnima 2027 (kshaya)', fest.find((f) => f.id === 'purnima-2027-02-20')?.dateKey ?? '—', '2027-02-20');
check('Kamika Ekadashi 2027, Smarta (kshaya)', fest.find((f) => f.id === 'ekadashi-2027-07-29')?.dateKey ?? '—', '2027-07-29');
const ny = { lat: 40.7128, lon: -74.006, tz: 'America/New_York' };
check('Hartalika Teej 2027, New York (kshaya Tritiya)', festivalsBetween('2027-08-25', 15, ny).find((f) => f.id.startsWith('hartalika-teej'))?.dateKey ?? '—', '2027-09-02');
const fest28 = festivalsBetween('2028-10-10', 15, delhi);
const on28 = (id: string) => fest28.find((f) => f.id.startsWith(id))?.dateKey ?? '—';
check('Govardhan 2028 is the day after Diwali (kshaya Pratipada)', on28('govardhan'), addDaysToKey(on28('diwali'), 1));
check('Govardhan 2028', on28('govardhan'), '2028-10-18');
const fest28b = festivalsBetween('2028-08-15', 15, delhi);
check('Hartalika Teej 2028 (kshaya Tritiya)', fest28b.find((f) => f.id.startsWith('hartalika-teej'))?.dateKey ?? '—', '2028-08-22');

// Invariant: every sunrise-rule festival's tithi is present between its day's sunrise and the next.
let misplaced = 0;
for (const f of festivalsBetween('2027-01-01', 730, delhi)) {
  const rule = ruleOf(f.id.replace(/-\d{4}-\d{2}-\d{2}$/, ''));
  if (!rule || rule.at !== 'sunrise') continue;
  const p = computePanchang(f.dateKey, delhi);
  const next = computePanchang(addDaysToKey(f.dateKey, 1), delhi);
  const present = [p.tithi.value];
  if (p.tithi.ends && next.sunrise && p.tithi.ends < next.sunrise) present.push(p.nextTithi.value);
  if (!rule.tithis.some((t) => present.includes(t))) {
    misplaced++;
    console.log(`      ${f.name.en} on ${f.dateKey}: its tithi never prevails that day`);
  }
}
check('Sunrise-rule festivals 2027–28 whose tithi is absent that day', String(misplaced), '0');

console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
process.exit(failures ? 1 : 0);
