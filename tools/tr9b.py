# second pass: Persian (fa) script + Tajik with an initial prompt, to cross-check the dialect speech
import wave, numpy as np, json, os
from faster_whisper import WhisperModel
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
w=wave.open(f"{R}/src9/E.wav"); a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768
m=WhisperModel("large-v3",device="cpu",compute_type="int8",cpu_threads=4)
P="Челленҷи мо бо меҳмонон. Меҳмони мо имрӯз Эҳсони Баҳром. Салом алейкум. Сауна, билярд, беҳтарин ҷой. Баъди сауна. Градус. Ба рақамҳои зери навор занг занед."
for lang,prompt in [("fa",None),("tg",P)]:
    segs,_=m.transcribe(a,language=lang,initial_prompt=prompt,word_timestamps=True,beam_size=5,vad_filter=True,condition_on_previous_text=False)
    out=[{"s":s.start,"e":s.end,"t":s.text,"w":[[x.word,round(x.start,2),round(x.end,2)] for x in s.words]} for s in segs]
    json.dump(out,open(f"{R}/src9/E_{lang}{'P' if prompt else ''}.json","w"),ensure_ascii=False,indent=1)
    for s in out: print(lang,f"{s['s']:.1f}-{s['e']:.1f}",s['t'],flush=True)
