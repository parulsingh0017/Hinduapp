# Reel 2: "गणेश जी का पेट किससे भरता है?" (Ganesha and Kubera's feast)

The story channel's second reel, after Hanuman's name. It uses the channel's format (`content/reels/STYLE.md` on branch `claude/admiring-clarke-8mijsq`): a rishi tells the story to two children under a banyan tree, in Indian paper-theatre style. It also takes specific techniques from the measured reference reel (`docs/reference/paper-theatre-reel-breakdown.md`).

| | |
|---|---|
| Occasion | **Akhuratha Sankashti Chaturthi, Saturday 26 December 2026.** The app's panchang and Drik Panchang agree; moonrise in Delhi is about 8:19 PM, when the fast is broken. |
| Post | Saturday 26 Dec, 7–9 AM, so families see it on the morning of the fast |
| Audience | Young Hindi-speaking parents with children aged 2–7 |
| Length | About 85 s, 1080×1920 |
| Source | Folk tradition (लोककथा). The end card says "कथा है" ("the story goes"), not a Purana citation |
| The lesson | Ganesha isn't filled by gold or show; he's filled by something small given with love. That's tonight's Sankashti offering. |

---

## 1. Why it stops the scroll, and keeps people watching

- **Second 0, the question every child asks:** the brother looks at the plate of laddoos and asks "ऋषि दादा, गणेश जी का पेट कभी भरता है?" ("Does Ganesha's tummy ever get full?"). Parents smile; children want the answer.
- **Second 3, the impossible answer:** "एक बार, सबसे अमीर देवता भी उसे नहीं भर पाए!" ("Once, even the richest god couldn't fill it!")
- **Then an escalation children can count along with:** one laddoo, two laddoos… the whole plate, the whole kitchen, the gold plates, the gold pillars… "Then Ganesha looked at Kubera." Every step raises the question "what will he eat next?"
- **The twist a parent retells:** after all that gold, *one handful of puffed rice* fills him, because it was given with love.
- **The end ties to tonight:** "चाँद निकले, तो प्यार से एक लड्डू खिलाना" ("when the moon rises, feed him one laddoo with love"). It's something the family actually does that evening.

## 2. Rules for this story

- **Ganesha is never the joke.** He stays calm and smiling throughout: he eats serenely, with small, graceful trunk movements. The comedy comes from everyone else: the cooks running, Kubera's crown slipping, the mouse's reactions, the palace shrinking. A smiling Ganesha calmly eating a pillar is funnier than a gobbling one, and devotees won't object.
- **Nothing is chewed or broken on screen.** Food, plates and pillars rise to his trunk and **vanish with a sparkle** (a small burst of gold dots), as in a puppet show.
- **Kubera is proud, not evil.** He's a vain, likeable uncle. At the end he's humbled and blessed, never punished.
- **No fear:** "Ganesha looked at Kubera" is played for laughs (a gulp, a run), not as a threat.
- **Simple Hindi** a 4-year-old follows. Short sentences, concrete words.

---

## 3. The script, beat by beat

`text` is spoken by the narrator and shown as the caption, 5 words at most. `key` is the gold word. `bubble` is a child's line, shown and not spoken. This array is in the same shape the reels session's `reel.html` uses.

