/**
 * Devanagari → IAST transliteration, akshara (syllable) splitting with
 * Sanskrit syllable weight (laghu/guru), and pronunciation hints.
 *
 * Everything here is algorithmic: it reads the script, it does not "hear"
 * anything. Vowel length, visarga, conjuncts and sibilants are written in the
 * script, so they can be shown exactly. Tone, pace and melody cannot; those
 * need a teacher's recording.
 */
import type { Bi } from './astro/names';

export type TextLang = 'sa' | 'hi';

const CONS: Record<string, string> = {
  क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'ṅ',
  च: 'c', छ: 'ch', ज: 'j', झ: 'jh', ञ: 'ñ',
  ट: 'ṭ', ठ: 'ṭh', ड: 'ḍ', ढ: 'ḍh', ण: 'ṇ',
  त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n',
  प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm',
  य: 'y', र: 'r', ल: 'l', व: 'v', ळ: 'ḷ',
  श: 'ś', ष: 'ṣ', स: 's', ह: 'h',
};
/** Consonant + nukta (Hindi/Urdu sounds). */
const NUKTA: Record<string, string> = { क: 'q', ख: 'x', ग: 'ġ', ज: 'z', ड: 'ṙ', ढ: 'ṙh', फ: 'f', य: 'ẏ' };
/** U+0958–U+095F: precomposed nukta letters. NFC already splits them, this is a safety net. */
const PRECOMPOSED_NUKTA = /[\u0958-\u095F]/g;
const NUKTA_BASE = '\u0915\u0916\u0917\u091C\u0921\u0922\u092B\u092F';

const VOWELS: Record<string, string> = {
  अ: 'a', आ: 'ā', इ: 'i', ई: 'ī', उ: 'u', ऊ: 'ū', ऋ: 'ṛ', ॠ: 'ṝ', ऌ: 'ḷ',
  ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au', ऑ: 'ŏ', ऍ: 'ê',
};
const MATRAS: Record<string, string> = {
  'ा': 'ā', 'ि': 'i', 'ी': 'ī', 'ु': 'u', 'ू': 'ū', 'ृ': 'ṛ', 'ॄ': 'ṝ', 'ॢ': 'ḷ',
  'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'ŏ', 'ॅ': 'ê',
};
const LONG = new Set(['ā', 'ī', 'ū', 'ṝ', 'e', 'ai', 'o', 'au']);
const VIRAMA = '्';
const NUKTA_SIGN = '़';
const ANUSVARA = 'ं';
const CHANDRABINDU = 'ँ';
const VISARGA = 'ः';
const AVAGRAHA = 'ऽ';
const DIGITS = '०१२३४५६७८९';

/** Nasal for an anusvara before a consonant of each class (Sanskrit). */
function homorganicNasal(next: string | undefined): string {
  if (!next) return 'ṃ';
  if ('कखगघङ'.includes(next)) return 'ṅ';
  if ('चछजझञ'.includes(next)) return 'ñ';
  if ('टठडढण'.includes(next)) return 'ṇ';
  if ('तथदधन'.includes(next)) return 'n';
  if ('पफबभम'.includes(next)) return 'm';
  return 'ṃ';
}

export type Akshara = {
  /** Devanagari as written. */
  deva: string;
  /** IAST for this akshara (inherent 'a' included unless deleted). */
  roman: string;
  /** Number of consonants before the vowel (2+ = conjunct). */
  onset: number;
  vowel: string | null;
  /** Trailing anusvara / visarga / chandrabindu. */
  mark: 'ṃ' | 'ḥ' | 'm̐' | null;
  /** Ends in a virama (dead consonant), e.g. word-final halant. */
  dead: boolean;
  /** Filled by `weigh`. */
  guru?: boolean;
};

export type Token = { kind: 'word'; aksharas: Akshara[] } | { kind: 'space' | 'punct'; text: string };

