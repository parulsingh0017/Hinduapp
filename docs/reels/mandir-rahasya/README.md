# "मंदिर का रहस्य: सच या मान्यता?" (temple secrets) on the explain-how channel

Every episode takes one temple "mystery" that circulates on WhatsApp and gives it a verdict:
- **सच**: true.
- **आधा सच**: half true.
- **मान्यता**: a matter of faith, which we don't judge.
- **ग़लत फ़ॉरवर्ड**: a physical claim that's false. The forward was wrong, not the faith; never use it for a faith claim. Most of the genre repeats false claims ("no shadow at noon", "no bird flies over"). Those get views, then debunks in the comments. This series checks every claim first, and its angle is that **the true story is usually more amazing than the forward.**

## Why it's fun, not a lecture

- **Forward Chacha (फ़ॉरवर्ड चाचा)** is the WhatsApp uncle everyone in tier 2/3 has. He's a 50-something North Indian Hindu uncle:
  - a receding salt-and-pepper hairline, a thick moustache greying at the ends, and reading glasses low on his nose;
  - a red roli tilak with rice grains, a rudraksha mala, and a red-yellow kalava on his wrist;
  - a cream kurta-pyjama over a paunch, a red-and-white checked gamchha on his shoulder, and chappals.

  Avoid:
  - **No cap:** a rounded white cap reads as a skullcap.
  - **No green on him or his label.**
  - **No janeu or shikha:** those mark a particular caste, and Chacha should be everyone's uncle. He brings the claim in the first second ("भाइयों! आगे भेजो!"), phone held high.
  - The stamp decides his face: he gloats when it's सच and looks sheepish when it's मान्यता.
  - **The joke is on the forward, never on the faith.**
- **A countdown asks for the viewer's guess:** "सच या मान्यता? 3… 2… 1… कमेंट में अपना फ़ैसला लिखो." That gives people a reason to comment before the answer, and a reason to watch to the end.
- **The mystery meter** swings while the narrator investigates, and settles on the verdict.
- **The verdict stamp** slams down with a thud. It's the screenshot moment.
- **The twist:** after the stamp comes the true part that's more amazing than the forward. That's the line people retell.

## The shape of an episode (45–60 s)

| Time | Beat |
|---|---|
| 0–3 s | Chacha's forward: the claim, word for word as it circulates |
| 3–8 s | The narrator: where, when, who built it (one line), with the temple drawn in full |
| 8–12 s | The countdown and the meter: "सच या मान्यता?" |
| 12–40 s | The investigation: 2–3 clues, each one drawn literally |
| 40–46 s | The stamp, and Chacha's face |
| 46–55 s | The twist: the true thing that's more amazing |
| end | "अगला केस: …" and the comment question |

## Voices

- **The narrator:** Kokoro's `hm_omega` voice, the default male voice. It's deep and dramatic, like a crime-show host.
- **Chacha:** `hm_psi`, quicker (`"chacha"` in `CAST` in `scripts/social/narrate.py`). Chacha's lines are beats with `bubble` and `voice: 'chacha'`, shown in his speech bubble.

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
