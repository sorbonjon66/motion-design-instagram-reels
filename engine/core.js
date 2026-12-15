// core.js: overlay motion-design engine. A reel is a pure function of time: seek(t) paints frame t.
// The source video frame is drawn first (optionally pushed/shaken), then the graphics layer,
// which is accumulated over sub-frame samples for real motion blur.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as opentype from 'opentype';

export const W = 1080, H = 1920, TAU = Math.PI * 2;
export const CUES = []; window.CUES = CUES;
export const cue = (t, name, gain = -12, pan = 0) => CUES.push([+t.toFixed(3), name, gain, pan]);
export const C = { acc: '#FFC531', accD: '#D99A0B', ink: '#111317', white: '#FFFFFF', glass: 'rgba(17,19,23,0.80)' };
export const FONT = { ui: 'Montserrat', disp: 'Unbounded' };

// ---------------------------------------------------------------- math
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const prog = (t, a, b) => clamp((t - a) / (b - a));
export const E = {
  outCubic: (t) => 1 - (1 - t) ** 3, inCubic: (t) => t ** 3,
  outExpo: (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t)), inExpo: (t) => (t <= 0 ? 0 : 2 ** (10 * t - 10)),
  inOutCubic: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
  outBack: (t, s = 1.7) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2,
  inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
};
export function spring(t, { k = 170, d = 18, m = 1 } = {}) {
  if (t <= 0) return 0;
  const w0 = Math.sqrt(k / m), z = d / (2 * Math.sqrt(k * m));
  if (z < 1) { const wd = w0 * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + ((z * w0) / wd) * Math.sin(wd * t)); }
  return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
}
export const SP = { snappy: { k: 380, d: 30 }, bouncy: { k: 300, d: 14 }, gentle: { k: 120, d: 20 }, wobbly: { k: 220, d: 9 }, soft: { k: 200, d: 24 } };
export function hash(i, s = 1) { let a = (i * 374761393 + s * 668265263) | 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
export function noise(x, s = 1) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i, s), hash(i + 1, s), u) * 2 - 1; }
// in/out envelope for an element living [t0,t1]: a = entrance spring progress, b = exit progress (0..1)
export function life(t, t0, t1, cfg = SP.snappy, out = 0.22) {
  return { a: spring(t - t0, cfg), b: E.inCubic(prog(t, t1 - out, t1)), on: t >= t0 && t <= t1 };
}

// ---------------------------------------------------------------- tracks
const TR = {};
export async function loadTracks(names, stem) {
  await Promise.all(names.map(async (n) => { TR[n] = await (await fetch(`../tracks/${stem}_${n}.json`)).json(); }));
}
// tracked anchor in px at time t: {x, y, s, r}; clamped to the track's span
export const TMAP = {};
export function track(name, t, dx = 0, dy = 0) {
  if (TMAP[name]) t = TMAP[name](t);
  const d = TR[name]; const f = d.frames; const fps = d.fps;
  const i = clamp((t - f[0][0]) * fps, 0, f.length - 1);
  const a = f[Math.floor(i)], b = f[Math.min(f.length - 1, Math.floor(i) + 1)], p = i - Math.floor(i);
  const s = lerp(a[3], b[3], p);
  return { x: lerp(a[1], b[1], p) * W + dx * s, y: lerp(a[2], b[2], p) * H + dy * s, s, r: lerp(a[4], b[4], p) };
}

// ---------------------------------------------------------------- icons (Lucide, ISC)
const ICON = {};
export async function loadIcons(names) {
  await Promise.all(names.map(async (n) => {
    const svg = await (await fetch(`node_modules/lucide-static/icons/${n}.svg`)).text();
    for (const [key, col] of [['ink', C.ink], ['white', C.white], ['acc', C.acc]]) {
      const s = svg.replace(/<!--.*?-->/s, '').replace(/currentColor/g, col).replace('width="24"', 'width="256"').replace('height="24"', 'height="256"').replace('stroke-width="2"', 'stroke-width="2.4"');
      const img = new Image(); img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(s)));
      await img.decode(); ICON[`${n}:${key}`] = img;
    }
  }));
}
export function icon(ctx, name, x, y, size, col = 'ink') { const im = ICON[`${name}:${col}`]; if (im) ctx.drawImage(im, x - size / 2, y - size / 2, size, size); }

// ---------------------------------------------------------------- drawing helpers
export const f = (size, weight = 800, fam = FONT.ui) => `${weight} ${Math.round(size)}px ${fam}`;
export function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }
export function shadow(ctx, blur = 24, oy = 8, a = 0.45) { ctx.shadowColor = `rgba(0,0,0,${a})`; ctx.shadowBlur = blur; ctx.shadowOffsetY = oy; ctx.shadowOffsetX = 0; }
export function noShadow(ctx) { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; }
const MC = document.createElement('canvas').getContext('2d');
export function measure(str, font, track = 0) { MC.font = font; MC.letterSpacing = `${track}px`; const w = MC.measureText(str).width; MC.letterSpacing = '0px'; return w; }
// font family that actually has every glyph of str (Unbounded lacks Tajik letters)
export const dispFor = (str) => (/[ҶҷҲҳҚқҒғӢӣӮӯ]/.test(str) ? FONT.ui : FONT.disp);

