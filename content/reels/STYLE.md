# Story reels: style guide

For anyone making a reel for the story channel: the designer, a narrator, or Claude.
Every story is told the same way: **a rishi tells it to two children** under a banyan tree.
The cast never changes, so a viewer who has seen one reel recognises the next one in the first second.


## Version 2 (from 23 Dec 2026): built for reach, not a niche

The page now aims at everyone curious about the stories behind what Hindus do (adults first, families and children
too), the market channels like toonpuranas and the_bharat_diaries reach. Where this section and the older rules
below disagree, this section wins.

- **The hook that works (from the Nachiketa reel: 40% skip rate, 99.7% non-followers):** a shocking line from
  the hero's own family in the first second ("जा! मैंने तुझे मौत को दिया!", "माँ ने नदी में बहा दिया था!"), ideally
  from a story most people don't know. Queue: Yayati (a father takes his son's youth), Dadhichi (the gods ask a sage
  for his bones), Barbarik (Krishna asks a devotee for his head), Jarasandha (born in two halves), Gandhari (a mother
  curses Krishna), Savitri (a wife follows Yama).
- **Loops, start to end (dopamine):** the first line is dialogue, first person, about seven words, a shock said to
  someone close ("आज माँ कहने आई हो?", "मुझे तुम्हारा सिर चाहिए!"). Then every 5–7 seconds a beat answers the last
  question and opens a new one ("…एक ऐसा ऑफ़र दिया", "पर असली खतरा तो…", "एक ऐसा वादा, जिसकी कीमत…"). No
  backstory until the viewer wants it; save the real detail (the twist, Khatu Shyam) for the end as the last reward.
- **Every reel ends with an easy comment** (one word: "दोस्त या परिवार?") **and a share line naming who to send it to**
  ("उस दोस्त को भेजो जिसके लिए…"). The Nachiketa reel stalled at 1.4K with 0 shares: reach grows on shares.
