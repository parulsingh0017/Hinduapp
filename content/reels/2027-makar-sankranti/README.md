# गंगा धरती पर कैसे आईं? (Makar Sankranti 2027)

The first reel for the story channel (working name **फिर क्या हुआ?**). It's for parents of children
aged 2–7: they can show it on their phone, or watch it once and tell the story at bedtime.

```bash
npm run social:reel -- content/reels/2027-makar-sankranti                      # music only
npm run social:reel -- content/reels/2027-makar-sankranti --voice narration.m4a # with your voice
SOCIAL_TTS_PYTHON=<python with sherpa-onnx 1.13> npm run social:reel -- content/reels/2027-makar-sankranti --narrate <kokoro-multi-lang-v1_0>
```

`--narrate` has Kokoro (Apache-2.0, so commercial use is fine) speak each line in a male Hindi
voice (hm_omega), and retimes the reel to the speech. Setup is in `scripts/social/narrate.py`. It
pronounces Hindi through eSpeak rules, so listen for wrong stress or schwa (for example in
संक्रांति, बच्चों, भगीरथ) before posting. A human narrator is still better.

Output: `social-out/reels/2027-makar-sankranti/`, containing the MP4 and `voiceover.md` (each line with its timecode).

## What is true, and where it comes from

- **The story:** Bhagiratha's tapasya, Shiva catching the Ganga in his matted hair, and the Ganga
  following his chariot to the sea are told in Valmiki Ramayana, Bala Kanda (sargas 38–44,
  Vishvamitra telling it to Rama). Check the sarga numbers against one edition before you cite them more precisely.
- **The festival link:** the Gangasagar fair on Makar Sankranti is a festival tradition, not part
  of Valmiki's text. The narration says "today that place is called Gangasagar, and every Makar
  Sankranti a big fair is held there", which is accurate.
- **The date:** Friday 15 January 2027. The Sun enters Makara at 9:00 PM IST on the 14th, after
  sunset, so the festival is observed the next day (Drik Panchang agrees). The app's calendar still
  says the 14th, which is a known engine bug.
- **No deity is drawn.** A rishi tells the story. Bhagiratha is a human king, the Ganga is a river
  of light, and Shiva is suggested by a peak under a crescent moon.
- **All visuals and music are original** (drawn and synthesised in code). The fonts are Tiro
  Devanagari Hindi and Mukta, both under the SIL Open Font License.

## Caption

```
गंगा धरती पर कैसे आईं? 🌊

मकर संक्रांति (शुक्रवार, 15 जनवरी) से पहले, आज रात अपने बच्चे को ये कहानी सुनाइए —
राजा भगीरथ की तपस्या, गंगा का धरती पर आना, और गंगासागर का मेला। 1 मिनट में।

बच्चे से पूछिए: "तुम्हारा भगीरथ प्रयास क्या होगा?" — जवाब कमेंट में लिखिए 👇

कहानी: वाल्मीकि रामायण, बालकाण्ड। गंगासागर का मेला मकर संक्रांति की परंपरा है।

#makarsankranti #bachonkikahani #ramayan #gangasagar #phirkyahua
```

## Before posting

- [ ] Watch it once with the sound on and once with it off.
- [ ] Listen to the narrated version in full. If a word is mispronounced, respell it in `reel.html` (the caption shows the same text) or record a human voice with `--voice`.
- [ ] Post between 6 and 14 January. Instagram has no reliable best hour; evenings, when parents put children to bed, suit this story.
- [ ] Cover frame: the rishi with the title (the first second).
