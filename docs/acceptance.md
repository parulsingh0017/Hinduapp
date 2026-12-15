# Acceptance checklist: brief v1 (mandir)

Source: `docs/brief-v1-mandir.md` (§0, §3, §5, §6, §7, §8, §11) and `docs/SCHEDULE.md`. Written by verification agent A (requirements tracer).

**How to use.** Each line has an ID, the requirement in short, how to verify it, a priority and a status. A verifier ticks a line only with the evidence named in "Verify": a file path and line, a grep result, a screenshot, or a recorded interaction. "Fresh storage" means: clear AsyncStorage key `app-state-v1` (web: new incognito profile) before launch. "Web export" means `npx expo export -p web` served locally, viewport 360 × 640 and 390 × 844 unless stated otherwise. "Mandir files" means the Home route plus the ritual tray, ritual object and ashirvad components, wherever the builder puts them (expected under `src/components/mandir/` or similar; adjust the grep paths to match).

**Priority = §11 build order.** P0 = §11.1 (Home = mandir, ritual tray, diya / phool / ghanti / aarti / shankh / prasad with sound and haptics, ashirvad card, first-open picker with "my photo"), plus every §0/§6/§8 rule as it applies to Home, first open and the mandir. P1 = §11.2–3 (bad-day flow, swipe-up drawer, restyled secondary screens) and §6/§8 rules on secondary screens. P2 = §11.4–6 (my mandir, paywall, bhajan in mandir, live aarti, festival mandirs) and the money/retention measures.

**Status key.** ✅ built · 🟡 partial · ❌ missing. A ✅ marked "(vacuous)" is a negative check that passes only because the feature does not exist yet; recheck it once the feature is built.

**First pass:** 2026-12-15 17:40–17:45 UTC (23:10–23:15 IST), against commit `079433b` with `src/` unchanged (the `git status` showed only `docs/` untracked, so the parallel redesign had not touched `src/` yet). Baseline gates at that time: `npx tsc --noEmit` exit 0, `npx eslint .` exit 0, `npm test` (verify-panchang) exit 0. Exports not run (they write `dist/`).

---

## §0 The two tests

| ID | Requirement | Verify | P | Status | Evidence (17:40 UTC) |
|---|---|---|---|---|---|
| T1 | First diya lit ≤ 20 s after first open, with no text read | Fresh storage → web export at 360 × 640 → screen-record: open → tap deity → tap diya; flame lit at ≤ 20 s; no step requires reading a sentence or pressing "Next" | P0 | ❌ | `src/app/_layout.tsx:25` redirects to `/onboarding`: language picker plus 4 text slides (`src/app/onboarding.tsx:19-24`), then the dashboard; diya is only reachable via the Home e-puja card → `src/app/epuja/[deityId].tsx` |
| T2 | Reviewer "looks AI-made" ≤ 3 on every screen | Agent B score sheet, one score per screen; every screen ≤ 3 | P0 (Home, first open, mandir) / P1 (others) | ❌ | Every deity image is the generated gradient + mandala + letter (`src/components/Art.tsx:1-5, 77-109`) |
| T3 | 5 people shown Home for 5 s: ≥ 4 say mandir / puja / bhagwan | Home screenshot shown 5 s to 5 people (or 5 persona agents); answers logged in the review doc | P0 | ❌ | Home is a dashboard: gradient hero, stat row, "today's updates" bubbles, cards (`src/app/(tabs)/index.tsx:43-180`) |
| T4 | Day-1 / day-7 / day-30 return is measurable (targets ≥ 45 / 25 / 12 %) | grep `src/` for an analytics module that logs `app_open` with a stored install date | P2 | ❌ | No analytics module; no install date in `src/lib/store.tsx:31-45` |
| T5 | "Days with a puja ÷ days opened" is measurable (target ≥ 75 %) | Per-day log of opens and completed pujas in the store or analytics (not just the last date) | P2 | ❌ | `checkIn()` keeps only `streak.last` (`src/lib/store.tsx:117-126`) |
| T6 | Median morning visit is 60–120 s | Session duration logged; one full puja run timed at natural pace falls in 60–120 s | P2 | ❌ | No session timing |
| T7 | Free → paid by day 14 (≥ 4 %) and puja-booking buyers are measurable | Events for paywall shown / purchase / booking paid | P2 | ❌ | Bookings stored locally only (`src/lib/store.tsx:144-148`); no paid tier |

## §3 The core idea: open the app, you are in front of your God

