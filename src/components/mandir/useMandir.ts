import { useCallback } from 'react';

import { mandirDeity, MANDIR_DEITIES, WEEKDAY_DEITY, type MandirDeity } from '@/data/visuals';
import { dateKey } from '@/lib/astro/time';
import { useApp, type MandirGod } from '@/lib/store';

export const OFFERINGS = ['diya', 'phool', 'ghanti', 'aarti', 'pranam'] as const;
export type Offering = (typeof OFFERINGS)[number];

/** Resolved god for display: built-in art (with its mantra/blessing) or the user's own photo. */
export type ShownGod = { key: string; name: string; image: number | { uri: string }; focusY: number; deity: MandirDeity; own: boolean };

export function resolveGod(g: MandirGod, lang: 'hi' | 'en'): ShownGod {
  if (g.kind === 'art') {
    const d = mandirDeity(g.id) ?? MANDIR_DEITIES[0];
    return { key: `art:${d.id}`, name: d.name[lang], image: d.image, focusY: d.focusY, deity: d, own: false };
  }
  // Own photo: blessing comes from the closest built-in deity by name, else Hanuman ji (most chosen).
  const match = MANDIR_DEITIES.find((d) => g.name && (d.name.hi.includes(g.name) || d.name.en.toLowerCase().includes(g.name.toLowerCase()))) ?? MANDIR_DEITIES[0];
  return { key: `photo:${g.uri}`, name: g.name || (lang === 'hi' ? 'मेरे भगवान' : 'My God'), image: { uri: g.uri }, focusY: 0.3, deity: match, own: true };
}

export function useMandir() {
  const app = useApp();
  const { mandir, puja, city, lang, set, update } = app;
  const today = dateKey(new Date(), city.tz);
  const done: string[] = puja.last === today ? puja.today : [];
  const gods = mandir.gods.length ? mandir.gods : [{ kind: 'art', id: WEEKDAY_DEITY[new Date().getDay()] } as MandirGod];
  const index = Math.min(mandir.current, gods.length - 1);
  const shown = resolveGod(gods[index], lang);

  const offer = useCallback(
    (o: Offering) =>
      update((s) => {
        const t = dateKey(new Date(), city.tz);
        const list = s.puja.last === t ? s.puja.today : [];
        if (list.includes(o)) return {};
        const next = [...list, o];
        const completedNow = o === 'pranam';
        return { puja: { last: t, today: next, days: s.puja.days + (completedNow && !list.includes('pranam') ? 1 : 0) } };
      }),
    [update, city.tz],
  );

  const go = useCallback(
    (delta: number) => update((s) => ({ mandir: { ...s.mandir, current: (s.mandir.current + delta + Math.max(1, s.mandir.gods.length)) % Math.max(1, s.mandir.gods.length) } })),
    [update],
  );

  const nextOffering = OFFERINGS.find((o) => !done.includes(o)) ?? null;

  return { gods, index, shown, done, offer, go, nextOffering, set, mandir, puja, lang };
}
