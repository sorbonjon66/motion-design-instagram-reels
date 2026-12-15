// Reel C: the commercial. A full edit built from 17 source clips: shot list with speed ramps,
// designed transitions, full-frame motion blur, grade/vignette, kinetic type, 3-D, tracking.
import * as K from './core.js';
const { caption, sticker, ring, brackets, sparkles, heat, bigword, checklist, spring, SP, E, clamp, prog, lerp, cue, W, H, TAU, f, rr, shadow, noShadow, icon, measure, C } = K;

const FPS = 60;
// ---------------------------------------------------------------- shot list (output seconds)
// remap: keys [[T, srcSeconds], ...] interpolated with ease; extrapolated linearly past the ends
const SH = [
  { id: 'pool1', clip: '0238', t0: 0.0, t1: 2.2, keys: [[0, 0.0], [2.4, 2.75]], ease: E.outCubic, zoom: [1.12, 1.0] },
  { id: 'host1', clip: '0219', t0: 2.2, t1: 5.0, keys: [[2.2, 4.3], [5.0, 7.1]], zoom: [1.0, 1.05] },
  { id: 'house', clip: '0239', t0: 5.0, t1: 8.0, keys: [[5.0, 0.2], [8.0, 4.0]], zoom: [1.06, 1.0] },
  { id: 'vhod', clip: '0235', t0: 8.0, t1: 9.4, keys: [[8.0, 0.6], [9.4, 2.6]] },
  { id: 'door', clip: '0228', t0: 9.4, t1: 10.4, keys: [[9.4, 1.6], [10.4, 3.4]] },
  { id: 'stones', clip: '0226', t0: 10.4, t1: 12.6, keys: [[10.4, 0.0], [12.6, 2.9]], ease: E.inOutSine },
  { id: 'thermo', clip: '0223', t0: 12.6, t1: 14.2, keys: [[12.6, 8.8], [14.2, 12.6]], zoom: [1.0, 1.12] },
  { id: 'lamp', clip: '0221', t0: 14.2, t1: 15.6, keys: [[14.2, 0.2], [15.6, 2.2]], zoom: [1.0, 1.08] },
  { id: 'mirror', clip: '0230', t0: 15.6, t1: 16.5, keys: [[15.6, 0.0], [16.5, 0.9]] },
  { id: 'shower', clip: '0232', t0: 16.5, t1: 18.4, keys: [[16.5, 0.2], [18.4, 2.6]] },
  { id: 'dining', clip: '0233', t0: 18.4, t1: 21.0, keys: [[18.4, 0.0], [21.0, 4.4]] },
  { id: 'pool2', clip: '0238', t0: 21.0, t1: 24.2, keys: [[21.0, 3.2], [24.2, 5.45]], ease: E.inOutSine },
  { id: 'bed', clip: '0244', t0: 24.2, t1: 26.8, keys: [[24.2, 1.0], [26.8, 5.2]] },
  { id: 'kitchen', clip: '0245', t0: 26.8, t1: 29.2, keys: [[26.8, 0.0], [29.2, 3.5]] },
  { id: 'vyhod', clip: '0236', t0: 29.2, t1: 30.6, keys: [[29.2, 1.0], [30.6, 4.6]], ease: E.inOutSine },
  { id: 'river', clip: '0255', t0: 30.6, t1: 39.0, keys: [[30.6, 0.0], [35.2, 4.6], [39.0, 5.25]] },
];
const NFR = { '0219': 468, '0221': 188, '0223': 814, '0226': 263, '0228': 293, '0230': 378, '0232': 240, '0233': 317, '0235': 234, '0236': 290, '0238': 339, '0239': 252, '0244': 429, '0245': 221, '0255': 317 };
const DUR = 39.0;
for (const s of SH) {
  const k = s.keys, ease = s.ease || ((x) => x);
  s.src = (T) => {
    if (k.length === 2) {
      const [a, b] = k; const p = (T - a[0]) / (b[0] - a[0]);
      if (p >= 0 && p <= 1) return lerp(a[1], b[1], ease(p));
      // linear extrapolation using the end slope
      const e = 1e-3, sl = p < 0 ? (lerp(a[1], b[1], ease(e)) - a[1]) / (e * (b[0] - a[0])) : (b[1] - lerp(a[1], b[1], ease(1 - e))) / (e * (b[0] - a[0]));
      return p < 0 ? a[1] + (T - a[0]) * sl : b[1] + (T - b[0]) * sl;
    }
    for (let i = 1; i < k.length; i++) if (T <= k[i][0] || i === k.length - 1) { const p = (T - k[i - 1][0]) / (k[i][0] - k[i - 1][0]); return lerp(k[i - 1][1], k[i][1], p); }
  };
  s.frame = (T) => clamp(Math.round(s.src(T) * FPS), 0, NFR[s.clip] - 1);
  s.speed = (T) => Math.abs(s.src(T + 0.01) - s.src(T - 0.01)) / 0.02;
}
// transitions at shot boundaries: [time, type, duration]
const TRX = [[2.2, 'whipUp', 0.3], [5.0, 'zoom', 0.4], [8.0, 'iris', 0.45], [9.4, 'whipLeft', 0.3], [10.4, 'light', 0.4], [12.6, 'zoom', 0.35],
  [14.2, 'cut', 0], [15.6, 'whipLeft', 0.3], [16.5, 'cut', 0], [18.4, 'diag', 0.45], [21.0, 'whipUp', 0.3], [24.2, 'zoom', 0.4], [26.8, 'iris', 0.45],
  [29.2, 'whipLeft', 0.3], [30.6, 'light', 0.5]];

