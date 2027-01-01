// Builds the whole app into one HTML file (preview/index.html) that runs from any address.
import { execSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const build = join(root, '.preview-build');
const BASE = '/__KBASE__';
rmSync(build, { recursive: true, force: true });
execSync(`npx expo export -p web --output-dir ${JSON.stringify(build)}`, { cwd: root, stdio: 'inherit', env: { ...process.env, KHAATA_PREVIEW: '1', CI: '1' } });
const page = readFileSync(join(build, 'index.html'), 'utf8');
// Expo may still split out a runtime chunk: join them in the order the page loads them.
const bundles = [...page.matchAll(/<script src="([^"]*_expo[^"]*)"[^>]*><\/script>/g)].map((m) => m[1].replace(BASE, ''));
const all = readdirSync(join(build, '_expo/static/js/web')).filter((f) => f.endsWith('.js'));
if (!bundles.length || bundles.length !== all.length) throw new Error(`Some code loads later and would be missing: ${all.join(', ')}`);
let js = bundles.map((f) => readFileSync(join(build, f), 'utf8')).join('\n;');
js = js.replace(new RegExp(`"${BASE}(/assets/[^"?]+\\.(ttf|png))[^"]*"`, 'g'), (_, path, ext) => `"data:${ext === 'ttf' ? 'font/ttf' : 'image/png'};base64,${readFileSync(join(build, path)).toString('base64')}"`);
const runtime = '(window.__KB||"")';
js = js.replaceAll(`\\"${BASE}\\"`, `\\""+${runtime}+"\\"`).replaceAll(`"${BASE}`, `${runtime}+"`);
if (js.includes(BASE)) throw new Error('Placeholder base path left in the bundle');
const start = `window.__KB=location.pathname.replace(/\\/[^/]*$/,"");try{history.replaceState(history.state,"",window.__KB+"/"+location.search+location.hash)}catch(e){}`;
const about = 'Khaata, a working preview of a phone app that remembers every meal out and every food order, and suggests where to eat next. Try it with made-up sample restaurants: answer a short quiz, see three picks for going out or ordering in, explore by flavour, and log a meal. Each suggestion shows a steel plate whose bowls are sized by flavour. Like a personal food diary crossed with a restaurant finder.';
const html = page
  .replace(/<link rel="icon"[^>]*>/, '')
  .replace('</title>', `</title><meta name="claude:search" content="${about}">`)
  .replace(/<script src="[^"]*_expo[^"]*"[^>]*><\/script>/g, '')
  .replace('</body>', () => `<script>${start}</script><script>${js.replaceAll('</script', '<\\/script')}</script></body>`);
if (html.includes(BASE) || html.includes('src="/_expo')) throw new Error('index.html still points at the root build');
mkdirSync(join(root, 'preview'), { recursive: true });
writeFileSync(join(root, 'preview/index.html'), html);
rmSync(build, { recursive: true, force: true });
