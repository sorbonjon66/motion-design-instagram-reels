// fxH.js — motion-design element library for reel H (premium kinetic typography, glass UI, 3-D emoji stickers).
// Every element: { t0, t1, layer: 'behind' | 'front', draw(ctx, t) } — t in absolute seconds.
import * as K from './core.js';
const { W, H, TAU, clamp, lerp, prog, E, spring, SP, hash, measure, noShadow, track } = K;

export const F = { disp: 'Unbounded', ui: 'Montserrat', cond: 'Oswald', serif: "'Cormorant Garamond'" };
export const P = { gold: '#F2C46D', gold2: '#FFE2A3', goldD: '#C98E2B', ink: '#121417', sand: '#F6EBD8', white: '#FFFFFF', aqua: '#8FE3EE' };
export const font = (size, wt = 800, fam = F.ui, it = false) => `${it ? 'italic ' : ''}${wt} ${Math.round(size)}px ${fam}`;

// ---------------------------------------------------------------- emoji images (Microsoft Fluent Emoji 3D, MIT)
const EMO = {};
export async function loadEmoji(names) {
  await Promise.all(names.map(async (n) => { const im = new Image(); im.src = `../assets/emoji/${n}_3d.png`; await im.decode(); EMO[n] = im; }));
}

// ---------------------------------------------------------------- glass (backdrop blur of what is already painted)
const GB = document.createElement('canvas'); const gbx = GB.getContext('2d');
export function glass(ctx, x, y, w, h, r, { tint = 'rgba(255,255,255,0.16)', blur = 18, border = 'rgba(255,255,255,0.55)', dark = false, alpha = 1 } = {}) {
  if (w < 2 || h < 2) return;
  const pad = blur * 2, bw = Math.ceil(w + pad * 2), bh = Math.ceil(h + pad * 2);
  if (GB.width < bw || GB.height < bh) { GB.width = Math.max(GB.width, bw); GB.height = Math.max(GB.height, bh); }
  // map the rect through the current transform to sample the right pixels
  const m = ctx.getTransform();
  const sx = m.a * x + m.c * y + m.e, sy = m.b * x + m.d * y + m.f, sc = Math.hypot(m.a, m.b);
  gbx.clearRect(0, 0, bw, bh); gbx.filter = `blur(${blur}px) saturate(1.35)`;
  gbx.drawImage(ctx.canvas, sx - pad * sc, sy - pad * sc, bw * sc, bh * sc, 0, 0, bw, bh); gbx.filter = 'none';
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.28)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
  K.rr(ctx, x, y, w, h, r); ctx.fillStyle = 'rgba(0,0,0,0.01)'; ctx.fill(); ctx.restore();
  K.rr(ctx, x, y, w, h, r); ctx.save(); ctx.clip();
  ctx.drawImage(GB, pad, pad, w, h, x, y, w, h);
  ctx.fillStyle = dark ? 'rgba(14,16,20,0.42)' : tint; ctx.fillRect(x, y, w, h);
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(255,255,255,0.28)'); g.addColorStop(0.45, 'rgba(255,255,255,0.04)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.restore();
  K.rr(ctx, x + 0.75, y + 0.75, w - 1.5, h - 1.5, r); ctx.strokeStyle = border; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- giant kinetic word