```js
const BEATS = [
  // A: banyan, Sankashti evening. A plate of laddoos and modak beside the diya; the moon not yet up.
  { scene: 'banyan', bubble: 'ऋषि दादा, गणेश जी का पेट कभी भरता है?', text: '', sfx: 'pop' },
  { scene: 'banyan', text: 'एक बार, सबसे अमीर देवता', key: 'अमीर' },
  { scene: 'banyan', beat: 'dive', text: 'भी उसे नहीं भर पाए!', key: 'नहीं', sfx: 'gong' },
  { scene: 'banyan', beat: 'gasp', bubble: 'सबसे अमीर देवता कौन?', text: '', sfx: 'pop' },
  // B: Alakapuri, the golden city
  { scene: 'alaka', text: 'कुबेर, सोने की नगरी के राजा।', key: 'कुबेर', sfx: 'coins' },
  { scene: 'alaka', beat: 'coins', text: 'उनके पास इतना सोना था,', key: 'सोना' },
  { scene: 'alaka', beat: 'palace', text: 'कि महल भी सोने का!', key: 'महल', sfx: 'shimmer' },
  { scene: 'alaka', beat: 'proud', text: 'पर कुबेर को था घमंड।', key: 'घमंड' },
  // C: Kailash, the invitation
  { scene: 'kailash', text: 'कुबेर पहुँचे कैलाश,', key: 'कैलाश', sfx: 'whoosh' },
  { scene: 'kailash', beat: 'invite', text: 'बोले: मेरे महल में भोज!', key: 'भोज' },
  { scene: 'kailash', beat: 'smile', text: 'शिव जी मुस्कुराए:', key: 'मुस्कुराए', sfx: 'bell' },
  { scene: 'kailash', beat: 'peek', text: 'हम नहीं, गणेश आएँगे।', key: 'गणेश' },
  // D: the feast
  { scene: 'feast', text: 'भोज सजा — लड्डू, खीर,', key: 'लड्डू', sfx: 'pops' },
  { scene: 'feast', beat: 'more', text: 'पूरी, हलवा, मोदक!', key: 'मोदक', sfx: 'pops' },
  { scene: 'feast', beat: 'start', text: 'गणेश जी ने खाना शुरू किया।', key: 'खाना' },
  { scene: 'feast', beat: 'count', text: 'एक लड्डू, दो लड्डू…', key: 'दो', sfx: 'plinks' },
  { scene: 'feast', beat: 'plate', text: 'पूरी थाली ख़त्म!', key: 'थाली' },
  { scene: 'feast', beat: 'kitchen', text: 'फिर पूरी रसोई ख़त्म!', key: 'रसोई', sfx: 'clatter' },
  { scene: 'feast', beat: 'hungry', text: 'गणेश बोले: और भूख है!', key: 'भूख' },
  // E: the escalation
  { scene: 'palace', text: 'उन्होंने थालियाँ खा लीं,', key: 'थालियाँ', sfx: 'sparkle' },
  { scene: 'palace', beat: 'pillars', text: 'फिर सोने के खंभे!', key: 'खंभे', sfx: 'tocks' },
  { scene: 'palace', beat: 'shrink', text: 'महल छोटा होता गया…', key: 'छोटा' },
  { scene: 'palace', beat: 'look', text: 'फिर गणेश ने कुबेर को देखा।', key: 'देखा' },   // 6 words: split at the comma if enforced
  { scene: 'palace', beat: 'run', text: 'कुबेर भागे — सीधे कैलाश!', key: 'भागे', sfx: 'patter' },
  // F: Kailash, the lesson
  { scene: 'kailash', beat: 'plea', text: 'शिव जी, बचाइए!', key: 'बचाइए' },
  { scene: 'kailash', beat: 'give', text: 'शिव जी ने दी', key: 'दी' },
  { scene: 'kailash', beat: 'handful', text: 'मुट्ठी भर भुने चावल।', key: 'चावल', sfx: 'shimmer' },
  { scene: 'kailash', beat: 'advice', text: 'बोले: प्यार से खिलाना।', key: 'प्यार' },
  // G: the resolution
  { scene: 'resolve', text: 'कुबेर ने हाथ जोड़े,', key: 'हाथ' },
  { scene: 'resolve', beat: 'offer', text: 'प्यार से दिए चावल।', key: 'प्यार' },
  { scene: 'resolve', beat: 'bite', text: 'गणेश जी ने एक कौर लिया…', key: 'कौर' },
  { scene: 'resolve', beat: 'full', text: 'और पेट भर गया!', key: 'भर', sfx: 'bell' },
  { scene: 'resolve', beat: 'bless', text: 'गणेश जी ने आशीर्वाद दिया।', key: 'आशीर्वाद', sfx: 'shimmer' },
  // H: banyan, moonrise
  { scene: 'banyan', beat: 'moon', text: 'सोने से नहीं,', key: 'सोने' },
  { scene: 'banyan', beat: 'moon', text: 'प्यार से भरता है पेट।', key: 'प्यार' },
  { scene: 'banyan', beat: 'tonight', text: 'आज संकष्टी है।', key: 'संकष्टी', sfx: 'bell' },
  { scene: 'banyan', beat: 'tonight', text: 'चाँद निकले, तो प्यार से', key: 'चाँद' },
  { scene: 'banyan', beat: 'laddoo', text: 'एक लड्डू खिलाना!', key: 'लड्डू' },
  { scene: 'banyan', beat: 'ask', text: 'बताओ, गणेश जी का पेट', key: 'पेट' },
  { scene: 'banyan', beat: 'ask', text: 'किस चीज़ से भरा?', key: 'किस' },
];
```

