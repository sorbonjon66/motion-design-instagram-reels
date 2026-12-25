// Reel M: lakeside dacha — banquet hall with billiards, bedrooms, sauna, balcony view.
// Captions: every word SLIDES in from its own side (left / down / up / right) in a mix of typefaces —
// white Exo 2 italic, tall yellow/orange Fira condensed, black-on-yellow blocks, handwritten Caveat —
// and leaves either by darkening out or by sliding away. No music.
import * as K from './core.js';
import { F, P, font, loadEmoji, word, line, emoji, card, glint, bubbles, glass } from './fxH.js';
const { spring, SP, E, clamp, prog, lerp, cue, W, H, TAU, hash, sparkles } = K;

const FPS = 60;
const CLIPFPS = {};
const NFR = { '9855': 290, '9856': 239, '9861': 734, '9870': 961, '9871': 194, '9873': 250, '9878': 195, '9880': 431, '9881': 434, '9882': 181, '9884': 1499, '9885': 166, '9887': 320, '9888': 129, '9889': 144, '9892': 280, '9893': 798 };
const MATTE = {};
const MASKWORD = '';
const YEL = '#FFD21A', ORG = '#FF7A12', INK = '#0E0E10';
// [id, clip, src0, src1, transition-out, duration, camera zoom [from, to], speed]
const LIST = [
  ['hook', '9855', 0.0, 4.2, 'whipL', 0.5, [1.0, 1.06]],
  ['pres', '9861', 0.0, 2.9, 'zoom', 0.6, [1.0, 1.05]],
  ['lake', '9893', 0.2, 3.2, 'slices', 0.7, [1.0, 1.06]],
  ['pool', '9893', 3.5, 8.5, 'whipU', 0.5, [1.0, 1.05], 1.6],
  ['yard', '9856', 1.6, 4.0, 'iris', 0.7],
  ['pres2', '9861', 3.4, 5.3, 'whipL', 0.5, [1.04, 1.08]],
  ['hallI', '9871', 0.0, 2.2, 'whipL', 0.5],
  ['pres3', '9861', 7.5, 9.9, 'zoom', 0.6, [1.04, 1.08]],
  ['saunaI', '9887', 0.8, 2.5, 'light', 0.8, [1.0, 1.06]],
  ['list', '9870', 1.2, 14.9, 'sheet', 0.7, [1.0, 1.04]],
  ['stairs', '9881', 0.3, 3.3, 'whipU', 0.5, [1.0, 1.05], 1.5],
  ['bed1', '9882', 0.0, 2.8, 'whipL', 0.5],
  ['bed2', '9885', 0.0, 2.6, 'diag', 0.7],
  ['bath', '9878', 0.0, 3.1, 'whipL', 0.5, [1.0, 1.05], 1.2],
  ['kitchen', '9880', 2.0, 4.8, 'flip', 0.8],
  ['rest', '9888', 0.0, 2.1, 'whipU', 0.5],
  ['rest2', '9889', 0.2, 2.3, 'slices', 0.7],
  ['balc', '9884', 14.0, 24.6, 'zoom', 0.6, [1.0, 1.05], 2.0],
  ['cta', '9892', 0.0, 3.5, 'blur', 0.9, [1.0, 1.05]],
  ['end', '9893', 9.5, 13.3, null, 0, [1.05, 1.12], 0.8],
];
let acc0 = 0;
const SH = LIST.map(([id, clip, a, b, tr, d, zoom, sp]) => { sp = sp || 1; const s = { id, clip, a, b, tr, d, sp, zoom: zoom || [1.0, 1.045], t0: acc0, t1: acc0 + (b - a) / sp }; acc0 += (b - a) / sp; return s; });
const DUR = acc0; window.DUR = DUR; window.FPS = FPS;
const SHO = Object.fromEntries(SH.map((s) => [s.id, s]));
for (const s of SH) { s.fps = CLIPFPS[s.clip] || 60; s.src = (T) => s.a + (T - s.t0) * s.sp; s.frame = (T) => clamp(Math.round(s.src(T) * s.fps), 0, NFR[s.clip] - 1); }
const T0 = (id) => SHO[id].t0, T1 = (id) => SHO[id].t1, at = (id, src) => SHO[id].t0 + (src - SHO[id].a) / SHO[id].sp;
const TRX = SH.filter((s) => s.tr).map((s) => ({ c: s.t1, type: s.tr, d: s.d, A: s, B: SH[SH.indexOf(s) + 1] }));
window.SHOTS = SH.map((s) => [s.id, s.clip, +s.t0.toFixed(3), +s.t1.toFixed(3), s.a]);

