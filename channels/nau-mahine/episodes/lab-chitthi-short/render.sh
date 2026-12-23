#!/usr/bin/env bash
# Render lab-chitthi-short end to end. All timing lives in script.json; after retiming it, just run this again.
#   ./render.sh            -> out/nau-mahine-lab-chitthi-short-final.mp4    (picture + music/foley, -14 LUFS)
#                             out/nau-mahine-lab-chitthi-short-noaudio.mp4  (same picture, no audio track)
#                             out/contact_sheet.jpg
#   ./render.sh --stills 0,2,5   -> out/stills/*.png only
set -euo pipefail
EP="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$EP/../../../.." && pwd)"
PY="${TTS_PYTHON:-/home/user/tts-venv/bin/python}"
NAME=nau-mahine-lab-chitthi-short
mkdir -p "$EP/out"

# the engine reads the duration from timeline.json and wants a voice track: derive both from script.json
"$PY" - "$EP" <<'EOF'
import json, sys, wave
ep = sys.argv[1]
d = float(json.load(open(f"{ep}/script.json", encoding="utf-8"))["duration"])
json.dump({"duration": d, "beats": [{"i": 0, "start": 0, "end": d, "words": []}]}, open(f"{ep}/out/timeline.json", "w"))
w = wave.open(f"{ep}/out/voice.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000)
w.writeframes(b"\0\0" * int(24000 * d)); w.close()
EOF

if [[ "${1:-}" == "--stills" ]]; then
  node "$ROOT/channels/tools/build.mjs" "$EP" --stills "$2"
  exit 0
fi

node "$ROOT/channels/tools/build.mjs" "$EP"                       # frames -> out/$NAME.mp4 (placeholder audio)
"$PY" "$EP/mix.py"                                                # out/final_mix.wav, out/final_master.wav
ffmpeg -y -loglevel error -i "$EP/out/$NAME.mp4" -i "$EP/out/final_master.wav" -map 0:v -map 1:a -c:v copy \
  -c:a aac -b:a 192k -movflags +faststart -shortest "$EP/out/$NAME-final.mp4"
ffmpeg -y -loglevel error -i "$EP/out/$NAME.mp4" -map 0:v -c:v copy -an -movflags +faststart "$EP/out/$NAME-noaudio.mp4"
rm -f "$EP/out/$NAME.mp4"

# contact sheet: 0, 2, 5, 8, 10, 11, 12, 14, 17 s and the last frame
DUR=$("$PY" -c "import json;print(json.load(open('$EP/script.json'))['duration'])")
TMP="$(mktemp -d)"
i=0
for t in 0 2 5 8 10 11 12 14 17 last; do
  if [[ $t == last ]]; then
    ffmpeg -y -loglevel error -sseof -0.1 -i "$EP/out/$NAME-noaudio.mp4" -update 1 -frames:v 1 "$TMP/$i.png"
    lab="end $DUR s"
  else
    ffmpeg -y -loglevel error -ss "$t" -i "$EP/out/$NAME-noaudio.mp4" -frames:v 1 "$TMP/$i.png"
    lab="$t s"
  fi
  ffmpeg -y -loglevel error -i "$TMP/$i.png" -vf "scale=432:768,drawbox=x=0:y=0:w=150:h=44:color=black@0.6:t=fill,drawtext=text='$lab':x=10:y=8:fontsize=28:fontcolor=white" "$TMP/s$i.png"
  i=$((i+1))
done
ffmpeg -y -loglevel error -i "$TMP/s0.png" -i "$TMP/s1.png" -i "$TMP/s2.png" -i "$TMP/s3.png" -i "$TMP/s4.png" \
  -i "$TMP/s5.png" -i "$TMP/s6.png" -i "$TMP/s7.png" -i "$TMP/s8.png" -i "$TMP/s9.png" \
  -filter_complex "[0][1][2][3][4]hstack=5[a];[5][6][7][8][9]hstack=5[b];[a][b]vstack" -q:v 3 "$EP/out/contact_sheet.jpg"
rm -rf "$TMP"
echo "done: $EP/out/$NAME-final.mp4  $EP/out/$NAME-noaudio.mp4  $EP/out/contact_sheet.jpg"