// styles: rise (mask rise per glyph), drop (fall + bounce), assemble (glyphs fly in from a scatter), scale (from 3x),
//         track (tracking collapse), flip (per-glyph 3-D flip-up), wipe (left→right mask)
// exits:  fade, scatter (glyphs drift apart), sink (mask down), up (fly up), none
export function word(o) {
  const { t0, t1, text, x = 0.5, y = 0.5, size = 300, fam = F.disp, wt = 900, it = false, col = P.white, grad = null, style = 'rise', out = 'fade',
    track: tr = 0, stagger = 0.05, stroke = null, strokeW = 4, fill = true, fillWipe = null, layer = 'front', rot = 0, skew = 0, sh = 0.35, align = 'center',
    trk = null, tdx = 0, tdy = 0, seed = 1, outDur = 0.45, glow = 0, alpha = 1, drift = 0, scaleK = 1 } = o;
  const fnt = font(size, wt, fam, it), chars = [...text];
  const ws = chars.map((ch) => measure(ch, fnt));
  return {
    t0, t1, layer, draw(ctx, t) {
      let px = x * W, py = y * H;
      if (trk) { const p = track(trk, t, tdx, tdy); px = p.x; py = p.y; }
      const lt0 = t - t0, oT = t1 - outDur;
      ctx.save(); ctx.translate(px + drift * lt0, py); ctx.rotate(rot); if (skew) ctx.transform(1, 0, skew, 1, 0, 0);
      const k = scaleK === 1 ? 1 : lerp(1, scaleK, prog(t, t0, t1)); ctx.scale(k, k);
      ctx.globalAlpha *= alpha;
      const trNow = style === 'track' ? lerp(tr + size * 0.6, tr, E.outExpo(clamp(lt0 / 1.1))) : tr;
      const tot = ws.reduce((a, b) => a + b, 0) + trNow * (chars.length - 1);
      let gx = align === 'center' ? -tot / 2 : align === 'left' ? 0 : -tot;
      ctx.font = fnt; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
      const by = size * 0.36, n = chars.length;
      chars.forEach((ch, i) => {
        const w = ws[i], cx = gx + w / 2; gx += w + trNow;
        if (ch === ' ') return;
        const lt = lt0 - i * stagger;
        let a = 1, dx = 0, dy = 0, sc = 1, r = 0, sy = 1, clipY = null, clipX = null;
        if (lt < 0 && style !== 'track') return;
        if (style === 'rise') { dy = size * 1.1 * (1 - spring(lt, SP.snappy)); clipY = true; }
        if (style === 'drop') { dy = -size * 1.6 * (1 - spring(lt, SP.bouncy)); a = clamp(lt / 0.08); }
        if (style === 'assemble') { const q = E.outExpo(clamp(lt / 0.9)); const ang = hash(i, seed) * TAU; dx = Math.cos(ang) * size * 2.2 * (1 - q); dy = Math.sin(ang) * size * 1.6 * (1 - q); r = (hash(i, seed + 3) - 0.5) * 3 * (1 - q); sc = lerp(2.4, 1, q); a = clamp(lt / 0.2); }
        if (style === 'scale') { const q = E.outExpo(clamp(lt / 0.55)); sc = lerp(3.2, 1, q); a = clamp(lt / 0.18); }
        if (style === 'track') { a = clamp(lt0 / 0.35); }
        if (style === 'flip') { const q = spring(lt, SP.bouncy); sy = Math.cos((1 - clamp(q, 0, 1.2)) * Math.PI / 2) ; dy = size * 0.3 * (1 - clamp(q)); a = clamp(lt / 0.06); }
        if (style === 'wipe') { clipX = E.outExpo(clamp(lt0 / 0.8)); }
        // exit
        if (t > oT && out !== 'none') {
          const q = E.inCubic(clamp((t - oT - (out === 'scatter' ? 0 : i * stagger * 0.4)) / (outDur * 0.9)));
          if (out === 'fade') { a *= 1 - q; dy -= size * 0.12 * q; }
          if (out === 'scatter') { dx += (i - (n - 1) / 2) * size * 0.35 * q + (hash(i, seed + 9) - 0.5) * size * 0.6 * q; dy += (hash(i, seed + 5) - 0.6) * size * 0.9 * q; r += (hash(i, seed + 2) - 0.5) * 1.6 * q; a *= 1 - q; sc *= lerp(1, 0.7, q); }
          if (out === 'sink') { dy += size * 1.1 * q; clipY = true; }
          if (out === 'up') { dy -= size * 1.4 * q; a *= 1 - q; }
        }
        if (a <= 0.001) return;
        ctx.save();
        if (clipY) { ctx.beginPath(); ctx.rect(cx - w, -size * 0.9, w * 2, size * 1.48); ctx.clip(); }
        if (clipX !== null) { ctx.beginPath(); ctx.rect(-tot / 2 - 40, -size, (tot + 80) * clipX, size * 2); ctx.clip(); }
        ctx.translate(cx + dx, dy); ctx.rotate(r); ctx.scale(sc, sc * sy); ctx.globalAlpha *= a;
        const fillStyle = grad ? (() => { const g = ctx.createLinearGradient(0, -size * 0.38, 0, size * 0.38); grad.forEach((c, j) => g.addColorStop(j / (grad.length - 1), c)); return g; })() : col;
        if (sh > 0) { ctx.shadowColor = `rgba(0,0,0,${sh})`; ctx.shadowBlur = size * 0.12; ctx.shadowOffsetY = size * 0.035; }
        if (glow > 0) { ctx.shadowColor = `rgba(255,214,140,${glow})`; ctx.shadowBlur = size * 0.25; ctx.shadowOffsetY = 0; }
        if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = strokeW; ctx.strokeText(ch, 0, by); noShadow(ctx); }
        if (fill) {
          if (fillWipe) { const q = E.inOutCubic(clamp((t - fillWipe[0] - i * 0.03) / fillWipe[1])); ctx.beginPath(); ctx.rect(-w, by - size * 1.05 * q - 4, w * 2, size * 1.1); ctx.clip(); }
          ctx.fillStyle = fillStyle; ctx.fillText(ch, 0, by);
        }
        ctx.restore();
      });
      ctx.restore();
    },
  };
}

