# The Instagram page

## Name (recommended first)

| Name | Handle to try | Why |
|---|---|---|
| **माँ, सुनो ना** (Maa, Suno Na) | @maa.suno.na · @maasunona | Every reel is the baby talking to mummy ("मम्मी, …"). Warm, easy to say, and works for mothers and for everyone who was once a baby. An earlier pregnancy series already used this name. |
| पेट की बातें (Pet Ki Baatein) | @petkibaatein | Playful, says "inside-the-tummy stories" in three words. |
| मम्मी, मैं यहाँ हूँ (Mummy, Main Yahan Hoon) | @mummymainyahanhoon | The baby's line from reel 23; emotional, but long for a handle. |
| माँ के अंदर (Maa Ke Andar) | @maakeandar | Same as the first post's hook; intriguing, but reads oddly as a page name. |

Avoid "गर्भ संस्कार"-style names: they signal ritual and pseudo-science advice, the opposite of a fact-checked page.

## Display picture
`dp-1-baby.jpg`: the baby who narrates every reel. The same face in the DP and the videos is what makes a page recognisable.

## Bio (fits Instagram's 150 characters)
```
मम्मी के पेट से, सीधे आपके फ़ोन तक 👶💌
प्रेगनेंसी और बच्चों की हैरान करने वाली बातें, आसान हिंदी में
हर बात रिसर्च से चेक ✔️ | जानकारी है, इलाज नहीं
```

## Settings
- **Account:** Creator, category **Education**. Not "Medical & health": we explain, we don't advise.
- **Every reel:** turn on Instagram's **AI label** ("Add AI info"). The images and the voices are AI-made; unlabelled realistic AI content gets reach cut or removed.
- **Highlights:** पहले 3 महीने · माँ का शरीर · डॉक्टर कब? · आप भी ऐसे बने
- **Pinned:** the first three reels.

## Posting order
Each reel's last line teases the next one, so this order keeps every promise:

**25 → 28 → 26 → 27 → 29 → 30**, then **21 → 22 → 23 → 24**.

(25 ends "जन्म के वक़्त, आपकी हड्डियाँ…" → 28; 28 → 26 heartbeat; 26 → 27 mother's body; 27 → 29 mum's face; 29 → 30 no tears.)
One a day, same time (7–9 pm IST is when mothers in tier 2–3 towns are on their phones after dinner).

## What the page talks about (and doesn't)
- **Yes:** what happens inside the womb and why; the mother's body; newborn surprises; safe, sourced "when to see a doctor" lines.
- **Every reel speaks to two people at once:** the mother ("मम्मी") and the viewer who was once that baby ("आप भी ऐसे ही बने थे"). That second audience is why a pregnancy page can grow beyond pregnant women.
- **No:** diet plans, medicines, gender prediction, garbh-sanskar claims, fear ("ये मत करो वरना…"). Anything advisory waits for a named OB-GYN reviewer.

## Before going public
- A written OK (WhatsApp is fine) from the woman whose voice is cloned, and from the child's parent: "मेरी आवाज़ AI से बनाई गई रील्स में इस्तेमाल हो सकती है।"
- The reels show "नौ महीने" in the corner and on the end card. If the page is called something else, re-render them with the new name (about 4 minutes per reel; the voices are cached).

## A/B tests (shared protocol: docs/reels/TESTING.md on branch claude/lucid-ptolemy-d4y34x)
Post A and B as Instagram Trial Reels about 30 minutes apart, 7–9 pm IST. Log at 24 h and 72 h: reach, plays,
skip rate, average watch time, sends, saves, comments, follows. Call a winner only if each version reached 500+
accounts, the primary metric is at least 30% better, and sends per reach is not worse. Add the row to that branch's
docs/reels/experiments.csv so every channel's results add up.

| Pair | Variable | A | B | Primary metric | Result |
|---|---|---|---|---|---|
| 25b | Hook: claim vs question | "आपकी माँ का एक हिस्सा… आज भी आपके अंदर है!" | "क्या आपकी माँ का एक हिस्सा… आज भी आपके अंदर है?" | Skip rate (first 3 s) | — |
