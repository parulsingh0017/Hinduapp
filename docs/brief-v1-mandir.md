# Sankalp brief v1: a mandir in your pocket, not an app about religion

A prompt for the Thinker → Designer → Reviewer loop (same loop as `dayone/docs/brief-v3-daily-design.md`). Paste all of it. It replaces the screen design of the current build; it keeps the engine (panchang, festivals, audio pipeline, player, pronunciation, japa, meditation timing, live darshan, content/).

---

## 0. The two tests. Nothing else counts.

1. **Does it feel like a mandir to someone who cannot read much, and does it not look AI-made?** A first-time user, given the phone with no explanation, lights a diya in front of their God within 20 seconds and feels something. A stranger shown the screens does not say "AI made this".
2. **Will they pay?** Someone who uses it for three mornings reaches a moment where paying is the obvious next step, not a wall.

| Test | Measured as | Target |
|---|---|---|
| Intuitive without reading | first diya lit, from first open | ≤ 20 s, zero text read (screen recording) |
| Feels sacred, not AI | Reviewer "looks AI-made" score (1–10, lower is better) | ≤ 3 on every screen |
| Feels sacred, not AI | 5 people, shown Home for 5 s: "what is this?" | ≥ 4 say mandir / puja / bhagwan, not "app" |
| Comes back | day-1 / day-7 / day-30 return | ≥ 45% / ≥ 25% / ≥ 12% |
| Daily ritual done | days with a puja done ÷ days opened | ≥ 75% |
| Short, warm visits | median morning visit | 60–120 s |
| Pays | free → paid by day 14 (plus) · puja-booking buyers | ≥ 4% · measure |

## 1. Why people come to God (design for these, in this order)

| Need | What it looks like in a day | What the app must give |
|---|---|---|
| **Hope / protection** | "Let the interview go well." "Let Papa's test be fine." | A place to put the worry: a sankalp (wish) said in front of their deity, and something done for it (a diya, a mantra, a puja booked). |
| **Something to do with the hands** | Lighting the lamp, offering flowers, ringing the bell, aarti circles | Physical rituals: drag, tap, hold. Real sound, real weight (haptics). |
| **Feeling good / calm** | After aarti, a quiet minute | A blessing at the end (ashirvad), a sound that lingers (bell, singing bowl), a calm screen. |
| **Continuity / belonging** | "My mother does it this way." Festivals with family | Their own deity photo; family can do puja together on different phones; festival days transform the mandir. |
| **Identity / devotion to one God** | "Hanuman ji is my God." | One chosen deity at the centre, not a catalogue of twelve. |

If a screen does not serve one of these, cut it.

## 2. What is wrong with the current build (diagnosis)

1. **It is a dashboard.** Home is cards of panchang, rashifal and shortcuts. A mandir has one focus: the deity. Change the words and it is a habit tracker.
2. **It reads instead of shows.** Paragraphs, chips, tabs, labels. Kamla ji (persona 1) can't use it.
3. **The art is placeholder graphics** (gradient + mandala + one letter). It looks generated because it is. There is no deity, no brass, no flame, no flower.
4. **Ritual is a button grid** (e-puja = four buttons). No hand, no flame following the thumb, no bell that rings in your palm.
5. **Bhajans send people to YouTube.** We lose them and nothing feels like ours.
6. **No answer to a bad day.** Nothing in the app is for "I'm scared / sad / worried right now".
7. **No moment to pay for.** The only paid thing is a puja booking we cannot yet fulfil.

## 3. The core idea: open the app, you are in front of your God

- **Home is the mandir.** Full-screen deity (their own photo or one they chose), lit like a sanctum: dark warm edges, lamp glow on the face. Nothing else on first view except the ritual tray under the thumb.
- **The ritual tray** (bottom, always the same place): diya · phool · ghanti · aarti · shankh · prasad. Real photographed objects, one word under each. The order is the order of a puja; a soft glow shows the next one.
- **Swipe sideways to change God.** The weekday's deity is suggested ("Mangalvar: Hanuman ji") but their own deity is always first.
- **Ashirvad at the end.** After the last offering: one line of a shloka with its meaning, the tithi, and the diya level. Shareable as an image (WhatsApp is the distribution channel).
- **Everything else is one swipe up** (panchang, festivals, rashifal, bhajans, live darshan, japa, dhyan) and each opens as its own calm, visual screen.