// 4-point sparkle star
export function star(ctx, x, y, r, rot = 0, col = '#fff') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rad = i % 2 ? r * 0.22 : r; ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.restore();
}

// ================================================================ ELEMENTS
// every element: { t0, t1, draw(ctx, t) }  (t absolute seconds)

// ---- kinetic caption -------------------------------------------------------
// words: [[text, start, end], ...]; emph: indices with the accent plate; style per caption
export function caption({ t0, t1, words, y = 0.72, style = 'pop', emph = [], size = 74, plate = false, maxW = 900, hot = [] }) {
  const font = f(size, 800), fontE = f(size, 900);
  const space = measure(' ', font);
  // layout once
  const items = words.map(([w, s, e], i) => ({ w: w.toUpperCase(), s, e, i, em: emph.includes(i), width: measure(w.toUpperCase(), emph.includes(i) ? fontE : font, 1) }));
  const lines = [[]]; let lw = 0;
  for (const it of items) { const add = (lines.at(-1).length ? space : 0) + it.width + (it.em ? 28 : 0); if (lw + add > maxW && lines.at(-1).length) { lines.push([]); lw = 0; } lines.at(-1).push(it); lw += (lines.at(-1).length > 1 ? space : 0) + it.width + (it.em ? 28 : 0); }
  const LH = size * 1.32;
  lines.forEach((ln, li) => {
    const total = ln.reduce((a, it, k) => a + it.width + (it.em ? 28 : 0) + (k ? space : 0), 0);
    let x = W / 2 - total / 2;
    ln.forEach((it) => { it.x = x + (it.em ? 14 : 0) + it.width / 2; it.li = li; x += it.width + (it.em ? 28 : 0) + space; });
    ln.width = total;
  });
  const y0 = y * H - ((lines.length - 1) * LH) / 2;
  return {
    t0, t1, kind: 'caption',
    draw(ctx, t) {
      if (t < t0 || t > t1) return;
      const out = E.inCubic(prog(t, t1 - 0.2, t1));
      ctx.save();
      ctx.globalAlpha = 1 - out; ctx.translate(0, -26 * out);
      if (plate) {
        const pa = spring(t - t0, SP.snappy);
        lines.forEach((ln, li) => {
          const first = ln[0]; const st = ['word', 'bounce'].includes(style) ? Math.max(t0, first.s - 0.08) : t0 + li * 0.1;
          const pa = spring(t - st, SP.snappy); if (pa <= 0) return;
          const wdt = (ln.width + 60) * lerp(0.6, 1, pa), hh = LH * 0.98;
          ctx.save(); ctx.globalAlpha *= clamp(pa * 1.4) * 0.72; rr(ctx, W / 2 - wdt / 2, y0 + li * LH - hh * 0.62, wdt, hh, 22); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
        });
      }
      for (const it of items) {
        const yy = y0 + it.li * LH;
        let ta = t0 + it.i * 0.035; // line styles: tiny stagger
        if (['word', 'bounce', 'wipe'].includes(style)) ta = style === 'wipe' ? t0 : Math.max(t0, it.s - 0.06);
        const lt = t - ta;
        if (lt < 0) continue;
        let a = 1, dx = 0, dy = 0, sc = 1, tr = 1, clipW = null, dim = 1;
        if (style === 'pop') { const p = spring(lt, SP.bouncy); sc = lerp(0.55, 1, p); a = clamp(lt / 0.08); }
        if (style === 'word') { const p = spring(lt, SP.snappy); dy = 46 * (1 - p); a = clamp(lt / 0.1); sc = lerp(0.85, 1, p); }
        if (style === 'slide') { const p = spring(lt, SP.soft); dy = LH * 0.9 * (1 - p); clipW = 'line'; }
        if (style === 'scale') { const p = spring(lt, SP.gentle); sc = lerp(1.45, 1, p); a = clamp(lt / 0.18); }
        if (style === 'track') { const p = E.outExpo(clamp(lt / 0.6)); tr = lerp(26, 1, p); a = clamp(lt / 0.2); }
        if (style === 'bounce') { const p = spring(lt, SP.wobbly); dy = -70 * (1 - p); a = clamp(lt / 0.06); }
        if (style === 'mask') { clipW = E.outExpo(clamp((t - t0 - it.li * 0.12) / 0.55)); }
        if (style === 'wipe') { dim = it.s <= t + 0.03 ? 1 : 0.42; const q = spring(t - it.s + 0.03, SP.bouncy); sc = it.s <= t + 0.03 ? lerp(1.12, 1, q) : 1; a = clamp((t - t0) / 0.15); }
        // hot word: the spoken one gets a quick scale kick
        if (t >= it.s - 0.02 && t < it.e + 0.1 && style !== 'wipe') sc *= 1 + 0.06 * Math.sin(Math.PI * clamp((t - it.s + 0.02) / 0.22));
        ctx.save();
        if (clipW === 'line') { ctx.beginPath(); ctx.rect(0, yy - LH * 0.78, W, LH * 1.02); ctx.clip(); }
        else if (clipW !== null) { const ln = lines[it.li]; const lx = W / 2 - ln.width / 2 - 20; ctx.beginPath(); ctx.rect(lx, yy - LH, (ln.width + 40) * clipW, LH * 1.5); ctx.clip(); }
        ctx.globalAlpha *= a * dim;
        ctx.translate(it.x + dx, yy + dy - size * 0.34); ctx.scale(sc, sc); ctx.translate(0, size * 0.34);
        const fnt = it.em ? fontE : font;
        ctx.font = fnt; ctx.letterSpacing = `${tr}px`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        if (it.em) {
          const pp = spring(t - Math.max(t0, it.s - 0.05), SP.snappy);
          const pw = (it.width + 28) * pp, ph = size * 1.08;
          ctx.save(); shadow(ctx, 22, 8, 0.35); rr(ctx, -it.width / 2 - 14, -size * 0.86, pw, ph, 14); ctx.fillStyle = C.acc; ctx.fill(); ctx.restore();
          ctx.fillStyle = pp > 0.35 ? C.ink : C.white;
          if (pp <= 0.35) { shadow(ctx, 14, 3, 0.6); }
          ctx.fillText(it.w, 0, 0);
        } else {
          ctx.lineJoin = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.strokeText(it.w, 0, 2);
          shadow(ctx, 18, 4, 0.6); ctx.fillStyle = C.white; ctx.fillText(it.w, 0, 0);
        }
        ctx.letterSpacing = '0px';
        ctx.restore();
      }
      ctx.restore();
    },
  };
}

