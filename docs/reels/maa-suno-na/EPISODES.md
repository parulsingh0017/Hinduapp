# "माँ, सुनो ना…": the first ten episodes

Week by week, in order. Each episode runs 35–55 s and follows the shape, look and rules in `README.md`.

**How the scripts are written:**
- The baby speaks every `text`. `key` is the gold word.
- Scenes:
  - `womb`: inside, colour;
  - `shadow`: the mother's world as shadow play on the womb wall;
  - `close`: a close-up of one part of the baby;
  - `cord`: along the golden cord to the placenta.
- Replace the first beat with hook A or hook B to make the two test versions. Everything after it stays the same.
- Lines run 4–8 words. If the renderer enforces 5 words, split at the comma.
- **Every line is written so the baby is neither a boy nor a girl** (see README). Keep it that way when editing.

---

## 1. हफ़्ता 12 · मेरा खाना कहाँ से आता है?

**Size badge:** नींबू

- **Hook A:** "माँ, मेरे पास मुँह है… पर खाना मुँह से नहीं आता!" ("Maa, I have a mouth… but food doesn't come through it!")
- **Hook B:** "माँ, आज तुमने जो रोटी खाई — उसका एक हिस्सा मुझ तक आया।" ("Maa, part of the roti you ate today reached me.")

```js
const BEATS = [
  { scene: 'womb', text: '[HOOK]', sfx: 'pop' },
  { scene: 'womb', beat: 'look', text: 'तो खाना आता कहाँ से है?', key: 'खाना' },
  { scene: 'cord', text: 'मेरे पेट से एक डोर निकलती है —', key: 'डोर', sfx: 'shimmer' },
  { scene: 'cord', beat: 'name', text: 'इसे कहते हैं नाल।', key: 'नाल' },
  { scene: 'cord', beat: 'up', text: 'नाल जुड़ी है आँवल से,', key: 'आँवल' },
  { scene: 'cord', beat: 'up', text: 'जिसे डॉक्टर प्लेसेंटा कहते हैं।', key: 'प्लेसेंटा' },
  { scene: 'shadow', beat: 'eat', text: 'तुम खाती हो, खाना तुम्हारे खून में जाता है,', key: 'खून' },
  { scene: 'cord', beat: 'flow', text: 'आँवल उसमें से छाँटकर', key: 'छाँटकर' },
  { scene: 'cord', beat: 'down', text: 'खाना और ऑक्सीजन मुझे भेजता है।', key: 'ऑक्सीजन', sfx: 'flow' },
  { scene: 'cord', beat: 'wall', text: 'तुम्हारा खून और मेरा खून मिलते नहीं —', key: 'मिलते' },
  { scene: 'cord', beat: 'wall', text: 'बीच में एक बहुत पतली दीवार है।', key: 'दीवार' },
  { scene: 'cord', beat: 'smoke', text: 'पर बीड़ी-गुटखे का ज़हर भी इसी रास्ते आता है।', key: 'ज़हर', sfx: 'low' },
  { scene: 'shadow', beat: 'papa', text: 'पापा की बीड़ी का धुआँ भी।', key: 'धुआँ' },
  { scene: 'womb', beat: 'build', text: 'तुम जो खाती हो, उसी से', key: 'उसी' },
  { scene: 'womb', beat: 'build', text: 'मेरी हड्डियाँ, मेरा दिमाग बनता है।', key: 'हड्डियाँ' },
  { scene: 'womb', beat: 'payoff', text: 'तुम्हारी थाली से ही मेरा घर बनता है।', key: 'थाली', silence: true },
];
```

**Pictures:**
- **The hook:** the baby, eyes closed, opens its tiny mouth, and nothing comes in. Then it puts a finger to its lips: "shh, I'll tell you".
- **The cord:** the camera travels up the golden cord like a lift, to the placenta glowing on the wall, its red roots spreading into the wall.
- **The `eat` beat:** shadow play of the mother eating roti and dal. Gold dots run from the shadow down into the roots and along the cord.
- **The `wall` beats:** a close-up of a thin membrane. Red dots (her blood) on one side, gold dots (food and oxygen) slipping through it; the red dots stay behind.
- **The `smoke` beat:** still on the close-up of the wall, grey wisps slip through it alongside the food.
- **The `papa` beat:** a shadow of papa with a beedi; he looks at the belly, puts it out, and the shadow of his hand rests on the belly.
- **The `build` beats:** the gold dots stack into a tiny glowing skeleton and a brain outline inside the baby, like rangoli filling in.
- **The payoff:** the mother's shadow thali on the wall, and the baby curled beneath it as if it were the roof of a house.

- **Comment question:** "आज आपकी थाली में क्या था? 👇" ("What was on your thali today?")
- **Facts to check:** the cord and placenta carry food and oxygen; the mother's and baby's blood doesn't mix; nicotine and tobacco smoke, including someone else's, reach the baby. Check against WHO and NHS pages on the placenta and on smoking in pregnancy.

---

## 2. हफ़्ता 16 · माँ, तुम्हारी चाय…

