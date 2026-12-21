# AI singing prompts: one-minute sung mantras

These prompts are for an AI song tool (Suno, Udio, Abracadabrax or similar). They produce the same format as the reference app's player: a **sung mantra of about one minute**, chanted 3 times over a soft drone, mastered loud and clean, that can loop.

What the reference track has (from its "Lakshmi Gayatri Mantra", 0:52):
- **Voice:** a melodic sung voice, not flat recitation; long held notes, with *s* and *sh* clearly audible.
- **Backing:** a constant drone, a soft pad and a bell or chime near the end. No drums.
- **Mix:** loud and dense, like streaming pop. The app's importer normalises the level, so don't worry about it.

## How to use

1. Paste the **style** into the tool's style field and the **lyrics** into its lyrics field.
2. Generate 2–4 takes per mantra. Keep the one with the cleanest pronunciation, not the prettiest melody.
3. If the Devanagari lyrics come out mispronounced, try again with the **phonetic** lines instead. Tools often sing romanised Sanskrit more accurately.
4. Name files with the app's ids (`gayatri.mp3`, `vakratunda.mp3` …), zip them and send them. The importer does the rest.
5. **Before release, a pandit listens to every file.** A wrong syllable in a mantra is worse than silence.

Rights: the free plans of most AI music tools don't allow commercial use. Generate on a paid plan whose terms let you use the output in an app.

## Shared style

Use this for every mantra, changing only the voice line:

```
Indian devotional Sanskrit mantra chant, [VOICE], slow and meditative, 66 bpm,
tanpura drone, soft warm string pad, gentle harmonium, small temple bells,
no drums, no beat, reverent, intimate, clean studio vocal, clear diction,
loopable, about 60 seconds
```

Exclude / negative style (if the tool has it): `pop beat, EDM, trap, rap, autotune effect, English`

| Voice | Use for |
|---|---|
| `soft female voice` | Lakshmi, Saraswati, Durga, Krishna, Gayatri |
| `deep calm male voice` | Shiva, Hanuman, Shani, Surya, Ganesha, Ram, Kartikeya |

Structure for every lyric: a short instrumental intro, the mantra **three times**, then "ॐ" held into a bell fade:

```
[Intro: tanpura and bells]
<mantra>
<mantra>
<mantra>
[Outro]
ॐ
[Bells fade out]
```

## The mantras

### vakratunda: Vakratunda Mahakaya (Ganesha, plays every day, do this first)
Voice: deep calm male voice

```
वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।
निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥
```
Phonetic:
```
vakra-tunda mahaa-kaaya, soorya-koti sama-prabha
nir-vighnam kuru me deva, sarva-kaaryeshu sarvadaa
```

### gayatri: Gayatri Mantra (Sunday)
Voice: soft female voice. (A real recording is already in the app; this is optional.)

```
ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं
भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्॥
```
Phonetic:
```
om bhoor bhuvah svah, tat savitur varenyam
bhargo devasya dheemahi, dhiyo yo nah prachodayaat
```

### mahamrityunjaya: Mahamrityunjaya Mantra (Monday)
Voice: deep calm male voice

```
ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्।
उर्वारुकमिव बन्धनान् मृत्योर्मुक्षीय माऽमृतात्॥
```
Phonetic:
```
om tryambakam yajaamahe, sugandhim pushti-vardhanam
urvaarukam-iva bandhanaan, mrityor muksheeya maa-mritaat
```

### karpur-gauram: Karpura Gauram (Monday)
Voice: deep calm male voice

```
कर्पूरगौरं करुणावतारं संसारसारं भुजगेन्द्रहारम्।
सदा वसन्तं हृदयारविन्दे भवं भवानीसहितं नमामि॥
```
Phonetic:
```
karpoora-gauram karunaa-avataaram, samsaara-saaram bhujagendra-haaram
sadaa vasantam hridayaa-ravinde, bhavam bhavaanee-sahitam namaami
```

### skanda-gayatri: Subrahmanya Gayatri (Tuesday)
Voice: deep calm male voice

```
ॐ तत्पुरुषाय विद्महे महासेनाय धीमहि
तन्नः षण्मुखः प्रचोदयात्॥
ॐ शरवणभवाय नमः
```
Phonetic:
```
om tat-purushaaya vidmahe, mahaa-senaaya dheemahi
tanno shanmukhah prachodayaat
om sharavana-bhavaaya namah
```

### krishnaya-vasudevaya: Krishnaya Vasudevaya (Wednesday)
Voice: soft female voice

