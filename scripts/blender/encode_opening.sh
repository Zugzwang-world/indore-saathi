#!/usr/bin/env bash
# The opening shot's frames (blender/opening_shot.py) to an H.264 MP4 for the video (B4 opens with it).
#
#   scripts/blender/encode_opening.sh FRAMES_DIR OUT.mp4
#
# 1920x1080, 24 fps, yuv420p, faststart. Over the picture: "Stylised 3D" in the bottom-right corner for the whole shot
# (B5), "Rajwada, Indore" early on and "Brilliant Convention Centre" at the end, in Avenir Next (the face the Media
# lane's video kit uses), with half-second fades. A 0.4 s fade in from black; no fade out (the edit cuts from it).
set -euo pipefail
FRAMES=${1:?frames dir}
OUT=${2:?out.mp4}
FONT="/System/Library/Fonts/Avenir Next.ttc"
[ -f "$FONT" ] || FONT="/System/Library/Fonts/Helvetica.ttc"
fade() { # visible from $1 to $2 seconds, half-second fades
  echo "if(lt(t,$1),0,if(lt(t,$1+0.5),(t-$1)/0.5,if(lt(t,$2-0.5),1,if(lt(t,$2),($2-t)/0.5,0))))"
}
SH="shadowcolor=black@0.55:shadowx=0:shadowy=3"
# a soft dark gradient along the bottom keeps the white captions readable over the lit facade
VF="[0:v][1:v]overlay=0:H-h:shortest=1,fade=t=in:st=0:d=0.4"
VF="$VF,drawtext=fontfile='$FONT':text='Stylised 3D':fontsize=28:fontcolor=white@0.88:x=w-tw-52:y=h-th-44:$SH"
VF="$VF,drawtext=fontfile='$FONT':text='Rajwada, Indore':fontsize=58:fontcolor=white:alpha='$(fade 0.7 3.9)':x=76:y=h-th-100:$SH"
VF="$VF,drawtext=fontfile='$FONT':text='Brilliant Convention Centre':fontsize=58:fontcolor=white:alpha='$(fade 11.6 99)':x=76:y=h-th-100:$SH"
mkdir -p "$(dirname "$OUT")"
GRAD="color=black:s=1920x360:r=24:d=16,format=rgba,geq=r=0:g=0:b=0:a='255*0.55*pow(Y/H\,1.8)'"
ffmpeg -hide_banner -loglevel error -y -framerate 24 -i "$FRAMES/frame_%04d.jpg" -f lavfi -i "$GRAD" -filter_complex "$VF" \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -r 24 -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration:stream=width,height,codec_name -of compact "$OUT"
ls -la "$OUT"