const isCons = (ch: string) => ch in CONS;

/** Split a line into words of aksharas plus punctuation/space tokens. */
export function tokenize(line: string): Token[] {
  const s = line.normalize('NFC').replace(PRECOMPOSED_NUKTA, (c) => NUKTA_BASE[c.charCodeAt(0) - 0x958] + NUKTA_SIGN);
  const out: Token[] = [];
  let word: Akshara[] = [];
  const flush = () => {
    if (word.length) out.push({ kind: 'word', aksharas: word });
    word = [];
  };
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (isCons(ch)) {
      let deva = '';
      let roman = '';
      let onset = 0;
      // consonant (+nukta) (+virama + consonant)*
      for (;;) {
        const c = s[i];
        deva += c;
        i++;
        let r = CONS[c];
        if (s[i] === NUKTA_SIGN) {
          deva += NUKTA_SIGN;
          r = NUKTA[c] ?? r;
          i++;
        }
        roman += r;
        onset++;
        if (s[i] === VIRAMA && isCons(s[i + 1] ?? '')) {
          deva += VIRAMA;
          i++;
          continue;
        }
        break;
      }
      let vowel: string | null = 'a';
      let dead = false;
      if (s[i] === VIRAMA) {
        deva += VIRAMA;
        vowel = null;
        dead = true;
        i++;
      } else if (s[i] in MATRAS) {
        vowel = MATRAS[s[i]];
        deva += s[i];
        i++;
      }
      const ak: Akshara = { deva, roman: roman + (vowel ?? ''), onset, vowel, mark: null, dead };
      i = takeMark(s, i, ak);
      word.push(ak);
    } else if (ch in VOWELS) {
      const ak: Akshara = { deva: ch, roman: VOWELS[ch], onset: 0, vowel: VOWELS[ch], mark: null, dead: false };
      i = takeMark(s, i + 1, ak);
      word.push(ak);
    } else if (ch === 'ॐ') {
      word.push({ deva: 'ॐ', roman: 'oṃ', onset: 0, vowel: 'o', mark: 'ṃ', dead: false });
      i++;
    } else if (ch === AVAGRAHA) {
      word.push({ deva: AVAGRAHA, roman: "'", onset: 0, vowel: null, mark: null, dead: false });
      i++;
    } else if (/\s/.test(ch)) {
      flush();
      let t = '';
      while (i < s.length && /\s/.test(s[i])) t += s[i++];
      out.push({ kind: 'space', text: t });
    } else {
      flush();
      const d = DIGITS.indexOf(ch);
      out.push({ kind: 'punct', text: ch === '।' ? '|' : ch === '॥' ? '||' : d >= 0 ? String(d) : ch });
      i++;
    }
  }
  flush();
  return out;
}

function takeMark(s: string, i: number, ak: Akshara) {
  const m = s[i];
  if (m === ANUSVARA || m === VISARGA || m === CHANDRABINDU) {
    ak.deva += m;
    ak.mark = m === ANUSVARA ? 'ṃ' : m === VISARGA ? 'ḥ' : 'm̐';
    return i + 1;
  }
  return i;
}

/**
 * Hindi/Awadhi drop the inherent 'a' at the end of a word (राम → rām, not
 * rāma). Sanskrit never does. This applies only the safe word-final rule;
 * medial deletion (e.g. नमकीन → namkīn) is left alone on purpose.
 */
function deleteFinalSchwa(word: Akshara[]) {
  const last = word[word.length - 1];
  if (word.length > 1 && last.onset > 0 && last.vowel === 'a' && !last.mark) {
    last.roman = last.roman.replace(/a$/, '');
    last.vowel = null;
  }
}

