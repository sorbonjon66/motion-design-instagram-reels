// Reel K: two-storey dacha with pool, mountain view, banquet hall, bedrooms and sauna.
// Brief for this one: MORE animation, FEWER label words (no "бассейн / фасад / спальня" titles) — the rooms are
// sold by motion: light rays behind the roof, caustics on the pool, lens flare, bokeh, viewfinder brackets,
// glass 3-D icon chips with bursts, speed lines, steam. Speech captions fly in word by word from every direction.
import * as K from './core.js';
import { F, P, font, loadEmoji, word, line, emoji, card, glint, bubbles, glass } from './fxH.js';
const { spring, SP, E, clamp, prog, lerp, cue, W, H, TAU, hash, sparkles } = K;

const FPS = 60;
const CLIPFPS = {};
const NFR = { '9609': 323, '9610': 259, '9611': 358, '9614': 191, '9616': 264, '9617': 261, '9618': 285, '9619': 131, '9620': 282, '9621': 165, '9622': 105, '9623': 173, '9624': 219, '9625': 966, '9627': 599, '9629': 969, '9632': 141, '9633': 202, '9634': 645 };
const MATTE = { '9609': [[100, 324]], '9611': [[1, 359]], '9614': [[1, 193]] };
const MASKWORD = 'ДАЧА';
// [id, clip, src0, src1, transition-out, duration, camera zoom [from, to], speed]
const LIST = [
  ['hook', '9609', 0.0, 5.2, 'zoom', 0.7, [1.0, 1.06]],
  ['view', '9627', 2.0, 7.0, 'whipL', 0.5, [1.0, 1.08]],
  ['pool', '9610', 0.0, 3.6, 'slices', 0.7, [1.04, 1.0]],
  ['facade', '9611', 0.5, 4.5, 'iris', 0.7, [1.0, 1.05]],
  ['hall', '9614', 0.0, 3.2, 'light', 0.8, [1.0, 1.04]],
  ['hall2', '9616', 0.8, 4.2, 'whipU', 0.5],
  ['hall3', '9617', 0.0, 3.0, 'flip', 0.8],
  ['hall4', '9618', 0.5, 3.5, 'diag', 0.7],
  ['stairs', '9629', 0.0, 12.9, 'zoom', 0.6, [1.0, 1.05], 2.2],
  ['bed1', '9621', 0.5, 2.7, 'sheet', 0.7],
  ['bed2', '9622', 0.0, 1.7, 'whipL', 0.5],
  ['bed3', '9623', 0.0, 2.9, 'iris', 0.7],
  ['bed4', '9624', 0.2, 3.4, 'blur', 0.8],
  ['bath', '9625', 6.0, 11.0, 'light', 0.7, [1.0, 1.05], 1.25],
  ['wc', '9620', 2.0, 4.7, 'slices', 0.7],
  ['rest', '9632', 0.0, 2.3, 'whipL', 0.5],
  ['rest2', '9633', 0.5, 3.0, 'sheet', 0.7],
  ['sauna', '9634', 2.0, 8.0, 'flip', 0.8, [1.0, 1.06], 1.5],
  ['end', '9611', 0.0, 5.6, null, 0, [1.12, 1.2]],
];
let acc0 = 0;
const SH = LIST.map(([id, clip, a, b, tr, d, zoom, sp]) => { sp = sp || 1; const s = { id, clip, a, b, tr, d, sp, zoom: zoom || [1.0, 1.045], t0: acc0, t1: acc0 + (b - a) / sp }; acc0 += (b - a) / sp; return s; });
const DUR = acc0; window.DUR = DUR; window.FPS = FPS;
const SHO = Object.fromEntries(SH.map((s) => [s.id, s]));
for (const s of SH) { s.fps = CLIPFPS[s.clip] || 60; s.src = (T) => s.a + (T - s.t0) * s.sp; s.frame = (T) => clamp(Math.round(s.src(T) * s.fps), 0, NFR[s.clip] - 1); }
const T0 = (id) => SHO[id].t0, T1 = (id) => SHO[id].t1, at = (id, src) => SHO[id].t0 + (src - SHO[id].a) / SHO[id].sp;
const TRX = SH.filter((s) => s.tr).map((s) => ({ c: s.t1, type: s.tr, d: s.d, A: s, B: SH[SH.indexOf(s) + 1] }));
window.SHOTS = SH.map((s) => [s.id, s.clip, +s.t0.toFixed(3), +s.t1.toFixed(3), s.a]);

