/**
 * Every real image and sound the mandir uses, in one place.
 * Deity art: public-domain Raja Ravi Varma / Ravi Varma Press works (see assets/CREDITS.md).
 * A deity without a real image is not offered in the mandir: no letter-in-a-circle stand-ins.
 */
import type { Bi } from '@/lib/astro/names';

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
    name: { hi: 'शिव-पार्वती', en: 'Shiva–Parvati' },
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
    ashirvad: { line: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन', meaning: { hi: 'तुम्हारा अधिकार कर्म पर है, फल की चिंता मुझ पर छोड़ दो।', en: 'Yours is the action; leave the worry of the result to me.' } },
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
  ghanti: require('../../assets/sfx/ghanti.m4a'),
  bowl: require('../../assets/sfx/bowl.m4a'),
  aarti: require('../../assets/sfx/aarti-ghanta.m4a'),
  chime: require('../../assets/sfx/chime.m4a'),
} as const;
export type SfxName = keyof typeof SFX;