**Size badge:** अमरूद

- **Hook A:** "माँ, तुम्हारी चाय… मेरा आयरन चुरा लेती है!" ("Maa, your chai steals my iron!")
- **Hook B:** "माँ, वो लाल गोली रोज़ लेती हो ना? उसके साथ एक गड़बड़ हो रही है।" ("Maa, you take that red tablet every day, right? Something's going wrong with it.")

```js
const BEATS = [
  { scene: 'womb', text: '[HOOK]', sfx: 'pop' },
  { scene: 'womb', beat: 'blood', text: 'मेरे लिए खून बनाने में', key: 'खून' },
  { scene: 'womb', beat: 'blood', text: 'तुम्हें बहुत आयरन चाहिए।', key: 'आयरन' },
  { scene: 'shadow', beat: 'grow', text: 'प्रेग्नेंसी में तुम्हारा खून लगभग डेढ़ गुना हो जाता है!', key: 'डेढ़', sfx: 'whoosh' },
  { scene: 'shadow', beat: 'asha', text: 'इसीलिए आशा दीदी ने लाल गोली दी है।', key: 'लाल' },
  { scene: 'shadow', beat: 'chai', text: 'पर जब तुम खाने के साथ चाय पीती हो —', key: 'चाय', sfx: 'pour' },
  { scene: 'cord', beat: 'grab', text: 'चाय आयरन को पकड़ लेती है,', key: 'पकड़' },
  { scene: 'cord', beat: 'grab', text: 'और वो मुझ तक पूरा नहीं पहुँचता।', key: 'पूरा' },
  { scene: 'shadow', beat: 'clock', text: 'चाय छोड़नी नहीं है, माँ —', key: 'छोड़नी' },
  { scene: 'shadow', beat: 'clock', text: 'बस खाने से एक घंटा पहले या बाद।', key: 'घंटा', sfx: 'tick' },
  { scene: 'shadow', beat: 'lemon', text: 'गोली के साथ नींबू, आँवला, संतरा —', key: 'नींबू' },
  { scene: 'cord', beat: 'help', text: 'ये आयरन को मुझ तक पहुँचाते हैं।', key: 'पहुँचाते', sfx: 'shimmer' },
  { scene: 'shadow', beat: 'two', text: 'और कैल्शियम की गोली, आयरन के साथ नहीं।', key: 'साथ' },
  { scene: 'shadow', beat: 'ask', text: 'कितनी लेनी है, आशा दीदी से पूछना।', key: 'पूछना' },
  { scene: 'womb', beat: 'payoff', text: 'एक घंटे का फ़र्क — मेरे लिए बड़ा फ़र्क।', key: 'फ़र्क', silence: true },
];
```

**Pictures:**
- **The iron:** drawn as small red-gold beads travelling down the cord.
- **The `grab` beats:** a cartoon chai cup's steam curls into little brown hands that catch the beads mid-cord. The baby, arms crossed, gives the cup a look.
- **The `clock` beats:** a shadow clock on the wall, with the chai cup moving one hour away from the thali.
- **The `lemon` beat:** a lemon, an amla and an orange glow and escort the beads safely through.
- **The `two` beat:** two tablet shadows, calcium and red iron, placed apart on the shelf.
- **The `asha` beat:** the ASHA worker's shadow in a saree, handing over a strip of red tablets. Show her as warm and familiar.

- **Comment question:** "चाय वाली मम्मियाँ ☕, कमेंट में हाथ उठाओ! और बताओ, दिन में कितनी चाय?" ("Chai-loving mummies, raise your hand in the comments! And how many cups a day?")
- **Facts to check:**
  - blood volume rises about 40–50 % in pregnancy;
  - tea's tannins reduce absorption of iron from plants and from tablets, so keep about an hour's gap;
  - vitamin C helps absorption;
  - calcium and iron tablets shouldn't be taken together.

  Check against the MoHFW Anemia Mukt Bharat guidance (the red IFA tablet is for pregnant women) and ICMR-NIN.

---

## 3. हफ़्ता 20 · कुछ ऐसा जो सिर्फ़ मेरा है

**Size badge:** केला

- **Hook A:** "माँ, आज मेरे पास कुछ ऐसा बना — जो पूरी दुनिया में किसी के पास नहीं!" ("Maa, today I got something nobody else in the whole world has!")
- **Hook B:** "800 करोड़ लोग… और एक भी मेरे जैसा नहीं!" ("800 crore people… and not one like me!")

