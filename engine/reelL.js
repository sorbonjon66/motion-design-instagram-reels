// Reel L: dacha with sauna, rest room, bedrooms and banquet hall — presenter names every room.
// Format asked for: little decoration, the CAPTIONS carry the motion — every word flies in from a different edge
// of the frame and leaves its own way. Phone numbers on the end card.
import * as K from './core.js';
import { F, P, font, loadEmoji, word, line, emoji, card, glint, bubbles, glass } from './fxH.js';
const { spring, SP, E, clamp, prog, lerp, cue, W, H, TAU, hash, sparkles } = K;

const FPS = 60;
const CLIPFPS = {};
const NFR = { '9700': 173, '9703': 327, '9704': 256, '9706': 271, '9707': 147, '9708': 146, '9709': 243, '9710': 172, '9711': 168, '9712': 106, '9713': 370, '9714': 164, '9715': 262, '9725': 247 };
const MATTE = { '9700': [[1, 173]] };
const MASKWORD = 'ДАЧА';
// [id, clip, src0, src1, transition-out, duration, camera zoom [from, to], speed]
const LIST = [
  ['hook', '9700', 0.0, 2.85, 'zoom', 0.6, [1.0, 1.06]],
  ['sauna', '9703', 0.8, 4.3, 'whipL', 0.5, [1.0, 1.05]],
  ['sauna2', '9704', 0.0, 4.2, 'slices', 0.7, [1.0, 1.05], 1.3],
  ['stove', '9706', 0.5, 4.4, 'iris', 0.7, [1.02, 1.08]],
  ['rest', '9707', 0.0, 2.4, 'whipU', 0.5],
  ['rest2', '9708', 0.0, 2.4, 'sheet', 0.7],
  ['bath', '9709', 0.0, 4.0, 'flip', 0.8],
  ['bed1', '9710', 0.0, 2.8, 'whipL', 0.5],
  ['bed2', '9711', 0.0, 2.8, 'diag', 0.7],
  ['hall', '9712', 0.0, 1.75, 'zoom', 0.6],
  ['banq', '9713', 0.6, 5.0, 'light', 0.8],
  ['banq2', '9714', 0.0, 2.7, 'whipL', 0.5],
  ['banq3', '9715', 0.0, 4.3, 'slices', 0.7, [1.0, 1.05], 1.3],
  ['cta', '9725', 0.0, 4.1, 'blur', 0.9, [1.0, 1.05]],
  ['end', '9700', 0.4, 2.85, null, 0, [1.1, 1.16], 0.5],
];
let acc0 = 0;
const SH = LIST.map(([id, clip, a, b, tr, d, zoom, sp]) => { sp = sp || 1; const s = { id, clip, a, b, tr, d, sp, zoom: zoom || [1.0, 1.045], t0: acc0, t1: acc0 + (b - a) / sp }; acc0 += (b - a) / sp; return s; });
const DUR = acc0; window.DUR = DUR; window.FPS = FPS;
const SHO = Object.fromEntries(SH.map((s) => [s.id, s]));
for (const s of SH) { s.fps = CLIPFPS[s.clip] || 60; s.src = (T) => s.a + (T - s.t0) * s.sp; s.frame = (T) => clamp(Math.round(s.src(T) * s.fps), 0, NFR[s.clip] - 1); }
const T0 = (id) => SHO[id].t0, T1 = (id) => SHO[id].t1, at = (id, src) => SHO[id].t0 + (src - SHO[id].a) / SHO[id].sp;
const TRX = SH.filter((s) => s.tr).map((s) => ({ c: s.t1, type: s.tr, d: s.d, A: s, B: SH[SH.indexOf(s) + 1] }));
window.SHOTS = SH.map((s) => [s.id, s.clip, +s.t0.toFixed(3), +s.t1.toFixed(3), s.a]);

await loadEmoji(['hot_springs', 'bed', 'shower', 'telephone_receiver', 'sparkles', 'couch_and_lamp', 'fire']);
await K.init3D();
const UNB = 'node_modules/@fontsource/unbounded/files/unbounded-cyrillic-900-normal.woff';

// ================================================================ GRAPHICS (kept sparse on purpose)
const g = [];
const add = (...els) => g.push(...els);
const S = (id, dt) => T0(id) + dt;
const chip = (id, dt, name, x, y, o = {}) => { const t0 = S(id, dt), t1 = o.t1 ?? T1(id) - 0.05; add(burst({ t0: t0 + 0.08, x, y, r: o.r || 120 })); add(emoji({ t0, t1, name, x, y, size: o.size || 150, disc: true, rot: o.rot ?? (hash(x * 99, y * 77) - 0.5) * 24, bob: 8 })); cue(t0 + 0.05, o.snd || 'pop', -19); };
// captions: [word, source time] in shot id; the phrase leaves at `outAt` (source time) or near the shot end
const say = (id, ws, outAt, seed) => add(flyCap({ words: ws.map(([w, s]) => [w, at(id, s)]), out: outAt != null ? at(id, outAt) : T1(id) - 0.4, seed }));
let cs = 1;
for (const [id, ws, o] of [
  ['hook', [['Боз', 0.0], ['як', 0.39], ['дачаи', 0.78], ['*саунадори*', 1.12], ['дигар!', 1.76]], 2.45],
  ['sauna', [['*Саунаашро*', 1.3], ['ҳам', 1.95], ['бинем', 2.42]], 3.5],
  ['rest', [['Ин', 0.0], ['ҷо', 0.15], ['ҷои', 0.4], ['*нишастан*', 0.62]], 1.8],
  ['bath', [['Ин', 0.0], ['ҷо', 0.15], ['бошад,', 0.32], ['*санузел*', 0.6]], 2.2],
  ['bed1', [['*Якум*', 0.0], ['спальня', 0.6]], 1.9],
  ['bed2', [['Ин', 0.0], ['ҷо', 0.1], ['бошад,', 0.3], ['*дуюм*', 0.56], ['спальня', 0.86]], 2.1],
  ['banq', [['Дар', 0.98], ['ин', 1.3], ['ҷо', 1.55], ['бошад,', 1.82], ['*банкет-зал*', 2.1]], 3.7],
  ['cta', [['Барои', 0.0], ['брон', 0.5], ['кардан', 0.8], ['ба', 1.1], ['*рақамҳои*', 1.25], ['зери', 1.74], ['навор', 2.0], ['занг', 2.28], ['занед!', 2.48]], 3.55],
]) say(id, ws, o, cs++);
window.SUBS = g.filter((el) => el.words).map((el) => [el.words[0].t - 0.1, el.t1 - 0.4, el.words.map((w) => w.txt).join(' ')]);

