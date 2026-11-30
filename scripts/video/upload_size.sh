#!/usr/bin/env bash
# A copy of a finished video small enough for a 10 MB upload limit (B11: the browser tool the lead uploads with).
#   scripts/video/upload_size.sh IN.mp4 OUT.mp4 [MB]     # default 9.3 MB; 1920x1080, two-pass x264, AAC 64k
set -eo pipefail
IN="$1"; OUT="$2"; MB="${3:-9.3}"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
VK=$(awk -v mb="$MB" -v d="$DUR" 'BEGIN { printf "%d", (mb * 8388608 / d - 64000) / 1000 * 0.97 }')
LOG="$(dirname "$OUT")/x264-2pass-$$"
ffmpeg -nostdin -v error -y -i "$IN" -c:v libx264 -preset medium -b:v "${VK}k" -pass 1 -passlogfile "$LOG" -an -f mp4 /dev/null
ffmpeg -nostdin -v error -y -i "$IN" -c:v libx264 -preset medium -b:v "${VK}k" -maxrate "$((VK * 2))k" -bufsize "$((VK * 4))k" -pass 2 -passlogfile "$LOG" \
  -pix_fmt yuv420p -c:a aac -b:a 64k -ar 48000 -movflags +faststart "$OUT"
rm -f "$LOG"*
echo "upload_size: $OUT $(du -h "$OUT" | cut -f1) at ${VK}k video, ${DUR}s"
