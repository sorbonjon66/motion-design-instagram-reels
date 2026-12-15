import wave, numpy as np, json, sys
from faster_whisper import WhisperModel
def load(p):
    w=wave.open(p); return np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768
m = WhisperModel("large-v3", device="cpu", compute_type="int8")
res={}
for n in sys.argv[1:]:
    a=load(f"src3/wav/{n}.wav"); res[n]={}
    for lang in ["tg","ru"]:
        segs,info=m.transcribe(a,language=lang,word_timestamps=True,beam_size=5,condition_on_previous_text=False,vad_filter=True)
        out=[{"s":s.start,"e":s.end,"t":s.text,"nsp":s.no_speech_prob,"w":[[w.word,round(w.start,2),round(w.end,2),round(w.probability,2)] for w in s.words]} for s in segs]
        res[n][lang]=out
        print(n,lang,[(round(s['s'],2),round(s['e'],2),s['t'],round(s['nsp'],2)) for s in out],flush=True)
json.dump(res,open("src3/transcripts.json","w"),ensure_ascii=False,indent=1)