await loadEmoji(['hot_springs', 'bed', 'pool_8_ball', 'telephone_receiver', 'cook']);
await K.init3D();
const UNB = 'node_modules/@fontsource/unbounded/files/unbounded-cyrillic-900-normal.woff';

// ================================================================ GRAPHICS
const STY = {
  plain: (s) => ({ f: `italic 900 ${Math.round(s)}px 'Exo 2'`, sz: s, col: '#FFFFFF', up: true, ls: 1 }),
  acc: (s, k) => ({ f: `900 ${Math.round(s * 1.42)}px 'Fira Sans Extra Condensed'`, sz: s * 1.42, col: k % 2 ? ORG : YEL, up: true, ls: 2 }),
  box: (s, k) => ({ f: `italic 900 ${Math.round(s * 0.96)}px 'Exo 2'`, sz: s * 0.96, col: INK, bg: k % 2 ? YEL : ORG, up: true, ls: 1 }),
  hand: (s, k) => ({ f: `700 ${Math.round(s * 1.25)}px Caveat`, sz: s * 1.25, col: k % 2 ? YEL : ORG, up: false, ls: 0 }),
};
const g = [];
const add = (...els) => g.push(...els);
const S = (id, dt) => T0(id) + dt;
const chip = (id, dt, name, x, y, o = {}) => { const t0 = S(id, dt), t1 = o.t1 ?? T1(id) - 0.05; add(burst({ t0: t0 + 0.08, x, y, r: o.r || 120 })); add(emoji({ t0, t1, name, x, y, size: o.size || 150, disc: true, rot: o.rot ?? (hash(x * 99, y * 77) - 0.5) * 24, bob: 8 })); cue(t0 + 0.05, o.snd || 'pop', -19); };
// speech in clip-source seconds of a VO segment placed at timeline time `base`
let cs = 1;
const SPQ = [];
const sayAt = (base, src0, ws, outSrc, o = {}) => SPQ.push({ words: ws.map(([w, s]) => [w, base + s - src0]), out: base + outSrc - src0, seed: cs++, ...o });
// markup: *w* tall condensed yellow/orange · #w# black on a colour block · _w_ handwritten · plain = white italic
const B2 = at('pres2', 3.4);   // 9861 phrase 2+3 run continuously from here
const BL = at('list', 1.2);
sayAt(0, 0, [['Боз', 0.0], ['як', 0.55], ['#дачаи#', 1.1], ['*саунадори*', 1.5], ['дигар!', 2.1]], 3.2, { y: 0.7 });
sayAt(T0('pres'), 0, [['Дачаи', 0.0], ['_мо_', 0.3], ['дар', 0.68], ['лаби', 0.85], ['*дарё*', 1.2]], 1.6);
sayAt(T0('pres'), 0, [['дар', 1.6], ['#ҷои#', 1.75], ['*ором*', 1.95], ['_қарор дорад_', 2.15]], 3.1);
sayAt(B2, 3.4, [['Дар', 3.55], ['ин', 3.75], ['ҷо', 3.95], ['_бошад,_', 4.15], ['*банкет-зал*', 4.75]], 5.9);
sayAt(B2, 3.4, [['дарунаш', 6.0], ['#бильярд#', 6.8], ['_дорад_', 7.2]], 7.9);
sayAt(B2, 3.4, [['Дар', 8.3], ['тарафи', 8.45], ['_дигар_', 8.9], ['*спальня*', 9.15]], 10.15);
sayAt(B2, 3.4, [['#сауна#', 10.4], ['_дорад_', 10.95]], 11.7);
sayAt(BL, 1.2, [['Дар', 1.54], ['даруни', 1.85], ['_зали мо:_', 2.38]], 3.0, { y: 0.66 });
sayAt(BL, 1.2, [['*нардӣ*', 3.06], ['#бильярд#', 3.92]], 4.95);
sayAt(BL, 1.2, [['*диван*', 5.12], ['_кресло_', 5.7]], 6.75);
sayAt(BL, 1.2, [['стол', 6.92], ['_стул_', 7.34], ['#телевизор#', 7.78]], 8.5);
sayAt(BL, 1.2, [['*колонка*', 8.64], ['#кондиционер#', 9.38]], 10.5);
sayAt(BL, 1.2, [['тёплый', 10.72], ['*пол*', 11.74]], 12.55);
sayAt(BL, 1.2, [['_ва_', 11.96], ['ҳама', 12.78], ['#шароит#', 13.2], ['барояш', 13.88], ['*муҳайё*', 14.24]], 15.1);
const BC = T0('cta');
sayAt(BC, 0, [['Барои', 0.0], ['#брон#', 0.5], ['кардан', 0.8]], 1.15);
sayAt(BC, 0, [['ба', 1.15], ['*рақамҳои*', 1.3], ['_зери навор_', 1.85]], 2.3);
sayAt(BC, 0, [['#занг#', 2.4], ['*занед!*', 2.7]], 3.6);
// one phrase at a time: each phrase has fully left before the next one's first word slides in
SPQ.sort((a, b) => a.words[0][1] - b.words[0][1]).forEach((q, i) => { const nx = SPQ[i + 1]; if (nx) q.out = Math.min(q.out, nx.words[0][1] - 0.14 - 0.4 - 0.05 * (q.words.length - 1)); add(slideCap(q)); });
// a few quiet labels on the silent tour (same slide motion, short)
add(slideCap({ words: [['#спальня#', S('bed1', 0.3)]], out: T1('bed2') - 0.5, seed: 40, y: 0.2, size: 84 }));
add(slideCap({ words: [['*ошхона*', S('kitchen', 0.25)]], out: T1('kitchen') - 0.45, seed: 41, y: 0.2, size: 84 }));
add(slideCap({ words: [['_истироҳат_', S('rest', 0.25)]], out: T1('rest2') - 0.45, seed: 42, y: 0.2, size: 84 }));
add(slideCap({ words: [['#балкон#', S('balc', 0.4)]], out: T1('balc') - 0.5, seed: 43, y: 0.2, size: 84 }));
window.SUBS = g.filter((el) => el.words && el.subs !== false && el.words.length > 1).map((el) => [el.words[0].t - 0.1, el.out + 0.3, el.words.map((w) => w.txt).join(' ')]);

