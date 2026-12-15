#!/usr/bin/env python3
# reel G audio: presenter speech pieces from out/G_vo.json (denoised, levelled) + quiet ambience + soft SFX. No music.
import json, subprocess
import os; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DUR=99.7
vo=json.load(open(f'{R}/out/G_vo.json'))
clips=sorted({v[0] for v in vo}); idx={c:i for i,c in enumerate(clips)}
inp=[]; [inp.extend(['-i',f'{R}/src6/IMG_{c}.mp4']) for c in clips]
fc=[]; labs=[]
for k,v in enumerate(vo):
    c,a,b,d=v[:4]; amb=len(v)>4; I=-31 if c=='0341' else (-30 if amb else -16)
    fo=round(b-a-0.3,3) if not amb else round(b-a-0.6,3)
    fc.append(f"[{idx[c]}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,highpass=f=90,afftdn=nf=-30,loudnorm=I={I}:TP=-2:LRA=9,aresample=48000,aformat=sample_fmts=flt:channel_layouts=stereo,afade=t=in:d={0.4 if amb else 0.06},afade=t=out:st={fo}:d={0.6 if amb else 0.3},adelay={int(d*1000)}|{int(d*1000)}[s{k}]")
    labs.append(f'[s{k}]')
n=len(clips)
fc.append(f"[{n}:a]{''.join(labs)}amix=inputs={len(labs)+1}:normalize=0:duration=first[o]")
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-f','lavfi','-t',str(DUR),'-i','anullsrc=r=48000:cl=stereo','-filter_complex',';'.join(fc),'-map','[o]','-t',str(DUR),'-c:a','pcm_f32le',f'{R}/out/G_speech.wav'],check=True)
subprocess.run(['python3',f'{R}/tools/sfx.py',f'{R}/out/G_cues.json',f'{R}/out/G_speech.wav',f'{R}/out/G_sfx.wav'],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',f'{R}/out/G_video.mp4','-i',f'{R}/out/G_speech.wav','-i',f'{R}/out/G_sfx.wav','-filter_complex',"[2:a]volume=0.8[s];[1:a][s]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.89:attack=3:release=60:level=disabled[a]",'-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-b:a','320k','-ar','48000','-movflags','+faststart',f'{R}/out/DACHA_river_sauna_v2_9x16.mp4'],check=True)
