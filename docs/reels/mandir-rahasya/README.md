# "मंदिर का रहस्य: सच या मान्यता?" (temple secrets) on the explain-how channel

Every episode takes one temple "mystery" that circulates on WhatsApp and gives it a verdict:
- **सच**: true.
- **आधा सच**: half true.
- **मान्यता**: a matter of faith, which we don't judge.
- **ग़लत फ़ॉरवर्ड**: a physical claim that's false. The forward was wrong, not the faith; never use it for a faith claim. Most of the genre repeats false claims ("no shadow at noon", "no bird flies over"). Those get views, then debunks in the comments. This series checks every claim first, and its angle is that **the true story is usually more amazing than the forward.**

## The hook: a bet between Chacha and Bunty

A claim with no one to argue with isn't a hook. Every case opens as a fight with stakes:

1. **Chacha bursts into the courtyard with a forward.** "बंटी! 800 साल पुराने मंदिर की ईंटें पानी में तैरती हैं!" ("Bunty! The bricks of an 800-year-old temple float in water!")
2. **Bunty, his 16-year-old nephew, doesn't look up from his phone.** "चाचा, फिर से व्हाट्सऐप यूनिवर्सिटी?" ("Chacha, WhatsApp University again?")
3. **They bet.** "शर्त लगा!" ("Bet on it!") Each names his stake: a week without forwards, or jalebis for the whole mohalla.
4. **The bet card** (orange Chacha against blue Bunty) asks the viewer: **"आप किसकी तरफ़? कमेंट करो"** ("Whose side are you on? Comment"). That's the challenge statement. People pick a side in the first 10 seconds and stay to see who wins.
5. **Bunty checks the facts on his phone** (UNESCO, papers, the science), and Chacha heckles.
6. **The stamp settles the bet**, and the loser pays up on screen.
7. **The twist:** whoever loses the bet gets the last word with the true, more amazing part. Nobody leaves the episode as only a loser.
8. **The score carries across the series** (चाचा 1 – 0 बंटी), and every episode ends on a rematch: "अगला फ़ॉरवर्ड: …" "शर्त?" "शर्त!"

**Camera:** like a TV comedy, it cuts close to whoever is talking. The faces carry the jokes, and the courtyard places them in a Hindu home: a tulsi chaura with a diya, शुभ-लाभ and swastiks on the wall, a toran over the door, a charpai.

**Bunty:** 16 years old, slim, in a mustard T-shirt, jeans and white sneakers, with a swept fringe, earbuds and a kalava on his wrist, phone always in hand. His moods are on the phone, eye-roll, smug, grumpy and wow. He's sceptical, never disrespectful to faith: he checks the claim, not the belief.

## Voices

- **Every line is spoken by a character, with no narrator.** A beat with `bubble` and `voice: 'chacha'` or `'bunty'` is shown in that character's bubble: Chacha's on the left with a saffron label, Bunty's on the right with a blue one.
- **Both voices are cloned from real recordings** with F5-Hindi (`scripts/social/narrate_clone.py`). The samples stay out of git because they're real people's voices.
  - **Chacha:** cloned from a voice note recorded on 22 Dec 2026 in which the man reads the recording script with acted moods. It's cut into samples, each with an exact transcript: `chacha.wav` (chatty), `chacha-excited.wav` and `chacha-sheepish.wav`. A proud sample was tried and dropped: at under 5 s it was too short and the clone came out as noise. Samples need to be 6–12 s. Voice rules, learned the hard way:
  - **Clone from calm, chatty samples only.** Over-acted mood samples (excited, sheepish) made every line sound dramatic; they are retired. Delivery comes from the writing, not from the sample.
  - **No "!" or "?" reach the voice.** They read as cues to perform; the cloner gets plain stops (the screen keeps the punctuation).
  - **Natural pace, no speed-up.** Short lines are cloned slower (0.75 for six words or fewer, 0.85 up to nine, 0.9 longer) and left that way; speeding them back up rushed the words.
  - **Every word must be heard.** A take with any missing word ("ना तेल ना बाती" came out "ना तिला बाती") is retried.
  - **A lead-in pause** starts every line, because the model swallows the first half-second. A line tagged `mood: 'excited'` (or `'proud'`, `'sheepish'`) is cloned from that mood's sample; a line with no mood uses `chacha.wav`. The samples are real people's voices, so they stay out of git.
  - **Pinky:** 11.5 s of the female sample, saved as `pinky.wav` with `pinky.txt`.
- **Render with:**
  ```sh
  SOCIAL_CLONE_FOR=chacha,pinky SOCIAL_CLONE_VOICES=<folder with the samples> SOCIAL_CLONE_PYTHON=<python with f5-tts> CLONE_NFE=16 CLONE_TRIES=2 CLONE_GOOD=0.8 SOCIAL_TTS_PYTHON=python3 npm run social:reel -- content/reels/mandir-01-ramappa --narrate <kokoro dir>
  ```
- **Every cloned line needs at least 3–4 words.** The cloner garbles one- and two-word lines: "शर्त!" came out as "झाल". Write "हाँ हाँ, पक्की शर्त!" instead.
- **On a CPU, each cloned line takes minutes.**
  - `CLONE_NFE=16` (half the default steps) and `CLONE_TRIES=2` keep it bearable.
  - Takes are cached by text and sample, so re-renders reuse them.

## Chacha's look

Chacha is drawn after a real man, from photos the user shared and agreed to have used: a round, warm face with medium brown skin, a bald crown with short grey-black hair at the sides, thin rectangular glasses, a thick black moustache and a wide smile. He wears a white band-collar kurta, a red-and-white checked gamchha, a rudraksha mala, a red roli tilak with rice grains and a red-yellow kalava. No cap and no green, which read as non-Hindu on the first design. No janeu or shikha either, so he stays every family's uncle rather than one caste's. A red festive safa (`pose(t, { safa: 1 })`) goes on whenever he wins a bet. `chacha(parent, x, y, sc, outfit)` takes `'sadri'` (cream knee-length kurta, charcoal checked Nehru jacket with a pen in the pocket, white pyjama: his everyday look), `'kurta'` (white kurta and red checked gamchha) or `'dhoti'` (cream kurta, brown Nehru jacket, white dhoti and angocha), drawn from the user's reference photos of how uncles in the target towns dress. The photos are a drawing reference only and never appear in a video.

## Respect rules

- **A living place of worship is never called "झूठ" (a lie).** When a claim is about faith rather than a physical fact, the stamp says **मान्यता** and the narrator says "यह आस्था का विषय है" ("this is a matter of faith").
- **No mocking of rituals, deities or devotees.** Chacha is laughed at for forwarding without checking, not for believing.
- **Every number needs a source** (ASI, UNESCO, a government site, a peer-reviewed paper or a major newspaper), and the source goes on the end card. If we can't verify it, it doesn't go in.
- **Start with architecture and engineering marvels** (stone, water, light, sound), where the facts are physical and checkable. Be slow and careful with shrines where the "mystery" is a miracle claim.

## Building

The pieces every episode shares are in `content/reels/mandir-kit/`. `kit.js` has the night sky, both temple styles (Nagara and Dravida), the mystery meter, the countdown, the stamp, a row of diyas and Forward Chacha; `kit.css` has the styles. Each episode is `content/reels/mandir-NN-name/reel.html`, with two hooks (`#b`).

```sh
SOCIAL_TTS_PYTHON=python3 npm run social:reel -- content/reels/mandir-01-ramappa --narrate <kokoro dir> [--variant b]
```
