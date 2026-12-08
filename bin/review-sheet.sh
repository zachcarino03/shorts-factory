#!/usr/bin/env bash
# What the Director looks at for one video:  bash bin/review-sheet.sh <id>
# Writes videos/<id>/review/director-open.jpg (first 3 s) and director-all.jpg, and prints frozen stretches + loudness.
set -euo pipefail
id="$1"
f="out/$id.mp4"
d="videos/$id/review"
mkdir -p "$d"
ffmpeg -v error -y -t 3 -i "$f" -vf "fps=4,scale=270:-1,tile=6x2" -frames:v 1 "$d/director-open.jpg"
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
rows=$(awk -v t="$dur" 'BEGIN{r=int((t/1.5)/8); if (r*8 < t/1.5) r++; print r}')
ffmpeg -v error -y -i "$f" -vf "fps=1/1.5,scale=216:-1,tile=8x$rows" -frames:v 1 "$d/director-all.jpg"
echo "duration_s: $dur"
echo "--- frozen stretches (1.2 s or longer with almost no motion, captions area ignored):"
ffmpeg -hide_banner -nostats -i "$f" -vf "crop=iw:ih*0.6:0:0,freezedetect=n=0.003:d=1.2" -an -f null - 2>&1 \
  | grep -o "freeze_\(start\|duration\): [0-9.]*" || echo "none"
echo "--- loudness:"
ffmpeg -hide_banner -nostats -i "$f" -vn -af ebur128 -f null - 2>&1 | grep -E "^\s+(I|LRA):" | tail -2