```js
const BEATS = [
  { scene: 'womb', text: '[HOOK]', sfx: 'pop' },
  { scene: 'close', beat: 'fingers', text: 'मेरी उँगलियों के निशान!', key: 'निशान', sfx: 'shimmer' },
  { scene: 'close', beat: 'lines', text: 'छोटी-छोटी लकीरें, गोल-गोल, घुमावदार।', key: 'लकीरें' },
  { scene: 'close', beat: 'lines', text: 'पाँचवें महीने के आसपास ये बन जाती हैं,', key: 'पाँचवें' },
  { scene: 'close', beat: 'forever', text: 'और ज़िंदगी भर नहीं बदलेंगी।', key: 'ज़िंदगी' },
  { scene: 'womb', beat: 'touch', text: 'पता है कैसे बनीं?', key: 'कैसे' },
  { scene: 'womb', beat: 'touch', text: 'मैंने यहाँ की दीवारों को छुआ,', key: 'छुआ' },
  { scene: 'womb', beat: 'float', text: 'गर्भजल में डुबकियाँ लगाईं —', key: 'डुबकियाँ', sfx: 'water' },
  { scene: 'close', beat: 'map', text: 'और उँगलियों पर मेरा अपना नक्शा छप गया।', key: 'नक्शा' },
  { scene: 'womb', beat: 'twins', text: 'इसीलिए जुड़वाँ बच्चों के भी निशान अलग होते हैं!', key: 'जुड़वाँ' },
  { scene: 'shadow', beat: 'aadhaar', text: 'आधार वाले अंकल, अभी थोड़ा रुकिए!', key: 'आधार', sfx: 'pop' },
  { scene: 'shadow', beat: 'payoff', text: 'पहले यही उँगली, तुम्हारी उँगली पकड़ेगी।', key: 'पकड़ेगी', silence: true },
];
```

**Pictures:**
- **The `fingers` beat:** the baby holds up one tiny hand to the light. The camera goes macro on a fingertip, where whorls draw themselves like a kolam (a floor pattern drawn in rice flour).
- **The `touch` and `float` beats:** the baby pats the wall and somersaults slowly; each touch leaves a tiny ripple, and the ripples become the ridges.
- **The `twins` beat:** two identical baby silhouettes side by side, with two different fingerprint patterns glowing above them.
- **The `aadhaar` beat:** a comic shadow of an uncle with a fingerprint scanner, waiting outside the belly and checking his watch.
- **The payoff:** the mother's giant shadow finger reaches across the wall, and the baby's tiny hand reaches up to meet it. Freeze just before they touch.

- **Comment question:** "बच्चे ने पहली बार आपकी उँगली पकड़ी थी, तब कैसा लगा था? 👇" ("How did it feel the first time your baby held your finger?") This one is for mothers who've already given birth too.
- **Facts to check:**
  - fingerprint ridges form between about 10 and 17–19 weeks and are fixed by about week 20;
  - their pattern comes from genes plus pressure and contact inside the womb;
  - identical twins have different fingerprints.

  Check against an embryology text or NIH.

---

## 4. हफ़्ता 22 · वो लात, गलती से नहीं थी!

**Size badge:** शकरकंद

- **Hook A:** "माँ, वो लात… गलती से नहीं थी!" ("Maa, that kick… wasn't an accident!")
- **Hook B:** "माँ, जिस दिन मेरी हलचल कम लगे — उस दिन ये बात याद रखना।" ("Maa, on the day my movements feel fewer, remember this.")

```js
const BEATS = [
  { scene: 'womb', text: '[HOOK]', sfx: 'thump' },
  { scene: 'womb', beat: 'early', text: 'मेरी हलचल तो आठवें हफ़्ते से शुरू हो गई थी,', key: 'आठवें' },
  { scene: 'womb', beat: 'tiny', text: 'पर तब मेरा साइज़ था, राजमा के दाने जितना!', key: 'राजमा', sfx: 'pop' },
  { scene: 'shadow', beat: 'shrug', text: 'तो तुम्हें पता ही नहीं चला।', key: 'पता' },
  { scene: 'shadow', beat: 'first', text: '16 से 24 हफ़्ते के बीच तुम्हें पहली बार महसूस होती है।', key: 'पहली' },
  { scene: 'womb', beat: 'strong', text: 'अब मेरे हाथ-पैर मज़बूत हैं।', key: 'मज़बूत' },
  { scene: 'womb', beat: 'stretch', text: 'मैंने अंगड़ाई ली — धप!', key: 'अंगड़ाई', sfx: 'thump' },
  { scene: 'womb', beat: 'turn', text: 'करवट बदली — धप!', key: 'करवट', sfx: 'thump' },
  { scene: 'shadow', beat: 'rest', text: 'तुम आराम से लेटती हो, सब शांत होता है —', key: 'शांत' },
  { scene: 'shadow', beat: 'rest', text: 'तभी तुम्हें मेरी हलचल सबसे ज़्यादा लगती है।', key: 'ज़्यादा' },
  { scene: 'womb', beat: 'pattern', text: 'मेरी हलचल का अपना एक तरीका है।', key: 'तरीका' },
  { scene: 'womb', beat: 'pattern', text: 'उसे पहचानो।', key: 'पहचानो' },
  { scene: 'shadow', beat: 'less', text: 'अगर किसी दिन मेरी हलचल कम लगे,', key: 'कम' },
  { scene: 'shadow', beat: 'go', text: 'तो कल का इंतज़ार मत करना।', key: 'इंतज़ार' },
  { scene: 'shadow', beat: 'go', text: 'उसी दिन डॉक्टर या अस्पताल जाना।', key: 'उसी' },
  { scene: 'womb', beat: 'payoff', text: 'ये मेरा तरीका है, तुमसे बात करने का।', key: 'बात', silence: true },
];
```