// ---- sticker badge: white card + accent icon disc + label -------------------
export function sticker({ t0, t1, x, y, trk = null, tdx = 0, tdy = 0, icon: ic, label, sub = null, from = 'scale', rot = -4, size = 1, dark = false }) {
  const LS = 44 * size, font = f(LS, 900);
  const lw = label ? measure(label.toUpperCase(), font, 1) : 0;
  const sw = sub ? measure(sub.toUpperCase(), f(30 * size, 800), 2) : 0;
  const disc = 96 * size, pad = 18 * size, w = (label ? disc + pad * 2.2 + Math.max(lw, sw) + pad : disc + pad * 2), h = disc + pad * 2;
  return {
    t0, t1, kind: 'sticker',
    draw(ctx, t) {
      if (t < t0 || t > t1) return;
      let px = x * W, py = y * H;
      if (trk) { const p = track(trk, t, tdx, tdy); px = p.x; py = p.y; }
      const a = spring(t - t0, SP.bouncy), out = E.inBack ? 0 : 0;
      const b = E.inCubic(prog(t, t1 - 0.2, t1));
      let dx = 0, dy = 0, sc = 1;
      if (from === 'left') dx = -(px + w) * (1 - spring(t - t0, SP.soft));
      if (from === 'right') dx = (W - px + w) * (1 - spring(t - t0, SP.soft));
      if (from === 'top') dy = -(py + h) * (1 - spring(t - t0, SP.soft));
      if (from === 'scale') sc = a;
      const wob = Math.exp(-(t - t0) * 4) * Math.sin((t - t0) * 18) * 6;
      sc *= lerp(1, 0.5, b);
      const float = Math.sin((t - t0) * 2.2) * 5;
      ctx.save();
      ctx.globalAlpha = (1 - b) * clamp((t - t0) / 0.06);
      ctx.translate(px + dx, py + dy + float); ctx.rotate(((rot + wob) * Math.PI) / 180); ctx.scale(sc, sc);
      ctx.translate(-w / 2, -h / 2);
      shadow(ctx, 40, 16, 0.38); rr(ctx, 0, 0, w, h, h / 2); ctx.fillStyle = dark ? C.ink : C.white; ctx.fill(); noShadow(ctx);
      // icon disc with a soft top highlight (volume)
      const cx = pad + disc / 2, cy = h / 2;
      const g = ctx.createLinearGradient(0, cy - disc / 2, 0, cy + disc / 2); g.addColorStop(0, '#FFD86B'); g.addColorStop(1, C.accD);
      ctx.beginPath(); ctx.arc(cx, cy, disc / 2, 0, TAU); ctx.fillStyle = g; ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx, cy - disc * 0.22, disc * 0.34, disc * 0.16, 0, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fill();
      const ip = spring(t - t0 - 0.08, SP.wobbly);
      ctx.save(); ctx.translate(cx, cy); ctx.scale(ip, ip); icon(ctx, ic, 0, 0, disc * 0.56, 'ink'); ctx.restore();
      if (label) {
        ctx.font = font; ctx.letterSpacing = '1px'; ctx.fillStyle = dark ? C.white : C.ink; ctx.textAlign = 'left';
        const ty = sub ? h / 2 + LS * 0.12 : h / 2 + LS * 0.36;
        // label reveals with a mask wipe after the pop
        const m = E.outExpo(clamp((t - t0 - 0.1) / 0.45));
        ctx.save(); ctx.beginPath(); ctx.rect(disc + pad * 1.6, 0, (lw + 20) * m, h); ctx.clip();
        ctx.fillText(label.toUpperCase(), disc + pad * 2.2, ty);
        if (sub) { ctx.font = f(30 * size, 800); ctx.letterSpacing = '2px'; ctx.fillStyle = dark ? 'rgba(255,255,255,0.7)' : C.accD; ctx.fillText(sub.toUpperCase(), disc + pad * 2.2, ty + 34 * size); }
        ctx.restore(); ctx.letterSpacing = '0px';
      }
      ctx.restore();
    },
  };
}

