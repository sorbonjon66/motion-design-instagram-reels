#!/bin/bash
# extract graded 1080x1920 frames for every src11 clip (mov/mp4, auto-rotated) -> frames/L/<clip>/%05d.jpg
R=$(cd "$(dirname "$0")/.." && pwd)
GRADE="scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,eq=contrast=1.05:saturation=1.07:gamma=0.98,curves=all='0/0.015 0.25/0.235 0.5/0.5 0.78/0.80 1/0.985',colorbalance=rs=0.015:bs=-0.02:rh=0.01:bh=-0.015,unsharp=5:5:0.35"
for f in "$R"/src11/IMG_*.*; do case "$f" in *.wav) continue;; esac; n=$(basename "$f"); n=${n%.*}; n=${n#IMG_}; d="$R/frames/L/$n"; mkdir -p "$d"
  [ -f "$d/00001.jpg" ] || ffmpeg -v error -y -i "$f" -vf "$GRADE" -fps_mode passthrough -q:v 2 "$d/%05d.jpg"; echo "$n $(ls $d | wc -l)"; done