## 4. Personas (every screen is walked through as each of them)

| Persona | Life | Wants | Breaks if |
|---|---|---|---|
| **Kamla ji, 62**, Jaipur, homemaker | Daily puja at home mandir for 40 years; reads Hindi slowly; phone from her son; WhatsApp + YouTube bhajans | Morning aarti audio, festival dates, to see her Thakurji | anything needs reading, typing, login, or small buttons |
| **Rohit, 29**, Bengaluru IT, from Lucknow, travels | No mandir in his flat; Hanuman ji's photo in his wallet; Tuesday vrat | 90-second puja before leaving, in front of *his* photo; Tuesday reminder | it takes more than 2 taps to reach his God |
| **Sneha, 34**, Pune, mother, anxious | Son's exams, mother-in-law's health; does what the family priest says | "What should I do for this worry?"; vrat rules; book a puja | answers are generic or preachy |
| **Anil, 46**, New Jersey, NRI | Misses his hometown temple; festivals in the wrong timezone | Live aarti from home; puja for parents in India; US dates | prices only in ₹, or live darshan sends him to random YouTube channels |
| **Meera, 22**, Delhi student | Not ritualistic; exam stress; sends shlokas on Instagram | Calm, focus, a mantra; something beautiful to share | it looks old-fashioned or childish |

## 5. Flows to design (every state: first time, normal, empty, offline, festival day, free vs paid)

1. **First open (≤ 20 s to first diya).** No login, no questions. A voice and one image row: "अपने भगवान चुनिए". Real deity images in a row + "मेरी तस्वीर" (camera / gallery). Tap → you are in the mandir. Language is detected from the phone and changeable later.
2. **Daily puja (60–120 s).** Diya: tap → flame lights (unlit/lit photo crossfade, flicker), light haptic. Phool: tap or drag → petals fall onto the deity's feet with gravity. Ghanti: tap → real bell, heavy haptic then 3 decaying pulses (you feel it ring). Aarti: drag the thali in circles in front of the deity, aarti plays, a tick each circle, flame follows the thumb with a small upward offset so the thumb doesn't hide it. Shankh: hold to blow, rumble haptic for as long as held. Prasad: tap to offer, then "pranam" (hold two palms) → ashirvad.
3. **My own God (मेरा मंदिर).** Add their photo, crop around face, choose a mandir frame (wooden home mandir, marble, temple sanctum), add more deities (paid), set reminder time. Photos never leave the phone.
4. **A bad day (मन भारी है).** One soft button on Home. Choose how you feel by picture, not words: डर (fear), चिंता (worry), दुःख (sadness), गुस्सा (anger), धन्यवाद (gratitude). Each opens a 3-minute ritual with the right deity and sound (fear → Hanuman Chalisa + bell; worry → Mahamrityunjaya + singing bowl; sadness → Krishna bhajan + diya; anger → Om + bhramari breath; gratitude → aarti). End with an ashirvad card. No text walls, no advice.
5. **Bhajan without leaving.** Our own recordings first (content/ pipeline). For famous versions: YouTube's embedded player *inside the mandir* (deity stays on screen, diya lit), never a jump to the YouTube app unless they tap "open in YouTube".
6. **Live aarti at the right time.** "अभी आरती" appears when a partner temple's aarti is on (known schedules: Mahakal bhasma aarti ~4 am, TTD suprabhatam, Somnath aartis). Notification for the one temple they follow.
7. **Festival day.** The mandir changes: Diwali (diyas row, rangoli), Shivratri (night, bel patra), Janmashtami (midnight, jhula), Navratri (nine nights, nine colours). The panchang engine already knows the dates.
8. **Paying.** See §7.

## 6. Design language