// ---- tracked callout: pulsing dot on the object, leader line, label pill ------
export function callout({ t0, t1, trk, tdx = 0, tdy = 0, dx = 160, dy = -160, label, icon: ic = null, size = 1, lx = null, ly = null }) {
  const font = f(40 * size, 900), lw = measure(label.toUpperCase(), font, 2);
  const ph = 78 * size, pw = lw + (ic ? ph + 22 : 44) + 18;
  return {
    t0, t1, kind: 'callout',
    draw(ctx, t) {
      if (t < t0 || t > t1) return;
      const p = track(trk, t, tdx, tdy);
      const b = E.inCubic(prog(t, t1 - 0.22, t1));
      const lt = t - t0;
      ctx.save(); ctx.globalAlpha = 1 - b;
      // dot + pulse rings
      const ds = spring(lt, SP.bouncy);
      for (let k = 0; k < 2; k++) {
        const ph2 = ((lt * 1.1 + k * 0.5) % 1);
        ctx.beginPath(); ctx.arc(p.x, p.y, 14 + ph2 * 46, 0, TAU); ctx.strokeStyle = `rgba(255,197,49,${(1 - ph2) * 0.9 * ds})`; ctx.lineWidth = 4; ctx.stroke();
      }
      shadow(ctx, 12, 3, 0.5);
      ctx.beginPath(); ctx.arc(p.x, p.y, 15 * ds, 0, TAU); ctx.fillStyle = C.acc; ctx.fill();
      ctx.beginPath(); ctx.arc(p.x, p.y, 6.5 * ds, 0, TAU); ctx.fillStyle = C.white; ctx.fill();
      // leader: elbow line drawn on
      const ex = lx !== null ? lx * W : p.x + dx, ey = ly !== null ? ly * H : p.y + dy;
      if (lx !== null) dx = ex - p.x;
      const lp = E.outCubic(clamp((lt - 0.08) / 0.35)) * (1 - b);
      const mx = p.x + dx * 0.35, my = ey;
      const seg1 = Math.hypot(mx - p.x, my - p.y), seg2 = Math.abs(ex - mx), L = seg1 + seg2;
      ctx.beginPath(); ctx.moveTo(p.x, p.y);
      const d = lp * L;
      if (d <= seg1) ctx.lineTo(p.x + ((mx - p.x) * d) / seg1, p.y + ((my - p.y) * d) / seg1);
      else { ctx.lineTo(mx, my); ctx.lineTo(mx + Math.sign(ex - mx) * (d - seg1), my); }
      ctx.strokeStyle = C.white; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
      // pill
      const pa = spring(lt - 0.3, SP.bouncy);
      if (pa > 0) {
        const left = lx !== null ? false : dx < 0;
        const px = left ? ex - pw : ex, py = ey - ph / 2;
        ctx.save(); ctx.translate(left ? ex : ex, ey); ctx.scale(pa, pa); ctx.translate(-(left ? ex : ex), -ey);
        shadow(ctx, 30, 10, 0.4); rr(ctx, px, py, pw, ph, ph / 2); ctx.fillStyle = C.white; ctx.fill(); noShadow(ctx);
        if (ic) { ctx.beginPath(); ctx.arc(px + ph / 2, ey, ph / 2 - 8, 0, TAU); ctx.fillStyle = C.acc; ctx.fill(); icon(ctx, ic, px + ph / 2, ey, ph * 0.5, 'ink'); }
        ctx.font = font; ctx.letterSpacing = '2px'; ctx.textAlign = 'left'; ctx.fillStyle = C.ink;
        ctx.fillText(label.toUpperCase(), px + (ic ? ph + 10 : 26), ey + 40 * size * 0.36);
        ctx.letterSpacing = '0px'; ctx.restore();
      }
      ctx.restore();
    },
  };
}

// ---- tracked ring: hand-drawn-feeling circle that draws itself around an object
export function ring({ t0, t1, trk, tdx = 0, tdy = 0, rx = 120, ry = 90, col = C.acc, width = 7 }) {
  return {
    t0, t1, draw(ctx, t) {
      if (t < t0 || t > t1) return;
      const p = track(trk, t, tdx, tdy), lt = t - t0;
      const d = E.outCubic(clamp(lt / 0.55)), b = E.inCubic(prog(t, t1 - 0.25, t1));
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(-0.25); shadow(ctx, 14, 3, 0.4);
      ctx.beginPath(); ctx.ellipse(0, 0, rx * p.s, ry * p.s, 0, -Math.PI / 2 + b * TAU * 1.08, -Math.PI / 2 + d * TAU * 1.08);
      ctx.strokeStyle = col; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
      ctx.restore();
    },
  };
}

