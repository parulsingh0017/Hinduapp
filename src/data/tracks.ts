import type { Bi } from '@/lib/astro/names';
import type { TextLang } from '@/lib/translit';

import { CONTENT_TRACKS } from './content.generated';

export type TrackKind = 'mantra' | 'aarti' | 'chalisa' | 'stotra' | 'ashtottara' | 'bhajan';

/** A bundled file (require) or a remote URL (CDN). */
export type AudioRef = number | { uri: string };

export type Track = {
  id: string;
  title: Bi;
  deityId: string;
  kind: TrackKind;
  about: Bi;
  /** Original text, one verse per entry; lines inside a verse split on \n. */
  verses: string[];
  /** 'sa' = Sanskrit (keep final "a"), 'hi' = Hindi/Awadhi. Drives transliteration. */
  lang?: TextLang;
  /**
   * Audio source. Built-in tracks point at the placeholder drone; real
   * recordings come from content/ (see CONTENT.md) and replace them by id.
   */
  audio: AudioRef | null;
  /** True while the audio is the placeholder, not a recitation. */
  placeholder?: boolean;
  /** Start time (seconds) of every line, in order, for synced lyrics. */
  timings?: number[];
  /** Who recited it, shown in the player. */
  credit?: string;
  /** License of the recording; content/ refuses tracks without one. */
  license?: string;
};

/** A track as content/ describes it: 'about' is optional. */
export type ContentTrack = Omit<Track, 'about'> & { about?: Bi };

const PLACEHOLDER_AUDIO = require('../../assets/audio/tanpura.mp3');