await loadEmoji(['snow-capped_mountain', 'water_wave', 'sun', 'sparkles', 'bed', 'zzz', 'crescent_moon', 'television', 'droplet', 'shower', 'soap', 'fork_and_knife_with_plate', 'teapot', 'person_in_steamy_room', 'fire', 'hot_springs', 'couch_and_lamp', 'house_with_garden', 'telephone_receiver', 'glowing_star', 'key', 'window', 'wood']);
await K.init3D();
const UNB = 'node_modules/@fontsource/unbounded/files/unbounded-cyrillic-900-normal.woff';

// ================================================================ GRAPHICS
const g = [];
const add = (...els) => g.push(...els);
const S = (id, dt) => T0(id) + dt;
const chip = (id, dt, name, x, y, o = {}) => { const t0 = S(id, dt), t1 = o.t1 ?? T1(id) - 0.05; add(burst({ t0: t0 + 0.08, x, y, r: o.r || 120 })); add(emoji({ t0, t1, name, x, y, size: o.size || 150, disc: true, rot: o.rot ?? (hash(x * 99, y * 77) - 0.5) * 24, bob: 8 })); cue(t0 + 0.05, o.snd || 'pop', -19); };

// story-style progress bar on top: one segment per part of the tour (no labels)
add(storyBar({ t0: 0.25, t1: T0('end') + 0.2, cuts: [0, T0('hall'), T0('stairs'), T0('bath'), T0('rest'), T0('end')] }));

// ---- HOOK: host on the balcony → wide: ДАЧА behind the roof (sky key), rays behind the house, flying caption
add(rays({ t0: S('hook', 1.9), t1: T1('hook') + 0.3, x: 0.5, y: 0.2, layer: 'behind' }));
add(word({ t0: S('hook', 2.05), t1: T1('hook') + 0.2, text: 'ДАЧА', y: 0.19, size: 250, grad: ['#FFFFFF', '#FFE9C2'], style: 'rise', stagger: 0.07, out: 'none', layer: 'behind', sh: 0.2, track: 8 }));
add(flyCap({ words: [['Боз', 1.06], ['як', 1.45], ['дачаи', 1.82], ['*саунадори*', 2.12], ['дигар', 2.68]].map(([w, s]) => [w, at('hook', s)]), out: T1('hook') - 0.25, y: 0.75, width: 0.72, seed: 1 }));
add(sparkles({ t0: S('hook', 2.3), t1: T1('hook'), x: 0.5, y: 0.2, n: 8, spread: 460, seed: 2, size: 26 }));
cue(S('hook', 0.05), 'whoosh_s', -26); cue(S('hook', 2.05), 'impact', -16); cue(S('hook', 2.1), 'shimmer', -24);

// ---- VIEW from the balcony: lens flare on the sun over the mountains, mountain chip
add(flare({ t0: S('view', 1.6), t1: T1('view') + 0.2, x: 0.53, y: 0.05 }));
chip('view', 1.0, 'snow-capped_mountain', 0.8, 0.3);
add(sparkles({ t0: S('view', 2.0), t1: T1('view'), x: 0.5, y: 0.62, n: 8, spread: 300, seed: 4, size: 22 }));
cue(S('view', 1.6), 'shimmer', -22);

// ---- POOL: caustic light dancing on the water, ripple rings, water chip
add(caustics({ t0: S('pool', 0.0), t1: T1('pool') + 0.35, y0: 0.42, y1: 0.8 }));
add(ripples({ t0: S('pool', 0.5), t1: T1('pool'), x: 0.55, y: 0.6 }));
chip('pool', 0.6, 'water_wave', 0.2, 0.3, { snd: 'water' });
add(glint({ t0: S('pool', 1.4), t1: S('pool', 2.6), y: 0.55, h: 0.2 }));

// ---- FACADE: god rays behind the roof, a 3-D sun rising from behind the house (both behind the sky matte)
add(rays({ t0: S('facade', 0.0), t1: T1('facade') + 0.35, x: 0.32, y: 0.18, layer: 'behind' }));
add(emoji({ t0: S('facade', 0.4), t1: T1('facade') + 0.3, name: 'sun', x: 0.72, y: 0.15, size: 200, rot: 0, layer: 'behind', bob: 6, spin: 2 }));
add(vf({ t0: S('facade', 1.2), t1: T1('facade') - 0.1, x: 0.45, y: 0.45, w: 0.62, h: 0.3 }));
cue(S('facade', 0.4), 'riser', -24); cue(S('facade', 1.2), 'click', -20);