**Pictures:**
- **The `early` and `tiny` beats:** a flashback, in a sepia wash, to a bean-sized baby wiggling, next to a real rajma bean for scale.
- **The `stretch` and `turn` beats:** the baby stretches with a big yawn, and its foot presses the wall. A bulge appears in the shadow-play belly outside, and the mother's shadow hand flies to it. Comedy timing: a 0.2 s freeze on her surprised shadow.
- **The `rest` beats:** a night-time shadow of the mother lying on her side, a lamp glowing.
- **The `less` and `go` beats:** keep them calm. The shadow of the mother picks up her phone and dupatta and walks out of the door. No hospital, no panic, no alarm sound.
- **The payoff:** the baby taps the wall gently three times, and three small ripples glow like a message.

- **Comment question:** "आपको पहली लात कौन-से हफ़्ते में महसूस हुई? 👇" ("In which week did you feel the first kick?")
- **Facts to check:**
  - movements begin about weeks 7–8;
  - first felt between 16 and 24 weeks, later in a first pregnancy;
  - movements are noticed more when resting;
  - know your baby's own pattern, and if movements fall, contact the doctor or hospital the same day: don't wait until the next day, and don't rely on a home Doppler.

  Check against the RCOG/NHS and Tommy's guidance on movements. Don't add a "count 10 kicks" number unless the reviewing doctor asks for it.

---

## 5. हफ़्ता 24 · तुम्हारी दाल का स्वाद

**Size badge:** भुट्टा

- **Hook A:** "माँ, कल तुमने जो लहसुन वाली दाल खाई — उसकी खुशबू मुझ तक आई!" ("Maa, the smell of the garlic dal you ate yesterday reached me!")
- **Hook B:** "माँ, मुझे पेट के अंदर भी रोज़ पानी पीना पड़ता है!" ("Maa, I have to drink water every day, even in here!")

```js
const BEATS = [
  { scene: 'womb', text: '[HOOK]', sfx: 'pop' },
  { scene: 'womb', beat: 'water', text: 'मेरे चारों तरफ़ एक पानी है —', key: 'पानी', sfx: 'water' },
  { scene: 'womb', beat: 'water', text: 'इसे गर्भजल कहते हैं।', key: 'गर्भजल' },
  { scene: 'womb', beat: 'dive', text: 'इसमें मेरी डुबकियाँ चलती रहती हैं,', key: 'डुबकियाँ' },
  { scene: 'close', beat: 'sip', text: 'और मैंने इसके घूँट भी लिए हैं!', key: 'घूँट', sfx: 'gulp' },
  { scene: 'shadow', beat: 'cook', text: 'तुम जो खाती हो, उसकी हल्की-सी खुशबू', key: 'खुशबू' },
  { scene: 'womb', beat: 'drift', text: 'इस पानी में भी आ जाती है।', key: 'पानी', sfx: 'shimmer' },
  { scene: 'womb', beat: 'list', text: 'लहसुन, सौंफ, गाजर —', key: 'सौंफ' },
  { scene: 'womb', beat: 'know', text: 'मुझे सब पता चलता है!', key: 'पता' },
  { scene: 'womb', beat: 'later', text: 'और जो स्वाद मैंने यहाँ चखे,', key: 'चखे' },
  { scene: 'womb', beat: 'later', text: 'बाहर आकर वो जाने-पहचाने लगेंगे।', key: 'जाने-पहचाने' },
  { scene: 'shadow', beat: 'thali', text: 'तो माँ, थाली रंग-बिरंगी रखना —', key: 'रंग-बिरंगी' },
  { scene: 'shadow', beat: 'thali', text: 'हरी सब्ज़ी, दाल, फल।', key: 'सब्ज़ी' },
  { scene: 'womb', beat: 'payoff', text: 'ताकि बड़े होकर मैं करेले पर नखरे न करूँ!', key: 'करेले', silence: true },
];
```

**Pictures:**
- **The `cook` beat:** the mother's shadow at the stove. A tadka sizzles, and little curls of smell drift into the womb as coloured wisps (garlic cream, fennel green, carrot orange).
- **The `sip` beat:** the baby takes a gulp, cheeks puffing.
- **The `list` and `know` beats:** each wisp reaches the baby's nose, and its face reacts. Garlic: a wrinkled nose, then a grin. Fennel: a satisfied "mm". Carrot: eyebrows up.
- **The payoff:** a karela (bitter gourd) floats in. The baby looks at it, looks at the camera, and gives a tiny thumbs-up through gritted teeth.

- **Comment question:** "प्रेग्नेंसी में सबसे ज़्यादा किस चीज़ का मन करता था? 👇" ("What did you crave most in pregnancy?") Cravings bring long comment threads.
- **Facts to check:**
  - the baby swallows amniotic fluid from about week 12;
  - taste buds form in the second trimester;
  - flavours from the mother's diet reach the fluid (garlic, anise and carrot are studied);
  - babies exposed this way accept those flavours more readily (Mennella et al., 2001).

  Check against the ACOG patient pages and the Mennella papers.

