#!/usr/bin/env bash
# Rebuild the cloning reference from the founder's own Vakratunda recording (content/audio, licence: owned).
# Demucs separates the voice from the tanpura; one 10 s chant cycle becomes the reference.
# A plain 15-20 s spoken Hindi recording would clone better: save it as channels/voice/ref_founder.wav.
set -euo pipefail
PY=${TTS_PYTHON:-python3}
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
"$PY" -m demucs --two-stems=vocals -n htdemucs -o "$tmp" ../content/audio/vakratunda.mp3
ffmpeg -loglevel error -y -i "$tmp/htdemucs/vakratunda/vocals.wav" -ss 3.1 -to 13.4 \
  -af "highpass=f=80,loudnorm=I=-18:TP=-2" -ac 1 -ar 24000 voice/ref_founder.wav
echo "wrote channels/voice/ref_founder.wav"