add(storyBar({ t0: 0.25, t1: T0('end') + 0.2, cuts: [0, T0('pres'), T0('pres2'), T0('list'), T0('stairs'), T0('cta')] }));
chip('saunaI', 0.3, 'hot_springs', 0.8, 0.25);
chip('list', 2.5, 'pool_8_ball', 0.2, 0.22, { t1: S('list', 4.0) });
add(steam({ t0: S('saunaI', 0.0), t1: T1('saunaI') + 0.2, x: 0.5, y: 0.9, w: 0.7 }));
add(glint({ t0: S('bed1', 0.2), t1: S('bed1', 1.5), y: 0.4, h: 0.2 }));
add(glint({ t0: S('lake', 0.4), t1: S('lake', 1.8), y: 0.4, h: 0.2 }));
cue(S('bed1', 0.2), 'shimmer', -26); cue(S('lake', 0.4), 'shimmer', -27);

// ---- END CARD: 3-D ДАЧА + call to action (numbers are in the post text, as he says)
const END0 = T0('end');
const mDacha = await K.make3D({ text: 'ДАЧА', fontUrl: UNB, size: 230, depth: 76, face: 0xFFFFFF, side: 0xFF7A12, metal: 0.15, rough: 0.35 });
K.title3D({ t0: END0 + 0.05, t1: DUR + 0.1, mesh: mDacha, anim: (lt) => { const a = spring(lt, SP.wobbly), z = lerp(-1800, 0, E.outExpo(clamp(lt / 1.0))); return { x: 0.5, y: 0.2, z, s: 0.8 * clamp(a * 1.15), rx: (1 - spring(lt, SP.bouncy)) * -1.3 - 0.1, ry: Math.sin(lt * 1.5) * 0.24, rz: 0 }; } });
add(slideCap({ words: [['дар', END0 + 0.45], ['лаби', END0 + 0.6], ['*дарё*', END0 + 0.75]], out: DUR + 5, seed: 50, y: 0.31, size: 70 }));
add(slideCap({ words: [['#барои брон#', END0 + 1.0], ['_занг занед_', END0 + 1.3]], out: DUR + 5, seed: 51, y: 0.5, size: 92 }));
add(downCall({ t0: END0 + 1.7, t1: DUR + 0.1, y: 0.63 }));
cue(END0, 'riser', -20); cue(END0 + 1.0, 'impact', -18); cue(END0 + 1.7, 'pop', -18);

