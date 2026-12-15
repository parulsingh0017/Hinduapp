# Build schedule: brief v1 (mandir)

Brief: `docs/brief-v1-mandir.md`. Times IST, 15–16 Dec 2026.

| Time | What | Who |
|---|---|---|
| 23:10 | Brief written; schedule + checks set up | main |
| 23:10–23:30 | Verification agents start: (A) requirements tracer, (B) design/persona reviewer, (C) asset + monetisation research | agents |
| 23:10–23:45 | Build P0: Home = mandir (full-screen deity, ritual tray: diya, phool, ghanti, aarti, shankh, prasad), sound + haptics per object, ashirvad card, first-open deity picker with "my photo" | main |
| 23:30 | Checkpoint: status of §11 items, push WIP | scheduled |
| 23:45 | Persona review: screenshots, walk flows as 5 personas, scores incl. "looks AI-made", fix worst issue | scheduled |
| 23:45–00:00 | Build P1: मन भारी है (bad-day) flow; swipe-up drawer to everything else | main |
| 00:00 | Completeness check vs brief (fallback if credits ran out) | scheduled |
| 00:00–00:30 | Build P2: my mandir (own photos, frames, multiple deities) + paywall moments; bhajan inside mandir | main |
| 00:30 | Rewrite brief → v2 from the review; build what's left; report | scheduled |

## Status (§11 build order)