| ID | Requirement | Verify | P | Status | Evidence (17:40 UTC) |
|---|---|---|---|---|---|
| C1 | Home (initial route) is a full-screen deity image (own photo or chosen), lamp-lit: dark warm edges, glow on the face | Read the Home route file: root renders a deity `<Image>` filling the screen, no `ScrollView` of cards; screenshot at 390 × 844 | P0 | ❌ | `src/app/(tabs)/index.tsx` is a `ScrollView` dashboard |
| C2 | First view shows nothing but the deity (+ name) and the ritual tray (a single soft "मन भारी है" button and a swipe-up hint are allowed) | Screenshot of Home above the fold; count visible controls: no city picker, streak badge, stat rows or tab bar | P0 | ❌ | City picker, streak badge, profile button, 3 stats, 4 bubbles, cards, 4-tab bar (`src/app/(tabs)/index.tsx:47-160`, `src/app/(tabs)/_layout.tsx:13-18`) |
| C3 | Ritual tray at the bottom, always the same place, in order diya · phool · ghanti · aarti · shankh · prasad | grep the tray's items array: exactly these 6 in this order; tray is absolutely positioned at bottom on Home | P0 | ❌ | Only a 4-item panel in e-puja, order flowers · aarti · bell · bhog, no shankh (`src/app/epuja/[deityId].tsx:15-20`); not on Home |
| C4 | Tray objects are photographed objects (image assets), one word under each | Tray items render `<Image source={require('…/assets/…')}>`; grep `Ionicons\|<Icon` in the tray file returns 0 | P0 | ❌ | Ionicons `flower`/`flame`/`notifications`/`nutrition` (`src/app/epuja/[deityId].tsx:15-20, 166-168`); no object images in `assets/images/` |
| C5 | A soft glow marks the next object in puja order | Screenshots: before any offering diya glows; after diya, phool glows | P0 | ❌ | No sequence highlight; e-puja shows "0/4" text counter (`src/app/epuja/[deityId].tsx:160`) |
| C6 | Swipe sideways to change God; the user's own deity is always first | Home uses a horizontal pager (`pagingEnabled` FlatList / pager); deity order array starts with the saved own deity; swipe on web export changes deity | P0 | ❌ | No pager anywhere in `src/app/(tabs)/index.tsx` |
| C7 | The weekday deity is suggested ("मंगलवार: हनुमान जी") without displacing the own deity | Set device date to a Tuesday → hint shows Hanuman ji; own deity still at index 0 | P0 | 🟡 | `DAY_DEITY` exists (`src/data/deities.ts`) and drives the Home e-puja card (`src/app/(tabs)/index.tsx:29`), but not as a swipe suggestion |
| C8 | Ashirvad after the last offering: one shloka line + its meaning, the tithi, the diya level | Finish a puja → screenshot of the card shows all four | P0 | 🟡 | Completion card shows streak day + diya level only, no shloka/meaning/tithi (`src/app/epuja/[deityId].tsx:180-215`) |
| C9 | Ashirvad is shareable as an image (WhatsApp) | `package.json` has `react-native-view-shot` (or equivalent) + `expo-sharing`; grep `captureRef` and `shareAsync`; tap share → share sheet with a PNG | P0 | ❌ | Neither library installed; existing `Share.share` calls send text only (`src/app/player.tsx:254`, `src/app/wallpapers/[id].tsx:39`) |
| C10 | Everything else is one swipe up: panchang, festivals, rashifal, bhajans, live darshan, japa, dhyan | Swipe up on Home → drawer screenshot lists these 7; grep the drawer component for the 7 routes | P1 | ❌ | 4-tab bar (`src/app/(tabs)/_layout.tsx:13-18`), no drawer |
| C11 | Each drawer item opens its own calm, visual screen in the §6 language | Screenshot each of the 7 screens; agent B scores ≥ 7 and AI-look ≤ 3 | P1 | 🟡 | Screens exist (`src/app/panchang.tsx`, `festivals.tsx`, `(tabs)/jyotish.tsx`, `bhajans.tsx`, `darshan/`, `japa.tsx`, `meditation/`) but in the old card style |

## §5 Flows (each state: first time, normal, empty, offline, festival day, free vs paid)

### F1 First open (≤ 20 s to first diya)

| ID | Requirement | Verify | P | Status | Evidence (17:40 UTC) |
|---|---|---|---|---|---|
| F1.1 | No login and no questions before the deity picker | Fresh storage → web export → first screen is the picker; `login` and language/onboarding slides are not in the path (grep `router.replace` in `src/app/_layout.tsx`) | P0 | ❌ | Redirect to text onboarding (`src/app/_layout.tsx:25`, `src/app/onboarding.tsx`) |
| F1.2 | Picker heading "अपने भगवान चुनिए", with a voice prompt | grep `अपने भगवान चुनिए` in `src/`; grep `Speech.speak` or an audio `require` in the picker; hear it on open | P0 | ❌ | String absent |
| F1.3 | One row of real deity images (devotional art, not generated placeholders) | Picker screenshot shows photographic/painted deities; picker does not use `DeityArt`/`Mandala` | P0 | ❌ | No picker; all art is `DeityArt` |
| F1.4 | "मेरी तस्वीर" tile opens camera or gallery | `package.json` has `expo-image-picker`; grep `launchCameraAsync\|launchImageLibraryAsync` in the picker; `app.json` has camera/photo permission text | P0 | ❌ | `expo-image-picker` not installed; string absent |
| F1.5 | One tap on a deity (or on the chosen photo) lands in the mandir | Interaction: tap → Home mandir with that deity, no confirm screen | P0 | ❌ | — |
| F1.6 | Language detected from the phone, changeable later | grep `getLocales` (`expo-localization`) used for the default; language switch reachable from the drawer/profile | P0 | 🟡 | Switch exists (`src/app/onboarding.tsx:57-64`, profile); default hard-coded `lang: 'hi'` (`src/lib/store.tsx:49`); `expo-localization` not installed |
| F1.7 | State first time → returning: second launch skips the picker and opens the mandir with the saved deity | Pick deity → reload → mandir opens directly; chosen deity id persisted in store | P0 | ❌ | Store has no chosen-deity field (`src/lib/store.tsx:31-45`) |
| F1.8 | State empty: cancel camera/gallery or deny permission → back on the picker, no crash, deities still pickable | Interaction on device/web: cancel the picker dialog | P0 | ❌ | — |
| F1.9 | State offline: picker and first diya work with no network (images bundled) | Devtools offline → fresh open → pick → light diya | P0 | ❌ | — |
| F1.10 | State free vs paid: first open needs no payment and offers no paywall; exactly one deity is free | Walk first open; grep paywall route not reachable from the picker | P0 | ✅ (vacuous) | No paywall exists |
| F1.11 | State festival day: first open on a festival still shows the picker first, then the festival mandir | Date override to Diwali → fresh open | P2 | ❌ | — |