- **The audience is 18–34** (85% of the Nachiketa reel's viewers). Write for young adults; the children's frame is optional.
- **Every reel answers a "…क्यों?" question** people actually have, about something they do or see: why sindoor on
  Hanuman, why a coconut is broken, why Ganesha is worshipped first. The children ask it in the first two seconds; the
  rishi answers with the story. Stories without a "why" get one (Kanha → why dahi handi).
- **The first frame is a poster:** the hook in Baloo 2 ExtraBold, about 104 px, white with a 14 px dark outline and the
  key word in yellow, over a big expressive face, with a red series tag ("बरगद बैठक · कहानी N"). It is the cover too.
- **Bright, not antique:** no sepia, saturation up (`saturate(1.18) contrast(1.05)`), light vignette and grain, the
  bright spot kept but gentler (outside it at most 32% darker). Close-ups over wide shots; big expressions.
- **All captions** in the same bold outlined type, 82 px, so they read over bright backgrounds.
- **40–60 seconds:** narration 15% faster than before (`atempo=1.15` on each line, or speed 1.05 when generating), and
  0.3 s at sentence ends instead of 0.5.
- **Volume:** 4–7 reels a week. Reuse sets and puppets; a new reel should be a new script on old pieces.
- **Distribution:** Trial Reels for the A/B pair, a Collab post with a similar creator when possible, and a quiet
  instrumental from Instagram's own library added in the app under the voice.

## How reels are made

Everything is made here, end to end, with free tools only. There is no designer and no paid service:

| Part | How |
|---|---|
| Pictures | Drawn in code in each reel's `reel.html`: folk building blocks (clouds on strings, ray suns, wave rows, dot-work, hems, puppet pins) and the three characters |
| Voice | Kokoro (Apache-2.0), offline, with respellings for Hindi (`scripts/social/narrate.py`). The rishi is the male Hindi voice, about 2 semitones lower; the girl is the female Hindi voice, about 5 semitones higher (around 280 Hz) |
| Music and effects | Synthesised in each reel's `music.py` |
| Rendering | `npm run social:reel -- <folder> --narrate <kokoro dir>` |

A real voice, a designer or an image tool can replace any one part later without changing the rest.

## The cast

Character art is drawn in code (`kid()` and the rishi in `2027-makar-sankranti/reel.html`), and
`characters.png` is a reference sheet captured from it. A designer's version should replace both, keeping these traits.

| | Rishi (narrator) | Older sister, about 7 | Younger brother, about 5 |
|---|---|---|---|
| Name | to decide | to decide | to decide |
| Look | Old, gentle, white beard to the chest, white hair in a top-knot, saffron robe, rudraksha mala, a kamandal beside him | Two plaits with red ribbons, a small bindi, a mustard-yellow pavadai (long skirt) with a maroon border | Short black hair with a tuft that sticks up, a blue kurta, white pyjama |
| Character | Slow, warm, smiling with his eyes. He explains; he never lectures. | Curious. She asks the question that opens each story. | Excitable. He gasps, laughs, asks "क्यों?" |
| On screen | Centre, seated, one hand raised as he tells | Left of the diya, hugging her knees | Right of the diya, cross-legged |

How the cast is used in every reel:
- **Open on all three:** the children ask, always addressing him as **ऋषिवर**, and the rishi answers.
- **The children react at the story's big moment,** in a short cutaway to their faces: a gasp, wide eyes.
- **Drawn as paper puppets:** front-facing faces with big eyes and an ink outline, brass pins at every joint (shoulders, elbows, knees), and dotted hems on their clothes. Story characters (kings, deities) follow the same rules.
- **Close on all three:** the rishi asks the question, and the children turn to the viewer. The child watching is the third child in the circle.

## Deities are drawn as folk-mural figures

The narration and the picture must always agree: if the narrator says "शिव ने जटाएँ फैलाईं"
("Shiva spread his matted hair"), Shiva is on screen spreading them. Deities are drawn in the
manner of a temple mural or a shadow puppet:
- ornamented, calm and dignified, never comic;
- with canonical iconography: Shiva has blue-grey skin, matted hair, the crescent moon, the third
  eye, a serpent and a rudraksha mala.

Rivers and forces can stay elemental: the Ganga is a river of light. Never use a photorealistic
or AI-rendered deity.

## Look: Indian paper theatre

Taken from the genre of the reference reels the user collected (frame-by-frame notes in
`prompts/creation.md`), not from any one creator's art.

- **Every phrase is illustrated literally, as it is spoken.** The action happens in that beat.
- **Folk ornament on every shape:**
  - scalloped clouds with arches and rows of dots, hung on strings;
  - suns with triangular rays and dotted rings;
  - rows of curled wave crests;
  - dot-work textures and ink outlines throughout.
- **Depth:** a foreground frame (banyan leaves, palm fronds, reeds), a middle ground and a
  background, with the camera slowly pushing in or panning so the layers move at different speeds.
- **Light:** paper grain, a warm vignette, a light leak in one corner, and a glow around every light source.
- **Muted, warm palette,** never neon:

| Role | Colour |
|---|---|
| Paper / cream | `#EFE3C4` |
| Ochre | `#C9923F` |
| Kumkum red | `#A3362B` |
| Saffron | `#D9772B` |
| Teal | `#3F6F6E` |
| Night indigo | `#1E2A44` |
| Leaf green | `#4F6E43` |
| Ink outline | `#2E2218` |
| Key-word gold | `#F4C452` |

## Type

- **Captions:** 2–5 words at a time, in Tiro Devanagari Hindi at about 74 px, in cream, placed
  beside the action. They never sit in a box. One key word is in gold.
- **Pace:** a new phrase every 1.5–3 seconds.
- **The children's lines** are spoken in a child's voice and shown in a speech bubble at the same time. The opening question has to be heard, because nobody reads the first second of a reel.

## Motion and edit

- Slow and puppet-like: sway, bob, drift, parallax between layers. No fast cuts, no zoom punches.
- Scenes cross-fade over 0.7 s. Each scene lasts as long as its narration.
- The narrator's lips don't move. His head nods gently while he speaks, and the children blink.

## Direction: four rules for every shot

First used in the Kubera reel (`2026-12-kubera-potli/reel.html`); its helpers (`swing`, `hop`,
`settleOf`, `keyed`, `scr`) can be copied into the next reel.

1. **Movement:** ease in and out; pull back before a jump (`hop`, `swing`); let the loose parts (ears,
   crown, scroll) wobble and settle after the body stops (`settleOf`).
2. **Light:** one bright spot per shot and everything else darker. Each scene's `draw` returns its
   spot, and the `#spot` layer darkens around it; the two spots blend through a cross-fade.
3. **Camera:** every move has a start, an end and a reason, written as a comment above its
   `keyed(...)` keys, for example "in on Maa as she ties the bundle: the story turns on it".
4. **Sound:** every big move gets an effect, and one moment gets silence: mark those beats
   `silence: true` and the music drops out under them.

Four more, from the same school:
- **Sounds land on the frame of contact.** A bite, a plate, a landing is a `REEL.cues` entry worked out from the
  same schedule the picture uses (`cue(t, sound, db, why)` at the end of `reel.html`), not an `sfx` on the caption
  beat. `sfx` on a beat is for things that start with a line (a gong, a bell at a scene change).
- **Related parts start 0.05–0.15 s apart,** never on the same frame: the head follows the arms, the arms follow
  the jump.
- **The biggest moment is the loudest.** Mark its beat `payoff: true`; music.py plays it louder, with a bell.
- **Check, then look.** Before anyone sees a reel:
  1. `npm run social:check -- content/reels/<slug>` measures dead stretches, whether the bright spot really is the
     brightest place, dark or burnt frames, the first frame, gaps with no sound, and whether the payoff is loudest.
     It writes `check/report.txt`, a 16-frame `check/sheet.jpg` and stills of the first frame, payoff and ending.
  2. The `reel-reviewer` agent (`.claude/agents/reel-reviewer.md`) reads those and names the three
     cheapest-looking things, with fixes. Fix them, check again, and look again: at least two rounds.

## Sound

- **Narrator:** one deep, warm male voice at about 110–120 words a minute (the reference runs at 150; small children need it slower). Pause about 0.55 s at the end of each sentence and barely at all between the phrases inside one.
  - A real voice is best.
  - The generated stand-in (Kokoro) mispronounces some Hindi. Check every word with
    `espeak-ng -v hi --ipa`, and add fixes to the `RESPELL` dictionary in `scripts/social/narrate.py`.
    Captions keep the correct spelling.
- **Music:** tanpura drone and pad, kept about 12 dB under the voice.
- **Effects:** one per action (whoosh, rumble, gong, shimmer, water, waves, flutter, coins, munch,
  crunch, gulp, chime), tagged as
  `sfx` on the beat in `reel.html`. Keep them quiet: the voice carries the reel.
- **Level:** the final mix at −14 LUFS.

## Format

- 1080×1920, 60–90 s.
- Nothing important in the top 240 px or the bottom 380 px, which Instagram covers with its buttons and caption.
- **End card:** "आज रात ये कहानी अपने बच्चे को सुनाइए" ("tell your child this story tonight"), the festival date, a question for the parent to ask the child, and the story's source.
- **Channel name:** left off for now, until the name is tested on Instagram. When it's added, it goes small in the top-right.

## Variety: never the same twice in a row

- **No deity twice in a row,** whatever the calendar says. If the occasion's deity was in the last reel, skip
  the occasion or save the story for its next date.
- **The lesson changes each time.** Kubera was a mother's love, so the next is friendship and honesty, and so on.
- **The setting changes each time:** a palace, a village courtyard, a forest, the night sky.
- **Plan in `CALENDAR.md`** before building, and check the last two reels there.

## Every story must

1. Be about the occasion it is posted for. The children's question opens it (over a cold open, see below), and the festival's own meaning closes it.
2. Name its source: text and section (e.g. Valmiki Ramayana, Bala Kanda). Label folk tradition as tradition ("मान्यता है", "it is believed").
3. Use dates and times from the app's panchang, checked against one published calendar.
4. End with a question the parent can ask the child.

## The first 3 seconds (skip rate)

Most viewers decide in the first second whether to swipe, so the opening is built for that:
- **Cold open on the payoff:** the first 3–4 s show the story's most surprising picture (Ganesha
  eating the golden plates), not the banyan. The story then starts from the beginning under the banyan.