**Timing:** about 165 spoken words at 115 words a minute, plus two bubbles of about 3 s each and the pauses. That's about 85 s.

**Pauses that matter** (a 0.4 s silence before the line):
- "नहीं भर पाए!" (beat 3)
- "और भूख है!" (beat 19)
- "कुबेर को देखा।" (beat 23)
- "और पेट भर गया!" (beat 32)

---

## 4. Frame by frame: what each scene looks like

Measurements from the reference reel that apply to every scene:
- **Camera:** the camera moves slowly all the time: about 1.5 % zoom per second, or a sideways drift of 10–20 px a second. It never punches or shakes.
- **Depth:** at least 3 layers, with the foreground moving about 3× as fast as the back layer.
- **Movement:** only one thing moves fast in each scene, the story object. Here that's the food flying into Ganesha's trunk.
- **Transitions:** scenes cross-fade over 0.7 s (the channel standard).
- **Props hang on visible strings:** clouds, lanterns, garlands and, at the end, the moon. That's the paper-theatre signature.
- **Light:** paper grain, a warm vignette, a glow on every lamp and on the gold, and a light leak in one corner of the golden-city scenes.

### Scene A: the banyan, Sankashti evening (0–9 s)
- **Background:** a dusky indigo-to-saffron sky, with an empty string hanging from the top: the moon isn't up yet. A few scalloped clouds hang on strings.
- **Middle ground:** the rishi seated centre, hand raised; the sister on the left, hugging her knees; the brother on the right.
- **Foreground:** banyan leaves framing the top and sides (sway: 3 s loop, ±2°).
- **The prop:** a brass thali between the children with 5 laddoos and 3 modak beside the diya. The brother's eyes are on it.
- **Beat 1:** the brother's bubble. He points at the laddoos and looks up at the rishi.
- **Beat 3:** the camera **pushes into one laddoo on the plate.** It fills the frame, glows, and cross-fades into the golden city: the laddoo becomes the sun over Alakapuri. Gong.
- **Beat 4:** a cutaway to the sister's bubble, her head tilted and curious.
- **Cover frame:** beat 1. The brother's question in a bubble, the laddoos in view.

### Scene B: Alakapuri, the golden city (9–17 s)
- **Background:** a city of domes and spires in **antique brass and ochre** (warm, matte gold, never shiny yellow), against a teal sky. The laddoo-sun hangs on a string.
- **Middle ground:** Kubera on a raised golden platform.
- **Foreground:** a hanging string of brass lanterns across the top, swinging gently, and a carved gold archway framing the sides.
- **Kubera:**
  - pot-bellied and jolly, with a tall jewelled crown, a moustache and rings on every finger;
  - his **mongoose (नकुल)** sits on his arm and spits out a jewel now and then (canonical, and children love it);
  - he holds a money bag in his other hand.
- **Beat 5:** coins chime. A cascade of gold coins pours like a waterfall from his bag in the background.
- **Beat 7:** the camera tilts up the palace, which glints. Shimmer.
- **Beat 8:** Kubera puffs out his chest, lifts his nose and admires himself in a hand mirror. His crown is slightly too big. Plant this: it slips later.

### Scene C: Kailash, the invitation (17–25 s)
- **Background:** snowy Kailash peaks drawn as layered paper triangles with dot-work snow; hanging clouds.
- **Middle ground:** Shiva and Parvati seated on a tiger skin under a hanging crescent moon.
  - **Shiva:** blue-grey skin, matted hair, crescent moon, the Ganga in his hair, a serpent, rudraksha.
  - **Parvati:** a red saree, gold ornaments, a serene smile.
  - Both are in **mural style: dignified, calm, never comic.**