add(storyBar({ t0: 0.25, t1: T0('end') + 0.2, cuts: [0, T0('sauna'), T0('rest'), T0('bed1'), T0('banq'), T0('cta')] }));
// ---- HOOK: ДАЧА behind the presenter (person matte), the only big word in the reel
add(word({ t0: S('hook', 0.05), t1: T1('hook') + 0.2, text: 'ДАЧА', y: 0.33, size: 210, grad: ['#FFFFFF', '#FFE9C2'], style: 'rise', stagger: 0.07, out: 'none', layer: 'behind', sh: 0.2, track: 8 }));
cue(S('hook', 0.05), 'impact', -16);
// ---- one quiet accent per part
chip('sauna2', 0.6, 'hot_springs', 0.8, 0.27);
add(steam({ t0: S('stove', 0.0), t1: T1('stove') + 0.3, x: 0.5, y: 0.9, w: 0.7 }));
add(glint({ t0: S('rest2', 0.2), t1: S('rest2', 1.5), y: 0.3, h: 0.2 }));
chip('bath', 2.4, 'shower', 0.8, 0.27, { snd: 'water' });
chip('bed2', 1.6, 'bed', 0.2, 0.27);
add(glint({ t0: S('banq2', 0.2), t1: S('banq2', 1.6), y: 0.14, h: 0.16 }));
add(sparkles({ t0: S('banq3', 0.3), t1: T1('banq3'), x: 0.5, y: 0.13, n: 6, spread: 300, seed: 6, size: 22 }));
cue(S('rest2', 0.2), 'shimmer', -26); cue(S('banq2', 0.2), 'shimmer', -26);

// ---- END CARD: 3-D ДАЧА, phone numbers front and centre
const END0 = T0('end');
const mDacha = await K.make3D({ text: 'ДАЧА', fontUrl: UNB, size: 230, depth: 76, face: 0xFFFFFF, side: 0xC98E2B, metal: 0.2, rough: 0.3 });
K.title3D({ t0: END0 + 0.05, t1: DUR + 0.1, mesh: mDacha, anim: (lt) => { const a = spring(lt, SP.wobbly), z = lerp(-1800, 0, E.outExpo(clamp(lt / 1.0))); return { x: 0.5, y: 0.17, z, s: 0.8 * clamp(a * 1.15), rx: (1 - spring(lt, SP.bouncy)) * -1.3 - 0.1, ry: Math.sin(lt * 1.5) * 0.24, rz: 0 }; } });
add(line({ t0: END0 + 0.4, t1: DUR + 0.1, text: 'бо сауна ва банкет-зал', y: 0.25, size: 70, fam: F.ui, wt: 600, col: P.gold2 }));
add(phoneCard({ t0: END0 + 0.8, t1: DUR + 0.1, y: 0.44, nums: ['+992 17 110 10 20', '+992 88 470 00 01'] }));
cue(END0, 'riser', -20); cue(END0 + 0.8, 'impact', -18); cue(END0 + 1.1, 'pop', -18); cue(END0 + 1.35, 'pop', -18);

for (const tr of TRX) {
  const n = { whipL: 'whoosh', whipU: 'whoosh', zoom: 'whoosh_l', slices: 'whoosh_s', sheet: 'whoosh_s', flip: 'whoosh_s', iris: 'whoosh_s', diag: 'whoosh_s', light: 'shimmer', blur: 'whoosh_l' }[tr.type];
  cue(tr.c, n, tr.type.startsWith('whip') || tr.type === 'zoom' ? -18 : -24, tr.type === 'whipL' ? 0.4 : 0);
}
window.VO = [['9700', 0.0, 2.5, at('hook', 0.0)], ['9703', 1.1, 3.2, at('sauna', 1.1)], ['9707', 0.0, 1.3, at('rest', 0.0)], ['9709', 0.0, 1.55, at('bath', 0.0)], ['9710', 0.0, 1.4, at('bed1', 0.0)], ['9711', 0.0, 1.8, at('bed2', 0.0)], ['9713', 0.8, 3.2, at('banq', 0.8)], ['9725', 0.0, 3.05, at('cta', 0.0)]];
// word whooshes: every caption word gets a tiny swish as it flies in
for (const el of g) if (el.words) for (const w of el.words) cue(w.t - 0.05, 'whoosh_s', -30, (hash(w.t * 10, 3) - 0.5) * 1.4);