// ---------------------------------------------------------------- assets
const shotOf = (id) => SH.find((s) => s.id === id);
const TRK = [['IMG_0235', 'vhod', 'vhod'], ['IMG_0226', 'stones', 'stones'], ['IMG_0238', 'water', 'pool2'], ['IMG_0236', 'vyhod', 'vyhod'], ['IMG_0221', 'lamp', 'lamp'], ['IMG_0244', 'bed', 'bed']];
for (const [stem, name, shot] of TRK) { await K.loadTracks([name], stem); K.TMAP[name] = shotOf(shot).src; }
await K.loadIcons(['flame', 'waves', 'bed-double', 'cooking-pot', 'utensils', 'shower-head', 'arrow-down', 'check', 'sparkles', 'phone']);
await K.init3D();
const UNB = 'node_modules/@fontsource/unbounded/files/unbounded-cyrillic-900-normal.woff';

// ---------------------------------------------------------------- chapter tag: numbered pill, top-left, lives through a section
function chapter({ t0, t1, n, label, icon: ic }) {
  const font = f(40, 900), lw = measure(label.toUpperCase(), font, 3);
  return {
    t0, t1, draw(ctx, t) {
      if (t < t0 || t > t1) return;
      const a = spring(t - t0, SP.snappy), b = E.inCubic(prog(t, t1 - 0.25, t1));
      const x = 64 - (1 - a) * 420 - b * 520, y = 230, h = 86;
      ctx.save(); ctx.globalAlpha = clamp((t - t0) / 0.08) * (1 - b);
      shadow(ctx, 30, 10, 0.35);
      rr(ctx, x, y, h + 26 + lw + 36, h, h / 2); ctx.fillStyle = 'rgba(17,19,23,0.78)'; ctx.fill(); noShadow(ctx);
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#FFD86B'); g.addColorStop(1, C.accD);
      rr(ctx, x + 8, y + 8, h - 16 + 20, h - 16, (h - 16) / 2); ctx.fillStyle = g; ctx.fill();
      ctx.font = f(34, 900, K.FONT.disp); ctx.textAlign = 'center'; ctx.fillStyle = C.ink; ctx.fillText(String(n).padStart(2, '0'), x + 8 + (h - 16 + 20) / 2, y + h / 2 + 12);
      // label wipes in after the pill
      const m = E.outExpo(clamp((t - t0 - 0.12) / 0.5));
      ctx.save(); ctx.beginPath(); ctx.rect(x + h + 20, y, (lw + 30) * m, h); ctx.clip();
      ctx.font = font; ctx.letterSpacing = '3px'; ctx.textAlign = 'left'; ctx.fillStyle = C.white; ctx.fillText(label.toUpperCase(), x + h + 26, y + h / 2 + 14);
      ctx.restore(); ctx.letterSpacing = '0px';
      ctx.restore();
    },
  };
}