```
कृष्णाय वासुदेवाय हरये परमात्मने।
प्रणतः क्लेशनाशाय गोविन्दाय नमो नमः॥
हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे।
हरे राम हरे राम राम राम हरे हरे॥
```
Phonetic:
```
krishnaaya vaasudevaaya, haraye paramaatmane
pranatah klesha-naashaaya, govindaaya namo namah
hare krishna hare krishna, krishna krishna hare hare
hare raama hare raama, raama raama hare hare
```

### ya-kundendu: Saraswati Vandana (Wednesday)
Voice: soft female voice. This one is long, so sing it **once**, not three times.

```
या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता।
या वीणावरदण्डमण्डितकरा या श्वेतपद्मासना॥
या ब्रह्माच्युतशंकरप्रभृतिभिर्देवैः सदा वन्दिता।
सा मां पातु सरस्वती भगवती निःशेषजाड्यापहा॥
```
Phonetic:
```
yaa kundendu-tushaara-haara-dhavalaa, yaa shubhra-vastraa-vritaa
yaa veenaa-vara-danda-mandita-karaa, yaa shveta-padmaa-sanaa
yaa brahmaa-chyuta-shankara-prabhritibhir, devaih sadaa vanditaa
saa maam paatu saraswatee bhagavatee, nihshesha-jaadyaa-pahaa
```

### ramaya-ramabhadraya: Ramaya Ramabhadraya (Thursday)
Voice: deep calm male voice

```
रामाय रामभद्राय रामचन्द्राय वेधसे।
रघुनाथाय नाथाय सीतायाः पतये नमः॥
श्री राम जय राम जय जय राम॥
```
Phonetic:
```
raamaaya raama-bhadraaya, raama-chandraaya vedhase
raghu-naathaaya naathaaya, seetaayaah pataye namah
shree raam jay raam jay jay raam
```

### mahalakshmi-mantra: Mahalakshmi Mantra (Friday)
Voice: soft female voice

```
ॐ श्रीं ह्रीं श्रीं कमले कमलालये प्रसीद प्रसीद।
श्रीं ह्रीं श्रीं ॐ महालक्ष्म्यै नमः॥
```
Phonetic:
```
om shreem hreem shreem, kamale kamalaa-laye praseeda praseeda
shreem hreem shreem om, mahaa-lakshmyai namah
```

### sarva-mangala: Sarva Mangala Mangalye (Friday)
Voice: soft female voice

```
सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके।
शरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते॥
या देवी सर्वभूतेषु शक्तिरूपेण संस्थिता।
नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः॥
```
Phonetic:
```
sarva-mangala-maangalye, shive sarvaartha-saadhike
sharanye tryambake gauri, naaraayani namostu te
yaa devee sarva-bhooteshu, shakti-roopena samsthitaa
namas-tasyai namas-tasyai, namas-tasyai namo namah
```

### shani-mantra: Shani Stuti (Saturday)
Voice: deep calm male voice

```
नीलाञ्जनसमाभासं रविपुत्रं यमाग्रजम्।
छायामार्तण्डसम्भूतं तं नमामि शनैश्चरम्॥
ॐ शं शनैश्चराय नमः
```
Phonetic:
```
neelaanjana-samaa-bhaasam, ravi-putram yamaa-grajam
chhaayaa-maartanda-sambhootam, tam namaami shanaish-charam
om sham shanaish-charaaya namah
```

### surya-stuti: Surya Stuti (Sunday)
Voice: deep calm male voice

```
जपाकुसुमसंकाशं काश्यपेयं महाद्युतिम्।
तमोऽरिं सर्वपापघ्नं प्रणतोऽस्मि दिवाकरम्॥
```
Phonetic:
```
japaa-kusuma-sankaasham, kaashya-peyam mahaa-dyutim
tamo-rim sarva-paapa-ghnam, pranato-smi divaa-karam
```

## The two long songs

These need a full song, not a one-minute loop. Take the full text from `docs/audio/recording-scripts.md`.

**hanuman-chalisa** (Tuesday and Saturday, 47 lines, aim for 7–9 minutes):
```
Hindi devotional bhajan, Hanuman Chalisa in Awadhi, deep devotional male voice,
steady 90 bpm, dholak and manjira, harmonium, tanpura, soft chorus on the doha,
temple atmosphere, clear diction, traditional melody, no electronic beat
```
Most tools cap a song at 4–8 minutes. If yours does, generate it in two halves (up to chaupai 20, then the rest) with the same style, and the importer joins them.

**om-jai-jagdish** (Sunday and Thursday aarti, 17 lines, 4–5 minutes):
```
Hindi aarti, Om Jai Jagdish Hare, warm male and female voices together,
traditional aarti melody, harmonium, dholak, manjira, conch shell at the start,
big temple bell on every line, joyful and devotional, clear diction
```

People know these two by heart and will notice any change to the tune. Ask for the **traditional melody**, and reject takes that invent a new one.
