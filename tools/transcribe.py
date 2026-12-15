import sys, json
import os as _os; ROOT = _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
from faster_whisper import WhisperModel
import wave, numpy as np
def load(p):
    w=wave.open(p); return np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768
m = WhisperModel(sys.argv[2] if len(sys.argv)>2 else "large-v3", device="cpu", compute_type="int8")
for name in ["A","B"]:
    segs, info = m.transcribe(load(f"{ROOT}/src/{name}.wav"), word_timestamps=True, vad_filter=False, beam_size=5)
    out=[]
    for s in segs:
        out.append({"start":s.start,"end":s.end,"text":s.text,"words":[{"w":w.word,"s":w.start,"e":w.end,"p":w.probability} for w in s.words]})
    print(name, info.language, info.language_probability, flush=True)
    for s in out: print(f"  {s['start']:.2f}-{s['end']:.2f} {s['text']}", flush=True)
    json.dump({"lang":info.language,"segs":out}, open(f"{ROOT}/src/{name}.json","w"), ensure_ascii=False, indent=1)
