# Launching Sankalp v1.0.0

What's ready in the code, and the steps only you can do, because they need your accounts.

## Done and in the repo
- **The app:**
  - the 3D mandir (diya, flowers, water from a copper lota, bell, aarti);
  - panchang;
  - vrat reminders, with Sankashti and Karwa Chauth correct by moonrise;
  - the daily "शुभ संदेश" card to WhatsApp;
  - prayers (Vakratunda in your real chant, four mantras in your AI voice, the rest as chant-along);
  - meditations;
  - live darshan (official channels only);
  - **रात की कहानी** (bedtime stories, narrated, with captions).
- **No money and no placeholders:** no payments, no fake bookings, no fake login.
- **Accounts and numbers:**
  - every phone gets a silent anonymous account (Supabase, Mumbai);
  - opens and key actions are counted; see `docs/backend.md` for reading them;
  - **delete my account and data** is in the app (More).
- **Store materials:**
  - app id `in.sankalp.app` and real icons;
  - `docs/store/listing.md` (names, descriptions, data safety and content rating answers);
  - `docs/privacy-policy.md`;
  - `docs/store/` holds the Play icon and feature graphic;
  - `docs/store/screenshots/ios/` (1320×2868, the App Store's 6.9" size) and `docs/store/screenshots/play/` (1080×1920) hold 7 screenshots each.

## Your steps, in order (about 1–2 hours, mostly waiting)

### 1. Expo account and the first build (about 30 min)
1. Sign up free at **expo.dev**.
2. On a computer with Node 20+, in a copy of this repo (branch `claude/awesome-babbage-mxex5n`), run:
   ```sh
   npm ci
   npx eas-cli@latest login
   npx eas-cli@latest init          # links the project; adds its id to app.json
   npx eas-cli@latest build -p android --profile production
   ```
3. EAS creates the Android signing key for you; say **yes** when asked.
4. Download the `.aab` from the build page when it finishes (about 15–25 min).

To test on your own phone first: run `npx eas-cli@latest build -p android --profile preview`, which gives an installable APK link.

**Or I can run the builds:** in a session, give me an Expo access token through the secure form (expo.dev → Account → Access tokens).

### 2. Google Play developer account (one-time USD 25; verification can take 1–2 days)
1. Go to **play.google.com/console** and sign up as an individual (or as an organisation if you have one).
2. Google verifies your identity, which can take a day or two. **Start this first.**
3. Google currently requires new personal accounts to run a **closed test with at least 12 testers for 14 days** before production (check the console, since this rule changes). Plan v1 as a closed test with friends and family. That's also your first real usage data.

### 3. Create the app in Play Console
1. **Create app:** name "संकल्प: पूजा, पंचांग, कथा"; default language Hindi; App; Free.
2. **Main store listing:**
   - copy the texts from `docs/store/listing.md`;
   - upload `docs/store/play-icon-512.png`, `docs/store/play-feature-graphic.png` and the screenshots in `docs/store/screenshots/play/`.
3. **App content:**
   - privacy policy URL (in listing.md);
   - ads: **No**;
   - data safety: copy from listing.md;
   - content rating: fill in the questionnaire (expected Everyone);
   - target audience: **18+**;
   - government app: no; financial features: none.
4. **Testing → Closed testing:** create a track, upload the `.aab`, add testers' emails (or a Google Group), and roll out.

### 4. iPhone: TestFlight, then the App Store
1. **Apple Developer Program:** enrol at **developer.apple.com/programs** (USD 99 a year). As an individual it usually takes a day or two; as a company you also need a D-U-N-S number, which takes longer. **Start this the same day as the Play account.**
2. **Build and upload** (on any computer, no Mac needed):
   ```sh
   npx eas-cli@latest build -p ios --profile production
   npx eas-cli@latest submit -p ios --latest
   ```
   Sign in with your Apple ID when asked. EAS creates the certificates, and `submit` creates the app record in App Store Connect if it doesn't exist (bundle id `in.sankalp.app`).
3. **TestFlight (testing):** in App Store Connect → your app → TestFlight, add up to 100 **internal testers** (people on your App Store Connect team): they can install within minutes, with no review. For friends and family outside your team, create an **external** group; Apple reviews the first build (usually under a day), then anyone with the public link can install.
4. **App Store listing:** same texts as `docs/store/listing.md`; screenshots from `docs/store/screenshots/ios/`; privacy policy URL from listing.md; category **Lifestyle**; age rating questionnaire (expected 4+).
5. **App Privacy form:** Data collected → **Usage Data → Product Interaction** and **Identifiers → User ID** (the anonymous account), used for **Analytics** and **App Functionality**, **not linked to identity**, **not used for tracking**.
6. **Review notes** (paste into "Notes for review"): *"No sign-in is needed. Each install gets an anonymous account so streaks and usage counts work; Settings → More → 'मेरा खाता और डेटा मिटाएँ' deletes it. The app is in Hindi by default; switch to English in More → Settings. Story and some mantra narration are AI voices, labelled in the app."*

## Before you press "roll out", do a 10-minute check on a real phone
- [ ] Do this on one Android phone and one iPhone (TestFlight).
- [ ] Open the app: choose a God, light the diya, tap जल (the lota should pour) and ring the bell. You should **feel** the vibration.
- [ ] Play tonight's story under रात की कहानी: does the narrator's voice sound right? Do the captions follow it?
- [ ] Prayers: Vakratunda plays your chant.
- [ ] Turn on vrat reminders: the phone should ask for notification permission.
- [ ] Tap "परिवार को भेजें" on home: does the image go to WhatsApp?
- [ ] In Supabase → SQL Editor, run `select * from analytics.daily;`. Your phone should show up as one active user.

## Before public release: recording permissions
These recordings are in the app for user testing, with permission the founder obtained. Before production, keep the written permission for each (an email is enough) and put the singer's name in its `credit` in `content/tracks/<id>.json`:
- `vakratunda` (Aishwarya Anand), `mahamrityunjaya`, `sarva-mangala`, `om-hanumate-namah`, `om-namo-bhagavate-vasudevaya`, `om-mahalakshmi-namo`, `om-aim-saraswatyai`, `shri-hari-stotram`, `sai-namo-namah`.
- If a permission doesn't come through, delete that track's `.json` and `.mp3` and run `npm run content`; the prayer goes back to chant-along.

## Known limits of v1
- **Prayers without recordings:** Gayatri, Hanuman Chalisa, the aartis and the rest are chant-along (text plus tanpura) until recorded.
- **AI voices:** the stories' narrator and the meditation guidance are AI-made from your team's voices, and the app says so.
- **Darshan:** only temples with an official channel. Kashi, Mahakal, Shirdi and Vaishno Devi are hidden until their official channels are found.
- **Sign-in:** there's no Google sign-in yet, so a streak doesn't follow someone to a new phone.