/** Mark each akshara guru (heavy, 2 mātrā) or laghu (light, 1 mātrā). */
function weigh(aks: Akshara[]) {
  for (let k = 0; k < aks.length; k++) {
    const a = aks[k];
    const next = aks[k + 1];
    a.guru = !!(a.vowel && (LONG.has(a.vowel) || a.mark === 'ṃ' || a.mark === 'ḥ' || a.mark === 'm̐' || (next && next.onset >= 2) || (next && next.dead)));
  }
}

export type Analysed = { tokens: Token[]; roman: string };

/** Full analysis of one line: tokens with weights, plus a plain IAST string. */
export function analyse(line: string, lang: TextLang): Analysed {
  const tokens = tokenize(line);
  const all: Akshara[] = [];
  for (const t of tokens) if (t.kind === 'word') all.push(...t.aksharas);
  // Anusvara before a consonant is spoken as that consonant's nasal in
  // Sanskrit (शंकर → śaṅkara). Strict IAST writes ṃ; we show the spoken form.
  for (let k = 0; k < all.length; k++) {
    const a = all[k];
    if (a.mark === 'ṃ' && a.deva !== 'ॐ') {
      const n = lang === 'sa' ? homorganicNasal(all[k + 1]?.deva[0]) : 'ṃ';
      a.roman += n === 'ṃ' && lang === 'hi' ? 'ṁ' : n;
    } else if (a.mark === 'ḥ' || a.mark === 'm̐') a.roman += a.mark;
  }
  if (lang === 'hi') for (const t of tokens) if (t.kind === 'word') deleteFinalSchwa(t.aksharas);
  weigh(all);
  const roman = tokens.map((t) => (t.kind === 'word' ? t.aksharas.map((a) => a.roman).join('') : t.text)).join('');
  return { tokens, roman };
}

/** Plain IAST for a whole (multi-line) text. */
export function toIAST(text: string, lang: TextLang = 'sa') {
  return text
    .split('\n')
    .map((l) => analyse(l, lang).roman)
    .join('\n');
}

export type Hint = { id: string; title: Bi; body: Bi; example?: string };

