import { cravingLabel } from './flavours';
import { YOU } from './people';
import { stricter } from './picks';
import type { Diet, Pick } from './types';

/**
 * One group, one deck. Everyone answers the same cards without seeing each other's
 * answers, so nobody just follows the loudest person.
 */
export type Vote = 'no' | 'yes' | 'love';
export type Member = { name: string; diet: Diet };
export type GroupSession = { id: string; date: string; when: string; members: Member[]; budget: number | null; cards: Pick[]; votes: Record<string, Record<string, Vote>>; seen: string[] };
/** What a past plan decided, and who had wanted something else. */
export type PastGroup = { id: string; date: string; members: string[]; restaurant: string; gaveWay: string[] };
export { YOU };
export const CARDS = 8;

/** The strictest need decides for the whole table. */
export const tableDiet = (members: Member[]): Diet => members.reduce<Diet>((d, m) => stricter(d, m.diet), 'none');
export const hasVoted = (s: GroupSession, name: string) => s.cards.every((c) => s.votes[name]?.[c.key]);

export type Ranked = { pick: Pick; yes: string[]; love: string[]; no: string[]; everyone: boolean };
export type GroupResult = { ranked: Ranked[]; voters: string[]; waiting: string[]; /** Whose earlier compromise settled this one. */ tieBreak: string[] };

/** People who did not get their way the last time they were in a group. */
export const owed = (names: string[], past: PastGroup[]) =>
  names.filter((n) => [...past].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? 1 : -1)).find((p) => p.members.includes(n))?.gaveWay.includes(n));

/**
 * Most people happy comes first. Between equals: a "really want", then whoever gave way
 * last time, then the host's own fit. A place nobody wanted never wins.
 */
export function result(s: GroupSession, past: PastGroup[] = []): GroupResult {
  const names = s.members.map((m) => m.name);
  const voters = names.filter((n) => hasVoted(s, n));
  const due = new Set(owed(voters, past));
  const rank = (boost: boolean) =>
    s.cards
      .map((pick) => {
        const by = (v: Vote[]) => voters.filter((n) => v.includes(s.votes[n][pick.key]));
        const yes = by(['yes', 'love']);
        const love = by(['love']);
        const weight = love.length * 0.5 + (boost ? yes.filter((n) => due.has(n)).length * 0.75 : 0);
        return { pick, yes, love, no: by(['no']), everyone: voters.length > 1 && yes.length === voters.length, weight };
      })
      .filter((r) => r.yes.length)
      .sort((a, b) => b.yes.length - a.yes.length || b.weight - a.weight || b.pick.score - a.pick.score);
  const ranked = rank(true);
  const moved = ranked[0] && rank(false)[0].pick.key !== ranked[0].pick.key;
  return {
    ranked: ranked.map(({ pick, yes, love, no, everyone }) => ({ pick, yes, love, no, everyone })), voters, waiting: names.filter((n) => !voters.includes(n)),
    tieBreak: moved ? ranked[0].yes.filter((n) => due.has(n)) : [],
  };
}

export const names = (xs: string[]) => (xs.length < 2 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);
const kind = (p: Pick) => (p.craving ? cravingLabel(p.craving) : null);

/** A plain message anyone can answer, so friends need neither the app nor a link. */
export const askText = (s: GroupSession) =>
  [`Where are we eating ${s.when}?`, '', ...s.cards.map((c, i) => `${i + 1}. ${c.title}${[kind(c), c.place?.area].some(Boolean) ? ` (${[kind(c), c.place?.area].filter(Boolean).join(', ')})` : ''}`), '', 'Reply with every number you would go to. The one most of us want wins.'].join('\n');
export const tellText = (s: GroupSession, r: Ranked) =>
  `We're going to ${r.pick.title}${r.pick.place?.area ? `, ${r.pick.place.area}` : ''} ${s.when}. ${r.everyone ? `All ${r.yes.length} of us said yes.` : `${r.yes.length} of ${r.yes.length + r.no.length} said yes.`}`;

/** Made-up answers for the made-up friends in the sample, so the flow can be tried alone. */
export const sampleVotes = (s: GroupSession, name: string): Record<string, Vote> =>
  Object.fromEntries(s.cards.map((c, i) => {
    let h = i * 7;
    for (const ch of name + c.key) h = (h * 31 + ch.charCodeAt(0)) % 9973;
    return [c.key, h % 10 < 1 ? 'love' : h % 10 < 6 ? 'yes' : 'no'];
  }));
