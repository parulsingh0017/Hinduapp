import type { Bi } from '@/lib/astro/names';

/** A spoken instruction. `at` is seconds from the start; negative = before the end. */
export type Cue = { at: number; text: Bi };

/** One step of a paced breath. `scale` is the size the guide circle moves to. */
export type BreathPhase = { label: Bi; secs: number; scale: number };

export type Meditation = {
  id: string;
  title: Bi;
  about: Bi;
  tags: Bi[];
  level: Bi;
  durations: number[];
  defaultMinutes: number;
  /** Spoken guidance; empty for silent sessions. */
  cues: Cue[];
  /** Gentle reminders spoken every `every` seconds through the middle part. */
  reminders?: { every: number; texts: Bi[] };
  breath?: BreathPhase[];
  /** Bell every N minutes (silent sessions). */
  intervalBell?: number;
  visual: 'aura' | 'breath' | 'flame';
  colors: [string, string, string];
};

const BEGIN: Bi = { hi: 'आराम से बैठ जाइए। रीढ़ सीधी, कंधे ढीले। धीरे से आँखें बंद कीजिए।', en: 'Sit comfortably. Spine upright, shoulders soft. Gently close your eyes.' };
const THREE_BREATHS: Bi = { hi: 'तीन गहरी साँसें लीजिए। नाक से भरिए, मुँह से धीरे से छोड़िए।', en: 'Take three deep breaths. Fill through the nose, let go slowly through the mouth.' };
const RETURN: Bi = { hi: 'धीरे-धीरे अपने आसपास की आवाज़ों पर ध्यान लाइए। उँगलियाँ हिलाइए, और जब तैयार हों, आँखें खोलिए।', en: 'Slowly bring your attention to the sounds around you. Move your fingers, and when you are ready, open your eyes.' };
const SHANTI: Bi = { hi: 'ॐ शान्तिः शान्तिः शान्तिः', en: 'Om shanti, shanti, shanti.' };

const WANDER: Bi[] = [
  { hi: 'मन भटके तो कोई बात नहीं। प्यार से उसे वापस साँस पर ले आइए।', en: 'If the mind wanders, that is fine. Kindly bring it back to the breath.' },
  { hi: 'साँस को बदलिए नहीं, बस देखिए।', en: 'Don’t change the breath; just watch it.' },
  { hi: 'हर साँस के साथ शरीर थोड़ा और ढीला हो रहा है।', en: 'With every breath the body softens a little more.' },
];

