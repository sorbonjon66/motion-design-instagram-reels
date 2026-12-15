#!/bin/bash
# muxF.sh : reel F audio = presenter speech (denoised, levelled) + quiet natural ambience (fountain, river) + soft SFX. No music.
set -e; cd "$(dirname "$0")/.."
seg() { # in a b delay_ms label I
  echo "[$1:a]atrim=$2:$3,asetpts=PTS-STARTPTS,highpass=f=90,afftdn=nf=-30,loudnorm=I=$6:TP=-2:LRA=9,aresample=48000,aformat=sample_fmts=flt:channel_layouts=stereo,afade=t=in:d=0.12,afade=t=out:st=$(python3 -c "print(round($3-$2-0.35,3))"):d=0.35,adelay=$4|$4[$5]"; }
ffmpeg -v error -y -i src6/IMG_0307.mp4 -i src6/IMG_0318.mp4 -i src6/IMG_0326.mp4 -i src6/IMG_0341.mp4 -i src6/IMG_0335.mp4 -f lavfi -t 89.5 -i anullsrc=r=48000:cl=stereo -filter_complex "
$(seg 0 0 2.1 0 a -16);
$(seg 1 0 10.1 41300 b -16);
$(seg 2 16.6 20.6 76400 c -16);
$(seg 3 0.8 6.3 7600 d -31);
$(seg 4 3.6 9.0 35900 e -30);
[5:a][a][b][c][d][e]amix=inputs=6:normalize=0:duration=first[o]" -map "[o]" -t 89.5 -c:a pcm_f32le out/F_speech.wav
python3 tools/sfx.py out/F_cues.json out/F_speech.wav out/F_sfx.wav
ffmpeg -v error -y -i out/F_video.mp4 -i out/F_speech.wav -i out/F_sfx.wav \
  -filter_complex "[1:a]volume=1.0[o];[2:a]volume=0.8[s];[o][s]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.89:attack=3:release=60:level=disabled[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 320k -ar 48000 -movflags +faststart out/DACHA_river_sauna_9x16.mp4
ffprobe -v error -count_frames -show_entries stream=codec_name,width,height,r_frame_rate,nb_read_frames:format=duration -of compact out/DACHA_river_sauna_9x16.mp4
