// npm run backtest -- path/to/food_history.json   (no path = made-up sample history)
import { readFileSync } from 'node:fs';
import { sampleHistory } from '../src/data/sample';
import { backtest } from '../src/engine/backtest';
import { parseImport } from '../src/engine/importer';
import type { FoodState } from '../src/engine/types';

const file = process.argv[2];
const state: FoodState = { events: [], verdicts: [], comparisons: [], saved: [], prefs: { diet: 'none', home: null, flavourNudge: {} } };
if (file) {
  const r = parseImport(readFileSync(file, 'utf8'));
  if (!r.ok) throw new Error(r.error);
  state.events = r.events;
  state.verdicts = r.verdicts;
} else {
  console.log('No file given: using SAMPLE data. This says nothing about real accuracy.');
  state.events = sampleHistory('2027-01-01');
}
const r = backtest(state);
if (!r.ok) console.log(r.why);
else {
  const pc = (n: number) => `${n}/${r.tested} (${Math.round((n / r.tested) * 100)}%)`;
  console.log(`Real order was in the top 3\n  engine            ${pc(r.engine)}\n  most frequent     ${pc(r.baseline)}\n  possible (repeat) ${pc(r.repeatable)}`);
  console.log(r.engine > r.baseline ? 'Engine wins.' : r.engine === r.baseline ? 'A tie: the extra logic has not earned its place yet.' : 'Engine loses: simplify it.');
}