// ---------------------------------------------------------------- graphics timeline
const g = [];
// hook
const mDacha = await K.make3D({ text: 'ДАЧА', fontUrl: UNB, size: 260, depth: 80 });
K.title3D({ t0: 0.12, t1: 2.3, mesh: mDacha, anim: (lt) => { const a = spring(lt, SP.wobbly), b = E.inCubic(clamp((lt - 1.95) / 0.23)); return { x: 0.5, y: 0.27, s: 0.92 * a * (1 - b), rx: (1 - spring(lt, SP.bouncy)) * -1.2 - 0.12, ry: Math.sin(lt * 1.7) * 0.2 - b * 1.3, rz: 0.03 }; } });
g.push(bigword({ t0: 0.45, t1: 2.25, text: 'сауна и бассейн', y: 0.385, size: 70, col: '#FFFFFF', plateCol: 'rgba(17,19,23,0.8)', style: 'rise' }));
cue(0.12, 'impact', -8); cue(0.12, 'whoosh_l', -14); cue(0.45, 'ticks', -18);
// presenter line (exact speech, word-timed; output = src - 2.1)
g.push(caption({ t0: 2.4, t1: 4.98, y: 0.63, style: 'word', emph: [3], words: [['Боз', 2.46, 3.04], ['як', 3.04, 3.3], ['дачаи', 3.3, 3.66], ['саунадори', 3.66, 4.34], ['дигар', 4.34, 4.68]] }));
cue(4.0, 'pop', -16);
// arrival
g.push(bigword({ t0: 5.25, t1: 7.85, text: 'Добро', y: 0.2, size: 118, style: 'rise' }));
g.push(bigword({ t0: 5.4, t1: 7.85, text: 'пожаловать', y: 0.265, size: 92, col: C.acc, style: 'rise' }));
cue(5.25, 'whoosh', -13); cue(5.4, 'ticks', -19);
// 01 sauna
g.push(chapter({ t0: 8.05, t1: 15.55, n: 1, label: 'Сауна', icon: 'flame' })); cue(8.05, 'pop', -14);
const mSauna = await K.make3D({ text: 'САУНА', fontUrl: UNB, size: 200, depth: 64 });
K.title3D({ t0: 10.5, t1: 12.6, mesh: mSauna, anim: (lt) => { const a = spring(lt, SP.wobbly), b = E.inCubic(clamp((lt - 1.85) / 0.23)); return { x: 0.5, y: 0.3, s: 0.78 * a * (1 - b), rx: (1 - spring(lt, SP.bouncy)) * 1.3 - 0.12, ry: Math.sin(lt * 1.6) * 0.2 - b * 1.2, rz: -0.03 }; } });
cue(10.5, 'impact', -10);
g.push(heat({ t0: 10.6, t1: 12.55, trk: 'stones', tdy: -170, hgt: 330, gap: 90 })); cue(10.7, 'whoosh_l', -19);
g.push(sparkles({ t0: 14.25, t1: 15.55, trk: 'lamp', n: 8, spread: 300, seed: 3, size: 40 })); cue(14.25, 'shimmer', -15);
// 02 bathroom
g.push(chapter({ t0: 15.7, t1: 18.35, n: 2, label: 'Санузел' })); cue(15.7, 'pop', -14);
g.push(sparkles({ t0: 15.7, t1: 16.5, x: 0.4, y: 0.32, n: 6, spread: 260, seed: 11, size: 34 }));
// 03 dining
g.push(chapter({ t0: 18.55, t1: 20.95, n: 3, label: 'Обеденная зона' })); cue(18.55, 'pop', -14);
// 04 pool
g.push(chapter({ t0: 21.15, t1: 24.15, n: 4, label: 'Бассейн' })); cue(21.15, 'pop', -14);
g.push(bigword({ t0: 21.25, t1: 23.9, text: 'Бассейн', y: 0.36, size: 150, style: 'track' })); cue(21.25, 'whoosh', -13); cue(21.3, 'water', -14);
g.push(sparkles({ t0: 21.6, t1: 24.0, x: 0.42, y: 0.55, n: 7, spread: 300, seed: 21, size: 30 }));
// 05 bedroom
g.push(chapter({ t0: 24.35, t1: 26.75, n: 5, label: 'Спальня' })); cue(24.35, 'pop', -14);
// 06 kitchen
g.push(chapter({ t0: 26.95, t1: 29.15, n: 6, label: 'Кухня' })); cue(26.95, 'pop', -14);
// exit sign
// river: presenter's call to book (exact speech; output = src + 30.6)
g.push(caption({ t0: 31.66, t1: 35.15, y: 0.64, style: 'word', emph: [1, 4], words: [['Барои', 31.74, 32.2], ['брон', 32.2, 32.56], ['кардан', 32.56, 32.92], ['ба', 32.92, 33.1], ['рақамҳои', 33.1, 33.6], ['зери', 33.6, 33.86], ['навор', 33.86, 34.2], ['занг', 34.2, 34.4], ['занен', 34.4, 34.68]] }));
cue(32.2, 'pop', -16); cue(33.1, 'pop', -16);
// end card: blurred plate, 3-D title, what the dacha has, the presenter's booking line
const mEnd = await K.make3D({ text: 'ДАЧА', fontUrl: UNB, size: 260, depth: 80 });
K.title3D({ t0: 35.45, t1: 39.0, mesh: mEnd, anim: (lt) => { const a = spring(lt, SP.wobbly); return { x: 0.5, y: 0.2, s: 0.8 * a, rx: (1 - spring(lt, SP.bouncy)) * -1.2 - 0.1, ry: Math.sin(lt * 1.5) * 0.22, rz: 0 }; } });
cue(35.45, 'impact', -9);
const rows = [['Сауна', 'flame'], ['Бассейн', 'waves'], ['Спальня', 'bed-double'], ['Кухня', 'cooking-pot'], ['Обеденная зона', 'utensils']].map(([label, ic], i) => ({ t: 35.85 + i * 0.22, label, icon: ic }));
g.push(checklist({ t0: 35.8, t1: 39.1, x: 0.12, y: 0.31, size: 1.05, rows }));
rows.forEach((r) => { cue(r.t, 'pop', -16); cue(r.t + 0.25, 'blip', -21); });
g.push({ t0: 37.2, t1: 39.1, draw(ctx, t) { // booking pill: his own words, pointing at the caption below the video
  const a = spring(t - 37.2, SP.bouncy); if (a <= 0) return;
  const txt = 'Барои брон — зери навор', font = f(46, 900), w = measure(txt.toUpperCase(), font, 1) + 150, h = 104, x = W / 2, y = 0.69 * H;
  ctx.save(); ctx.translate(x, y); ctx.scale(a, a); shadow(ctx, 36, 12, 0.4); rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = C.acc; ctx.fill(); noShadow(ctx);
  ctx.font = font; ctx.letterSpacing = '1px'; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.fillText(txt.toUpperCase(), -w / 2 + 110, 16); ctx.letterSpacing = '0px';
  const bob = Math.sin((t - 37.2) * 6) * 7; icon(ctx, 'arrow-down', -w / 2 + 60, bob, 56, 'ink'); ctx.restore();
} });
cue(37.2, 'pop', -12);
// whooshes on every designed transition
for (const [t, type] of TRX) if (type !== 'cut') cue(t, type === 'light' ? 'whoosh_l' : type.startsWith('whip') ? 'whoosh_s' : 'whoosh', type.startsWith('whip') ? -12 : -14); else cue(t, 'click', -17);

