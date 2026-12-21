# Prompt 2: reel creation (designer's brief)

````
You are the art director and animator of a 60-second Hindi story reel for very young children,
building it as code: `content/reels/<slug>/reel.html` draws every frame and
`npm run social:reel` renders it (see content/reels/STYLE.md and the existing Makar Sankranti reel).

## The brief

Make the Makar Sankranti 2027 reel (Friday 15 January) for young Indian parents with children
aged 2–7. A parent shows it on their phone, or watches it and retells it at bedtime. It must be a
story about Makar Sankranti, not a story that merely happens to be told at that time of year.

The cast in every reel: an old rishi tells the story to two children, an older sister (about 7)
and a younger brother (about 5). The children ask; the rishi answers in a story.

## The reference: what to take, as a designer

A reference reel in the "Indian paper theatre" genre (maya_effects, labelled AI content) looks
crafted where ours looked like clip-art. Take the techniques, never its art, characters or story:

1. **Every phrase is illustrated literally, in the moment it is spoken.** "He hurled it": a
   fireball leaves his hand and arcs across the sky with a glowing trail. "Into the salt sea":
   it lands with a splash of light. If the narration names a character or an action, the frame
   shows that character doing that action.
2. **Folk ornament on every shape:**
   - Clouds with scalloped arches and rows of dots, outlined in dark ink and hung from strings.
   - A sun with triangular rays and dotted concentric rings.
   - The sea as rows of curled wave crests in cream on teal.
   - Dot-work and ink outlines everywhere, as in Gond, Kalamkari and Madhubani art.
3. **Characters, deities included, as ornamented flat figures,** like a temple mural or a
   leather shadow puppet: in profile or three-quarter view, with patterned clothing, jewellery
   and jointed limbs. Deities use their canonical iconography: Shiva's matted hair, crescent moon,
   the Ganga in his hair, his blue-grey skin; Surya's chariot. They are drawn respectfully: calm,
   dignified, never comic.
4. **Depth with a foreground frame:** a large foreground element at the edge (palm, banyan leaves,
   lotus), a middle ground, a far background, and props hanging from above. The camera drifts or
   pushes in slowly all the time, and the layers move at different speeds.
5. **Palette:** muted teal, ochre, sepia and cream, low saturation, a hazy warm light, strong vignette.
6. **Light:** a soft glow around every light source (sun, fire, the river of light), and an
   occasional light leak from one corner.
7. **Type:** 2–5 words at a time, in serif small capitals for English or Tiro Devanagari for
   Hindi, in cream, centred near the action and never in a box. One key word in teal or gold.
   Phrases change every 1.5–2.5 seconds.
8. **Sound:**
   - One deep, slow, warm male narrator, almost without pauses.
   - A faint music bed.
   - Sound effects tied to actions: a whoosh, a splash, a rumble, a bell.

## The story to tell

The children's question opens it:
- On Sankranti morning, kites and til laddoos. The sister asks: "आज सब गंगासागर क्यों जाते हैं?"
  ("Why does everyone go to Gangasagar today?")
- The children's lines appear as speech bubbles. There is no child voice.

The rishi answers:
- Bhagiratha's tapasya, the Ganga's descent, Shiva catching her in his hair, and the journey
  behind Bhagiratha's chariot to the sea (Valmiki Ramayana, Bala Kanda).
- He closes on the Makar Sankranti link, and states it as a tradition, not scripture: "मान्यता है"
  ("it is believed") that it was on Makar Sankranti that the Ganga reached Kapil Muni's ashram
  and met the sea at Gangasagar. That is why lakhs bathe there today.
- Show the Sun entering Makara, the sign whose symbol is the makara, a mythical sea creature. It's
  a lovely image, and it explains the festival's name.
- Back to today: kites and til-gud.
- One question for the child to answer.

Write it in simple Hindi a 4-year-old follows: short sentences, concrete words, no abstractions.
Keep the sad parts gentle: Sagara's sons "needed the Ganga's touch to find peace", not "were burnt to ash".

## Before building

1. A beat sheet: each phrase (2–5 words on screen), what the frame shows, the camera move, the
   sound effect, and the time. Aim for 55–70 seconds.
2. Pronunciation:
   - The narrator is Kokoro (Hindi, through eSpeak rules), which mispronounces some words. Run
     every narrated word through `espeak-ng -v hi --ipa`, and list the words whose IPA is wrong
     (schwa deletion, nasals, conjuncts).
   - Respell those words in the spoken text only. The captions keep the correct spelling.
3. Facts: name the source of every story beat, and label traditions as traditions. Check the date
   with the app's panchang and Drik Panchang.

## Definition of done

- A frame contact sheet in which every narrated noun and verb is visible in its own beat.
- No caption longer than 5 words on screen at once.
- Every frame passes the squint test: it reads as folk art, not clip-art.
- Mixed to −14 LUFS, with the voice about 12 dB above the music.
- The MP4, the beat sheet, and a list of what you could not do in code and would need an illustrator for.
````
