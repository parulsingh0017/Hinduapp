import type { Bi } from '@/lib/astro/names';

import { GEN_JOURNEYS } from './generated-assets';
import { PHOTOS } from './photos';
import { ART, mandirDeity } from './visuals';

const painting = (id: string) => mandirDeity(id)!.image;
const R3D = {
  diya: require('../../assets/icons3d/card-aarti.png') as number,
  shiv: require('../../assets/icons3d/card-epuja-shiv.png') as number,
};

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
  visual: 'aura' | 'breath' | 'flame' | 'journey';
  colors: [string, string, string];
  /** journey: a guided story led by a deity; practice: breath and technique. */
  kind: 'journey' | 'practice';
  /** The feeling it answers, in the person's own words. Journeys only. */
  need?: Bi;
  /** Cover and session picture (a painting or a 3D render). */
  art: number;
  /** Where to anchor the crop, 0 = top, 1 = bottom. */
  artFocus?: number;
  /** Background sound a journey starts with; the person does not have to choose. */
  bg?: 'tanpura' | 'rain' | 'ocean' | 'none';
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

const J = (hi: string, en: string): Bi => ({ hi, en });
const OPEN_EYES = J('जब तैयार हों, धीरे से आँखें खोलिए।', 'When you are ready, gently open your eyes.');