// ---------------------------------------------------------------- one-line text with mask reveal (small labels / editorial lines)
export function line(o) {
  const { t0, t1, text, x = 0.5, y = 0.5, size = 44, fam = F.ui, wt = 600, it = false, col = P.white, track: tr = 0, align = 'center', from = 'up', layer = 'front', sh = 0.55, rot = 0, outDur = 0.35, delay = 0, trk = null, tdx = 0, tdy = 0 } = o;
  const fnt = font(size, wt, fam, it);
  return { t0, t1, layer, draw(ctx, t) {
    const lt = t - t0 - delay; if (lt < 0) return;
    const q = E.outExpo(clamp(lt / 0.7)), b = E.inCubic(prog(t, t1 - outDur, t1));
    let px = x * W, py = y * H; if (trk) { const p = track(trk, t, tdx, tdy); px = p.x; py = p.y; }
    ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.font = fnt; ctx.letterSpacing = `${tr}px`; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    const w = measure(text, fnt, tr), x0 = align === 'center' ? -w / 2 : align === 'left' ? 0 : -w;
    ctx.beginPath();
    if (from === 'left') ctx.rect(x0 - 20, -size * 1.2, (w + 40) * q, size * 1.8); else ctx.rect(x0 - 20, -size * 1.05, w + 40, size * 1.45);
    ctx.clip();
    const dy = from === 'up' ? size * 1.2 * (1 - q) : from === 'down' ? -size * 1.2 * (1 - q) : 0;
    ctx.globalAlpha *= 1 - b; ctx.shadowColor = `rgba(0,0,0,${sh})`; ctx.shadowBlur = 16; ctx.shadowOffsetY = 3;
    ctx.fillStyle = col; ctx.fillText(text, 0, size * 0.36 + dy - b * size * 0.5);
    ctx.letterSpacing = '0px'; ctx.restore();
  } };
}