export const MEDITATIONS: Meditation[] = [
  {
    id: 'shanti',
    title: { hi: 'शांति ध्यान', en: 'Shanti Dhyana' },
    about: {
      hi: 'यह कोमल निर्देशित ध्यान तनाव को नरम करने, गहरी साँस लेने और मन की शांत अवस्था में लौटने में मदद करता है।',
      en: 'A gentle guided practice to soften tension, deepen the breath and return to a quiet mind.',
    },
    tags: [{ hi: 'तनाव', en: 'Stress' }, { hi: 'चिंता', en: 'Anxiety' }, { hi: 'निर्देशित', en: 'Guided' }],
    level: { hi: 'शुरुआती', en: 'Beginner' },
    durations: [5, 10, 15, 20],
    defaultMinutes: 10,
    cues: [
      { at: 2, text: BEGIN },
      { at: 14, text: THREE_BREATHS },
      { at: 40, text: { hi: 'अब ध्यान माथे पर लाइए। भौंहों के बीच की जगह को ढीला छोड़िए।', en: 'Bring your attention to the forehead. Let the space between the eyebrows soften.' } },
      { at: 62, text: { hi: 'जबड़ा ढीला। जीभ को आराम से रहने दीजिए।', en: 'Release the jaw. Let the tongue rest.' } },
      { at: 84, text: { hi: 'कंधे नीचे, गर्दन हल्की। हर साँस के साथ बोझ उतरता जा रहा है।', en: 'Shoulders down, neck light. With each breath the weight lifts.' } },
      { at: 108, text: { hi: 'अब छाती और पेट। साँस आती है, पेट फूलता है; साँस जाती है, पेट सिकुड़ता है।', en: 'Now the chest and belly. Breath comes in, the belly rises; breath goes out, it falls.' } },
      { at: 134, text: { hi: 'पैरों तक ध्यान ले जाइए। धरती से जुड़ाव महसूस कीजिए।', en: 'Take your attention down to the legs. Feel your connection to the ground.' } },
      { at: 160, text: { hi: 'अब बस बैठिए। साँस को आते-जाते देखिए।', en: 'Now simply sit. Watch the breath come and go.' } },
      { at: -45, text: RETURN },
      { at: -12, text: SHANTI },
    ],
    reminders: { every: 75, texts: WANDER },
    visual: 'aura',
    colors: ['#1E4E8C', '#2D3E8F', '#5A4B9E'],
  },
  {
    id: 'shvasa',
    title: { hi: 'श्वास जागरूकता', en: 'Breath awareness' },
    about: {
      hi: 'साँसों की गिनती से मन को एक जगह टिकाना। एकाग्रता के लिए सबसे सरल अभ्यास।',
      en: 'Counting breaths to settle the mind in one place. The simplest practice for focus.',
    },
    tags: [{ hi: 'एकाग्रता', en: 'Focus' }, { hi: 'तनाव', en: 'Stress' }],
    level: { hi: 'शुरुआती', en: 'Beginner' },
    durations: [5, 10, 15, 20],
    defaultMinutes: 10,
    cues: [
      { at: 2, text: BEGIN },
      { at: 14, text: { hi: 'नाक के छिद्रों पर साँस की ठंडक और गर्माहट महसूस कीजिए।', en: 'Feel the coolness and warmth of the breath at the nostrils.' } },
      { at: 34, text: { hi: 'हर छोड़ी गई साँस को मन में गिनिए: एक, दो… दस तक। फिर एक से शुरू कीजिए।', en: 'Count each out-breath silently: one, two… up to ten. Then begin again at one.' } },
      { at: 60, text: { hi: 'गिनती छूट जाए तो कोई बात नहीं। फिर से एक।', en: 'If you lose count, no matter. Start again at one.' } },
      { at: -40, text: RETURN },
      { at: -10, text: SHANTI },
    ],
    reminders: { every: 90, texts: WANDER },
    visual: 'aura',
    colors: ['#0F5E6E', '#1B4F72', '#2E3C7A'],
  },
  {
    id: 'anulom-vilom',
    title: { hi: 'अनुलोम-विलोम', en: 'Anulom Vilom' },
    about: {
      hi: 'नाड़ी शोधन प्राणायाम: एक नासिका से साँस लेना, दूसरी से छोड़ना। स्क्रीन पर गोला आपकी लय बताएगा।',
      en: 'Nadi shodhana pranayama: breathe in through one nostril, out through the other. The circle keeps the rhythm.',
    },
    tags: [{ hi: 'प्राणायाम', en: 'Pranayama' }, { hi: 'संतुलन', en: 'Balance' }],
    level: { hi: 'शुरुआती', en: 'Beginner' },
    durations: [5, 10, 15],
    defaultMinutes: 5,
    cues: [
      { at: 2, text: BEGIN },
      { at: 12, text: { hi: 'दाएँ हाथ के अँगूठे से दायाँ नासिका-छिद्र बंद कीजिए, अनामिका से बायाँ। गोले के साथ चलिए।', en: 'Use the right thumb to close the right nostril and the ring finger for the left. Follow the circle.' } },
      { at: -30, text: { hi: 'हाथ नीचे रखिए। सामान्य साँस लीजिए।', en: 'Rest the hand down. Breathe normally.' } },
      { at: -10, text: SHANTI },
    ],
    breath: [
      { label: { hi: 'बाएँ से साँस लें', en: 'In through the left' }, secs: 4, scale: 1 },
      { label: { hi: 'दाएँ से छोड़ें', en: 'Out through the right' }, secs: 6, scale: 0.55 },
      { label: { hi: 'दाएँ से साँस लें', en: 'In through the right' }, secs: 4, scale: 1 },
      { label: { hi: 'बाएँ से छोड़ें', en: 'Out through the left' }, secs: 6, scale: 0.55 },
    ],
    visual: 'breath',
    colors: ['#16614F', '#1D5A6E', '#25476E'],
  },
  {
    id: 'bhramari',
    title: { hi: 'भ्रामरी', en: 'Bhramari' },
    about: {
      hi: 'भ्रमर (भौंरे) की गुंजन वाली साँस। छोड़ते समय होंठ बंद रखकर "म्म्म" गुनगुनाएँ। मन तुरंत शांत होता है।',
      en: 'The humming-bee breath. Hum "mmm" with lips closed as you breathe out. It quiets the mind quickly.',
    },
    tags: [{ hi: 'प्राणायाम', en: 'Pranayama' }, { hi: 'नींद', en: 'Sleep' }],
    level: { hi: 'शुरुआती', en: 'Beginner' },
    durations: [5, 10],
    defaultMinutes: 5,
    cues: [
      { at: 2, text: BEGIN },
      { at: 12, text: { hi: 'चाहें तो तर्जनी से कानों के ढक्कन हल्के से दबाइए। साँस भरिए, फिर गुनगुनाते हुए छोड़िए।', en: 'If you like, press the ear flaps gently with your index fingers. Breathe in, then hum as you breathe out.' } },
      { at: -25, text: { hi: 'अब गुनगुनाना छोड़िए और कंपन की शांति को महसूस कीजिए।', en: 'Let the humming go and feel the stillness after the vibration.' } },
      { at: -8, text: SHANTI },
    ],
    breath: [
      { label: { hi: 'साँस भरें', en: 'Breathe in' }, secs: 4, scale: 1 },
      { label: { hi: 'म्म्म… गुनगुनाएँ', en: 'Hmmm… hum' }, secs: 8, scale: 0.55 },
    ],
    visual: 'breath',
    colors: ['#4A2C7A', '#3B2E6E', '#23315F'],
  },
  {
    id: 'om-dhyana',
    title: { hi: 'ॐ ध्यान', en: 'Om meditation' },
    about: {
      hi: 'लंबी साँस भरें और "ओ…म्" का उच्चारण करें: पहले "ओ" की गूँज छाती में, फिर "म्" का कंपन सिर में।',
      en: 'Breathe in deeply and chant "O…m": first the "O" resonating in the chest, then the "m" humming in the head.',
    },
    tags: [{ hi: 'मंत्र', en: 'Mantra' }, { hi: 'एकाग्रता', en: 'Focus' }],
    level: { hi: 'सभी', en: 'All levels' },
    durations: [5, 10, 15],
    defaultMinutes: 5,
    cues: [
      { at: 2, text: BEGIN },
      { at: 12, text: { hi: 'गोले के बड़े होने पर साँस भरिए; छोटा होते समय ॐ बोलिए। "ओ" लंबा, "म्" उससे भी लंबा।', en: 'Breathe in as the circle grows; chant Om as it shrinks. A long "O", and a longer "m".' } },
      { at: -30, text: { hi: 'अब मौन में ॐ को मन में दोहराइए।', en: 'Now repeat Om silently, in the mind.' } },
      { at: -8, text: SHANTI },
    ],
    breath: [
      { label: { hi: 'साँस भरें', en: 'Breathe in' }, secs: 4, scale: 1 },
      { label: { hi: 'ओ…', en: 'O…' }, secs: 4, scale: 0.8 },
      { label: { hi: '…म्', en: '…m' }, secs: 6, scale: 0.55 },
    ],
    visual: 'breath',
    colors: ['#8C3A12', '#6E2A2A', '#3C1E3E'],
  },
  {
    id: 'trataka',
    title: { hi: 'त्राटक', en: 'Trataka' },
    about: {
      hi: 'दीपक की लौ पर अपलक दृष्टि। फिर आँखें बंद करके मन में लौ की छवि देखना। एकाग्रता का प्राचीन अभ्यास।',
      en: 'Steady gazing at a flame, then holding its image with eyes closed. An ancient practice for concentration.',
    },
    tags: [{ hi: 'एकाग्रता', en: 'Focus' }, { hi: 'दृष्टि', en: 'Gaze' }],
    level: { hi: 'मध्यम', en: 'Intermediate' },
    durations: [5, 10],
    defaultMinutes: 5,
    cues: [
      { at: 2, text: { hi: 'फ़ोन को आँखों की ऊँचाई पर, एक हाथ की दूरी पर रखिए। लौ को देखिए, पलक कम झपकाइए।', en: 'Hold the phone at eye level, an arm’s length away. Gaze at the flame, blinking as little as you can.' } },
      { at: 90, text: { hi: 'अब आँखें बंद कीजिए। भौंहों के बीच लौ की छवि को देखिए।', en: 'Now close your eyes. See the image of the flame between the eyebrows.' } },
      { at: 150, text: { hi: 'आँखें खोलिए, फिर से लौ पर दृष्टि।', en: 'Open your eyes, and gaze at the flame again.' } },
      { at: -40, text: { hi: 'आँखें बंद कीजिए। हथेलियाँ रगड़कर आँखों पर रखिए।', en: 'Close your eyes. Rub your palms together and rest them over the eyes.' } },
      { at: -10, text: SHANTI },
    ],
    visual: 'flame',
    colors: ['#1A0F0A', '#2A140C', '#120A08'],
  },
  {
    id: 'silent',
    title: { hi: 'स्वतंत्र ध्यान', en: 'Silent sitting' },
    about: {
      hi: 'बिना निर्देश के बैठिए। शुरुआत, अंत और हर पाँच मिनट पर घंटी।',
      en: 'Sit without guidance. A bell at the start, at the end and every five minutes.',
    },
    tags: [{ hi: 'मौन', en: 'Silence' }],
    level: { hi: 'सभी', en: 'All levels' },
    durations: [5, 10, 15, 20, 30],
    defaultMinutes: 15,
    cues: [],
    intervalBell: 5,
    visual: 'aura',
    colors: ['#2B3A55', '#1F2B44', '#141C2E'],
  },
];

