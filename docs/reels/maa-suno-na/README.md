# "माँ, सुनो ना…": a pregnancy series narrated by the baby

**Now posting on the explain-how channel**, with Garbh Sanskar stories in the same series. There are two formats: the explainer (`EPISODES.md`) and the comic, ghar-ka-kalesh version (`MASTI.md`). Episode 7 exists in both, as a head-to-head test.

A new channel, separate from the rishi-and-children story channel. An unborn baby talks to its mother each week: what it's doing in there, how food reaches it, why it kicks, what it hears. The scripts are in Hindi for tier 2/3 audiences, and every episode is fully animated.

The ten scripts are in `EPISODES.md`. They use the same `BEATS` format as the story reels (`content/reels/*/reel.html` on branch `claude/admiring-clarke-8mijsq`), so each one can go straight into a `reel.html`.

## The experiment

- **10 episodes × 2 hooks (A and B) = 20 Shorts.** The two versions of an episode differ only in the first 3 seconds; everything after the hook is identical.
- **Equal paid reach:** ₹300–500 per video on Meta, all to the same audience: Hindi, women 20–35, the same tier 2/3 states. Post the same videos organically on YouTube Shorts.
- **Winner** = shares per 1,000 views; hold rate breaks ties. Count real questions in the comments separately.

## The baby

- **Never a boy or a girl.** The baby's sex is never shown, said or hinted. That's the law (PCPNDT), and every mother watching should see her own baby in it.
- **The look:** a big round head, closed eyes until week 28 (episode 7), open from then on, as the eyes open around weeks 26–28, peach skin with a soft glow, tiny curled fingers. No hair bows, no pink or blue.
- **The character:** cheeky and loving. It teases a little ("ताकि बड़े होकर मैं करेले पर नखरे न करूँ!", "so I don't fuss about bitter gourd when I'm older!") and always ends tender.
- **It calls the mother "माँ" and "तुम"**, and the father "पापा" and "आप".

### Hindi grammar that doesn't give the baby a sex

In Hindi, "मैं" ("I") with most verbs shows whether the speaker is a boy or a girl ("मैं सुनता हूँ" or "मैं सुनती हूँ"). Every line in `EPISODES.md` avoids this. Use the same patterns when you change a line:

