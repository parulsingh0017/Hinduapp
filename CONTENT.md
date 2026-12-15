# Adding your own audio

The app ships with a placeholder tanpura drone on every prayer. Real recitations come from `content/`.

## Add one recording

1. Put the file in `content/audio/` (e.g. `vakratunda.m4a`).
2. Create `content/tracks/vakratunda.json` (copy `content/tracks/_example.json`):

   ```json
   {
     "id": "vakratunda",
     "title": { "hi": "वक्रतुण्ड महाकाय", "en": "Vakratunda Mahakaya" },
     "deity": "ganesha",
     "kind": "mantra",
     "lang": "sa",
     "verses": ["वक्रतुण्ड महाकाय\nसूर्यकोटि समप्रभ।\nनिर्विघ्नं कुरु मे देव\nसर्वकार्येषु सर्वदा॥"],
     "audio": "vakratunda.m4a",
     "timings": [0.0, 3.4, 7.1, 10.6],
     "credit": "Pt. Name, Varanasi",
     "license": "owned"
   }
   ```

   Using the `id` of a built-in prayer replaces its placeholder. A new `id` adds a new prayer.
   `kind`: mantra, aarti, chalisa, stotra, ashtottara, bhajan. `lang`: `sa` (Sanskrit) or `hi` (Hindi/Awadhi).
3. Run `npm run content`. It checks the file exists, the deity is known, the line count matches `timings`, and that a `license` is given (non‑commercial licences are rejected).
4. Get `timings` (start second of every line) in the app: More → Studio (dev builds) → pick the track → play → tap as each line starts → Share timings.

Files over 5 MB should go on a CDN (S3, Cloudflare R2, Supabase Storage): put the `https://…` URL in `"audio"` instead of a file name.

## Recording spec

Mono, 44.1 kHz, AAC 96 kbps `.m4a`, about −16 LUFS, 0.3 s of silence at each end. One command with ffmpeg:

```sh
ffmpeg -i raw.wav -af "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,loudnorm=I=-16:TP=-1.5:LRA=11" -ac 1 -ar 44100 -c:a aac -b:a 96k out.m4a
```

## Where recordings can come from

| Source | Rights | Notes |
|---|---|---|
| Record a pandit / vocalist yourself | You own it (get a signed release) | Best option. Short recitations (30 s–2 min each) can be recorded in batches in one session. |
| Commission on a freelance marketplace | Work-for-hire contract | Ask for raw WAV and a written transfer of rights. |
| Indic text-to-speech (for 108‑name lists, Ashtottara) | Per vendor terms | Hindi voices drop the final "a" of Sanskrit words; have every file checked by someone who chants. |
| Stock libraries (royalty‑free mantra chants) | Check "in‑app / app distribution" is allowed | Many stock licences exclude redistribution inside apps. |
| Wikimedia Commons / Internet Archive | CC‑BY / CC0 / public domain only | Few and uneven. CC‑BY needs the credit shown (use `credit`). No NC licences. |
| Labels (T‑Series, Saregama, Times Music…) | Licence deal | Expensive; for famous versions link out instead (Bhajans screen). |

Never rip audio from YouTube or streaming apps: it breaks copyright and the platforms' terms, and app stores remove apps for it.

`npm run verify:media` re-checks the YouTube IDs in `src/data/media.ts` (run it where youtube.com is reachable).