- **Beat 9:** Kubera arrives in the **Pushpaka vimana**, his flying chariot: a small golden pavilion carried by two swans (canonical, and lovely as a puppet). Whoosh.
- **Beat 10:** Kubera bows grandly, a little too grandly; his crown wobbles.
- **Beat 11:** Shiva smiles. Bell.
- **Beat 12:** **little Ganesha peeks out from behind Parvati,** his trunk curling with curiosity. Mushak the mouse peeks from behind Ganesha. That's the first big "aww".

### Scene D: the feast (25–42 s), the centrepiece
- **Background:** a pillared golden hall in soft perspective, with garlands of marigold and mango leaves hanging on strings in swags.
- **Middle ground:** a long low table covered in **banana-leaf plates** on gold thalis. Ganesha sits cross-legged at the end; Mushak sits beside him on a cushion.
- **Foreground:** a plantain-leaf frame at the edges and a large brass lamp, its flame glowing.
- **Beats 13–14, the food set:**
  - laddoo pyramids, kheer in brass bowls, a stack of puris, halwa, jalebi spirals, a tower of modak;
  - each item **pops into place** on its word, with a small bounce. Soft pops.
- **Beat 15:** Ganesha closes his eyes, smiles and joins his palms (grace before eating). Then his trunk lifts gently.
- **Beat 16, the fast story object** (the reference's fireball, used for comedy):
  - laddoos rise from the table one at a time, **arcing on a glowing trail** into his trunk and vanishing with a gold sparkle;
  - the arcs speed up: 0.8 s apart, then 0.5 s, then 0.3 s;
  - soft plinks **rise in pitch**, so it feels like counting.
- **Beat 17:** the whole plate empties in one sweep of sparkles.
- **Beat 18:** two cooks (simple puppets in white with turbans) rush in carrying stacked pots. The pots tip, and their contents stream into the trunk as a ribbon of sparkles. The cooks are left holding empty pots, blinking. Clatter.
- **Beat 19:** Ganesha opens his eyes, smiles and pats his tummy: "और भूख है!" Mushak covers his eyes with his paws.
- **Camera:** a slow push along the table towards Ganesha during beats 13–16, then held still on the counting so the arcs read clearly.

### Scene E: the palace (42–53 s), the escalation
- **Setting:** the same hall, now wider. Kubera stands at the side, his smile fading.
- **Beat 20:** the gold thalis lift off the table one by one and vanish into the trunk with sparkles.
- **Beat 21:** **the golden pillars vanish one by one,** left to right, each with a soft wooden "tock" rising in pitch. The same rhythm as the laddoos, now bigger. The ceiling stays up on its strings (paper-theatre logic), and children will notice.
- **Beat 22:** the whole palace shrinks around Kubera. His crown slips down over his eyes. The mongoose hides in his robe.
- **Beat 23:** Ganesha slowly turns and looks at Kubera with a calm, curious smile. **Hold 0.8 s.** Kubera gulps (a visible bob of the throat), and his moustache droops.
- **Cutaway:** the children giggle (both shoulders shake). The brother covers his mouth.
- **Beat 24:** Kubera runs off left: robes flapping, legs blurring like a puppet's on its pins, mongoose bouncing on his shoulder, crown in his hand. Pitter-patter, then a whoosh.
- **Camera:** a slow pull back so the palace shrinks in the frame; locked off for the look.

### Scene F: Kailash, the lesson (53–63 s)
- **Setting:** the Kailash set again, now at dusk.
- **Beat 25:** Kubera, out of breath, crown off, kneels before Shiva.
- **Beat 26:** Shiva gently reaches into a small cloth pouch.
- **Beat 27:** **a single handful of puffed rice (मुरमुरे/लाई)** in Shiva's open palm, drawn in close-up with each grain visible and softly glowing. It's the only bright object in the frame. Shimmer.
- **Beat 28:** Shiva places it in Kubera's cupped hands. Parvati smiles.
- **Camera:** a slow push into the handful on beat 27.

### Scene G: the resolution (63–72 s)
- **Setting:** the small, plain hall (what's left of the palace), with warm lamplight. Fewer ornaments now: a visual sign of Kubera's change.
- **Beat 29:** Kubera, crownless, kneels before Ganesha with folded hands; he looks gentle now.
- **Beat 30:** he offers the handful of rice in a small leaf cup.
- **Beat 31:** Ganesha takes one small mouthful with his trunk, slowly.
- **Beat 32:**
  - Ganesha closes his eyes, smiles and pats his tummy;
  - a warm golden glow spreads from him and the palace pillars **reappear one by one** behind him, now glowing (the pillar rhythm in reverse);
  - Mushak claps; a bell rings.
- **Beat 33:** Ganesha raises his hand in blessing (abhaya mudra) over Kubera. Gold dots rise.
- **Camera:** held still, with a slow pull back on beat 32 as the palace returns.

### Scene H: the banyan, moonrise (72–85 s)
- **Setting:** the banyan scene again. **The moon now hangs on its string**, rising slowly into the frame from the top (the reference's sun on a string, here used as tonight's Sankashti moon).
- **Beat 34–35:** the rishi gestures towards the moon. The children look up.
- **Beat 36:** the brother picks up **one laddoo** from the plate and holds it up towards the moon.
- **Beats 39–40:** both children turn and look straight at the viewer. The rishi smiles and nods.
- **End card** (3 s, not narrated; cream type on the indigo sky with the moon):
  ```
  आज रात चाँद निकलने पर गणेश जी को प्यार से भोग लगाइए
  अखुरथ संकष्टी चतुर्थी · शनिवार 26 दिसंबर 2026
  बच्चे से पूछिए: गणेश जी का पेट किस चीज़ से भरा?
  कथा: लोक-परंपरा
  ```
  Keep moonrise times off the card, because they vary by city. The caption gives Delhi's time and says that every city's time is in the app, once the app is live.

---

## 5. What the designer should make

Deliver each item as **separate layered parts** (SVG, or PNG at 2× with transparency), so they can be moved like puppets. Every figure gets **brass pins at the shoulders, elbows and knees, an ink outline (#2E2218) and dotted hems**, using the palette in STYLE.md. Gold is **antique brass** (#C9923F to #F4C452 highlights), never bright yellow.

### Characters

| # | Character | Views | Expressions / poses | Separate parts |
|---|---|---|---|---|
| 1 | **Bal Ganesha**: small, round, elephant head with small tusks, four arms (modak bowl, lotus, a small ankush, raised blessing hand), a yellow dhoti with a red border, a gold crown, a sacred thread | front, three-quarter, seated cross-legged | eyes closed and smiling; eyes open and smiling; curious peek; contented pat; blessing | **trunk in 4 curl positions** (rest, lifting, curled in, raised), ears (flap), each arm, eyelids, belly |
| 2 | **Mushak**: a small grey-brown mouse with a red saddle cloth and a tiny bell | side, three-quarter | peek; covering his eyes; clapping; sitting up | ears, paws, tail |
| 3 | **Kubera**: pot-bellied, fair, jewelled tall crown, moustache, rings, an ochre and red silk dhoti, a jewel necklace, money bag | front, three-quarter, running side view | proud with his nose up; smug with a mirror; worried gulp; running; humble kneeling with folded hands, no crown | crown (separate, so it can slip and come off), moustache (can droop), arms, legs for the run cycle, throat for the gulp |
| 4 | **Kubera's mongoose (नकुल)** | side | sitting; spitting a jewel; hiding | jaw |
| 5 | **Shiva**, in mural style (canonical iconography; see scene C) | seated front | serene smile; reaching into the pouch; giving | arms, eyelids |
| 6 | **Parvati**, in mural style | seated front | serene smile | arms |
| 7 | **Two cooks**: simple, white with turbans | side | rushing; holding empty pots and blinking | arms, legs |
| — | **The rishi and the two children** | as in STYLE.md: reuse the existing sheet | add: the brother holding up a laddoo; both children giggling | as existing |

### Props
- **The food set,** each item separate:
  - laddoo (single, and a pyramid of 10);
  - modak (single, and a tower);
  - a kheer bowl, a puri stack, halwa in a bowl, a jalebi spiral;
  - a banana-leaf plate, a gold thali, cooking pots ×3 (full and empty versions).
- **Golden pillars ×6,** each separate so they can vanish and return, plus the hall ceiling as its own piece.
- **The Pushpaka vimana:** a small golden pavilion with two swans, the swans' wings as separate parts.
- **Gold coins** (a single coin and a cascade sprite), a jewel, the money bag, a hand mirror.
- **The handful of puffed rice:** an open palm with glowing grains, and a small leaf cup.
- **Hanging props:** a brass lantern string, marigold and mango-leaf swags, scalloped clouds, a crescent moon (Kailash), **a full moon on a string** (the ending), all with visible strings.
- **Effects sprites:** a gold sparkle burst (6 frames) and a glowing trail.

### Backgrounds, each in 3 depth layers (back, middle, foreground frame)
1. **Banyan at dusk,** with an empty moon string. Reuse the existing scene, plus a variant with the moon up.
2. **Alakapuri,** the golden city, with the laddoo-sun on a string.
3. **The feast hall:** pillared, garlanded, the long table. A second version with fewer ornaments for scene G.
4. **Kailash:** snowy layered peaks and hanging clouds, in a day and a dusk version.

### Not needed from the designer
Captions, timing, camera moves, sound and the sparkle animation. Those are done in code in `reel.html`.

---

## 6. Sound

| Moment | Sound |
|---|---|
| Throughout | A tanpura drone and a soft pad, 12 dB under the voice. Add a **playful tabla or dholak pattern** under scenes D and E only, so the feast feels festive. |
| The children's bubbles | A soft pop |
| Kubera's coins | Gentle coin chimes |
| The food popping in | Soft pops, one per item |
| The laddoo count | Plinks rising in pitch as the arcs speed up |
| The kitchen | A light clatter of pots |
| The pillars vanishing | Wooden tocks rising in pitch; the same in reverse when they return |
| Kubera running | Pitter-patter, then a whoosh |
| The handful of rice | A shimmer |
| Ganesha full | A temple bell, and a warm swell in the music |
| The moon rising | A soft bell and a held note |

**Mix:** −14 LUFS, with the voice about 12 dB above the music.

## 7. Pronunciation (for the Kokoro voice)

Run every narrated word through `espeak-ng -v hi --ipa`, and respell in the spoken text only those it gets wrong. Likely trouble:
- कुबेर
- कैलाश
- संकष्टी
- मोदक
- आशीर्वाद
- मुट्ठी
- भुने
- थालियाँ
- आएँगे
- घमंड
- ख़त्म

## 8. The Instagram caption

```
गणेश जी का पेट किससे भरता है? 🐘🍬

धरती के सबसे अमीर देवता ने भोज रखा…
लड्डू ख़त्म, रसोई ख़त्म, सोने के खंभे ख़त्म!
फिर एक मुट्ठी चावल ने क्या कर दिया?

आज अखुरथ संकष्टी चतुर्थी है। चाँद निकलने पर
गणेश जी को प्यार से एक लड्डू खिलाइए।

👇 कमेंट में लिखिए: आपके बच्चे का पसंदीदा भोग कौन-सा है?

कथा: लोक-परंपरा
#ganesha #ganeshji #sankashtichaturthi #bappa #bachonkikahani #hindustories
```

## 9. Definition of done

- [ ] The first 3 seconds alone make a parent want the answer. Test it muted, with captions only.
- [ ] Every narrated noun and verb is visible in its own beat. Check it on the contact sheet.
- [ ] Ganesha is never comic: calm, smiling and dignified in every frame. The comedy belongs to Kubera, the cooks and Mushak.
- [ ] Nothing is chewed, broken or scary. Things vanish with sparkles.
- [ ] Gold reads as antique brass, not cheap yellow.
- [ ] The laddoo arcs and the pillar tocks build in rhythm, and the reversal at the end is clearly the same rhythm.
- [ ] The end ties to tonight's moon and offering, and the date is checked again before posting.
- [ ] A list of what couldn't be done well in code and needs the designer. Likely: Ganesha's trunk animation, the Pushpaka vimana, Kubera's run cycle.

## 10. What comes next

To keep the weekly pattern and the "क्यों?" series, the next reel should be "गणेश जी को दूर्वा क्यों चढ़ाते हैं?" ("Why do we offer Ganesha durva grass?"): the fire demon Analasura and the 21 blades of grass. Time it for Vinayaka Chaturthi, Tuesday 12 January 2027, per the app's panchang (check it before posting).