// ---------------------------------------------------------------- Tajik kinetic subtitles: words spring in, a gold pill glides to the spoken word
export function sub({ t0, t1, words, y = 0.735, size = 60, maxW = 900, layer = 'front' }) {
  const fnt = font(size, 800), sp = measure(' ', fnt) + 4;
  const it = words.map(([w, s, e], i) => ({ w, s, e, i, width: measure(w, fnt, 1) }));
  const lines = [[]]; let lw = 0;
  for (const x of it) { const add = (lines.at(-1).length ? sp : 0) + x.width; if (lw + add > maxW && lines.at(-1).length) { lines.push([]); lw = 0; } lines.at(-1).push(x); lw += (lines.at(-1).length > 1 ? sp : 0) + x.width; }
  const LH = size * 1.42;
  lines.forEach((ln, li) => { const tot = ln.reduce((a, x, k) => a + x.width + (k ? sp : 0), 0); let xx = W / 2 - tot / 2; ln.forEach((x) => { x.x = xx; x.li = li; xx += x.width + sp; }); });
  const y0 = y * H - ((lines.length - 1) * LH) / 2;
  return { t0, t1, layer, draw(ctx, t) {
    const b = E.inCubic(prog(t, t1 - 0.3, t1));
    let cur = -1; for (const x of it) if (t >= x.s - 0.04) cur = x.i;
    ctx.save(); ctx.globalAlpha = 1 - b; ctx.translate(0, -30 * b);
    // gliding highlight pill
    if (cur >= 0) {
      const c = it[cur], pv = it[Math.max(0, cur - 1)], q = cur === 0 ? 1 : spring(t - (c.s - 0.04), SP.snappy);
      const sameLine = pv.li === c.li; const qq = sameLine ? q : 1;
      const px = lerp(pv.x, c.x, qq) - 16, pw = lerp(pv.width, c.width, qq) + 32, py = y0 + c.li * LH - size * 0.84;
      const appear = spring(t - it[0].s + 0.04, SP.snappy);
      ctx.save(); ctx.globalAlpha *= clamp(appear) * (t > c.e + 0.25 && cur === it.length - 1 ? 1 - clamp((t - c.e - 0.25) / 0.3) : 1);
      ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 6;
      const g = ctx.createLinearGradient(0, py, 0, py + size * 1.16); g.addColorStop(0, P.gold2); g.addColorStop(1, P.gold);
      K.rr(ctx, px, py, pw, size * 1.16, 16); ctx.fillStyle = g; ctx.fill(); ctx.restore();
    }
    ctx.font = fnt; ctx.letterSpacing = '1px'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    for (const x of it) {
      const lt = t - (x.s - 0.1); if (lt < 0) continue;
      const q = spring(lt, SP.snappy), yy = y0 + x.li * LH + 34 * (1 - q);
      ctx.save(); ctx.globalAlpha *= clamp(lt / 0.12);
      const on = x.i === cur && !(t > x.e + 0.25 && cur === it.length - 1);
      if (!on) { ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineJoin = 'round'; ctx.strokeText(x.w, x.x, yy + 2); ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 3; }
      ctx.fillStyle = on ? P.ink : P.white; ctx.fillText(x.w, x.x, yy);
      ctx.restore();
    }
    ctx.letterSpacing = '0px'; ctx.restore();
  } };
}
// even word timing across a phrase
export const words = (text, s, e) => { const ws = text.split(' '); const L = ws.reduce((a, w) => a + w.length + 2, 0); let t = s; return ws.map((w) => { const d = ((e - s) * (w.length + 2)) / L; const r = [w, t, t + d]; t += d; return r; }); };

// ---------------------------------------------------------------- 3-D emoji sticker: spring pop + spin settle, float, soft contact shadow, optional glass disc
export function emoji({ t0, t1, name, x = 0.5, y = 0.5, size = 190, rot = -8, from = 'pop', trk = null, tdx = 0, tdy = 0, disc = false, bob = 10, layer = 'front', delay = 0, spin = 1 }) {
  return { t0, t1, layer, draw(ctx, t) {
    const lt = t - t0 - delay; if (lt < 0) return;
    const im = EMO[name]; if (!im) return;
    let px = x * W, py = y * H; if (trk) { const p = track(trk, t, tdx, tdy); px = p.x; py = p.y; }
    const a = spring(lt, SP.bouncy), b = clamp((t - (t1 - 0.28)) / 0.28);
    let sc = a * (1 - E.inCubic(b) * 1.0 + Math.sin(Math.PI * b) * 0.15 * 0), dy = 0;
    if (from === 'drop') { dy = -260 * (1 - spring(lt, SP.bouncy)); sc = clamp(lt / 0.05); }
    sc *= 1 - E.inCubic(b);
    const r = ((rot + (1 - spring(lt, SP.wobbly)) * -55 * spin + Math.sin(lt * 2.1) * 4) * Math.PI) / 180;
    const fy = Math.sin(lt * 2.4) * bob;
    if (sc <= 0.001) return;
    ctx.save(); ctx.translate(px, py + dy + fy);
    if (disc) { ctx.save(); ctx.scale(sc, sc); glass(ctx, -size * 0.62, -size * 0.62, size * 1.24, size * 1.24, size * 0.62, {}); ctx.restore(); }
    ctx.rotate(r); ctx.scale(sc, sc);
    ctx.shadowColor = 'rgba(0,0,0,0.38)'; ctx.shadowBlur = size * 0.16; ctx.shadowOffsetY = size * 0.09;
    ctx.drawImage(im, -size / 2, -size / 2, size, size);
    ctx.restore();
  } };
}

