// Reel E: Nurek dacha tour. Same engine/style as the commercial (reel C): shot list with speed ramps,
// designed transitions, full-frame motion blur, chapter tags, word captions, 3-D titles. No music.
import * as K from './core.js';
const { caption, sticker, sparkles, heat, bigword, checklist, spring, SP, E, clamp, prog, lerp, cue, W, H, TAU, f, rr, shadow, noShadow, icon, measure, C } = K;

const FPS = 60;
// shots: [id, clip, duration(out s), src0, src1, ease]; t0/t1 accumulate
const LIST = [
  ['lake1', '0292', 1.9, 12.6, 15.6, 'outCubic'],
  ['intro', '0270', 4.8, 0.0, 4.8],                 // speech 0.00-4.46
  ['pool', '0306', 2.3, 0.6, 4.6, 'inOutSine'],
  ['yard', '0299', 1.6, 0.0, 2.9],
  ['front', '0305', 1.3, 0.0, 2.1],
  ['lounge', '0276', 1.9, 0.3, 4.3, 'inOutSine'],
  ['lounge2', '0277', 1.3, 1.0, 3.3],
  ['sauna', '0304', 2.6, 0.5, 3.1],                 // speech 0.66-2.94
  ['bhall', '0289', 1.5, 0.0, 2.6],
  ['balls', '0288', 1.4, 0.2, 3.0, 'inOutSine'],
  ['play', '0280', 4.5, 0.0, 4.5],                  // speech 2.30-4.20
  ['rack', '0284', 1.3, 0.0, 2.6],
  ['bpan', '0283', 1.4, 0.0, 3.4, 'inOutSine'],
  ['upper', '0282', 1.4, 0.2, 3.6],
  ['hall', '0292', 1.75, 0.0, 1.75],                // speech 0.00-1.58
  ['hall2', '0293', 1.75, 0.4, 2.9],                // voice-over from 0292 3.24-4.84
  ['balcony', '0292', 3.0, 8.4, 14.4, 'inOutSine'],
  ['stairs', '0290', 1.3, 0.0, 3.0],
  ['bed1', '0294', 1.5, 0.0, 3.0],
  ['bed2', '0296', 1.2, 0.0, 2.6],
  ['bed3', '0297', 1.1, 0.0, 2.2],
  ['terrace', '0338', 3.2, 0.0, 6.6, 'inOutSine'],
  ['end', '0292', 5.0, 16.6, 22.0],
];
const NFR = { '0270': 382, '0276': 267, '0277': 200, '0280': 338, '0282': 227, '0283': 214, '0284': 303, '0285': 194, '0287': 296, '0288': 252, '0289': 235, '0290': 517, '0292': 1990, '0293': 319, '0294': 188, '0295': 197, '0296': 161, '0297': 136, '0299': 178, '0304': 270, '0305': 132, '0306': 286, '0338': 406 };
let acc0 = 0;
const SH = LIST.map(([id, clip, d, a, b, ez]) => { const s = { id, clip, t0: acc0, t1: acc0 + d, keys: [[acc0, a], [acc0 + d, b]], ease: ez ? E[ez] : null }; acc0 += d; return s; });
const DUR = acc0;
window.DUR = DUR;
const shotOf = (id) => SH.find((s) => s.id === id);
for (const s of SH) {
  const [a, b] = s.keys, ease = s.ease || ((x) => x), span = b[0] - a[0];
  s.src = (T) => {
    const p = (T - a[0]) / span;
    if (p >= 0 && p <= 1) return lerp(a[1], b[1], ease(p));
    const e = 1e-3, sl = p < 0 ? (lerp(a[1], b[1], ease(e)) - a[1]) / (e * span) : (b[1] - lerp(a[1], b[1], ease(1 - e))) / (e * span);
    return p < 0 ? a[1] + (T - a[0]) * sl : b[1] + (T - b[0]) * sl;
  };
  s.frame = (T) => clamp(Math.round(s.src(T) * FPS), 0, NFR[s.clip] - 1);
  s.speed = (T) => Math.abs(s.src(T + 0.01) - s.src(T - 0.01)) / 0.02;
}
// output time of a source time inside a 1x shot
const at = (id, src) => { const s = shotOf(id); return s.t0 + (src - s.keys[0][1]); };
const T_ = (id) => shotOf(id).t0;
const TYPES = ['zoom', 'whipUp', 'iris', 'whipLeft', 'light', 'cut', 'diag', 'whipLeft', 'zoom', 'cut', 'whipUp', 'whipLeft', 'cut', 'diag', 'zoom', 'light', 'whipLeft', 'iris', 'whipLeft', 'cut', 'diag', 'light'];
const TRX = SH.slice(0, -1).map((s, i) => { const ty = TYPES[i] || 'cut'; return [s.t1, ty, { whipUp: 0.3, whipLeft: 0.3, zoom: 0.36, iris: 0.45, diag: 0.45, light: 0.5, cut: 0 }[ty]]; });
window.SHOTS = SH.map((s) => [s.id, s.clip, +s.t0.toFixed(3), +s.t1.toFixed(3), s.keys[0][1], s.keys[1][1]]);