---

## 6. हफ़्ता 26 · पहली आवाज़

**Size badge:** लौकी (a small one)

- **Hook A:** "माँ, इस दुनिया की पहली आवाज़ जो मुझे याद रहेगी — वो तुम्हारी है।" ("Maa, the first voice in this world I'll remember is yours.")
- **Hook B:** "पापा, आप भी कुछ बोलिए — मुझे सब सुनाई देता है!" ("Papa, say something too, I can hear everything!") This is the father-targeted version, built to be shared.

```js
const BEATS = [
  { scene: 'womb', text: '[HOOK]', sfx: 'heartbeat' },
  { scene: 'close', beat: 'ears', text: 'मेरे कान अब सुनने लगे हैं।', key: 'कान' },
  { scene: 'womb', beat: 'heart', text: 'सबसे पास से आती है, तुम्हारी धड़कन।', key: 'धड़कन', sfx: 'heartbeat' },
  { scene: 'womb', beat: 'heart', text: 'धक-धक, धक-धक… मेरी लोरी।', key: 'लोरी' },
  { scene: 'womb', beat: 'tummy', text: 'फिर तुम्हारे पेट की गुड़-गुड़!', key: 'गुड़-गुड़', sfx: 'gurgle' },
  { scene: 'shadow', beat: 'voice', text: 'और फिर, तुम्हारी आवाज़।', key: 'आवाज़' },
  { scene: 'womb', beat: 'clear', text: 'वो मुझे सबसे साफ़ सुनाई देती है,', key: 'साफ़' },
  { scene: 'womb', beat: 'clear', text: 'क्योंकि वो तुम्हारे अंदर से आती है।', key: 'अंदर' },
  { scene: 'shadow', beat: 'papa', text: 'पापा की आवाज़ थोड़ी दूर से आती है —', key: 'पापा' },
  { scene: 'shadow', beat: 'papa', text: 'तो पापा, पास आकर बोलिए!', key: 'पास', sfx: 'pop' },
  { scene: 'womb', beat: 'born', text: 'जन्म के बाद, भीड़ में भी', key: 'भीड़' },
  { scene: 'womb', beat: 'born', text: 'तुम्हारी आवाज़ मुझे पहचान में आ जाएगी।', key: 'पहचान', sfx: 'shimmer' },
  { scene: 'shadow', beat: 'sing', text: 'तो माँ, मुझसे बातें करो, लोरी सुनाओ।', key: 'बातें' },
  { scene: 'womb', beat: 'payoff', text: 'मुझे यहाँ से सब सुनाई देता है।', key: 'सब', silence: true },
];
```

**Pictures:**
- **The sounds:** each one is drawn as coloured ripples arriving through the wall.
  - **The heartbeat:** slow red rings; the baby sways to them.
  - **The tummy gurgle:** bouncy bubbles; the baby giggles.
  - **The mother's voice:** golden ripples that come from all around, not from one side, wrapping the baby.
- **The `papa` beats:**
  - his shadow, talking from across the room, sends faint grey ripples that barely arrive;
  - he shuffles closer and puts his face near the belly, and his ripples turn blue and clear;
  - the baby turns its head toward them.
- **The `born` beats:** a crowd of shadow figures all talking, the baby's view. One golden ripple cuts through, and the baby's face relaxes.
- **The payoff:** the mother's shadow, hand on her belly, mouth moving as she sings. The baby is asleep, smiling, with the golden ripples rocking it.

- **Comment question:** "आप अपने बच्चे को कौन-सी लोरी सुनाती हैं? पहली लाइन लिखिए 👇" ("Which lullaby do you sing to your baby? Write the first line.") The answers are a list of lullabies for the app.
- **Facts to check:**
  - hearing develops from about weeks 18–25, and babies respond to sound by about week 25;
  - the mother's heartbeat and digestion are audible in the womb;
  - her voice carries through her body, so the baby hears it more clearly than other voices;
  - newborns prefer their mother's voice (DeCasper & Fifer, 1980).

  Check against ACOG and the paper.

---

## 7. हफ़्ता 28 · अब पीठ के बल नहीं

**Size badge:** बैंगन (a big one). **The baby's eyes open from this episode.**

- **Hook A:** "माँ, अब से पीठ के बल मत सोना — मेरे लिए।" ("Maa, from now on, don't sleep on your back, for me.")
- **Hook B:** "माँ, जब तुम सीधी लेटती हो — मुझ तक क्या कम पहुँचता है, पता है?" ("Maa, do you know what reaches me less when you lie flat on your back?")