// ---- tracked corner brackets (focus frame)
export function brackets({ t0, t1, trk, w = 400, h = 200, tdx = 0, tdy = 0 }) {
  return {
    t0, t1, draw(ctx, t) {
      if (t < t0 || t > t1) return;
      const p = track(trk, t, tdx, tdy), a = spring(t - t0, SP.snappy), b = E.inCubic(prog(t, t1 - 0.2, t1));
      const ww = w * p.s * lerp(1.5, 1, a) * lerp(1, 1.2, b), hh = h * p.s * lerp(1.5, 1, a) * lerp(1, 1.2, b), L = 46;
      ctx.save(); ctx.globalAlpha = clamp(a * 2) * (1 - b); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      shadow(ctx, 10, 2, 0.45); ctx.strokeStyle = C.white; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        ctx.beginPath(); ctx.moveTo(sx * ww / 2, sy * (hh / 2 - L)); ctx.lineTo(sx * ww / 2, sy * hh / 2); ctx.lineTo(sx * (ww / 2 - L), sy * hh / 2); ctx.stroke();
      }
      ctx.restore();
    },
  };
}

// ---- light sweep across a tracked object (glossy pass)
export function sweep({ t0, t1, trk, w = 700, h = 160, tdx = 0, tdy = 0, angle = 0.35, strength = 0.75 }) {
  return {
    t0, t1, draw(ctx, t) {
      if (t < t0 || t > t1) return;
      const p = track(trk, t, tdx, tdy), q = E.inOutCubic(prog(t, t0, t1));
      ctx.save(); ctx.translate(p.x, p.y); ctx.beginPath(); ctx.rect(-w / 2 * p.s, -h / 2 * p.s, w * p.s, h * p.s); ctx.clip();
      ctx.globalCompositeOperation = 'lighter';
      const cx = lerp(-w * 0.8, w * 0.8, q) * p.s;
      const g = ctx.createLinearGradient(cx - 120, 0, cx + 120, 0);
      g.addColorStop(0, 'rgba(255,240,200,0)'); g.addColorStop(0.5, `rgba(255,240,200,${strength})`); g.addColorStop(1, 'rgba(255,240,200,0)');
      ctx.rotate(angle); ctx.fillStyle = g; ctx.fillRect(-w * 1.5, -h * 2, w * 3, h * 4);
      ctx.restore();
    },
  };
}

// ---- sparkles that twinkle around a tracked anchor (seeded, no randomness)
export function sparkles({ t0, t1, trk = null, x = 0.5, y = 0.5, n = 6, spread = 160, size = 26, seed = 1, tdx = 0, tdy = 0, col = '#FFFFFF' }) {
  return {
    t0, t1, draw(ctx, t) {
      if (t < t0 || t > t1) return;
      const p = trk ? track(trk, t, tdx, tdy) : { x: x * W, y: y * H, s: 1 };
      ctx.save(); shadow(ctx, 16, 0, 0.0); ctx.shadowColor = 'rgba(255,220,140,0.9)';
      for (let i = 0; i < n; i++) {
        const ang = hash(i, seed) * TAU, rad = spread * (0.45 + 0.55 * hash(i, seed + 3)) * p.s;
        const st = t0 + hash(i, seed + 7) * Math.max(0.2, (t1 - t0) * 0.6), per = 0.9 + hash(i, seed + 11) * 0.6;
        const lt = t - st; if (lt < 0) continue;
        const k = Math.sin(Math.PI * clamp((lt % per) / per)) * (1 - E.inCubic(prog(t, t1 - 0.3, t1)));
        star(ctx, p.x + Math.cos(ang) * rad, p.y + Math.sin(ang) * rad * 0.8, size * (0.5 + 0.6 * hash(i, seed + 5)) * k, lt * 1.6, i % 3 === 0 ? C.acc : col);
      }
      ctx.restore();
    },
  };
}

// ---- rising heat / steam lines on a tracked anchor
export function heat({ t0, t1, trk, tdx = 0, tdy = 0, n = 3, hgt = 220, gap = 60, col = 'rgba(255,255,255,0.9)' }) {
  return {
    t0, t1, draw(ctx, t) {
      if (t < t0 || t > t1) return;
      const p = track(trk, t, tdx, tdy), a = E.outCubic(prog(t, t0, t0 + 0.4)), b = 1 - E.inCubic(prog(t, t1 - 0.3, t1));
      ctx.save(); ctx.lineCap = 'round'; shadow(ctx, 10, 0, 0.35);
      for (let i = 0; i < n; i++) {
        const x0 = p.x + (i - (n - 1) / 2) * gap * p.s;
        ctx.beginPath();
        for (let s = 0; s <= 1.0001; s += 0.04) {
          const yy = p.y - s * hgt * a * p.s, xx = x0 + Math.sin(s * 7 - t * 7 + i * 1.7) * 16 * p.s;
          s === 0 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy);
        }
        const g = ctx.createLinearGradient(0, p.y, 0, p.y - hgt * p.s); g.addColorStop(0, 'rgba(255,197,49,0)'); g.addColorStop(0.35, i === 1 ? C.acc : col); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = g; ctx.globalAlpha = b; ctx.lineWidth = 9; ctx.stroke();
      }
      ctx.restore();
    },
  };
}