// ---------------------------------------------------------------- picture: shots, transitions, motion blur
const cache = new Map();
const key = (s, fi) => `../frames/C/${s.clip}/${String(fi + 1).padStart(5, '0')}.jpg`;
async function img(url) {
  if (cache.has(url)) return cache.get(url);
  const im = new Image(); im.src = url; const p = im.decode().then(() => im); cache.set(url, p);
  if (cache.size > 90) cache.delete(cache.keys().next().value);
  return p;
}
const shotAt = (T) => SH.find((s) => T >= s.t0 && T < s.t1) || SH[SH.length - 1];
const trxAt = (T) => TRX.find(([c, , d]) => d > 0 && T >= c - d / 2 && T < c + d / 2);
// what to draw at T: list of [shot, opts]
function plan(T) {
  const tr = trxAt(T);
  if (!tr) { const s = shotAt(T); return [[s, {}]]; }
  const [c, type, d] = tr, i = SH.findIndex((s) => Math.abs(s.t1 - c) < 1e-6), A = SH[i], B = SH[i + 1], p = clamp((T - (c - d / 2)) / d);
  const q = E.inOutCubic(p);
  if (type === 'whipUp' || type === 'whipLeft') {
    const v = type === 'whipUp' ? [0, -H] : [-W, 0];
    return [[A, { dx: v[0] * q, dy: v[1] * q }], [B, { dx: -v[0] * (1 - q), dy: -v[1] * (1 - q) }]];
  }
  if (type === 'zoom') {
    if (p < 0.5) return [[A, { s: 1 + 0.9 * E.inCubic(p * 2) }]];
    return [[B, { s: 1 + 0.6 * (1 - E.outCubic((p - 0.5) * 2)) }]];
  }
  if (type === 'iris' || type === 'diag') return [[A, { s: 1 + 0.06 * q }], [B, { mask: type, m: E.inOutCubic(p), s: 1.08 - 0.08 * q }]];
  if (type === 'light') return [[A, {}], [B, { alpha: E.inOutSine(p) }], [null, { leak: Math.sin(Math.PI * p) }]];
  return [[shotAt(T), {}]];
}
function camera(s, T) { // per-shot slow push/pull + a short settle after the cut
  const z = s.zoom || [1.0, 1.03], p = prog(T, s.t0, s.t1);
  return lerp(z[0], z[1], E.inOutSine(p));
}
async function paint(c, T) {
  const items = plan(T);
  const imgs = await Promise.all(items.map(([s]) => (s ? img(key(s, s.frame(T))) : null)));
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  items.forEach(([s, o], k) => {
    if (o.leak !== undefined) { // warm light leak sweeping across (additive), never a full-frame white
      const L = o.leak; c.save(); c.globalCompositeOperation = 'lighter';
      const x = lerp(-0.2, 1.2, prog(T, T - 1, T)) * W; const gr = c.createRadialGradient(W * 0.75, H * 0.3, 0, W * 0.75, H * 0.3, H * 0.75);
      gr.addColorStop(0, `rgba(255,200,120,${0.55 * L})`); gr.addColorStop(0.5, `rgba(255,140,60,${0.22 * L})`); gr.addColorStop(1, 'rgba(255,120,40,0)');
      c.fillStyle = gr; c.fillRect(0, 0, W, H); c.restore(); return;
    }
    const im = imgs[k]; const sc = camera(s, T) * (o.s || 1);
    c.save();
    if (o.mask === 'iris') { c.beginPath(); c.arc(W / 2, H / 2, o.m * Math.hypot(W, H) / 2 + 1, 0, TAU); c.clip(); }
    if (o.mask === 'diag') { const m = o.m * 1.4; c.beginPath(); c.moveTo(-W * 0.2, H); c.lineTo(-W * 0.2 + (W * 1.4 + H) * m, H); c.lineTo(-W * 0.2 + (W * 1.4 + H) * m - H, 0); c.lineTo(-W * 0.2, 0); c.closePath(); c.clip(); }
    c.globalAlpha = o.alpha ?? 1;
    c.translate(W / 2 + (o.dx || 0), H / 2 + (o.dy || 0)); c.scale(sc, sc); c.translate(-W / 2, -H / 2);
    // end card: the river plate blurs and darkens under the title
    const endP = s.id === 'river' ? E.inOutCubic(prog(T, 35.2, 35.9)) : 0;
    if (endP > 0) c.filter = `blur(${(16 * endP).toFixed(1)}px) brightness(${(1 - 0.38 * endP).toFixed(3)})`;
    c.drawImage(im, 0, 0, W, H);
    c.restore();
    if (o.mask) { // thin light edge on the mask
      c.save(); c.strokeStyle = 'rgba(255,230,170,0.85)'; c.lineWidth = 6; shadow(c, 20, 0, 0); c.shadowColor = 'rgba(255,200,100,0.9)';
      if (o.mask === 'iris') { c.beginPath(); c.arc(W / 2, H / 2, o.m * Math.hypot(W, H) / 2, 0, TAU); c.stroke(); }
      else { const m = o.m * 1.4; c.beginPath(); c.moveTo(-W * 0.2 + (W * 1.4 + H) * m, H); c.lineTo(-W * 0.2 + (W * 1.4 + H) * m - H, 0); c.stroke(); }
      c.restore();
    }
  });
  // unified finish: soft vignette
  const vg = c.createRadialGradient(W / 2, H * 0.45, H * 0.32, W / 2, H * 0.5, H * 0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.30)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
  // graphics
  for (const el of g) if (T >= el.t0 && T <= el.t1) { c.save(); el.draw(c, T); c.restore(); }
  K.render3D(c, T);
}

const canvas = document.getElementById('c'); canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
const layer = document.createElement('canvas'); layer.width = W; layer.height = H; const lctx = layer.getContext('2d');
const acc = document.createElement('canvas'); acc.width = W; acc.height = H; const actx = acc.getContext('2d');
window.seek = async (T) => {
  // more sub-frames where the picture moves fast (transitions, ramps)
  const s = shotAt(T), fast = trxAt(T) || s.speed(T) > 1.6;
  const n = fast ? 6 : 3, shutter = 0.5;
  actx.globalCompositeOperation = 'source-over'; actx.globalAlpha = 1; actx.clearRect(0, 0, W, H);
  actx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const ts = Math.min(DUR - 1e-4, Math.max(0, T + ((i + 0.5) / n - 0.5) * (shutter / FPS) * (trxAt(T) ? 4 : 1)));
    await paint(lctx, ts); actx.globalAlpha = 1 / n; actx.drawImage(layer, 0, 0);
  }
  actx.globalAlpha = 1; actx.globalCompositeOperation = 'source-over';
  ctx.globalCompositeOperation = 'copy'; ctx.drawImage(acc, 0, 0); ctx.globalCompositeOperation = 'source-over';
};
window.ready = true;
