import type { Now } from './types';
import { weekday } from './util';

const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
type Span = [number, number];
const mins = (h: string, m: string) => +h * 60 + +m;

/** Reads the common ways hours are written. Anything unusual gives null, because a wrong "open" sends people to a locked door. */
function parse(text: string): Span[][] | null {
  const week: Span[][] = DAYS.map(() => []);
  for (const rule of text.split(';').map((r) => r.trim()).filter(Boolean)) {
    const m = rule.match(/^((?:Mo|Tu|We|Th|Fr|Sa|Su)(?:[-, ]*(?:Mo|Tu|We|Th|Fr|Sa|Su))*)?\s*(24\/7|off|closed|[\d:,\s-]+)$/);
    if (!m) return null;
    let days = [0, 1, 2, 3, 4, 5, 6];
    if (m[1]) {
      days = [];
      for (const part of m[1].split(',').map((p) => p.trim()).filter(Boolean)) {
        const [a, b = a] = part.split('-').map((d) => DAYS.indexOf(d.trim()));
        if (a < 0 || b < 0) return null;
        for (let d = a; ; d = (d + 1) % 7) {
          days.push(d);
          if (d === b) break;
        }
      }
    }
    const spans: Span[] = [];
    if (m[2] === '24/7') spans.push([0, 1440]);
    else if (m[2] !== 'off' && m[2] !== 'closed')
      for (const s of m[2].split(',')) {
        const t = s.trim().match(/^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})$/);
        if (!t) return null;
        const from = mins(t[1], t[2]);
        const to = mins(t[3], t[4]);
        spans.push([from, to <= from ? to + 1440 : to]);
      }
    for (const d of days) week[d] = spans;
  }
  return week;
}
const clock = (m: number) => {
  const h = Math.floor((m % 1440) / 60);
  const mm = m % 60;
  return `${h % 12 || 12}${mm ? `:${String(mm).padStart(2, '0')}` : ''} ${h < 12 ? 'am' : 'pm'}`;
};

export type OpenState = { open: boolean; text: string };
/** null = hours not listed, or written in a way this cannot read. */
export function openState(hours: string | null | undefined, now: Now, minute = 0): OpenState | null {
  const week = hours ? parse(hours) : null;
  if (!week || week.every((d) => !d.length)) return null;
  const today = weekday(now.date);
  const at = now.hour * 60 + minute;
  const running = week[today].find(([a, b]) => at >= a && at < b) ?? week[(today + 6) % 7].map(([a, b]): Span => [a - 1440, b - 1440]).find(([, b]) => at < b && b > 0);
  if (running) return running[1] - running[0] >= 1440 ? { open: true, text: 'Open all day' } : { open: true, text: `Open until ${clock(running[1])}` };
  const later = week[today].map(([a]) => a).filter((a) => a > at).sort((a, b) => a - b)[0];
  return { open: false, text: later != null ? `Opens at ${clock(later)}` : 'Closed now' };
}