### F2 Daily puja (60–120 s)

Visual and interaction lines are here; sound and haptics per object are in the matrices D11–D17 and D18–D24.

| ID | Requirement | Verify | P | Status | Evidence (17:40 UTC) |
|---|---|---|---|---|---|
| F2.1 | Diya: tap → unlit → lit photo crossfade, then flame flicker loop | Diya component uses two image sources with an opacity crossfade and a looping flicker animation; screen-record | P0 | ❌ | "Aarti" key labelled for diya is an orbiting 🪔 emoji (`src/app/epuja/[deityId].tsx:53-55, 107-120`; label `lightDiya: 'आरती'` `src/lib/i18n.ts:153`) |
| F2.2 | Phool: tap or drag → petals fall with gravity onto the deity's feet and settle | Petal animation uses gravity easing/physics and ends at the feet line (not fading out); a pan gesture also drops petals | P0 | 🟡 | Tap drops emoji petals with `Easing.in(Easing.quad)`, they fade out instead of settling, no drag (`src/app/epuja/[deityId].tsx:22, 47-52, 86-104`) |
| F2.3 | Ghanti: tap → bell sways | Bell image rotates with a decaying sway; screen-record | P0 | 🟡 | Decaying sway on a 🔔 emoji (`src/app/epuja/[deityId].tsx:56-59, 123-132`) |
| F2.4 | Aarti: drag the thali in circles in front of the deity | Pan gesture moves the thali with the finger (`Gesture.Pan` / `PanResponder`); angle accumulates per circle | P0 | ❌ | Auto-orbit timing animation, no gesture (`src/app/epuja/[deityId].tsx:53-55`) |
| F2.5 | Aarti: flame follows the thumb with a small upward offset | Thali/flame y = touch y − offset (grep the offset constant, about 40–80 px); thumb does not cover flame in screen-record | P0 | ❌ | — |
| F2.6 | Aarti audio plays while circling | Aarti recording starts on first drag and stops/fades on release or end | P0 | ❌ | No aarti audio asset (`assets/audio/` has bell, ocean, rain, tanpura) |
| F2.7 | Shankh: hold to blow; sound lasts as long as the hold | `onPressIn`/`onPressOut` or long-press gesture starts/stops the shankh sound | P0 | ❌ | No shankh object |
| F2.8 | Prasad: tap to offer → plate appears before the deity | Plate image animates in at the deity's feet | P0 | 🟡 | 🍯 emoji scales in (`src/app/epuja/[deityId].tsx:61-63, 135-145`) |
| F2.9 | Pranam: hold two palms → ashirvad | Long-press (≥ ~1 s) on a pranam control triggers the ashirvad card | P0 | ❌ | Card appears automatically after 4 offerings (`src/app/epuja/[deityId].tsx:68-75`) |
| F2.10 | Full puja takes 60–120 s at natural pace | Time one complete run from first tap to ashirvad on the web export | P0 | ❌ | Not measurable until the flow exists |
| F2.11 | State first time: the next-object glow guides the order without any text or tutorial | Fresh storage → screenshot after landing in the mandir: no instruction text, diya glows | P0 | ❌ | Text hint "चारों अर्पण पूरे करें · 0/4" (`src/lib/i18n.ts:157`, `src/app/epuja/[deityId].tsx:160`) |
| F2.12 | State normal (second puja same day): done objects show done; redo allowed; ashirvad shown again; no error | Do a full puja twice in one day | P0 | 🟡 | `done` set resets per visit; second completion reuses old count (`src/app/epuja/[deityId].tsx:35, 72`) |
| F2.13 | State empty (leaves mid-puja): no penalty, no nag; next open starts cleanly | Do 2 offerings → leave → reopen | P0 | 🟡 | No penalty, but nothing about the mandir state persists |
| F2.14 | State offline: every ritual image and sound is bundled; mandir files make no network request | grep `fetch\|https://` in mandir files returns 0; run the web export with devtools offline | P0 | ❌ | Most ritual sounds/images do not exist yet |
| F2.15 | State festival day: festival offerings appear in the tray (for example bel patra on Shivratri) | Date override → tray screenshot | P2 | ❌ | — |
| F2.16 | State free vs paid: the full daily puja is free; no paywall inside the ritual | grep paywall navigation in mandir files returns 0 | P0 | ✅ | E-puja has no gating (`src/app/epuja/[deityId].tsx`) |

### F3 My own God (मेरा मंदिर)

