/**
 * Daily horoscope from Chandra gochar: the house the transiting Moon occupies
 * counted from the reader's own Moon sign (Janma Rashi). Classical texts treat
 * the Moon as favourable in houses 1, 3, 6, 7, 10 and 11 from the natal Moon.
 * This gives every reading an actual astronomical basis instead of random text.
 */
import type { Bi } from './names';
import { moonSidereal } from './panchang';

export type Reading = {
  house: number;
  favourable: boolean;
  /** 1..5 */
  score: number;
  headline: Bi;
  body: Bi;
  focus: Bi;
  luckyColor: Bi;
  luckyNumber: number;
};

const b = (hi: string, en: string): Bi => ({ hi, en });

const HOUSE: { score: number; headline: Bi; body: Bi; focus: Bi }[] = [
  {
    score: 4,
    headline: b('मन प्रसन्न और ऊर्जावान', 'A bright, energetic day'),
    body: b('चंद्रमा आपकी राशि में है। मन उत्साहित रहेगा, पर भावनाएँ तीव्र होंगी। अपने लिए समय निकालें और नई शुरुआत का संकल्प लें।', 'The Moon is in your own sign. Spirits run high and feelings run strong. Make time for yourself and set an intention for something new.'),
    focus: b('स्वास्थ्य और आत्मविश्वास', 'Health and self-confidence'),
  },
  {
    score: 2,
    headline: b('वाणी और धन में संयम', 'Go easy on words and spending'),
    body: b('खर्च बढ़ सकते हैं और बातों से गलतफ़हमी हो सकती है। परिवार के साथ धैर्य रखें, बड़े आर्थिक निर्णय टालें।', 'Expenses may rise and words may be misread. Be patient with family and postpone large money decisions.'),
    focus: b('परिवार और बचत', 'Family and savings'),
  },
  {
    score: 5,
    headline: b('साहस और सफलता का दिन', 'A day for courage and wins'),
    body: b('पराक्रम बढ़ा हुआ है। रुके हुए काम आगे बढ़ेंगे, भाई-बहनों और मित्रों से सहयोग मिलेगा। छोटी यात्रा लाभदायक।', 'Initiative is strong. Stalled work moves forward and siblings and friends are supportive. Short trips pay off.'),
    focus: b('पहल और संवाद', 'Initiative and communication'),
  },
  {
    score: 2,
    headline: b('घर और मन को स्थिर रखें', 'Keep home and mind steady'),
    body: b('मन थोड़ा बेचैन रह सकता है। माता और घर से जुड़े कामों पर ध्यान दें। वाहन चलाते समय सावधानी रखें।', 'The mind may feel unsettled. Attend to your mother and household matters. Take care while driving.'),
    focus: b('घर और भावनात्मक संतुलन', 'Home and emotional balance'),
  },
  {
    score: 2,
    headline: b('जल्दबाज़ी से बचें', 'Avoid haste'),
    body: b('निर्णयों में भ्रम हो सकता है। सट्टा या जोखिम भरे निवेश से दूर रहें। संतान और पढ़ाई पर धैर्य से ध्यान दें।', 'Judgement may be clouded. Stay away from speculation and risky bets. Give patient attention to children and studies.'),
    focus: b('अध्ययन और रचनात्मकता', 'Study and creativity'),
  },
  {
    score: 5,
    headline: b('विरोधियों पर विजय', 'You will get the better of obstacles'),
    body: b('प्रतिस्पर्धा में बढ़त मिलेगी, पुराने विवाद सुलझ सकते हैं। स्वास्थ्य सुधरेगा। मेहनत का पूरा फल मिलेगा।', 'You gain the edge in competition and old disputes may settle. Health improves and effort is fully rewarded.'),
    focus: b('कार्य और स्वास्थ्य', 'Work and health'),
  },
  {
    score: 4,
    headline: b('साझेदारी में मधुरता', 'Partnerships go well'),
    body: b('जीवनसाथी और साझेदारों से अच्छा तालमेल रहेगा। मिलना-जुलना और समझौते शुभ हैं। सुख-सुविधा बढ़ेगी।', 'Harmony with spouse and partners. Meetings and agreements are favoured, and comforts increase.'),
    focus: b('संबंध और सहयोग', 'Relationships and collaboration'),
  },
  {
    score: 1,
    headline: b('सावधानी और आत्मचिंतन', 'Caution and reflection'),
    body: b('अचानक बाधाएँ या थकान संभव है। नए काम शुरू न करें, जोखिम से बचें। जप, ध्यान और विश्राम सबसे अच्छा उपाय है।', 'Sudden hurdles or fatigue are possible. Do not start new ventures and avoid risk. Japa, meditation and rest are the best remedy.'),
    focus: b('सुरक्षा और विश्राम', 'Safety and rest'),
  },
  {
    score: 3,
    headline: b('धर्म-कर्म में मन लगाएँ', 'Turn towards dharma'),
    body: b('भाग्य का साथ सामान्य रहेगा। बड़ों और गुरु का आशीर्वाद लें, दान-पुण्य करें। लंबी योजनाओं पर विचार करें।', 'Fortune is middling. Seek the blessings of elders and teachers, give in charity, and think through long-term plans.'),
    focus: b('गुरु, यात्रा और दान', 'Teachers, travel and giving'),
  },
  {
    score: 5,
    headline: b('कार्यक्षेत्र में प्रगति', 'Progress at work'),
    body: b('काम में पहचान और प्रशंसा मिलेगी। अधिकारियों से अच्छे संबंध बनेंगे। महत्वपूर्ण बातचीत के लिए उत्तम दिन।', 'Recognition and praise at work. Relations with seniors improve. An excellent day for important conversations.'),
    focus: b('करियर और प्रतिष्ठा', 'Career and reputation'),
  },
  {
    score: 5,
    headline: b('लाभ और इच्छापूर्ति', 'Gains and wishes fulfilled'),
    body: b('आय के अवसर बनेंगे, मित्रों से लाभ होगा। जो चाहा है उसके लिए प्रयास करें, सफलता के योग हैं।', 'Income opportunities arise and friends bring benefit. Go after what you want; the signs favour success.'),
    focus: b('आय और मित्रता', 'Income and friendships'),
  },
  {
    score: 2,
    headline: b('खर्च और नींद पर ध्यान', 'Watch spending and sleep'),
    body: b('खर्च अधिक हो सकते हैं और नींद अधूरी रह सकती है। एकांत, साधना और दान से मन हल्का होगा।', 'Spending may run high and sleep may be short. Solitude, sadhana and charity will lighten the mind.'),
    focus: b('साधना और त्याग', 'Spiritual practice and letting go'),
  },
];

const LUCKY_COLOR: Bi[] = [
  b('लाल', 'Red'),
  b('सफ़ेद', 'White'),
  b('सिंदूरी', 'Vermilion'),
  b('हरा', 'Green'),
  b('पीला', 'Yellow'),
  b('गुलाबी', 'Pink'),
  b('नीला', 'Blue'),
];

/** Reading for a Moon sign (0 = Mesha) at instant `at` (use local noon). */
export function dailyReading(janmaRashi: number, at: Date, weekday: number): Reading {
  const transit = Math.floor(moonSidereal(at) / 30);
  const house = ((transit - janmaRashi + 12) % 12) + 1;
  const h = HOUSE[house - 1];
  const favourable = [1, 3, 6, 7, 10, 11].includes(house);
  const dayOfYear = Math.floor(at.getTime() / 86400000);
  return {
    house,
    favourable,
    score: h.score,
    headline: h.headline,
    body: h.body,
    focus: h.focus,
    luckyColor: LUCKY_COLOR[weekday],
    luckyNumber: ((janmaRashi * 7 + dayOfYear) % 9) + 1,
  };
}
