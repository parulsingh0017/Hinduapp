#!/usr/bin/env bash
# Tile PNG stills side by side for a quick look: sheet.sh out.jpg a.png b.png ...
out=$1; shift; n=$#
f=""; for i in $(seq 0 $((n-1))); do f="$f[$i]scale=270:-1[v$i];"; done
for i in $(seq 0 $((n-1))); do f="$f[v$i]"; done
ffmpeg -loglevel error -y $(for x in "$@"; do echo -i $x; done) -filter_complex "${f}hstack=$n" "$out"
