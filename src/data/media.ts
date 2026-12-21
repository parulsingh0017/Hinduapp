/**
 * External media: temple live streams and bhajans on YouTube and music apps.
 *
 * Rule for this file: only IDs we have evidence for. A channel ID is listed
 * only where the channel is run by (or credited to) the temple trust. Where
 * no official channel was found we link the temple's own website and a
 * YouTube search, and say so in the UI. `npm run verify:media` re-checks
 * every ID against YouTube's oEmbed API (run it where youtube.com is
 * reachable) before a release.
 */
import type { Bi } from '@/lib/astro/names';

export type LiveSource =
  /** Channel ID known: the live stream plays inside the app. */
  | { kind: 'channel'; channelId: string; handle?: string; label?: Bi }
  /** Handle known, ID not yet: opens the channel's live page in YouTube. */
  | { kind: 'handle'; handle: string; label?: Bi }
  /** No official channel confirmed: YouTube search. */
  | { kind: 'search'; query: string };

export type Temple = {
  id: string;
  name: Bi;
  place: Bi;
  deityId: string;
  /** Run by the temple trust / shrine board (as far as we could verify). */
  official: boolean;
  sources: LiveSource[];
  site?: string;
  note?: Bi;
};

export const TEMPLES: Temple[] = [
  {
    id: 'tirumala',
    name: { hi: 'श्री वेंकटेश्वर, तिरुमला', en: 'Sri Venkateswara, Tirumala' },
    place: { hi: 'तिरुपति, आंध्र प्रदेश', en: 'Tirupati, Andhra Pradesh' },
    deityId: 'vishnu',
    official: true,
    sources: [
      { kind: 'channel', channelId: 'UCS2Y83GD-fc7qqgNW5uj41g', handle: 'svbcttd', label: { hi: 'SVBC (तेलुगु)', en: 'SVBC (Telugu)' } },
      { kind: 'channel', channelId: 'UCPGqsgB2RorfZQ8OkcZxbgQ', label: { hi: 'SVBC 4 (हिंदी)', en: 'SVBC 4 (Hindi)' } },
    ],
    site: 'https://www.tirumala.org',
    note: { hi: 'TTD का अपना भक्ति चैनल, दिन भर सेवाओं का प्रसारण।', en: 'TTD’s own devotional channel; sevas are broadcast through the day.' },
  },
  {
    id: 'siddhivinayak',
    name: { hi: 'श्री सिद्धिविनायक', en: 'Shree Siddhivinayak' },
    place: { hi: 'प्रभादेवी, मुंबई', en: 'Prabhadevi, Mumbai' },
    deityId: 'ganesha',
    official: true,
    sources: [{ kind: 'channel', channelId: 'UCNH47WOVuA2zkP2cP1sEynw' }],
    site: 'https://www.siddhivinayak.org',
  },
  {
    id: 'somnath',
    name: { hi: 'श्री सोमनाथ ज्योतिर्लिंग', en: 'Shree Somnath Jyotirlinga' },
    place: { hi: 'प्रभास पाटन, गुजरात', en: 'Prabhas Patan, Gujarat' },
    deityId: 'shiva',
    official: true,
    sources: [{ kind: 'handle', handle: 'SomnathTempleOfficialChannel' }],
    site: 'https://somnath.org',
    note: { hi: 'श्री सोमनाथ ट्रस्ट का आधिकारिक चैनल, रोज़ लाइव दर्शन।', en: 'Shree Somnath Trust’s official channel, with daily live darshan.' },
  },
  {
    id: 'mayapur',
    name: { hi: 'इस्कॉन मायापुर', en: 'ISKCON Mayapur' },
    place: { hi: 'मायापुर, पश्चिम बंगाल', en: 'Mayapur, West Bengal' },
    deityId: 'krishna',
    official: true,
    sources: [{ kind: 'handle', handle: 'MayapurTVOfficial' }],
    site: 'https://www.mayapur.tv',
  },
  {
    id: 'kashi',
    name: { hi: 'श्री काशी विश्वनाथ', en: 'Shri Kashi Vishwanath' },
    place: { hi: 'वाराणसी, उत्तर प्रदेश', en: 'Varanasi, Uttar Pradesh' },
    deityId: 'shiva',
    official: false,
    sources: [{ kind: 'search', query: 'Shri Kashi Vishwanath live darshan' }],
    site: 'https://shrikashivishwanath.org',
  },
  {
    id: 'mahakal',
    name: { hi: 'श्री महाकालेश्वर', en: 'Shri Mahakaleshwar' },
    place: { hi: 'उज्जैन, मध्य प्रदेश', en: 'Ujjain, Madhya Pradesh' },
    deityId: 'shiva',
    official: false,
    sources: [{ kind: 'search', query: 'Mahakaleshwar Ujjain bhasma aarti live' }],
    site: 'https://shrimahakaleshwar.com',
  },
  {
    id: 'shirdi',
    name: { hi: 'श्री साईबाबा समाधि मंदिर', en: 'Shri Saibaba Samadhi Mandir' },
    place: { hi: 'शिर्डी, महाराष्ट्र', en: 'Shirdi, Maharashtra' },
    deityId: 'vishnu',
    official: false,
    sources: [{ kind: 'search', query: 'Shirdi Sai Baba live darshan today' }],
    site: 'https://sai.org.in',
  },
  {
    id: 'vaishno',
    name: { hi: 'माता वैष्णो देवी', en: 'Mata Vaishno Devi' },
    place: { hi: 'कटरा, जम्मू-कश्मीर', en: 'Katra, Jammu & Kashmir' },
    deityId: 'durga',
    official: false,
    sources: [{ kind: 'search', query: 'Mata Vaishno Devi live aarti bhawan' }],
    site: 'https://www.maavaishnodevi.org',
  },
];