export const meditationById = (id: string) => MEDITATIONS.find((m) => m.id === id);

export const BACKGROUNDS = [
  { id: 'none', name: { hi: 'कोई नहीं', en: 'None' }, source: null },
  { id: 'ocean', name: { hi: 'समुद्र', en: 'Ocean' }, source: require('../../assets/audio/ocean.mp3') },
  { id: 'rain', name: { hi: 'वर्षा', en: 'Rain' }, source: require('../../assets/audio/rain.mp3') },
  { id: 'tanpura', name: { hi: 'तानपुरा', en: 'Tanpura' }, source: require('../../assets/audio/tanpura.mp3') },
] as const;

export type BackgroundId = (typeof BACKGROUNDS)[number]['id'];

export const BELL = require('../../assets/audio/bell.mp3');

/** Resolve the cue timeline for a session length (seconds), reminders included. */
export function schedule(m: Meditation, total: number): Cue[] {
  const fixed = m.cues.map((c) => ({ at: c.at < 0 ? total + c.at : c.at, text: c.text })).filter((c) => c.at >= 0 && c.at < total);
  const out = [...fixed];
  if (m.reminders) {
    const lastFixedStart = Math.max(0, ...m.cues.filter((c) => c.at > 0).map((c) => c.at));
    const firstEnd = Math.min(total, ...m.cues.filter((c) => c.at < 0).map((c) => total + c.at));
    let k = 0;
    for (let at = lastFixedStart + m.reminders.every; at < firstEnd - 30; at += m.reminders.every) {
      out.push({ at, text: m.reminders.texts[k++ % m.reminders.texts.length] });
    }
  }
  return out.sort((a, b) => a.at - b.at);
}
