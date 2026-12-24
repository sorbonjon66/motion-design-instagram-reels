# transcribe the interview (tg + ru) with word timestamps -> src9/E_<lang>.json
import wave, numpy as np, json, sys, os
from faster_whisper import WhisperModel
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
w=wave.open(f"{R}/src9/E.wav"); a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768
m=WhisperModel("large-v3",device="cpu",compute_type="int8",cpu_threads=4)
for lang in sys.argv[1:]:
    segs,info=m.transcribe(a,language=lang,word_timestamps=True,beam_size=5,condition_on_previous_text=False,vad_filter=True)
    out=[{"s":s.start,"e":s.end,"t":s.text,"w":[[x.word,round(x.start,2),round(x.end,2),round(x.probability,2)] for x in s.words]} for s in segs]
    json.dump(out,open(f"{R}/src9/E_{lang}.json","w"),ensure_ascii=False,indent=1)
    for s in out: print(lang,f"{s['s']:.1f}-{s['e']:.1f}",s['t'],flush=True)