// ---------------------------------------------------------------- glass pill with optional emoji, leader line and tracked dot
export function pill({ t0, t1, text, x = 0.5, y = 0.5, size = 40, emo = null, trk = null, tdx = 0, tdy = 0, lead = null, layer = 'front', dark = false, anchor = 'left', sub: subT = null }) {
  const fnt = font(size, 700), tw = measure(text, fnt, 1.5), sf = font(size * 0.62, 500), sw = subT ? measure(subT, sf, 2) : 0;
  const h = size * (subT ? 2.3 : 1.9), ew = emo ? h * 0.92 : 0, w = Math.max(tw, sw) + size * 1.3 + ew;
  return { t0, t1, layer, draw(ctx, t) {
    const lt = t - t0; if (lt < 0) return;
    const b = E.inCubic(prog(t, t1 - 0.3, t1));
    let ax = x * W, ay = y * H; if (trk) { const p = track(trk, t, tdx, tdy); ax = p.x; ay = p.y; }
    // pill position: offset by lead [dx, dy] from the anchor
    const px = lead ? ax + lead[0] : ax, py = lead ? ay + lead[1] : ay;
    ctx.save(); ctx.globalAlpha *= 1 - b;
    if (lead) {
      const ds = spring(lt, SP.bouncy);
      for (let k = 0; k < 2; k++) { const ph = (lt * 1.1 + k * 0.5) % 1; ctx.beginPath(); ctx.arc(ax, ay, 12 + ph * 40, 0, TAU); ctx.strokeStyle = `rgba(255,226,163,${(1 - ph) * 0.85 * ds})`; ctx.lineWidth = 3; ctx.stroke(); }
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(ax, ay, 12 * ds, 0, TAU); ctx.fillStyle = P.gold2; ctx.fill(); ctx.beginPath(); ctx.arc(ax, ay, 5 * ds, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
      const lp = E.outCubic(clamp((lt - 0.1) / 0.4)); const ex = anchor === 'left' ? px : px + (anchor === 'right' ? 0 : 0);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(lerp(ax, ex, lp), lerp(ay, py, lp)); ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 3; ctx.setLineDash([]); ctx.stroke();
    }
    const q = spring(lt - (lead ? 0.35 : 0), SP.snappy); if (q <= 0) { ctx.restore(); return; }
    const x0 = anchor === 'left' ? px : anchor === 'right' ? px - w : px - w / 2, ww = w * lerp(0.35, 1, clamp(q)), hx = anchor === 'right' ? x0 + w - ww : anchor === 'center' ? px - ww / 2 : x0;
    glass(ctx, hx, py - h / 2, ww, h, h / 2, { dark });
    ctx.save(); K.rr(ctx, hx, py - h / 2, ww, h, h / 2); ctx.clip();
    if (emo && EMO[emo]) { const es = h * 0.78 * spring(lt - (lead ? 0.45 : 0.1), SP.bouncy); ctx.drawImage(EMO[emo], hx + h * 0.12 + (h * 0.78 - es) / 2, py - es / 2, es, es); }
    ctx.font = fnt; ctx.letterSpacing = '1.5px'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 8;
    const tx = hx + size * 0.65 + ew, m = E.outExpo(clamp((lt - (lead ? 0.45 : 0.1)) / 0.6));
    ctx.globalAlpha *= m; ctx.fillText(text, tx + (1 - m) * 30, py + (subT ? -size * 0.05 : size * 0.36));
    if (subT) { ctx.font = sf; ctx.letterSpacing = '2px'; ctx.fillStyle = P.gold2; ctx.fillText(subT, tx + (1 - m) * 30, py + size * 0.78); }
    ctx.restore(); ctx.letterSpacing = '0px';
    ctx.restore();
  } };
}

// ---------------------------------------------------------------- section index: outline number + label + trim-path rule
export function index({ t0, t1, n, label, x = 0.075, y = 0.088, layer = 'front' }) {
  return { t0, t1, layer, draw(ctx, t) {
    const lt = t - t0, b = E.inCubic(prog(t, t1 - 0.35, t1)); if (lt < 0) return;
    const px = x * W, py = y * H; ctx.save(); ctx.globalAlpha *= 1 - b;
    const q = E.outExpo(clamp(lt / 0.8));
    ctx.font = font(96, 700, F.cond); ctx.textAlign = 'left'; ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.save(); ctx.beginPath(); ctx.rect(px - 10, py - 100, 200, 120); ctx.clip();
    ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 12; ctx.strokeText(String(n).padStart(2, '0'), px, py + 100 * (1 - q)); ctx.restore();
    const L = 150 * E.inOutCubic(clamp((lt - 0.15) / 0.6));
    ctx.beginPath(); ctx.moveTo(px + 118, py - 34); ctx.lineTo(px + 118 + L, py - 34); ctx.strokeStyle = P.gold2; ctx.lineWidth = 3; ctx.stroke();
    ctx.font = font(30, 700); ctx.letterSpacing = '7px'; ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 12;
    const m = E.outExpo(clamp((lt - 0.3) / 0.7)); ctx.save(); ctx.beginPath(); ctx.rect(px + 116, py - 20, 600 * m, 40); ctx.clip(); ctx.fillText(label.toUpperCase(), px + 118, py + 10); ctx.restore();
    ctx.letterSpacing = '0px'; ctx.restore();
  } };
}

// ---------------------------------------------------------------- animated wave stroke (trim path in, travels, trim path out)
export function wave({ t0, t1, y = 0.6, amp = 18, len = 0.8, x0 = 0.1, col = 'rgba(255,255,255,0.9)', width = 5, n = 2, gap = 28, layer = 'front' }) {
  return { t0, t1, layer, draw(ctx, t) {
    const lt = t - t0; const a = E.inOutCubic(clamp(lt / 0.8)), b = E.inOutCubic(prog(t, t1 - 0.6, t1));
    ctx.save(); ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 8;
    for (let k = 0; k < n; k++) {
      ctx.beginPath(); const s0 = b, s1 = a; if (s1 <= s0) continue;
      for (let s = s0; s <= s1 + 1e-4; s += 0.01) { const xx = (x0 + s * len) * W, yy = y * H + k * gap + Math.sin(s * 14 - lt * 5 + k) * amp; s === s0 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy); }
      ctx.strokeStyle = k ? 'rgba(255,226,163,0.9)' : col; ctx.lineWidth = width - k; ctx.stroke();
    }
    ctx.restore();
  } };
}

