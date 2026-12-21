# हनुमान जी का नाम हनुमान क्यों पड़ा?

The channel's first reel, for posting on a Tuesday (Hanuman's day). It's for parents of children aged 2–7.

```bash
npm run social:reel -- content/reels/2026-12-hanuman-naam --narrate <kokoro-multi-lang-v1_0>
```

## Voices

- **The girl's question** is a real recording.
- **The rishi** is a voice cloned from a 10-second sample with F5-Hindi (SPRINGLab, CC-BY-4.0):

  ```bash
  SOCIAL_CLONE_PYTHON=<python with f5-tts> npm run social:reel -- content/reels/2026-12-hanuman-naam --clone social-out/voices
  ```

- **The samples are kept out of git,** because they are real people's voices.
- **Credit for the voice model:** "Voice model: F5-Hindi by SPRINGLab (CC-BY-4.0)".
- **Whisper check:** every line was heard as written except "तभी", which the model drops, so the line plays as "पूरब में दिखा…".

## The story and its sources

Valmiki Ramayana:
- **Kishkindha Kanda, sarga 66:** Jambavan tells how Hanuman's jaw (हनु) was broken, and so he was named Hanuman.
- **Uttara Kanda, sargas 35–36:** Agastya tells the rest:
  - baby Hanuman takes the rising sun for a fruit and leaps for it;
  - the sun does not burn him, because he is a child;
  - he takes Airavata for a fruit too;
  - Indra's vajra strikes him;
  - Vayu stops the wind;
  - Brahma heals him, and the gods give him boons;
  - later he forgets his strength until he is reminded. That is the next reel.

Simplified for small children: Rahu is left out, and "fell" stands in for the fall onto the mountain.

## How it follows the hook rules

1. **Someone to root for:** a hungry baby who leaps for the sun, and what it could cost him.
2. **What happens next:** will he eat it? Then Indra arrives, and Hanuman thinks the elephant is a fruit too.
3. **A real detail that changes the picture:** the sun doesn't burn him; हनु means jaw.
4. **The next question:** "With all that power, how did he forget it?" That is the next reel.

## Caption

```
हनुमान जी का नाम "हनुमान" क्यों पड़ा? 🐒☀️

एक भूखा बच्चा, एक "लाल रसीला फल"… और इंद्र का वज्र।
आज मंगलवार है। रात को ये कहानी अपने बच्चे को सुनाइए।

👇 कमेंट में लिखिए: क्या आपके बच्चे को ये कहानी पता थी?

अगली कहानी: इतने शक्तिशाली हनुमान अपनी शक्ति कैसे भूल गए?
फॉलो कीजिए, ताकि कहानी छूटे नहीं।

कथा: वाल्मीकि रामायण, किष्किन्धा काण्ड 66 · उत्तर काण्ड 35–36
आवाज़ मॉडल: F5-Hindi (SPRINGLab)
#hanuman #bajrangbali #ramayan #bachonkikahani #hindustories
```

## Before posting

- [ ] Listen once in full. Tell Claude any word the voice gets wrong, so it can be respelled in `scripts/social/narrate.py`.
- [ ] Cover frame: the first second (the girl's question).
- [ ] The next reel has been promised. Make it within a week.
