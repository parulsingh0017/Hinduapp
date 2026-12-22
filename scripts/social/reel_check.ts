/**
 * Checks a reel the way a director would before anyone watches it, and makes the pictures a reviewer looks at.
 *
 *   npx tsx scripts/social/reel_check.ts <reel folder> [--step 0.2]
 *
 * Renders a frame every 0.2 s at quarter size (timed to the real narration if it has been made), then
 * scripts/social/reel_check.py measures them. Output, in social-out/reels/<name>/check/:
 *   report.txt   ok / maybe / FIX lines: dead stretches, a bright spot that isn't the brightest place,
 *                too-dark or burnt-out frames, a dull first frame, dead air, and (once the reel has been
 *                rendered) whether the payoff is the loudest sound.
 *   sheet.jpg    16 frames across the reel, for judging by eye.
 *   stills/      full-size frames at the first frame, the payoff and the end.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

type Line = { start: number; end: number; scene: string; text: string; payoff?: boolean };
type Reel = { fps: number; duration: number; lines: Line[]; runs: { scene: string; start: number; end: number }[] };

const args = process.argv.slice(2);
const dir = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--step');
if (!dir || !existsSync(join(dir, 'reel.html'))) {
  console.error('Usage: npx tsx scripts/social/reel_check.ts <reel folder> [--step 0.2]');
  process.exit(1);
}
const step = args.includes('--step') ? Number(args[args.indexOf('--step') + 1]) : 0.2;
const out = join('social-out', 'reels', basename(resolve(dir)));
const check = join(out, 'check');
rmSync(check, { recursive: true, force: true });
mkdirSync(join(check, 'frames'), { recursive: true });
mkdirSync(join(check, 'stills'), { recursive: true });

async function main() {
  const pw = createRequire(join(process.cwd(), 'package.json'))('playwright');
  const browser = await pw.chromium.launch();
  try {
    const url = pathToFileURL(resolve(dir!, 'reel.html')).href;
    const durations = join(out, 'narration', 'durations.json');
    const timed = existsSync(durations) ? `window.LINE_DURATIONS = ${JSON.stringify(JSON.parse(readFileSync(durations, 'utf8')).durations)};` : '';
    const open = async (scale: number) => {
      const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: scale });
      const errors: string[] = [];
      page.on('pageerror', (e: Error) => errors.push(e.message));
      if (timed) await page.addInitScript(timed);
      await page.goto(url);
      await page.evaluate(() => document.fonts.ready);
      if (errors.length) throw new Error(`reel.html: ${errors.join('; ')}`);
      return page;
    };
    const small = await open(0.25);
    const reel: Reel = await small.evaluate(() => (window as unknown as { REEL: Reel }).REEL);
    const times: number[] = [], spots: (number[] | null)[] = [], layers: number[] = [];
    for (let t = 0, i = 0; t < reel.duration; t += step, i++) {
      const [spot, visible] = await small.evaluate((t: number) => {
        const w = window as unknown as { render: (t: number) => void; SPOT: number[] | null };
        // how many scenes are visible at once, for catching double exposures
        w.render(t);
        return [w.SPOT, (window as unknown as { VISIBLE?: number }).VISIBLE ?? 1];
      }, t);
      await small.screenshot({ path: join(check, 'frames', `${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 85 });
      times.push(+t.toFixed(3)); spots.push(spot as number[] | null); layers.push(visible as number);
    }
    // Full-size stills of the moments that matter most.
    const big = await open(1);
    const payoff = reel.lines.find((l) => l.payoff);
    const end = reel.runs.find((r) => r.scene === 'end');
    const stills: [string, number][] = [['first-frame', 0], ['payoff', payoff ? (payoff.start + payoff.end) / 2 : reel.duration * 0.66], ['ending', end ? end.start - 1 : reel.duration - 6]];
    for (const [name, t] of stills) {
      await big.evaluate((t: number) => (window as unknown as { render: (t: number) => void }).render(t), t);
      await big.screenshot({ path: join(check, 'stills', `${name}.png`) });
    }
    writeFileSync(join(check, 'meta.json'), JSON.stringify({ step, times, spots, layers, timed: !!timed, reel }));
  } finally {
    await browser.close();
  }
  try {
    execFileSync('python3', ['-I', resolve('scripts/social/reel_check.py'), check, join(out, 'music.wav')], { stdio: 'inherit' });
  } catch {
    process.exitCode = 1; // the report above says what to fix
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
