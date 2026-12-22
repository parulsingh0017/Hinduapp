import type { Bi } from '@/lib/astro/names';

export type Deity = {
  id: string;
  name: Bi;
  altNames: Bi;
  /** Weekday traditionally dedicated (0 = Sunday), if any. */
  day?: number;
  mantra: string;
  about: Bi;
  /** Placeholder art: gradient + glyph. Swap for commissioned artwork. */
  colors: [string, string];
  glyph: string;
};

export const DEITIES: Deity[] = [
  {
    id: 'ganesha',
    name: { hi: 'गणेश', en: 'Ganesha' },
    altNames: { hi: 'विनायक, गजानन, लम्बोदर, एकदंत, विघ्नहर्ता', en: 'Vinayaka, Gajanana, Lambodara, Ekadanta, Vighnaharta' },
    day: 3,
    mantra: 'ॐ गं गणपतये नमः',
    about: {
      hi: 'विघ्नों को हरने वाले और हर शुभ कार्य में सबसे पहले पूजे जाने वाले देव। बुद्धि, विवेक और नए आरंभ के स्वामी।',
      en: 'Remover of obstacles, worshipped first before any auspicious beginning. Lord of intellect and new starts.',
    },
    colors: ['#F2A541', '#C4501B'],
    glyph: 'ग',
  },
  {
    id: 'shiva',
    name: { hi: 'शिव', en: 'Shiva' },
    altNames: { hi: 'महादेव, भोलेनाथ, शंकर, रुद्र, नीलकंठ, महाकाल', en: 'Mahadeva, Bholenath, Shankara, Rudra, Neelakantha, Mahakal' },
    day: 1,
    mantra: 'ॐ नमः शिवाय',
    about: {
      hi: 'संहार और पुनर्सृजन के देवता, योगियों के आदि गुरु। सोमवार और प्रदोष उनकी उपासना के विशेष दिन हैं।',
      en: 'The destroyer and renewer, first teacher of yoga. Mondays and Pradosh are his special days.',
    },
    colors: ['#5B7DB1', '#1F2A4A'],
    glyph: 'शि',
  },
  {
    id: 'vishnu',
    name: { hi: 'विष्णु', en: 'Vishnu' },
    altNames: { hi: 'नारायण, हरि, जगन्नाथ, पद्मनाभ, वासुदेव', en: 'Narayana, Hari, Jagannatha, Padmanabha, Vasudeva' },
    day: 4,
    mantra: 'ॐ नमो भगवते वासुदेवाय',
    about: {
      hi: 'सृष्टि के पालनहार। धर्म की रक्षा के लिए अवतार लेते हैं। एकादशी व्रत उन्हें समर्पित है।',
      en: 'The preserver, who descends as avatars to restore dharma. Ekadashi fasts are dedicated to him.',
    },
    colors: ['#3E7CB1', '#16365C'],
    glyph: 'वि',
  },
  {
    id: 'krishna',
    name: { hi: 'कृष्ण', en: 'Krishna' },
    altNames: { hi: 'गोविंद, गोपाल, माधव, केशव, मुरलीधर, द्वारकाधीश', en: 'Govinda, Gopala, Madhava, Keshava, Muralidhara, Dwarkadhish' },
    day: 3,
    mantra: 'ॐ क्लीं कृष्णाय नमः',
    about: {
      hi: 'विष्णु के आठवें अवतार, भगवद्गीता के उपदेशक। प्रेम, लीला और कर्मयोग के प्रतीक।',
      en: 'Eighth avatar of Vishnu and teacher of the Bhagavad Gita. Embodiment of love, play and karma yoga.',
    },
    colors: ['#2F6DB5', '#0E2F5A'],
    glyph: 'कृ',
  },
  {
    id: 'ram',
    name: { hi: 'राम', en: 'Rama' },
    altNames: { hi: 'रामचंद्र, रामभद्र, राघव, रघुनाथ, रघुनंदन, दशरथी', en: 'Ramachandra, Ramabhadra, Raghava, Raghunatha, Raghunandana, Dasharathi' },
    mantra: 'श्री राम जय राम जय जय राम',
    about: {
      hi: 'मर्यादा पुरुषोत्तम, विष्णु के सातवें अवतार। सत्य, कर्तव्य और आदर्श राज्य के प्रतीक।',
      en: 'Maryada Purushottama, seventh avatar of Vishnu. The ideal of truth, duty and righteous rule.',
    },
    colors: ['#3A8F6E', '#14432F'],
    glyph: 'रा',
  },
  {
    id: 'hanuman',
    name: { hi: 'हनुमान', en: 'Hanuman' },
    altNames: { hi: 'बजरंगबली, पवनपुत्र, अंजनीसुत, मारुति, संकटमोचन', en: 'Bajrangbali, Pavanaputra, Anjaneya, Maruti, Sankatmochan' },
    day: 2,
    mantra: 'ॐ हं हनुमते नमः',
    about: {
      hi: 'श्रीराम के परम भक्त, बल, बुद्धि और निष्ठा के देवता। मंगलवार और शनिवार उनकी पूजा के दिन हैं।',
      en: 'Supreme devotee of Rama, god of strength, wisdom and loyalty. Worshipped on Tuesdays and Saturdays.',
    },
    colors: ['#F07A2A', '#9E2B12'],
    glyph: 'ह',
  },
  {
    id: 'durga',
    name: { hi: 'माँ दुर्गा', en: 'Durga' },
    altNames: { hi: 'अंबे, भवानी, जगदंबा, शेरावाली, महिषासुरमर्दिनी', en: 'Ambe, Bhavani, Jagadamba, Sherawali, Mahishasuramardini' },
    day: 5,
    mantra: 'ॐ दुं दुर्गायै नमः',
    about: {
      hi: 'आदिशक्ति, जिन्होंने महिषासुर का वध किया। नवरात्रि में उनके नौ रूपों की उपासना होती है।',
      en: 'The primordial power who slew Mahishasura. Her nine forms are worshipped during Navratri.',
    },
    colors: ['#D7383B', '#6E0F1E'],
    glyph: 'दु',
  },
  {
    id: 'lakshmi',
    name: { hi: 'लक्ष्मी', en: 'Lakshmi' },
    altNames: { hi: 'श्री, कमला, पद्मा, महालक्ष्मी, धनलक्ष्मी', en: 'Shri, Kamala, Padma, Mahalakshmi, Dhanalakshmi' },
    day: 5,
    mantra: 'ॐ श्रीं महालक्ष्म्यै नमः',
    about: {
      hi: 'धन, समृद्धि और सौभाग्य की देवी, विष्णु की अर्धांगिनी। दीपावली और शुक्रवार उनके विशेष दिन हैं।',
      en: 'Goddess of wealth, prosperity and fortune, consort of Vishnu. Diwali and Fridays are hers.',
    },
    colors: ['#F0B54A', '#B5452A'],
    glyph: 'ल',
  },
  {
    id: 'saraswati',
    name: { hi: 'सरस्वती', en: 'Saraswati' },
    altNames: { hi: 'शारदा, वीणापाणि, वागीश्वरी, भारती', en: 'Sharada, Veenapani, Vageshwari, Bharati' },
    mantra: 'ॐ ऐं सरस्वत्यै नमः',
    about: {
      hi: 'ज्ञान, वाणी, संगीत और कला की देवी। वसंत पंचमी पर उनकी विशेष पूजा होती है।',
      en: 'Goddess of knowledge, speech, music and the arts. Specially worshipped on Vasant Panchami.',
    },
    colors: ['#E9E4D4', '#8B8A6B'],
    glyph: 'स',
  },
  {
    id: 'surya',
    name: { hi: 'सूर्य', en: 'Surya' },
    altNames: { hi: 'आदित्य, भास्कर, दिवाकर, रवि, सविता', en: 'Aditya, Bhaskara, Divakara, Ravi, Savita' },
    day: 0,
    mantra: 'ॐ घृणि सूर्याय नमः',
    about: {
      hi: 'प्रत्यक्ष देव, जीवन और ऊर्जा के स्रोत। रविवार, छठ और रथ सप्तमी पर अर्घ्य दिया जाता है।',
      en: 'The visible god, source of life and energy. Offered arghya on Sundays, Chhath and Ratha Saptami.',
    },
    colors: ['#F6B93B', '#D35400'],
    glyph: 'सू',
  },
  {
    id: 'shani',
    name: { hi: 'शनि देव', en: 'Shani' },
    altNames: { hi: 'शनैश्चर, छायापुत्र, सूर्यपुत्र, न्यायदेव', en: 'Shanaishchara, Chhayaputra, Suryaputra, the Judge' },
    day: 6,
    mantra: 'ॐ शं शनैश्चराय नमः',
    about: {
      hi: 'कर्मों का फल देने वाले न्याय के देवता। शनिवार को तेल और काले तिल अर्पित किए जाते हैं।',
      en: 'The god of justice who delivers the fruit of karma. Oil and black sesame are offered on Saturdays.',
    },
    colors: ['#4A4E69', '#14151F'],
    glyph: 'श',
  },
  {
    id: 'kartikeya',
    name: { hi: 'कार्तिकेय', en: 'Kartikeya' },
    altNames: { hi: 'सुब्रमण्य, मुरुगन, स्कंद, षण्मुख, कुमार', en: 'Subrahmanya, Murugan, Skanda, Shanmukha, Kumara' },
    day: 2,
    mantra: 'ॐ शरवणभवाय नमः',
    about: {
      hi: 'शिव-पार्वती के पुत्र और देवताओं के सेनापति, जिन्होंने तारकासुर का वध किया। दक्षिण भारत में मुरुगन के रूप में पूजित।',
      en: 'Son of Shiva and Parvati, commander of the gods, slayer of Tarakasura. Worshipped as Murugan in the south.',
    },
    colors: ['#C0392B', '#4A0E0E'],
    glyph: 'स्कं',
  },
  {
    id: 'sai',
    name: { hi: 'साईं बाबा', en: 'Sai Baba' },
    altNames: { hi: 'शिरडी के साईं, सद्गुरु साईं, साईंनाथ', en: 'Sai of Shirdi, Sadguru Sai, Sainath' },
    day: 4,
    mantra: 'ॐ साईं राम',
    about: {
      hi: 'शिरडी के संत, जिन्होंने "सबका मालिक एक" और श्रद्धा-सबुरी का संदेश दिया। गुरुवार को विशेष रूप से पूजित।',
      en: 'The saint of Shirdi, whose message was "one Master of all" and faith with patience (shraddha, saburi). Especially worshipped on Thursdays.',
    },
    colors: ['#E67E22', '#5A2A0A'],
    glyph: 'साईं',
  },
];

export const deityById = (id: string) => DEITIES.find((d) => d.id === id);

/** Deity traditionally worshipped on each weekday (0 = Sunday). */
export const DAY_DEITY = ['surya', 'shiva', 'hanuman', 'ganesha', 'vishnu', 'lakshmi', 'shani'];
