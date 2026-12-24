#!/usr/bin/env python3
# reel J audio: the interview's own sound, cut to the edit (short fades at every jump cut) + synced SFX. No music.
import json, subprocess, os, numpy as np, soundfile as sf
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
vo = json.load(open(f'{R}/out/J_vo.json')); SR = 48000
DUR = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{R}/out/J_video.mp4']))
clean = f'{R}/out/J_clean.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{R}/src9/E.mp4', '-vn', '-af', 'highpass=f=90,afftdn=nf=-30,acompressor=threshold=0.1:ratio=2.5:attack=8:release=200,loudnorm=I=-15:TP=-2:LRA=8,aresample=48000', '-ac', '2', '-c:a', 'pcm_f32le', clean], check=True)
src, sr = sf.read(clean); assert sr == SR
bus = np.zeros((int(DUR * SR) + SR, 2)); F = int(0.012 * SR)
for _, a, b, d in vo:
    x = src[int(a * SR):int(b * SR)].copy(); n = len(x)
    ramp = np.linspace(0, 1, F)[:, None]; x[:F] *= ramp; x[n - F:] *= ramp[::-1]
    i = int(d * SR); bus[i:i + n] += x[:len(bus) - i]
bus = bus[:int(DUR * SR)]
sf.write(f'{R}/out/J_speech.wav', bus.astype(np.float32), SR, subtype='FLOAT')
subprocess.run(['python3', f'{R}/tools/sfx.py', f'{R}/out/J_cues.json', f'{R}/out/J_speech.wav', f'{R}/out/J_sfx.wav'], check=True)
os.makedirs(f'{R}/OUTPUT', exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{R}/out/J_video.mp4', '-i', f'{R}/out/J_speech.wav', '-i', f'{R}/out/J_sfx.wav', '-filter_complex',
  "[1:a]asplit=2[v][sc];[2:a]volume=0.8[s];[s][sc]sidechaincompress=threshold=0.05:ratio=4:attack=10:release=250[sd];[v][sd]amix=inputs=2:normalize=0:duration=first,volume=1.1,alimiter=limit=0.89:attack=3:release=60:level=disabled[a]",
  '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-movflags', '+faststart', f'{R}/OUTPUT/EHSONI_BAHROM_guest_challenge_9x16.mp4'], check=True)
print('done')
