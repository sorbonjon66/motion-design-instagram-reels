#!/bin/bash
# mux.sh A|B : synthesize SFX from the reel's cues, mix under the ORIGINAL audio (kept whole), mux with rendered video
set -e
R=$1; cd "$(dirname "$0")/.."
ffmpeg -v error -y -i src/$R.mov -vn -ac 2 -ar 48000 -c:a pcm_f32le out/${R}_orig.wav
python3 tools/sfx.py out/${R}_cues.json out/${R}_orig.wav out/${R}_sfx.wav
ffmpeg -v error -y -i out/${R}_video.mp4 -i out/${R}_orig.wav -i out/${R}_sfx.wav \
  -filter_complex "[1:a]volume=0.85[o];[2:a]volume=1.0[s];[o][s]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.89:attack=3:release=60:level=disabled[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 320k -ar 48000 -movflags +faststart out/${R}_final.mp4
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate -of compact out/${R}_final.mp4
