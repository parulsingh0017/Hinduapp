# बर्बरीक: कृष्ण ने सिर क्यों माँगा?

Barbarik in the shadow-puppet style of the Nachiketa reel (branch `claude/determined-bohr-xac9tq`,
`content/stories/nachiketa`): leather puppets in profile, lit from behind the cloth, captions below.

| File | What it is |
|---|---|
| `art.js` | the shadow theatre, copied unchanged from `../nachiketa/art.js` |
| `scenes.js` | this story's puppets (Krishna, Barbarik, the two armies) and scenes, added with `Art.extend` |
| `script.reel-barbarik.json` | the words, one line per breath, `\|` between caption beats |
| `make/voice.py` | Nachiketa's `voice_reel.py`: F5-Hindi from a real voice note, three takes a line, the clearest and liveliest kept, no speed-up |
| `make/build_reel.py` | Nachiketa's mixer, with this story's pauses and sounds (`barbarik()`): no drone, no echo, real CC0 recordings |
| `make/reel.html`, `make/render_reel.mjs` | one frame at any second, and the MP4 |

```bash
REF="0.4|10.6|$(cat social-out/voices/rishi.txt)" python make/voice.py social-out/voices/rishi.wav script.reel-barbarik.json <takes>
python make/build_reel.py reel-barbarik <takes>     # audio/reel-barbarik-1.mp3 and story.reel-barbarik.js
node make/render_reel.mjs reel-barbarik             # out/reel-barbarik.mp4 (not committed)
```

Run them from this folder. The voice sample is a real person's and stays out of git.

## The story and its sources

Skanda Purana (Maheshvara Khanda, Kaumarika Khanda) and the Khatu Shyam tradition of Rajasthan: the three arrows,
the peepal test, the vow to fight for the losing side, the gift of his head, and his worship as Khatu Shyam.
Nothing gory is shown: the gift is a rising light, and the head appears only as the shrine shows it.
