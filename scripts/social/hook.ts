/**
 * Score hooks from the command line.
 *
 *   npm run social:hook -- "आज दिल्ली में राहु काल सुबह 8:26 से है"
 *   npm run social:hook -- hooks.txt          # one hook per line, ranked
 *   npm run social:hook -- --json hooks.txt
 */
import { existsSync, readFileSync } from 'node:fs';

import { formatPanel, rankHooks } from './hookcheck';

const args = process.argv.slice(2);
const json = args.includes('--json');
const rest = args.filter((a) => a !== '--json');
if (rest.length === 0) {
  console.error('Usage: npm run social:hook -- "hook text" [more hooks…] | hooks.txt [--json]');
  process.exit(1);
}
const hooks = rest.flatMap((a) =>
  existsSync(a) ? readFileSync(a, 'utf8').split('\n').map((l) => l.trim()).filter(Boolean) : [a],
);
const ranked = rankHooks(hooks);
if (json) console.log(JSON.stringify(ranked, null, 2));
else {
  console.log(ranked.map(formatPanel).join('\n\n'));
  console.log('\nAn uncalibrated heuristic: it checks rules, not views. A low score is a reason to look again; a high one is not a promise.');
}