const BUILT_IN: Track[] = [
  {
    id: 'gayatri',
    title: { hi: 'गायत्री मंत्र', en: 'Gayatri Mantra' },
    deityId: 'surya',
    kind: 'mantra',
    about: {
      hi: 'ऋग्वेद (3.62.10) का मंत्र, सविता देव से बुद्धि को प्रेरित करने की प्रार्थना। प्रातः और संध्या में जप की परंपरा है।',
      en: 'From the Rigveda (3.62.10): a prayer to Savitr to illumine the intellect. Traditionally chanted at dawn and dusk.',
    },
    verses: ['ॐ भूर्भुवः स्वः\nतत्सवितुर्वरेण्यं\nभर्गो देवस्य धीमहि\nधियो यो नः प्रचोदयात्॥'],
    audio: PLACEHOLDER_AUDIO,
    placeholder: true,
  },
  {
    id: 'mahamrityunjaya',
    title: { hi: 'महामृत्युंजय मंत्र', en: 'Mahamrityunjaya Mantra' },
    deityId: 'shiva',
    kind: 'mantra',
    about: {
      hi: 'ऋग्वेद (7.59.12) में त्र्यंबक शिव से भय, रोग और मृत्यु के बंधन से मुक्ति की प्रार्थना।',
      en: 'From the Rigveda (7.59.12): a prayer to three-eyed Shiva for release from fear, illness and the bonds of death.',
    },
    verses: ['ॐ त्र्यम्बकं यजामहे\nसुगन्धिं पुष्टिवर्धनम्।\nउर्वारुकमिव बन्धनान्\nमृत्योर्मुक्षीय माऽमृतात्॥'],
    audio: PLACEHOLDER_AUDIO,
    placeholder: true,
  },
  {
    id: 'karpur-gauram',
    title: { hi: 'कर्पूरगौरं (शिव स्तुति)', en: 'Karpura Gauram' },
    deityId: 'shiva',
    kind: 'stotra',
    about: {
      hi: 'आरती के बाद गाया जाने वाला शिव-पार्वती का ध्यान श्लोक: कपूर जैसे गौर, करुणा के अवतार।',
      en: 'The verse sung after aarti, meditating on Shiva, fair as camphor and the incarnation of compassion, with Bhavani.',
    },
    verses: ['कर्पूरगौरं करुणावतारं\nसंसारसारं भुजगेन्द्रहारम्।\nसदा वसन्तं हृदयारविन्दे\nभवं भवानीसहितं नमामि॥'],
    audio: PLACEHOLDER_AUDIO,
    placeholder: true,
  },
  {
    id: 'vakratunda',
    title: { hi: 'वक्रतुण्ड महाकाय', en: 'Vakratunda Mahakaya' },
    deityId: 'ganesha',
    kind: 'mantra',
    about: {
      hi: 'किसी भी कार्य से पहले गणेश जी से निर्विघ्नता की प्रार्थना।',
      en: 'The prayer to Ganesha for an obstacle-free path before beginning any work.',
    },
    verses: ['वक्रतुण्ड महाकाय\nसूर्यकोटि समप्रभ।\nनिर्विघ्नं कुरु मे देव\nसर्वकार्येषु सर्वदा॥'],
    audio: PLACEHOLDER_AUDIO,
    placeholder: true,
  },
  {
    id: 'hanuman-chalisa',
    title: { hi: 'हनुमान चालीसा', en: 'Hanuman Chalisa' },
    lang: 'hi',
    deityId: 'hanuman',
    kind: 'chalisa',
    about: {
      hi: 'गोस्वामी तुलसीदास रचित चालीस चौपाइयों का स्तोत्र। मंगलवार और शनिवार को पाठ विशेष फलदायी माना जाता है।',
      en: 'Forty verses by Goswami Tulsidas in praise of Hanuman. Recited especially on Tuesdays and Saturdays.',
    },
    verses: [
      'श्रीगुरु चरन सरोज रज, निज मनु मुकुरु सुधारि।\nबरनउँ रघुबर बिमल जसु, जो दायकु फल चारि॥\nबुद्धिहीन तनु जानिके, सुमिरौं पवन-कुमार।\nबल बुधि बिद्या देहु मोहिं, हरहु कलेस बिकार॥',
      'जय हनुमान ज्ञान गुन सागर। जय कपीस तिहुँ लोक उजागर॥\nराम दूत अतुलित बल धामा। अंजनि-पुत्र पवनसुत नामा॥',
      'महाबीर बिक्रम बजरंगी। कुमति निवार सुमति के संगी॥\nकंचन बरन बिराज सुबेसा। कानन कुंडल कुंचित केसा॥',
      'हाथ बज्र औ ध्वजा बिराजै। काँधे मूँज जनेऊ साजै॥\nसंकर सुवन केसरीनंदन। तेज प्रताप महा जग बंदन॥',
      'बिद्यावान गुनी अति चातुर। राम काज करिबे को आतुर॥\nप्रभु चरित्र सुनिबे को रसिया। राम लखन सीता मन बसिया॥',
      'सूक्ष्म रूप धरि सियहिं दिखावा। बिकट रूप धरि लंक जरावा॥\nभीम रूप धरि असुर सँहारे। रामचंद्र के काज सँवारे॥',
      'लाय सजीवन लखन जियाये। श्रीरघुबीर हरषि उर लाये॥\nरघुपति कीन्ही बहुत बड़ाई। तुम मम प्रिय भरतहि सम भाई॥',
      'सहस बदन तुम्हरो जस गावैं। अस कहि श्रीपति कंठ लगावैं॥\nसनकादिक ब्रह्मादि मुनीसा। नारद सारद सहित अहीसा॥',
      'जम कुबेर दिगपाल जहाँ ते। कबि कोबिद कहि सके कहाँ ते॥\nतुम उपकार सुग्रीवहिं कीन्हा। राम मिलाय राज पद दीन्हा॥',
      'तुम्हरो मंत्र बिभीषन माना। लंकेस्वर भए सब जग जाना॥\nजुग सहस्र जोजन पर भानू। लील्यो ताहि मधुर फल जानू॥',
      'प्रभु मुद्रिका मेलि मुख माहीं। जलधि लाँघि गये अचरज नाहीं॥\nदुर्गम काज जगत के जेते। सुगम अनुग्रह तुम्हरे तेते॥',
      'राम दुआरे तुम रखवारे। होत न आज्ञा बिनु पैसारे॥\nसब सुख लहै तुम्हारी सरना। तुम रच्छक काहू को डर ना॥',
      'आपन तेज सम्हारो आपै। तीनों लोक हाँक तें काँपै॥\nभूत पिसाच निकट नहिं आवै। महाबीर जब नाम सुनावै॥',
      'नासै रोग हरै सब पीरा। जपत निरंतर हनुमत बीरा॥\nसंकट तें हनुमान छुड़ावै। मन क्रम बचन ध्यान जो लावै॥',
      'सब पर राम तपस्वी राजा। तिन के काज सकल तुम साजा॥\nऔर मनोरथ जो कोई लावै। सोइ अमित जीवन फल पावै॥',
      'चारों जुग परताप तुम्हारा। है परसिद्ध जगत उजियारा॥\nसाधु संत के तुम रखवारे। असुर निकंदन राम दुलारे॥',
      'अष्ट सिद्धि नौ निधि के दाता। अस बर दीन जानकी माता॥\nराम रसायन तुम्हरे पासा। सदा रहो रघुपति के दासा॥',
      'तुम्हरे भजन राम को पावै। जनम जनम के दुख बिसरावै॥\nअंत काल रघुबर पुर जाई। जहाँ जन्म हरि-भक्त कहाई॥',
      'और देवता चित्त न धरई। हनुमत सेइ सर्ब सुख करई॥\nसंकट कटै मिटै सब पीरा। जो सुमिरै हनुमत बलबीरा॥',
      'जै जै जै हनुमान गोसाईं। कृपा करहु गुरुदेव की नाईं॥\nजो सत बार पाठ कर कोई। छूटहि बंदि महा सुख होई॥',
      'जो यह पढ़ै हनुमान चालीसा। होय सिद्धि साखी गौरीसा॥\nतुलसीदास सदा हरि चेरा। कीजै नाथ हृदय महँ डेरा॥',
      'पवनतनय संकट हरन, मंगल मूरति रूप।\nराम लखन सीता सहित, हृदय बसहु सुर भूप॥',
    ],
    audio: PLACEHOLDER_AUDIO,
    placeholder: true,
  },
  {
    id: 'om-jai-jagdish',
    title: { hi: 'ॐ जय जगदीश हरे', en: 'Om Jai Jagdish Hare' },
    lang: 'hi',
    deityId: 'vishnu',
    kind: 'aarti',
    about: {
      hi: 'पं. श्रद्धाराम फिल्लौरी (19वीं सदी) रचित, उत्तर भारत की सबसे लोकप्रिय आरती।',
      en: 'Composed by Pt. Shardha Ram Phillauri in the 19th century; the most widely sung aarti in North India.',
    },
    verses: [
      'ॐ जय जगदीश हरे, स्वामी जय जगदीश हरे।\nभक्त जनों के संकट, दास जनों के संकट, क्षण में दूर करे॥',
      'जो ध्यावे फल पावे, दुःख बिनसे मन का।\nसुख सम्पति घर आवे, कष्ट मिटे तन का॥',
      'मात पिता तुम मेरे, शरण गहूँ मैं किसकी।\nतुम बिन और न दूजा, आस करूँ मैं जिसकी॥',
      'तुम पूरण परमात्मा, तुम अन्तर्यामी।\nपारब्रह्म परमेश्वर, तुम सब के स्वामी॥',
      'तुम करुणा के सागर, तुम पालनकर्ता।\nमैं सेवक तुम स्वामी, कृपा करो भर्ता॥',
      'तुम हो एक अगोचर, सबके प्राणपति।\nकिस विधि मिलूँ दयामय, तुमको मैं कुमति॥',
      'दीनबन्धु दुखहर्ता, तुम ठाकुर मेरे।\nअपने हाथ उठाओ, द्वार पड़ा तेरे॥',
      'विषय विकार मिटाओ, पाप हरो देवा।\nश्रद्धा भक्ति बढ़ाओ, सन्तन की सेवा॥',
    ],
    audio: PLACEHOLDER_AUDIO,
    placeholder: true,
  },
  {
    id: 'ya-kundendu',
    title: { hi: 'सरस्वती वंदना', en: 'Saraswati Vandana' },
    deityId: 'saraswati',
    kind: 'stotra',
    about: {
      hi: 'कुंद-पुष्प, चंद्रमा और हिम के समान श्वेत, वीणाधारिणी माँ सरस्वती की वंदना।',
      en: 'Salutation to Saraswati, white as jasmine, the moon and snow, holding the veena.',
    },
    verses: [
      'या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता।\nया वीणावरदण्डमण्डितकरा या श्वेतपद्मासना॥\nया ब्रह्माच्युतशंकरप्रभृतिभिर्देवैः सदा वन्दिता।\nसा मां पातु सरस्वती भगवती निःशेषजाड्यापहा॥',
    ],
    audio: PLACEHOLDER_AUDIO,
    placeholder: true,
  },
  {
    id: 'mahalakshmi-mantra',
    title: { hi: 'महालक्ष्मी मंत्र', en: 'Mahalakshmi Mantra' },
    deityId: 'lakshmi',
    kind: 'mantra',
    about: {
      hi: 'शुक्रवार और दीपावली पर समृद्धि और कृपा के लिए जपा जाने वाला बीज मंत्र।',
      en: 'The seed-syllable mantra chanted on Fridays and Diwali for prosperity and grace.',
    },
    verses: ['ॐ श्रीं ह्रीं श्रीं कमले कमलालये प्रसीद प्रसीद।\nश्रीं ह्रीं श्रीं ॐ महालक्ष्म्यै नमः॥'],
    audio: PLACEHOLDER_AUDIO,
    placeholder: true,
  },
  {
    id: 'sarva-mangala',
    title: { hi: 'सर्वमंगल मांगल्ये', en: 'Sarva Mangala Mangalye' },
    deityId: 'durga',
    kind: 'stotra',
    about: {
      hi: 'दुर्गा सप्तशती से देवी की स्तुति: सब मंगलों की मंगलरूपा, शरणागत की रक्षिका।',
      en: 'From the Durga Saptashati: praise of the Goddess, auspiciousness of all that is auspicious, refuge of all.',
    },
    verses: [
      'सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके।\nशरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते॥',
      'या देवी सर्वभूतेषु शक्तिरूपेण संस्थिता।\nनमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः॥',
    ],
    audio: PLACEHOLDER_AUDIO,
    placeholder: true,
  },
  {
    id: 'skanda-gayatri',
    title: { hi: 'सुब्रमण्य गायत्री मंत्र', en: 'Subrahmanya Gayatri' },
    deityId: 'kartikeya',
    kind: 'mantra',
    about: {
      hi: 'षण्मुख कार्तिकेय (मुरुगन) का गायत्री मंत्र, साहस और विजय के लिए।',
      en: 'The Gayatri of six-faced Kartikeya (Murugan), chanted for courage and victory.',
    },
    verses: ['ॐ तत्पुरुषाय विद्महे\nमहासेनाय धीमहि\nतन्नः षण्मुखः प्रचोदयात्॥', 'ॐ शरवणभवाय नमः'],
    audio: PLACEHOLDER_AUDIO,
    placeholder: true,
  },
  {
    id: 'krishnaya-vasudevaya',
    title: { hi: 'कृष्णाय वासुदेवाय', en: 'Krishnaya Vasudevaya' },
    deityId: 'krishna',
    kind: 'mantra',
    about: {
      hi: 'शरणागत के क्लेश हरने वाले गोविंद को बारंबार नमस्कार।',
      en: 'Repeated salutations to Govinda, who removes the sorrows of those who surrender.',
    },
    verses: [
      'कृष्णाय वासुदेवाय हरये परमात्मने।\nप्रणतः क्लेशनाशाय गोविन्दाय नमो नमः॥',
      'हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे।\nहरे राम हरे राम राम राम हरे हरे॥',
    ],
    audio: PLACEHOLDER_AUDIO,
    placeholder: true,
  },
  {
    id: 'ramaya-ramabhadraya',
    title: { hi: 'रामाय रामभद्राय', en: 'Ramaya Ramabhadraya' },
    deityId: 'ram',
    kind: 'mantra',
    about: {
      hi: 'रघुकुल के नाथ, सीतापति श्रीराम को नमन।',
      en: 'Salutation to Rama, lord of the Raghu line and husband of Sita.',
    },
    verses: ['रामाय रामभद्राय रामचन्द्राय वेधसे।\nरघुनाथाय नाथाय सीतायाः पतये नमः॥', 'श्री राम जय राम जय जय राम॥'],
    audio: PLACEHOLDER_AUDIO,
    placeholder: true,
  },
  {
    id: 'shani-mantra',
    title: { hi: 'शनि स्तुति', en: 'Shani Stuti' },
    deityId: 'shani',
    kind: 'mantra',
    about: {
      hi: 'नवग्रह स्तोत्र से शनि देव का ध्यान: नीले अंजन जैसी आभा वाले सूर्यपुत्र।',
      en: 'From the Navagraha Stotra: meditation on Shani, son of Surya, dark as blue collyrium.',
    },
    verses: ['नीलाञ्जनसमाभासं रविपुत्रं यमाग्रजम्।\nछायामार्तण्डसम्भूतं तं नमामि शनैश्चरम्॥', 'ॐ शं शनैश्चराय नमः'],
    audio: PLACEHOLDER_AUDIO,
    placeholder: true,
  },
  {
    id: 'surya-stuti',
    title: { hi: 'सूर्य स्तुति', en: 'Surya Stuti' },
    deityId: 'surya',
    kind: 'mantra',
    about: {
      hi: 'नवग्रह स्तोत्र से सूर्य देव का ध्यान, जपाकुसुम के समान लाल आभा वाले दिवाकर।',
      en: 'From the Navagraha Stotra: meditation on Surya, red as the hibiscus, destroyer of darkness.',
    },
    verses: ['जपाकुसुमसंकाशं काश्यपेयं महाद्युतिम्।\nतमोऽरिं सर्वपापघ्नं प्रणतोऽस्मि दिवाकरम्॥'],
    audio: PLACEHOLDER_AUDIO,
    placeholder: true,
  },
];

