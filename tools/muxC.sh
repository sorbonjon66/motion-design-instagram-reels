#!/bin/bash
# muxC.sh : ad audio = presenter speech only (two lines, denoised, levelled) + synthesized SFX. No music anywhere.
set -e; cd "$(dirname "$0")/.."
ffmpeg -v error -y -i src3/IMG_0219.mov -i src3/IMG_0255.mov -f lavfi -t 39 -i anullsrc=r=48000:cl=stereo -filter_complex "
[0:a]atrim=4.15:7.3,asetpts=PTS-STARTPTS,highpass=f=90,afftdn=nf=-30,loudnorm=I=-16:TP=-2:LRA=9,aresample=48000,afade=t=in:d=0.08,afade=t=out:st=2.95:d=0.2,adelay=2050|2050[a];
[1:a]atrim=0:4.6,asetpts=PTS-STARTPTS,highpass=f=90,afftdn=nf=-30,loudnorm=I=-16:TP=-2:LRA=9,aresample=48000,afade=t=in:d=0.05,afade=t=out:st=4.25:d=0.35,adelay=30600|30600[b];
[2:a][a][b]amix=inputs=3:normalize=0:duration=first,aformat=sample_fmts=flt:channel_layouts=stereo[o]" \
 -map "[o]" -t 39 -c:a pcm_f32le out/C_speech.wav
python3 tools/sfx.py out/C_cues.json out/C_speech.wav out/C_sfx.wav
ffmpeg -v error -y -i out/C_video.mp4 -i out/C_speech.wav -i out/C_sfx.wav \
  -filter_complex "[1:a]volume=1.0[o];[2:a]volume=0.9[s];[o][s]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.89:attack=3:release=60:level=disabled[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 320k -ar 48000 -movflags +faststart out/DACHA_ad_9x16.mp4
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate,nb_frames -of compact out/DACHA_ad_9x16.mp4