function phoneCard({ t0, t1, y, nums }) {
  const fN = font(86, 800), wN = Math.max(...nums.map((n) => K.measure(n, fN, 1))), w = wN + 220, rh = 150, h = rh * nums.length + 130;
  const ems = nums.map((_, i) => emoji({ t0: t0 + 0.3 + i * 0.25, t1, name: 'telephone_receiver', x: (W / 2 - w / 2 + 80) / W, y: (y * H + 122 + i * rh) / H, size: 96, rot: -12, bob: 3 }));
  return { t0, t1, draw(ctx, t) {
    const lt = t - t0; if (lt < 0) return; const q = E.outExpo(clamp(lt / 0.6)), x0 = W / 2 - w / 2, y0 = y * H;
    ctx.save(); ctx.globalAlpha = clamp(lt / 0.15); ctx.translate(0, 60 * (1 - q));
    glass(ctx, x0, y0, w, h, 40, { dark: true, border: 'rgba(255,226,163,0.85)' });
    ctx.font = font(36, 700); ctx.letterSpacing = '5px'; ctx.fillStyle = P.gold2; ctx.textAlign = 'center'; ctx.fillText('БАРОИ БРОН ЗАНГ ЗАНЕД', W / 2, y0 + 58); ctx.letterSpacing = '0px';
    nums.forEach((n, i) => { const lq = E.outExpo(clamp((lt - 0.3 - i * 0.25) / 0.5)); if (lq <= 0) return; ctx.save(); ctx.globalAlpha *= lq; ctx.font = fN; ctx.letterSpacing = '1px'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(n, x0 + 140 + 80 * (1 - lq), y0 + 150 + i * rh); ctx.restore(); });
    ctx.restore();
    for (const e of ems) if (t >= e.t0) { ctx.save(); ctx.translate(0, 60 * (1 - q)); e.draw(ctx, t); ctx.restore(); }
  } };
}
// ================================================================ ELEMENTS (new for this reel)
// Word-by-word captions at normal subtitle size. Every word enters from a different EDGE of the frame
// (left, right, top, bottom — in turn, shuffled) with a short motion trail, and every word leaves its own way:
// flies off to an edge, shrinks away, drops with a spin, floats up and fades, or swells and dissolves.
// *word* = gold accent (slightly larger).
function flyCap({ words, out, y = 0.73, size = 96, maxW = 940, seed = 0, layer = 'front' }) {
  const toks = words.map(([w, t]) => { const acc = w.startsWith('*'), txt = w.replace(/\*/g, '').toUpperCase(), sz = acc ? size * 1.18 : size; return { acc, txt, t, sz, wd: K.measure(txt, font(sz, 900), 1.5) }; });
  const sp = size * 0.32, lines = [[]]; let lw = 0;
  for (const k of toks) { const add = (lines.at(-1).length ? sp : 0) + k.wd; if (lw + add > maxW && lines.at(-1).length) { lines.push([]); lw = 0; } lines.at(-1).push(k); lw += (lines.at(-1).length > 1 ? sp : 0) + k.wd; }
  const LH = size * 1.22, y0 = y * H - ((lines.length - 1) * LH) / 2;
  const edges = [0, 1, 2, 3].sort((a, b) => hash(a + 1, seed + 2) - hash(b + 1, seed + 2));
  let n = 0;
  lines.forEach((ln, li) => { const tot = ln.reduce((a, x, k) => a + x.wd + (k ? sp : 0), 0); let xx = W / 2 - tot / 2; ln.forEach((w) => {
    w.cx = xx + w.wd / 2; w.cy = y0 + li * LH; xx += w.wd + sp; w.k = n;
    const e = edges[n % 4]; // start just outside one edge of the video
    [w.sx, w.sy] = e === 0 ? [-w.wd, w.cy + (hash(n, seed) - 0.5) * 300] : e === 1 ? [W + w.wd, w.cy + (hash(n, seed) - 0.5) * 300] : e === 2 ? [w.cx + (hash(n, seed) - 0.5) * 400, -150] : [w.cx + (hash(n, seed) - 0.5) * 400, H + 150];
    w.rot0 = (hash(n, seed + 4) - 0.5) * 0.9; w.exit = (n + Math.floor(hash(seed, 9) * 5)) % 5; n++;
  }); });
  const all = lines.flat(), t0 = Math.min(...all.map((w) => w.t)) - 0.5;
  return { t0, t1: out + 0.7, layer, words: all, draw(ctx, t) {
    for (const w of all) for (const gk of [3, 2, 1, 0]) {
      const tt = t - gk * 0.025, lt = tt - (w.t - 0.32); if (lt < 0) continue;
      const q = E.outExpo(clamp(lt / 0.42)), land = spring(lt - 0.25, SP.snappy), to = out + w.k * 0.06, xo = clamp((tt - to) / 0.4), xe = E.inCubic(xo);
      if (gk && q > 0.985 && xo <= 0) continue;
      let px = lerp(w.sx, w.cx, q), py = lerp(w.sy, w.cy, q), rot = w.rot0 * (1 - q), sc = lt > 0.25 ? 0.92 + 0.08 * land : 0.92, al = clamp(lt / 0.05);
      if (xo > 0) {
        if (w.exit === 0) { const d = w.k % 2 ? 1 : -1; px += d * (W * 0.7) * xe; rot += d * 0.5 * xe; }
        else if (w.exit === 1) { sc *= 1 - xe; }
        else if (w.exit === 2) { py += 700 * xe * xe; rot += 1.4 * xe; }
        else if (w.exit === 3) { py -= 160 * xe; al *= 1 - xe; }
        else { sc *= 1 + 1.4 * xe; al *= 1 - xe; }
        if (w.exit !== 3 && w.exit !== 4) al *= 1 - clamp((xo - 0.6) / 0.4);
      }
      ctx.save(); ctx.globalAlpha *= al * (gk ? 0.22 / gk : 1); ctx.translate(px, py - w.sz * 0.35); ctx.rotate(rot); ctx.scale(sc, sc);
      ctx.font = font(w.sz, 900); ctx.letterSpacing = '1.5px'; ctx.textAlign = 'center';
      if (!gk) { ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineJoin = 'round'; ctx.strokeText(w.txt, 0, w.sz * 0.35 + 2); ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 4; }
      if (w.acc) { const gr = ctx.createLinearGradient(0, -w.sz * 0.4, 0, w.sz * 0.4); gr.addColorStop(0, P.gold2); gr.addColorStop(1, P.gold); ctx.fillStyle = gr; } else ctx.fillStyle = '#fff';
      ctx.fillText(w.txt, 0, w.sz * 0.35); ctx.restore();
    }
    ctx.letterSpacing = '0px';
  } };
}
function storyBar({ t0, t1, cuts }) {
  return { t0, t1, draw(ctx, t) {
    const a = clamp((t - t0) / 0.4) * (1 - clamp((t - t1 + 0.3) / 0.3)), m = 0.075 * W, gap = 10, n = cuts.length - 1, sw = (W - 2 * m - gap * (n - 1)) / n, y = 0.062 * H;
    ctx.save(); ctx.globalAlpha = a;
    for (let i = 0; i < n; i++) { const x = m + i * (sw + gap), f = clamp((t - cuts[i]) / (cuts[i + 1] - cuts[i]));
      K.rr(ctx, x, y, sw, 6, 3); ctx.fillStyle = 'rgba(255,255,255,0.32)'; ctx.fill();
      if (f > 0) { K.rr(ctx, x, y, sw * f, 6, 3); ctx.fillStyle = i === n - 1 ? P.gold : '#fff'; ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 6; ctx.fill(); ctx.shadowBlur = 0; } }
    ctx.restore();
  } };
}
function burst({ t0, x, y, r = 120 }) {
  return { t0, t1: t0 + 0.6, draw(ctx, t) {
    const p = clamp((t - t0) / 0.55), e = E.outCubic(p); ctx.save(); ctx.translate(x * W, y * H); ctx.globalAlpha = 1 - p;
    ctx.strokeStyle = P.gold2; ctx.lineWidth = 4 * (1 - p) + 1; ctx.beginPath(); ctx.arc(0, 0, r * (0.6 + 0.9 * e), 0, TAU); ctx.stroke();
    ctx.lineCap = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5 * (1 - p) + 1;
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + 0.2, r0 = r * (0.8 + 0.7 * e), r1 = r0 + 40 * (1 - p); ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke(); }
    ctx.restore();
  } };
}
function rays({ t0, t1, x, y, layer = 'front' }) {
  return { t0, t1, layer, draw(ctx, t) {
    const lt = t - t0, a = clamp(lt / 0.6) * (1 - clamp((t - t1 + 0.4) / 0.4)), cx = x * W, cy = y * H;
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(cx, cy); ctx.rotate(lt * 0.08);
    for (let i = 0; i < 14; i++) { const an = (i / 14) * TAU, wd = 0.06 + 0.05 * hash(i, 4), L = H * 0.9; const gr = ctx.createLinearGradient(0, 0, Math.cos(an) * L, Math.sin(an) * L); const k = (0.18 + 0.12 * Math.sin(lt * 1.5 + i * 1.7)) * a; gr.addColorStop(0, `rgba(255,236,190,${k})`); gr.addColorStop(1, 'rgba(255,236,190,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an - wd) * L, Math.sin(an - wd) * L); ctx.lineTo(Math.cos(an + wd) * L, Math.sin(an + wd) * L); ctx.closePath(); ctx.fill(); }
    const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 260); gr.addColorStop(0, `rgba(255,245,215,${0.55 * a})`); gr.addColorStop(1, 'rgba(255,245,215,0)'); ctx.fillStyle = gr; ctx.fillRect(-260, -260, 520, 520);
    ctx.restore();
  } };
}
function flare({ t0, t1, x, y }) {
  return { t0, t1, draw(ctx, t) {
    const lt = t - t0, a = clamp(lt / 0.5) * (1 - clamp((t - t1 + 0.4) / 0.4)), px = x * W + Math.sin(lt * 0.7) * 14, py = y * H, cx = W / 2, cy = H / 2;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    let gr = ctx.createRadialGradient(px, py, 0, px, py, 340); gr.addColorStop(0, `rgba(255,250,235,${0.75 * a})`); gr.addColorStop(0.25, `rgba(255,220,160,${0.3 * a})`); gr.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = gr; ctx.fillRect(px - 340, py - 340, 680, 680);
    gr = ctx.createLinearGradient(px - W, py, px + W, py); gr.addColorStop(0, 'rgba(140,190,255,0)'); gr.addColorStop(0.5, `rgba(200,225,255,${0.5 * a})`); gr.addColorStop(1, 'rgba(140,190,255,0)'); ctx.fillStyle = gr; ctx.fillRect(px - W, py - 4, 2 * W, 8);
    [[0.35, 50, '255,190,120'], [0.7, 26, '160,220,255'], [1.25, 90, '255,160,200'], [1.6, 36, '200,255,200']].forEach(([k, r, c]) => { const gx = px + (cx - px) * k * 2, gy = py + (cy - py) * k * 2; const g2 = ctx.createRadialGradient(gx, gy, 0, gx, gy, r); g2.addColorStop(0, `rgba(${c},${0.18 * a})`); g2.addColorStop(0.7, `rgba(${c},${0.1 * a})`); g2.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(gx, gy, r, 0, TAU); ctx.fill(); });
    ctx.restore();
  } };
}
function caustics({ t0, t1, y0, y1 }) {
  return { t0, t1, draw(ctx, t) {
    const lt = t - t0, a = clamp(lt / 0.4) * (1 - clamp((t - t1 + 0.35) / 0.35));
    ctx.save(); ctx.beginPath(); ctx.rect(0, y0 * H, W, (y1 - y0) * H); ctx.clip(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const yy = lerp(y0, y1, (i + 0.5) / 26) * H, ph = hash(i, 8) * TAU; ctx.strokeStyle = `rgba(210,250,255,${(0.10 + 0.12 * Math.sin(lt * 2 + ph) ** 2) * a})`; ctx.lineWidth = 2 + 4 * hash(i, 2);
      ctx.beginPath(); for (let x = -20; x <= W + 20; x += 30) { const v = Math.sin(x * 0.012 + lt * 1.8 + ph) * 14 + Math.sin(x * 0.031 - lt * 2.6 + i) * 7; x < 0 ? ctx.moveTo(x, yy + v) : ctx.lineTo(x, yy + v); } ctx.stroke(); }
    ctx.restore();
  } };
}
function ripples({ t0, t1, x, y }) {
  return { t0, t1, draw(ctx, t) {
    const lt = t - t0, b = 1 - clamp((t - t1 + 0.3) / 0.3);
    for (let k = 0; k < 3; k++) { const ph = (lt * 0.6 + k / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - ph) * 0.6 * b * clamp(lt / 0.3); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x * W, y * H, 60 + ph * 300, (60 + ph * 300) * 0.28, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
  } };
}
function halo({ t0, t1, x, y, col = '255,225,170', layer = 'front' }) {
  return { t0, t1, layer, draw(ctx, t) {
    const lt = t - t0, a = clamp(lt / 0.5) * (1 - clamp((t - t1 + 0.4) / 0.4)) * (0.8 + 0.2 * Math.sin(lt * 3)), r = 420;
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const gr = ctx.createRadialGradient(x * W, y * H, 0, x * W, y * H, r); gr.addColorStop(0, `rgba(${col},${0.42 * a})`); gr.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = gr; ctx.fillRect(x * W - r, y * H - r, 2 * r, 2 * r); ctx.restore();
  } };
}
function bokeh({ t0, t1, n = 14, seed = 1 }) {
  return { t0, t1, draw(ctx, t) {
    const lt = t - t0, a = clamp(lt / 0.6) * (1 - clamp((t - t1 + 0.4) / 0.4));
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < n; i++) { const px = (hash(i, seed) * W + Math.sin(lt * 0.4 + i) * 40), py = ((hash(i, seed + 1) * H - lt * (20 + 30 * hash(i, 5))) % H + H) % H, r = 14 + 40 * hash(i, seed + 2), k = 0.16 * a * (0.5 + 0.5 * Math.sin(lt * 1.2 + i));
      const gr = ctx.createRadialGradient(px, py, r * 0.6, px, py, r); gr.addColorStop(0, `rgba(255,226,170,${k})`); gr.addColorStop(0.85, `rgba(255,226,170,${k * 1.4})`); gr.addColorStop(1, 'rgba(255,226,170,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill(); }
    ctx.restore();
  } };
}
// viewfinder brackets that snap onto an area (no text)
function vf({ t0, t1, x, y, w, h }) {
  return { t0, t1, draw(ctx, t) {
    const lt = t - t0, q = spring(lt, SP.snappy), b = E.inCubic(prog(t, t1 - 0.25, t1)), cx = x * W, cy = y * H, ww = w * W * (1.5 - 0.5 * q), hh = h * H * (1.5 - 0.5 * q), L = 60;
    ctx.save(); ctx.globalAlpha = clamp(lt / 0.1) * (1 - b); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 10;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const px = cx + sx * ww / 2, py = cy + sy * hh / 2; ctx.beginPath(); ctx.moveTo(px, py - sy * L); ctx.lineTo(px, py); ctx.lineTo(px - sx * L, py); ctx.stroke(); }
    const sc = (lt * 0.8) % 1; ctx.globalAlpha *= 0.5 * Math.sin(Math.PI * sc); ctx.strokeStyle = P.gold2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - ww / 2 + 20, cy - hh / 2 + hh * sc); ctx.lineTo(cx + ww / 2 - 20, cy - hh / 2 + hh * sc); ctx.stroke();
    ctx.globalAlpha = clamp(lt / 0.1) * (1 - b); ctx.fillStyle = '#E5484D'; ctx.beginPath(); ctx.arc(cx - ww / 2 + 26, cy - hh / 2 + 26, 7 * (0.6 + 0.4 * Math.sin(lt * 8)), 0, TAU); ctx.fill();
    ctx.restore();
  } };
}
function speedLines({ t0, t1 }) {
  return { t0, t1, draw(ctx, t) {
    const lt = t - t0, a = clamp(lt / 0.3) * (1 - clamp((t - t1 + 0.3) / 0.3));
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 22; i++) { const side = i % 2 ? 1 : -1, xx = W / 2 + side * (W * (0.32 + 0.18 * hash(i, 3))), ph = (lt * (1.6 + hash(i, 6)) + hash(i, 9)) % 1, len = 120 + 220 * hash(i, 4), yy = H * 1.1 - ph * H * 1.3;
      ctx.strokeStyle = `rgba(255,255,255,${0.35 * a * Math.sin(Math.PI * ph)})`; ctx.lineWidth = 2 + 3 * hash(i, 5); ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + side * 10, yy + len); ctx.stroke(); }
    ctx.restore();
  } };
}
function ffBadge({ t0, t1, k }) {
  return { t0, t1, draw(ctx, t) {
    const lt = t - t0, q = spring(lt, SP.snappy), b = E.inCubic(prog(t, t1 - 0.2, t1)), x = W * 0.8, y = H * 0.12;
    ctx.save(); ctx.globalAlpha = clamp(lt / 0.1) * (1 - b); ctx.translate(x, y); ctx.scale(q, q);
    glass(ctx, -120, -50, 240, 100, 50, { dark: true });
    ctx.fillStyle = '#fff'; for (let i = 0; i < 2; i++) { const o = -70 + i * 34, f = 0.5 + 0.5 * Math.sin(lt * 14 - i); ctx.globalAlpha = (0.5 + 0.5 * f) * (1 - b); ctx.beginPath(); ctx.moveTo(o, -22); ctx.lineTo(o + 32, 0); ctx.lineTo(o, 22); ctx.closePath(); ctx.fill(); }
    ctx.globalAlpha = 1 - b; ctx.font = font(48, 900); ctx.textAlign = 'left'; ctx.fillText(k, 8, 17);
    ctx.restore();
  } };
}
function steam({ t0, t1, x, y, w }) {
  return { t0, t1, draw(ctx, t) {
    const lt = t - t0, a = clamp(lt / 0.5) * (1 - E.inCubic(prog(t, t1 - 0.4, t1)));
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 16; i++) { const ph = (lt * 0.3 + hash(i, 3)) % 1, px = (x + (hash(i, 5) - 0.5) * w + Math.sin(lt * 1.3 + i) * 0.03) * W, py = y * H - ph * 900, r = 80 + ph * 180;
      const gr = ctx.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, `rgba(255,240,225,${0.2 * a * Math.sin(Math.PI * ph)})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gr; ctx.fillRect(px - r, py - r, r * 2, r * 2); }
    ctx.restore();
  } };
}
function upArrow({ t0, t1, x, y }) {
  return { t0, t1, draw(ctx, t) {
    const lt = t - t0, b = 1 - E.inCubic(prog(t, t1 - 0.3, t1)), px = x * W, py = y * H;
    for (let i = 0; i < 3; i++) { const q = (lt * 0.8 + i / 3) % 1; ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * q) * b * clamp(lt / 0.3); ctx.strokeStyle = i ? '#fff' : P.gold2; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 12; const ay = py - q * 220; ctx.beginPath(); ctx.moveTo(px - 50, ay + 40); ctx.lineTo(px, ay); ctx.lineTo(px + 50, ay + 40); ctx.stroke(); ctx.restore(); }
  } };
}
function ctaBar({ t0, t1, y }) {
  const txt = 'Барои брон — рақамҳо зери навор', fnt = font(42, 800), tw = K.measure(txt, fnt, 0.5), h = 112, w = tw + 200;
  return { t0, t1, draw(ctx, t) {
    const lt = t - t0; if (lt < 0) return; const q = spring(lt, SP.snappy);
    const x0 = W / 2 - (w * clamp(q)) / 2, yy = y * H;
    ctx.save(); ctx.globalAlpha = clamp(lt / 0.12);
    const gr = ctx.createLinearGradient(0, yy - h / 2, 0, yy + h / 2); gr.addColorStop(0, P.gold2); gr.addColorStop(1, P.gold);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14; K.rr(ctx, x0, yy - h / 2, w * clamp(q), h, h / 2); ctx.fillStyle = gr; ctx.fill(); ctx.restore();
    ctx.save(); K.rr(ctx, x0, yy - h / 2, w * clamp(q), h, h / 2); ctx.clip();
    // light sweep across the button every 1.6 s
    const sw = ((lt * 0.65) % 1) * (w + 400) - 200; ctx.globalCompositeOperation = 'lighter'; const lg = ctx.createLinearGradient(x0 + sw - 80, 0, x0 + sw + 80, 0); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,0.45)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = lg; ctx.fillRect(x0, yy - h / 2, w, h);
    ctx.restore();
    const m = E.outExpo(clamp((lt - 0.15) / 0.6)); ctx.globalAlpha *= m;
    ctx.font = fnt; ctx.letterSpacing = '0.5px'; ctx.fillStyle = P.ink; ctx.textAlign = 'left'; ctx.fillText(txt, W / 2 - tw / 2 + 50, yy + 15);
    ctx.letterSpacing = '0px';
    // bouncing arrows under the bar
    for (let i = 0; i < 3; i++) { const qq = (lt * 0.9 + i / 3) % 1; ctx.save(); ctx.globalAlpha = m * Math.sin(Math.PI * qq); ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const ay = yy + h / 2 + 34 + qq * 60; ctx.beginPath(); ctx.moveTo(W / 2 - 26, ay); ctx.lineTo(W / 2, ay + 24); ctx.lineTo(W / 2 + 26, ay); ctx.stroke(); ctx.restore(); }
    ctx.restore();
  } };
}
// ================================================================ PICTURE
const cache = new Map();
async function img(url) {
  if (cache.has(url)) return cache.get(url);
  const im = new Image(); im.src = url; const p = im.decode().then(() => im).catch(() => null); cache.set(url, p);
  if (cache.size > 140) cache.delete(cache.keys().next().value);
  return p;
}
const frameURL = (s, T) => `../frames/L/${s.clip}/${String(s.frame(T) + 1).padStart(5, '0')}.jpg`;
const matteURL = (s, T) => { const f = s.frame(T) + 1; return (MATTE[s.clip] || []).some(([a, b]) => f >= a && f <= b) ? `../frames/L/${s.clip}_m/${String(f).padStart(5, '0')}.png` : null; };
const shotAt = (T) => SH.find((s) => T >= s.t0 && T < s.t1) || SH[SH.length - 1];
const trxAt = (T) => TRX.find((x) => T >= x.c - x.d / 2 && T < x.c + x.d / 2);
const zoomOf = (s, T) => lerp(s.zoom[0], s.zoom[1], E.inOutSine(prog(T, s.t0 - 0.5, s.t1 + 0.5)));

const TMP = document.createElement('canvas'); TMP.width = W; TMP.height = H; const tctx = TMP.getContext('2d');
const TMP2 = document.createElement('canvas'); TMP2.width = W; TMP2.height = H; const t2 = TMP2.getContext('2d');
// draw a shot frame with options: dx, dy, s (extra scale), alpha, sx (horizontal scale for flips), blur, bright
function put(c, im, s, T, o = {}) {
  const sc = zoomOf(s, T) * (o.s || 1);
  c.save(); c.globalAlpha = o.alpha ?? 1;
  if (o.filter) c.filter = o.filter;
  c.translate(W / 2 + (o.dx || 0), H / 2 + (o.dy || 0)); c.scale(sc * (o.sx ?? 1), sc); c.translate(-W / 2, -H / 2);
  c.drawImage(im, 0, 0, W, H); c.restore();
}
function behindEls(c, T) { for (const el of g) if (el.layer === 'behind' && T >= el.t0 && T <= el.t1) { c.save(); el.draw(c, T); c.restore(); } }
function frontEls(c, T) { for (const el of g) if (el.layer !== 'behind' && T >= el.t0 && T <= el.t1) { c.save(); el.draw(c, T); c.restore(); } }

async function paintSingle(c, s, T) {
  const im = await img(frameURL(s, T)); const mu = matteURL(s, T);
  let o = {};
  if (s.id === 'end') { const p = E.inOutCubic(prog(T, END0, END0 + 0.8)); o.filter = `blur(${(22 * p).toFixed(1)}px) brightness(${(1 - 0.42 * p).toFixed(3)}) saturate(${(1 + 0.2 * p).toFixed(2)})`; }
  put(c, im, s, T, o);
  behindEls(c, T);
  if (mu) { const mk = await img(mu); if (mk) { tctx.globalCompositeOperation = 'source-over'; tctx.clearRect(0, 0, W, H); put(tctx, im, s, T); tctx.globalCompositeOperation = 'destination-in'; put(tctx, mk, s, T); tctx.globalCompositeOperation = 'source-over'; c.drawImage(TMP, 0, 0); } }
}

async function paintTrans(c, x, T) {
  const { A, B, type, d } = x; const p = clamp((T - (x.c - d / 2)) / d), q = E.inOutCubic(p);
  const [ia, ib] = await Promise.all([img(frameURL(A, T)), img(frameURL(B, T))]);
  if (type === 'whipL' || type === 'whipU') {
    const v = type === 'whipL' ? [-W, 0] : [0, -H], e = E.inOutCubic(p);
    put(c, ia, A, T, { dx: v[0] * e, dy: v[1] * e }); put(c, ib, B, T, { dx: -v[0] * (1 - e), dy: -v[1] * (1 - e) });
  } else if (type === 'zoom') {
    if (p < 0.5) put(c, ia, A, T, { s: 1 + 1.6 * E.inExpo(p * 2), filter: `blur(${(14 * E.inCubic(p * 2)).toFixed(1)}px)` });
    else put(c, ib, B, T, { s: 1 + 0.7 * (1 - E.outExpo((p - 0.5) * 2)), filter: `blur(${(14 * (1 - E.outCubic((p - 0.5) * 2))).toFixed(1)}px)` });
    const fl = Math.sin(Math.PI * p) ** 3; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,236,200,${0.35 * fl})`; c.fillRect(0, 0, W, H); c.restore();
  } else if (type === 'textmask') {
    // the next shot plays INSIDE a giant word which then scales up to fill the screen
    put(c, ia, A, T, { s: 1 + 0.12 * q, filter: `brightness(${(1 - 0.45 * clamp(p * 2)).toFixed(3)})` });
    const reveal = E.outExpo(clamp(p / 0.45)), grow = E.inCubic(clamp((p - 0.4) / 0.6)), sc = Math.exp(lerp(0, Math.log(26), grow));
    tctx.save(); tctx.clearRect(0, 0, W, H); tctx.translate(W / 2, H * 0.5); tctx.scale(sc, sc);
    tctx.font = font(150, 900, F.disp); tctx.textAlign = 'center'; tctx.fillStyle = '#fff';
    const txt = MASKWORD, tw = K.measure(txt, tctx.font);
    tctx.save(); tctx.beginPath(); tctx.rect(-tw / 2 - 20, -150, tw + 40, 300); tctx.clip(); tctx.fillText(txt, 0, 64 + 200 * (1 - reveal)); tctx.restore();
    tctx.restore();
    tctx.globalCompositeOperation = 'source-in'; put(tctx, ib, B, T); tctx.globalCompositeOperation = 'source-over';
    // golden outline around the letters while they are small
    c.drawImage(TMP, 0, 0);
    const fill = clamp((p - 0.82) / 0.18); if (fill > 0) put(c, ib, B, T, { alpha: fill });
  } else if (type === 'slices') {
    put(c, ia, A, T, { dy: -120 * q, filter: `brightness(${(1 - 0.3 * q).toFixed(3)})` });
    const n = 5;
    for (let i = 0; i < n; i++) {
      const pi = E.outExpo(clamp((p - i * 0.07) / 0.6)), x0 = (i * W) / n, y0 = H * (1 - pi);
      c.save(); c.beginPath(); c.rect(x0 - 1, y0, W / n + 2, H); c.clip(); put(c, ib, B, T, { dy: 200 * (1 - pi) }); c.restore();
      if (pi < 1) { c.save(); c.fillStyle = P.gold2; c.fillRect(x0, y0 - 4, W / n, 6); c.restore(); }
    }
  } else if (type === 'sheet') {
    // iOS-like sheet: current shot sinks back, the next slides up as a rounded card
    const e = E.outExpo(clamp(p / 0.9));
    put(c, ia, A, T, { s: 1 - 0.08 * e, filter: `brightness(${(1 - 0.5 * e).toFixed(3)})` });
    const y0 = H * (1 - e), r = 70 * (1 - e);
    c.save(); c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 60; c.shadowOffsetY = -10; K.rr(c, 0, y0, W, H, r); c.fillStyle = '#000'; c.fill(); c.restore();
    c.save(); K.rr(c, 0, y0, W, H, r); c.clip(); put(c, ib, B, T, { dy: y0 * 0.85 }); c.restore();
    if (e < 0.98) { c.save(); c.globalAlpha = 1 - e; K.rr(c, W / 2 - 70, y0 + 22, 140, 12, 6); c.fillStyle = 'rgba(255,255,255,0.8)'; c.fill(); c.restore(); }
  } else if (type === 'flip') {
    // card flip about the vertical axis; the frame shrinks into a floating card and turns over
    const card = Math.sin(Math.PI * p), sc = 1 - 0.22 * card, ang = Math.PI * q;
    put(c, p < 0.5 ? ia : ib, p < 0.5 ? A : B, T, { s: 1.2, filter: 'blur(30px) brightness(0.55)' });
    const showA = ang < Math.PI / 2, sx = Math.abs(Math.cos(ang)) * sc;
    c.save(); c.translate(W / 2, H / 2); c.scale(sx, sc); c.translate(-W / 2, -H / 2);
    c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 80; c.shadowOffsetY = 30; K.rr(c, 0, 0, W, H, 60 * card); c.fillStyle = '#000'; c.fill(); c.shadowColor = 'transparent';
    K.rr(c, 0, 0, W, H, 60 * card); c.clip(); c.drawImage(showA ? ia : ib, 0, 0, W, H);
    const sh = c.createLinearGradient(0, 0, W, 0); const k = Math.sin(ang) * 0.55; sh.addColorStop(0, `rgba(0,0,0,${showA ? 0 : k})`); sh.addColorStop(1, `rgba(0,0,0,${showA ? k : 0})`); c.fillStyle = sh; c.fillRect(0, 0, W, H);
    c.restore();
  } else if (type === 'iris') {
    put(c, ia, A, T, { s: 1 + 0.08 * q });
    const R = q * Math.hypot(W, H) * 0.55; c.save(); c.beginPath(); c.arc(W / 2, H * 0.45, R, 0, TAU); c.clip(); put(c, ib, B, T, { s: 1.1 - 0.1 * q }); c.restore();
    c.save(); c.strokeStyle = P.gold2; c.lineWidth = 8 * (1 - q) + 2; c.shadowColor = 'rgba(255,210,130,0.9)'; c.shadowBlur = 24; c.beginPath(); c.arc(W / 2, H * 0.45, R, 0, TAU); c.stroke(); c.restore();
  } else if (type === 'diag') {
    put(c, ia, A, T, {}); const m = q * 1.4;
    c.save(); c.beginPath(); c.moveTo(-W * 0.2, H); c.lineTo(-W * 0.2 + (W * 1.4 + H) * m, H); c.lineTo(-W * 0.2 + (W * 1.4 + H) * m - H, 0); c.lineTo(-W * 0.2, 0); c.closePath(); c.clip(); put(c, ib, B, T, {}); c.restore();
    c.save(); c.strokeStyle = 'rgba(255,230,170,0.95)'; c.lineWidth = 6; c.shadowColor = 'rgba(255,200,100,0.9)'; c.shadowBlur = 20; c.beginPath(); c.moveTo(-W * 0.2 + (W * 1.4 + H) * m, H); c.lineTo(-W * 0.2 + (W * 1.4 + H) * m - H, 0); c.stroke(); c.restore();
  } else if (type === 'light') {
    put(c, ia, A, T, {}); put(c, ib, B, T, { alpha: E.inOutSine(p) });
    const L = Math.sin(Math.PI * p); c.save(); c.globalCompositeOperation = 'lighter';
    const gr = c.createRadialGradient(W * 0.8, H * 0.25, 0, W * 0.8, H * 0.25, H * 0.8); gr.addColorStop(0, `rgba(255,205,130,${0.6 * L})`); gr.addColorStop(0.5, `rgba(255,150,70,${0.22 * L})`); gr.addColorStop(1, 'rgba(255,120,40,0)');
    c.fillStyle = gr; c.fillRect(0, 0, W, H); c.restore();
  } else if (type === 'blur') {
    put(c, ia, A, T, { filter: `blur(${(20 * q).toFixed(1)}px)` }); put(c, ib, B, T, { alpha: q, filter: `blur(${(22 * (1 - q) + 22 * q).toFixed(1)}px) brightness(${(1 - 0.42 * q).toFixed(3)})` });
  }
  behindEls(c, T);
}

// ---- finish: grade vignette + top/bottom legibility gradients + fine animated grain
const GR = [0, 1, 2].map((k) => { const cv = document.createElement('canvas'); cv.width = 540; cv.height = 960; const x = cv.getContext('2d'); const d = x.createImageData(540, 960); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (hash(i, k + 1) - 0.5) * 90; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return cv; });
function finish(c, T) {
  const vg = c.createRadialGradient(W / 2, H * 0.46, H * 0.3, W / 2, H * 0.5, H * 0.8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.34)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
  const tg = c.createLinearGradient(0, 0, 0, H * 0.3); tg.addColorStop(0, 'rgba(0,0,0,0.38)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = tg; c.fillRect(0, 0, W, H * 0.3);
  const bg = c.createLinearGradient(0, H * 0.62, 0, H); bg.addColorStop(0, 'rgba(0,0,0,0)'); bg.addColorStop(1, 'rgba(0,0,0,0.3)'); c.fillStyle = bg; c.fillRect(0, H * 0.62, W, H * 0.38);
  c.save(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = 0.07; c.drawImage(GR[Math.floor(T * FPS) % 3], 0, 0, W, H); c.restore();
}

async function paint(c, T) {
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  const x = trxAt(T);
  if (x) await paintTrans(c, x, T); else await paintSingle(c, shotAt(T), T);
  finish(c, T);
  frontEls(c, T);
  if (K.R3) K.render3D(c, T);
}

const canvas = document.getElementById('c'); canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
const layer = document.createElement('canvas'); layer.width = W; layer.height = H; const lctx = layer.getContext('2d', { willReadFrequently: false });
const accC = document.createElement('canvas'); accC.width = W; accC.height = H; const actx = accC.getContext('2d');
const SAMPLES = Number(new URLSearchParams(location.search).get('samples') || 0);
window.seek = async (T) => {
  const x = trxAt(T);
  const n = SAMPLES || (x ? (['whipL', 'whipU', 'zoom'].includes(x.type) ? 6 : 3) : 2), shutter = 0.5;
  if (n === 1) { await paint(ctx, T); return; }
  actx.globalCompositeOperation = 'source-over'; actx.globalAlpha = 1; actx.clearRect(0, 0, W, H); actx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const ts = Math.min(DUR - 1e-4, Math.max(0, T + ((i + 0.5) / n - 0.5) * (shutter / FPS) * (x ? 2 : 1)));
    await paint(lctx, ts); actx.globalAlpha = 1 / n; actx.drawImage(layer, 0, 0);
  }
  actx.globalAlpha = 1; actx.globalCompositeOperation = 'source-over';
  ctx.globalCompositeOperation = 'copy'; ctx.drawImage(accC, 0, 0); ctx.globalCompositeOperation = 'source-over';
};
window.ready = true;