```js
const BEATS = [
  { scene: 'womb', text: '[HOOK]', sfx: 'pop' },
  { scene: 'womb', beat: 'eyes', text: 'देखो, आज मैंने आँखें खोलीं!', key: 'आँखें', sfx: 'shimmer' },
  { scene: 'womb', beat: 'heavy', text: 'अब मेरा वज़न एक किलो से ज़्यादा है।', key: 'किलो' },
  { scene: 'shadow', beat: 'back', text: 'जब तुम पीठ के बल सोती हो,', key: 'पीठ' },
  { scene: 'shadow', beat: 'press', text: 'तो सारा भार तुम्हारी बड़ी नसों पर पड़ता है।', key: 'नसों', sfx: 'low' },
  { scene: 'cord', beat: 'slow', text: 'तब मुझ तक खून और ऑक्सीजन कम पहुँचते हैं।', key: 'कम' },
  { scene: 'shadow', beat: 'side', text: 'इसलिए 28वें हफ़्ते के बाद, करवट लेकर सोना।', key: 'करवट', sfx: 'whoosh' },
  { scene: 'shadow', beat: 'side', text: 'बाएँ हो या दाएँ, दोनों ठीक।', key: 'दोनों' },
  { scene: 'cord', beat: 'flow', text: 'देखो, अब सब आराम से आ रहा है।', key: 'आराम', sfx: 'flow' },
  { scene: 'shadow', beat: 'pillow', text: 'घुटनों के बीच एक तकिया रख लो।', key: 'तकिया' },
  { scene: 'shadow', beat: 'night', text: 'और रात में आँख खुले, तुम सीधी लेटी हो —', key: 'रात' },
  { scene: 'shadow', beat: 'night', text: 'घबराना मत। बस करवट ले लेना।', key: 'घबराना' },
  { scene: 'womb', beat: 'payoff', text: 'तुम्हारी एक करवट, मेरी पूरी रात।', key: 'करवट', silence: true },
];
```

**Pictures:**
- **The `eyes` beat:** a first for the series. The baby's eyes open slowly and blink at the warm glow; hold it for 1 s.
- **The `back` and `press` beats:**
  - a shadow of the mother lying flat;
  - inside, a simple drawing of two big tubes (the blood vessels) along the back wall, squeezed by the weight above them;
  - the gold dots on the cord slow down. The music thins; keep it calm and simple, not scary.
- **The `side` beat:** the shadow rolls onto her side, the tubes open, and the gold dots flow again. The baby stretches happily.
- **The `pillow` beat:** a shadow pillow slides between her knees.
- **The `night` beats:** a moon on the wall. The shadow is on her back, wakes, rolls over and sleeps again. Nothing dramatic.
- **The payoff:** the moonlit shadow asleep on her side, and the baby asleep inside with its eyes closed.

- **Comment question:** "आप किस करवट सोती हैं, बाएँ या दाएँ? 👇 और ये वीडियो हर प्रेग्नेंट दोस्त को भेजिए" ("Which side do you sleep on, left or right? And send this video to every pregnant friend.")
- **Facts to check:**
  - after 28 weeks, going to sleep on the back is linked to a higher risk of stillbirth, because the uterus presses on the major vessels (the vena cava and aorta);
  - either side is fine;
  - if she wakes on her back, she should just turn onto her side;
  - the eyes open around weeks 26–28;
  - the baby weighs a little over 1 kg at 28 weeks.

  Check against the NHS, the RCOG and Tommy's "sleep on side" guidance.

---

## 8. हफ़्ता 30 · पेट में टिक-टिक

**Size badge:** पत्तागोभी

- **Hook A:** "माँ, पेट में वो टिक-टिक-टिक… वो लात नहीं है!" ("Maa, that tick-tick-tick in your tummy… isn't a kick!")
- **Hook B:** "माँ, मुझे हिचकी आती है — पेट के अंदर भी!" ("Maa, I get hiccups, even in here!")

```js
const BEATS = [
  { scene: 'womb', text: '[HOOK]', sfx: 'hic' },
  { scene: 'womb', beat: 'hic', text: 'वो मेरी हिचकी है! हिच! हिच!', key: 'हिचकी', sfx: 'hic' },
  { scene: 'close', beat: 'chest', text: 'मेरी साँस की प्रैक्टिस चल रही है।', key: 'प्रैक्टिस' },
  { scene: 'womb', beat: 'noair', text: 'यहाँ हवा तो है नहीं,', key: 'हवा' },
  { scene: 'close', beat: 'lungs', text: 'तो मेरे फेफड़े गर्भजल से ही अभ्यास करते हैं।', key: 'फेफड़े', sfx: 'water' },
  { scene: 'close', beat: 'chest', text: 'छाती ऊपर-नीचे, ऊपर-नीचे…', key: 'ऊपर-नीचे' },
  { scene: 'womb', beat: 'hic', text: 'और कभी-कभी — हिच!', key: 'हिच', sfx: 'hic' },
  { scene: 'womb', beat: 'fine', text: 'हिचकी से मुझे दर्द नहीं होता।', key: 'दर्द' },
  { scene: 'womb', beat: 'ready', text: 'ये बस बताती है, मेरा शरीर तैयार हो रहा है।', key: 'तैयार', sfx: 'shimmer' },
  { scene: 'womb', beat: 'future', text: 'बाहर आते ही, पहली साँस…', key: 'पहली' },
  { scene: 'womb', beat: 'future', text: 'और पहला रोना!', key: 'रोना', sfx: 'cry' },
  { scene: 'shadow', beat: 'payoff', text: 'तब तुम हँसोगी भी, और रोओगी भी।', key: 'हँसोगी', silence: true },
];
```

