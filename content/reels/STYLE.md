# Story reels: style guide

For anyone making a reel for the story channel: the designer, a narrator, or Claude.
Every story is told the same way: **a rishi tells it to two children** under a banyan tree.
The cast never changes, so a viewer who has seen one reel recognises the next one in the first second.

## The cast

Character art is drawn in code (`kid()` and the rishi in `2027-makar-sankranti/reel.html`), and
`characters.png` is a reference sheet captured from it. A designer's version should replace both, keeping these traits.

| | Rishi (narrator) | Older sister, about 7 | Younger brother, about 5 |
|---|---|---|---|
| Name | to decide | to decide | to decide |
| Look | Old, gentle, white beard to the chest, white hair in a top-knot, saffron robe, rudraksha mala, a kamandal beside him | Two plaits with red ribbons, a small bindi, a mustard-yellow pavadai (long skirt) with a maroon border | Short black hair with a tuft that sticks up, a blue kurta, white pyjama |
| Character | Slow, warm, smiling with his eyes. He explains; he never lectures. | Curious. She is the one who asks "फिर क्या हुआ?" | Excitable. He gasps, laughs, asks "क्यों?" |
| On screen | Centre, seated, one hand raised as he tells | Left of the diya, hugging her knees | Right of the diya, cross-legged |

How the cast is used in every reel:
- **Open on all three:** the rishi starts, and the children look at him.
- **The children react at the story's big moment,** in a short cutaway to their faces: a gasp, wide eyes.
- **Close on all three:** the rishi asks the question, and the children turn to the viewer. The child watching is the third child in the circle.

## Gods are never drawn as figures

A deity appears only as a symbol or in nature: Shiva as a snowy peak under a crescent moon, the
Ganga as a river of light, Krishna as a flute and a peacock feather, Ram as a bow, Hanuman as a
mountain carried through the sky. This avoids the wrong-looking AI deity, offends no tradition's
iconography, and gives a child something to imagine. Human characters (kings, sages, devotees) can be drawn.

## Look: Indian paper theatre

Taken from the genre of the reference reels the user collected, not from any one creator's art. Don't copy another channel's characters, scenes or voice.

- **Flat cut-out layers,** each with a soft shadow below it, as if paper pieces stand on a small stage at different depths.
- **Paper grain over everything,** and a warm vignette at the edges.
- **Props hang on strings:** clouds, the sun, birds. Things sway gently, as on a puppet stage.
- **Muted, warm palette,** never neon:

| Role | Colour |
|---|---|
| Paper / cream | `#F3E6C8` |
| Ochre | `#C8892E` |
| Kumkum red | `#A3362B` |
| Saffron (rishi's robe) | `#E07B27` |
| Teal (water, sky accents) | `#2F6F73` |
| Night indigo | `#1E2348` |
| Leaf green | `#5C7A4A` |
| Ink outline | `#3A2416` |
| Key-word gold | `#FFC94A` |

- **Faces:** big eyes with a white highlight, rosy cheeks, simple brows. Every face has a thin ink outline.

## Type

- **Captions:** Tiro Devanagari Hindi, about 58 px, one line of the narration at a time, on a dark-brown rounded panel. The one key word of each line is in gold.
- **Titles:** the hook in the first three seconds, in Tiro at about 86 px, with a pill in Mukta Bold below it.
- **Fonts:** both are under the SIL Open Font License and are already in the app.

## Motion and edit

- Slow and puppet-like: sway, bob, drift, parallax between layers. No fast cuts, no zoom punches.
- Scenes cross-fade over 0.7 s. Each scene lasts as long as its narration.
- The narrator's lips don't move. His head nods gently while he speaks, and the children blink.

## Sound

- **Narrator:** a deep, slow male voice telling the story to small children. A real voice is best. Next best is the same cloned voice every time, cloned only with consent and from a model that allows commercial use. The current generated voice is a stand-in.
- **Music:** tanpura drone and soft bells, kept about 12 dB under the voice.
- **Effects:** water and wind only where the story needs them.
- **Level:** the final mix at −14 LUFS.

## Format

- 1080×1920, 60–90 s.
- Nothing important in the top 240 px or the bottom 380 px, which Instagram covers with its buttons and caption.
- **End card:** "आज रात ये कहानी अपने बच्चे को सुनाइए" ("tell your child this story tonight"), the festival date, a question for the parent to ask the child, and the story's source.
- **Channel name:** left off for now, until the name is tested on Instagram. When it's added, it goes small in the top-right.

## Every story must

1. Name its source: text and section (e.g. Valmiki Ramayana, Bala Kanda). It must never present a folk tradition as scripture.
2. Use dates and times from the app's panchang, checked against one published calendar.
3. End with a question the parent can ask the child.

## Designer deliverables, for the first set

1. The three characters: front and three-quarter views, and these expressions: listening, surprised, laughing, asking, looking at the viewer.
2. Each character as separate layered parts (head, body, each arm, eyes, mouth shapes), as SVG or PNG, so the parts can be moved like a puppet.
3. The banyan-tree scene as a background plate, in three depth layers.
4. One story scene in the same style, to test the look against the code-drawn version.
