#!/bin/bash
# muxE.sh : reel E audio = presenter speech segments only (denoised, levelled) + synthesized SFX. No music.
set -e; cd "$(dirname "$0")/.."
seg() { echo "[$1:a]atrim=$2:$3,asetpts=PTS-STARTPTS,highpass=f=90,afftdn=nf=-30,loudnorm=I=-16:TP=-2:LRA=9,aresample=48000,aformat=sample_fmts=flt:channel_layouts=stereo,afade=t=in:d=0.05,afade=t=out:st=$(python3 -c "print(round($3-$2-0.12,3))"):d=0.12,adelay=$4|$4[$5]"; }
ffmpeg -v error -y -i src5/IMG_0270.mp4 -i src5/IMG_0304.mp4 -i src5/IMG_0280.mp4 -i src5/IMG_0292.mp4 -i src5/IMG_0292.mp4 -f lavfi -t 49 -i anullsrc=r=48000:cl=stereo -filter_complex "
$(seg 0 0 4.6 1900 a);
$(seg 1 0.62 3.02 15220 b);
$(seg 2 0.0 4.45 20600 c);
$(seg 3 0.0 1.64 29200 d);
$(seg 4 3.2 4.88 31010 e);
[5:a][a][b][c][d][e]amix=inputs=6:normalize=0:duration=first[o]" -map "[o]" -t 49 -c:a pcm_f32le out/E_speech.wav
python3 tools/sfx.py out/E_cues.json out/E_speech.wav out/E_sfx.wav
ffmpeg -v error -y -i out/E_video.mp4 -i out/E_speech.wav -i out/E_sfx.wav \
  -filter_complex "[1:a]volume=1.0[o];[2:a]volume=0.9[s];[o][s]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.89:attack=3:release=60:level=disabled[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 320k -ar 48000 -movflags +faststart out/NORAK_dacha_9x16.mp4
ffprobe -v error -count_frames -show_entries stream=codec_name,width,height,r_frame_rate,nb_read_frames:format=duration -of compact out/NORAK_dacha_9x16.mp4
