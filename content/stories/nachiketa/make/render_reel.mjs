/* Renders reels to MP4:  node make/render_reel.mjs reel-a [--still 0,3,12]   (needs playwright and ffmpeg)
   Three browsers draw a third of the frames each; the MP4 lands in out/, which is not committed. */
import { Buffer } from 'node:buffer';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = join(dirname(fileURLToPath(import.meta.url)), '..'), [key, flag, list] = process.argv.slice(2), FPS = 30, N = 3, out = join(HERE, 'out'); mkdirSync(out, { recursive: true });
const window = {}; new Function('window', readFileSync(join(HERE, `story.${key}.js`), 'utf8'))(window); const story = window.STORIES[key];
const open = async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => { throw e; }); await p.goto('file://' + join(HERE, 'make/reel.html')); await p.evaluate((s) => window.start(s), story); return [b, p]; };
const grab = async (p, t) => Buffer.from((await p.evaluate((x) => { window.at(x); return document.getElementById('c').toDataURL('image/jpeg', 0.93); }, t)).split(',')[1], 'base64');
if (flag === '--still') { const [b, p] = await open(); for (const t of list.split(',')) writeFileSync(join(out, `${key}-${t}.jpg`), await grab(p, +t)); await b.close(); process.exit(); }
const run = (args) => { const f = spawn('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: ['pipe', 'inherit', 'inherit'] }); f.done = new Promise((ok, no) => f.on('close', (c) => (c ? no(new Error('ffmpeg ' + c)) : ok()))); return f; };
const total = Math.round(story.parts[0].dur * FPS), size = Math.ceil(total / N), bits = [];
await Promise.all(Array.from({ length: N }, async (_, k) => {
  const file = join(out, `${key}.${k}.mp4`); bits[k] = file; const [b, p] = await open(), f = run(['-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', '-threads', '1', file]);
  for (let i = k * size; i < Math.min(total, (k + 1) * size); i++) if (!f.stdin.write(await grab(p, i / FPS))) await new Promise((r) => f.stdin.once('drain', r));
  f.stdin.end(); await f.done; await b.close();
}));
writeFileSync(join(out, `${key}.txt`), bits.map((f) => `file '${f}'`).join('\n'));
const m = run(['-f', 'concat', '-safe', '0', '-i', join(out, `${key}.txt`), '-i', join(HERE, story.parts[0].audio), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', join(out, `${key}.mp4`)]); m.stdin.end(); await m.done; console.log(key, total, 'frames');
