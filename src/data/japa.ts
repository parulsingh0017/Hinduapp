import type { Bi } from '@/lib/astro/names';

export type JapaMantra = { id: string; text: string; name: Bi; deityId: string };

export const JAPA_MANTRAS: JapaMantra[] = [
  { id: 'om-namah-shivaya', text: 'ॐ नमः शिवाय', name: { hi: 'पंचाक्षर मंत्र', en: 'Panchakshara' }, deityId: 'shiva' },
  { id: 'om-namo-bhagavate', text: 'ॐ नमो भगवते वासुदेवाय', name: { hi: 'द्वादशाक्षर मंत्र', en: 'Dvadashakshara' }, deityId: 'vishnu' },
  { id: 'hare-krishna', text: 'हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे\nहरे राम हरे राम राम राम हरे हरे', name: { hi: 'महामंत्र', en: 'Mahamantra' }, deityId: 'krishna' },
  { id: 'shri-ram', text: 'श्री राम जय राम जय जय राम', name: { hi: 'राम नाम', en: 'Ram naam' }, deityId: 'ram' },
  { id: 'om-gam', text: 'ॐ गं गणपतये नमः', name: { hi: 'गणपति मंत्र', en: 'Ganapati mantra' }, deityId: 'ganesha' },
  { id: 'om', text: 'ॐ', name: { hi: 'प्रणव', en: 'Pranava (Om)' }, deityId: 'shiva' },
];
