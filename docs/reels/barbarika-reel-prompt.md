# Reel prompt: Barbarika, "हारे का सहारा"

Written to the story channel's existing format (`content/reels/STYLE.md` and `content/reels/prompts/creation.md` on branch `claude/admiring-clarke-8mijsq`): a rishi tells the story to two children under a banyan tree, in Indian paper-theatre style, drawn in code. Paste everything inside the fence into the session that builds the reels.

````
You are the art director and animator of an 80–88-second Hindi story reel for young Indian parents
with children aged 2–7, building it as code: `content/reels/2027-03-khatu-shyam/reel.html` draws
every frame and `npm run social:reel` renders it. Follow content/reels/STYLE.md exactly (cast,
palette, type, motion, sound, safe areas) and reuse the building blocks of the Hanuman and
Makar Sankranti reels (clouds on strings, ray suns, wave rows, dot-work, hems, puppet pins,
kid(), the rishi).

## The occasion

Khatu Shyam's Phalgun mela, which peaks on Phalguna Shukla Ekadashi (Amalaki Ekadashi):
Thursday 18 March 2027. That date is from the app's panchang for Khatu (Sikar), and Drik Panchang
gives the same date. Post on 15 or 16 March, while families are travelling to Khatu or planning to.
If it goes out earlier, use the evergreen end card below.

## Why this story stops the scroll

Three hooks stacked into the first 5 seconds:
1. A question families have heard all their lives but never had answered: "खाटू श्याम को 'हारे का
   सहारा' क्यों कहते हैं?" ("Why is Khatu Shyam called the support of those who lose?")
2. An answer that sounds impossible: the Mahabharata war could have ended in **one minute**.
3. A child's gasp that says what the viewer is thinking: "एक मिनट में?!"

