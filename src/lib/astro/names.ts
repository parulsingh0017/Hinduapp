export type Bi = { hi: string; en: string };

const bi = (hi: string, en: string): Bi => ({ hi, en });

/** Tithi names within a paksha, 1..15 (index 14 is Purnima or Amavasya). */
export const TITHI: Bi[] = [
  bi('प्रतिपदा', 'Pratipada'),
  bi('द्वितीया', 'Dwitiya'),
  bi('तृतीया', 'Tritiya'),
  bi('चतुर्थी', 'Chaturthi'),
  bi('पंचमी', 'Panchami'),
  bi('षष्ठी', 'Shashthi'),
  bi('सप्तमी', 'Saptami'),
  bi('अष्टमी', 'Ashtami'),
  bi('नवमी', 'Navami'),
  bi('दशमी', 'Dashami'),
  bi('एकादशी', 'Ekadashi'),
  bi('द्वादशी', 'Dwadashi'),
  bi('त्रयोदशी', 'Trayodashi'),
  bi('चतुर्दशी', 'Chaturdashi'),
];
export const PURNIMA = bi('पूर्णिमा', 'Purnima');
export const AMAVASYA = bi('अमावस्या', 'Amavasya');

/** Name for a tithi number 1..30 (1–15 Shukla, 16–30 Krishna). */
export function tithiName(n: number): Bi {
  if (n === 15) return PURNIMA;
  if (n === 30) return AMAVASYA;
  return TITHI[(n - 1) % 15];
}

export const PAKSHA = { shukla: bi('शुक्ल', 'Shukla'), krishna: bi('कृष्ण', 'Krishna') };

export const NAKSHATRA: Bi[] = [
  bi('अश्विनी', 'Ashwini'),
  bi('भरणी', 'Bharani'),
  bi('कृत्तिका', 'Krittika'),
  bi('रोहिणी', 'Rohini'),
  bi('मृगशिरा', 'Mrigashira'),
  bi('आर्द्रा', 'Ardra'),
  bi('पुनर्वसु', 'Punarvasu'),
  bi('पुष्य', 'Pushya'),
  bi('आश्लेषा', 'Ashlesha'),
  bi('मघा', 'Magha'),
  bi('पूर्व फाल्गुनी', 'Purva Phalguni'),
  bi('उत्तर फाल्गुनी', 'Uttara Phalguni'),
  bi('हस्त', 'Hasta'),
  bi('चित्रा', 'Chitra'),
  bi('स्वाति', 'Swati'),
  bi('विशाखा', 'Vishakha'),
  bi('अनुराधा', 'Anuradha'),
  bi('ज्येष्ठा', 'Jyeshtha'),
  bi('मूल', 'Mula'),
  bi('पूर्वाषाढ़ा', 'Purva Ashadha'),
  bi('उत्तराषाढ़ा', 'Uttara Ashadha'),
  bi('श्रवण', 'Shravana'),
  bi('धनिष्ठा', 'Dhanishtha'),
  bi('शतभिषा', 'Shatabhisha'),
  bi('पूर्व भाद्रपद', 'Purva Bhadrapada'),
  bi('उत्तर भाद्रपद', 'Uttara Bhadrapada'),
  bi('रेवती', 'Revati'),
];

export const YOGA: Bi[] = [
  bi('विष्कुम्भ', 'Vishkambha'),
  bi('प्रीति', 'Priti'),
  bi('आयुष्मान', 'Ayushman'),
  bi('सौभाग्य', 'Saubhagya'),
  bi('शोभन', 'Shobhana'),
  bi('अतिगण्ड', 'Atiganda'),
  bi('सुकर्मा', 'Sukarma'),
  bi('धृति', 'Dhriti'),
  bi('शूल', 'Shula'),
  bi('गण्ड', 'Ganda'),
  bi('वृद्धि', 'Vriddhi'),
  bi('ध्रुव', 'Dhruva'),
  bi('व्याघात', 'Vyaghata'),
  bi('हर्षण', 'Harshana'),
  bi('वज्र', 'Vajra'),
  bi('सिद्धि', 'Siddhi'),
  bi('व्यतीपात', 'Vyatipata'),
  bi('वरीयान', 'Variyana'),
  bi('परिघ', 'Parigha'),
  bi('शिव', 'Shiva'),
  bi('सिद्ध', 'Siddha'),
  bi('साध्य', 'Sadhya'),
  bi('शुभ', 'Shubha'),
  bi('शुक्ल', 'Shukla'),
  bi('ब्रह्म', 'Brahma'),
  bi('इन्द्र', 'Indra'),
  bi('वैधृति', 'Vaidhriti'),
];

