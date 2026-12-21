/**
 * Every real image and sound the mandir uses, in one place.
 * Deity art: public-domain Raja Ravi Varma / Ravi Varma Press works (see assets/CREDITS.md).
 * A deity without a real image is not offered in the mandir: no letter-in-a-circle stand-ins.
 */
import type { Bi } from '@/lib/astro/names';

import { GEN_MURTIS, GEN_PORTRAITS, GEN_WALLPAPERS } from './generated-assets';
import { PHOTOS, photosFor } from './photos';

export type MandirDeity = {
  id: string;
  name: Bi;
  /** Bundled image (Metro asset id). */
  image: number;
  /** Where the face is, as a fraction of the image height: keeps it in view when cropped. */
  focusY: number;
  /** Mantra shown and said along with in rituals. */
  mantra: string;
  /** One line of blessing shown after puja. */
  ashirvad: { line: string; meaning: Bi };
  credit: string;
};

export const MANDIR_DEITIES: MandirDeity[] = [
  {
    id: 'hanuman',
    name: { hi: 'हनुमान जी', en: 'Hanuman ji' },
    image: require('../../assets/deities/hanuman.jpg'),
    focusY: 0.2,
    mantra: 'ॐ हं हनुमते नमः',
    ashirvad: { line: 'संकट कटै मिटै सब पीरा, जो सुमिरै हनुमत बलबीरा', meaning: { hi: 'जो हनुमान जी को याद करता है, उसके संकट कट जाते हैं और सारी पीड़ा मिट जाती है।', en: 'Whoever remembers Hanuman, mighty and brave, is freed of trouble and pain.' } },
    credit: 'Ravi Varma Press, 1910s · public domain',
  },
  {
    id: 'shiva',
    name: { hi: 'शिव जी', en: 'Shiva' },
    image: require('../../assets/deities/shiva.jpg'),
    focusY: 0.2,
    mantra: 'ॐ नमः शिवाय',
    ashirvad: { line: 'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्', meaning: { hi: 'हम तीन नेत्रों वाले शिव को पूजते हैं, जो जीवन को सुगंध और शक्ति से भरते हैं।', en: 'We worship the three-eyed Shiva, who fills life with fragrance and strength.' } },
    credit: 'Raja Ravi Varma, oleograph · public domain',
  },
  {
    id: 'ganesha',
    name: { hi: 'गणेश जी', en: 'Ganesha' },
    image: require('../../assets/deities/ganesha.jpg'),
    focusY: 0.3,
    mantra: 'ॐ गं गणपतये नमः',
    ashirvad: { line: 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ', meaning: { hi: 'हे गणेश, आपके तेज से मेरे हर काम के विघ्न दूर हों।', en: 'O Ganesha, radiant as a million suns, clear the obstacles from my path.' } },
    credit: 'Ravi Varma Press, c.1910 · public domain',
  },
  {
    id: 'lakshmi',
    name: { hi: 'लक्ष्मी माँ', en: 'Lakshmi Maa' },
    image: require('../../assets/deities/lakshmi.jpg'),
    focusY: 0.15,
    mantra: 'ॐ श्रीं महालक्ष्म्यै नमः',
    ashirvad: { line: 'या देवी सर्वभूतेषु लक्ष्मीरूपेण संस्थिता', meaning: { hi: 'जो देवी हर जीव में समृद्धि बनकर रहती हैं, उन्हें बार-बार प्रणाम।', en: 'To the goddess who lives in every being as abundance, again and again, pranam.' } },
    credit: 'Raja Ravi Varma, 1896 · public domain',
  },
  {
    id: 'krishna',
    name: { hi: 'कान्हा', en: 'Kanha' },
    image: require('../../assets/deities/krishna.jpg'),
    focusY: 0.2,
    mantra: 'हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे',
    ashirvad: { line: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन', meaning: { hi: 'तुम्हारा अधिकार केवल कर्म पर है, उसके फल पर कभी नहीं।', en: 'Your right is to the action alone, never to its fruits.' } },
    credit: 'Raja Ravi Varma, Yashoda and Krishna · public domain',
  },
  {
    id: 'ram',
    name: { hi: 'श्री राम', en: 'Shri Ram' },
    image: require('../../assets/deities/ram.jpg'),
    focusY: 0.25,
    mantra: 'श्री राम जय राम जय जय राम',
    ashirvad: { line: 'मंगल भवन अमंगल हारी', meaning: { hi: 'राम मंगल के घर हैं और हर अशुभ को हर लेते हैं।', en: 'Ram is the home of all good and takes away all that is ill.' } },
    credit: 'Raja Ravi Varma, Rama and Varuna · public domain',
  },
  {
    id: 'saraswati',
    name: { hi: 'सरस्वती माँ', en: 'Saraswati Maa' },
    image: require('../../assets/deities/saraswati.jpg'),
    focusY: 0.2,
    mantra: 'ॐ ऐं सरस्वत्यै नमः',
    ashirvad: { line: 'या कुन्देन्दुतुषारहारधवला', meaning: { hi: 'उज्ज्वल माँ सरस्वती मेरी बुद्धि को निर्मल और मन को शांत रखें।', en: 'May the radiant Saraswati keep my mind clear and calm.' } },
    credit: 'Raja Ravi Varma, oleograph · public domain',
  },
  {
    id: 'kartikeya',
    name: { hi: 'कार्तिकेय', en: 'Kartikeya' },
    image: require('../../assets/deities/kartikeya.jpg'),
    focusY: 0.18,
    mantra: 'ॐ शरवणभवाय नमः',
    ashirvad: { line: 'ॐ शरवणभवाय नमः', meaning: { hi: 'साहस और विजय के देव आपके हर संघर्ष में साथ हों।', en: 'May the lord of courage and victory stand with you in every struggle.' } },
    credit: 'Raja Ravi Varma, Murugan · public domain',
  },
];

export const mandirDeity = (id: string) => MANDIR_DEITIES.find((d) => d.id === id);

/** Weekday (0 = Sunday) → deity traditionally worshipped, restricted to those with real art. */
export const WEEKDAY_DEITY: Record<number, string> = { 0: 'ram', 1: 'shiva', 2: 'hanuman', 3: 'ganesha', 4: 'saraswati', 5: 'lakshmi', 6: 'hanuman' };

export const SFX = {
  ghanti: require('../../assets/sfx/ghanti.mp3'),
  bowl: require('../../assets/sfx/bowl.mp3'),
  jal: require('../../assets/sfx/jal.mp3'),
  aarti: require('../../assets/sfx/aarti-ghanta.mp3'),
  chime: require('../../assets/sfx/chime.mp3'),
} as const;
export type SfxName = keyof typeof SFX;

/** Public-domain paintings beyond the main portrait, for variety on cards and wallpapers. */
export const ART = {
  shivaGanga: require('../../assets/art/shiva-ganga.jpg') as number,
  hanumanSanjeevani: require('../../assets/art/hanuman-sanjeevani.jpg') as number,
  hanumanRam: require('../../assets/art/hanuman-ram.jpg') as number,
  krishnaYashoda: require('../../assets/art/krishna-yashoda.jpg') as number,
  radhaKrishna: require('../../assets/art/radha-krishna.jpg') as number,
  krishnaEnvoy: require('../../assets/art/krishna-envoy.jpg') as number,
  krishnaGovardhan: require('../../assets/art/krishna-govardhan.jpg') as number,
  ramVaruna: require('../../assets/art/ram-varuna.jpg') as number,
  ganeshaRiddhiSiddhi: require('../../assets/art/ganesha-riddhi-siddhi.jpg') as number,
};

/** Every picture we hold for a deity, modern murti photos first, then the old paintings, each with its crop anchor. */
export function deityImages(id: string): { src: number; focus: number }[] {
  const d = mandirDeity(id);
  const extra: Record<string, number[]> = {
    shiva: [ART.shivaGanga],
    hanuman: [ART.hanumanRam],
    krishna: [ART.radhaKrishna, ART.krishnaYashoda, ART.krishnaEnvoy, ART.krishnaGovardhan],
    ram: [ART.ramVaruna, ART.hanumanRam],
  };
  const modern = [
    ...(GEN_PORTRAITS[id] ? [{ src: GEN_PORTRAITS[id], focus: 0.2 }] : []),
    ...photosFor(id)
      .filter((p) => !p.cutout)
      .map((p) => ({ src: p.src, focus: p.focus })),
  ];
  // the old paintings only stand in until a God has a modern picture
  if (modern.length) return modern;
  return [...(d ? [{ src: d.image, focus: d.focusY }] : []), ...(extra[id] ?? []).map((src) => ({ src, focus: 0.25 }))];
}

/** The same pictures, sources only. */
export function deityPaintings(id: string): number[] {
  return deityImages(id).map((x) => x.src);
}

export type Wallpaper = { id: string; deityId: string | null; src: number; focus: number };

const TEMPLE_RENDERS = [
  require('../../assets/icons3d/card-epuja-shiv.png') as number,
  require('../../assets/icons3d/card-aarti.png') as number,
];

/** Every picture worth putting on a phone: each deity painting once, then the temple renders. */
export function wallpaperList(): Wallpaper[] {
  const out: Wallpaper[] = [];
  for (const [id, list] of Object.entries(GEN_WALLPAPERS)) list.forEach((src, i) => out.push({ id: `${id}-w${i}`, deityId: id, src, focus: 0.5 }));
  const ids = [...new Set([...MANDIR_DEITIES.map((d) => d.id), ...PHOTOS.map((p) => p.deityId), ...Object.keys(GEN_PORTRAITS)])];
  for (const id of ids) {
    deityImages(id).forEach((img, i) => out.push({ id: `${id}-${i}`, deityId: id, src: img.src, focus: img.focus }));
  }
  TEMPLE_RENDERS.forEach((src, i) => out.push({ id: `mandir-${i}`, deityId: null, src, focus: 0.5 }));
  return out;
}

export const wallpaperById = (id: string) => wallpaperList().find((w) => w.id === id);

/** The picture to stand on the 3D altar: a commissioned murti cut-out, else a whole-murti photo, else the portrait. */
export function altarImage(id: string): number | undefined {
  return GEN_MURTIS[id] ?? photosFor(id).find((p) => p.altar)?.src ?? GEN_PORTRAITS[id] ?? mandirDeity(id)?.image;
}

/** True when the altar picture is a transparent murti cut-out (shown without a frame). */
export const altarIsCutout = (id: string) => !!GEN_MURTIS[id] || !!photosFor(id).find((p) => p.altar)?.cutout;