| ID | Requirement | Verify | P | Status | Evidence (17:40 UTC) |
|---|---|---|---|---|---|
| F3.1 | Add own photo (camera / gallery) | grep `ImagePicker` in the my-mandir screen; interaction adds a photo | P2 | ❌ | `expo-image-picker` not installed |
| F3.2 | Crop around the face | Picker `allowsEditing` with portrait aspect, or a crop screen; screenshot | P2 | ❌ | — |
| F3.3 | Choose a mandir frame: wooden home mandir, marble, temple sanctum | 3 frame assets in `assets/`; frame chooser screenshot; frame persists | P2 | ❌ | — |
| F3.4 | Add more deities (paid; up to 11 with Plus) | Adding the 2nd deity opens the paywall (see M11) | P2 | ❌ | — |
| F3.5 | Set reminder time | Time picker; the time is stored; a local notification is scheduled at it | P2 | 🟡 | On/off boolean only, no time, no scheduling (`src/lib/store.tsx:41`, `src/app/profile.tsx:79-86`); `expo-notifications` not installed |
| F3.6 | Photos never leave the phone | Photo is copied to local storage (`expo-file-system`) and only its local URI is stored; grep shows no upload of that URI | P2 | ❌ | — |
| F3.7 | State empty: no own photo yet → chosen deity shown, with an add-photo slot | Screenshot of my mandir before any photo | P2 | ❌ | — |
| F3.8 | State offline: my mandir works fully offline | Devtools offline → add photo, pick frame | P2 | ❌ | — |
| F3.9 | State free vs paid: free = 1 deity + basic frame; premium frames visibly locked, no counters or urgency | Screenshot as free user | P2 | ❌ | — |

### F4 A bad day (मन भारी है)

| ID | Requirement | Verify | P | Status | Evidence (17:40 UTC) |
|---|---|---|---|---|---|
| F4.1 | One soft "मन भारी है" button on Home | grep `मन भारी है` in the Home route; screenshot | P1 | ❌ | String absent in `src/` |
| F4.2 | Feelings chosen by picture: डर, चिंता, दुःख, गुस्सा, धन्यवाद (5 images, one word each) | Screenshot of the chooser; grep the 5 words in a data file | P1 | ❌ | — |
| F4.3 | Mapping: fear → Hanuman Chalisa + bell; worry → Mahamrityunjaya + singing bowl; sadness → Krishna bhajan + diya; anger → Om + bhramari breath; gratitude → aarti | Read the mapping data file; tap each feeling and confirm deity + sound | P1 | ❌ | Content exists to reuse (`src/data/tracks.ts:56` mahamrityunjaya, `:95` hanuman-chalisa; `assets/audio/bell.m4a`) but no flow |
| F4.4 | Each ritual lasts about 3 minutes | Timer constant ≈ 180 s; time one run | P1 | ❌ | — |
| F4.5 | Ends with an ashirvad card | Screenshot at the end | P1 | ❌ | — |
| F4.6 | No text walls, no advice | Word count ≤ 7 per screen in the flow (see D5) | P1 | ❌ | — |
| F4.7 | State offline: all 5 rituals play from bundled audio | Devtools offline → run each | P1 | ❌ | — |
| F4.8 | State free vs paid: bad-day rituals are free (§7) | No paywall reachable from the flow | P1 | ✅ (vacuous) | No paywall exists |
| F4.9 | State first time / festival day: button is present on the first visit and on festival mandirs too | Screenshots on fresh storage and a festival date | P1 | ❌ | — |

### F5 Bhajan without leaving

| ID | Requirement | Verify | P | Status | Evidence (17:40 UTC) |
|---|---|---|---|---|---|
| F5.1 | Our own recordings first (content/ pipeline) | Bhajan list order: own tracks before YouTube items; tracks have real (non-placeholder) audio | P2 | 🟡 | Own recitations exist (`src/data/tracks.ts`, `content/`) but audio is a placeholder (`src/data/tracks.ts:39`) and the list leads with the YouTube embed; "our recitation" is the last element of each row (`src/app/bhajans.tsx:57, 75-88`) |
| F5.2 | YouTube's embedded player plays inside the mandir: deity stays on screen, diya lit | Screenshot: embed overlaid on the mandir with deity and lit diya visible | P2 | ❌ | Embed is inside a list screen (`src/app/bhajans.tsx:57`) |
| F5.3 | Leaving for the YouTube app only when the user taps "open in YouTube" | grep every `openExternal`/`Linking.openURL`: each sits in an `onPress` with an explicit "YouTube" label; no `useEffect` redirect | P2 | 🟡 | All calls are tap-only, but bhajans also push external service chips and a channel link as main actions (`src/app/bhajans.tsx:24, 66`) |
| F5.4 | State offline: own recordings play offline; the embed area shows a calm message, not a broken player | Devtools offline → open bhajans | P2 | ❌ | — |
| F5.5 | State free vs paid: embedded bhajans free; downloading our library is a paywall moment (M7, M11) | Walk as free user | P2 | ❌ | — |

### F6 Live aarti at the right time

| ID | Requirement | Verify | P | Status | Evidence (17:40 UTC) |
|---|---|---|---|---|---|
| F6.1 | "अभी आरती" appears on Home while a partner temple's aarti is on | Schedule data per temple (Mahakal bhasma ~04:00, TTD suprabhatam, Somnath aartis) with time zone; set clock to 04:00 IST → button shows; at 14:00 it does not | P2 | ❌ | `src/data/media.ts` has temple sources but no schedules; string absent |
| F6.2 | User can follow one temple | Follow control on the darshan screen; followed id persisted | P2 | ❌ | — |
| F6.3 | Notification for the followed temple at aarti time | `expo-notifications` installed; grep `scheduleNotificationAsync` keyed to the schedule | P2 | ❌ | Not installed |
| F6.4 | Live aarti plays embedded in the app, never via random YouTube channels | Every followed-temple source is an official `channel` embed; `search` sources are not offered as live darshan | P2 | 🟡 | Channel sources embed (`src/app/darshan/[id].tsx:23-24`); `search` sources only open YouTube search (`src/app/darshan/[id].tsx:26`, e.g. Mahakal `src/data/media.ts:90`) |
| F6.5 | Times shown in the user's time zone (Anil in New Jersey) | Set city to a US city → aarti time shown in local time | P2 | ❌ | — |
| F6.6 | State offline / not live: shows the next aarti time, not YouTube's "offline" | Open outside aarti time / offline | P2 | ❌ | Relies on YouTube's offline card plus a hint text (`src/lib/i18n.ts:200`) |