// ---------------------------------------------------------------- assets
await K.loadIcons(['map-pin', 'flame', 'waves', 'bed-double', 'check', 'armchair', 'utensils', 'circle-dot', 'mountain', 'sofa', 'trees', 'sparkles']);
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
const END0 = T_('end') + 0.5;
// hook: the lake, 3-D НОРАК (he names the town in the next shot)
const mNorak = await K.make3D({ text: 'НОРАК', fontUrl: UNB, size: 220, depth: 72 });
K.title3D({ t0: 0.12, t1: 2.0, mesh: mNorak, anim: (lt) => { const a = spring(lt, SP.wobbly), b = E.inCubic(clamp((lt - 1.62) / 0.24)); return { x: 0.5, y: 0.27, s: 0.8 * a * (1 - b), rx: (1 - spring(lt, SP.bouncy)) * -1.2 - 0.12, ry: Math.sin(lt * 1.7) * 0.2 - b * 1.3, rz: 0.03 }; } });
g.push(bigword({ t0: 0.45, t1: 1.95, text: 'дача с сауной', y: 0.385, size: 66, plateCol: 'rgba(17,19,23,0.8)', style: 'rise' }));
cue(0.12, 'impact', -8); cue(0.12, 'whoosh_l', -14); cue(0.45, 'ticks', -18);
// intro (exact speech, word-timed)
g.push(caption({ t0: 1.85, t1: 5.05, y: 0.63, style: 'word', emph: [3, 7], words: [['Боз', 1.9, 2.62], ['як', 2.62, 2.78], ['дачаи', 2.78, 3.2], ['саунадори', 3.2, 3.76], ['дигар', 3.76, 4.06], ['дар', 4.06, 4.32], ['шаҳри', 4.32, 4.58], ['Норак', 4.58, 5.0]] }));
g.push(caption({ t0: 5.03, t1: 6.6, y: 0.63, style: 'pop', plate: true, emph: [1], words: [['Биё', 5.08, 5.34], ['тамошо', 5.34, 5.66], ['мекунем', 5.66, 5.98], ['чӣ', 5.98, 6.15], ['дора', 6.15, 6.36]] }));
cue(3.2, 'pop', -16); cue(4.58, 'pop', -14);
g.push(sticker({ t0: 4.6, t1: 6.55, x: 0.5, y: 0.25, icon: 'map-pin', label: 'Норак', from: 'top', rot: -3, size: 1.6 }));
// 01 pool + yard
g.push(chapter({ t0: T_('pool') + 0.15, t1: T_('yard') - 0.05, n: 1, label: 'Бассейн' })); cue(T_('pool') + 0.15, 'pop', -14);
g.push(sparkles({ t0: T_('pool') + 0.3, t1: T_('yard'), x: 0.42, y: 0.66, n: 7, spread: 280, seed: 4, size: 32 })); cue(T_('pool') + 0.3, 'water', -16);
g.push(bigword({ t0: T_('yard') + 0.1, t1: T_('lounge') - 0.1, text: 'Двор', y: 0.3, size: 170, style: 'track' })); cue(T_('yard') + 0.1, 'whoosh', -13); cue(T_('yard') + 0.15, 'ticks', -19);
// 02 sauna
g.push(chapter({ t0: T_('lounge') + 0.15, t1: shotOf('sauna').t1 - 0.08, n: 2, label: 'Сауна' })); cue(T_('lounge') + 0.15, 'pop', -14);
const mSauna = await K.make3D({ text: 'САУНА', fontUrl: UNB, size: 200, depth: 64 });
K.title3D({ t0: T_('lounge') + 0.25, t1: T_('lounge2') + 0.05, mesh: mSauna, anim: (lt) => { const a = spring(lt, SP.wobbly), b = E.inCubic(clamp((lt - 1.66) / 0.23)); return { x: 0.5, y: 0.33, s: 0.75 * a * (1 - b), rx: (1 - spring(lt, SP.bouncy)) * 1.3 - 0.12, ry: Math.sin(lt * 1.6) * 0.2 - b * 1.2, rz: -0.03 }; } });
cue(T_('lounge') + 0.25, 'impact', -10);
g.push(sticker({ t0: T_('lounge2') + 0.05, t1: shotOf('lounge2').t1 - 0.02, x: 0.5, y: 0.3, icon: 'armchair', label: 'Комната отдыха', from: 'left', rot: 2, size: 1.4 })); cue(T_('lounge2') + 0.05, 'whoosh', -14);
g.push(caption({ t0: 15.2, t1: 17.62, y: 0.66, style: 'word', emph: [0], words: [['Саунара', 15.26, 15.84], ['тафт', 15.84, 16.26], ['мекунен,', 16.26, 16.64], ['дамша', 16.64, 17.1], ['мегирем', 17.1, 17.54]] }));
cue(15.26, 'pop', -16);
// 03 billiards
g.push(chapter({ t0: T_('bhall') + 0.15, t1: shotOf('upper').t1 - 0.08, n: 3, label: 'Бильярд' })); cue(T_('bhall') + 0.15, 'pop', -14);
g.push(bigword({ t0: T_('bhall') + 0.2, t1: T_('balls') + 0.05, text: 'Бильярд', y: 0.36, size: 140, style: 'rise' })); cue(T_('bhall') + 0.2, 'whoosh', -13);
g.push(caption({ t0: 22.85, t1: 25.0, y: 0.68, style: 'word', emph: [3], words: [['Представит-ка,', 22.9, 23.46], ['мана', 23.46, 23.72], ['иҷо', 23.72, 23.84], ['бильярд', 23.84, 24.38], ['мезанен', 24.38, 24.8]] }));
cue(23.84, 'pop', -15);
g.push(sparkles({ t0: T_('rack') + 0.05, t1: shotOf('rack').t1, x: 0.5, y: 0.6, n: 7, spread: 240, seed: 8, size: 32 })); cue(T_('rack') + 0.05, 'shimmer', -16);
g.push(sticker({ t0: T_('upper') + 0.1, t1: shotOf('upper').t1 - 0.05, x: 0.5, y: 0.3, icon: 'sofa', label: 'Зона отдыха', from: 'right', rot: -2, size: 1.4 })); cue(T_('upper') + 0.1, 'whoosh', -14);
// 04 banquet hall (exact speech; second line is his voice over the hall tracking shot)
g.push(chapter({ t0: T_('hall') + 0.2, t1: shotOf('hall2').t1 - 0.1, n: 4, label: 'Банкетный зал' })); cue(T_('hall') + 0.2, 'pop', -14);
g.push(caption({ t0: 29.25, t1: 30.9, y: 0.66, style: 'word', emph: [1], words: [['Иҷа', 29.2, 29.64], ['банкетни', 29.64, 30.3], ['залаш', 30.3, 30.78]] }));
g.push(caption({ t0: 31.0, t1: 32.75, y: 0.66, style: 'word', emph: [2], words: [['Як', 31.05, 31.41], ['бор', 31.41, 31.65], ['атмосфераша', 31.65, 32.23], ['бинен', 32.23, 32.65]] }));
cue(29.64, 'pop', -16); cue(31.65, 'pop', -16);
// 05 balcony view
g.push(chapter({ t0: T_('balcony') + 0.3, t1: shotOf('balcony').t1 - 0.08, n: 5, label: 'Балкон' })); cue(T_('balcony') + 0.3, 'pop', -14);
g.push(sparkles({ t0: T_('balcony') + 1.2, t1: shotOf('balcony').t1, x: 0.5, y: 0.62, n: 8, spread: 320, seed: 15, size: 34 })); cue(T_('balcony') + 1.2, 'shimmer', -15);
// 06 bedrooms
g.push(chapter({ t0: T_('bed1') + 0.15, t1: shotOf('bed3').t1 - 0.08, n: 6, label: 'Спальни' })); cue(T_('bed1') + 0.15, 'pop', -14);
// 07 terrace
g.push(chapter({ t0: T_('terrace') + 0.2, t1: shotOf('terrace').t1 - 0.08, n: 7, label: 'Терраса' })); cue(T_('terrace') + 0.2, 'pop', -14);
g.push(sticker({ t0: shotOf('terrace').t1 - 1.05, t1: shotOf('terrace').t1 - 0.05, x: 0.5, y: 0.3, icon: 'sofa', label: 'Качели', from: 'scale', rot: 3, size: 1.4 })); cue(shotOf('terrace').t1 - 1.05, 'pop', -13);
// end card over the blurred lake
K.title3D({ t0: END0 + 0.05, t1: DUR, mesh: await K.make3D({ text: 'НОРАК', fontUrl: UNB, size: 220, depth: 72 }), anim: (lt) => { const a = spring(lt, SP.wobbly); return { x: 0.5, y: 0.17, s: 0.78 * a, rx: (1 - spring(lt, SP.bouncy)) * -1.2 - 0.1, ry: Math.sin(lt * 1.5) * 0.22, rz: 0 }; } });
cue(END0 + 0.05, 'impact', -9);
const rows = [['Сауна', 'flame'], ['Бассейн', 'waves'], ['Бильярд', 'circle-dot'], ['Банкетный зал', 'utensils'], ['Спальни', 'bed-double'], ['Терраса', 'sofa']].map(([label, ic], i) => ({ t: END0 + 0.45 + i * 0.22, label, icon: ic }));
g.push(checklist({ t0: END0 + 0.4, t1: DUR + 0.1, x: 0.12, y: 0.27, size: 1.0, rows }));
rows.forEach((r) => { cue(r.t, 'pop', -16); cue(r.t + 0.25, 'blip', -21); });
g.push({ t0: END0 + 2.0, t1: DUR + 0.1, draw(ctx, t) {
  const a = spring(t - (END0 + 2.0), SP.bouncy); if (a <= 0) return;
  const txt = 'Дача · шаҳри Норак', font = f(48, 900), w = measure(txt.toUpperCase(), font, 1) + 150, h = 104, y = 0.73 * H;
  ctx.save(); ctx.translate(W / 2, y); ctx.scale(a, a); shadow(ctx, 36, 12, 0.4); rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = C.acc; ctx.fill(); noShadow(ctx);
  ctx.font = font; ctx.letterSpacing = '1px'; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.fillText(txt.toUpperCase(), -w / 2 + 108, 16); ctx.letterSpacing = '0px';
  icon(ctx, 'map-pin', -w / 2 + 60, Math.sin((t - END0) * 5) * 5, 54, 'ink'); ctx.restore();
} });
cue(END0 + 2.0, 'pop', -12);
for (const [t, type] of TRX) if (type !== 'cut') cue(t, type === 'light' ? 'whoosh_l' : type.startsWith('whip') ? 'whoosh_s' : 'whoosh', type.startsWith('whip') ? -12 : -14); else cue(t, 'click', -17);
// ---------------------------------------------------------------- picture: shots, transitions, motion blur
const cache = new Map();
const key = (s, fi) => `../frames/E/${s.clip}/${String(fi + 1).padStart(5, '0')}.jpg`;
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
    // end card: the lake plate blurs and darkens under the title
    const endP = s.id === 'end' ? E.inOutCubic(prog(T, END0, END0 + 0.7)) : 0;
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
