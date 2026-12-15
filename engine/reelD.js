// Reel D: the call-to-action tail appended to reel B (same style: stickers, word captions, gold 3-D MOOD).
// Source: src4/cta.mp4 -> frames/D (30 fps). Source picture goes black at 7.59 s: from there the last
// real frame is held, blurred and darkened under the end card, so the tail never shows black.
import * as K from './core.js';
const { caption, sticker, sparkles, spring, SP, E, clamp, prog, lerp, cue, W, H, f, rr, shadow, noShadow, icon, measure, C } = K;

const FPS = 30, DUR = 11.0, LAST = 227; // 0-based index of the last non-black frame
await K.loadIcons(['phone', 'arrow-down', 'sparkles']);
await K.init3D();
const UNBL = 'node_modules/@fontsource/unbounded/files/unbounded-latin-900-normal.woff';

const g = [];
// entrance from reel B's last shot: quick settle + whoosh
cue(0.0, 'whoosh', -12);
g.push(sticker({ t0: 0.35, t1: 2.25, x: 0.5, y: 0.25, icon: 'phone', label: 'Бронь', from: 'left', rot: -3, size: 1.6 }));
cue(0.35, 'whoosh', -13); cue(2.13, 'whoosh_s', -20);
// curtain reveal
cue(1.55, 'whoosh_l', -17);
// his words, word-timed (whisper large-v3, tg): "Барои брон кардан ба рақамҳои зери навор занг занен, мо шуморо интизорем."
g.push(caption({ t0: 2.5, t1: 6.1, y: 0.66, style: 'word', emph: [1, 4], words: [['Барои', 2.56, 3.26], ['брон', 3.26, 3.6], ['кардан', 3.6, 4.02], ['ба', 4.08, 4.3], ['рақамҳои', 4.3, 4.84], ['зери', 4.84, 5.12], ['навор', 5.12, 5.48], ['занг', 5.48, 5.75], ['занен', 5.75, 6.06]] }));
cue(3.26, 'pop', -15); cue(4.3, 'pop', -15);
g.push(caption({ t0: 6.08, t1: 7.6, y: 0.66, style: 'pop', plate: true, emph: [2], words: [['Мо', 6.12, 6.3], ['шуморо', 6.3, 6.6], ['интизорем', 6.6, 7.28]] }));
cue(6.6, 'pop_hi', -14);
// end card
const mood = await K.make3D({ text: 'MOOD', fontUrl: UNBL, size: 210, depth: 70, face: 0xFFC531, side: 0xB8770A });
K.title3D({ t0: 7.65, t1: 11.0, mesh: mood, anim: (lt) => { const a = spring(lt, SP.wobbly); return { x: 0.5, y: 0.47, s: 0.85 * a, rx: (1 - spring(lt, SP.bouncy)) * 1.2 - 0.1, ry: Math.sin(lt * 1.5) * 0.25, rz: 0 }; } });
cue(7.65, 'impact', -9); cue(7.65, 'riser', -18);
g.push(sparkles({ t0: 7.9, t1: 11.0, x: 0.5, y: 0.46, n: 9, spread: 360, seed: 31, size: 40 })); cue(7.9, 'shimmer', -15);
g.push({ t0: 8.4, t1: 11.0, draw(ctx, t) { // his own instruction, pointing down at the post text
  const a = spring(t - 8.4, SP.bouncy); if (a <= 0) return;
  const txt = 'Рақамҳо — зери навор', font = f(50, 900), w = measure(txt.toUpperCase(), font, 1) + 160, h = 112, y = 0.62 * H;
  ctx.save(); ctx.translate(W / 2, y); ctx.scale(a, a); shadow(ctx, 36, 12, 0.4); rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = C.acc; ctx.fill(); noShadow(ctx);
  ctx.font = font; ctx.letterSpacing = '1px'; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.fillText(txt.toUpperCase(), -w / 2 + 116, 17); ctx.letterSpacing = '0px';
  icon(ctx, 'arrow-down', -w / 2 + 62, Math.sin((t - 8.4) * 6) * 7, 60, 'ink'); ctx.restore();
  // bouncing arrows under the pill
  for (let i = 0; i < 3; i++) { const p = (t * 1.6 + i / 3) % 1; ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * p) * clamp((t - 8.7) / 0.3); icon(ctx, 'arrow-down', W / 2, y + 120 + p * 120, 64, 'white'); ctx.restore(); }
} });
cue(8.4, 'pop', -12); cue(8.75, 'blip', -20);
g.push({ t0: 9.0, t1: 11.0, draw(ctx, t) { // small line under the title
  const a = E.outExpo(clamp((t - 9.0) / 0.6)); ctx.save(); ctx.globalAlpha = a; ctx.font = f(40, 800); ctx.letterSpacing = '8px'; ctx.textAlign = 'center';
  shadow(ctx, 14, 3, 0.6); ctx.fillStyle = C.white; ctx.fillText('МО ШУМОРО ИНТИЗОРЕМ', W / 2, 0.535 * H + (1 - a) * 30); ctx.restore();
} });
cue(9.0, 'ticks', -20);

// ---------------------------------------------------------------- picture
const cache = new Map();
function img(i) {
  const url = `../frames/D/${String(i + 1).padStart(5, '0')}.jpg`;
  if (!cache.has(url)) { const im = new Image(); im.src = url; cache.set(url, im.decode().then(() => im)); if (cache.size > 40) cache.delete(cache.keys().next().value); }
  return cache.get(url);
}
async function paint(c, T) {
  const fi = Math.min(LAST, Math.max(0, Math.round(T * FPS)));
  const im = await img(fi);
  const s0 = 1 + 0.14 * (1 - E.outCubic(clamp(T / 0.45)));            // entrance settle
  const sEnd = 1 + 0.06 * E.inOutSine(prog(T, 7.5, 11.0));            // slow push on the held frame
  const endP = E.inOutCubic(prog(T, 7.45, 8.1));
  c.save(); c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  c.translate(W / 2, H * 0.45); c.scale(s0 * sEnd, s0 * sEnd); c.translate(-W / 2, -H * 0.45);
  if (endP > 0) c.filter = `blur(${(18 * endP).toFixed(1)}px) brightness(${(1 - 0.42 * endP).toFixed(3)})`;
  c.drawImage(im, -20, -20, W + 40, H + 40); // tiny bleed so blur edges stay filled
  c.restore();
  for (const el of g) if (T >= el.t0 && T <= el.t1) { c.save(); el.draw(c, T); c.restore(); }
  K.render3D(c, T);
}
const canvas = document.getElementById('c'); canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
const layer = document.createElement('canvas'); layer.width = W; layer.height = H; const lctx = layer.getContext('2d');
const acc = document.createElement('canvas'); acc.width = W; acc.height = H; const actx = acc.getContext('2d');
window.seek = async (T) => {
  const n = T < 0.5 ? 6 : 4, shutter = 0.5;
  actx.globalCompositeOperation = 'source-over'; actx.globalAlpha = 1; actx.clearRect(0, 0, W, H); actx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const ts = Math.min(DUR - 1e-4, Math.max(0, T + ((i + 0.5) / n - 0.5) * (shutter / FPS))); await paint(lctx, ts); actx.globalAlpha = 1 / n; actx.drawImage(layer, 0, 0); }
  actx.globalAlpha = 1; actx.globalCompositeOperation = 'source-over';
  ctx.globalCompositeOperation = 'copy'; ctx.drawImage(acc, 0, 0); ctx.globalCompositeOperation = 'source-over';
};
window.ready = true;
