/**
 * Render a story reel to a 1080×1920 MP4.
 *
 *   npm run social:reel -- content/reels/2027-makar-sankranti
 *   npm run social:reel -- content/reels/2027-makar-sankranti --narrate <kokoro model dir>
 *   npm run social:reel -- content/reels/2027-makar-sankranti --voice ~/narration.m4a
 *   npm run social:reel -- content/reels/2026-12-hanuman-naam --clone social-out/voices
 *
 * A reel folder holds reel.html (window.REEL and window.render(t)) and music.py.
 * Output, in social-out/reels/<name>/: <name>.mp4, music.wav, timeline.json, and
 * voiceover.md (the narration with timecodes, to read while recording).
 *
 * With --voice, a recorded narration is mixed over the music, which ducks under it. With
 * --narrate, Kokoro speaks each line (scripts/social/narrate.py) and the reel is retimed to fit
 * the speech; set SOCIAL_TTS_PYTHON to a Python that has sherpa-onnx 1.13 installed. With --clone,
 * the narrator and children speak in cloned human voices from the samples in that folder
 * (scripts/social/narrate_clone.py); set SOCIAL_CLONE_PYTHON to a Python with f5-tts installed.
 * Needs Playwright (Chromium), ffmpeg and python3 with numpy.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

type Line = { scene: string; text: string; start: number; end: number; bubble?: string; voice?: string; mood?: string };
type Reel = { fps: number; duration: number; lines: Line[]; runs: { scene: string; start: number; end: number }[] };

const args = process.argv.slice(2);
const dir = args.find((a) => !a.startsWith('--') && !['--voice', '--narrate', '--clone', '--variant'].includes(args[args.indexOf(a) - 1]));
// --variant b: the reel's other test version (e.g. a different hook), passed to reel.html as #b.
const variantIdx = args.indexOf('--variant');
const variant = variantIdx >= 0 ? args[variantIdx + 1] : undefined;
if (!dir || !existsSync(join(dir, 'reel.html'))) {
  console.error('Usage: npm run social:reel -- <reel folder with reel.html> [--voice narration.m4a] [--keep-frames]');
  process.exit(1);
}
const voiceIdx = args.indexOf('--voice');
let voice = voiceIdx >= 0 ? resolve(args[voiceIdx + 1]) : undefined;
const narrateIdx = args.indexOf('--narrate');
const cloneIdx = args.indexOf('--clone');
// Either narrator takes the same steps: speak every line, retime the reel to it, assemble one track.
const kokoro = cloneIdx >= 0 ? resolve(args[cloneIdx + 1]) : narrateIdx >= 0 ? resolve(args[narrateIdx + 1]) : undefined;
const cloning = cloneIdx >= 0;
if (kokoro && voice) {
  console.error('Use --voice or --narrate, not both.');
  process.exit(1);
}
const ttsPython = (cloning ? process.env.SOCIAL_CLONE_PYTHON : process.env.SOCIAL_TTS_PYTHON) ?? 'python3';
const narrateScript = resolve(cloning ? 'scripts/social/narrate_clone.py' : 'scripts/social/narrate.py');
if (voice && !existsSync(voice)) {
  console.error(`Voice file not found: ${voice}`);
  process.exit(1);
}
const name = basename(resolve(dir)) + (variant ? `-${variant}` : '');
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
    const url = pathToFileURL(resolve(dir!, 'reel.html')).href + (variant ? `#${variant}` : '');
    const reuse = args.includes('--reuse-narration') && existsSync(join(out, 'narration', 'durations.json'));
    if (kokoro && reuse) {
      // Same spoken lines as last time (only pictures or captions changed): keep the narration.
      const { durations } = JSON.parse(readFileSync(join(out, 'narration', 'durations.json'), 'utf8'));
      await page.addInitScript(`window.LINE_DURATIONS = ${JSON.stringify(durations)};`);
      console.log('Reusing the narration in', join(out, 'narration'));
    } else if (kokoro) {
      // Speak every line first, then reload the page timed to the real speech.
      await page.goto(url);
      // A child's spoken line is its speech-bubble text in that child's voice; everything else is the narrator.
      const texts = await page.evaluate(() =>
        (window as unknown as { REEL: Reel }).REEL.lines.map((l) => (l.voice && (l.bubble || l.text) ? { text: l.bubble || l.text, voice: l.voice, ...(l.mood ? { mood: l.mood } : {}) } : l.text)),
      );
      writeFileSync(join(out, 'lines.json'), JSON.stringify(texts));
      execFileSync(ttsPython, ['-I', narrateScript, 'synth', kokoro, join(out, 'lines.json'), join(out, 'narration')], { stdio: 'inherit' });
      const { durations } = JSON.parse(readFileSync(join(out, 'narration', 'durations.json'), 'utf8'));
      await page.addInitScript(`window.LINE_DURATIONS = ${JSON.stringify(durations)};`);
    }
    // Leave the page first: a URL that differs only by its #variant would not reload, and the timeline would be built
    // without the spoken durations.
    await page.goto('about:blank');
    await page.goto(url);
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
  if (kokoro) {
    voice = join(out, 'narration.wav');
    execFileSync(ttsPython, ['-I', narrateScript, 'assemble', join(out, 'timeline.json'), join(out, 'narration'), voice], { stdio: 'inherit' });
  }

  const mp4 = join(out, `${name}${cloning ? '-cloned' : kokoro ? '-narrated' : voice ? '-voice' : ''}.mp4`);
  const audio = voice
    ? [
        '-i', join(out, 'music.wav'), '-i', voice, '-filter_complex',
        // The music ducks whenever the narrator speaks, then comes back up.
        // The bed sits ~12 dB under the voice, then the whole mix is normalised to -14 LUFS.
        '[2:a]aresample=44100,aformat=channel_layouts=stereo,volume=1.4,apad[v];[v]asplit[v1][v2];[1:a]volume=0.32[m];[m][v1]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=400[bed];[bed][v2]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]',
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
