// Reel F: riverside sauna dacha. Calm edit: every shot at real speed, soft dissolves,
// thin premium typography (Cormorant Garamond + Montserrat Light). No music.
import * as K from './core.js';
const { sparkles, spring, SP, E, clamp, prog, lerp, cue, W, H, TAU, shadow, noShadow, icon, measure, C } = K;

const FPS = 60;
const GOLD = '#E9C98B';
// [id, clip, src0, src1]  — all 1x
const LIST = [
  ['intro', '0307', 0.0, 3.7],
  ['house', '0343', 0.0, 3.9],
  ['fountain', '0341', 0.8, 6.3],
  ['yard', '0342', 0.0, 5.0],
  ['yard2', '0340', 0.0, 3.4],
  ['poolwalk', '0334', 0.0, 5.6],
  ['pool', '0333', 0.4, 5.6],
  ['terrace', '0335', 0.0, 9.0],
  ['sauna', '0318', 0.0, 16.1],
  ['stove', '0310', 0.6, 4.6],
  ['bed1', '0322', 0.0, 3.4],
  ['rooms', '0326', 0.0, 9.6],
  ['balcony', '0326', 14.6, 22.4],
  ['end', '0324', 0.0, 7.3],
];
const NFR = { '0307': 223, '0310': 482, '0311': 240, '0312': 124, '0314': 213, '0318': 971, '0322': 207, '0324': 439, '0325': 838, '0326': 1467, '0327': 1463, '0333': 361, '0334': 338, '0335': 821, '0340': 208, '0341': 512, '0342': 438, '0343': 234 };
let acc0 = 0;
const SH = LIST.map(([id, clip, a, b]) => { const d = b - a; const s = { id, clip, t0: acc0, t1: acc0 + d, keys: [[acc0, a], [acc0 + d, b]] }; acc0 += d; return s; });
const DUR = acc0; window.DUR = DUR;
const shotOf = (id) => SH.find((s) => s.id === id);
for (const s of SH) {
  const [a] = s.keys;
  s.src = (T) => a[1] + (T - a[0]);
  s.frame = (T) => clamp(Math.round(s.src(T) * FPS), 0, NFR[s.clip] - 1);
  s.speed = () => 1;
}
const at = (id, src) => { const s = shotOf(id); return s.t0 + (src - s.keys[0][1]); };
const T_ = (id) => shotOf(id).t0, T1 = (id) => shotOf(id).t1;
// soft transitions only
const TRX = SH.slice(0, -1).map((s, i) => [s.t1, [3, 7, 9, 12].includes(i) ? 'light' : 'dissolve', [3, 7, 9, 12].includes(i) ? 0.9 : 0.7]);
window.SHOTS = SH.map((s) => [s.id, s.clip, +s.t0.toFixed(3), +s.t1.toFixed(3), s.keys[0][1]]);

await K.loadIcons(['flame', 'waves', 'bed-double', 'droplets', 'trees', 'sofa', 'arrow-down', 'sun', 'shower-head', 'armchair']);
const SERIF = "'Cormorant Garamond'";
const fM = (s, w = 300) => `${w} ${Math.round(s)}px Montserrat`;
const fS = (s, w = 400, it = false) => `${it ? 'italic ' : ''}${w} ${Math.round(s)}px ${SERIF}`;
function txt(ctx, str, x, y, font, col = '#fff', track = 0, align = 'center', sh = 0.55) {
  ctx.font = font; ctx.letterSpacing = `${track}px`; ctx.textAlign = align; ctx.fillStyle = col;
  ctx.shadowColor = `rgba(0,0,0,${sh})`; ctx.shadowBlur = 18; ctx.shadowOffsetY = 3; ctx.fillText(str, x, y); ctx.letterSpacing = '0px'; noShadow(ctx);
}
const ease = (t, a, d) => E.outCubic(clamp((t - a) / d));

