#!/usr/bin/env node
/**
 * Render one episode to a 1080×1920 MP4.
 *
 *   node channels/tools/build.mjs channels/nau-mahine/episodes/01-ungliyan [--stills 2,9,20] [--fps 30]
 *
 * Needs:
 *   - EXPLAINER_ROOT: a checkout of doorlessai/explainer-video (MIT) with `npm install` done;
 *     default ../explainer-video next to this repo;
 *   - TTS_PYTHON: a Python with numpy and scipy, used by the engine's mixer (the narration venv has both);
 *   - <episode>/out/voice.wav and timeline.json, from narrate.py.
 *
 * The page is served with these mounts:
 *   - /core/, /node_modules/: the engine;
 *   - /channels/: this folder;
 *   - /ep/: the episode.
 * Each frame is window.seekTo(i / fps), screenshotted, then encoded with ffmpeg.
 *
 * Audio: the engine's mix_master.py lays its procedural Foley at each beat's `sfx` and a quiet music bed
 * (`bgm` in script.json) under the voice, ducks the bed while the voice speaks, and masters to -14 LUFS.
 *
 * --stills t1,t2,...: write only those frames as PNGs, to check the look before a full render.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CHANNELS = path.resolve(HERE, "..");
const ROOT = path.resolve(process.env.EXPLAINER_ROOT || path.resolve(CHANNELS, "../../explainer-video"));
const PY = process.env.TTS_PYTHON || "/home/user/tts-venv/bin/python";
const args = process.argv.slice(2);
const ep = path.resolve(args.find((a) => !a.startsWith("--") && !/^[\d.,]+$/.test(a)));
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const fps = Number(opt("--fps", 30));
const stills = opt("--stills", null);
const out = path.join(ep, "out");
const name = path.basename(path.dirname(path.dirname(ep))) + "-" + path.basename(ep);

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".woff2": "font/woff2", ".png": "image/png", ".wav": "audio/wav" };
const mounts = [["/core/", path.join(ROOT, "core")], ["/node_modules/", path.join(ROOT, "node_modules")], ["/channels/", CHANNELS], ["/ep/", ep]];
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  for (const [prefix, dir] of mounts) {
    if (!p.startsWith(prefix)) continue;
    const file = path.resolve(dir, p.slice(prefix.length));
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) break;
    res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
    return fs.createReadStream(file).pipe(res);
  }
  res.writeHead(404); res.end("not found");
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

const { launchHeadlessBrowser } = await import(path.join(ROOT, "core/render/browser.mjs"));
const browser = await launchHeadlessBrowser();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && !/favicon|404/.test(m.text()) && errors.push(m.text()));
page.on("response", (r) => r.status() >= 400 && !r.url().endsWith("favicon.ico") && errors.push(`${r.status()} ${r.url()}`));
await page.goto(`${base}/ep/index.html?aspect=9:16&capture=1`, { waitUntil: "networkidle" });
await page.waitForFunction(() => window.READY === true, null, { timeout: 30000 }).catch((e) => { console.error(errors.join("\n") || e.message); process.exit(1); });
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
const meta = await page.evaluate(() => ({ duration: window.DUR, events: window.EVENTS || [], bgm: window.BGM || "minimal_pad", bgmGain: window.BGM_GAIN || 0.2 }));
fs.mkdirSync(out, { recursive: true });

async function grab(t, file, type = "jpeg") {
  await page.evaluate((tt) => window.seekTo(tt), t);
  await page.screenshot({ path: file, type, ...(type === "jpeg" ? { quality: 93 } : {}) });
}

if (stills) {
  const dir = path.join(out, "stills");
  fs.mkdirSync(dir, { recursive: true });
  for (const t of stills.split(",").map(Number)) await grab(t, path.join(dir, `t${t.toFixed(1).padStart(5, "0")}.png`), "png");
  if (errors.length) console.error(errors.join("\n"));
  console.log(`stills → ${dir}`);
} else {
  const frames = path.join(out, "frames");
  fs.rmSync(frames, { recursive: true, force: true });
  fs.mkdirSync(frames, { recursive: true });
  const total = Math.ceil(meta.duration * fps);
  const t0 = Date.now();
  for (let i = 0; i < total; i++) {
    await grab(i / fps, path.join(frames, `${String(i).padStart(5, "0")}.jpg`));
    if (i % 150 === 0) process.stdout.write(`\rframes ${i}/${total} ${Math.round((Date.now() - t0) / 1000)}s`);
  }
  process.stdout.write(`\rframes ${total}/${total}\n`);
  if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
  fs.writeFileSync(path.join(out, "events.json"), JSON.stringify(meta.events));
  execFileSync(PY, [path.join(ROOT, "core/audio/mix_master.py"), "--duration", String(meta.duration), "--bgm", meta.bgm,
    "--bgm-gain", String(meta.bgmGain), "--events-json", path.join(out, "events.json"), "--voice", path.join(out, "voice.wav"),
    "--out", path.join(out, "mix.wav")], { stdio: "inherit", cwd: path.join(ROOT, "core/audio") });
  const mp4 = path.join(out, `${name}.mp4`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(fps), "-i", path.join(frames, "%05d.jpg"), "-i", path.join(out, "mix.wav"),
    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-profile:v", "high",
    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", mp4], { stdio: "inherit" });
  fs.rmSync(frames, { recursive: true, force: true });
  console.log(`✓ ${mp4}`);
}
await browser.close();
server.close();
process.exit(0);