- **Photographic and lamplit.** Real brass, marigold, rose petals, sandalwood, red and yellow cloth, marble, wood. Warm, low light. The only glows are flames.
- **Deity images are devotional art people already believe in**: public-domain Raja Ravi Varma oleographs, temple photographs with trust permission, or commissioned paintings. Never flat vector deities, never cartoon, never a letter in a circle.
- **Text budget:** on a primary screen, at most 7 words besides the deity's name. Each object gets one word. Details open on tap.
- **Devanagari first.** Tiro Devanagari Hindi for shlokas and titles, Mukta for UI. Body ≥ 17 px, labels ≥ 14 px. Hindi, English, Hinglish later.
- **Sound designed per object** (recorded, not synthesized for launch): ghanti, shankh, singing bowl, diya strike, petals, aarti. Sound on by default *only inside the mandir* and only after a tap.
- **Haptics designed per object**: diya tick; bell heavy + decay; bowl long soft pulses; shankh rumble while held; aarti circle tick; mala bead tick; pranam success.
- **Motion is physical and slow**: petals fall with gravity and settle; flame flicker; bell sways. One ease curve. Reduced-motion version for each.
- **Touch:** ≥ 48 dp, the tray within thumb reach on a 360 × 640 phone.
- **Contrast:** WCAG AA. Text on photos always on a solid strip.

## 7. What they pay for (one promise each)

| Tier | Price to test | What it is |
|---|---|---|
| Free forever | – | One deity mandir with full daily puja, panchang, festivals, live darshan of followed temple, japa, bad-day rituals, bhajans (embedded) |
| **Mandir Plus** | ₹99/mo or ₹499/yr (India), $2.99/mo or $19.99/yr (abroad); UPI Autopay | Up to 11 deities and their own photos; premium mandir frames (real temple sanctums); akhand jyoti (lamp kept lit 24 × 7 for 40 days with a daily check); full offline bhajan library of our recordings; family (5 phones, shared puja); no ads ever |
| Seva (later, needs operations) | ₹151–₹1,100 per puja | Puja / chadhava at partner temples with name and gotra, video proof in 48 h |

Paywall moments (never before day 3, never in the middle of a puja): adding a second deity, choosing a premium mandir frame, starting akhand jyoti, downloading a bhajan. No fake counters, no "only 2 left", no guilt (India's 2023 dark-pattern rules).

## 8. Do not (negative prompt)

- No dashboard home, no grid of equal shortcut tiles as the first thing seen, no rows of stat cards.
- No flat line icons for ritual objects; no emoji; no cartoon deities; no gradient + mandala + letter placeholders in production.
- No purple-blue gradients, glassmorphism, neon, sparkle effects; no small grey "eyebrow" labels above headings; no capital letter-spaced tags.
- No paragraphs on primary screens; no tutorials made of text.
- No sending people out to YouTube by default.
- No streak shaming, no "you broke your streak"; the diya dims kindly and one puja relights it.
- No auto-playing sound outside the mandir; no notifications after 9 pm except a festival the user chose.
- No invented claims ("this mantra cures…"), no fake reviews or user counts.

## 9. How to work (the loop)

1. **Thinker**: one page per screen: which need (§1) it serves, the one thing that should feel special, references and what was taken from each, all states.
2. **Designer**: builds it in the Expo app with real copy; screenshots at 390 × 844 and 360 × 640, Hindi and English, normal and 130% text.
3. **Reviewer**: scores each screen 1–10 on: feels like a mandir, usable without reading, return-tomorrow pull, honesty, craft, accessibility, and "looks AI-made" (lower is better). Walks every flow as each persona in §4 and writes what they felt. Anything under 7 (or AI-look over 3) goes back with a specific fix.
4. Ship only when every screen passes and typecheck, lint, tests and both exports pass.

## 10. Assets we need (from the founder, or licensed)

1. Deity images for the 12 deities in `src/data/deities.ts` (portrait, face clear, high resolution), licensed or public domain.
2. Mandir frames: an empty wooden home mandir (front), a marble temple sanctum, a temple garbhagriha with lamps (portrait).
3. Ritual objects on transparent background, same light: brass diya unlit and lit (same framing), aarti thali with flame, marigold flowers and loose petals, rose petals, brass bell, shankh, incense with smoke, kalash, prasad plate.
4. Sounds, recorded: temple bell (3 strikes), shankh, singing bowl, diya match strike, aarti (one full recording we own).
5. Name and logo decision ("Sankalp" is a working name).

## 11. Order to build

1. Home = mandir: full-screen deity, ritual tray, diya / phool / ghanti / aarti / shankh with sound and haptics, ashirvad card. First-open deity picker with "my photo".
2. Bad-day flow (मन भारी है).
3. Swipe-up drawer for everything else; restyle each secondary screen to the language in §6.
4. My mandir (own photos, frames, multiple deities) + paywall moments.
5. Bhajan inside the mandir; live aarti at the right time.
6. Festival-day mandirs.