// ---------------------------------------------------------------- glass checklist card (title + rows of emoji + label)
export function card({ t0, t1, x = 0.08, y = 0.3, w = 0.84, rows, title = null, rowH = 112, layer = 'front', step = 0.16 }) {
  const ww = w * W, hh = (title ? 110 : 30) + rows.length * rowH + 20;
  return { t0, t1, layer, draw(ctx, t) {
    const lt = t - t0; if (lt < 0) return; const b = E.inCubic(prog(t, t1 - 0.35, t1));
    const q = spring(lt, SP.snappy), px = x * W, py = y * H + 60 * (1 - q);
    ctx.save(); ctx.globalAlpha *= clamp(lt / 0.15) * (1 - b);
    const hNow = hh * lerp(0.4, 1, clamp(q));
    glass(ctx, px, py, ww, hNow, 44, { dark: true });
    ctx.save(); K.rr(ctx, px, py, ww, hNow, 44); ctx.clip();
    if (title) { const m = E.outExpo(clamp((lt - 0.1) / 0.7)); ctx.font = font(34, 700); ctx.letterSpacing = '8px'; ctx.fillStyle = P.gold2; ctx.textAlign = 'left'; ctx.fillText(title, px + 48, py + 72 + 30 * (1 - m)); ctx.letterSpacing = '0px';
      ctx.beginPath(); ctx.moveTo(px + 48, py + 100); ctx.lineTo(px + 48 + (ww - 96) * m, py + 100); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1.5; ctx.stroke(); }
    rows.forEach(([em, lab], i) => {
      const rl = lt - 0.25 - i * step; if (rl < 0) return;
      const rq = spring(rl, SP.snappy), ry = py + (title ? 110 : 30) + i * rowH + rowH / 2;
      ctx.save(); ctx.globalAlpha *= clamp(rl / 0.1); ctx.translate(-80 * (1 - rq), 0);
      const es = 86 * spring(rl - 0.05, SP.bouncy); if (EMO[em]) ctx.drawImage(EMO[em], px + 48 + (86 - es) / 2, ry - es / 2, es, es);
      ctx.font = font(46, 700); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(lab, px + 160, ry + 16);
      const cp = spring(rl - 0.25, SP.bouncy); if (EMO.check_mark_button) { const cs = 54 * cp; ctx.drawImage(EMO.check_mark_button, px + ww - 48 - 54 + (54 - cs) / 2, ry - cs / 2, cs, cs); }
      ctx.restore();
    });
    ctx.restore(); ctx.restore();
  } };
}

