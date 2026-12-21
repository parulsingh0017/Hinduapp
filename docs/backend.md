# Sankalp backend: accounts and usage numbers

**Supabase project:** "Sankalp" in the organisation "Sankalp", region Mumbai (`ap-south-1`), project ref `qulonstghqyqnrjqpibw`.

## How sign-in works
- **First open:** every phone gets a silent **anonymous account**. There's no sign-up screen, so nobody is lost at the door, and every user and every open is still counted.
- **Later, "Save with Google":** this will link the same account to Google, so a streak survives a new phone. It needs a Google Cloud OAuth client; see the end of this page.

## What is stored
| Table | One row per | Contents |
|---|---|---|
| `profiles` | user | language, city, platform, app version, first and last seen |
| `app_events` | action | `app_open`, `diya_lit`, `puja_complete`, `card_shared`, `katha_played`, `track_played`, `meditation_done`, `vrat_reminders_on`, `god_added`, with tiny details (which prayer, which deity) |

**What is never stored:** names, phone numbers, emails, photos or location beyond the city the user picked.

**Who can see what:**
- Each user can only write their own events and can never read anyone's, their own included.
- Founder numbers live in a private `analytics` schema that the app cannot reach.

The rules are in `supabase/migrations/0001_init.sql`.

## Reading your numbers
1. Go to **supabase.com/dashboard**, open project **Sankalp**, then **SQL Editor**.
2. Run any of these:

```sql
-- Every day: active users, opens, diyas lit, cards shared, kathas played
select * from analytics.daily;

-- How many new users came back the next day and a week later
select * from analytics.retention;

-- Total people so far
select count(*) from public.profiles;
```

The number that matters for v1 is **`back_day_7 / new_users`** in `analytics.retention`: out of everyone who installed on a day, how many opened the app again a week later.

## For developers
- The app reads `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from `.env`. Both are public by design.
- Setup follows Expo's SDK 58 guide: `expo-sqlite` keeps the session on the phone, and `supabase-js` handles the client.
- Code: `src/lib/supabase.ts` (client), `src/lib/backend.ts` (silent sign-in, `track()`, the open counter).
- Events are fire-and-forget. When the phone is offline, the app works normally and that event is simply not counted.

## Housekeeping
- **The access token** Claude used to create the project is saved in the cloud environment's network secrets. Delete it from Supabase (Account → Access Tokens) whenever you like; the app doesn't use it.
- **The database password** was generated during setup and is not in the repo. Nothing in the app needs it. Reset it anytime under Project Settings → Database.
- **Adding Google sign-in later:**
  1. In Google Cloud, create an OAuth client.
  2. In Supabase, go to Authentication → Sign In / Providers → Google, and paste the client ID and secret.
  3. In the app, link the anonymous account to it.

## What is counted
Only the Android and iPhone apps sign in and send events. The web preview (the claude.ai link and any GitHub Pages copy) counts nothing, so demo visits never mix into launch numbers. The test accounts made while building were deleted on 21 Dec 2026, so the numbers start at zero.