// ---- animated arrow drawn from a point to a tracked target
export function arrow({ t0, t1, from, trk, tdx = 0, tdy = 0, bend = -0.35, col = C.acc }) {
  return {
    t0, t1, draw(ctx, t) {
      if (t < t0 || t > t1) return;
      const e = track(trk, t, tdx, tdy), sx = from[0] * W, sy = from[1] * H;
      const d = E.outCubic(clamp((t - t0) / 0.5)), b = E.inCubic(prog(t, t1 - 0.2, t1));
      const mx = (sx + e.x) / 2 + (e.y - sy) * bend, my = (sy + e.y) / 2 - (e.x - sx) * bend;
      const pt = (u) => [(1 - u) ** 2 * sx + 2 * (1 - u) * u * mx + u * u * e.x, (1 - u) ** 2 * sy + 2 * (1 - u) * u * my + u * u * e.y];
      ctx.save(); ctx.globalAlpha = 1 - b; shadow(ctx, 14, 4, 0.45); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); for (let u = b; u <= d + 1e-4; u += 0.02) { const [x, y] = pt(u); u === b ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.setLineDash([]); ctx.stroke();
      if (d > 0.05) { const [x1, y1] = pt(d), [x0, y0] = pt(Math.max(0, d - 0.04)); const ang = Math.atan2(y1 - y0, x1 - x0), hs = 38 * spring(t - t0 - 0.3, SP.bouncy);
        ctx.beginPath(); ctx.moveTo(x1 + Math.cos(ang) * 8, y1 + Math.sin(ang) * 8); ctx.lineTo(x1 - Math.cos(ang - 0.5) * hs, y1 - Math.sin(ang - 0.5) * hs); ctx.lineTo(x1 - Math.cos(ang + 0.5) * hs, y1 - Math.sin(ang + 0.5) * hs); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
      ctx.restore();
    },
  };
}

// ---- big kinetic word: per-glyph mask rise + tracking settle
export function bigword({ t0, t1, text, x = 0.5, y = 0.3, size = 150, trk = null, tdx = 0, tdy = 0, col = C.white, plateCol = null, style = 'rise', sub = null }) {
  const fam = dispFor(text), font = f(size, 900, fam), glyphs = [...text.toUpperCase()];
  return {
    t0, t1, draw(ctx, t) {
      if (t < t0 || t > t1) return;
      const p = trk ? track(trk, t, tdx, tdy) : { x: x * W, y: y * H, s: 1 };
      const b = E.inCubic(prog(t, t1 - 0.28, t1));
      const tr = style === 'track' ? lerp(60, 4, E.outExpo(clamp((t - t0) / 0.8))) : 4;
      const widths = glyphs.map((g) => measure(g, font)); const total = widths.reduce((a, w) => a + w, 0) + tr * (glyphs.length - 1);
      let gx = p.x - total / 2;
      ctx.save(); ctx.font = font; ctx.textAlign = 'left';
      if (plateCol) { const pa = E.outExpo(clamp((t - t0) / 0.5)); ctx.save(); shadow(ctx, 30, 10, 0.35); ctx.fillStyle = plateCol; rr(ctx, p.x - (total + 70) / 2, p.y - size * 0.95, (total + 70) * pa * (1 - b), size * 1.25, 24); ctx.fill(); ctx.restore(); }
      glyphs.forEach((g, i) => {
        const lt = t - t0 - i * 0.045;
        const q = spring(lt, SP.snappy), out = E.inCubic(clamp((t - (t1 - 0.28) - i * 0.02) / 0.22));
        ctx.save(); ctx.beginPath(); ctx.rect(gx - 20, p.y - size * 1.1, widths[i] + 40, size * 1.32); ctx.clip();
        const dy = style === 'track' ? 0 : size * 1.1 * (1 - q) - size * 1.1 * out;
        ctx.globalAlpha = style === 'track' ? clamp(lt / 0.2) * (1 - out) : 1;
        shadow(ctx, 26, 6, plateCol ? 0 : 0.55); ctx.fillStyle = col; ctx.fillText(g, gx, p.y + dy);
        ctx.restore(); gx += widths[i] + tr;
      });
      if (sub) { const sa = E.outExpo(clamp((t - t0 - 0.3) / 0.5)) * (1 - b); ctx.globalAlpha = sa; ctx.font = f(size * 0.26, 800); ctx.letterSpacing = `${size * 0.06}px`; ctx.textAlign = 'center'; shadow(ctx, 14, 3, 0.6); ctx.fillStyle = C.acc; ctx.fillText(sub.toUpperCase(), p.x, p.y + size * 0.48); ctx.letterSpacing = '0px'; }
      ctx.restore();
    },
  };
}

// ---- checklist plate: rows that spring in one by one (icon + word + check)
export function checklist({ t0, t1, x = 0.07, y = 0.3, rows, size = 1 }) {
  const RH = 104 * size, font = f(42 * size, 900);
  const wMax = Math.max(...rows.map((r) => measure(r.label.toUpperCase(), font, 1))) + RH + 170;
  return {
    t0, t1, draw(ctx, t) {
      if (t < t0 || t > t1) return;
      const b = E.inCubic(prog(t, t1 - 0.25, t1));
      rows.forEach((r, i) => {
        const lt = t - r.t; if (lt < 0) return;
        const a = spring(lt, SP.snappy), bx = x * W - (1 - a) * 260 - b * (wMax + 80), by = y * H + i * (RH + 18);
        ctx.save(); ctx.globalAlpha = clamp(lt / 0.08) * (1 - b);
        shadow(ctx, 30, 10, 0.35); rr(ctx, bx, by, wMax, RH, RH / 2); ctx.fillStyle = C.glass; ctx.fill(); noShadow(ctx);
        const g = ctx.createLinearGradient(0, by, 0, by + RH); g.addColorStop(0, '#FFD86B'); g.addColorStop(1, C.accD);
        ctx.beginPath(); ctx.arc(bx + RH / 2, by + RH / 2, RH / 2 - 10, 0, TAU); ctx.fillStyle = g; ctx.fill();
        const ip = spring(lt - 0.05, SP.wobbly); ctx.save(); ctx.translate(bx + RH / 2, by + RH / 2); ctx.scale(ip, ip); icon(ctx, r.icon, 0, 0, RH * 0.5, 'ink'); ctx.restore();
        ctx.font = font; ctx.letterSpacing = '1px'; ctx.fillStyle = C.white; ctx.textAlign = 'left'; ctx.fillText(r.label.toUpperCase(), bx + RH + 16, by + RH / 2 + 15 * size); ctx.letterSpacing = '0px';
        const cp = spring(lt - 0.25, SP.bouncy); ctx.save(); ctx.translate(bx + wMax - RH / 2 - 4, by + RH / 2); ctx.scale(cp, cp); icon(ctx, 'check', 0, 0, RH * 0.48, 'acc'); ctx.restore();
        ctx.restore();
      });
    },
  };
}

// ---- Wi-Fi signal: arcs light up one by one, label
export function wifi({ t0, t1, x = 0.75, y = 0.3, size = 1, trk = null, tdx = 0, tdy = 0 }) {
  return {
    t0, t1, draw(ctx, t) {
      if (t < t0 || t > t1) return;
      const p = trk ? track(trk, t, tdx, tdy) : { x: x * W, y: y * H, s: 1 };
      const a = spring(t - t0, SP.bouncy), b = E.inCubic(prog(t, t1 - 0.25, t1));
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(a * (1 - b * 0.5) * size, a * (1 - b * 0.5) * size); ctx.globalAlpha = 1 - b;
      shadow(ctx, 40, 14, 0.35); ctx.beginPath(); ctx.arc(0, 0, 170, 0, TAU); ctx.fillStyle = C.white; ctx.fill(); noShadow(ctx);
      ctx.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        const on = spring(t - t0 - 0.15 - k * 0.12, SP.snappy);
        const pulse = 0.65 + 0.35 * Math.max(0, Math.sin((t - t0) * 5 - k * 0.9));
        const r = 38 + k * 36;
        ctx.beginPath(); ctx.arc(0, 52, r, -Math.PI * 0.78, -Math.PI * 0.22); ctx.strokeStyle = k === 2 || on < 1 ? C.acc : C.acc;
        ctx.globalAlpha = (1 - b) * clamp(on) * pulse; ctx.lineWidth = 20; ctx.stroke();
      }
      ctx.globalAlpha = 1 - b; ctx.beginPath(); ctx.arc(0, 52, 13 * spring(t - t0 - 0.1, SP.bouncy), 0, TAU); ctx.fillStyle = C.ink; ctx.fill();
      ctx.font = f(40, 900, FONT.disp); ctx.textAlign = 'center'; ctx.fillStyle = C.ink; ctx.fillText('WI-FI', 0, 122);
      ctx.restore();
    },
  };
}

