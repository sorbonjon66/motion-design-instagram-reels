# transcribe src11 clips (tg + ru passes, word timestamps) -> src11/transcripts.json
import wave, numpy as np, json, sys, os
from faster_whisper import WhisperModel
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def load(p):
    w=wave.open(p); return np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768
m = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=4)
res={}
for n in sys.argv[1:]:
    a=load(f"{R}/src11/IMG_{n}.wav"); res[n]={}
    for lang in ["tg"]:
        segs,info=m.transcribe(a,language=lang,word_timestamps=True,beam_size=5,condition_on_previous_text=False,vad_filter=False)
        out=[{"s":s.start,"e":s.end,"t":s.text,"nsp":s.no_speech_prob,"w":[[w.word,round(w.start,2),round(w.end,2),round(w.probability,2)] for w in s.words]} for s in segs]
        res[n][lang]=out
        print(n,lang,[(round(s['s'],2),round(s['e'],2),s['t'],round(s['nsp'],2)) for s in out],flush=True)
json.dump(res,open(f"{R}/src11/transcripts.json","w"),ensure_ascii=False,indent=1)