// ---- BANQUET HALL: host's line flies in, warm halo behind him, chandelier sparkle, bokeh drifting
add(halo({ t0: S('hall', 0.0), t1: T1('hall') + 0.3, x: 0.5, y: 0.45, layer: 'behind' }));
add(flyCap({ words: [['Ин', 0.0], ['ҷо', 0.28], ['бошад,', 0.64], ['*банкет-зал*', 0.9]].map(([w, s]) => [w, at('hall', s)]), out: T1('hall') - 0.2, y: 0.72, seed: 5 }));
add(sparkles({ t0: S('hall', 0.4), t1: T1('hall'), x: 0.5, y: 0.13, n: 9, spread: 260, seed: 6, size: 26 }));
add(bokeh({ t0: S('hall', 0.2), t1: T1('hall4') + 0.3, n: 16, seed: 3 }));
add(glint({ t0: S('hall2', 0.2), t1: S('hall2', 1.6), y: 0.1, h: 0.16 }));
chip('hall2', 0.9, 'sparkles', 0.18, 0.3, { size: 130 });
add(vf({ t0: S('hall3', 0.4), t1: T1('hall3') - 0.1, x: 0.45, y: 0.46, w: 0.78, h: 0.22 }));
cue(S('hall3', 0.4), 'click', -20);
chip('hall4', 0.7, 'couch_and_lamp', 0.8, 0.3);
add(sparkles({ t0: S('hall4', 0.3), t1: T1('hall4'), x: 0.7, y: 0.12, n: 7, spread: 240, seed: 8, size: 24 }));
cue(S('hall', 0.2), 'shimmer', -26); cue(S('hall2', 0.2), 'shimmer', -24); cue(S('hall4', 0.3), 'shimmer', -26);

// ---- STAIRS (2.2x): speed lines + climbing chevrons
add(speedLines({ t0: S('stairs', 0.0), t1: T1('stairs') + 0.2 }));
add(upArrow({ t0: S('stairs', 0.5), t1: S('stairs', 3.6), x: 0.8, y: 0.5 }));
add(ffBadge({ t0: S('stairs', 0.1), t1: T1('stairs') - 0.1, k: 'x2' }));
cue(S('stairs', 0.1), 'ticks', -24); cue(S('stairs', 0.5), 'riser', -26);

// ---- BEDROOMS: chips (no words), brackets on the beds, soft moonlight
chip('bed1', 0.3, 'bed', 0.8, 0.27); chip('bed1', 0.75, 'zzz', 0.62, 0.21, { size: 100, snd: 'pop_hi' });
add(glint({ t0: S('bed2', 0.1), t1: S('bed2', 1.4), y: 0.35, h: 0.3 }));
add(vf({ t0: S('bed3', 0.3), t1: T1('bed3') - 0.1, x: 0.62, y: 0.6, w: 0.56, h: 0.2 }));
chip('bed3', 0.6, 'crescent_moon', 0.2, 0.27);
chip('bed4', 1.3, 'television', 0.8, 0.33);
add(sparkles({ t0: S('bed4', 0.2), t1: T1('bed4'), x: 0.5, y: 0.12, n: 6, spread: 240, seed: 12, size: 22 }));
cue(S('bed3', 0.3), 'click', -20); cue(S('bed2', 0.1), 'shimmer', -26);

// ---- BATHROOM + WC: bubbles, droplets, glow around the lit mirror
add(bubbles({ t0: S('bath', 0.6), t1: T1('bath'), x: 0.5, y: 0.75, spread: 0.6, n: 14, seed: 9 }));
chip('bath', 1.6, 'shower', 0.8, 0.28, { snd: 'water' }); chip('bath', 2.1, 'droplet', 0.2, 0.35, { size: 110, snd: 'pop_hi' });
add(halo({ t0: S('wc', 0.0), t1: T1('wc') + 0.3, x: 0.42, y: 0.42, col: '255,190,110' }));
chip('wc', 0.7, 'soap', 0.8, 0.62);