| Avoid (shows boy or girl) | Use (works for either) |
|---|---|
| मैं 20 हफ़्ते का हूँ | आज मुझे 20 हफ़्ते हो गए |
| मैं सुन रहा हूँ | मुझे सुनाई दे रहा है |
| मैं तैरता हूँ | गर्भजल में मेरी डुबकियाँ चलती हैं |
| मैं केले जितना हूँ | मेरा साइज़: केले जितना |
| मैं पहचान लूँगा | मुझे पहचान में आ जाएगी |
| मैं थक गया | — (don't say it) |

Lines that are fine as they are:
- **"मैंने" + a past-tense verb that takes an object:** "मैंने अंगड़ाई ली", "मैंने घूँट लिए". Here the verb matches the object, not the baby.
- **"मैं … हूँ" with a place:** "मैं यहाँ हूँ".
- **"मैं" with a wish or a "so that":** "करूँ", "पाऊँ".

**Check every new line for this before recording.**

## The look

Built on the paper-theatre language of the story channel (`content/reels/STYLE.md`), but brighter and warmer. This is the first test of a brighter style for tier 2/3.

- **Inside the womb, everything is colour:** a rounded room in rose, peach and warm saffron, with dot-work on the curved walls and light glowing through them like a lamp behind a curtain.
- **Outside, the mother's world is a shadow play** projected on the womb wall: her kitchen, her chai, papa leaning in to talk, the ASHA worker with the tablets.
  - The baby can't see out, so the outside appears as shadows.
  - Every episode uses it, and it's the series' signature.
- **The cord is a golden string** from the baby to the placenta. The placenta is drawn as a glowing round disc on the upper wall, with red roots spreading into it. The cord swings like a puppet string.
- **A size badge** sits top-left (below the 240 px safe line) every episode: "हफ़्ता 20 · मेरा साइज़: केले जितना". It uses Indian food:

| Week | Size badge |
|---|---|
| 8 | राजमा का दाना (a kidney bean) |
| 12 | नींबू (a lime) |
| 16 | अमरूद (a guava) |
| 20 | केला (a banana) |
| 22 | शकरकंद (a sweet potato) |
| 24 | भुट्टा (an ear of corn) |
| 26 | लौकी, छोटी (a small bottle gourd) |
| 28 | बैंगन, बड़ा (a large brinjal) |
| 30 | पत्तागोभी (a cabbage) |
| 32 | नारियल, बड़ा (a large coconut) |
| 34 | खरबूजा (a musk melon) |

The sizes are rough, as every week-by-week chart's are; the badge is for fun, not measurement.

- **Palette:** the story palette (`#EFE3C4` cream, `#D9772B` saffron, `#A3362B` kumkum) plus womb rose `#E8A39B`, peach `#F6C9A8`, and a warm inner glow `#FFE2C2`. Shadow-play figures are `#2E2218` at 70 % opacity.

## Voice

- **One small child's voice**, warm and a little breathy. Pitch it like a 3-year-old, not a newborn, so it's clear. A toddler's voice should sound neither boy nor girl. Test it with five people before posting: if most of them hear a boy or a girl, change the voice.
- **About 120 words a minute.** Pause 0.5 s after each full stop, and 0.4 s before each episode's payoff line.
- **Under the voice:** a soft heartbeat (the mother's, about 75 bpm) through the whole episode, plus a warm pad 14 dB down. The heartbeat drops out for the payoff line, so there's silence for one line.
- **Pronunciation:** check आँवल, एम्नियोटिक, गर्भजल, फेफड़े, गर्भाशय and चक्रव्यूह with `espeak-ng -v hi --ipa`, and add respellings to `scripts/social/narrate.py`.

## Every episode follows this shape

1. **0–3 s, the hook:** the baby says something a mother didn't know was happening inside her.
2. **The inside story:** 2–3 facts, each one shown literally.
3. **One thing for the mother:** a single small action, said kindly. Never a scolding, never fear.
4. **The payoff line:** tender, and usually funny or surprising. Silence under it.
5. **The question in the comments:** something every mother can answer from her own pregnancy.

The end card is 2 s and not spoken:
```
माँ, सुनो ना… हर हफ़्ते, बच्चे की ज़ुबानी
[the comment question]
जानकारी: [the source] · डॉक्टर से जाँची गई
```

## Never

- The baby's sex, a guess at it, or any "boy or girl" myth, even to bust it.
- Medicine doses. Say "डॉक्टर या आशा दीदी से पूछना" ("ask your doctor or ASHA didi").
- Fear: no blood, no hospital emergencies on screen, no "otherwise your baby will…".
- Promises: nothing makes a baby smarter, fairer or "healthier for sure".
- A real ultrasound image or a photorealistic fetus. The baby is always the drawn character.

## Before any episode goes out

A gynaecologist reads the script and signs it off by name; the end card says "डॉक्टर से जाँची गई" only after that. Each episode's facts and the source to check them against are listed at the end of its script.

## Caption template

```
[the hook line] 🤰
[one line that opens the question: what happens next]

👇 कमेंट में बताइए: [the comment question]
📤 हर होने वाली मम्मी को भेजिए

हफ़्ता [N] · माँ, सुनो ना…

pregnancy tips in Hindi | garbh me baccha | pregnancy week by week Hindi | garbh sanskar

#pregnancy #pregnancyinhindi #garbhsanskar #pregnancytips #babygrowth #होनेवालीमाँ
```

## Building the reels

Each episode is drawn in code and rendered to a 1080×1920 MP4 with the baby's voice, like the story channel's reels.

| Folder | What's in it |
|---|---|
| `content/reels/maa-suno-na-kit/` | What every episode shares: `kit.js` (the womb, the baby, the cord and placenta, the shadow-play figures, the camera, light, captions and timeline), `kit.css`, and `music.py` (the soundtrack) |
| `content/reels/maa-suno-na-NN-name/` | One episode: `reel.html` (its lines, hooks A and B, and its own scenes) and a `music.py` that uses the kit's |

**Built so far:** all ten episodes, each with both hooks: the full 20-video test.

**Render one** (needs ffmpeg, Playwright's Chromium, `pip install "sherpa-onnx==1.13.8" numpy`, and the Kokoro model `kokoro-multi-lang-v1_0` from the sherpa-onnx "tts-models" GitHub release):

```sh
SOCIAL_NARRATOR=baby SOCIAL_TTS_PYTHON=python3 npm run social:reel -- content/reels/maa-suno-na-01-khana --narrate <kokoro dir>
SOCIAL_NARRATOR=baby SOCIAL_TTS_PYTHON=python3 npm run social:reel -- content/reels/maa-suno-na-01-khana --narrate <kokoro dir> --variant b
```

- **Output** goes to `social-out/reels/<episode>[-b]/`: the MP4, plus `voiceover.md`, the lines with timecodes for recording a real voice.
- **`--reuse-narration`** re-renders the pictures without regenerating the voice.
- **`--voice <file>`** swaps in a recorded voice.

**The voice:** `SOCIAL_NARRATOR=baby` makes `scripts/social/narrate.py` speak every line as a small child: Kokoro's `hf_alpha` voice raised 4 semitones, at a median pitch of about 275 Hz. That's a stand-in until a real voice is recorded; get five people to say whether it sounds like a boy or a girl before posting.

**Changes from the scripts in `EPISODES.md`, made while building:**
- **Episode 1:** the smoke line plays over the close-up of the thin wall (the grey wisps pass through it with the food), not over the shadow play. Papa's beat is unchanged.
- **Episode 4:** "करवट बदली — धप!" is in the shadow play (the belly bumps and her hand flies to it), not in the womb.
- **Episode 7:** the lying-down shadows are drawn so the two poses read at a glance. On her back, the belly is a dome on top. On her side, the shoulder and hip are high and the knees are bent.

**Not done yet:**
- **No doctor has reviewed the scripts.** The end cards say where the facts come from but don't claim "डॉक्टर से जाँची गई" ("checked by a doctor"); add that line only once one has.
- **The voice is synthetic.**
- **Episode 9 shows Kanha as his peacock feather and flute in a blue light, not a drawn face:** code-drawn art could make a deity look careless, and STYLE.md says deities are never comic.

## The comic (masti) format

Explainers lose tier 2/3 viewers, so there's a second format, set out in full in `MASTI.md`. The baby is a cheeky commentator on the family's drama:
- **The cast:** Maa, Papa (paunch, snoring, phone), Dadi (old beliefs; corrected, never mocked), Bua, and ASHA didi (the hero).
- **How an episode works:** it opens on a fight, not a fact; there's a gag every 8–10 seconds; the fact is the punchline that settles the argument.
- **The comment prompt** asks viewers to tag someone.
- **The facts** are exactly as accurate as in the explainers.

**Built:**
- `maa-suno-na-07-karvat-masti` (episode 7);
- `maa-suno-na-garbh-prahlad` (the first Garbh Sanskar story).

**What the kit adds for this format:**
- `papaLying`, `dadiStanding`, `samosa`, `trafficLight` and `popText` in `kit.js`;
- snore, horn and boing sounds in `music.py`.

Render the comic episodes with `SOCIAL_BABY_SPEED=1.02`, for a quicker, cheekier voice.
