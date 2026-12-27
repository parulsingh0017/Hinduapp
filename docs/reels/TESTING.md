# Two versions of every reel: the standing test

Every channel built in this repo makes reels on the same pipeline:
- the temple series, फ़ॉरवर्ड चाचा;
- the pregnancy series, माँ सुनो ना;
- the story channel, बरगद बैठक;
- the app's reels.

From now on **every reel we post goes out as two versions that differ in exactly one thing**, and the result is written down in [`experiments.csv`](experiments.csv). One reel teaches us little. Fifty paired reels, logged the same way, give us rules we can trust.

This file is the playbook. The project skill [`.claude/skills/reel-ab-test`](../../.claude/skills/reel-ab-test/SKILL.md) makes every agent follow it.

## 1. What makes a reel spread

| Signal | Why it matters | What moves it |
|---|---|---|
| **Holding the first 3 seconds** (Instagram "skip rate", YouTube "viewed vs. swiped away") | A reel that loses people in 3 seconds is never shown widely | A claim or conflict in the first frame, a face, big readable text, no logo or slow intro |
| **Watch time and completion** (average watch time ÷ length) | Shorter reels finish more often; a reel that's rewatched counts for more | Every 5–8 s a new beat (a twist, a gag, a reveal); cut anything that only explains; an ending that loops back to the opening |
| **Sends per reach** (shares in DMs and to WhatsApp) | Instagram's head has said sends are the strongest signal for reaching people who don't follow you | Content people send *to someone*: "उस चाचा को भेजो जो…" ("send it to the chacha who…"); a fact that settles a family argument |
| **Saves per reach** | Saves say "worth keeping" | Something useful: a date, a list, a "how to" |
| **Comments** | A comment is a strong signal, especially early | Ask for a side, not an opinion: "चाचा या पिंकी?" ("Chacha or Pinky?"); a guess before the answer (the countdown); something slightly wrong to correct |
| **Follows per reach** | Tells you the *channel* works, not just the reel | A recurring character, a running score, "अगला केस…" ("next case…") |

These signals and their names change. Re-check them against each platform's own guidance before relying on any one of them.

## 2. The protocol

1. **Pick one variable** from the backlog below: the highest one not yet tested twice for your series. Write the hypothesis down first: "A loop ending raises completion by 20%."
2. **Make two versions** with the renderer's `--variant`, so that everything except that variable is identical.
3. **Post both the same way.**
   - **Instagram:** post both as **Trial Reels**, which are shown only to non-followers. Post them on the same day, about 30 minutes apart, in the 7–9 PM IST window. After 72 hours, share the winner to the grid.
   - **If you can't use Trial Reels:** post A on day 1 and B on day 3, at the same time, and note that the comparison is weaker.
   - **YouTube Shorts:** post only the winner, or run its own pair the same way.
4. **Read the numbers at 24 and 72 hours** and log them in `experiments.csv`:
   - accounts reached and plays;
   - average watch time and length;
   - skip rate (3-second hold);
   - sends, saves, comments, likes, follows.
5. **Call it with these rules:**
   - **Not enough reach:** if either version reached fewer than 500 accounts, log it but don't call it.
   - **The primary metric** is the one the hypothesis names. The other version must be at least **30% better** on it, and must not be worse on sends per reach. Otherwise the result is "no difference", and you keep the cheaper or simpler version.
   - **A rule needs two wins.** A result becomes a rule only after it wins **twice** (two reels, or two series). Then add it to "What we know" below, and from then on every reel uses it by default.
6. **Next reel, next variable.** Don't test two things at once, and don't re-test a settled rule unless the numbers drift.

## The first 3 seconds (a standing rule)

About a third of viewers leave in the first 3 seconds (the skip rate), and roughly another third by 10 seconds. So the first 3 seconds must:
1. **Show a face doing something**, not a title card (Orchha's title-card opening had the worst skip rate, 43%).
2. **Say the whole claim in under 2.5 seconds.** No "पिंकी, सुनो…" warm-up.
3. **Raise a visual question** the viewer wants answered (why is the stone on fire? what are three blue ticks?).
4. **Bright and loud.** The WhatsApp cold open (a dark frame, a whispered line) lost nearly everyone at 3 s: on a bright feed a dark frame reads as nothing, and many people scroll with low volume. Open on the question itself, said at full voice, in daylight.

And by 10 seconds the story must be moving: one dare, one bet, the card, no repeated lines.

## Measuring how lively a voice is (learned 27 Dec)

- **Measure the bare voice, never the soundtrack.** Fire, bowls and chimes have pitches of their own: the same
  Jagannath voice measured 12.7 semitones bare and 28.6 in its finished soundtrack. Nachiketa's '16.2' was its soundtrack.
- **Like for like, the pipeline is the same.** Nachiketa's own voice code on its own lines: 14.2 (bare). Jagannath
  through narrate_clone.py with CLONE_FAITHFUL=1: 12.7. The gap is the writing.
- **The liveliest lines are someone's words, a cry, or a question** (Nachiketa: "मौत घर पर ही नहीं है!" 15.2,
  "क्यों झुकी?" 15.2). The flattest are descriptions ("…की आवाज़ आती रही" 7.4). Write sounds and speech as the
  line itself ("ठक! ठक! ठक!"), not a report of them.

## A reel the user rejected before posting (Ratna Bhandar, 26 Dec), and why

