#!/usr/bin/env bash
# Render worker: takes episode folders one per line from channels/queue.txt, oldest first, and runs
# queue.sh on each. It waits while another queue.sh is running, and idles when the file is empty.
# Append work with: echo nau-mahine/episodes/14-yaad >> channels/queue.txt
cd "$(dirname "$0")/.."
touch queue.txt
while true; do
  if pgrep -f "tools/queue\.sh" >/dev/null; then sleep 20; continue; fi
  ep=$(head -n 1 queue.txt)
  if [ -z "$ep" ]; then sleep 30; continue; fi
  sed -i '1d' queue.txt
  echo "=== worker: $ep ($(date -u +%H:%M))"
  tools/queue.sh "$ep"
done
