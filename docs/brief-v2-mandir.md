# Sankalp brief v2: what the first build taught

v1 (`brief-v1-mandir.md`) still holds for §1 (why people come to God), §4 (personas), §6 (design language) and §8 ("Do not"). This version changes what we build next, based on the 23:45 persona review (`review-2026-12-15-2345.md`), the research in `research-assets-and-pay.md` and the 00:00 completeness check (`SCHEDULE.md`).

## 0. Where we are (honest scores)

| Test | v0 (template) | v1 build | Target |
|---|---|---|---|
| Looks AI-made, average across screens (lower is better) | ~7.4 | ~5.3 | ≤ 3 on every screen |
| Feels like a mandir | ~2.1 | ~5.6 | ≥ 7 |
| First diya, no reading | never | ~8 s | ≤ 20 s ✅ |
| Return pull ("why open tomorrow?") | ≤ 4 | ≤ 6 | ≥ 7 |
| Pays | nothing to buy | a 2nd God | one clear promise |

## 1. What the review taught

**What felt sacred**
- A real painting of their God on the first screen.
- Lighting the lamp and seeing the face warm.
- The bell they can feel in the hand.
- "मेरी तस्वीर": Rohit had his own Hanuman ji in the mandir in about 15 s. This is the single strongest moment we have.

**What felt AI-made**
- Vector props (diya, garland, bell, thali, petals) on a 1910 oleograph. Two visual languages in one frame.
- The stock paywall, the stock blessing modal, and stacked image cards.
- Gods used as menu icons.
- A breathing ring placed with no regard to the figure.
- Rule we keep from this: **if we can't photograph it, we leave it out.** The garland is already gone.

**What confused low-literacy users (Kamla ji)**
- Pranam needed a hidden hold. Fixed: a tap now works.
- The aarti was silent apart from a bell, so it didn't read as aarti. Needs a sung aarti.
- Every door in "और" leads back to the old app, with its cream theme, letter art and tab bar.

**Where paying is weak**
- Nothing makes morning 3 different from morning 1.
- "Add another God" is real for Rohit but not for most people.
- Research: money in this category comes from *real* acts (a puja done in your name, with video proof). NRIs are worth about 10× an Indian user. There's no evidence that virtual cosmetics sell.

## 2. The change: give every morning a reason (the sankalp)

People come to God with a wish: the interview, Papa's test, the baby. v1 had nowhere to put that wish.

- **Sankalp** (free, one at a time). After the first pranam: "कोई मनोकामना?" They pick by picture or word: health, exam, job, family, peace, or "कुछ और". From then on the mandir shows it under the God's name: "संकल्प: परीक्षा · दिन 3 / 40".
- **The lamp grows** with the days of puja: clay diya (day 1), brass (7), silver (21), gold (40). This is visible on the ledge every morning, with no streak shaming. A missed day doesn't reset anything; the lamp waits.
- **Day 40 = sankalp purn**. A blessing card they will actually share, and the offer to take the next sankalp.
- **What Plus sells (hypothesis to test):**
  1. **Akhand jyoti**: the lamp stays lit for all 40 days, even on days they can't open the app, and the whole family can light it from their own phones.
  2. Several Gods in one mandir.

  Price stays ₹99/mo or ₹499/yr, and $2.99/mo or $19.99/yr abroad.
- **What will really earn (needs operations, not code):** "आपके संकल्प पर पूजा" (a puja for your sankalp). On day 1, 21 or 40, offer a real puja at a partner temple in their name and gotra, with video proof: ₹251–₹851 in India, about $51 abroad. The sankalp is the natural moment to offer it. The button stays hidden until a temple is signed.

## 3. Build order (v2)

1. ✅ Done at 00:10:
   - feet and ledge
   - gravity petals
   - tap-to-pranam
   - aarti strip
   - honest Plus
   - city from time zone
   - booking removed
2. **Sankalp + growing lamp** (this pass).
3. **Seal the old app:**
   - no tab bar anywhere
   - header pills at 48 dp
   - reduced-motion support
   - `accessibilityActions` on pranam
   - Plus button says "रुचि दर्ज करें" (register interest) up front
4. Shareable blessing *image* (view-shot + sharing), with tithi, lamp level and source credit.
5. Restyle the secondary screens to the dark mandir language: panchang, darshan, japa, meditation, learn. Until then, hide letter-art screens: deities, wallpapers, old e-puja.
6. Live aarti at the right time (temple schedules), and a festival-day mandir (Diwali first).
7. Seva at one partner temple: sankalp puja with video proof. This is an operations task first.

## 4. Assets that block "non-AI" (from the founder)

1. Brass diya photographed unlit and lit, from a locked camera, plus a 5 s flame loop on black.
2. 30 marigold and 20 rose petal cutouts; a real thali with flame; a hanging brass bell.
3. **A sung aarti we own** ("ॐ जय जगदीश हरे", about 60–90 s, singer with manjira). Also a shankh recording.
4. Full-resolution originals for Ganesha and Shiva (current files are about 700 px wide and look soft full-screen), plus licensed art for Durga, Vishnu, Surya and Shani.
5. An empty wooden home mandir photographed from the front, so own photos can sit inside a frame.

## 5. Questions the founder should answer next

- Which one temple can stream a daily aarti and perform a sankalp puja with video proof? Without one, Plus is a guess.
- India first or NRI first? NRI families pay about 10× more, and the sankalp-puja offer fits them best (parents back home, a temple they can't visit).
