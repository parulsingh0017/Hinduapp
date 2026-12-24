# मौत का जवाब / The boy who asked Death

One story in five parts, about four minutes, from the Katha Upanishad. It plays as a full-screen page with a narrator,
captions and shadow puppets drawn in code. There are two pages on one engine:

| Page | For | Narration |
|---|---|---|
| `hindi.html` | India. Names, yagna and Yamraj as people know them; English subtitles can be switched on | the app's rishi, cloned with F5-Hindi |
| `west.html` | US and Germany. Rewritten for people who know nothing about Hindu stories: Yama is simply "Death" | English: Kokoro. German: the rishi through Chatterbox |

## Why it is built this way
- **No setup.** The Ramappa reel lost half its viewers by 8 s and a third more by 17 s, while the people who reached the story
  stayed (`docs/reels/experiments.csv` on `claude/lucid-ptolemy-d4y34x`). So the first line is the whole mystery.
- **Every part answers one question and opens a bigger one,** and the next part starts by itself.
- **The clue is in plain sight.** The lamp behind the cloth is in every scene and every title card. The last part lifts the
  cloth and shows that it is the answer. That is the reason to watch twice.
- **One choice,** in part 4: would you take Death's offer? The end card remembers it. With no tap it moves on after 14 s.
- **No generated child voice** (house rule). The narrator says Nachiketa's lines; Death is the same voice, lower.

## Files
- `script.json`, `script.west.json`: the words, one line per breath, `|` between caption beats, `v` = the verse it rests on
- `art.js`: the puppets and scenes; a pure function of time, so it can also be rendered frame by frame into reels
- `player.js`, `style.css`: playing, captions, the choice, the end card
- `make/voice_*.py` → `make/build_audio.py` → `make/pages.py`: narration, mix and timeline, then the html

`story.*.js`, `audio/` and the two html files are written by those scripts. Change the script, not them.
To try it locally, use a server that supports byte ranges (Python's `http.server` does not, so seeking fails).

## The A/B reels

`script.reel-a.json` and `script.reel-b.json` are Part 1 as two reels. Only the opening line, its picture and its
title differ; every word after it is the same recording.

    python3 make/build_audio.py reel-a <takes folder>   # takes numbered 1-00 .. 1-09, line by line
    node make/render_reel.mjs reel-a                    # out/reel-a.mp4, 1080x1920, 30 fps (not committed)

`node make/render_reel.mjs hi` (or `en`, `de`) makes the whole story as one film, `out/nachiketa-hi.mp4`: title cards
between the parts, the choice held on screen for five seconds, and the flame's question at the end.

`reel-en` and `reel-de` are Reel 1 in English and German; `reel-a` is the Hindi one. Both pages' Download button offers
those three, served beside the page as `reels/reel-a.mp4`, `reel-en` and `reel-de`. It needs the artifact's `downloads`
capability and stays hidden where that is missing, such as for people outside your organization.

## The newer reel

`script.reel-hindi.json` opens on the father's shout. `make/voice_reel.py` clones the narration from a real voice note
(kept out of git), and `make/build_reel.py` mixes it: no drone, no echo, no time-stretching, real pauses, and the CC0
recordings in `sounds/` only where something happens on screen. Prefer this mix to `build_audio.py` for new reels.