// ================================================================ 3-D (three.js)
export let R3 = null;
const fontCache = {};
async function loadOT(url) { if (!fontCache[url]) fontCache[url] = opentype.parse(await (await fetch(url)).arrayBuffer()); return fontCache[url]; }
export async function init3D() {
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H, false); renderer.setClearColor(0x000000, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-600, 900, 1400); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffe2a0, 1.4); rim.position.set(900, -300, 600); scene.add(rim);
  const camZ = 2400, fov = (2 * Math.atan(H / 2 / camZ) * 180) / Math.PI;
  const camera = new THREE.PerspectiveCamera(fov, W / H, 10, 8000); camera.position.set(0, 0, camZ);
  R3 = { canvas, renderer, scene, camera, items: [] };
}
// extruded text mesh from a real font outline (opentype -> THREE.Shape)
export async function make3D({ text, fontUrl, size = 300, depth = 70, face = 0xFFC531, side = 0xB8770A, metal = 0.35, rough = 0.28 }) {
  const font = await loadOT(fontUrl);
  const path = font.getPath(text, 0, 0, size);
  const sp = new THREE.ShapePath();
  for (const c of path.commands) {
    if (c.type === 'M') sp.moveTo(c.x, -c.y); else if (c.type === 'L') sp.lineTo(c.x, -c.y);
    else if (c.type === 'Q') sp.quadraticCurveTo(c.x1, -c.y1, c.x, -c.y); else if (c.type === 'C') sp.bezierCurveTo(c.x1, -c.y1, c.x2, -c.y2, c.x, -c.y);
  }
  const shapes = sp.toShapes(true);
  const geo = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: true, bevelThickness: size * 0.03, bevelSize: size * 0.018, bevelSegments: 4, curveSegments: 10 });
  geo.computeBoundingBox(); const bb = geo.boundingBox; geo.translate(-(bb.max.x + bb.min.x) / 2, -(bb.max.y + bb.min.y) / 2, -depth / 2);
  const mFace = new THREE.MeshPhysicalMaterial({ color: face, metalness: metal, roughness: rough, clearcoat: 1, clearcoatRoughness: 0.15 });
  const mSide = new THREE.MeshPhysicalMaterial({ color: side, metalness: metal + 0.1, roughness: rough + 0.1 });
  const mesh = new THREE.Mesh(geo, [mFace, mSide]); mesh.visible = false; R3.scene.add(mesh);
  return mesh;
}
// a 3-D title element: anim(t) returns {x, y (0..1), s, rx, ry, rz, a} or null
export function title3D({ t0, t1, mesh, anim }) {
  const el = { t0, t1, is3D: true, mesh, anim };
  R3.items.push(el); return el;
}
export function render3D(ctx, t) {
  let any = false;
  for (const el of R3.items) {
    const v = t >= el.t0 && t <= el.t1 ? el.anim(t - el.t0, t) : null;
    el.mesh.visible = !!v && v.s > 0.001;
    if (el.mesh.visible) {
      any = true; el.mesh.position.set((v.x - 0.5) * W, (0.5 - v.y) * H, v.z || 0);
      el.mesh.scale.setScalar(v.s); el.mesh.rotation.set(v.rx || 0, v.ry || 0, v.rz || 0);
    }
  }
  if (!any) return;
  R3.renderer.render(R3.scene, R3.camera);
  // soft contact shadow under the 3-D layer
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.drawImage(R3.canvas, 0, 0); ctx.restore();
}