### F7 Festival day

| ID | Requirement | Verify | P | Status | Evidence (17:40 UTC) |
|---|---|---|---|---|---|
| F7.1 | Today's festival from the engine drives the mandir theme | Mandir reads today's festival from `src/lib/astro/festivals.ts`; a date override (dev param or env) exists for testing | P2 | 🟡 | Engine exists and is tested (`src/lib/astro/festivals.ts`, `npm test` passes); no theming |
| F7.2 | Diwali: row of diyas, rangoli | Date override to Diwali → screenshot | P2 | ❌ | — |
| F7.3 | Shivratri: night, bel patra | Date override → screenshot | P2 | ❌ | — |
| F7.4 | Janmashtami: midnight, jhula | Date override → screenshot | P2 | ❌ | — |
| F7.5 | Navratri: nine nights, nine colours (colour changes per night) | Override to each of the 9 days → 9 screenshots, 9 colours | P2 | ❌ | — |
| F7.6 | State offline: festival mandir assets bundled | Devtools offline on a festival date | P2 | ❌ | — |

### F8 Paying: see §7 (M1–M15).

## §6 Design language

### General

| ID | Requirement | Verify | P | Status | Evidence (17:40 UTC) |
|---|---|---|---|---|---|
| D1 | Photographic and lamplit: brass, marigold, petals, cloth, marble, wood; warm low light | grep `LinearGradient\|Mandala\|DeityArt` in mandir files returns 0; screenshot review | P0 | ❌ | Home hero is a `LinearGradient` + `Mandala` (`src/app/(tabs)/index.tsx:46-49`) |
| D2 | The only glows are flames | grep glow overlays / `shadowColor` glows in mandir files; only the flame has a glow | P0 | ❌ | Full-screen yellow glow overlay on completion (`src/app/epuja/[deityId].tsx:84`) |
| D3 | Deity images are devotional art people believe in (Ravi Varma PD, temple photos with permission, commissioned); never vector, cartoon or a letter in a circle | Each deity in `src/data/deities.ts` has an image with source/licence; files under `assets/` | P0 | ❌ | No image field in `src/data/deities.ts`; `DeityArt` draws the deity's letter (`src/components/Art.tsx:94-105`) |
| D4 | Stand-in assets are marked `placeholder` in `src/data/visuals.ts` (SCHEDULE.md) | File exists; every stand-in entry has `placeholder: true` | P0 | ❌ | `src/data/visuals.ts` does not exist |
| D5 | Text budget: ≤ 7 words on a primary screen besides the deity name (Home, first open, ashirvad, bad-day chooser) | Count words in screenshots of each primary screen, Hindi and English | P0 | ❌ | Home has dozens of labels (greeting, date, tithi, 3 stats, 4 bubbles, card titles, festivals, puja) |
| D6 | Each object gets one word | Tray labels are single words in both languages | P0 | 🟡 | e-puja labels are one word (`src/lib/i18n.ts:152-155`) but "आरती" labels the diya, and there is no shankh/pranam |
| D7 | Details open on tap (no inline detail on primary screens) | Walk Home: info appears only after a tap | P0 | ❌ | Home shows panchang details inline |
| D8 | Devanagari first: Tiro Devanagari Hindi for shlokas/titles, Mukta for UI | Fonts loaded in `src/app/_layout.tsx`; shloka/title text uses `F.display` | P0 | ✅ | `src/app/_layout.tsx:1-2, 45`; `src/theme.ts:31-35` |
| D9 | Body ≥ 17 px, labels ≥ 14 px | grep `size={9..13}` in mandir files and secondary screens returns 0 | P0 (Home) / P1 | ❌ | 124 `Txt` sizes ≤ 13 across `src/` (8 in `src/app/(tabs)/index.tsx`, 11 in `src/app/player.tsx`) |
| D10 | Hindi and English both render; 130 % text does not break the tray or clip labels | Screenshots: Hindi + English, font scale 1.0 and 1.3, at 360 × 640 | P0 | 🟡 | Bilingual strings in `src/lib/i18n.ts`; no 130 % screenshots |
| D11 | Motion is physical and slow: petals settle, flame flickers, bell sways | Screen-record of each object | P0 | 🟡 | Bell sway and petal fall exist on emoji; no settle, no flicker (`src/app/epuja/[deityId].tsx:47-59`) |
| D12 | One ease curve | grep `Easing.` in mandir files: one shared exported curve | P0 | ❌ | Three curves in e-puja: `in(quad)`, `linear`, `out(back)` (`src/app/epuja/[deityId].tsx:49, 54, 62`) |
| D13 | Reduced-motion version for each animation | grep `useReducedMotion` (Reanimated) or `AccessibilityInfo.isReduceMotionEnabled` in mandir files; toggle OS setting → no falling/orbit motion | P0 | ❌ | No reduced-motion handling in `src/` |
| D14 | Touch targets ≥ 48 dp | Every `Pressable` in mandir files ≥ 48 × 48 (or with `hitSlop` reaching 48); inspect in web devtools | P0 | 🟡 | `Button` 52 high, e-puja object 62 (`src/components/ui.tsx:212`, `src/app/epuja/[deityId].tsx:224`); `IconBtn` 40 + `hitSlop` 8 (`src/components/ui.tsx:39, 208`); onboarding "skip" is text-only with `hitSlop` 10 |
| D15 | Tray within thumb reach on 360 × 640 | Screenshot at 360 × 640: all 6 objects in the bottom third, none clipped | P0 | ❌ | — |
| D16 | Contrast WCAG AA; text on photos always on a solid strip | Check contrast of every label; any text over a photo has an opaque backing | P0 | 🟡 | E-puja panel is solid (`src/app/epuja/[deityId].tsx:218`) but the deity name pill is translucent `rgba(0,0,0,0.35)` over art (`:217`) and Home text sits on a gradient |
| D17 | Screenshots at 390 × 844 and 360 × 640, Hindi and English, normal and 130 % text (§9.2) | Screenshot set committed or attached for every screen | P0 | ❌ | None in repo |