Then the story keeps three promises open, so nobody swipes:
- Who is he? (Bhima's grandson, with three magic arrows)
- Can he really do it? (the peepal-leaf test, and the leaf hidden under the Brahmin's foot)
- Who is the Brahmin? (Krishna)

The twist a parent will retell: with his vow, he would keep switching to the losing side until
nobody but him was left.

## Sources (put them on the end card and in the caption)

- Barbarika is **not** in the Vyasa Mahabharata. His story is in the **Skanda Purana**
  (Maheshvara Khanda, Kaumarika Khanda) and in **Rajasthani tradition** around Khatu.
- The leaf test, his mother's lesson "support whoever is losing", the vow, the blue horse, his
  name Shyam in Kaliyuga and the Khatu shrine are tradition. Narrate them with "मान्यता है" where a
  fact is claimed, and say "कथा है" ("the story goes") on the end card.
- Versions differ on who gave the arrows (Shiva, or Devi). Use Shiva, and don't present it as the
  only version.

## Telling it to small children: rules for this story

- **The head.** Barbarika gives Krishna his head. Never show a blade, a cut, blood or a body.
  Show it the way Khatu Shyam devotion does, as शीश दान, the gift of his head:
  - he kneels and bows;
  - the screen washes gold, marigold petals rise, a bell rings;
  - the next scene is his crowned, smiling, glowing face on a hilltop, surrounded by flowers.
  The word on screen is "शीश" (the respectful word), never "सिर काटा" ("cut off his head").
- **The war is banners, not bodies:** rows of flags, chariots as small puppets, dust clouds.
  No fallen warriors.
- **Krishna is never a trickster.** His test and his request are gentle and smiling, and Barbarika
  is given dignity and honour.
- **The language:** simple Hindi a 4-year-old follows. Short sentences, concrete words.

## The cast and the new characters (all paper puppets with brass joint pins and dotted hems)

- The **rishi and the two children** as in STYLE.md.
- **Barbarika, as a boy (about 8):**
  - curly, lion-like hair (that's what his name refers to);
  - an ochre dhoti with a red border, a small bow.
- **Barbarika, as a young warrior:**
  - the same curls, now tied back; a saffron and blue angvastra;
  - a quiver holding **three glowing arrows** (the only bright objects on him), a long bow;
  - a kind face, never fierce.
- **His mother (Maurvi):** a dignified forest-dwelling woman in a deep-green saree with silver
  ornaments.
- **Bhima:** appears once, faintly, as a huge smiling shadow puppet in the clouds. He is not a
  character in the scene.
- **The blue horse (नीला घोड़ा):** indigo with cream dot-work and a fringed saddle. It's Khatu
  Shyam's own iconography, and devotees will notice it.
- **The Brahmin (Krishna in disguise):**
  - an old Brahmin with a staff, white dhoti, sacred thread and a sandalwood tilak;
  - **one hidden clue:** a small peacock feather in his shikha, and dark-blue fingers. Children who
    spot it feel clever. Give it a 0.3 s glint at beat 17.
- **Krishna (revealed):** canonical iconography:
  - dark-blue skin, a peacock feather, a yellow pitambar, a flute at his waist, a vaijayanti mala;
  - calm and smiling; mural style, never comic.
- **Shiva (beat 11):** blue-grey skin, matted hair, crescent moon, serpent, rudraksha, in the sky
  among the hanging clouds, as in the Makar Sankranti reel.
- **Khatu pilgrims:** a distant line of tiny figures carrying saffron and blue flags (निशान). It
  opens and closes the reel.

## Beat sheet

`text` is spoken and shown, 5 words at most. `key` is the gold word. `bubble` is a child's line,
shown and not spoken. The times assume about 115 words a minute.

```js
const BEATS = [
  // A: banyan at dusk. The rishi, the two children and the diya; pilgrims with flags on a distant road.
  { scene: 'banyan', bubble: 'ऋषि दादा, खाटू श्याम को “हारे का सहारा” क्यों कहते हैं?', text: '', sfx: 'pop' },
  { scene: 'banyan', text: 'क्योंकि अगर वो चाहते…', key: 'चाहते' },
  { scene: 'banyan', beat: 'dive', text: 'महाभारत, एक मिनट में ख़त्म!', key: 'मिनट', sfx: 'gong' },
  { scene: 'banyan', beat: 'gasp', bubble: 'एक मिनट में?!', text: '', sfx: 'pop' },
  // B: forest hut, morning
  { scene: 'hut', text: 'भीम का पोता, बर्बरीक।', key: 'बर्बरीक' },
  { scene: 'hut', beat: 'mother', text: 'माँ ने सिखाया था —', key: 'माँ' },
  { scene: 'hut', beat: 'tug', text: 'जो हार रहा हो,', key: 'हार' },
  { scene: 'hut', beat: 'join', text: 'उसका साथ देना।', key: 'साथ' },
  // C: a mountain at night; tapas
  { scene: 'tapas', text: 'बर्बरीक ने बरसों तप किया।', key: 'तप' },
  { scene: 'tapas', beat: 'shiva', text: 'शिव जी प्रसन्न हुए,', key: 'शिव', sfx: 'bell' },
  { scene: 'tapas', beat: 'arrows', text: 'और दिए तीन जादुई बाण!', key: 'तीन', sfx: 'shimmer' },
  { scene: 'tapas', beat: 'loop', text: 'जो कभी नहीं चूकते,', key: 'चूकते', sfx: 'whoosh' },
  { scene: 'tapas', beat: 'return', text: 'और लौट आते तरकश में।', key: 'लौट' },
  // D: the road to Kurukshetra
  { scene: 'road', text: 'फिर युद्ध का समय आया।', key: 'युद्ध', sfx: 'drum' },
  { scene: 'road', beat: 'ride', text: 'बर्बरीक चले, नीले घोड़े पर।', key: 'नीले', sfx: 'hooves' },
  { scene: 'road', beat: 'brahmin', text: 'रास्ते में मिले एक ब्राह्मण।', key: 'ब्राह्मण' },
  { scene: 'road', beat: 'ask', text: 'पूछा: कितने दिन में जीतोगे?', key: 'दिन' },
  { scene: 'road', beat: 'smile', text: 'बर्बरीक बोले: एक मिनट!', key: 'मिनट', sfx: 'gong' },
  // E: the peepal tree
  { scene: 'peepal', text: 'ब्राह्मण बोले: दिखाओ!', key: 'दिखाओ' },
  { scene: 'peepal', beat: 'tree', text: 'इस पीपल के हर पत्ते में', key: 'पत्ते' },
  { scene: 'peepal', beat: 'tree', text: 'एक बाण से छेद करो।', key: 'छेद' },
  { scene: 'peepal', beat: 'hide', text: 'चुपके से, एक पत्ता पैर तले।', key: 'पैर' },
  { scene: 'peepal', beat: 'shoot', text: 'बाण चला — सर्र!', key: 'सर्र', sfx: 'whoosh' },
  { scene: 'peepal', beat: 'pierce', text: 'हर पत्ता, एक-एक कर…', key: 'हर', sfx: 'plinks' },
  { scene: 'peepal', beat: 'foot', text: 'फिर बाण रुका — पैर पर!', key: 'पैर' },
  { scene: 'peepal', beat: 'reveal', text: 'वो ब्राह्मण नहीं, कृष्ण थे!', key: 'कृष्ण', sfx: 'shimmer' },
  // F: the scales (the twist)
  { scene: 'scales', text: 'कृष्ण बोले: तुम हारते का', key: 'हारते' },
  { scene: 'scales', beat: 'tip', text: 'साथ दोगे, वो जीतेगा,', key: 'जीतेगा' },
  { scene: 'scales', beat: 'hop', text: 'फिर तुम पाला बदलोगे…', key: 'बदलोगे', sfx: 'tick' },
  { scene: 'scales', beat: 'empty', text: 'अंत में, बचोगे सिर्फ़ तुम।', key: 'सिर्फ़', sfx: 'wind' },
  // G: the gift
  { scene: 'gift', text: 'बर्बरीक समझ गए।', key: 'समझ' },
  { scene: 'gift', beat: 'bow', text: 'कृष्ण को दिया सबसे बड़ा दान —', key: 'दान' },   // 6 words: split if the renderer refuses
  { scene: 'gift', beat: 'gold', text: 'अपना शीश।', key: 'शीश', sfx: 'bell' },
  // H: the hill
  { scene: 'hill', text: 'कृष्ण ने वरदान दिया:', key: 'वरदान' },
  { scene: 'hill', beat: 'watch', text: 'पहाड़ी से पूरा युद्ध देखो।', key: 'देखो' },
  { scene: 'hill', beat: 'after', text: 'युद्ध के बाद बर्बरीक बोले:', key: 'बोले' },
  { scene: 'hill', beat: 'chakra', text: 'हर तरफ़ था कृष्ण का चक्र!', key: 'चक्र', sfx: 'shimmer' },
  { scene: 'hill', beat: 'name', text: 'कलियुग में तुम कहलाओगे — श्याम!', key: 'श्याम', sfx: 'bell' },
  // I: back to the banyan
  { scene: 'banyan', beat: 'pilgrims', text: 'इसीलिए खाटू में उन्हें कहते हैं,', key: 'खाटू' },
  { scene: 'banyan', beat: 'beam', text: 'हारे का सहारा!', key: 'सहारा', sfx: 'bell' },
  { scene: 'banyan', beat: 'ask', text: 'कोई दोस्त हारे, तो तुम?', key: 'दोस्त' },
];
```

Beats that run over 5 words (32, 38, 39) are marked. Split each one into two beats on the
natural pause if the 5-word rule is enforced.

## What each scene shows, and how the camera moves

**A. Banyan at dusk (0–7 s)**
- **Frame:** the cast as in STYLE.md, a diya between the children, a deep-orange sky, banyan
  leaves framing the top.
- **Background detail:** a line of tiny pilgrims crossing a far road with saffron and blue flags.
  They pass slowly the whole time; that's the visual answer to the question.
- **Beat 3:** the camera pushes slowly into the diya flame. The flame fills the screen and
  cross-fades into the next scene. Gong.
- **Beat 4:** a cutaway to the brother: eyes wide, mouth an "O", the tuft of hair bouncing. The
  sister covers her mouth.
- **Cover frame:** beat 1, the sister asking, with "एक मिनट" readable. Instagram shows that first frame.

**B. The forest hut (7–16 s)**
- **Beat 5:** little Barbarika, curly-haired, aims a toy bow at a hanging cloud. Behind the clouds,
  a huge, faint, smiling Bhima appears like a shadow puppet, then fades.
- **Beats 6–8:** his mother kneels with her hand on his head.
  - Beat 7: the inset is a children's **tug-of-war**: the rope, two teams, one side being pulled.
  - Beat 8: Barbarika runs to the **losing side** and grabs the rope. The rope stops moving, and
    everyone laughs.
- **Camera:** a slow pan left to right along the rope.

**C. Tapas (16–26 s)**
- **Beat 9:** the boy sits in meditation and grows into a young man as the seasons pass behind
  him in four quick cross-fades: hanging snowflakes, rain on strings, leaves, sun.
- **Beat 10:** Shiva appears in the sky among the clouds, his hand raised in blessing. Bell.
- **Beat 11:** three arrows descend slowly, glowing gold, and slide into the quiver.
- **Beat 12:** one arrow flies out, loops around a hanging cloud, and lights a distant diya wick
  (a harmless target).
- **Beat 13:** it curves back into the quiver with a twinkle.
- **Camera:** a slow tilt up for Shiva, then down to the quiver.

**D. The road (26–36 s)**
- **Beat 14:** the horizon shows two rows of war banners and puppet chariots. Distant drums.
- **Beat 15:** Barbarika rides the blue horse left to right. The horse's legs move like a puppet
  on its pins. Hooves.
- **Beat 16:** an old Brahmin stands under a tree by the road.
  - Beat 17: give the hidden peacock feather a 0.3 s glint. The children in the audience should be
    able to catch it.
- **Beat 18:** Barbarika smiles and pats his three arrows. Gong.
- **Camera:** it tracks with the horse, then settles into a two-shot.

**E. The peepal tree (36–52 s), the centrepiece**
- **The tree:** a huge peepal fills the frame, with hundreds of heart-shaped leaves in dot-work.
  They sway one by one.
- **Beat 21, the clue:** a leaf drifts down, and the Brahmin's foot covers it. Close-up of the foot
  with the leaf tip peeking out, and the Brahmin's sly smile.
- **Beat 22:** the arrow streaks out with a gold trail. Whoosh.
- **Beat 23:** leaf after leaf gets a small glowing dot, with a rhythm of soft plinks rising in
  pitch. This is the most satisfying moment: let it run about 2.5 s.
- **Beat 24:** the arrow circles down and **hovers, pointing at the Brahmin's foot**. Cutaway
  (0.8 s) to the children: both gasp.
- **Beat 25, the reveal:**
  - the Brahmin's white robe ripples into a yellow pitambar;
  - his skin turns blue, and the peacock feather blooms;
  - a soft halo appears. Shimmer. Barbarika folds his hands.
- **Camera:** a slow push-in through the leaves to the foot, then a pull back for the reveal.

**F. The scales (52–62 s), the twist made visible**
- **The setup:** a giant **balance scale (तराजू)** hangs from the sky on strings, folk-ornamented.
  On each pan stands one army as a row of tiny banners.
- **Beat 26:** Barbarika steps onto the lighter pan.
- **Beat 27:** it sinks, and that side starts to win.
- **Beat 28:** he hops to the other pan, and it tips back. He hops again, faster (tick, tick).
- **Beat 29:** silence. Both pans are empty and still, and Barbarika stands alone in an empty field
  at dusk. A wind sound.
- **Camera:** locked off for the scale, so the tipping reads clearly; a slow pull-back on beat 29
  makes him small.

**G. The gift (62–69 s)**
- **Beat 30:** Barbarika lowers his bow.
- **Beats 31–32:**
  - he kneels before Krishna and bows his head;
  - the whole screen washes slowly to gold, and marigold petals rise upward; a temple bell rings;
  - Krishna's hand is raised in blessing.
- **Cutaway:** the children, wide-eyed, quiet, the sister's hand on her heart.
- **Nothing else:** no blade, no cut, no head shown in this scene.

**H. The hill (69–80 s)**
- **Beat 34:** Barbarika's **शीश (head)** on a hilltop:
  - crowned, eyes open and smiling, framed by marigold garlands;
  - softly glowing, like the Khatu Shyam image devotees know;
  - far below, banners and dust.
- **Beat 36:** a huge folk-ornamented **Sudarshan chakra** spins slowly over the whole battlefield,
  and its light covers every banner. Shimmer.
- **Beat 37:** dawn. The sheesh rests in a small flower-decked shrine as Krishna blesses it. The
  caption "श्याम" glows.
- **Camera:** a slow crane down from the sky to the hilltop, then a pull back to reveal the chakra.

**I. Back to the banyan (80–88 s)**
- The pilgrims with flags pass again.
- Beat 39: the children beam, and the brother claps.
- Beat 40: both children turn to the viewer; the rishi smiles.

## The end card (3 s, not narrated)

Festival version:
```
आज रात ये कहानी अपने बच्चे को सुनाइए
खाटू श्याम फाल्गुन मेला · आमलकी एकादशी, गुरुवार 18 मार्च 2027
बच्चे से पूछिए: कोई दोस्त हार रहा हो, तो तुम क्या करोगे?
कथा: स्कन्द पुराण (कौमारिका खण्ड) और राजस्थान की लोक-परंपरा
```
Evergreen version: the same card without the date line.

## Sound

- **Voice:** the narrator at 110–120 words a minute, with a 0.55 s pause at each full stop.
  - Hold a 0.4 s silence before "एक मिनट!" (beats 3 and 18) and before "कृष्ण थे!" (beat 25).
    Those pauses are the reel.
- **Music:** a tanpura drone and soft pad, 12 dB under the voice, through to the scales scene.
  - The scales: drop to a single held note.
  - The gift: a bell and a warm rise.
  - The end: a gentle "श्याम" resolution.
- **Effects** as tagged. The plinks on beat 23 should rise in pitch (a sense of counting). The
  wind on beat 29 plays with the music almost silent.
- **Mix:** −14 LUFS.

## Pronunciation (Kokoro)

Run every narrated word through `espeak-ng -v hi --ipa`, and respell in the spoken text only
those it gets wrong. Likely trouble:
- बर्बरीक (bar-ba-reek, not barb-reek)
- खाटू
- श्याम
- शीश
- ब्राह्मण
- कलियुग
- चक्र
- तरकश
- प्रसन्न
- कहलाओगे
- सर्र: an onomatopoeia; stretch it, or replace it in the voice with the whoosh alone

## The Instagram caption

```
खाटू श्याम जी को "हारे का सहारा" क्यों कहते हैं? 🚩

एक बालक, तीन जादुई बाण… और एक ब्राह्मण जिसने पत्ता पैर तले छुपा लिया।
महाभारत एक मिनट में ख़त्म हो सकता था। फिर क्या हुआ?

👇 कमेंट में लिखिए: आप खाटू कब गए थे?

कथा: स्कन्द पुराण (कौमारिका खण्ड) और राजस्थान की लोक-परंपरा
#khatushyam #harekasahara #barbarik #mahabharat #bachonkikahani #shyambaba
```

## Definition of done (on top of the ones in creation.md)

- [ ] The first 3 seconds alone make you want to know the answer. Test it muted, captions only.
- [ ] Every narrated noun and verb is visible in its own beat. Check it on the contact sheet.
- [ ] No frame in scenes G or H that a parent would stop for a 4-year-old.
- [ ] Krishna and Shiva follow their canonical iconography and are never comic.
- [ ] The blue horse, the three arrows and the flags are there, because Khatu devotees look for them.
- [ ] The source is on the end card, and traditions are labelled as traditions.
- [ ] A list of what couldn't be done well in code and needs an illustrator. The likely ones: the
      Krishna reveal, the crowned sheesh, the peepal tree in close-up.

## What comes next

The reel promises a next story. The best follow-up is "कृष्ण ने अर्जुन को कौन-सा राज़ बताया?"
("What secret did Krishna tell Arjuna?"), the Gita in 60 seconds for children. Make it within a week.
````
