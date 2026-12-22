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
- **Chacha's voice:** the cloned Rishi voice once the man's sample is recorded (`SOCIAL_CLONE_FOR=chacha`, see `scripts/social/narrate.py`). Until then, Kokoro `hm_psi` stands in.
- **Bunty's voice:** Kokoro `hm_omega`, raised 3 semitones and quick.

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