| # | Item | Status | Where |
|---|---|---|---|
| 1 | Home = mandir, ritual tray, sound/haptics, ashirvad, first-open picker + my photo | built (shankh pending a recording) | src/app/(tabs)/index.tsx, src/components/mandir/*, src/app/gods.tsx, src/lib/sfx.ts |
| 2 | Bad-day flow (मन भारी है) | built | src/app/man.tsx |
| 3 | Swipe-up drawer; restyle secondary screens | drawer built; secondary screens still old style | src/components/mandir/MoreSheet.tsx |
| 4 | My mandir (own photos, frames, many deities) + paywall moments | own photo + change + add-gated-by-Plus built; frames not built; payments not wired | src/app/gods.tsx, src/app/plus.tsx |
| 5 | Bhajan inside mandir; live aarti at the right time | bhajan panel built (own recordings play with lyrics; famous versions embed when a verified video exists, else open the listener's app); live aarti timing not built | src/components/mandir/BhajanLayer.tsx |
| 6 | Festival-day mandirs | not started | |

## Blocked on the founder (visuals and sounds)

See brief §10. Until real assets arrive the build uses the best stand-ins we can make ourselves, marked `placeholder` in `src/data/visuals.ts` so they are easy to swap.

## Real assets now in the app (from research agent C)

- 8 public-domain Raja Ravi Varma / Ravi Varma Press deity paintings: assets/deities/
- 4 CC0 Freesound recordings (temple bell, singing bowl, puja ghanta, brass bell): assets/sfx/
- Licences per file: assets/CREDITS.md. Deities without real art (Vishnu, Durga, Surya, Shani) are not offered in the mandir.

## 00:00 completeness check (brief v1 line by line)

Checks at 00:00: `tsc --noEmit` ✅ · `expo lint` ✅ · `npm test` ✅ · web export ✅ · android export ✅. Verified on web at 390×844 and 360×640 (Playwright, no page errors). Haptics are wired but untested on a device.

| Brief | Item | State | Evidence |
|---|---|---|---|
| §3 | Home is the mandir: full-screen deity, lamplit | ✅ | `src/app/(tabs)/index.tsx` (vignette, warm light grows when diya lit) |
| §3 | Ritual tray, fixed position, next step glows | ✅ | `TrayItem` + `Glow` in index.tsx; `useMandir.nextOffering` |
| §3 | Swipe sideways to change God; weekday deity suggested | ✅ / 🟡 | PanResponder swipe in index.tsx; weekday shown as "आज का दिन" in `gods.tsx`, but not offered *in* the mandir on its day |
| §3 | Ashirvad card, shareable | 🟡 | `BlessingCard` shares text; not yet an image card with tithi/diya level |
| §3 | Everything else one swipe up | 🟡 | `MoreSheet.tsx` opens on tap of the handle; no drag-up gesture |
| §5.1 | First open ≤20 s, no login, deity row + my photo | ✅ | `gods.tsx`, root redirect in `_layout.tsx`. No voice prompt yet |
| §5.2 | Diya tap → flame + light haptic | ✅ | `Flame`/`Diya` in `components/mandir/objects.tsx`, `feel.diya` |
| §5.2 | Phool → petals fall with gravity, settle at feet | ✅ | `Petals.tsx` |
| §5.2 | Ghanti → real bell + heavy-then-decay haptic | ✅ | `feel.bell`, `assets/sfx/ghanti.m4a` (CC0) |
| §5.2 | Aarti drag circles, tick per circle, flame offset above thumb; tap = auto | ✅ | `AartiLayer` in index.tsx |
| §5.2 | Shankh hold to blow | ❌ | No CC0 shankh recording; needs a recording (brief §10.4) |
| §5.2 | Prasad | ❌ | Not built |
| §5.2 | Pranam hold → ashirvad | ✅ | `PranamItem` (900 ms hold) |
| §5.3 | Own photo, crop, kept on device | ✅ | `gods.tsx` (ImagePicker crop 3:4, copied to documents) |
| §5.3 | Mandir frames (wood/marble/sanctum) | ❌ | Needs frame photographs |
| §5.3 | More deities (paid) | ✅ | `gods.tsx` add → `/plus` unless `mandir.plus` |
| §5.3 | Reminder time | ❌ | Old reminder toggle only; no notifications sent |
| §5.4 | Bad day: feelings by picture → 3-min ritual → blessing | ✅ | `src/app/man.tsx` (bowl, 3 breaths, mantra ×3 with bell, promise, share) |
| §5.5 | Bhajan inside the mandir (deity stays on screen) | ✅ (00:15) | `BhajanLayer.tsx`; "भजन सुनें" under the tray |
| §5.6 | Live aarti at the right time | ❌ | Darshan list exists (`darshan/`), no aarti schedule |
| §5.7 | Festival-day mandir | ❌ | Panchang knows dates; no mandir transformation |
| §5.8 / §7 | Paywall moments; honest pricing; never mid-puja | 🟡 | `plus.tsx` (₹499/yr, ₹99/mo; $29.99/$4.99 abroad by timezone). Payments not wired; akhand jyoti / family / offline not built |
| §6 | Real devotional art, no letter placeholders on Home | ✅ | 8 Ravi Varma works in `assets/deities`; deities without art hidden. Old screens still use letter placeholders |
| §6 | Ritual objects photographic | 🟡 | Drawn brass/flame stand-ins; photos requested |
| §6 | Text budget ≤7 words on primary screen | ✅ | Home: name, day·tithi, 5 one-word labels, 2 pills |
| §6 | ≥48 dp targets | ✅ | Tray discs 58, pills 40 + hitSlop 6, buttons ≥44 |
| §6 | Reduced-motion variants | ❌ | Not built |
| §8 | No dashboard home, no emoji, no gradient+letter, no streak shaming | ✅ on Home / ❌ on secondary screens | Secondary screens (panchang, prayers, deities, wallpapers, e-puja) still the old template |
| §11.3 | Restyle secondary screens | ❌ | Not started |

**Next, in order:** (1) fix the worst problem from the 23:45 persona review; (2) bhajan inside the mandir; (3) shareable ashirvad image; (4) live aarti timing; (5) restyle prayers/bhajans list to the dark mandir language.

## 00:30: brief v2 and what was built

Brief rewritten as `docs/brief-v2-mandir.md` from the 23:45 review. Built in this pass:

| Item | State | Where |
|---|---|---|
| Review fixes: feet + ledge, gravity petals, tap-to-pranam, aarti strip, honest Plus, city from time zone, bookings removed | ✅ | commit 10be9d5 |
| Sankalp: 40-day wish taken after first pranam, shown under the God's name, counts days of pranam | ✅ | `index.tsx` BlessingCard, `useMandir.ts` (WISHES, SANKALP_DAYS), store `sankalp` |
| Lamp grows with days: clay → brass (7) → silver (21) → gold (40), never reset | ✅ | `objects.tsx` Diya `tone`, `useMandir.ts` LAMP_LEVELS |
| Pranam accessibility action; header pills 48 dp; reduced-motion petals | ✅ | `index.tsx` |
| Plus leads with akhand jyoti; button says "coming soon · register interest" | ✅ | `plus.tsx` (akhand jyoti itself not built) |
| Shareable blessing image | ❌ | needs react-native-view-shot + expo-sharing |
| Restyle / seal secondary screens | ❌ | still old template behind "दर्शन · पंचांग · और" |
| Live aarti timing, festival mandir | ❌ | |
| Seva (sankalp puja at a partner temple) | ❌ | operations first: needs a signed temple |
