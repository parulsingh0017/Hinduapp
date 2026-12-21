#!/usr/bin/env bash
# Narrate and render several episodes one after another: queue.sh <episode dir> ...
cd "$(dirname "$0")/.."
export TQDM_DISABLE=1 HF_HUB_DISABLE_PROGRESS_BARS=1
PY=${TTS_PYTHON:-/home/user/tts-venv/bin/python}
for ep in "$@"; do
  echo "=== $ep"
  "$PY" -u tools/narrate.py "$ep" 2>&1 | grep --line-buffered -E '^\[|done|Error|Traceback'
  node tools/build.mjs "$ep" 2>&1 | tail -2
done