/** Guided journeys: a voice takes you somewhere, with a deity beside you. Spoken slowly, with long silences. */
const JOURNEYS: Meditation[] = [
  {
    id: 'hanuman-saath',
    kind: 'journey',
    need: J('डर या घबराहट हो रही है', 'Feeling scared or anxious'),
    title: J('हनुमान जी साथ हैं', 'Hanuman ji is with you'),
    about: J('डर को हटाने की कोशिश नहीं; बस यह महसूस करना कि कोई बहुत बड़ा आपके पीछे खड़ा है।', 'Not pushing the fear away; feeling that someone far greater stands behind you.'),
    tags: [J('डर', 'Fear'), J('हिम्मत', 'Courage')],
    level: J('सभी', 'All'),
    durations: [7],
    defaultMinutes: 7,
    art: painting('hanuman'),
    artFocus: 0.12,
    bg: 'tanpura',
    visual: 'journey',
    colors: ['#3B1408', '#5A1E0C', '#1A0905'],
    cues: [
      { at: 3, text: J('आराम से बैठ जाइए, या लेट जाइए। आँखें बंद कर लीजिए। आज कुछ करना नहीं है, बस सुनना है।', 'Sit or lie down comfortably. Close your eyes. There is nothing to do today, only to listen.') },
      { at: 22, text: J('एक लंबी साँस लीजिए… और धीरे से छोड़ दीजिए। जो डर अभी मन में है, उसे हटाने की कोशिश मत कीजिए। उसे रहने दीजिए।', 'Take one long breath… and let it go. Do not try to push away the fear in your mind. Let it be.') },
      { at: 48, text: J('कल्पना कीजिए, आप एक पुराने मंदिर के आँगन में बैठे हैं। शाम है। दीये जल रहे हैं। हवा में सिंदूर और चमेली के तेल की खुशबू है।', 'Imagine you are sitting in the courtyard of an old temple. It is evening. Lamps are burning. The air smells of sindoor and jasmine oil.') },
      { at: 80, text: J('आपके ठीक पीछे कोई आकर खड़ा हुआ है। विशाल। शांत। मुड़कर देखने की ज़रूरत नहीं। आप जानते हैं, ये हनुमान जी हैं।', 'Someone has come to stand right behind you. Vast. Calm. You do not need to turn around. You know it is Hanuman ji.') },
      { at: 110, text: J('उनका हाथ आपके कंधे पर है। भारी नहीं, गर्म। जैसे कोई बड़ा भाई कह रहा हो: मैं हूँ।', 'His hand is on your shoulder. Not heavy, warm. Like an elder brother saying: I am here.') },
      { at: 140, text: J('जिस बात का डर है, उसे मन में एक बार साफ़-साफ़ देखिए। कोई बीमारी, कोई ख़बर, कोई इंसान, या आने वाला कल।', 'Look once, clearly, at what you fear. An illness, some news, a person, or tomorrow.') },
      { at: 170, text: J('अब देखिए। डर आपके सामने है, और हनुमान जी आपके पीछे। डर छोटा है। वे बहुत बड़े हैं।', 'Now see. The fear is in front of you, and Hanuman ji behind you. The fear is small. He is very great.') },
      { at: 200, text: J('मन ही मन कहिए: संकट कटै मिटै सब पीरा, जो सुमिरै हनुमत बलबीरा।', 'Say in your mind: sankat katai mitai sab peera, jo sumirai Hanumat balbeera.') },
      { at: 228, text: J('उन्होंने समुद्र लाँघा था, पर्वत उठाया था, जब किसी को उम्मीद नहीं थी। आपका यह बोझ भी वे उठा सकते हैं।', 'He leapt the ocean and lifted a mountain when no one had hope. He can lift this weight of yours too.') },
      { at: 262, text: J('हर साँस के साथ महसूस कीजिए, उनकी ताक़त आपकी रीढ़ में उतर रही है। कंधे सीधे। छाती खुली।', 'With each breath, feel his strength settle into your spine. Shoulders straight. Chest open.') },
      { at: 295, text: J('कुछ देर बस उनके साथ बैठे रहिए। कुछ बोलना नहीं है।', 'Just sit with him for a while. Nothing needs to be said.') },
      { at: 360, text: J('भूत पिशाच निकट नहिं आवै, महाबीर जब नाम सुनावै।', 'Bhoot pishaach nikat nahin aavai, Mahabir jab naam sunaavai.') },
      { at: 385, text: J('धीरे-धीरे आँगन से वापस आइए। पर याद रखिए, वे पीछे खड़े हैं, और रहेंगे।', 'Slowly come back from the courtyard. But remember, he stands behind you, and always will.') },
      { at: 405, text: J('जय बजरंगबली।', 'Jai Bajrangbali.') },
      { at: -8, text: OPEN_EYES },
    ],
  },
  {
    id: 'maa-ki-god',
    kind: 'journey',
    need: J('मन भारी है, रोना आ रहा है', 'Heavy heart, close to tears'),
    title: J('माँ की गोद', "In Maa's lap"),
    about: J('जहाँ मज़बूत दिखने की ज़रूरत नहीं। जो भारी है, वह माँ को दे देना।', 'A place where you do not have to look strong. Handing what is heavy to Maa.'),
    tags: [J('दुख', 'Grief'), J('सुकून', 'Comfort')],
    level: J('सभी', 'All'),
    durations: [6],
    defaultMinutes: 6,
    art: painting('lakshmi'),
    bg: 'tanpura',
    visual: 'journey',
    colors: ['#4A0E14', '#6E1A1E', '#1E0708'],
    cues: [
      { at: 3, text: J('जहाँ हैं, वहीं ठीक है। बैठिए या लेट जाइए। आँखें बंद।', 'Wherever you are is fine. Sit or lie down. Eyes closed.') },
      { at: 18, text: J('आज मन भारी है, तो भारी रहने दीजिए। यहाँ आपको मज़बूत दिखने की ज़रूरत नहीं।', 'If the heart is heavy today, let it be heavy. Here you do not need to look strong.') },
      { at: 42, text: J('कल्पना कीजिए, आप बहुत छोटे हैं। छोटे बच्चे जितने। और आप बहुत थक गए हैं।', 'Imagine you are very small. As small as a child. And you are very tired.') },
      { at: 66, text: J('सामने माँ बैठी हैं, कमल के आसन पर। लाल साड़ी, सुनहरा किनारा। उनकी आँखों में कोई सवाल नहीं, बस प्यार।', 'Maa sits before you on a lotus. Red sari, golden border. No questions in her eyes, only love.') },
      { at: 96, text: J('वे हाथ बढ़ाती हैं। आप जाकर उनकी गोद में सिर रख देते हैं।', 'She holds out her hands. You go and rest your head in her lap.') },
      { at: 120, text: J('उनका हाथ आपके बालों में है। धीरे… धीरे… जैसे बचपन में माँ सुलाती थीं।', 'Her hand is in your hair. Slowly… slowly… the way a mother puts a child to sleep.') },
      { at: 150, text: J('अगर आँसू आ रहे हैं, तो आने दीजिए। माँ की गोद में रोना कमज़ोरी नहीं है।', 'If tears come, let them. Crying in Maa’s lap is not weakness.') },
      { at: 180, text: J('जो बात दिल में अटकी है, किसी ने कुछ कहा, कुछ खो गया, कुछ वैसा नहीं हुआ जैसा सोचा था, वह सब माँ को दे दीजिए। उन्हें सब पता है।', 'Whatever is stuck in your heart, something someone said, something lost, something that did not go as hoped, give it all to Maa. She already knows.') },
      { at: 220, text: J('माँ कह रही हैं: तू अकेला नहीं है। मैं हूँ।', 'Maa is saying: you are not alone. I am here.') },
      { at: 250, text: J('बस गोद में लेटे रहिए।', 'Just stay in her lap.') },
      { at: 320, text: J('अब धीरे से उठिए। माँ ने आपके माथे पर हाथ रखा है। आशीर्वाद।', 'Now slowly rise. Maa has placed her hand on your forehead. A blessing.') },
      { at: 340, text: J('जो भारी था, वह थोड़ा हल्का है। पूरा नहीं, बस थोड़ा। आज के लिए इतना काफ़ी है।', 'What was heavy is a little lighter. Not all of it, just a little. That is enough for today.') },
      { at: -10, text: J('जय माँ। जब तैयार हों, आँखें खोलिए।', 'Jai Maa. When you are ready, open your eyes.') },
    ],
  },
  {
    id: 'vrindavan-neend',
    kind: 'journey',
    need: J('नींद नहीं आ रही', "Can't sleep"),
    title: J('वृंदावन की रात', 'A night in Vrindavan'),
    about: J('यमुना किनारे चाँदनी रात, दूर से बाँसुरी। शरीर ढीला होता है और नींद अपने आप आती है।', 'A moonlit night by the Yamuna, a flute far away. The body loosens and sleep comes on its own.'),
    tags: [J('नींद', 'Sleep')],
    level: J('सभी', 'All'),
    durations: [10],
    defaultMinutes: 10,
    art: ART.radhaKrishna,
    artFocus: 0.25,
    bg: 'rain',
    visual: 'journey',
    colors: ['#0E1430', '#1A1F44', '#06081A'],
    cues: [
      { at: 3, text: J('बिस्तर पर लेट जाइए। फ़ोन एक तरफ़ रख दीजिए, स्क्रीन नीचे। आँखें बंद।', 'Lie down in bed. Put the phone aside, screen down. Eyes closed.') },
      { at: 25, text: J('आज का दिन ख़त्म हुआ। जो हुआ, हो गया। जो कल होगा, कल देखेंगे। अभी बस यह रात है।', 'Today is over. What happened, happened. Tomorrow we will see tomorrow. Now there is only this night.') },
      { at: 55, text: J('कल्पना कीजिए, आप यमुना के किनारे हैं। पूरा चाँद है। पानी पर चाँदी बिखरी है।', 'Imagine you are on the bank of the Yamuna. A full moon. Silver scattered on the water.') },
      { at: 90, text: J('रेत ठंडी और मुलायम है। आप उस पर लेट जाते हैं। ऊपर कदंब का पेड़, उसके फूलों की हल्की खुशबू।', 'The sand is cool and soft. You lie down on it. Above you a kadamb tree, the faint scent of its flowers.') },
      { at: 130, text: J('दूर से बाँसुरी की आवाज़ आ रही है। धीमी, बहुत धीमी। जैसे कोई आपके लिए ही बजा रहा हो।', 'A flute is playing far away. Soft, very soft. As if someone were playing just for you.') },
      { at: 170, text: J('पैर भारी हो रहे हैं। रेत में धँसते हुए। ढीले।', 'Your feet are growing heavy. Sinking into the sand. Loose.') },
      { at: 200, text: J('पिंडलियाँ, घुटने… सब ढीले। जैसे यमुना का पानी धीरे-धीरे थकान बहा ले जा रहा है।', 'Calves, knees… all loose. As if the Yamuna were slowly washing the tiredness away.') },
      { at: 235, text: J('कमर, पेट… ढीले। हाथ… भारी। उँगलियाँ… ढीली।', 'Back, belly… loose. Arms… heavy. Fingers… loose.') },
      { at: 270, text: J('कंधे… गर्दन… जबड़ा… ढीला। माथा… शांत।', 'Shoulders… neck… jaw… loose. Forehead… calm.') },
      { at: 310, text: J('बाँसुरी अब पास है। कान्हा पेड़ के नीचे बैठे हैं। वे मुस्कुराते हैं: सो जाओ, मैं जाग रहा हूँ।', 'The flute is close now. Kanha sits beneath the tree. He smiles: sleep, I am awake.') },
      { at: 350, text: J('राधे… राधे…', 'Radhe… Radhe…') },
      { at: 410, text: J('हर साँस के साथ… और गहरे… और गहरे…', 'With every breath… deeper… and deeper…') },
      { at: 470, text: J('राधे… राधे…', 'Radhe… Radhe…') },
    ],
  },
  {
    id: 'apno-ke-liye',
    kind: 'journey',
    need: J('किसी अपने की चिंता है', 'Worried about someone you love'),
    title: J('अपनों के लिए प्रार्थना', 'A prayer for your loved one'),
    about: J('चिंता को प्रार्थना बना देना। उनके चारों ओर दीये की रोशनी, और गणपति का हाथ।', 'Turning worry into prayer. Lamplight around them, and Ganpati’s hand over them.'),
    tags: [J('परिवार', 'Family'), J('प्रार्थना', 'Prayer')],
    level: J('सभी', 'All'),
    durations: [6],
    defaultMinutes: 6,
    art: painting('ganesha'),
    artFocus: 0.4,
    bg: 'tanpura',
    visual: 'journey',
    colors: ['#3E1A06', '#5E2A0A', '#1A0B04'],
    cues: [
      { at: 3, text: J('आराम से बैठिए। हथेलियाँ गोद में, ऊपर की ओर। आँखें बंद।', 'Sit comfortably. Palms in your lap, facing up. Eyes closed.') },
      { at: 20, text: J('जिनकी चिंता है, उनका चेहरा मन में लाइए। माँ, पिता, बच्चा, जीवनसाथी, दोस्त, कोई भी।', 'Bring to mind the face of the one you worry about. Mother, father, child, partner, friend, anyone.') },
      { at: 50, text: J('उन्हें वैसे देखिए जैसे वे हँसते हुए दिखते हैं। स्वस्थ। ख़ुश।', 'See them as they look when they laugh. Healthy. Happy.') },
      { at: 80, text: J('अब कल्पना कीजिए, उनके पीछे गणपति खड़े हैं। विघ्नहर्ता। उनका एक हाथ आशीर्वाद में उठा है।', 'Now imagine Ganpati standing behind them. Remover of obstacles. One hand raised in blessing.') },
      { at: 115, text: J('मन में कहिए: हे गणपति, इनके रास्ते के सारे विघ्न हर लो।', 'Say in your mind: O Ganpati, remove every obstacle from their path.') },
      { at: 145, text: J('आपकी हथेलियों में एक छोटा-सा दीया है। गर्म। आप उसे उनकी ओर बढ़ाते हैं।', 'In your palms is a small lamp. Warm. You hold it out towards them.') },
      { at: 180, text: J('दीये की रोशनी उन्हें घेर रही है। जहाँ दर्द है, वहाँ यह रोशनी पहुँच रही है। जहाँ डर है, वहाँ भी।', 'The lamplight surrounds them. It reaches wherever there is pain. Wherever there is fear, too.') },
      { at: 220, text: J('मन में तीन बार उनका नाम लीजिए, और कहिए: ये ठीक रहें।', 'Say their name three times in your mind, and say: may they be well.') },
      { at: 270, text: J('आपकी चिंता प्यार है। अब उस प्यार को प्रार्थना बना दिया है। बाक़ी गणपति पर छोड़िए।', 'Your worry is love. Now you have made that love a prayer. Leave the rest to Ganpati.') },
      { at: 300, text: J('वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ। निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा।', 'Vakratunda mahakaya suryakoti samaprabha, nirvighnam kuru me deva sarva-karyeshu sarvada.') },
      { at: -15, text: J('जब तैयार हों, आँखें खोलिए। चाहें तो मंदिर में उनके नाम का दीया भी जलाइए।', 'When you are ready, open your eyes. If you like, light a lamp in the mandir in their name.') },
    ],
  },
  {
    id: 'kedarnath',
    kind: 'journey',
    need: J('तीर्थ नहीं जा पा रहे', "Can't go on pilgrimage"),
    title: J('घर बैठे केदारनाथ', 'Kedarnath, from home'),
    about: J('गौरीकुंड से बाबा केदार के गर्भगृह तक की यात्रा। बिना थके, बिना टिकट।', 'The walk from Gaurikund to Baba Kedar’s sanctum. No tiredness, no ticket.'),
    tags: [J('तीर्थ', 'Pilgrimage'), J('शिव', 'Shiva')],
    level: J('सभी', 'All'),
    durations: [8],
    defaultMinutes: 8,
    art: ART.shivaGanga,
    bg: 'tanpura',
    visual: 'journey',
    colors: ['#0E1E2E', '#1A2E44', '#060E18'],
    cues: [
      { at: 3, text: J('आराम से बैठिए। आँखें बंद। आज हम एक यात्रा पर चल रहे हैं, बिना थके, बिना टिकट।', 'Sit comfortably. Eyes closed. Today we go on a journey, without tiredness, without a ticket.') },
      { at: 25, text: J('आप गौरीकुंड में हैं। सुबह के चार बजे हैं। ठंडी हवा चेहरे को छू रही है। चारों ओर ऊँचे पहाड़, नीचे मंदाकिनी की आवाज़।', 'You are at Gaurikund. It is four in the morning. Cold air touches your face. High mountains all round, and below, the sound of the Mandakini.') },
      { at: 60, text: J('आप चलना शुरू करते हैं। पत्थर की पगडंडी। हर कदम पर कोई कहता है: जय बाबा केदार! आप भी मन में कहिए।', 'You begin to walk. A stone path. At every step someone calls: Jai Baba Kedar! Say it in your mind too.') },
      { at: 95, text: J('साँस थोड़ी गहरी हो रही है। पहाड़ की हवा पतली है, पर साफ़। हर साँस में बर्फ़ की ताज़गी।', 'Your breath grows a little deeper. The mountain air is thin but clean. Every breath carries the freshness of snow.') },
      { at: 130, text: J('रास्ते में घंटियाँ बज रही हैं। कहीं दूर कोई भजन गा रहा है।', 'Bells ring along the way. Somewhere far off, someone is singing a bhajan.') },
      { at: 165, text: J('सूरज निकल रहा है। सामने बर्फ़ की चोटियाँ सुनहरी हो गई हैं। आप रुककर देखते हैं। बस देखते हैं।', 'The sun is rising. The snow peaks ahead have turned gold. You stop and look. You only look.') },
      { at: 205, text: J('मोड़ के बाद, मंदिर। पत्थर का, पुराना, अडिग। पीछे केदार पर्वत, जैसे शिव स्वयं पहरा दे रहे हों।', 'Round the bend, the temple. Stone, ancient, unmoved. Behind it Kedar peak, as if Shiva himself stood guard.') },
      { at: 240, text: J('आप सीढ़ियाँ चढ़ते हैं। नंदी के पास रुकते हैं। उनके कान में अपनी मनोकामना कहिए।', 'You climb the steps. You pause beside Nandi. Whisper your wish into his ear.') },
      { at: 280, text: J('अब गर्भगृह। दीयों की रोशनी। बीच में बाबा केदार की शिला। आप हाथ रखते हैं। पत्थर ठंडा है, पर हाथ गर्म हो रहे हैं।', 'Now the sanctum. Lamplight. In the centre, Baba Kedar’s stone. You place your hands on it. The stone is cold, but your hands grow warm.') },
      { at: 320, text: J('मन में बोलिए: ॐ नमः शिवाय।', 'Say in your mind: Om Namah Shivaya.') },
      { at: 340, text: J('ॐ नमः शिवाय।', 'Om Namah Shivaya.') },
      { at: 360, text: J('जो कुछ साथ लाए थे, चिंता, थकान, कोई पुराना दुख, वह यहीं छोड़ दीजिए। बाबा सब ले लेते हैं।', 'Whatever you brought, worry, tiredness, an old sorrow, leave it here. Baba takes it all.') },
      { at: 430, text: J('मंदिर से बाहर आइए। पहाड़ अब भी वहीं हैं। वे हमेशा रहेंगे, और आप जब चाहें, यहाँ लौट सकते हैं।', 'Step out of the temple. The mountains are still there. They always will be, and you can return whenever you wish.') },
      { at: -10, text: J('हर हर महादेव। धीरे से आँखें खोलिए।', 'Har Har Mahadev. Gently open your eyes.') },
    ],
  },
  {
    id: 'aabhar',
    kind: 'journey',
    need: J('दिन के अंत में धन्यवाद', 'Thanks at the end of the day'),
    title: J('आज की तीन कृपाएँ', "Today's three blessings"),
    about: J('दिन को पीछे मुड़कर देखना, और तीन अच्छी बातों के लिए धन्यवाद कहना।', 'Looking back over the day and giving thanks for three good things.'),
    tags: [J('आभार', 'Gratitude')],
    level: J('सभी', 'All'),
    durations: [5],
    defaultMinutes: 5,
    art: painting('ram'),
    bg: 'tanpura',
    visual: 'journey',
    colors: ['#2E1A06', '#4A2A0A', '#140A02'],
    cues: [
      { at: 3, text: J('आराम से बैठिए। दिन भर की भाग-दौड़ के बाद ये पाँच मिनट आपके हैं। आँखें बंद।', 'Sit comfortably. After the day’s rush, these five minutes are yours. Eyes closed.') },
      { at: 22, text: J('आज के दिन को धीरे-धीरे पीछे की ओर देखिए। सुबह उठने से लेकर अभी तक।', 'Slowly look back over today. From waking up until now.') },
      { at: 50, text: J('कोई एक छोटी चीज़ याद कीजिए जो अच्छी हुई। चाय का पहला घूँट। किसी का फ़ोन। धूप। कुछ भी।', 'Remember one small thing that went well. The first sip of tea. A phone call. Sunshine. Anything.') },
      { at: 85, text: J('उसे मन में पकड़िए, और कहिए: धन्यवाद प्रभु।', 'Hold it in your mind and say: thank you, Prabhu.') },
      { at: 110, text: J('अब दूसरी। कोई इंसान जिसने आज आपके लिए कुछ किया। छोटा-सा भी।', 'Now a second. Someone who did something for you today. Even something small.') },
      { at: 150, text: J('उनका चेहरा देखिए, और मन में कहिए: धन्यवाद।', 'See their face and say in your mind: thank you.') },
      { at: 175, text: J('और तीसरी, अपने लिए। आज आपने क्या अच्छा किया? किसी को सहा, किसी की मदद की, या बस हार नहीं मानी।', 'And a third, for yourself. What did you do well today? Bore with someone, helped someone, or simply did not give up.') },
      { at: 220, text: J('उसके लिए भी धन्यवाद। जो मिला है, उसे देखना भी भक्ति है।', 'Thanks for that too. Seeing what you have been given is also bhakti.') },
      { at: 250, text: J('सियावर रामचंद्र की जय।', 'Siyavar Ramchandra ki jai.') },
      { at: -12, text: J('आँखें खोलिए। अच्छी नींद लीजिए।', 'Open your eyes. Sleep well.') },
    ],
  },
];

