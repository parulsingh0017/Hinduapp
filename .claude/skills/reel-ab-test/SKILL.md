---
name: reel-ab-test
description: The standing A/B test for every reel or Short made in this repo (फ़ॉरवर्ड चाचा temple series, माँ सुनो ना pregnancy series, बरगद बैठक story channel, app reels). Use whenever you script, render, or prepare a reel for posting, when the user shares a reel's numbers, or asks how to make reels go viral. Every reel ships as two versions differing in exactly one variable from the shared backlog, and the result is logged in docs/reels/experiments.csv.
---

# Two versions of every reel

The playbook is [`docs/reels/TESTING.md`](../../../docs/reels/TESTING.md). Read it before scripting. In short:

1. **Before scripting, pick the variable.**
   - Open `docs/reels/experiments.csv` and the backlog in TESTING.md §3.
   - Choose the highest-ranked variable your series hasn't yet tested twice.
   - Write the hypothesis in one line.
2. **Build both versions from one source.**
   - Use the renderer's `--variant` (`#b` in `reel.html`) so that only that variable differs.
   - Don't change anything else between A and B: not the voice takes, the timing or the music.
3. **Bake in the defaults.** Every rule in TESTING.md §4, "What we know", applies to both versions.
4. **Hand over a posting sheet for both versions:**
   - the two files;
   - the cover frame for each;
   - the caption and the pinned comment;
   - how to post: both as Instagram Trial Reels about 30 minutes apart, 7–9 PM IST, winner shared to the grid after 72 hours.
5. **Add a row to `experiments.csv`** with the call set to `pending`.
6. **When the user sends numbers,** fill in the row and make the call with the rules in TESTING.md §2:
   - each version needs at least 500 reach;
   - the primary metric must differ by at least 30%;
   - sends per reach must not get worse.

   A result becomes a rule in §4 only after its second win.
7. **Say what was learned in one line,** and which variable the next reel will test.

Never test two variables in one pair. Never call a winner from fewer than 500 reach per version.
