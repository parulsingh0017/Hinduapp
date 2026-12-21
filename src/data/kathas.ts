import type { Bi } from '@/lib/astro/names';

import { KATHAS } from './kathas.generated';

/** One line of a katha: narrated text (with its gold key word) or a child's question in a bubble. */
export type KathaBeat = { t: number; text?: string; key?: string; bubble?: string };

export type Katha = {
  id: string;
  deity: string;
  title: Bi;
  source: Bi;
  ask: Bi;
  beats: KathaBeat[];
  duration: number;
  audio: number;
};

export { KATHAS };

export const kathaById = (id: string) => KATHAS.find((k) => k.id === id);

/** Tonight's story: one per day, in turn. */
export function kathaForDay(dayIndex: number): Katha | undefined {
  return KATHAS.length ? KATHAS[((dayIndex % KATHAS.length) + KATHAS.length) % KATHAS.length] : undefined;
}

/** The beat being spoken at `t` seconds. */
export function beatAt(k: Katha, t: number): number {
  let i = 0;
  while (i + 1 < k.beats.length && k.beats[i + 1].t <= t + 0.05) i++;
  return i;
}