// ---- SAUNA rest room + sauna: chips, steam, heat shimmer
chip('rest', 0.4, 'fork_and_knife_with_plate', 0.8, 0.27);
chip('rest2', 0.4, 'teapot', 0.2, 0.3);
add(steam({ t0: S('sauna', 0.0), t1: T1('sauna') + 0.3, x: 0.5, y: 0.85, w: 0.8 }));
chip('sauna', 0.8, 'person_in_steamy_room', 0.78, 0.27, { size: 170 }); chip('sauna', 1.4, 'fire', 0.22, 0.34, { size: 130 });
add(sparkles({ t0: S('sauna', 0.5), t1: T1('sauna'), x: 0.5, y: 0.3, n: 7, spread: 300, seed: 14, size: 22, col: '#FFE2A3' }));
cue(S('sauna', 0.0), 'riser', -24);

// ---- END CARD
const END0 = T0('end');
const mDacha = await K.make3D({ text: 'ДАЧА', fontUrl: UNB, size: 230, depth: 76, face: 0xFFFFFF, side: 0xC98E2B, metal: 0.2, rough: 0.3 });
K.title3D({ t0: END0 + 0.05, t1: DUR + 0.1, mesh: mDacha, anim: (lt) => { const a = spring(lt, SP.wobbly), z = lerp(-1800, 0, E.outExpo(clamp(lt / 1.0))); return { x: 0.5, y: 0.12, z, s: 0.78 * clamp(a * 1.15), rx: (1 - spring(lt, SP.bouncy)) * -1.3 - 0.1, ry: Math.sin(lt * 1.5) * 0.24, rz: 0 }; } });
add(line({ t0: END0 + 0.4, t1: DUR + 0.1, text: 'бо сауна ва бассейн', y: 0.195, size: 72, fam: F.serif, wt: 600, it: true, col: P.gold2 }));
add(card({ t0: END0 + 0.9, t1: DUR + 0.1, x: 0.1, y: 0.235, w: 0.8, rowH: 86, step: 0.12, rows: [['water_wave', 'Бассейн'], ['snow-capped_mountain', 'Манзара ба кӯҳҳо'], ['couch_and_lamp', 'Банкет-зал'], ['bed', 'Хобгоҳҳо'], ['shower', 'Ҳаммом ва душ'], ['hot_springs', 'Сауна']] }));
add(ctaBar({ t0: END0 + 2.0, t1: DUR + 0.1, y: 0.765 }));
add(emoji({ t0: END0 + 2.3, t1: DUR + 0.1, name: 'telephone_receiver', x: 0.5 - (K.measure('Барои брон — рақамҳо зери навор', font(42, 800), 0.5) / 2 + 10) / W, y: 0.765, delay: 0.2, size: 80, rot: -12, bob: 0, spin: 2 }));
cue(END0, 'riser', -20); cue(END0 + 0.9, 'impact', -18); [0, 1, 2, 3, 4, 5].forEach((i) => cue(END0 + 1.1 + i * 0.12, 'blip', -26)); cue(END0 + 2.0, 'pop', -18);

for (const tr of TRX) {
  const n = { whipL: 'whoosh', whipU: 'whoosh', zoom: 'whoosh_l', slices: 'whoosh_s', sheet: 'whoosh_s', flip: 'whoosh_s', iris: 'whoosh_s', diag: 'whoosh_s', light: 'shimmer', blur: 'whoosh_l' }[tr.type];
  cue(tr.c, n, tr.type.startsWith('whip') || tr.type === 'zoom' ? -18 : -24, tr.type === 'whipL' ? 0.4 : 0);
}
window.VO = [['9609', 0.9, 3.35, at('hook', 0.9)], ['9614', 0.0, 2.05, at('hall', 0.0)]];

