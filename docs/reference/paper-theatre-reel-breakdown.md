# Reference breakdown: the "paper theatre" mythology reel

This analyses a reference reel (an Instagram account that labels its posts "AI content"). Use it to make Sankalp's own stories, meditations and art in the same **genre**. Do not copy that account's characters, frames, voice or music.

The measurements come from a 6.7 s phone screen recording: about 5 s of the reel, then the notification shade. Times are seconds into the recording. Pixel figures are on a 1080 px wide frame.

## 1. What the story is

The clip is from the birth of **Jalandhara**:
- Indra rides to Kailash on Airavata, the white elephant, with a royal umbrella and the vajra.
- He meets Shiva in disguise and strikes him, and Shiva's anger pours out as fire.
- On Brihaspati's plea, the fire is hurled into the ocean where the Ganga meets the sea.

Narration heard: *"…of his anger. He hurled it into the salt sea, where the Ganga meets the sea. That fire…"*

That's the format: a lesser-known Purana story, told in short beats, each beat one image.

## 2. How the pictures are made

**Style:** an Indian *paper theatre*, a set built from flat painted cut-outs:
- **Characters:** flat 2D figures with thick dark outlines and **visible joints**: round pins at the shoulders, elbows, knees and the elephant's leg joints, like a jointed puppet (Kathputli, or Tholu Bommalata leather puppets).
  - Faces are in profile with a large almond eye, as in Rajput and Pichwai painting.
  - Ornament is rows of small dots and simple diamond lattices.
- **Props hang on strings.** Clouds and the sun hang from visible threads, as on a puppet stage; that's the signature detail.
- **Nature is a pattern.** Waves are layered scallops with white crests, palms are a fan of flat fronds, and the sun has a carved face and pointed rays.
- **Palette:** muted teal and blue-green for sky and sea, ochre and gold, cream paper, a dusty rose, and small red accents (the fire, a tilak). No pure white and no neon.
- **Finish:** paper grain over everything, a soft warm vignette, gentle bloom on light sources (fire, sun), and a slightly faded, printed look.

**How they're most likely made:** each still comes from an AI image model in one fixed style, with the same character design reused across shots. The stills are then animated with an image-to-video model (slow camera moves, small motions). Two clues point that way: the motion between shots is smooth and organic, and the depth effect behaves like a real 3D camera move rather than sliding flat layers.

## 3. How fast things move (measured)

| What | Measured | What it means |
|---|---|---|
| Frame rate of the reel | **~30 fps** (median 33 ms between new frames) | Standard reel rate; no slow motion |
| Shot length | **2.4 s, then 1.9 s**, then a new shot | One shot per narrated phrase or sentence |
| Where cuts land | Right after a phrase ends: 3.03 s after *"…salt sea."*, 4.95 s after *"…meets the sea,"* | Cuts follow the voice, not a music beat |
| Transition from the elephant scene to the sea | **Cross-dissolve, about 0.4–0.5 s** (both scenes visible at 0.3 s) | Soft and slow; no whip pans or flashes |
| Camera in shot 1 | Slow **pull-back, about 1.7 % zoom-out per second**, plus a drift of about **15 px/s** sideways and down | Barely noticeable: under 2 % of the frame width per second |
| Depth (parallax) in shot 1 | The sea, beach and palm move **about 2.8×** as far as the hanging clouds | At least 3 depth planes: clouds at the back, sea and beach in the middle, palm in front |
| Camera in shot 2 | Almost still: about 9 px/s vertical tilt, +0.3 % zoom per second | Some shots just breathe |
| The fireball | Arcs from top left into the sea in about **1 s** (roughly 900 px), speeding up like a falling object, with a glow trail; a soft bloom of light where it lands | The only fast motion in the clip, saved for the story beat |
| Small loops | The palm sways and the sun bobs a little on its string | Keeps a still frame alive |

Rule of thumb: **the camera is nearly still; only the story object moves fast.** Everything else drifts.

## 4. Captions

- **Typeface:** a classical serif in small capitals, cream or white (close to Cinzel or Trajan).
- **Key word in gold or teal:** *hurled*, *Ganga*, *fire*.
- **One phrase at a time,** 1–4 words: "HE HURLED IT" / "INTO THE SALT SEA." / "WHERE THE GANGA" / "MEETS THE SEA," / "THAT FIRE."
- **On screen:** 0.6–1.6 s each, swapping exactly when that phrase is spoken.
- **Fade in** over about 0.2 s; they're semi-transparent while they enter. No bounce, no pop.
- **Position** changes per shot: centre of the sky in one, lower third over the sea in another. Wherever the picture is empty.

## 5. Sound

- **Voice:** one deep, calm male narrator, close to the mic, at **about 150 words a minute**, with **0.5–0.7 s pauses** between sentences. Most likely an AI storyteller voice.
- **Music:** a faint bed, well under the voice. The track is credited to the account itself as original audio.
- **Effects:** if any, they're very quiet. The voice carries the reel.

## 6. How Sankalp would make one

1. **Story:** a katha people need on a given day, such as Somvar vrat katha, Satyanarayan katha or Ekadashi. Write it in **Hindi**, in beats of 4–8 words, each beat one picture. Aim for 60–90 s: about 25–35 beats.
2. **Character sheet first.** Draw each character once, front and side, in the jointed paper-puppet style. Use only that sheet for every shot, so the character looks the same throughout.
3. **Stills:** one 9:16 still per beat, delivered **in layers** (background, middle, foreground, hanging props) where possible.
   Style line for an image tool or designer:
   > Indian folk-art paper theatre diorama, flat painted cut-out figures with visible puppet joint pins, thick dark outlines, Pichwai and Kalamkari ornament, props hanging on strings, muted teal, ochre and cream palette, paper texture, soft warm vignette, gentle glow on light sources, 9:16
4. **Motion:** either an image-to-video tool, prompting for *"very slow camera pull-back, subtle parallax, only [the story object] moves"*, or our own code. Sankalp already renders 3D in the app, so layered stills can be given exactly the motion measured above (zoom about 1.5 %/s, foreground parallax about 3×, slow loops on props, one fast story motion per shot).
5. **Voice:** a deep, warm **Hindi** narrator at about 140–150 words a minute, with ~0.6 s between sentences. Generate one file per beat, so cuts and captions line up with the voice.
6. **Edit:** cut on the ends of phrases, cross-dissolve 0.4 s between scenes, captions in a Devanagari serif with one gold key word per phrase. Each scene 2–2.5 s, the climax shot longer.
7. **Rights:** use your own designer's or generator's images on a commercial plan, and a voice you have licensed. Nothing from the reference account.
