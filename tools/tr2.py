import sys, json, wave, numpy as np
from faster_whisper import WhisperModel
def load(p):
    w=wave.open(p); return np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768
m = WhisperModel("large-v3", device="cpu", compute_type="int8")
a=load("src/A.wav")
for lang in ["tg","ru","uz"]:
    segs, info = m.transcribe(a, language=lang, word_timestamps=True, beam_size=5, condition_on_previous_text=False)
    out=[]
    print("==",lang,flush=True)
    for s in segs:
        out.append({"start":s.start,"end":s.end,"text":s.text,"words":[{"w":w.word,"s":round(w.start,2),"e":round(w.end,2),"p":round(w.probability,2)} for w in s.words]})
        print(f"  {s.start:.2f}-{s.end:.2f} {s.text}",flush=True)
    json.dump(out, open(f"src/A_{lang}.json","w"), ensure_ascii=False, indent=1)
