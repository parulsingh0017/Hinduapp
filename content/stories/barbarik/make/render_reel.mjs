/* Renders MP4s:  node make/render_reel.mjs reel-story-en|reel-a|reel-b|reel-en|reel-de|hi|en|de [--still 0,3,12]   (needs playwright and ffmpeg)
   reel-a, reel-en and reel-de are Reel 1 in Hindi, English and German; reel-b is Hindi with the other opening; hi, en and de are the whole story as one film.
   Three browsers draw a third of the frames each; the MP4 lands in out/, which is not committed. */
import { Buffer } from 'node:buffer';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = join(dirname(fileURLToPath(import.meta.url)), '..'), [key, flag, list] = process.argv.slice(2), FPS = 30, N = 3, out = join(HERE, 'out'); mkdirSync(out, { recursive: true });
const DIR = [HERE, ...readdirSync(join(HERE, '..')).map((d) => join(HERE, '..', d))].find((d) => existsSync(join(d, `story.${key}.js`))); // the story's own folder
const window = {}; new Function('window', readFileSync(join(DIR, `story.${key}.js`), 'utf8'))(window); const story = window.STORIES[key];
const film = !key.startsWith('reel'), pieces = [], TITLE = { hi: { face: 'Yatra One', gold: 2, rows: ['एक सवाल,', 'जिसका जवाब', 'मौत ने भी', 'नहीं दिया'] }, en: { face: 'Gloock', gold: 1, rows: ['The question', 'Death', 'refused', 'to answer'] }, de: { face: 'Gloock', gold: 0, rows: ['Der Tod', 'verweigert', 'die Antwort'] } };
let words, dur = story.parts[0].dur;
if (film) { // whole frames per piece, so picture and sound add up to the same length
  const w = {}; new Function('window', /<script>\s*(window\.PAGE = [\s\S]*?)<\/script>/.exec(readFileSync(join(HERE, key === 'hi' ? 'hindi.html' : 'west.html'), 'utf8'))[1])(w); const all = w.PAGE.words[key]; words = { question: all.question, offers: all.offers, clue: all.clue };
  let at = 0; const add = (kind, part, secs, more) => { const d = Math.round(secs * FPS) / FPS; pieces.push({ kind, part, at, dur: d, ...more }); at += d; };
  story.parts.forEach((p, i) => {
    if (i) add('card', i, 1.5, { label: all.part(i + 1) }); const c = p.lines.find((l) => l.choice);
    if (c) { const cut = Math.round((c.e + .1) * FPS) / FPS; add('play', i, cut, { from: 0 }); add('hold', i, 5, { from: cut }); add('play', i, p.dur - cut, { from: cut }); } else add('play', i, p.dur, { from: 0 });
  }); add('end', 4, 4); dur = at;
}
const open = async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => { throw e; }); await p.goto('file://' + join(HERE, 'make/reel.html')); await p.evaluate(([s, w, l, t]) => (w ? window.startFilm(s, w, l, t) : window.start(s)), [story, words, pieces, TITLE[key]]); return [b, p]; };
const grab = async (p, t) => Buffer.from((await p.evaluate(async (x) => { await window.at(x); return document.getElementById('c').toDataURL('image/jpeg', 0.93); }, t)).split(',')[1], 'base64');
if (flag === '--still') { const [b, p] = await open(); for (const t of list.split(',')) writeFileSync(join(out, `${key}-${t}.jpg`), await grab(p, +t)); await b.close(); process.exit(); }
const run = (args) => { const f = spawn('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: ['pipe', 'inherit', 'inherit'] }); f.done = new Promise((ok, no) => f.on('close', (c) => (c ? no(new Error('ffmpeg ' + c)) : ok()))); return f; };
const total = Math.round(dur * FPS), size = Math.ceil(total / N), bits = [];
await Promise.all(Array.from({ length: N }, async (_, k) => {
  const file = join(out, `${key}.${k}.mp4`); bits[k] = file; const [b, p] = await open(), f = run(['-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', ['film', 'clips'].includes(story.art) ? 'medium' : 'veryfast', '-crf', { film: '24', clips: '22' }[story.art] ?? '19', '-pix_fmt', 'yuv420p', '-threads', '1', file]);
  for (let i = k * size; i < Math.min(total, (k + 1) * size); i++) if (!f.stdin.write(await grab(p, i / FPS))) await new Promise((r) => f.stdin.once('drain', r));
  f.stdin.end(); await f.done; await b.close();
}));
writeFileSync(join(out, `${key}.txt`), bits.map((f) => `file '${f}'`).join('\n'));
if (film) { // about 29 MB whatever the length, small enough to sit beside the page
  const src = story.parts.flatMap((p) => ['-i', join(HERE, p.audio)]), kbps = Math.floor(29 * 8e3 / dur) - 128;
  const snd = pieces.map((s, i) => (s.kind === 'play' ? `[${s.part + 1}:a]aresample=44100,aformat=channel_layouts=stereo,atrim=${s.from}:${s.from + s.dur},asetpts=PTS-STARTPTS,apad=whole_dur=${s.dur}[a${i}]` : `anullsrc=r=44100:cl=stereo,atrim=0:${s.dur}[a${i}]`)).join(';') + ';' + pieces.map((_, i) => `[a${i}]`).join('') + `concat=n=${pieces.length}:v=0:a=1[a]`;
  const list = ['-f', 'concat', '-safe', '0', '-i', join(out, `${key}.txt`)], v = ['-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation', '-b:v', kbps + 'k', '-pix_fmt', 'yuv420p', '-passlogfile', join(out, key)];
  for (const a of [[...list, '-map', '0:v', ...v, '-pass', '1', '-f', 'null', '-'], [...list, ...src, '-filter_complex', snd, '-map', '0:v', '-map', '[a]', ...v, '-pass', '2', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', join(out, `nachiketa-${key}.mp4`)]]) { const f = run(a); f.stdin.end(); await f.done; }
  console.log(key, total, 'frames', dur.toFixed(1), 's'); process.exit();
}
const m = run(['-f', 'concat', '-safe', '0', '-i', join(out, `${key}.txt`), '-i', join(DIR, story.parts[0].audio), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', join(out, `${key}.mp4`)]); m.stdin.end(); await m.done; console.log(key, total, 'frames');