/**
 * Built-in catalogue merged with content/ tracks. A content track with the
 * same id replaces the built-in one (that is how a real recording takes
 * over from the placeholder); new ids are appended.
 */
export const TRACKS: Track[] = (() => {
  const byId = new Map(BUILT_IN.map((t) => [t.id, t] as const));
  for (const c of CONTENT_TRACKS) byId.set(c.id, { about: { hi: '', en: '' }, ...byId.get(c.id), ...c, placeholder: false });
  return [...byId.values()];
})();

/** Every line of a track, flattened across verses. */
export const trackLines = (t: Track) => t.verses.flatMap((v) => v.split('\n'));

export const trackById = (id: string) => TRACKS.find((t) => t.id === id);

/** Daily prayer sequence for each weekday (0 = Sunday). */
export const DAILY_PRAYER: { title: Bi; trackIds: string[] }[] = [
  { title: { hi: 'रविवार प्रार्थना', en: 'Sunday Prayer' }, trackIds: ['vakratunda', 'gayatri', 'surya-stuti', 'om-jai-jagdish'] },
  { title: { hi: 'सोमवार प्रार्थना', en: 'Monday Prayer' }, trackIds: ['vakratunda', 'mahamrityunjaya', 'karpur-gauram'] },
  { title: { hi: 'मंगलवार प्रार्थना', en: 'Tuesday Prayer' }, trackIds: ['vakratunda', 'om-hanumate-namah', 'hanuman-chalisa', 'skanda-gayatri'] },
  { title: { hi: 'बुधवार प्रार्थना', en: 'Wednesday Prayer' }, trackIds: ['vakratunda', 'om-aim-saraswatyai', 'krishnaya-vasudevaya', 'ya-kundendu'] },
  { title: { hi: 'गुरुवार प्रार्थना', en: 'Thursday Prayer' }, trackIds: ['vakratunda', 'shri-hari-stotram', 'ramaya-ramabhadraya', 'om-jai-jagdish'] },
  { title: { hi: 'शुक्रवार प्रार्थना', en: 'Friday Prayer' }, trackIds: ['vakratunda', 'om-mahalakshmi-namo', 'mahalakshmi-mantra', 'sarva-mangala'] },
  { title: { hi: 'शनिवार प्रार्थना', en: 'Saturday Prayer' }, trackIds: ['vakratunda', 'om-hanumate-namah', 'shani-mantra', 'hanuman-chalisa'] },
];
