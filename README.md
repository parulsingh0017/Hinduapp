# Sankalp (working name)

A Hindu lifestyle app built with Expo / React Native: panchang, festivals, horoscope, daily prayers, e-puja and temple puja booking. It is Hindi-first, with English available. The feature set follows the Dharmayana app, but the brand, colours, content and code are our own.

> **Working name.** Change the name and palette in `src/theme.ts`. Nothing else hard-codes them.

## Run it

```bash
npm install
npx expo start          # press i / a for a simulator, or scan the QR with Expo Go
npx expo start --web    # browser preview
npm test                # panchang engine checks against reference values
npm run typecheck && npm run lint
```

## What's real vs. stubbed

| Area | Status |
|---|---|
| **Panchang** (tithi, nakshatra, yoga, karana, paksha, amanta/purnimanta month, adhik masa, samvat, ritu, sun/moon rise & set, Rahu/Yamaganda/Gulika, Abhijit, Brahma muhurta, choghadiya) | **Real.** Computed from planetary positions (`astronomy-engine`, Lahiri ayanamsa) for any city and date, offline. Checked against the reference app: tithi end time matches to the minute. |
| **Festival & vrat calendar** | **Real.** Derived from udaya tithi plus month, with sunset/midnight rules for Diwali, Shivaratri, Janmashtami, Pradosh and Karwa Chauth, and kshaya/vriddhi tithi handling. Spot-checked against published 2027 dates (see `scripts/verify-panchang.ts`). |
| **Rashifal** | **Real basis.** Chandra gochar: the house the transiting Moon occupies from the reader's moon sign. This is not random daily text. |
| **Find your rashi** | **Real.** Moon sign, nakshatra and pada from birth date, time and place. Warns if the Moon changed sign that day and no birth time was given. |
| **Prayers / stotras** | Full original text is included (Hanuman Chalisa, Om Jai Jagdish Hare, Gayatri, Mahamrityunjaya …). **Audio is a placeholder tanpura drone** until recordings are added through `content/` (see [CONTENT.md](CONTENT.md)). |
| **Player** | Real: queue, background audio, lock-screen metadata, ±10s, loop, speed (pitch kept), line-synced lyrics when a recording has `timings`, options sheet, persistent mini player. |
| **Adding audio** | Real pipeline: drop a file + JSON in `content/`, `npm run content` validates (licence required) and bundles it; Studio screen produces line timings by tapping along. |
| **Live darshan** | Real for temples with a confirmed official YouTube channel (TTD/SVBC, Siddhivinayak): the live stream plays in the app via YouTube's embedded player. Others open the official channel or a YouTube live search, labelled as unconfirmed. |
| **Bhajans** | Open directly in YouTube, YT Music, Spotify or JioSaavn; play in-app when a verified video ID is added (`npm run verify:media`). |
| **Pronunciation** | Real, algorithmic: Devanagari → IAST, syllable split with laghu/guru (Sanskrit), anusvara/visarga/sibilant/conjunct tips from the text, slow playback, line repeat. Tone and melody still need a teacher's recording. |
| **Japa mala** | Real: 108-bead counter, haptic per bead, mala completion, lifetime totals. |
| **Meditation** | Real: 7 sessions (shanti, breath, anulom-vilom, bhramari, Om, trataka, silent) with timed spoken guidance (device text-to-speech, Hindi/English), breath pacer, synthesized ocean/rain/bowl sounds. Record a human guide before launch. |
| **E-puja** | Real interaction: flowers, aarti, bell and bhog, with haptics. Completing it lights the day's streak diya. |
| **Streak** | Real, stored locally. It is earned by doing sadhana (an e-puja, or 30s or more of a prayer), not by opening the app. Diya levels at 1, 7, 21, 51 and 108 days. |
| **Puja booking** | Full flow: package → login → sankalp (names, gotra, wish, prasad) → GST review → confirmation → My bookings. **Payment and OTP are demo stubs**, and **temple names are placeholders**. |
| **Deity art & wallpapers** | **Placeholders.** Generated mandala + gradient + glyph. Every image goes through `src/components/Art.tsx`, so swapping in commissioned art is a one-file change. |
| **Morning notifications** | The preference is stored; scheduling is not wired yet (`expo-notifications`). |

## Before launch

1. **Auth:** wire `sendOtp` / `verifyOtp` in `src/app/login.tsx` to Firebase Auth, MSG91 or similar.
2. **Payments:** replace the timeout in `src/app/puja/checkout.tsx` with Razorpay or another gateway. Bookings need a backend; right now they live in AsyncStorage on the device.
3. **Content:** licensed audio recordings, commissioned deity art, and a pandit to review every text and the festival rules for the target region.
4. **Operations:** temple partnerships, pandit scheduling, video delivery and prasad shipping. This is where the business actually is.
5. App icons and splash are still Expo defaults (`assets/images`).

## Layout

```
src/
  app/                 routes (expo-router); (tabs)/ = Home, Bhakti, Jyotish, More
  components/          ui kit, deity art, mini player, moon phase
  data/                deities, tracks (texts), pujas, cities
  lib/astro/           panchang engine, festivals, rashifal, names (hi/en), tz helpers
  lib/store.tsx        persisted app state (language, city, streak, favourites, bookings)
  lib/player.tsx       audio queue on expo-audio
  lib/i18n.ts          all UI strings, Hindi + English
scripts/verify-panchang.ts
```
