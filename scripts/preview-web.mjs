// Builds a web preview that can be served from any folder (for example a
// claude.ai artifact page), not only from the site root.
//
//   npm run preview:web            -> writes ./preview-web/
//
// Expo's web export assumes it is served at "/", keeps its bundle under
// "_expo/" and writes absolute asset paths. This script builds with a
// placeholder base path (see app.config.js), then rewrites the placeholder so
// the page works out its own folder at run time, and moves the bundle to the
// top level as app.js.
import { execSync } from 'node:child_process';
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const build = join(root, '.preview-build');
const out = resolve(process.argv[2] ?? join(root, 'preview-web'));
const BASE = '/__SKBASE__';

rmSync(build, { recursive: true, force: true });
execSync(`npx expo export -p web --output-dir ${JSON.stringify(build)}`, {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, SANKALP_PREVIEW: '1', CI: '1' },
});

const jsDir = join(build, '_expo/static/js/web');
const bundles = readdirSync(jsDir).filter((f) => f.endsWith('.js'));
const entry = bundles.find((f) => f.startsWith('entry-'));
if (!entry) throw new Error(`no entry bundle among ${bundles.join(', ')}`);
// lazily loaded chunks (dynamic imports) move to the top level too; their paths are rewritten below
const chunks = bundles.filter((f) => f !== entry);
const relocate = (code) => chunks.reduce((c, f) => c.replaceAll(`/_expo/static/js/web/${f}`, `/${f}`), code);

let js = relocate(readFileSync(join(jsDir, entry), 'utf8'));
const runtimeBase = '(window.__SKB||"")';
// Inside the embedded manifest the placeholder sits in a double-quoted JSON string.
js = js.replaceAll(`\\"${BASE}\\"`, `\\""+${runtimeBase}+"\\"`);
// Everywhere else it opens a string literal: "/__SKBASE__/assets/..." or "/__SKBASE__".
js = js.replaceAll(`"${BASE}`, `${runtimeBase}+"`);
if (js.includes(BASE)) throw new Error('placeholder base path left in bundle');

rmSync(out, { recursive: true, force: true });
cpSync(join(build, 'assets'), join(out, 'assets'), { recursive: true });
if (existsSync(join(build, 'favicon.ico'))) cpSync(join(build, 'favicon.ico'), join(out, 'favicon.ico'));
writeFileSync(join(out, 'app.js'), js);
for (const f of chunks) {
  let c = relocate(readFileSync(join(jsDir, f), 'utf8'));
  c = c.replaceAll(`\\"${BASE}\\"`, `\\""+${runtimeBase}+"\\"`).replaceAll(`"${BASE}`, `${runtimeBase}+"`);
  writeFileSync(join(out, f), c);
}

const html = readFileSync(join(build, 'index.html'), 'utf8')
  .replace(
    /<link rel="icon"[^>]*>/,
    // Phones show no scrollbars; on a desktop browser they would narrow the layout.
    '<link rel="icon" href="./favicon.ico"/><style>*{scrollbar-width:none}*::-webkit-scrollbar{display:none}</style>',
  )
  .replace(
    /<script src="[^"]*_expo[^"]*"[^>]*><\/script>/,
    // The folder the page is served from, without a trailing slash. The file
    // name is dropped from the address so the router starts at its home screen.
    `<script>window.__SKB=location.pathname.replace(/\\/[^/]*$/,"");` +
      `try{history.replaceState(history.state,"",window.__SKB+"/"+location.search+location.hash)}catch(e){}</script>\n  <script src="./app.js" defer></script>`,
  );
if (html.includes(BASE) || html.includes('_expo')) throw new Error('index.html still points at the root build');
writeFileSync(join(out, 'app.html'), html);

// index.html shows the app at phone size on a wide screen and full screen on a
// phone. The app runs in its own frame so its window really is phone-sized.
writeFileSync(
  join(out, 'index.html'),
  `<!doctype html>
<html lang="hi">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Sankalp: mandir app preview</title>
<meta name="claude:search" content="Sankalp Hindu devotional app web preview: home mandir with diya, flowers, bell, aarti, bhajans, panchang" />
<link rel="icon" href="./favicon.ico" />
<style>
  html, body { margin: 0; height: 100%; background: #120806; }
  body { display: flex; align-items: center; justify-content: center; }
  iframe { display: block; border: 0; width: 390px; height: min(844px, calc(100vh - 32px));
    border-radius: 28px; box-shadow: 0 0 0 1px #3a2218, 0 24px 80px rgba(0,0,0,.6); background: #120806; }
  #loading { position: fixed; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px;
    background: #140806; color: #F6E6CF; font: 17px system-ui, sans-serif; transition: opacity .5s; z-index: 5; }
  #loading .om { font-size: 84px; color: #F3C776; text-shadow: 0 0 28px rgba(255,190,90,.7); animation: glow 1.6s ease-in-out infinite; }
  #loading.gone { opacity: 0; pointer-events: none; }
  @keyframes glow { 50% { opacity: .55; transform: scale(.96); } }
  #again { position: fixed; top: 16px; left: 16px; font: 15px system-ui, sans-serif; color: #F3C776;
    background: #2a140b; border: 1px solid #5a3420; border-radius: 999px; padding: 10px 16px; cursor: pointer; }
  @media (max-width: 520px), (max-height: 560px) {
    iframe { width: 100vw; height: 100vh; border-radius: 0; box-shadow: none; }
    #again { display: none; }
  }
</style>
</head>
<body>
<button id="again" type="button">↺ शुरू से / Start over</button>
<iframe src="./app.html" title="Sankalp" allow="autoplay; fullscreen"></iframe>
<div id="loading"><div class="om">ॐ</div><div>संकल्प खुल रहा है…</div><div style="font-size:13px;opacity:.6">Sankalp is opening</div></div>
<script>
  // the app is a few MB: show a calm loading screen until its frame has started, never a blank page
  (function () {
    var f = document.querySelector('iframe'), l = document.getElementById('loading');
    function done() { setTimeout(function () { l.classList.add('gone'); }, 600); }
    f.addEventListener('load', done);
    setTimeout(done, 20000);
  })();
</script>
<script>
  // Clears what the app remembers and opens it fresh at the God picker.
  document.getElementById('again').onclick = function () {
    try { localStorage.clear(); } catch (e) {}
    document.querySelector('iframe').src = './app.html?' + Date.now();
  };
</script>
</body>
</html>
`,
);
rmSync(build, { recursive: true, force: true });
console.log(`preview written to ${out}`);
