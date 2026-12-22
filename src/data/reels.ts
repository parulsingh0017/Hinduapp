import type { Bi } from '@/lib/astro/names';

import { REELS } from './reels.generated';

/** A finished vertical reel (the Instagram video), played inside the app. */
export type Reel = { id: string; deity: string; title: Bi; katha?: string; video: number };

export { REELS };
export const reelById = (id: string) => REELS.find((r) => r.id === id);