// ---------------------------------------------------------------- light glint over a rect (screen-space), e.g. across a title
export function glint({ t0, t1, x = 0, y = 0.3, w = 1, h = 0.12, angle = 0.35, strength = 0.55, layer = 'front' }) {
  return { t0, t1, layer, draw(ctx, t) {
    const q = E.inOutCubic(prog(t, t0, t1)); ctx.save(); ctx.beginPath(); ctx.rect(x * W, y * H, w * W, h * H); ctx.clip();
    ctx.globalCompositeOperation = 'lighter'; const cx = lerp(-0.3, 1.3, q) * W; ctx.translate(cx, (y + h / 2) * H); ctx.rotate(angle);
    const g = ctx.createLinearGradient(-110, 0, 110, 0); g.addColorStop(0, 'rgba(255,236,200,0)'); g.addColorStop(0.5, `rgba(255,236,200,${strength})`); g.addColorStop(1, 'rgba(255,236,200,0)');
    ctx.fillStyle = g; ctx.fillRect(-110, -H, 220, H * 2); ctx.restore();
  } };
}

// ---------------------------------------------------------------- floating droplets / bubbles (seeded)
export function bubbles({ t0, t1, x = 0.5, y = 0.6, spread = 0.35, n = 10, seed = 3, size = 26, rise = 260, layer = 'front' }) {
  return { t0, t1, layer, draw(ctx, t) {
    ctx.save();
    for (let i = 0; i < n; i++) {
      const st = t0 + hash(i, seed) * Math.max(0.3, (t1 - t0) * 0.6), per = 1.4 + hash(i, seed + 4) * 0.9, lt = t - st; if (lt < 0) continue;
      const ph = (lt % per) / per, r = size * (0.45 + 0.7 * hash(i, seed + 2)) * Math.sin(Math.PI * ph);
      const px = (x + (hash(i, seed + 6) - 0.5) * spread) * W + Math.sin(lt * 3 + i) * 10, py = y * H - ph * rise;
      const g = ctx.createRadialGradient(px - r * 0.35, py - r * 0.35, r * 0.1, px, py, r);
      g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(0.6, 'rgba(200,240,255,0.18)'); g.addColorStop(1, 'rgba(255,255,255,0.55)');
      ctx.beginPath(); ctx.arc(px, py, Math.max(0, r), 0, TAU); ctx.fillStyle = g; ctx.fill();
    }
    ctx.restore();
  } };
}

