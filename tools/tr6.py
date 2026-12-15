import wave, numpy as np, json, sys, glob, os
from faster_whisper import WhisperModel
m = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=os.cpu_count())
res = {}
for p in sorted(glob.glob("src6/wav/*.wav")):
    n = os.path.basename(p)[:-4]; w = wave.open(p); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    segs, _ = m.transcribe(a, language="tg", word_timestamps=True, beam_size=5, condition_on_previous_text=False, vad_filter=True)
    res[n] = [{"s": s.start, "e": s.end, "t": s.text, "nsp": round(s.no_speech_prob, 2), "w": [[x.word, round(x.start, 2), round(x.end, 2), round(x.probability, 2)] for x in s.words]} for s in segs]
    print(n, [(round(s['s'], 2), round(s['e'], 2), s['t'], s['nsp']) for s in res[n]], flush=True)
    json.dump(res, open("src6/transcripts.json", "w"), ensure_ascii=False, indent=1)