const MOVABLE_KARANA: Bi[] = [
  bi('बव', 'Bava'),
  bi('बालव', 'Balava'),
  bi('कौलव', 'Kaulava'),
  bi('तैतिल', 'Taitila'),
  bi('गर', 'Gara'),
  bi('वणिज', 'Vanija'),
  bi('विष्टि (भद्रा)', 'Vishti (Bhadra)'),
];

/** Karana for half-tithi index 0..59 counted from the new moon. */
export function karanaName(i: number): Bi {
  if (i === 0) return bi('किंस्तुघ्न', 'Kimstughna');
  if (i === 57) return bi('शकुनि', 'Shakuni');
  if (i === 58) return bi('चतुष्पद', 'Chatushpada');
  if (i === 59) return bi('नाग', 'Naga');
  return MOVABLE_KARANA[(i - 1) % 7];
}

/** Lunar months, index 0 = Chaitra. */
export const MASA: Bi[] = [
  bi('चैत्र', 'Chaitra'),
  bi('वैशाख', 'Vaishakha'),
  bi('ज्येष्ठ', 'Jyeshtha'),
  bi('आषाढ़', 'Ashadha'),
  bi('श्रावण', 'Shravana'),
  bi('भाद्रपद', 'Bhadrapada'),
  bi('आश्विन', 'Ashwin'),
  bi('कार्तिक', 'Kartika'),
  bi('मार्गशीर्ष', 'Margashirsha'),
  bi('पौष', 'Pausha'),
  bi('माघ', 'Magha'),
  bi('फाल्गुन', 'Phalguna'),
];

/** Zodiac signs (sidereal), index 0 = Mesha. */
export const RASHI: (Bi & { symbol: string; lord: Bi })[] = [
  { ...bi('मेष', 'Aries (Mesha)'), symbol: '♈', lord: bi('मंगल', 'Mars') },
  { ...bi('वृषभ', 'Taurus (Vrishabha)'), symbol: '♉', lord: bi('शुक्र', 'Venus') },
  { ...bi('मिथुन', 'Gemini (Mithuna)'), symbol: '♊', lord: bi('बुध', 'Mercury') },
  { ...bi('कर्क', 'Cancer (Karka)'), symbol: '♋', lord: bi('चंद्र', 'Moon') },
  { ...bi('सिंह', 'Leo (Simha)'), symbol: '♌', lord: bi('सूर्य', 'Sun') },
  { ...bi('कन्या', 'Virgo (Kanya)'), symbol: '♍', lord: bi('बुध', 'Mercury') },
  { ...bi('तुला', 'Libra (Tula)'), symbol: '♎', lord: bi('शुक्र', 'Venus') },
  { ...bi('वृश्चिक', 'Scorpio (Vrishchika)'), symbol: '♏', lord: bi('मंगल', 'Mars') },
  { ...bi('धनु', 'Sagittarius (Dhanu)'), symbol: '♐', lord: bi('गुरु', 'Jupiter') },
  { ...bi('मकर', 'Capricorn (Makara)'), symbol: '♑', lord: bi('शनि', 'Saturn') },
  { ...bi('कुंभ', 'Aquarius (Kumbha)'), symbol: '♒', lord: bi('शनि', 'Saturn') },
  { ...bi('मीन', 'Pisces (Meena)'), symbol: '♓', lord: bi('गुरु', 'Jupiter') },
];

export const WEEKDAY: Bi[] = [
  bi('रविवार', 'Sunday'),
  bi('सोमवार', 'Monday'),
  bi('मंगलवार', 'Tuesday'),
  bi('बुधवार', 'Wednesday'),
  bi('गुरुवार', 'Thursday'),
  bi('शुक्रवार', 'Friday'),
  bi('शनिवार', 'Saturday'),
];

export const RITU: Bi[] = [
  bi('वसंत', 'Vasanta (Spring)'),
  bi('ग्रीष्म', 'Grishma (Summer)'),
  bi('वर्षा', 'Varsha (Monsoon)'),
  bi('शरद', 'Sharad (Autumn)'),
  bi('हेमंत', 'Hemanta (Pre-winter)'),
  bi('शिशिर', 'Shishira (Winter)'),
];