### Sound per object (recorded, not synthesized)

| ID | Requirement | Verify | P | Status | Evidence (17:40 UTC) |
|---|---|---|---|---|---|
| D18 | Diya: match strike / diya sound on light | Asset in `assets/audio/`; grep `useAudioPlayer`/`createAudioPlayer` + `.play()` in the diya handler | P0 | ❌ | No asset |
| D19 | Phool: petals sound | As above, in the phool handler | P0 | ❌ | No asset |
| D20 | Ghanti: real temple bell (3 strikes recording) | `bell.m4a` (or new recording) played in the ghanti handler | P0 | 🟡 | `assets/audio/bell.m4a` exists but is used only in meditation (`src/app/meditation/session.tsx:35`); e-puja bell is silent |
| D21 | Aarti: one full aarti recording we own | Played during the aarti drag (F2.6) | P0 | ❌ | No asset |
| D22 | Shankh: recording, plays while held | Played/stopped on press in/out (F2.7) | P0 | ❌ | No asset |
| D23 | Singing bowl (bad-day worry ritual, ashirvad linger) | Asset present and played in the worry ritual | P1 | ❌ | No asset |
| D24 | Sound on by default only inside the mandir and only after a tap | grep: no `.play()` inside a mount-only `useEffect` anywhere; no `autoplay=1` in `src/components/embedSrc.ts`; sounds start only from ritual handlers | P0 | ✅ | No mount-time playback; embed params have no autoplay (`src/components/embedSrc.ts:13`). Note: `mediaPlaybackRequiresUserAction={false}` in `src/components/YouTubeEmbed.tsx:35` would allow autoplay if a param is added; recheck |

### Haptics per object (grep `expo-haptics` calls in each ritual component)

| ID | Requirement | Verify | P | Status | Evidence (17:40 UTC) |
|---|---|---|---|---|---|
| D25 | Diya: light tick | Diya handler calls `Haptics.impactAsync(Light)` or `selectionAsync` | P0 | 🟡 | Every e-puja offering uses one generic `Medium` impact (`src/app/epuja/[deityId].tsx:24-26, 46`) |
| D26 | Bell: heavy, then 3 decaying pulses | Ghanti handler: `Heavy` then 3 timed pulses of decreasing strength (e.g. Medium → Light → Soft) | P0 | 🟡 | `Medium` on tap + one `Heavy` at 220 ms, no decay (`src/app/epuja/[deityId].tsx:46, 60`) |
| D27 | Aarti: tick each completed circle | Aarti pan handler fires a haptic each time accumulated angle passes 2π | P0 | ❌ | — |
| D28 | Shankh: rumble for as long as held | Repeating haptic (interval) started on press-in, cleared on press-out | P0 | ❌ | — |
| D29 | Pranam: success | `Haptics.notificationAsync(Success)` when pranam completes | P0 | ❌ | — |
| D30 | Singing bowl: long soft pulses | Repeating soft impacts in the worry ritual | P1 | ❌ | — |
| D31 | Mala bead tick (japa) | `selectionAsync` per bead, success at mala end | P1 | ✅ | `src/app/japa.tsx:35-36` |
| D32 | Haptics are safe on web (guarded or caught) | Each call wrapped in a `Platform.OS !== 'web'` check or `.catch` | P0 | ✅ | `src/app/epuja/[deityId].tsx:24-26`; `src/app/japa.tsx:35-36` use `.catch` |

## §7 What they pay for