**Pictures:**
- **The `hic` beats:** each hiccup is a tiny jump of the whole baby, with a small "हिच!" printed in the air like a sound in a comic strip. Outside, the shadow belly jumps in rhythm, and the mother's shadow looks down puzzled, then laughs.
- **The `lungs` beats:** a cutaway inside the chest showing two small leaf-shaped lungs. Water flows gently in and out of them like a tide; draw it as a soft pattern.
- **The `fine` beat:** the baby gives a sleepy smile between hiccups.
- **The `future` beats:** a flash-forward in white light: a tiny chest rises, then a big cry. The only bright-white frame in the series.
- **The payoff:** the mother's shadow with a newborn bundle, laughing and wiping her eyes at the same time.

- **Comment question:** "आपको बच्चे की हिचकी कब पता चली? पहली बार में लगा था लात है? 👇" ("When did you notice your baby's hiccups? Did you think it was a kick at first?")
- **Facts to check:**
  - fetal hiccups are common, especially in the second half of pregnancy, and feel like rhythmic jerks;
  - the baby makes breathing movements, moving amniotic fluid in and out of the lungs;
  - hiccups are thought to be linked to diaphragm and lung development;
  - they aren't painful.

  Don't make any claim that hiccups signal a problem.

---

## 9. हफ़्ता 32 · केसर से रंग?

**Size badge:** नारियल (a big one)

- **Hook A:** "माँ, केसर वाला दूध पीने से — मेरा रंग नहीं बदलेगा।" ("Maa, drinking saffron milk won't change my colour.")
- **Hook B:** "दादी कहती हैं नारियल पानी पियो, बच्चा गोरा होगा… माँ, सच सुनोगी?" ("Dadi says drink coconut water and the baby will be fair… Maa, want to hear the truth?")

```js
const BEATS = [
  { scene: 'womb', text: '[HOOK]', sfx: 'pop' },
  { scene: 'womb', beat: 'day1', text: 'मेरा रंग तो पहले दिन ही तय हो गया था —', key: 'पहले' },
  { scene: 'womb', beat: 'genes', text: 'तुम्हारे और पापा के जीन से।', key: 'जीन', sfx: 'shimmer' },
  { scene: 'womb', beat: 'like', text: 'जैसे आँखों का रंग, बालों का रंग,', key: 'आँखों' },
  { scene: 'womb', beat: 'like', text: 'वैसे ही त्वचा का रंग।', key: 'त्वचा' },
  { scene: 'shadow', beat: 'list', text: 'केसर, नारियल पानी, संतरा —', key: 'केसर' },
  { scene: 'shadow', beat: 'no', text: 'कोई भी मेरा रंग नहीं बदलता।', key: 'नहीं' },
  { scene: 'shadow', beat: 'milk', text: 'दूध अच्छा है, उससे मेरी हड्डियाँ बनती हैं।', key: 'हड्डियाँ' },
  { scene: 'shadow', beat: 'coco', text: 'नारियल पानी अच्छा है, तुम्हें पानी मिलता है।', key: 'पानी' },
  { scene: 'womb', beat: 'mine', text: 'पर मेरा रंग? वो तो मेरा है।', key: 'मेरा' },
  { scene: 'womb', beat: 'krishna', text: 'कान्हा भी तो साँवले थे, माँ!', key: 'साँवले', sfx: 'flute' },
  { scene: 'womb', beat: 'payoff', text: 'मुझे देखकर बस मुस्कुरा देना। रंग मत देखना।', key: 'मुस्कुरा', silence: true },
];
```

**Pictures:**
- **The `day1` and `genes` beats:** two strands of light, one from the mother's shadow and one from papa's, twist together into a small glowing double spiral drawn as a rangoli pattern.
- **The `list` and `no` beats:** a saffron glass, a coconut and an orange line up on the shadow shelf. Each pours a coloured stream toward the womb, and each stream bounces off the wall with a playful "boing". The baby shakes its head, smiling.
- **The `milk` and `coco` beats:** the streams change. Milk becomes white beads building bones, which is good; coconut water becomes a cool blue wave over the mother's shadow, which is good too.
- **The `krishna` beat:** a folk-mural Krishna appears on the womb wall. Dark-blue skin, a peacock feather, the flute, smiling, never comic. A soft flute note plays.
- **The payoff:** the baby looks straight at the camera, eyes open, and smiles.
- **The tone with dadi (hook B):** her shadow is affectionate. She means well and is never mocked.

- **Comment question:** "प्रेग्नेंसी में आपने कौन-सी बात सुनी जो सच नहीं निकली? 👇" ("What did you hear in pregnancy that turned out to be untrue?") Every answer is a possible future myth episode.
- **Facts to check:**
  - skin colour is set by genes from both parents, at conception;
  - no food or drink in pregnancy changes it;
  - milk provides calcium;
  - coconut water hydrates.

  Don't say anything about how much saffron is safe; leave it out.