// ================================================================ harness
// video: {dir, fps, frames}, zoom(t) -> {s, x, y} (push-in about a point, 0..1), shake(t) -> px
export async function run({ video, elements, zoom = null, shake = null, samples = 4, shutter = 0.5, fps }) {
  const canvas = document.getElementById('c'); canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const layer = document.createElement('canvas'); layer.width = W; layer.height = H; const lctx = layer.getContext('2d');
  const acc = document.createElement('canvas'); acc.width = W; acc.height = H; const actx = acc.getContext('2d');
  const img = new Image();
  const params = new URLSearchParams(location.search);
  const noVideo = params.get('novideo') === '1';
  const drawLayer = (c, t) => {
    c.clearRect(0, 0, W, H);
    for (const el of elements) if (t >= el.t0 && t <= el.t1) { c.save(); el.draw(c, t); c.restore(); }
    if (R3) render3D(c, t);
  };
  window.seek = async (t) => {
    const fi = Math.min(video.frames - 1, Math.max(0, Math.round(t * video.fps)));
    if (!noVideo) { img.src = `../frames/${video.dir}/${String(fi + 1).padStart(5, '0')}.jpg`; await img.decode(); }
    ctx.save(); ctx.clearRect(0, 0, W, H);
    if (!noVideo) {
      const z = zoom ? zoom(t) : { s: 1, x: 0.5, y: 0.5 }, sh = shake ? shake(t) : 0;
      ctx.translate(z.x * W + sh * noise(t * 40, 3), z.y * H + sh * noise(t * 40, 9)); ctx.scale(z.s, z.s); ctx.translate(-z.x * W, -z.y * H);
      ctx.drawImage(img, 0, 0, W, H);
    }
    ctx.restore();
    // graphics: average sub-frame samples across the shutter (premultiplied 'lighter' sum)
    const active = elements.some((el) => t >= el.t0 - 0.05 && t <= el.t1 + 0.05) || (R3 && R3.items.some((el) => t >= el.t0 && t <= el.t1));
    if (!active) return;
    const n = samples;
    if (n <= 1) { drawLayer(lctx, t); ctx.drawImage(layer, 0, 0); return; }
    actx.clearRect(0, 0, W, H); actx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const ts = t + ((i + 0.5) / n - 0.5) * (shutter / fps);
      drawLayer(lctx, ts); actx.globalAlpha = 1 / n; actx.drawImage(layer, 0, 0);
    }
    actx.globalAlpha = 1; actx.globalCompositeOperation = 'source-over';
    ctx.drawImage(acc, 0, 0);
  };
  window.ready = true;
}
