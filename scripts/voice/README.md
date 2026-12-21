# Voice tools (run offline, outside the app)

- `tanpura.py SA_HZ SECONDS out.wav`: a synthesised tanpura drone tuned to Sa (Pa, Sa, Sa, low Sa plucks). It's our own sound, with no rights issues.
- `melodize.py "TEXT" out.wav [seed]`:
  1. says a mantra slowly in a cloned voice (Chatterbox Multilingual, MIT licence, Hindi);
  2. splits it into syllables;
  3. moves each syllable onto the melody taken from the founder's own Vakratunda chant (open on re/ga, settle on sa, dip to ni, resolve to sa);
  4. resynthesises it with the WORLD vocoder.

  It needs a reference clip at `voice/ref_her.wav`. Chatterbox adds an inaudible watermark that marks the audio as AI-made; keep it on.

Set up in a separate Python 3.11 environment:

```sh
uv venv --python 3.11 tts-venv
VIRTUAL_ENV=tts-venv uv pip install chatterbox-tts==0.1.7 "setuptools<81" pyworld faster-whisper
```

Mix: put the chant 2–3 s after the tanpura starts, add light reverb (`aecho=0.8:0.6:70|140:0.22|0.12`), and normalise to −16 LUFS.

**Quality note:** real recordings beat both tools. Use the clone for narration and meditation lines, and the melodised chant only where no recording exists. Have someone who chants check the Sanskrit.