/** Temples with an official channel of their own. A YouTube search is not a darshan, so search-only temples stay out of v1. */
export const OFFICIAL_TEMPLES = TEMPLES.filter((t) => t.sources.some((src) => src.kind !== 'search'));

export const templeById = (id: string) => TEMPLES.find((t) => t.id === id);

export type Bhajan = {
  id: string;
  title: Bi;
  deityId: string;
  artist?: Bi;
  /** Search text that finds the canonical version on every service. */
  query: string;
  /**
   * A YouTube video from the rights holder's own channel. Plays inside the
   * app. Leave empty until `npm run verify:media` confirms the uploader.
   */
  youtubeId?: string;
  expectedChannel?: string;
  /** Our own recitation, if one exists (opens the in-app player). */
  trackId?: string;
};

/** The label channel most bhajans resolve to; used for "more from". */
export const LABEL_CHANNELS = [{ name: 'T-Series Bhakti Sagar', channelId: 'UCaayLD9i5x4MmIoVZxXSv_g', handle: 'TSeriesBhaktiSagar' }];

export const BHAJANS: Bhajan[] = [
  { id: 'hanuman-chalisa', title: { hi: 'श्री हनुमान चालीसा', en: 'Shree Hanuman Chalisa' }, deityId: 'hanuman', artist: { hi: 'हरिहरन', en: 'Hariharan' }, query: 'Shree Hanuman Chalisa Hariharan Gulshan Kumar', trackId: 'hanuman-chalisa' },
  { id: 'om-jai-jagdish', title: { hi: 'ॐ जय जगदीश हरे', en: 'Om Jai Jagdish Hare' }, deityId: 'vishnu', artist: { hi: 'अनुराधा पौडवाल', en: 'Anuradha Paudwal' }, query: 'Om Jai Jagdish Hare aarti Anuradha Paudwal', trackId: 'om-jai-jagdish' },
  { id: 'achyutam-keshavam', title: { hi: 'अच्युतम् केशवम्', en: 'Achyutam Keshavam' }, deityId: 'krishna', query: 'Achyutam Keshavam Krishna Damodaram bhajan' },
  { id: 'shri-ramchandra-kripalu', title: { hi: 'श्री रामचन्द्र कृपालु भजमन', en: 'Shri Ramchandra Kripalu' }, deityId: 'ram', artist: { hi: 'लता मंगेशकर', en: 'Lata Mangeshkar' }, query: 'Shri Ramchandra Kripalu Bhajman Lata Mangeshkar' },
  { id: 'shiv-tandav', title: { hi: 'शिव ताण्डव स्तोत्र', en: 'Shiv Tandav Stotram' }, deityId: 'shiva', query: 'Shiv Tandav Stotram' },
  { id: 'jai-ganesh-deva', title: { hi: 'जय गणेश जय गणेश देवा', en: 'Jai Ganesh Deva' }, deityId: 'ganesha', query: 'Jai Ganesh Jai Ganesh Deva aarti' },
  { id: 'jai-ambe-gauri', title: { hi: 'जय अम्बे गौरी', en: 'Jai Ambe Gauri' }, deityId: 'durga', query: 'Jai Ambe Gauri aarti' },
  { id: 'om-jai-lakshmi-mata', title: { hi: 'ॐ जय लक्ष्मी माता', en: 'Om Jai Lakshmi Mata' }, deityId: 'lakshmi', query: 'Om Jai Lakshmi Mata aarti' },
  { id: 'gayatri-108', title: { hi: 'गायत्री मंत्र (108 बार)', en: 'Gayatri Mantra (108 times)' }, deityId: 'surya', artist: { hi: 'अनुराधा पौडवाल', en: 'Anuradha Paudwal' }, query: 'Gayatri Mantra 108 times Anuradha Paudwal', trackId: 'gayatri' },
  { id: 'mahamrityunjaya-108', title: { hi: 'महामृत्युंजय मंत्र (108 बार)', en: 'Mahamrityunjaya Mantra (108 times)' }, deityId: 'shiva', query: 'Mahamrityunjaya Mantra 108 times', trackId: 'mahamrityunjaya' },
  { id: 'hare-krishna', title: { hi: 'हरे कृष्ण महामंत्र', en: 'Hare Krishna Mahamantra' }, deityId: 'krishna', query: 'Hare Krishna Hare Rama mahamantra kirtan' },
  { id: 'aarti-kunj-bihari', title: { hi: 'आरती कुंजबिहारी की', en: 'Aarti Kunj Bihari Ki' }, deityId: 'krishna', query: 'Aarti Kunj Bihari Ki' },
];

