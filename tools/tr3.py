import wave, numpy as np
from faster_whisper import WhisperModel
def load(p):
    w=wave.open(p); return np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768
m = WhisperModel("large-v3", device="cpu", compute_type="int8")
a=load("src/A.wav"); sr=16000
prompt="Қурутоб, мандарин, чой. Дар дачаи MOOD сауна дорад. Ҷои нишаст. Телевизор, отопление, бассейн. Чор комната, банкетный зал, спальня, вай-фай."
for (s,e) in [(0,5.2),(5,7.4),(8.5,12.6),(27,30.3),(30.2,32.5),(32.3,35.5),(35.3,37.3),(37.0,40.0)]:
    clip=a[int(s*sr):int(e*sr)]
    for t in [0.0,0.4]:
        segs,_=m.transcribe(clip,language="tg",initial_prompt=prompt,temperature=t,beam_size=5,condition_on_previous_text=False)
        print(f"{s}-{e} t{t}: "," ".join(x.text for x in segs),flush=True)
