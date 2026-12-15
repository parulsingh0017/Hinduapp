import type { Bi } from '@/lib/astro/names';

export type PujaPackage = { id: string; title: Bi; subtitle: Bi; people: number; price: number };

export type Puja = {
  id: string;
  title: Bi;
  subtitle: Bi;
  deityId: string;
  /** Where it is performed. Placeholder until temple partnerships are signed. */
  venue: Bi;
  /** Weekday it is performed on (0 = Sunday); the next occurrence is shown. */
  weekday: number;
  about: Bi;
  benefits: Bi[];
  packages: PujaPackage[];
};

const b = (hi: string, en: string): Bi => ({ hi, en });

const PACKAGES = (base: number): PujaPackage[] => [
  { id: 'single', title: b('1 व्यक्ति', '1 person'), subtitle: b('केवल आपके नाम से संकल्प', 'Sankalp in your name only'), people: 1, price: base },
  { id: 'couple', title: b('2 व्यक्ति', '2 people'), subtitle: b('दंपति या दो परिजनों के लिए', 'For a couple or two family members'), people: 2, price: base + 100 },
  { id: 'family4', title: b('परिवार (4 तक)', 'Family (up to 4)'), subtitle: b('पूरे परिवार के नाम संकल्प', 'Sankalp for the whole family'), people: 4, price: base + 300 },
  { id: 'family6', title: b('संयुक्त परिवार (6 तक)', 'Joint family (up to 6)'), subtitle: b('विस्तृत परिवार के लिए', 'For the extended family'), people: 6, price: base + 600 },
];

export const PUJAS: Puja[] = [
  {
    id: 'rudrabhishek',
    title: b('सोमवार रुद्राभिषेक', 'Monday Rudrabhishek'),
    subtitle: b('शिव के लिए अभिषेक', 'Abhishek for Shiva'),
    deityId: 'shiva',
    venue: b('सहयोगी शिव मंदिर, उज्जैन', 'Partner Shiva temple, Ujjain'),
    weekday: 1,
    about: b(
      'रुद्री के मंत्रों के साथ शिवलिंग पर जल, दूध, दही, घी, शहद और गंगाजल से अभिषेक। आपके नाम और गोत्र से संकल्प लिया जाता है।',
      'Shivalinga is bathed with water, milk, curd, ghee, honey and Ganga jal to the chanting of the Rudri, with a sankalp taken in your name and gotra.',
    ),
    benefits: [b('मानसिक शांति', 'Peace of mind'), b('रोग और भय से रक्षा', 'Protection from illness and fear'), b('ग्रह दोष शमन', 'Pacifying planetary afflictions')],
    packages: PACKAGES(151),
  },
  {
    id: 'hanuman-sindoor',
    title: b('मंगलवार हनुमान चोला', 'Tuesday Hanuman Chola'),
    subtitle: b('हनुमान जी को सिंदूर-चोला', 'Sindoor chola offering to Hanuman'),
    deityId: 'hanuman',
    venue: b('सहयोगी हनुमान मंदिर, वाराणसी', 'Partner Hanuman temple, Varanasi'),
    weekday: 2,
    about: b(
      'चमेली के तेल और सिंदूर से चोला अर्पण, हनुमान चालीसा के 11 पाठ और बूंदी का भोग।',
      'Chola of sindoor in jasmine oil, eleven recitations of the Hanuman Chalisa and an offering of boondi.',
    ),
    benefits: [b('संकटों से मुक्ति', 'Relief from troubles'), b('साहस और आत्मबल', 'Courage and inner strength'), b('मंगल दोष शमन', 'Pacifying Mangal dosha')],
    packages: PACKAGES(101),
  },
  {
    id: 'lakshmi-archana',
    title: b('शुक्रवार लक्ष्मी अर्चना', 'Friday Lakshmi Archana'),
    subtitle: b('समृद्धि के लिए लक्ष्मी पूजा', 'Lakshmi puja for prosperity'),
    deityId: 'lakshmi',
    venue: b('सहयोगी लक्ष्मी मंदिर, कोल्हापुर', 'Partner Lakshmi temple, Kolhapur'),
    weekday: 5,
    about: b(
      'श्री सूक्त के पाठ के साथ कमल पुष्प और कुमकुम अर्चना। घर में सुख-समृद्धि के लिए आपके नाम से संकल्प।',
      'Archana with lotus flowers and kumkum to the recitation of the Shri Suktam, with a sankalp for prosperity in your home.',
    ),
    benefits: [b('धन और समृद्धि', 'Wealth and abundance'), b('ऋण से मुक्ति', 'Freedom from debt'), b('गृह शांति', 'Harmony at home')],
    packages: PACKAGES(151),
  },
  {
    id: 'shani-tel',
    title: b('शनिवार शनि तैलाभिषेक', 'Saturday Shani Tailabhishek'),
    subtitle: b('शनि देव को तेल अर्पण', 'Oil offering to Shani'),
    deityId: 'shani',
    venue: b('सहयोगी शनि मंदिर, शिंगणापुर क्षेत्र', 'Partner Shani temple, Shingnapur region'),
    weekday: 6,
    about: b(
      'सरसों के तेल से अभिषेक, काले तिल और नीले पुष्प अर्पण, शनि स्तोत्र का पाठ। साढ़ेसाती और ढैय्या में विशेष।',
      'Abhishek with mustard oil, offering of black sesame and blue flowers, and recitation of the Shani Stotra. Recommended during Sade Sati.',
    ),
    benefits: [b('साढ़ेसाती में राहत', 'Relief during Sade Sati'), b('कार्य में स्थिरता', 'Stability at work'), b('न्याय और धैर्य', 'Justice and patience')],
    packages: PACKAGES(121),
  },
  {
    id: 'ganesh-sankashti',
    title: b('बुधवार गणेश अथर्वशीर्ष पाठ', 'Wednesday Ganesha Atharvashirsha'),
    subtitle: b('विघ्न-निवारण पूजा', 'Puja to remove obstacles'),
    deityId: 'ganesha',
    venue: b('सहयोगी गणेश मंदिर, पुणे', 'Partner Ganesha temple, Pune'),
    weekday: 3,
    about: b(
      'गणपति अथर्वशीर्ष के 21 पाठ, दूर्वा और मोदक अर्पण। नए कार्य, परीक्षा या यात्रा से पहले विशेष।',
      'Twenty-one recitations of the Ganapati Atharvashirsha with durva grass and modak. Ideal before a new venture, exam or journey.',
    ),
    benefits: [b('विघ्नों का नाश', 'Removal of obstacles'), b('बुद्धि और एकाग्रता', 'Clarity and focus'), b('नए आरंभ में सफलता', 'Success in new beginnings')],
    packages: PACKAGES(101),
  },
];

export const pujaById = (id: string) => PUJAS.find((p) => p.id === id);

export const HOW_IT_WORKS: Bi[] = [
  b('पैकेज चुनें और संकल्प के लिए नाम, गोत्र और मनोकामना भरें।', 'Choose a package and enter names, gotra and your wish for the sankalp.'),
  b('निर्धारित दिन पंडित जी आपके नाम से संकल्प लेकर पूजा करते हैं।', 'On the scheduled day the pandit takes the sankalp in your name and performs the puja.'),
  b('48 घंटे के भीतर पूजा का वीडियो आपको भेजा जाता है।', 'A video of your puja is shared with you within 48 hours.'),
  b('इच्छा हो तो प्रसाद आपके घर भेजा जाता है।', 'If you choose, prasad is shipped to your home.'),
];