// ---------------------------------------------------------------- editorial captions (replaces the template pill style)
// Speech shown 1–3 words at a time. Plain words: Montserrat 900 caps, white with soft shadow; *marked* words: larger gold,
// slanted, with a hand-drawn underline (Montserrat keeps Ҳ Ҷ Қ Ғ Ӣ Ӯ crisp; serif italics blur their tails). Words spring up one by one; each chunk sits slightly tilted and offset,
// alternating left/right, so captions feel cut to the voice rather than a running ticker.
// words: [[text, start, end], ...] — a word wrapped in *...* is an accent; a lone "—" only forces a chunk break.
export function cap({ t0, t1, words, y = 0.73, size = 70, maxC = 19, layer = 'front', seed = 0 }) {
  const fN = font(size, 900), fA = font(size * 1.22, 900);
  const toks = []; let brk = false;
  for (const [w0, s, e] of words) {
    if (w0 === '—' || w0 === '–') { brk = true; continue; }
    const acc = /^\*.*\*[,.!?:;]*$/.test(w0), raw = w0.replace(/\*/g, '');
    const txt = raw.toUpperCase();
    toks.push({ txt, s, e, acc, brk, end: /[,.!?:;]$/.test(raw) }); brk = false;
  }
  const chunks = []; let cur = null;
  for (const k of toks) {
    const len = cur ? cur.w.reduce((n, x) => n + x.txt.length + 1, 0) : 0;
    if (!cur || k.brk || k.acc && cur.w.some((x) => x.acc) || len + k.txt.length > maxC || cur.w.at(-1).end) { cur = { w: [] }; chunks.push(cur); }
    cur.w.push(k);
  }
  chunks.forEach((c, i) => {
    c.s = c.w[0].s - 0.06; c.e = i < chunks.length - 1 ? chunks[i + 1].w[0].s - 0.06 : t1;
    const sp = size * 0.4; let x = 0;
    for (const w of c.w) { w.f = w.acc ? fA : fN; w.tr = 1.5; w.wd = measure(w.txt, w.f, w.tr); w.x = x; x += w.wd + sp; }
    c.wd = x - sp; c.sc = Math.min(1, 940 / c.wd);
    c.rot = (hash(i + 1, seed + 7) - 0.5) * 0.05; c.dx = (i % 2 ? 1 : -1) * Math.min(60, (1080 - c.wd * c.sc) / 4) * (c.w.length > 1 ? 0.6 : 1);
  });
  return { t0, t1, layer, draw(ctx, t) {
    const c = chunks.find((c) => t >= c.s && t < c.e) || (t >= chunks.at(-1).s ? chunks.at(-1) : null); if (!c) return;
    const out = E.inCubic(prog(t, c.e - 0.12, c.e)), lt0 = t - c.s;
    ctx.save(); ctx.translate(W / 2 + c.dx, y * H - 14 * out); ctx.rotate(c.rot * (1 - 0.6 * E.outCubic(clamp(lt0 / 0.4)))); ctx.scale(c.sc, c.sc);
    ctx.globalAlpha *= 1 - out; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    // soft ink pool behind the chunk keeps it legible on bright footage without a box
    { const a = E.outCubic(clamp(lt0 / 0.2)), rw = c.wd * 0.62 + 120, sy = 0.42; ctx.save(); ctx.scale(1, sy); const gr = ctx.createRadialGradient(0, -size * 0.35 / sy, 0, 0, -size * 0.35 / sy, rw); gr.addColorStop(0, `rgba(0,0,0,${0.34 * a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(-rw, -size * 0.35 / sy - rw, rw * 2, rw * 2); ctx.restore(); }
    c.w.forEach((w, j) => {
      const lt = t - Math.max(c.s, w.s - 0.08); if (lt < 0) return;
      const q = spring(lt, SP.snappy), x = w.x - c.wd / 2;
      ctx.save(); ctx.globalAlpha *= clamp(lt / 0.08); ctx.translate(x + w.wd / 2, (1 - q) * 46); ctx.scale(0.6 + 0.4 * q, 0.6 + 0.4 * q); ctx.translate(-w.wd / 2, 0); if (w.acc) ctx.transform(1, 0, -0.16, 1, 0, 0);
      ctx.font = w.f; ctx.letterSpacing = `${w.tr}px`;
      ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 5;
      if (w.acc) {
        const g = ctx.createLinearGradient(0, -size * 1.1, 0, size * 0.2); g.addColorStop(0, P.gold2); g.addColorStop(1, P.gold);
        ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineJoin = 'round'; ctx.strokeText(w.txt, 0, 8); ctx.fillStyle = g; ctx.fillText(w.txt, 0, 6);
        // hand-drawn underline, swiped on after the word lands
        const u = E.outCubic(clamp((lt - 0.12) / 0.3)); if (u > 0) { ctx.shadowBlur = 8; ctx.strokeStyle = P.gold2; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(4, size * 0.34); ctx.quadraticCurveTo(w.wd * 0.5, size * 0.34 + 12, 4 + (w.wd - 8) * u, size * 0.3); ctx.stroke(); }
      } else {
        ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineJoin = 'round'; ctx.strokeText(w.txt, 0, 2);
        ctx.fillStyle = '#fff'; ctx.fillText(w.txt, 0, 0);
      }
      ctx.restore();
    });
    ctx.letterSpacing = '0px'; ctx.restore();
  } };
}