- **The question over it:** the child's question is heard from 0.1 s and shown as a big caption from
  the very first frame; her face sits in a circle in the corner so viewers know who's asking.
- **Children's voices are real or absent.** Cloned and pitch-shifted child voices sound generated (tested on the
  Kubera reel). Until a real child records a reel's lines, the rishi tells their question ("बच्चों ने पूछा, …") and
  their answers are silent speech bubbles. Real recordings go in the voices folder's `lines/` and are mapped by
  their exact text in `lines/index.json`; a real child's pitch is never shifted.
- **A child answers at the end** ("मुझे तो माँ के हाथ के लड्डू…"): an example answer gets the child watching to
  answer out loud, and the end card asks parents to write it in the comments.
- **A sound on frame one** (crunch, gong), with no fade-in on the music.
- **The end asks for a share by name** ("जिस माँ ने आज टिफ़िन बाँधा, उसे भेजिए"): a specific person
  to send it to gets more shares than "share this".

## Designer deliverables, for the first set

1. The three characters: front and three-quarter views, and these expressions: listening, surprised, laughing, asking, looking at the viewer.
2. Each character as separate layered parts (head, body, each arm, eyes, mouth shapes), as SVG or PNG, so the parts can be moved like a puppet.
3. The banyan-tree scene as a background plate, in three depth layers.
4. One story scene in the same style, to test the look against the code-drawn version.
