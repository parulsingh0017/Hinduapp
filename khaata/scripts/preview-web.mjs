// Builds the whole app into one HTML file (preview/index.html) that runs from any address.
import { execSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const build = join(root, '.preview-build');
const BASE = '/__KBASE__';
rmSync(build, { recursive: true, force: true });
execSync(`npx expo export -p web --output-dir ${JSON.stringify(build)}`, { cwd: root, stdio: 'inherit', env: { ...process.env, KHAATA_PREVIEW: '1', EXPO_PUBLIC_EXAMPLES: '1', CI: '1' } });
const page = readFileSync(join(build, 'index.html'), 'utf8');
// Expo may still split out a runtime chunk: join them in the order the page loads them.
const bundles = [...page.matchAll(/<script src="([^"]*_expo[^"]*)"[^>]*><\/script>/g)].map((m) => m[1].replace(BASE, ''));
const all = readdirSync(join(build, '_expo/static/js/web')).filter((f) => f.endsWith('.js'));
if (!bundles.length || bundles.length !== all.length) throw new Error(`Some code loads later and would be missing: ${all.join(', ')}`);
let js = bundles.map((f) => readFileSync(join(build, f), 'utf8')).join('\n;');
js = js.replace(new RegExp(`"${BASE}(/assets/[^"?]+\\.(ttf|png|webp))[^"]*"`, 'g'), (_, path, ext) => `"data:${{ ttf: 'font/ttf', png: 'image/png', webp: 'image/webp' }[ext]};base64,${readFileSync(join(build, path)).toString('base64')}"`);
const runtime = '(window.__KB||"")';
js = js.replaceAll(`\\"${BASE}\\"`, `\\""+${runtime}+"\\"`).replaceAll(`"${BASE}`, `${runtime}+"`);
if (js.includes(BASE)) throw new Error('Placeholder base path left in the bundle');
const start = `window.__KB=location.pathname.replace(/\\/[^/]*$/,"");try{history.replaceState(history.state,"",window.__KB+"/"+location.search+location.hash)}catch(e){}`;
const about = 'Khaata, a working preview of a phone app for finding where to eat in Bengaluru (Bangalore). Works like Tinder for restaurants: nope, like or super like about nine thousand real places, grouped by neighbourhood and food. People recommend places and dishes to each other, as on LinkedIn, and a shared like is a match. Also has group deciding, ordering in, date night and team lunch plans, and a food diary. The people shown are made-up examples.';
const html = page
  .replace(/<link rel="icon"[^>]*>/, '')
  .replace('</title>', `</title><meta name="claude:search" content="${about}">`)
  .replace(/<script src="[^"]*_expo[^"]*"[^>]*><\/script>/g, '')
  .replace('</body>', () => `<script>${start}</script><script>${js.replaceAll('</script', '<\\/script')}</script></body>`);
if (html.includes(BASE) || html.includes('src="/_expo')) throw new Error('index.html still points at the root build');
mkdirSync(join(root, 'preview'), { recursive: true });
writeFileSync(join(root, 'preview/index.html'), html);
rmSync(build, { recursive: true, force: true });
