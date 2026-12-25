#!/usr/bin/env python3
# reel M audio: presenter's own speech at its sync points (denoised, levelled) + synced SFX. No music.
import json, subprocess, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
vo = json.load(open(f'{R}/out/M_vo.json')); DUR = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{R}/out/M_video.mp4']))
clips = sorted({v[0] for v in vo}); idx = {c: i for i, c in enumerate(clips)}
import glob
inp = []; [inp.extend(['-i', [p for p in glob.glob(f'{R}/src12/IMG_{c}.*') if not p.endswith('.wav')][0]]) for c in clips]
fc, labs = [], []
for k, (c, a, b, d) in enumerate(vo):
    fc.append(f"[{idx[c]}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,highpass=f=90,afftdn=nf=-28,loudnorm=I=-15:TP=-2:LRA=9,aresample=48000,aformat=sample_fmts=flt:channel_layouts=stereo,afade=t=in:d=0.08,afade=t=out:st={round(b-a-0.25,3)}:d=0.25,adelay={int(d*1000)}|{int(d*1000)}[s{k}]")
    labs.append(f'[s{k}]')
n = len(clips)
fc.append(f"[{n}:a]{''.join(labs)}amix=inputs={len(labs)+1}:normalize=0:duration=first[o]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-f', 'lavfi', '-t', str(DUR), '-i', 'anullsrc=r=48000:cl=stereo', '-filter_complex', ';'.join(fc), '-map', '[o]', '-t', str(DUR), '-c:a', 'pcm_f32le', f'{R}/out/M_speech.wav'], check=True)
subprocess.run(['python3', f'{R}/tools/sfx.py', f'{R}/out/M_cues.json', f'{R}/out/M_speech.wav', f'{R}/out/M_sfx.wav'], check=True)
os.makedirs(f'{R}/OUTPUT', exist_ok=True)
# SFX duck under the voice (sidechain) so speech always stays on top
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{R}/out/M_video.mp4', '-i', f'{R}/out/M_speech.wav', '-i', f'{R}/out/M_sfx.wav', '-filter_complex',
  "[1:a]asplit=2[v][sc];[2:a]volume=0.85[s];[s][sc]sidechaincompress=threshold=0.05:ratio=4:attack=10:release=250[sd];[v][sd]amix=inputs=2:normalize=0:duration=first,volume=1.15,alimiter=limit=0.89:attack=3:release=60:level=disabled[a]",
  '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-movflags', '+faststart', f'{R}/OUTPUT/DACHA_lakeside_billiard_sauna_motion_9x16.mp4'], check=True)
print('done')