export const bhajanById = (id: string) => BHAJANS.find((b) => b.id === id);

export type Service = 'youtube' | 'ytmusic' | 'spotify' | 'jiosaavn';

export const SERVICES: { id: Service; name: string; color: string }[] = [
  { id: 'youtube', name: 'YouTube', color: '#FF0000' },
  { id: 'ytmusic', name: 'YT Music', color: '#E62117' },
  { id: 'spotify', name: 'Spotify', color: '#1DB954' },
  { id: 'jiosaavn', name: 'JioSaavn', color: '#2BC5B4' },
];

/**
 * https links, not app schemes: iOS and Android hand these to the installed
 * app (universal / app links) and fall back to the browser otherwise, so no
 * Info.plist query-scheme setup is needed.
 */
export function serviceUrl(service: Service, query: string) {
  const q = encodeURIComponent(query);
  switch (service) {
    case 'youtube':
      return `https://www.youtube.com/results?search_query=${q}`;
    case 'ytmusic':
      return `https://music.youtube.com/search?q=${q}`;
    case 'spotify':
      return `https://open.spotify.com/search/${q}`;
    case 'jiosaavn':
      return `https://www.jiosaavn.com/search/${q}`;
  }
}

export const youtubeWatchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

export function liveUrl(src: LiveSource) {
  switch (src.kind) {
    case 'channel':
      return src.handle ? `https://www.youtube.com/@${src.handle}/live` : `https://www.youtube.com/channel/${src.channelId}/live`;
    case 'handle':
      return `https://www.youtube.com/@${src.handle}/live`;
    case 'search':
      return `https://www.youtube.com/results?search_query=${encodeURIComponent(src.query)}&sp=EgJAAQ%253D%253D`;
  }
}