const HINTS: Record<string, Omit<Hint, 'id' | 'example'>> = {
  long: {
    title: { hi: 'दीर्घ स्वर को दुगना खींचें', en: 'Hold long vowels twice as long' },
    body: { hi: 'आ, ई, ऊ, ए, ऐ, ओ, औ = दो मात्रा। अ, इ, उ = एक मात्रा। मंत्र में यही लय है।', en: 'ā ī ū e ai o au take two beats; a i u take one. That beat is the rhythm of the mantra.' },
  },
  visarga: {
    title: { hi: 'विसर्ग (ः) = हल्की साँस', en: 'Visarga (ḥ) is a soft breath' },
    body: { hi: 'विसर्ग पिछले स्वर की गूँज के साथ हल्का "ह" है: नमः = नमह, शान्तिः = शान्तिहि।', en: 'A light "h" that echoes the vowel before it: namaḥ ≈ nama-ha, śāntiḥ ≈ śānti-hi.' },
  },
  anusvara: {
    title: { hi: 'अनुस्वार (ं) अगले व्यंजन से मिलता है', en: 'Anusvara (ṃ) takes the next sound’s nasal' },
    body: { hi: 'शंकर = शङ्कर (ṅ), संजय = सञ्जय (ñ), सन्त = सन्त (n), कंप = कम्प (m)।', en: 'śaṃkara is said śaṅkara, saṃjaya → sañjaya, saṃta → santa, kaṃpa → kampa.' },
  },
  conjunct: {
    title: { hi: 'संयुक्त अक्षर से पहले रुकें', en: 'Lean on the syllable before a conjunct' },
    body: { hi: 'संयुक्त व्यंजन (जैसे त्त्व, क्र, द्य) से पहले का अक्षर भारी (गुरु) होता है: सत्-त्व, धर्-म।', en: 'Before a cluster (ttva, kra, dya) the previous syllable becomes heavy: sat-tva, dhar-ma.' },
  },
  sha: {
    title: { hi: 'श, ष, स: तीन अलग ध्वनियाँ', en: 'ś, ṣ, s are three different sounds' },
    body: { hi: 'श = तालु से "श" (शिव)। ष = जीभ ऊपर मोड़कर (विष्णु)। स = दाँतों से (सत्य)।', en: 'ś: palatal "sh" (Śiva). ṣ: tongue curled back (Viṣṇu). s: at the teeth (satya).' },
  },
  jna: {
    title: { hi: 'ज्ञ = ज् + ञ', en: 'jña is j + ñ' },
    body: { hi: 'उत्तर भारत में "ग्य", महाराष्ट्र में "द्न्य"। शास्त्रीय उच्चारण ज्+ञ के निकट है।', en: 'Said "gya" in the north and "dnya" in Maharashtra; the classical sound is close to j + ñ.' },
  },
  ri: {
    title: { hi: 'ऋ एक स्वर है', en: 'ṛ is a vowel' },
    body: { hi: 'उत्तर में "रि", दक्षिण में "रु" बोला जाता है। यह छोटा स्वर है, खींचें नहीं।', en: 'Said "ri" in the north and "ru" in the south. It is short; do not stretch it.' },
  },
  finalA: {
    title: { hi: 'संस्कृत में अंतिम "अ" न छोड़ें', en: 'Keep the final "a" in Sanskrit' },
    body: { hi: 'हिंदी में राम = "राम्", पर संस्कृत में "रामा" नहीं, "राम-अ" (rāma)। छोटा, पर सुनाई दे।', en: 'Hindi says "Rām"; Sanskrit says "Rāma": a short "a" that is still heard.' },
  },
  retroflex: {
    title: { hi: 'ट वर्ग: जीभ ऊपर मोड़ें', en: 'ṭ ḍ ṇ: curl the tongue back' },
    body: { hi: 'ट, ड, ण में जीभ तालु की ओर मुड़ती है; त, द, न में दाँतों को छूती है।', en: 'For ṭ ḍ ṇ the tongue curls to the roof; for t d n it touches the teeth.' },
  },
  va: {
    title: { hi: 'व = "व" और "w" के बीच', en: 'v sits between "v" and "w"' },
    body: { hi: 'होंठ हल्के से मिलें, दाँत से न दबाएँ: स्वाहा, देव।', en: 'Lips lightly together, no teeth: svāhā, deva.' },
  },
  schwaHindi: {
    title: { hi: 'यह हिंदी/अवधी पाठ है', en: 'This text is Hindi/Awadhi' },
    body: { hi: 'यहाँ शब्द के अंत का "अ" नहीं बोला जाता: "राम" = rām। रोमन में यह दिखाया गया है।', en: 'Word-final "a" is silent here: "rām", not "rāma". The roman text reflects this.' },
  },
};

/** Which hints apply to a text, each with one example word from the text. */
export function hintsFor(text: string, lang: TextLang): Hint[] {
  const words = text.split(/[\s।॥,]+/).filter(Boolean);
  const find = (re: RegExp) => words.find((w) => re.test(w));
  const found: Hint[] = [];
  const add = (id: keyof typeof HINTS, re: RegExp | null) => {
    const ex = re ? find(re) : undefined;
    if (re && !ex) return;
    found.push({ id, ...HINTS[id], example: ex });
  };
  if (lang === 'hi') add('schwaHindi', null);
  add('long', /[ाीूेैोौआईऊएऐओऔ]/);
  add('visarga', /ः/);
  if (lang === 'sa') add('anusvara', /ं[क-ह]/);
  add('conjunct', /[क-ह]्[क-ह]/);
  add('sha', /[शष]/);
  add('jna', /ज्ञ/);
  add('ri', /[ऋृ]/);
  add('retroflex', /[टठडढण]/);
  add('va', /व/);
  if (lang === 'sa') add('finalA', /[क-ह]$/);
  return found;
}
