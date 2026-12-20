/**
 * Social posts from the panchang engine: cards, captions, a voiceover script
 * and the facts behind them, for one day or a run of days.
 *
 *   npm run social                                   # today, Delhi
 *   npm run social -- --date 2026-12-21 --city ujjain
 *   npm run social -- --date 2026-12-21 --days 7     # a week
 *   npm run social -- --cities delhi,mumbai,varanasi --no-png
 *
 * Output: social-out/<date>-<city>/ with post.md, facts.json and cards/*.png.
 * Nothing is published. Every run ends with the question: ship it, or change it?
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { addDaysToKey } from '../../src/lib/astro/time';
import { buildCards, renderPngs, writeCards } from './cards';
import { captionEn, captionHi, draftHooks, featuredFestival, rashifalCaption, voiceover } from './copy';
import { CITIES, factsRecord, findCity, gatherFacts, todayKey, type Facts } from './facts';
import { formatPanel } from './hookcheck';

const DEFAULT_TABLE = ['delhi', 'mumbai', 'kolkata', 'chennai', 'bengaluru', 'jaipur', 'varanasi', 'ujjain'];

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

function fail(msg: string): never {
  console.error(msg);
  process.exit(1);
}

const city = findCity(arg('city') ?? 'delhi') ?? fail(`Unknown city. Use one of: ${CITIES.map((c) => c.id).join(', ')}`);
const start = arg('date') ?? todayKey(city.tz);
if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) fail('--date must be YYYY-MM-DD');
const days = Math.max(1, Math.min(31, Number(arg('days') ?? 1)));
const tableIds = (arg('cities') ?? DEFAULT_TABLE.join(',')).split(',');
const table = tableIds.map((id) => findCity(id) ?? fail(`Unknown city in --cities: ${id}`));
if (!table.some((c) => c.id === city.id)) table.unshift(city);
const outRoot = arg('out') ?? 'social-out';
const png = !process.argv.includes('--no-png');

function postMarkdown(f: Facts): string {
  const hooks = draftHooks(f);
  // The voiceover is Hindi, so it opens on the best Devanagari hook rather than switching register.
  const vo = voiceover(f, (hooks.find((h) => h.script === 'devanagari') ?? hooks[0]).hook);
  const fest = featuredFestival(f);
  const md = [
    `# ${f.weekday.en}, ${f.date.en} · ${f.city.name.en}`,
    '',
    'Drafts generated from `facts.json`. Every time and name below comes from the panchang engine; rewrite freely, but add nothing that is not in `facts.json`.',
    '',
    '## Cards',
    '',
    '1. `cards/1-panchang.png`: today\'s panchang',
    '2. `cards/2-rahu-kaal-cities.png`: Rahu kaal by city (the shareable one)',
    fest ? `3. \`cards/3-festival-${fest.rule}${fest.kshaya ? '-CHECK-DATE' : ''}.png\`: ${fest.festival.name.en}, ${fest.daysAway === 0 ? 'today' : `in ${fest.daysAway} day(s)`}` : '3. No festival within three days, so no festival card.',
    '4. `cards/4-rashifal.png`: rashifal for all twelve signs',
    '',
    '## Hooks, ranked',
    '',
    '```',
    hooks.map(formatPanel).join('\n\n'),
    '```',
    '',
    `## Voiceover: ${vo.words} words, about ${vo.seconds} s`,
    '',
    ...vo.beats.flatMap((b, i) => [`${i + 1}. ${b.say}`, `   *[ON SCREEN: ${b.screen}]*`]),
    '',
    '## Caption: Hindi',
    '',
    '```',
    captionHi(f),
    '```',
    '',
    '## Caption: English',
    '',
    '```',
    captionEn(f),
    '```',
    '',
    '## Caption: rashifal card',
    '',
    '```',
    rashifalCaption(f),
    '```',
    '',
    '## Before it goes out',
    '',
    `- [ ] Times are for ${f.city.name.en}. The caption says so; keep that line.`,
    fest?.kshaya
      ? `- [ ] **Check the date first.** ${fest.festival.name.en}'s tithi begins and ends between two sunrises (kshaya), so no sunrise sees it. The engine keeps it on ${fest.festival.dateKey}, the day it falls in, but traditions differ on such days (Vaishnava calendars often fast the next day for Ekadashi). Check one published calendar before posting.`
      : '',
    fest && ['diwali', 'janmashtami', 'maha-shivaratri', 'karwa-chauth', 'holika-dahan'].includes(fest.rule)
      ? '- [ ] This festival is one where printed calendars can differ by a day. Check one published calendar before posting.'
      : '',
    '- [ ] No lucky numbers or lucky colours: the engine computes no basis for them, so they stay out.',
    '- [ ] No fear claims ("warna…"). `npm run social:hook` flags them.',
    '',
    '**Ship it, or change it?**',
  ];
  // Drop the empty strings left by checklist items that do not apply, but keep paragraph breaks.
  return md.filter((l, i) => l !== '' || !(md[i - 1]?.startsWith('- [ ]') && md[i + 1]?.startsWith('- [ ]'))).join('\n');
}

async function main() {
  const made: string[] = [];
  const htmlAll: string[] = [];
  for (let i = 0; i < days; i++) {
    const key = addDaysToKey(start, i);
    const f = gatherFacts(key, city, table);
    const dir = join(outRoot, `${key}-${city.id}`);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'facts.json'), JSON.stringify(factsRecord(f), null, 2) + '\n');
    writeFileSync(join(dir, 'post.md'), postMarkdown(f) + '\n');
    htmlAll.push(...writeCards(buildCards(f, featuredFestival(f)), dir));
    made.push(dir);
  }
  if (png) {
    const pngs = await renderPngs(htmlAll);
    if (!pngs) console.warn('Playwright not found: wrote HTML cards only. Open them in a browser at 1080×1920, or install Playwright to get PNGs.');
  }
  for (const d of made) console.log(`✓ ${d}/post.md`);
  console.log('\nNothing was published. Read post.md, check facts.json, then: ship it, or change it?');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
