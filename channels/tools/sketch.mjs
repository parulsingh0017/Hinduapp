#!/usr/bin/env node
/**
 * Screenshot an episode's sketch.html once per key: the hand-drawn layouts that imagine.py paints over
 * (img2img), so the anatomy comes from our drawing and only the texture from the image model.
 *
 *   node channels/tools/sketch.mjs <episode dir> w4 w6 w8 ...   → <episode>/out/sketch/<key>.png (768×1344)
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const ep = path.resolve(process.argv[2]);
const keys = process.argv.slice(3);
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg" };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const ENGINE = process.env.EXPLAINER_ROOT || path.resolve(ROOT, "..", "..", "explainer-video");
  const f = u.startsWith("/channels/") ? path.join(ROOT, u.slice("/channels/".length))
    : (u.startsWith("/core/") || u.startsWith("/node_modules/")) ? path.join(ENGINE, u) : path.join(ep, u);
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
}).listen(0);
const port = server.address().port;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 768, height: 1344 } });
page.on("pageerror", (e) => console.error("page error:", e.message));
fs.mkdirSync(path.join(ep, "out", "sketch"), { recursive: true });
for (const k of keys) {
  await page.goto(`http://localhost:${port}/sketch.html?k=${k}`);
  await page.waitForFunction(() => window.DONE === true, null, { timeout: 15000 });
  await page.screenshot({ path: path.join(ep, "out", "sketch", `${k}.png`) });
  console.log("sketch", k);
}
await browser.close(); server.close();
