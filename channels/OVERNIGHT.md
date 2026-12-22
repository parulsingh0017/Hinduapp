# Overnight run: 21 to 22 December 2026

20 reels, 10 per channel, in 9:16, voiced in the founder's cloned voice, each checked by Whisper and frame by frame.
The review page shows each one with its video, caption, sources and blockers. The MP4s are in each `episodes/*/out/` (not in git).

| # | नौ महीने | पाँच और पचास |
|---|---|---|
| 1 | उँगलियाँ तराशी जाती हैं | ChatGPT असल में क्या करता है |
| 2 | पहली धड़कन | AI ने पढ़ना कैसे सीखा |
| 3 | दिमाग़ काग़ज़ की तरह मुड़ता है (folic acid) | आवाज़ की नकल (code word) |
| 4 | प्रेग्नेंसी होती कैसे है | फ़ोटो में कुत्ता कैसे पहचानता है |
| 5 | बच्चा पेट में क्या पीता है | AI तस्वीर कैसे बनाता है |
| 6 | आवाज़ कब से सुनता है | क्या AI सच में सोचता है |
| 7 | सपने, and the same-day rule for reduced movements | हिंदी महँगी क्यों |
| 8 | हिचकी | क्या AI नौकरी ले लेगा (IMF, ILO) |
| 9 | आँखें कब खुलती हैं | शतरंज (AlphaZero) |
| 10 | पहली लात (and the slowing-down myth) | AI को इतनी बिजली क्यों (IEA) |

## What blocks posting

1. **A gynaecologist must review every pregnancy script.** Until `reviewed_by` is filled in, the end card says DRAFT. Episodes 7 and 10 carry real safety advice (reduced movements), so review those first.
2. **The founder's yes or no on AI episode 3.** Its last two beats say the narration is their cloned voice. If the answer is no, delete those two beats in `script.json` and re-run `tools/queue.sh`.
3. **Disclose the voice.** Chatterbox watermarks every file as AI-made. Instagram and YouTube both ask creators to label realistic synthetic voices, so tick "AI-generated" on upload.

## Suggested posting order

- **पाँच और पचास:** 3 (code word) → 1 → 8 (jobs) → 7 (Hindi) → the rest.
  - Episode 3 is the one people forward to their parents.
  - Episodes 7 and 8 are the most India-specific.
- **नौ महीने:** 4 (how pregnancy starts, the most searched) → 3 (folic acid, for people planning) → 1 → 2, then in week order.

## What the night taught us

- **Narration is about 70% of the render time.**
  - On this 4-core CPU, one beat takes 1–3 minutes to voice, while drawing and rendering an episode takes about 4.
  - On a GPU, voicing 10 episodes would take about an hour instead of a night.
- **Words the clone breaks:**
  - "लगभग", which became "लबबग": write "क़रीब";
  - long spoken numbers such as "पंद्रह लाख करोड़": show them on screen and say something simple;
  - one- or two-word beats, which make the model babble.

  "ChatGPT" and "AI" need a `say` respelling ("चैट जी पी टी", "ए आई"). This list is also in both `PROMPT.md` files.
- **Use the Whisper score as a filter, not a verdict.** Scores below 0.85 were often only Whisper writing digits ("170", "IMF"). The real failures were dropped first words and garbled numbers. Listen to any flagged beat before re-rendering it.
- **The reference voice is a chant.** It was separated from the Vakratunda recording with Demucs. A plain 20-second spoken clip saved as `channels/voice/ref_founder.wav` would make every episode sound more like conversation; re-run `queue.sh` after adding it, and the cached takes are reused only where nothing changed.

## Next episodes (teased by episode 10's end card)

- **नौ महीने 11:** साँस लेने की प्रैक्टिस (breathing movements with fluid, not air).
- **पाँच और पचास 11:** AI से बना फ़र्ज़ी वीडियो कैसे पहचानें (practical deepfake checks).