// ---- section label: thin gold rule, italic serif number, light spaced caps; top-left, inside the safe zone
function label({ t0, t1, n, text, sub = null }) {
  return { t0, t1, draw(ctx, t) {
    const a = ease(t, t0, 0.9), b = E.inCubic(prog(t, t1 - 0.6, t1)), al = a * (1 - b);
    if (al <= 0) return;
    const x = 84, y = 300;
    ctx.save(); ctx.globalAlpha = al;
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 110 * ease(t, t0, 1.1), y); ctx.stroke();
    if (n) txt(ctx, String(n).padStart(2, '0'), x + 132, y + 18, fS(66, 400, true), GOLD, 0, 'left', 0.6);
    const ty = y + 96, m = ease(t, t0 + 0.2, 1.0);
    ctx.save(); ctx.beginPath(); ctx.rect(x - 10, ty - 80, 1000, 100); ctx.clip();
    txt(ctx, text.toUpperCase(), x, ty + (1 - m) * 70, fM(64, 300), '#fff', 14, 'left', 0.75);
    ctx.restore();
    if (sub) { const s2 = ease(t, t0 + 0.5, 1.0); ctx.globalAlpha = al * s2; txt(ctx, sub, x, ty + 68, fS(52, 500, true), '#fff', 1, 'left', 0.75); }
    ctx.restore();
  } };
}
// ---- secondary tag: one italic serif word, low centre, with a thin gold rule
function tag({ t0, t1, text }) {
  return { t0, t1, draw(ctx, t) {
    const a = ease(t, t0, 1.0), b = E.inCubic(prog(t, t1 - 0.6, t1)), al = a * (1 - b); if (al <= 0) return;
    const y = 0.7 * H; ctx.save(); ctx.globalAlpha = al;
    txt(ctx, text, W / 2, y + (1 - a) * 24, fS(96, 500, true), '#fff', 1, 'center', 0.8);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2; const lw = 140 * ease(t, t0 + 0.3, 1.0); ctx.beginPath(); ctx.moveTo(W / 2 - lw / 2, y + 40); ctx.lineTo(W / 2 + lw / 2, y + 40); ctx.stroke();
    ctx.restore();
  } };
}
// ---- thin caption: words fade up one by one; emphasis in gold. Montserrat 400 (has Tajik letters)
function caption({ t0, t1, words, y = 0.66, emph = [], size = 70, maxW = 900 }) {
  const font = fM(size, 400), fontE = fM(size, 500), sp = measure(' ', font);
  const items = words.map(([w, s, e], i) => ({ w, s, e, em: emph.includes(i), width: measure(w, emph.includes(i) ? fontE : font, 1) }));
  const lines = [[]]; let lw = 0;
  for (const it of items) { const add = (lines.at(-1).length ? sp : 0) + it.width; if (lw + add > maxW && lines.at(-1).length) { lines.push([]); lw = 0; } lines.at(-1).push(it); lw += (lines.at(-1).length > 1 ? sp : 0) + it.width; }
  const LH = size * 1.36;
  lines.forEach((ln, li) => { const tot = ln.reduce((a, it, k) => a + it.width + (k ? sp : 0), 0); let x = W / 2 - tot / 2; ln.forEach((it) => { it.x = x; it.li = li; x += it.width + sp; }); });
  const y0 = y * H - ((lines.length - 1) * LH) / 2;
  return { t0, t1, draw(ctx, t) {
    const out = E.inCubic(prog(t, t1 - 0.35, t1));
    // soft dark band behind the lines for legibility (no hard plate)
    const band = ease(t, t0, 0.4) * (1 - out);
    const g = ctx.createLinearGradient(0, y0 - LH * 1.3, 0, y0 + lines.length * LH + 10);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, `rgba(0,0,0,${0.38 * band})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, y0 - LH * 1.3, W, lines.length * LH + LH * 1.4);
    for (const it of items) {
      const lt = t - (it.s - 0.08); if (lt < 0) continue;
      const a = clamp(lt / 0.25) * (1 - out), dy = 18 * (1 - E.outCubic(clamp(lt / 0.4)));
      ctx.save(); ctx.globalAlpha = a;
      txt(ctx, it.w, it.x, y0 + it.li * LH + dy, it.em ? fontE : font, it.em ? GOLD : '#fff', 1, 'left', 0.7);
      ctx.restore();
    }
  } };
}

// ---------------------------------------------------------------- graphics
const g = [];
const END0 = T_('end') + 0.6;
// opening title
g.push({ t0: 0.2, t1: 3.6, draw(ctx, t) {
  const a = ease(t, 0.25, 1.0), b = E.inCubic(prog(t, 3.0, 3.6)), al = a * (1 - b); if (al <= 0) return;
  ctx.save(); ctx.globalAlpha = al;
  txt(ctx, 'ДАЧА', W / 2, 0.205 * H, fM(54, 300), '#fff', 26, 'center', 0.8);
  txt(ctx, 'с сауной', W / 2, 0.205 * H + 150 + (1 - a) * 30, fS(170, 500, true), '#fff', 1, 'center', 0.8);
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2; const lw = 200 * ease(t, 0.6, 1.2); ctx.beginPath(); ctx.moveTo(W / 2 - lw / 2, 0.205 * H + 210); ctx.lineTo(W / 2 + lw / 2, 0.205 * H + 210); ctx.stroke();
  ctx.restore();
} });
cue(0.25, 'shimmer', -22);
g.push(caption({ t0: 0.0, t1: 2.3, y: 0.7, emph: [3], words: [['Боз', 0.0, 0.5], ['як', 0.5, 0.7], ['дачаи', 0.7, 0.96], ['саунадори', 0.96, 1.6], ['дигар', 1.6, 1.78]] }));
// yard
g.push(label({ t0: T_('house') + 0.4, t1: T1('yard2') - 0.3, n: 1, text: 'Двор', sub: 'дом и территория' })); cue(T_('house') + 0.4, 'click', -22);
g.push(tag({ t0: T_('fountain') + 0.6, t1: T1('fountain') - 0.4, text: 'фонтан' }));
g.push(sparkles({ t0: T_('fountain') + 1.0, t1: T1('fountain') - 0.2, x: 0.33, y: 0.6, n: 6, spread: 200, seed: 7, size: 22 })); cue(T_('fountain') + 1.0, 'water', -24);
// pool
g.push(label({ t0: T_('poolwalk') + 0.6, t1: T1('pool') - 0.3, n: 2, text: 'Бассейн' })); cue(T_('poolwalk') + 0.6, 'click', -22);
g.push(sparkles({ t0: T_('pool') + 0.8, t1: T1('pool') - 0.2, x: 0.5, y: 0.62, n: 6, spread: 260, seed: 12, size: 22 })); cue(T_('pool') + 0.8, 'shimmer', -24);
// terrace + river
g.push(label({ t0: T_('terrace') + 0.5, t1: T1('terrace') - 0.3, n: 3, text: 'Терраса' })); cue(T_('terrace') + 0.5, 'click', -22);
g.push(tag({ t0: T_('terrace') + 4.8, t1: T1('terrace') - 0.4, text: 'вид на реку' }));
// sauna block (his words, word-timed)
g.push(label({ t0: T_('sauna') + 0.5, t1: T1('stove') - 0.3, n: 4, text: 'Сауна', sub: 'комната отдыха · душ · парная' })); cue(T_('sauna') + 0.5, 'click', -22);
const S = (src) => at('sauna', src);
g.push(caption({ t0: S(0) + 0.05, t1: S(2.9), emph: [2, 4, 5], words: [['Дар', S(0.0), S(0.2)], ['дохили', S(0.2), S(0.46)], ['сауна', S(0.46), S(0.86)], ['буша,', S(0.86), S(1.28)], ['ҷои', S(1.28), S(1.7)], ['нишаст', S(1.7), S(2.12)]] }));
g.push(caption({ t0: S(4.0), t1: S(6.2), emph: [3], words: [['Дар', S(4.06), S(4.26)], ['дарунаш', S(4.26), S(4.78)], ['буша,', S(4.78), S(5.14)], ['душ', S(5.14), S(5.3)]] }));
g.push(caption({ t0: S(8.0), t1: S(10.6), emph: [2], words: [['Сауна', S(8.06), S(8.86)], ['худаш', S(8.86), S(9.26)], ['алоҳида', S(9.26), S(9.78)]] }));
// bedrooms (thin, no numbers)
g.push(label({ t0: T_('bed1') + 0.5, t1: T1('rooms') - 0.3, n: 5, text: 'Спальни' })); cue(T_('bed1') + 0.5, 'click', -22);
// balcony + booking line
g.push(label({ t0: T_('balcony') + 0.4, t1: T_('balcony') + 2.0, n: 6, text: 'Балкон' })); cue(T_('balcony') + 0.4, 'click', -22);
const Bk = (src) => at('balcony', src);
g.push(caption({ t0: Bk(16.75), t1: Bk(20.9), y: 0.68, emph: [1, 4], words: [['Барои', Bk(16.86), Bk(17.5)], ['брон', Bk(17.5), Bk(17.8)], ['кардан,', Bk(17.8), Bk(18.22)], ['ба', Bk(18.26), Bk(18.4)], ['рақамҳои', Bk(18.4), Bk(18.98)], ['зери', Bk(18.98), Bk(19.24)], ['навор', Bk(19.24), Bk(19.58)], ['занг', Bk(19.58), Bk(19.9)], ['занен', Bk(19.9), Bk(20.18)]] }));
// end card over the blurred view
const rows = [['Сауна', 'flame'], ['Комната отдыха', 'armchair'], ['Душ', 'shower-head'], ['Бассейн', 'waves'], ['Фонтан', 'droplets'], ['Терраса у реки', 'sun'], ['Спальни', 'bed-double']];
g.push({ t0: END0, t1: DUR + 0.1, draw(ctx, t) {
  const a = ease(t, END0, 1.2); ctx.save(); ctx.globalAlpha = a;
  txt(ctx, 'ДАЧА', W / 2, 0.19 * H, fM(54, 300), '#fff', 26);
  txt(ctx, 'с сауной', W / 2, 0.19 * H + 150, fS(170, 500, true), '#fff', 1);
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2; const lw = 200 * ease(t, END0 + 0.3, 1.0); ctx.beginPath(); ctx.moveTo(W / 2 - lw / 2, 0.19 * H + 210); ctx.lineTo(W / 2 + lw / 2, 0.19 * H + 210); ctx.stroke();
  ctx.restore();
  rows.forEach(([l, ic], i) => {
    const r = ease(t, END0 + 0.7 + i * 0.28, 0.8); if (r <= 0) return;
    const y = 0.37 * H + i * 104, x = 250;
    ctx.save(); ctx.globalAlpha = r; ctx.translate((1 - r) * -40, 0);
    ctx.strokeStyle = 'rgba(233,201,139,0.9)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y - 16, 36, 0, TAU); ctx.stroke();
    icon(ctx, ic, x, y - 16, 36, 'white');
    txt(ctx, l.toUpperCase(), x + 70, y, fM(44, 300), '#fff', 6, 'left');
    ctx.restore();
  });
  const p = ease(t, END0 + 3.0, 1.0); if (p > 0) {
    ctx.save(); ctx.globalAlpha = p; const y = 0.74 * H;
    txt(ctx, 'Барои брон — рақамҳо зери навор', W / 2, y, fS(66, 500, true), GOLD, 1);
    for (let i = 0; i < 3; i++) { const q = ((t - END0) * 0.9 + i / 3) % 1; ctx.globalAlpha = p * Math.sin(Math.PI * q); icon(ctx, 'arrow-down', W / 2, y + 60 + q * 70, 44, 'white'); }
    ctx.restore();
  }
} });
rows.forEach((r, i) => cue(END0 + 0.7 + i * 0.28, 'blip', -26));
cue(END0, 'shimmer', -20);
for (const [t] of TRX) cue(t, 'whoosh_l', -26);
const cache = new Map();
const key = (s, fi) => `../frames/F/${s.clip}/${String(fi + 1).padStart(5, '0')}.jpg`;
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
  if (type === 'dissolve') return [[A, {}], [B, { alpha: E.inOutSine(p) }]];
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
  { const tg = c.createLinearGradient(0, 0, 0, H * 0.32); tg.addColorStop(0, 'rgba(0,0,0,0.42)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = tg; c.fillRect(0, 0, W, H * 0.32); }
  // graphics
  for (const el of g) if (T >= el.t0 && T <= el.t1) { c.save(); el.draw(c, T); c.restore(); }
  if (K.R3) K.render3D(c, T);
}

const canvas = document.getElementById('c'); canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
const layer = document.createElement('canvas'); layer.width = W; layer.height = H; const lctx = layer.getContext('2d');
const acc = document.createElement('canvas'); acc.width = W; acc.height = H; const actx = acc.getContext('2d');
window.seek = async (T) => {
  // more sub-frames where the picture moves fast (transitions, ramps)
  const s = shotAt(T), fast = trxAt(T) || s.speed(T) > 1.6;
  const n = trxAt(T) ? 2 : 1, shutter = 0.5;
  actx.globalCompositeOperation = 'source-over'; actx.globalAlpha = 1; actx.clearRect(0, 0, W, H);
  actx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const ts = Math.min(DUR - 1e-4, Math.max(0, T + ((i + 0.5) / n - 0.5) * (shutter / FPS) ));
    await paint(lctx, ts); actx.globalAlpha = 1 / n; actx.drawImage(layer, 0, 0);
  }
  actx.globalAlpha = 1; actx.globalCompositeOperation = 'source-over';
  ctx.globalCompositeOperation = 'copy'; ctx.drawImage(acc, 0, 0); ctx.globalCompositeOperation = 'source-over';
};
window.ready = true;