- **No story, only facts.** "Last counted in 1978… the key went missing in 2018… an inquiry…" is a news report. A reel needs someone who wants something, a condition, a promise broken, a reveal, and an open question.
- **The subject was missing.** A Puri episode with no Jagannath, Balabhadra and Subhadra on screen. Put the thing the audience loves at the centre.
- **Black cut-outs on orange read as bland.** Use painted, coloured puppets on a cloth whose colour follows the mood.
- **Frame the figures large.** Figures standing small at the bottom with empty wall above look empty on a phone. Characters' heads should sit in the upper half of the picture.

## What the best reel so far did (Nachiketa, 26 Dec: 1,439 views, 34 likes, 12 profile visits)

Built in the story session (content/stories/nachiketa on claude/determined-bohr-xac9tq). About 7× the reach of any Forward Chacha episode, with a *worse* skip rate (40.1%): it won after the first 3 seconds, so Instagram kept pushing it for 9 hours.
1. **A shock line someone really said, in big type on the first frame:** "एक पिता ने बेटे से कहा: / जा! मैंने तुझे मौत को दिया!" Conflict, not a question; readable with the sound off.
2. **Big captions in a bottom panel** all the way through, the picture in the top two-thirds.
3. **One storyteller voice**, cloned from a calm storytelling sample, the excited sample only for the shout. Two cloned characters bantering is what read as "generated".
4. **Every beat answers a question and opens a bigger one**, ending on an open one ("…तो इस बच्चे के आगे क्यों झुकी?") that sets up Part 2.
5. **Real recorded sounds only on events** (fire, a singing bowl, wind), no drone, no echo, no time-stretch.
6. **85% of viewers were 18–34.** Scripture stories told as drama reach the young, not just the devout.

The कथा के कड़वे सच series (content/reels/katha-*) is built on these.

## 3. The backlog (top = test first)

| # | Variable | A | B | Primary metric |
|---|---|---|---|---|
| 0 | **The first 3 seconds** | Cold open (a dark scene, the claim whispered, the lights snap on) | Straight open (the claim said to Pinky in daylight) | Skip rate |
| 1 | **Hook line** | A claim ("…ईंटें पानी में तैरती हैं!", "…the bricks float in water!") | A question ("…तैरेगी या डूबेगी?", "…will it float or sink?") | Skip rate |
| 2 | **First frame** | The claim in big type over the subject | A character's face, close-up | Skip rate |
| 3 | **Length** | About 60 s (full story) | About 30 s (hook, bet, test, verdict, teaser) | Completion, then sends |
| 4 | **The comment ask** | "आप किसकी तरफ़: चाचा या पिंकी?" ("Whose side: Chacha or Pinky?") | "उस चाचा को भेजो जो हर फ़ॉरवर्ड आगे भेजते हैं" ("Send it to the chacha who forwards everything") | Sends per reach |
| 5 | **Ending** | A rematch teaser | A loop: the last line leads straight back into the first frame | Completion and replays |
| 6 | **The bet card** | At about 8 s | Within 3 s (the stakes come first) | Skip rate and comments |
| 7 | **Voice energy** | Calm clone | Mood-matched clone (excited, proud, sheepish samples) | Watch time |
| 8 | **Captions** | Speech bubbles only | Bubbles plus a big key word on screen | Skip rate on muted viewing |
| 9 | **Verdict type** | सच (the forward was right) | ग़लत फ़ॉरवर्ड (the forward was wrong) | Comments and sends |
| 10 | **Cover** | The bet card | The claim frame | Profile-visit plays |
| 11 | **Posting time** | 7–9 PM IST | 12–2 PM IST | Reach in the first 24 hours |

**Series-specific tests:**
- **Pregnancy series:** educational against comic (family comedy), synthetic baby voice against a real child's voice.
- **Story channel:** the rishi's story against the same story told by the children.

Add new ideas at the bottom, with the reel that suggested them.

## 4. What we know

*Nothing yet. A rule goes here only after it has won twice.*

**Early signals** (one reel each, not rules yet):
- **Ramappa (22 Dec, 122 viewers):** half of viewers left in the first 8 s and another third by 17 s, during the setup (eye-roll, two spoken stakes, the bet card). Of those who reached the story at 17 s, nearly all stayed to the end. So the story holds people; the setup loses them. Orchha was posted before this was read, so it still has them; from Jwala Ji on the spoken stakes go (the card shows them) to reach the story faster. Also: the first frame was an empty courtyard, and the cover on the grid looked empty.
- **Orchha (23 Dec, 102 viewers):** worse on every number: skip rate 43.1% (vs 33.9%), average watch 9 s (vs 18 s), 0 follows. It opened on a title card (the claim in big text over the temple), not a face, and it read as generated: lines voiced one by one, written rather than spoken Hindi, mouths that didn't move. Jwala Ji answers all three: it opens on Chacha's face mid-shout, the script is written as talk, and mouths move while characters speak.
- **Jwala Ji (24 Dec, ~180–207 views per version at 15 h):** the best so far. Skip rate back to ~34%, views still rising after the first few hours (the first two stalled at ~2 h), and the channel's first share, save and comment. Retention still drops to about a third by ~10 s: the setup before the temple is still the leak. The comment countdown at ~35 s reaches too few people to work; it needs to come in the first 10 s.

## 5. Running list of what's been tested

See [`experiments.csv`](experiments.csv). One row per pair: date, series, reel, variable, what A and B were, hypothesis, the 24-hour and 72-hour numbers, the call, and notes.