| ID | Requirement | Verify | P | Status | Evidence (17:40 UTC) |
|---|---|---|---|---|---|
| M1 | Free forever: one-deity mandir with full puja, panchang, festivals, live darshan of followed temple, japa, bad-day rituals, embedded bhajans; none gated | Walk each as a free user; grep paywall on these routes returns 0 | P2 | 🟡 | All current features are ungated; bad-day and "followed temple" do not exist yet |
| M2 | Mandir Plus price: ₹99/mo or ₹499/yr in India; $2.99/mo or $19.99/yr abroad | grep prices in a pricing data file; set a US city/locale → paywall shows $ | P2 | ❌ | Only `formatINR` (`src/lib/i18n.ts`, used in `src/app/puja/*`) |
| M3 | UPI Autopay offered in India | Paywall screenshot shows UPI Autopay | P2 | ❌ | — |
| M4 | Plus: up to 11 deities and own photos (free = 1) | Limit constants 1 / 11 in code; adding a 12th is refused | P2 | ❌ | — |
| M5 | Plus: premium mandir frames (real temple sanctums) | Frames flagged premium in data; locked for free users | P2 | ❌ | — |
| M6 | Plus: akhand jyoti, lamp lit 24 × 7 for 40 days with a daily check | Store has start date + 40-day counter + daily check; UI shows day N/40 | P2 | ❌ | Only a streak level name (`src/lib/store.tsx:70`) |
| M7 | Plus: full offline bhajan library of our recordings | Download action stores files locally; plays offline | P2 | ❌ | — |
| M8 | Plus: family, 5 phones, shared puja | Family invite flow and shared state (needs backend) | P2 | ❌ | — |
| M9 | No ads ever | `package.json` has no ad SDK; grep `ads\|AdMob` in `src/` returns 0 | P2 | ✅ | No ad SDK in `package.json` |
| M10 | Seva (later): puja at partner temples with name and gotra, video proof in 48 h | Existing booking flow kept, clearly marked as later/pilot; no fake fulfilment promise | P2 | 🟡 | Booking collects names + gotra (`src/app/puja/checkout.tsx`); no payment provider, no video proof |
| M11 | Paywall only at: 2nd deity, premium frame, akhand jyoti, bhajan download | grep paywall entry points: exactly these 4 | P2 | ❌ | No paywall |
| M12 | Never before day 3 | Store keeps a first-open date; paywall checks `now ≥ firstOpen + 3 days`; clock override test | P2 | ❌ | No first-open date in store |
| M13 | Never in the middle of a puja | Paywall cannot open while a ritual is in progress | P2 | ✅ (vacuous) | No paywall |
| M14 | No fake counters, no "only 2 left", no guilt (2023 dark-pattern rules) | grep `only\|left\|बचे\|hurry\|जल्दी\|limited` in paywall and copy files returns 0 | P2 | ✅ (vacuous) | No such copy in `src/` |
| M15 | After three mornings, paying is the obvious next step, not a wall | Persona walk (Rohit, Sneha, Anil) by agent B over a simulated day 1–3 | P2 | ❌ | — |

## §8 Do not (negative checks)

| ID | Requirement | Verify | P | Status | Evidence (17:40 UTC) |
|---|---|---|---|---|---|
| N1 | No dashboard home, no grid of equal shortcut tiles first, no rows of stat cards | Home screenshot; grep `flexWrap` / tile grids / stat rows in the Home route | P0 | ❌ | Stat row + bubble row + cards (`src/app/(tabs)/index.tsx:76-180`); 3-column tile grid in `src/app/(tabs)/bhakti.tsx:78-90, 172-174` |
| N2 | No flat line icons for ritual objects | grep `Ionicons\|<Icon` in tray/object files returns 0 | P0 | ❌ | `src/app/epuja/[deityId].tsx:15-20` |
| N3 | No emoji | grep emoji code points (e.g. `🪔\|🌸\|🔔\|🍯\|🌼\|🙏`) in `src/app` and `src/components` returns 0 | P0 | ❌ | `src/app/(tabs)/index.tsx:53`, `src/app/onboarding.tsx:43`, `src/app/epuja/[deityId].tsx:22, 119, 131, 144, 185`, `src/app/profile.tsx:19, 53`, `src/app/meditation/session.tsx:154` |
| N4 | No cartoon deities | Review every deity asset | P0 | ✅ (vacuous) | No deity image assets exist |
| N5 | No gradient + mandala + letter placeholders on Home (or anywhere in production) | grep `DeityArt\|Mandala` in the Home route and mandir files returns 0; Home screenshot shows no letter-in-gradient | P0 | ❌ | `src/app/(tabs)/index.tsx:6, 48, 136, 219`; `src/components/Art.tsx` |
| N6 | No purple-blue gradients, glassmorphism, neon, sparkle effects | grep purple/blue hex in gradient colour arrays; grep `GlassView\|BlurView`; screenshot review | P1 | ❌ | Purple-blue meditation covers `src/data/meditations.ts:65, 138` (`#1E4E8C → #5A4B9E`, `#4A2C7A → #23315F`); blue deity gradients `src/data/deities.ts:40, 53`; `expo-glass-effect` installed but unused |
| N7 | No small grey "eyebrow" labels above headings; no capital letter-spaced tags | grep `letterSpacing\|textTransform` and small labels placed above titles on Home/mandir | P0 | ❌ | "आज की ई-पूजा" tag above the e-puja title (`src/app/(tabs)/index.tsx:138-145`); profile "streak" small label above the count (`src/app/profile.tsx:43-46`) |
| N8 | No paragraphs on primary screens; no tutorials made of text | Screenshots of Home / first open; grep body strings used there | P0 | ❌ | Onboarding is 4 text slides (`src/app/onboarding.tsx:19-24, 119-124`); Home reminder card body (`src/app/(tabs)/index.tsx:166-168`) |
| N9 | No auto-redirect to YouTube | grep `openExternal\|Linking.openURL\|WebBrowser.open`: every call is inside an `onPress`; none inside `useEffect` or on load | P0 | ✅ | All calls are tap handlers (`src/app/bhajans.tsx:24, 66`, `src/app/darshan/[id].tsx:26, 64, 65`, `src/app/player.tsx:201`); embed only opens links the user taps (`src/components/YouTubeEmbed.tsx:38-43`) |
| N10 | No sending people out to YouTube by default (the primary action stays in-app) | On bhajans and live darshan, the main action plays in-app; "open in YouTube" is secondary | P2 | 🟡 | Darshan `search` sources show only an "open in YouTube" poster (`src/app/darshan/[id].tsx:25-34`); bhajans footer links out (`src/app/bhajans.tsx:24`) |
| N11 | No streak shaming, no "you broke your streak" | grep `broke\|टूट\|lost\|missed` in strings returns 0 | P0 | ✅ | None in `src/lib/i18n.ts` |
| N12 | The diya dims kindly after missed days, and one puja relights it | Store a last-puja date; diya brightness falls with days missed; one puja restores full flame (screenshots day 0 / day 3 / after puja) | P0 | ❌ | Streak silently resets to 1 (`src/lib/store.tsx:120-123`); no dimming |
| N13 | No auto-playing sound outside the mandir | Same check as D24, applied to every non-mandir route | P0 | ✅ | No mount-time playback found |
| N14 | No notifications after 21:00 except a festival the user chose | Scheduler clamps hour < 21 unless type = chosen festival | P2 | ✅ (vacuous) | No notification code (`expo-notifications` not installed) |
| N15 | No invented claims ("this mantra cures…") | Read every benefit/claim string; none promises outcomes | P1 | 🟡 | Puja "benefits" read as promises: "Protection from illness and fear", "Freedom from debt", "Relief during Sade Sati" (`src/data/pujas.ts:40, 68, 82`) |
| N16 | No fake reviews or user counts | grep `rating\|★\|⭐\|users\|लाख` in `src/` returns 0 | P0 | ✅ | None found |

