# Synthesized SFX palette + mixer.
# usage: python3 sfx.py <cues.json> <source.wav 48k stereo> <out.wav>
# cues.json: [[t, name, gain_db], ...]
import sys, json, numpy as np
from scipy.signal import butter, sosfilt
SR = 48000
rng = np.random.default_rng(7)

def env(n, a, d):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / d)
    return e

def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)

def hp(x, f): return sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x)
def lp(x, f): return sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x)

def whoosh(dur=0.55, lo=300, hi=4000, peak=0.45):
    n = int(dur * SR); t = np.arange(n) / n
    noise = rng.standard_normal(n)
    out = np.zeros(n); blk = 512
    for i in range(0, n, blk):
        p = t[i]; f = lo * (hi / lo) ** (np.sin(np.pi * min(1, p / peak / 2)) if p < peak else 1 - (p - peak) / (1 - peak) * 0.6)
        seg = noise[max(0, i - 2048):i + blk]
        y = bp(seg, max(60, f * 0.6), min(SR / 2 - 100, f * 1.5))
        out[i:i + blk] = y[-len(out[i:i + blk]):]
    shape = np.where(t < peak, (t / peak) ** 2, ((1 - t) / (1 - peak)) ** 1.5)
    return out * shape / (np.abs(out).max() + 1e-9)

def pop(f0=900, f1=260, dur=0.16):
    n = int(dur * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.018)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * env(n, 0.002, 0.045)
    y += 0.25 * hp(rng.standard_normal(n), 3000) * env(n, 0.0005, 0.004)
    return y / np.abs(y).max()

def click(f=2600, dur=0.06):
    n = int(dur * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) * env(n, 0.0005, 0.008) + 0.5 * hp(rng.standard_normal(n), 4000) * env(n, 0.0003, 0.003)
    return y / np.abs(y).max()

def impact(dur=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 48 + 90 * np.exp(-t / 0.05)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, 0.28)
    thump = lp(rng.standard_normal(n), 900) * env(n, 0.001, 0.05)
    air = hp(rng.standard_normal(n), 2500) * env(n, 0.001, 0.12) * 0.15
    y = sub + 0.6 * thump / (np.abs(thump).max() + 1e-9) + air
    return y / np.abs(y).max()

def shimmer(dur=1.1):
    n = int(dur * SR); y = np.zeros(n); t = np.arange(n) / SR
    notes = [2093, 2637, 3136, 3951, 4186, 5274]
    for k in range(14):
        on = int(rng.uniform(0, 0.45) * SR); f = notes[k % len(notes)] * rng.choice([1, 1.5, 2])
        m = n - on; tt = np.arange(m) / SR
        y[on:] += np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.18) * rng.uniform(0.3, 1)
    return y / np.abs(y).max()

def riser(dur=0.7):
    w = whoosh(dur, 200, 6000, 0.92); return w

def blip(dur=0.12):
    n = int(dur * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * 1320 * t) * env(n, 0.001, 0.025) + 0.6 * np.sin(2 * np.pi * 1980 * t) * env(n, 0.001, 0.02) * (t > 0.045)
    return y / np.abs(y).max()

def water(dur=0.5):
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for k, (on, f0) in enumerate([(0, 500), (0.07, 700), (0.15, 420)]):
        i = int(on * SR); m = int(0.12 * SR); tt = np.arange(m) / SR
        f = f0 * (1 + 2.5 * tt / 0.12)
        y[i:i + m] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.03) * (1 - 0.3 * k)
    y += 0.3 * bp(rng.standard_normal(n), 1500, 6000) * env(n, 0.005, 0.08)
    return y / np.abs(y).max()

def tick_roll(dur=0.5, k=7):
    n = int(dur * SR); y = np.zeros(n); c = click(3200, 0.03)
    for i in range(k):
        o = int(i * dur / k * SR * 0.9); y[o:o + len(c)] += c[:n - o] * (0.6 + 0.4 * (i % 2))
    return y / np.abs(y).max()

def rewind(dur=0.8):
    # tape-rewind chirp: fast warbling squeal sliding up, over filtered hiss
    n = int(dur * SR); t = np.arange(n) / SR
    f = 400 + 2200 * (t / dur) ** 1.4 + 180 * np.sin(2 * np.pi * 23 * t)
    y = 0.5 * np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.25 + 0.6 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR)
    y = bp(y, 300, 5000) + 0.5 * bp(rng.standard_normal(n), 1500, 7000)
    y *= np.minimum(1, t / 0.05) * np.minimum(1, (dur - t) / 0.12)
    return y / np.abs(y).max()

PAL = {
    'whoosh': lambda: whoosh(0.55), 'whoosh_s': lambda: whoosh(0.32, 500, 6000, 0.4),
    'whoosh_l': lambda: whoosh(0.9, 200, 3000, 0.55), 'pop': pop, 'pop_hi': lambda: pop(1400, 500, 0.12),
    'click': click, 'impact': impact, 'shimmer': shimmer, 'riser': riser, 'blip': blip, 'water': water, 'ticks': tick_roll, 'rewind': rewind,
}

def stereo(x, pan=0.0):
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    return np.stack([x * l, x * r], 1) * np.sqrt(2)

if __name__ == '__main__':
    import soundfile as sf
    cues = json.load(open(sys.argv[1]))
    src, sr = sf.read(sys.argv[2]); assert sr == SR
    if src.ndim == 1: src = np.stack([src, src], 1)
    bus = np.zeros_like(src)
    cache = {}
    for c in cues:
        t, name, g = c[0], c[1], c[2]; pan = c[3] if len(c) > 3 else 0.0
        if name not in cache: cache[name] = PAL[name]()
        x = cache[name] * 10 ** (g / 20)
        # whooshes lead into the hit: place their peak on t
        lead = {'whoosh': 0.25, 'whoosh_s': 0.12, 'whoosh_l': 0.45, 'riser': 0.6}.get(name, 0)
        i = int((t - lead) * SR)
        s = stereo(x, pan)
        if i < 0: s = s[-i:]; i = 0
        m = min(len(s), len(bus) - i)
        if m > 0: bus[i:i + m] += s[:m]
    np.save(sys.argv[3] + '.sfx.npy', bus)
    sf.write(sys.argv[3], bus.astype(np.float32), SR, subtype='FLOAT')
    print('sfx bus peak', np.abs(bus).max())
