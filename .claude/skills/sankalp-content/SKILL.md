---
name: sankalp-content
description: >-
  Make social posts (Instagram/YouTube Shorts cards, captions, voiceover
  scripts) for the Sankalp app from its own panchang engine. Use for "make
  today's post", "content for this week", "panchang post", "Rahu kaal post",
  "festival post", "rashifal post", "write a hook", "reel script", or any
  request for devotional social content for the app.
---

# sankalp-content

Faceless devotional content whose every time and name is computed, not copied. Devotional feeds
are full of made-up muhurats and fear bait. Ours are correct for a named city and point back to the
app for everyone else's city. That gap is the whole strategy: **every post shows a true number and
ends with "your city's exact time is in the app."**

## The pipeline

```bash
npm run social -- --date 2026-12-21 --city delhi            # one day
npm run social -- --date 2026-12-21 --days 7                # a week, one folder per day
npm run social -- --city new-york --cities new-york,toronto,london,san-francisco   # diaspora
npm run social:hook -- "hook one" "hook two"                # score hooks (Hindi, Hinglish, English)
```

Output goes to `social-out/<date>-<city>/` (git-ignored):

- `facts.json`: every number the post may use, flat and human-checkable
- `post.md`: ranked hooks, a timed Hindi voiceover with `[ON SCREEN]` beats, Hindi and English captions, a rashifal caption, and the pre-post checklist
- `cards/*.png`: 1080×1920 cards in brand colours and fonts, inside Instagram's safe area
  1. panchang, 2. Rahu kaal by city, 3. festival (when one is today or within 3 days), 4. rashifal

PNGs need Playwright. Without it the HTML cards are still written; open them at 1080×1920.

## How to run a request

1. **Ask only what you cannot default:** the date range (default: tomorrow, so it can go out at
   dawn), the main city (default Delhi), and whether the audience is India or diaspora (diaspora:
   pass their cities, since times and even festival dates move with the place).
2. Read `voice.md` in this folder if it has been filled in. If it is still the template, write in
   the plain, warm, Hindi-first register of the app (`src/lib/i18n.ts`) and say that you did.
3. Run `npm run social`. Read `facts.json` and `post.md`, and look at every card PNG before showing it.
4. **Rewrite the drafts in the brand's voice.** The drafts are deliberately plain. Write five hooks
   of your own, run them with the generated ones through `npm run social:hook`, and show the top two
   with their panels. Never hand over a single hook.
5. Hand back: the cards, the two hooks, the caption (Hindi first, English below), the voiceover,
   and the open checklist items.
6. End every run with: **ship it, or change it?** Nothing here publishes.

## Rules that are not optional

- **Every time, date and name comes from `facts.json`.** If a line needs a fact that is not there,
  extend `scripts/social/facts.ts` to compute it, or write the line without it. Never estimate a
  muhurat, never copy one from another page.
- **Always name the city the times are for.** A time without a place is wrong for most viewers.
- **No lucky numbers, lucky colours or gemstones.** The engine has no basis for them
  (`luckyNumber` in `rashifal.ts` is arithmetic on the date), so they stay out of public posts.
- **No fear claims.** "Warna barbaad ho jaoge", "kangaal", "anarth": the panchang says when, not
  what will befall you. `social:hook` flags these as DON'T POST. Stakes are fine when they are
  true: "start nothing new in Rahu kaal", "do parana before Dwadashi ends".
- **A file ending `-CHECK-DATE` is not ready to post.** It is a kshaya Ekadashi (its tithi
  touches no sunrise): the date given is the Smarta one, and Vaishnava calendars fast the next day.
  Name the tradition or give both dates. Other kshaya festivals sit on the day the tithi falls in,
  which matches Drik Panchang. Diwali, Janmashtami, Maha Shivaratri, Karwa Chauth and Holika Dahan
  still deserve a check against one published calendar: printed calendars disagree by a day.
- **Rashifal is Chandra gochar, and the caption says so.** It is the house the transiting Moon is
  in from the reader's Moon sign. Do not dress it up as a personal prediction.
- **Deity images:** the cards are typographic on purpose. Most photos in `assets/photos` are
  CC BY-SA, which would make the card itself share-alike. Use one only with its credit line, and
  never a temple's or creator's image they have not licensed.

## Formats that fit this app

| format | when | card(s) | why it works |
| --- | --- | --- | --- |
| Aaj ka Panchang | daily, before sunrise | 1 + 2 | Habit. Saves and shares come from people checking it every day |
| Rahu kaal by city | daily, story or carousel | 2 | Each viewer finds their own city, and people send it on to family |
| Festival countdown | 3 days before, 1 day before, on the day | 3 | Searchable, timely, and the exact puja time is what people look for |
| Parana reminder | the morning after Ekadashi | 1 + hook | A true deadline: parana before Dwadashi ends |
| Rashifal | daily or weekly carousel | 4 | Reach, but the lowest trust. Never let it crowd out the others |

A week that a small team can sustain: the panchang every day (automated), one festival or
Ekadashi piece, and one reel with a voiceover. More than that is not a plan anyone keeps up.

## Hooks

The first four seconds decide everything. A good hook here does three things: it names the place
or the tithi, says when, and opens a question the card answers ("kab tak?", "kaunsa samay?").
`social:hook` checks specificity, timeliness, address, stakes, curiosity and brevity, and it reads
Devanagari. It is an uncalibrated heuristic. Once real posts have view counts, compare its
scores against them before trusting it any further.

Borrowed with thanks from the MIT-licensed youtube-agent-skill (Jake Schincariol): the
ship-it gate, weakest-link scoring, and "never invent a number". No code was copied.