const PRACTICES: Meditation[] = [
  {
    id: 'shanti',
    kind: 'practice',
    art: painting('saraswati'),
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
    kind: 'practice',
    art: ART.krishnaEnvoy,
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
    kind: 'practice',
    art: painting('kartikeya'),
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
    kind: 'practice',
    art: ART.krishnaYashoda,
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
    kind: 'practice',
    art: painting('shiva'),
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
    kind: 'practice',
    art: R3D.diya,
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
    kind: 'practice',
    art: R3D.shiv,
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

/** Modern photos of real murtis in place of the old paintings: [photo id, vertical focus]. */
const MODERN: Record<string, [string, number]> = {
  'hanuman-saath': ['hanuman-ram-in-heart', 0.2],
  'maa-ki-god': ['durga-close', 0.25],
  'vrindavan-neend': ['radha-krishna-iskcon', 0.25],
  'apno-ke-liye': ['ganesha-lalbaug', 0.3],
  kedarnath: ['shiva-shrine', 0.35],
  aabhar: ['lakshmi-altar', 0.3],
  shanti: ['vishnu-lotus', 0.3],
  shvasa: ['ganesha-pink-idol', 0.3],
  'anulom-vilom': ['hanuman-brass', 0.3],
  bhramari: ['durga-pandal', 0.3],
  'om-dhyana': ['mahakal-shringar', 0.3],
};
const modern = (m: Meditation): Meditation => {
  const pick = MODERN[m.id];
  const photo = pick && PHOTOS.find((ph) => ph.id === pick[0]);
  return photo ? { ...m, art: photo.src, artFocus: pick[1] } : m;
};

export const MEDITATIONS: Meditation[] = [...JOURNEYS, ...PRACTICES].map((m) => (GEN_JOURNEYS[m.id] ? { ...m, art: GEN_JOURNEYS[m.id], artFocus: 0.2 } : modern(m)));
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
