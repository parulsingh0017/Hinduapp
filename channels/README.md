# Two explainer channels

| Channel | What it is | Prompt |
|---|---|---|
| **नौ महीने** | Pregnancy, week by week: one wonder inside the womb per reel | [`nau-mahine/PROMPT.md`](nau-mahine/PROMPT.md) |
| **पाँच और पचास** | How AI works, explained twice: once for a 5-year-old, then for a 50-year-old | [`paanch-aur-pachaas/PROMPT.md`](paanch-aur-pachaas/PROMPT.md) |

Each reel is:
- drawn in code on the engine from [doorlessai/explainer-video](https://github.com/doorlessai/explainer-video) (MIT);
- narrated in the founder's cloned voice;
- rendered at 1080×1920.

Nothing is paid for and nothing is published from here.

## Make an episode

```bash
# once: the engine, and a Python 3.11 env for the voice
git clone --depth 1 https://github.com/doorlessai/explainer-video ../explainer-video && (cd ../explainer-video && npm install --ignore-scripts)
uv venv --python 3.11 ~/tts-venv && VIRTUAL_ENV=~/tts-venv uv pip install chatterbox-tts==0.1.7 "setuptools<81" faster-whisper soundfile demucs
TTS_PYTHON=~/tts-venv/bin/python channels/tools/make_ref.sh        # voice reference from the founder's Vakratunda recording

# per episode
~/tts-venv/bin/python channels/tools/narrate.py channels/nau-mahine/episodes/01-ungliyan                        # voice + timeline
node channels/tools/build.mjs channels/nau-mahine/episodes/01-ungliyan --stills 2,10,30                      # look first
node channels/tools/build.mjs channels/nau-mahine/episodes/01-ungliyan                                       # MP4 in out/
```

An episode folder has:
- `script.json`: the beats. Each beat has
  - `text`: what is spoken;
  - `big`: the one big word on screen;
  - `scene`: which picture;
  - `pause` and `sfx`;
  - sources at the top.
- `index.html`: the scenes, each a pure function of time, built on `tools/reel-lib.js`;
- `out/` (not in git): the narration, timeline, stills and MP4.

## About the voice

- **The reference:** it is 10 s of the founder's own Vakratunda chant, separated from the tanpura with Demucs. A plain 15–20 s *spoken* Hindi recording would clone more naturally: save it as `voice/ref_founder.wav` and re-run `narrate.py`; only the voice changes.
- **Model and watermark:** Chatterbox Multilingual (MIT). It adds an inaudible watermark marking the audio as AI-made; leave it on.
- **Checking takes:** Whisper checks every take, and `out/check.json` lists what it heard. Listen to any beat under 0.85.
