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
| 5 | Bhajan inside mandir; live aarti at the right time | not started | |
| 6 | Festival-day mandirs | not started | |

## Blocked on the founder (visuals and sounds)

See brief §10. Until real assets arrive the build uses the best stand-ins we can make ourselves, marked `placeholder` in `src/data/visuals.ts` so they are easy to swap.

## Real assets now in the app (from research agent C)

- 8 public-domain Raja Ravi Varma / Ravi Varma Press deity paintings: assets/deities/
- 4 CC0 Freesound recordings (temple bell, singing bowl, puja ghanta, brass bell): assets/sfx/
- Licences per file: assets/CREDITS.md. Deities without real art (Vishnu, Durga, Surya, Shani) are not offered in the mandir.