## §11 Order to build and ship gates

| ID | Requirement | Verify | P | Status | Evidence (17:40 UTC) |
|---|---|---|---|---|---|
| O1 | §11.1 done: every P0 line above is ✅ | This checklist | P0 | ❌ | See summary |
| O2 | §11.2 bad-day flow done (F4.*) | This checklist | P1 | ❌ | — |
| O3 | §11.3 swipe-up drawer + restyled secondary screens (C10, C11, D9, N6) | This checklist | P1 | ❌ | — |
| O4 | §11.4 my mandir + paywall moments (F3.*, M*) | This checklist | P2 | ❌ | — |
| O5 | §11.5 bhajan inside mandir + live aarti (F5.*, F6.*) | This checklist | P2 | ❌ | — |
| O6 | §11.6 festival-day mandirs (F7.*) | This checklist | P2 | ❌ | — |
| O7 | Build order respected: no P2 work lands while P0 lines are open | `git log --stat` after each checkpoint | P0 | ✅ | No redesign commits yet |
| O8 | Engine kept: panchang, festivals, audio pipeline, player, pronunciation, japa, meditation timing, live darshan, content/ | Files still present: `src/lib/astro/*`, `src/lib/player.tsx`, `src/lib/translit.ts`, `src/app/japa.tsx`, `src/app/meditation/*`, `src/app/darshan/*`, `content/`; `npm test` passes | P0 | ✅ | All present; `npm test` exit 0 |
| O9 | Typecheck, lint, tests pass | `npx tsc --noEmit`, `npx expo lint` (or `npx eslint .`), `npm test` all exit 0 | P0 | ✅ | All exit 0 at 17:44 UTC (baseline, before the redesign) |
| O10 | Both exports pass (§9.4) | `npx expo export -p web` and `npx expo export -p ios` (or android) exit 0 | P0 | ❌ | Not run in this pass (writes `dist/`); re-run at checkpoint |
| O11 | SCHEDULE.md status table updated with "where" file paths | Read `docs/SCHEDULE.md` status table | P0 | ❌ | All 6 rows "not started" |

---

## First-pass summary (17:45 UTC, `src/` = commit `079433b`)

Counts by status and priority (154 lines). A "(vacuous)" ✅ is counted as ✅; of the 13 P0 ✅, 2 are vacuous (F1.10, N4) and 3 are baseline gates (O7–O9), not new features:

| Priority | ✅ | 🟡 | ❌ | Total |
|---|---|---|---|---|
| P0 | 13 | 16 | 55 | 84 |
| P1 | 2 | 2 | 14 | 18 |
| P2 | 4 | 8 | 40 | 52 |

The redesign had not reached `src/` at the time of this pass. The nearest existing piece is the e-puja screen (`src/app/epuja/[deityId].tsx`), whose tap-to-offer flow, petal fall, bell sway and two haptics are the only partial P0 ritual work. It uses emoji, Ionicons and a generated background, so it fails N2, N3 and N5 as it stands.

Most important missing P0 items:

1. C1/C2/N1/N5: Home is still the dashboard with gradient + mandala + letter art; there is no full-screen deity mandir.
2. F1.1–F1.5/T1: first open runs text onboarding; there is no "अपने भगवान चुनिए" picker and no "मेरी तस्वीर" (`expo-image-picker` not installed).
3. C3/C4/F2.4–F2.9: no 6-object tray with photographed objects; aarti drag, shankh hold and pranam are missing.
4. D18–D22/D25–D29: per-object sound and haptics. Only `bell.m4a` exists, and the e-puja bell is silent; haptics are one generic Medium impact plus one Heavy.
5. D3/D4: no real deity art and no `src/data/visuals.ts` placeholder registry. C8/C9: the ashirvad has no shloka, meaning or tithi, and can't be shared as an image.
