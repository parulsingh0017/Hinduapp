/**
 * Render a story reel to a 1080×1920 MP4.
 *
 *   npm run social:reel -- content/reels/2027-makar-sankranti
 *   npm run social:reel -- content/reels/2027-makar-sankranti --voice ~/narration.m4a
 *
 * A reel folder holds reel.html (window.REEL and window.render(t)) and music.py.
 * Output, in social-out/reels/<name>/: <name>.mp4, music.wav, timeline.json, and
 * voiceover.md (the narration with timecodes, to read while recording).
 *
 * With --voice, the narration is mixed over the music, which ducks under it.
 * Needs Playwright (Chromium), ffmpeg and python3 with numpy.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

type Line = { scene: string; text: string; start: number; end: number };
type Reel = { fps: number; duration: number; lines: Line[]; runs: { scene: string; start: number; end: number }[] };

const args = process.argv.slice(2);
const dir = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--voice');
if (!dir || !existsSync(join(dir, 'reel.html'))) {
  console.error('Usage: npm run social:reel -- <reel folder with reel.html> [--voice narration.m4a] [--keep-frames]');
  process.exit(1);
}
const voiceIdx = args.indexOf('--voice');
const voice = voiceIdx >= 0 ? resolve(args[voiceIdx + 1]) : undefined;
if (voice && !existsSync(voice)) {
  console.error(`Voice file not found: ${voice}`);
  process.exit(1);
}
const name = basename(resolve(dir));
const out = join('social-out', 'reels', name);
const frames = join(out, 'frames');
rmSync(frames, { recursive: true, force: true });
mkdirSync(frames, { recursive: true });

const mmss = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;

async function main() {
  const pw = createRequire(join(process.cwd(), 'package.json'))('playwright');
  const browser = await pw.chromium.launch();
  let reel: Reel;
  try {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    const errors: string[] = [];
    page.on('pageerror', (e: Error) => errors.push(e.message));
    await page.goto(pathToFileURL(resolve(dir!, 'reel.html')).href);
    await page.evaluate(() => document.fonts.ready);
    if (errors.length) throw new Error(`reel.html: ${errors.join('; ')}`);
    reel = await page.evaluate(() => (window as unknown as { REEL: Reel }).REEL);
    const total = Math.ceil(reel.duration * reel.fps);
    const started = Date.now();
    for (let i = 0; i < total; i++) {
      await page.evaluate((t: number) => (window as unknown as { render: (t: number) => void }).render(t), i / reel.fps);
      await page.screenshot({ path: join(frames, `${String(i).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
      if (i % 150 === 0) process.stdout.write(`\rframes ${i}/${total} (${Math.round((Date.now() - started) / 1000)} s)`);
    }
    process.stdout.write(`\rframes ${total}/${total}                \n`);
  } finally {
    await browser.close();
  }

  writeFileSync(join(out, 'timeline.json'), JSON.stringify(reel, null, 2));
  execFileSync('python3', ['-I', resolve(dir!, 'music.py'), join(out, 'timeline.json'), join(out, 'music.wav')], { stdio: 'inherit' });

  const mp4 = join(out, `${name}${voice ? '-voice' : ''}.mp4`);
  const audio = voice
    ? [
        '-i', join(out, 'music.wav'), '-i', voice, '-filter_complex',
        // The music ducks whenever the narrator speaks, then comes back up.
        '[2:a]aresample=44100,aformat=channel_layouts=stereo,apad[v];[v]asplit[v1][v2];[1:a][v1]sidechaincompress=threshold=0.03:ratio=10:attack=15:release=350[bed];[bed][v2]amix=inputs=2:duration=first:normalize=0[a]',
        '-map', '0:v', '-map', '[a]',
      ]
    : ['-i', join(out, 'music.wav'), '-map', '0:v', '-map', '1:a'];
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error', '-framerate', String(reel.fps), '-i', join(frames, '%05d.jpg'), ...audio,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
    '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', mp4,
  ], { stdio: 'inherit' });

  const vo = [
    `# Narration for ${name}`,
    '',
    `Read each line as it appears on screen. ${reel.duration.toFixed(0)} s in all. Speak slowly and warmly, as to a four-year-old; pause at every full stop.`,
    '',
    '| from | to | line |',
    '| --- | --- | --- |',
    ...reel.lines.map((l) => `| ${mmss(l.start)} | ${mmss(l.end)} | ${l.text} |`),
    '',
    'Record in a quiet room, phone 20 cm from your mouth. Either use Instagram\'s Voiceover while the reel plays,',
    `or save the recording and run: npm run social:reel -- ${dir} --voice <file>`,
  ];
  writeFileSync(join(out, 'voiceover.md'), vo.join('\n') + '\n');
  if (!args.includes('--keep-frames')) rmSync(frames, { recursive: true, force: true });
  console.log(`✓ ${mp4}\n✓ ${join(out, 'voiceover.md')}\nNothing was published. Watch it through, then: ship it, or change it?`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