---

## 10. हफ़्ता 34 · अभिमन्यु की अधूरी कहानी

**Size badge:** खरबूजा. This is the bridge to Garbh Sanskar and to the app.

- **Hook A:** "माँ, अभिमन्यु ने भी पेट में कहानी सुनी थी… पर अधूरी!" ("Maa, Abhimanyu also heard a story in the womb… but only half of it!")
- **Hook B:** "माँ, एक बच्चे ने पेट में ही चक्रव्यूह सीख लिया था। पता है फिर क्या हुआ?" ("Maa, one baby learned the chakravyuh in the womb itself. Know what happened next?")

```js
const BEATS = [
  { scene: 'womb', text: '[HOOK]', sfx: 'pop' },
  { scene: 'shadow', beat: 'tale', text: 'कथा है, अर्जुन ने सुभद्रा माँ को', key: 'अर्जुन' },
  { scene: 'shadow', beat: 'spiral', text: 'चक्रव्यूह में घुसने का रास्ता बताया।', key: 'चक्रव्यूह', sfx: 'whoosh' },
  { scene: 'shadow', beat: 'listen', text: 'और पेट में, अभिमन्यु सुन रहे थे।', key: 'अभिमन्यु' },
  { scene: 'shadow', beat: 'sleep', text: 'पर बाहर निकलने की बात से पहले…', key: 'बाहर' },
  { scene: 'shadow', beat: 'sleep', text: 'माँ को नींद आ गई!', key: 'नींद', sfx: 'yawn' },
  { scene: 'shadow', beat: 'half', text: 'और अभिमन्यु आधा ही सीख पाए।', key: 'आधा', silence: true },
  { scene: 'womb', beat: 'sanskar', text: 'इसीलिए हमारे यहाँ है, गर्भ संस्कार।', key: 'संस्कार', sfx: 'bell' },
  { scene: 'womb', beat: 'hear', text: 'माँ जो सुनती है, बच्चा भी सुनता है।', key: 'सुनता' },
  { scene: 'womb', beat: 'science', text: 'आज के वैज्ञानिक भी कहते हैं —', key: 'वैज्ञानिक' },
  { scene: 'womb', beat: 'science', text: 'पेट में सुनी कहानी, बच्चा जन्म के बाद पहचानता है।', key: 'पहचानता' },
  { scene: 'shadow', beat: 'ask', text: 'तो माँ, मुझे भी कहानी सुनाना…', key: 'कहानी' },
  { scene: 'womb', beat: 'full', text: 'पर पूरी!', key: 'पूरी', sfx: 'pop' },
  { scene: 'womb', beat: 'payoff', text: 'और हाँ… बीच में सो मत जाना!', key: 'सो', silence: true },
];
```

**Pictures:**
- **The `tale` and `spiral` beats:** the story plays as a shadow play inside the shadow play.
  - On the womb wall: Arjuna's shadow draws a spiral in the air with his finger, the spiral glowing gold, while Subhadra listens with a hand on her belly.
  - Inside her shadow belly, a tiny Abhimanyu glows, mirroring our baby.
- **The `sleep` beats:** Subhadra's shadow head nods and droops, and the gold spiral stops halfway, its outer rings unfinished and dim.
- **The `half` beat:** silence, and a 1 s hold on the half-drawn spiral. Don't show the war or his death; the half spiral carries it.
- **The `sanskar` beat:** back inside. A diya glows on the outside wall, the shadow of a mother reading from a book, and a temple bell.
- **The `science` beats:** a simple shadow of a book with sound ripples, and a newborn turning its head toward the voice.
- **The payoff:** the mother's shadow, reading, starts to nod off, and the baby kicks the wall. Her shadow jolts awake, and both laugh.

- **Comment question:** "आप पेट में बच्चे को कौन-सी कहानी या मंत्र सुनाती हैं? 👇" ("Which story or mantra do you tell your baby in the womb?") This leads to the app's mantras and stories.
- **Sources to check:**
  - **The womb story:** that Abhimanyu heard of the chakravyuh in the womb is a popular tradition, so it's labelled "कथा है". The Mahabharata itself (Drona Parva) has him know how to enter but not how to leave.
  - **The science line:** newborns recognised a story their mothers had read aloud in the last weeks of pregnancy (DeCasper & Spence, 1986). Keep the claim at "recognises", never "learns".

---

## Posting order for the test

| Week | Episodes |
|---|---|
| 1 | 1A, 1B, 4A, 4B, 7A, 7B |
| 2 | 2A, 2B, 5A, 5B, 9A, 9B |
| 3 | 3A, 3B, 6A, 6B, 8A, 8B, 10A, 10B |

Weeks 1 and 2 each mix a "how it works" episode, a "what to do" episode and a "surprise" episode, so the formats compete under the same conditions each week. Post A and B the same day, at the same time, with the same paid budget.