// ================================================================ ELEMENTS (new for this reel)
// Caption that builds itself: words fly in from every side (and from the camera), each with a motion trail,
// and land into a justified stack — every line scaled to the same width. *word* = gold accent line.
function flyCap({ words, out, y = 0.7, width = 0.84, maxC = 10, seed = 0, layer = 'front' }) {
  const toks = words.map(([w, t]) => ({ acc: w.startsWith('*'), txt: w.replace(/\*/g, '').toUpperCase(), t }));
  const lines = []; let cur = null;
  for (const k of toks) { const len = cur ? cur.w.reduce((n, x) => n + x.txt.length + 1, 0) : 0; if (!cur || k.acc || cur.acc || len + k.txt.length > maxC) { cur = { w: [], acc: k.acc }; lines.push(cur); } cur.w.push(k); }
  const TW = width * W; let yy = 0;
  lines.forEach((ln, li) => {
    const f0 = font(100, 900), sp = 30; let x = 0;
    for (const w of ln.w) { w.w0 = K.measure(w.txt, f0, 2); w.x0 = x; x += w.w0 + sp; }
    const lw = x - sp; ln.size = clamp(100 * TW / lw, 70, 230); const k = ln.size / 100;
    ln.w.forEach((w) => { w.x = -TW / 2 + (TW - lw * k) / 2 + w.x0 * k; w.wd = w.w0 * k; });
    ln.outline = !ln.acc && li % 2 === 1; ln.y = yy + ln.size * 0.74; yy += ln.size * 0.9;
  });
  const y0 = y * H - yy / 2;
  let n = 0; for (const ln of lines) for (const w of ln.w) {
    const r = hash(n + 1, seed + 11), a = r * TAU; w.k = n++;
    w.mode = Math.floor(hash(n, seed + 5) * 4); // 0 side, 1 from camera, 2 drop, 3 spin
    w.dx = Math.cos(a) * 1100; w.dy = Math.sin(a) * 900; w.rot = (hash(n, seed + 3) - 0.5) * 1.6;
    w.ox = Math.cos(a + 2) * 1200; w.oy = Math.sin(a + 2) * 1000;
  }
  const t0 = Math.min(...toks.map((w) => w.t)) - 0.4;
  return { t0, t1: out + 0.6, layer, draw(ctx, t) {
    const fl = Math.sin(t * 1.6) * 6;
    for (const ln of lines) for (const w of ln.w) {
      const ta = w.t - 0.12, to = out + w.k * 0.035;
      const ghosts = [0, 1, 2, 3];
      for (const gk of ghosts) {
        const tt = t - gk * 0.022; const lt = tt - ta; if (lt < 0) continue;
        const q = spring(lt, SP.snappy), e = 1 - clamp(q, 0, 1.2), xo = E.inCubic(clamp((tt - to) / 0.32));
        if (gk > 0 && e < 0.02 && xo < 0.02) continue;
        let px = W / 2 + w.x + w.wd / 2, py = y0 + ln.y + fl, sc = 1, rot = 0;
        if (w.mode === 0) { px += w.dx * e; py += w.dy * e * 0.4; rot = w.rot * e * 0.5; }
        else if (w.mode === 1) { sc = 1 + 3.2 * Math.max(0, e); }
        else if (w.mode === 2) { py -= 700 * e; rot = w.rot * e * 0.3; }
        else { rot = w.rot * e * 2.2; sc = 1 + 1.2 * Math.max(0, e); px += w.dx * e * 0.3; }
        px += w.ox * xo; py += w.oy * xo; rot += w.rot * xo;
        ctx.save(); ctx.globalAlpha *= clamp(lt / 0.06) * (1 - xo) * (gk ? 0.28 / gk : 1) * (w.mode === 1 ? clamp(1.4 - Math.max(0, e) * 0.5) : 1);
        ctx.translate(px, py - ln.size * 0.35); ctx.rotate(rot); ctx.scale(sc, sc); ctx.translate(-w.wd / 2, ln.size * 0.35);
        ctx.font = font(ln.size, 900); ctx.letterSpacing = `${2 * ln.size / 100}px`; ctx.textAlign = 'left';
        if (!gk) { ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 6; }
        if (ln.acc) { const gr = ctx.createLinearGradient(0, -ln.size * 0.75, 0, 0); gr.addColorStop(0, P.gold2); gr.addColorStop(1, P.gold); ctx.fillStyle = gr; ctx.fillText(w.txt, 0, 0); }
        else if (ln.outline) { const fillIn = clamp((lt - 0.35) / 0.4); ctx.lineWidth = 3.5; ctx.strokeStyle = '#fff'; ctx.strokeText(w.txt, 0, 0); if (fillIn > 0) { ctx.globalAlpha *= fillIn; ctx.fillStyle = '#fff'; ctx.fillText(w.txt, 0, 0); } }
        else { ctx.fillStyle = '#fff'; ctx.fillText(w.txt, 0, 0); }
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
const frameURL = (s, T) => `../frames/K/${s.clip}/${String(s.frame(T) + 1).padStart(5, '0')}.jpg`;
const matteURL = (s, T) => { const f = s.frame(T) + 1; return (MATTE[s.clip] || []).some(([a, b]) => f >= a && f <= b) ? `../frames/K/${s.clip}_m/${String(f).padStart(5, '0')}.png` : null; };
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