for (const tr of TRX) {
  const n = { whipL: 'whoosh', whipU: 'whoosh', zoom: 'whoosh_l', slices: 'whoosh_s', sheet: 'whoosh_s', flip: 'whoosh_s', iris: 'whoosh_s', diag: 'whoosh_s', light: 'shimmer', blur: 'whoosh_l' }[tr.type];
  cue(tr.c, n, tr.type.startsWith('whip') || tr.type === 'zoom' ? -18 : -24, tr.type === 'whipL' ? 0.4 : 0);
}
window.VO = [['9855', 0.0, 2.65, 0], ['9861', 0.0, 3.0, T0('pres')], ['9861', 3.4, 11.6, B2], ['9870', 1.2, 14.75, BL], ['9892', 0.0, 3.3, T0('cta')]];
for (const el of g) if (el.words) for (const w of el.words) cue(w.t - 0.04, 'whoosh_s', -31, w.dir === 0 ? -0.5 : w.dir === 3 ? 0.5 : 0);

// "numbers are under the video": label + bouncing arrows pointing down to the caption
function downCall({ t0, t1, y }) {
  return { t0, t1, draw(ctx, t) {
    const lt = t - t0; if (lt < 0) return; const q = E.outExpo(clamp(lt / 0.5));
    ctx.save(); ctx.globalAlpha = q; ctx.translate(W / 2, y * H + 40 * (1 - q));
    ctx.font = "italic 900 56px 'Exo 2'"; ctx.textAlign = 'center'; const txt = 'РАҚАМҲО — ДАР ЗЕРИ НАВОР', tw = K.measure(txt, ctx.font) + 70;
    ctx.save(); ctx.transform(1, 0, -0.18, 1, 0, 0); ctx.fillStyle = INK; K.rr(ctx, -tw / 2, -50, tw, 86, 14); ctx.fill(); ctx.restore();
    ctx.fillStyle = YEL; ctx.fillText(txt, 0, 10);
    for (let i = 0; i < 3; i++) { const b = (Math.sin(lt * 6 - i * 0.9) + 1) / 2; ctx.globalAlpha = q * (0.45 + 0.55 * b); ctx.strokeStyle = i % 2 ? YEL : ORG; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const yy = 110 + i * 46 + b * 10; ctx.beginPath(); ctx.moveTo(-40, yy); ctx.lineTo(0, yy + 30); ctx.lineTo(40, yy); ctx.stroke(); }
    ctx.restore();
  } };
}
// ================================================================ ELEMENTS (new for this reel)
// Word-by-word captions at normal subtitle size. Every word enters from a different EDGE of the frame
// (left, right, top, bottom — in turn, shuffled) with a short motion trail, and every word leaves its own way:
// flies off to an edge, shrinks away, drops with a spin, floats up and fades, or swells and dissolves.
// *word* = gold accent (slightly larger).
// ---- slideCap: word-by-word captions. Each word slides in from one side (0 left, 1 down, 2 up, 3 right — order
// shuffled per phrase) with a short motion trail; it leaves either by darkening out or by sliding off to a side.
function slideCap({ words, out, y = 0.72, size = 100, maxW = 930, seed = 0, layer = 'front' }) {
  const toks = words.map(([w, t], k) => {
    const kind = /^\*.*\*$/.test(w) ? 'acc' : /^#.*#$/.test(w) ? 'box' : /^_.*_$/.test(w) ? 'hand' : 'plain';
    const st = STY[kind](size, k + seed), raw = w.replace(/^[*#_]|[*#_]$/g, ''), txt = st.up ? raw.toUpperCase() : raw;
    const pad = st.bg ? size * 0.28 : 0;
    return { kind, st, txt, t, wd: K.measure(txt, st.f, st.ls) + pad * 2, pad };
  });
  const sp = size * 0.26, lines = [[]]; let lw = 0;
  for (const k of toks) { const ad = (lines.at(-1).length ? sp : 0) + k.wd; if (lw + ad > maxW && lines.at(-1).length) { lines.push([]); lw = 0; } lines.at(-1).push(k); lw += ad; }
  const lh = lines.map((ln) => Math.max(...ln.map((w) => w.st.sz)) * 1.02 + 10), tot = lh.reduce((a, b) => a + b, 0);
  const dirs = [0, 1, 2, 3].sort((a, b) => hash(a + 3, seed * 7 + 1) - hash(b + 3, seed * 7 + 1));
  let n = 0, yy = y * H - tot / 2;
  lines.forEach((ln, li) => { const lwid = ln.reduce((a, x, k) => a + x.wd + (k ? sp : 0), 0); let xx = W / 2 - lwid / 2; const base = yy + lh[li] * 0.5;
    ln.forEach((w) => { w.cx = xx + w.wd / 2; w.cy = base; xx += w.wd + sp; w.k = n; w.dir = dirs[n % 4];
      const r = hash(n + 11, seed * 3 + 5); w.exit = r < 0.4 ? -1 : [3, 2, 1, 0][(n + seed) % 4]; n++; });
    yy += lh[li]; });
  const all = lines.flat(), t0 = Math.min(...all.map((w) => w.t)) - 0.4, DV = [[-1, 0], [0, 1], [0, -1], [1, 0]];
  return { t0, t1: out + 0.75, layer, words: all, out, draw(ctx, t) {
    for (const w of all) {
      const lt = t - (w.t - 0.12); if (lt < 0) continue;
      const to = out + w.k * 0.05, xo = clamp((t - to) / 0.38); if (xo >= 1) continue;
      const q = E.outExpo(clamp(lt / 0.45)), [dx, dy] = DV[w.dir], D = 240;
      let ox = dx * D * (1 - q), oy = dy * D * (1 - q), al = clamp(lt / 0.12), br = 1;
      if (xo > 0) { if (w.exit < 0) { br = 1 - E.outCubic(xo); al *= 1 - E.inCubic(xo); } else { const [ex, ey] = DV[w.exit], e = E.inCubic(xo); ox += ex * 300 * e; oy += ey * 300 * e; al *= 1 - e; } }
      const trail = q < 0.97 || (xo > 0 && w.exit >= 0);
      for (const gk of trail ? [3, 2, 1, 0] : [0]) {
        const f = gk * 0.11, gx = ox + (xo > 0 && w.exit >= 0 ? -DV[w.exit][0] : dx) * D * f * (xo > 0 ? 0.6 : 1 - q), gy = oy + (xo > 0 && w.exit >= 0 ? -DV[w.exit][1] : dy) * D * f * (xo > 0 ? 0.6 : 1 - q);
        ctx.save(); ctx.globalAlpha *= al * (gk ? 0.18 / gk : 1); ctx.translate(w.cx + gx, w.cy + gy);
        if (br < 1) ctx.filter = `brightness(${br.toFixed(3)})`;
        const st = w.st; ctx.font = st.f; ctx.letterSpacing = `${st.ls}px`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        if (st.bg) { const bh = st.sz * 1.12; ctx.save(); ctx.transform(1, 0, -0.18, 1, 0, 0); if (!gk) { ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; } ctx.fillStyle = st.bg; K.rr(ctx, -w.wd / 2, -bh / 2, w.wd, bh, 10); ctx.fill(); ctx.restore(); ctx.fillStyle = st.col; ctx.fillText(w.txt, 0, st.sz * 0.04); }
        else { if (!gk) { ctx.lineJoin = 'round'; ctx.lineWidth = w.kind === 'hand' ? 8 : 9; ctx.strokeStyle = 'rgba(14,14,16,0.9)'; ctx.strokeText(w.txt, 0, st.sz * 0.04); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 5; } ctx.fillStyle = st.col; ctx.fillText(w.txt, 0, st.sz * 0.04); }
        ctx.restore();
      }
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
const frameURL = (s, T) => `../frames/M/${s.clip}/${String(s.frame(T) + 1).padStart(5, '0')}.jpg`;
const matteURL = (s, T) => { const f = s.frame(T) + 1; return (MATTE[s.clip] || []).some(([a, b]) => f >= a && f <= b) ? `../frames/M/${s.clip}_m/${String(f).padStart(5, '0')}.png` : null; };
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
