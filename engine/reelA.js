// Reel A: MOOD dacha, presenter (Tajik speech). Times in seconds of the ORIGINAL edit (untouched).
import * as K from './core.js';
const { caption, sticker, callout, ring, brackets, sweep, sparkles, heat, arrow, bigword, checklist, wifi, spring, SP, E, clamp, prog, lerp, track } = K;

await K.loadTracks(['dish', 'mand', 'tea', 'door', 'sign1', 'stones', 'plaque', 'table', 'pool', 'sign2', 'river'], 'A');
await K.loadIcons(['citrus', 'coffee', 'flame', 'armchair', 'tv', 'heater', 'waves', 'check', 'wifi', 'sparkles']);
await K.init3D();
const UNB = 'node_modules/@fontsource/unbounded/files/unbounded-cyrillic-900-normal.woff';
const UNBL = 'node_modules/@fontsource/unbounded/files/unbounded-latin-900-normal.woff';

// ---------------------------------------------------------------- subtitles (exact spoken words, word timings from ASR)
const caps = [
  caption({ t0: 0.0, t1: 1.95, y: 0.24, style: 'word', emph: [0], words: [['Қурутоба', 0.02, 0.78], ['маззагиша', 0.78, 1.52], ['бинен', 1.52, 1.86]] }),
  caption({ t0: 1.94, t1: 3.38, y: 0.47, style: 'pop', words: [['Мандарин,', 1.94, 2.96], ['чой', 2.98, 3.32]] }),
  caption({ t0: 3.40, t1: 5.2, y: 0.47, style: 'mask', emph: [5], words: [['Дар', 3.44, 3.6], ['иҷо', 3.6, 3.88], ['як', 3.88, 3.98], ['чиз', 3.98, 4.2], ['дига', 4.2, 4.38], ['намераса', 4.38, 4.94]] }),
  caption({ t0: 5.36, t1: 7.05, y: 0.47, style: 'slide', emph: [2], words: [['Дар', 5.41, 5.6], ['иҷо', 5.6, 6.0], ['сауна', 6.0, 6.4], ['намераса', 6.4, 7.0]] }),
  caption({ t0: 9.18, t1: 10.48, y: 0.43, style: 'scale', plate: true, emph: [2], words: [['Дар', 9.23, 9.5], ['дачаи', 9.5, 9.75], ['MOOD', 9.75, 10.04]] }),
  caption({ t0: 10.5, t1: 12.45, y: 0.43, style: 'word', plate: true, emph: [3], words: [['дар', 10.56, 11.12], ['дохилаш', 11.12, 11.56], ['дора', 11.56, 11.8], ['сауна', 11.8, 12.32]] }),
  caption({ t0: 17.2, t1: 18.75, y: 0.6, style: 'track', plate: true, emph: [], words: [['Ҷои', 17.26, 18.04], ['нишаст', 18.04, 18.6]] }),
  caption({ t0: 27.84, t1: 30.32, y: 0.43, style: 'bounce', plate: true, emph: [3, 4], words: [['Иҷо', 27.88, 28.68], ['меӣ,', 28.7, 28.9], ['фақат', 28.9, 29.32], ['дам', 29.32, 29.7], ['мегирӣ', 29.7, 30.08]] }),
  caption({ t0: 30.34, t1: 32.4, y: 0.70, style: 'wipe', emph: [2], words: [['Дачаи', 30.36, 30.75], ['MOOD', 30.75, 31.08], ['чор-та', 31.08, 31.62], ['комната', 31.62, 32.08], ['дора', 32.08, 32.3]] }),
  caption({ t0: 32.42, t1: 33.94, y: 0.70, style: 'pop', emph: [0], words: [['Як-та', 32.44, 33.0], ['банкетный', 33.0, 33.46], ['зал,', 33.46, 33.92]] }),
  caption({ t0: 33.94, t1: 35.44, y: 0.70, style: 'word', emph: [0], words: [['се-та', 33.94, 34.6], ['спальня', 34.6, 35.14], ['дора', 35.14, 35.36]] }),
  caption({ t0: 35.46, t1: 37.25, y: 0.70, style: 'scale', emph: [1], words: [['Главное', 35.48, 36.18], ['вай-фай', 36.18, 36.8], ['дора', 36.8, 37.04]] }),
];

// ---------------------------------------------------------------- graphics
const gfx = [
  // qurutob close-up: tracked ring + glints
  ring({ t0: 0.2, t1: 1.95, trk: 'dish', rx: 300, ry: 190, tdy: 20 }),
  sparkles({ t0: 0.25, t1: 1.95, trk: 'dish', n: 7, spread: 300, seed: 4 }),
  // table: tracked callouts on what he names
  callout({ t0: 2.42, t1: 4.4, trk: 'mand', dx: 90, dy: -140, label: 'мандарин', icon: 'citrus', size: 1.25 }),
  callout({ t0: 2.98, t1: 4.45, trk: 'tea', tdy: -30, dx: 70, dy: -250, label: 'чой', icon: 'coffee', size: 1.25 }),
  // sauna door: arrow lands in the doorway
  arrow({ t0: 5.62, t1: 7.02, from: [0.5, 0.64], trk: 'door', tdx: 30, tdy: -40, bend: 0.35 }),
  sparkles({ t0: 6.0, t1: 7.02, trk: 'door', tdx: 30, tdy: -60, n: 5, spread: 120, seed: 8 }),
  // sauna interior (no speech): kinetic label + heat
  sticker({ t0: 7.32, t1: 9.15, x: 0.5, y: 0.2, icon: 'flame', label: 'Сауна', from: 'left', rot: -3, size: 1.35 }),
  // MOOD sign: tracked light pass + glints
  sweep({ t0: 9.45, t1: 10.7, trk: 'sign1', w: 1000, h: 240, strength: 0.8 }),
  sparkles({ t0: 9.5, t1: 11.7, trk: 'sign1', n: 6, spread: 420, seed: 12, size: 30 }),
  // stones: rising heat on the heater, tracked
  heat({ t0: 13.95, t1: 15.33, trk: 'stones', tdy: -120, hgt: 300, gap: 70 }),
  sparkles({ t0: 14.0, t1: 15.3, trk: 'stones', n: 5, spread: 200, seed: 21, col: '#FFC531' }),
  // the carved plaque: tracked focus frame
  brackets({ t0: 15.45, t1: 17.88, trk: 'plaque', w: 940, h: 330 }),
  sparkles({ t0: 15.6, t1: 17.85, trk: 'plaque', n: 4, spread: 500, seed: 33, size: 22 }),
  // dining hall
  sticker({ t0: 18.0, t1: 21.4, x: 0.76, y: 0.2, icon: 'armchair', label: null, from: 'right', rot: 6, size: 1.5 }),
  sticker({ t0: 21.5, t1: 24.2, x: 0.5, y: 0.22, icon: 'armchair', label: 'Ҷои нишаст', from: 'scale', rot: -3, size: 1.4 }),
  // spoken list -> checklist plate (these rows ARE the subtitles for 24.5-27.1)
  checklist({ t0: 24.5, t1: 27.92, x: 0.07, y: 0.25, size: 1.3, rows: [{ t: 24.56, label: 'Телевизор', icon: 'tv' }, { t: 25.34, label: 'Отопление', icon: 'heater' }, { t: 26.3, label: 'Бассейн', icon: 'waves' }] }),
  ring({ t0: 26.4, t1: 27.92, trk: 'pool', rx: 380, ry: 150, width: 8 }),
  sparkles({ t0: 26.4, t1: 27.92, trk: 'pool', n: 6, spread: 340, seed: 41 }),
  // MOOD sign again
  sweep({ t0: 28.15, t1: 29.3, trk: 'sign2', w: 1100, h: 260, strength: 0.8 }),
  sparkles({ t0: 28.2, t1: 30.5, trk: 'sign2', n: 6, spread: 460, seed: 52, size: 30 }),
  // wi-fi, planted on the river background (tracked)
  wifi({ t0: 35.5, t1: 37.3, trk: 'river', tdx: 0, tdy: -60, size: 1.0 }),
];

// ---------------------------------------------------------------- 3-D titles (extruded real font outlines, lit)
const m4 = await K.make3D({ text: '4', fontUrl: UNBL, size: 340, depth: 100 });
const m1 = await K.make3D({ text: '1', fontUrl: UNBL, size: 340, depth: 100 });
const m3 = await K.make3D({ text: '3', fontUrl: UNBL, size: 340, depth: 100 });
const mSauna = await K.make3D({ text: 'САУНА', fontUrl: UNB, size: 190, depth: 60 });
const mMood = await K.make3D({ text: 'MOOD', fontUrl: UNBL, size: 210, depth: 70, face: 0xFFFFFF, side: 0x1A1C20, metal: 0.15, rough: 0.3 });

// flip-in / idle float / fly-out, anchored to a tracked background point
const flip = (dur, base) => (lt, t) => {
  const p = base(t), a = spring(lt, SP.wobbly), b = E.inCubic(clamp((lt - (dur - 0.22)) / 0.22));
  return { x: p.x / K.W, y: p.y / K.H, s: a * (1 - b), ry: (1 - spring(lt, SP.bouncy)) * -2.6 + Math.sin(lt * 2.4) * 0.18 + b * 1.4, rx: Math.sin(lt * 1.7) * 0.1 - 0.08, rz: -0.06 };
};
const riverAnchor = (dx, dy) => (t) => track('river', t, dx, dy);
K.title3D({ t0: 31.08, t1: 32.42, mesh: m4, anim: flip(1.34, riverAnchor(-90, -150)) });
K.title3D({ t0: 32.44, t1: 33.93, mesh: m1, anim: flip(1.49, riverAnchor(-90, -150)) });
K.title3D({ t0: 33.94, t1: 35.44, mesh: m3, anim: flip(1.5, riverAnchor(-90, -150)) });
K.title3D({ t0: 12.38, t1: 13.88, mesh: mSauna, anim: (lt) => { const a = spring(lt, SP.wobbly), b = E.inCubic(clamp((lt - 1.27) / 0.23)); return { x: 0.5, y: 0.31 - 0.02 * Math.sin(lt * 2), s: 0.7 * a * (1 - b), rx: (1 - spring(lt, SP.bouncy)) * 1.3 - 0.15, ry: Math.sin(lt * 1.6) * 0.22 + b * -1.2, rz: 0.04 }; } });
K.title3D({ t0: 37.3, t1: 40.0, mesh: mMood, anim: (lt, t) => { const p = track('river', Math.min(t, 39.04), 0, -500); const a = spring(lt, SP.gentle), b = E.inCubic(clamp((lt - 2.5) / 0.2)); return { x: p.x / K.W - 0.08, y: p.y / K.H, s: lerp(0.3, 0.62, a) * (a > 0.01 ? 1 : 0) * (1 - b), ry: (1 - a) * -1.6 + Math.sin(lt * 1.8) * 0.2, rx: -0.12, rz: -0.05 }; } });
// small labels under the 3-D numbers (same spoken words, smaller tier)
const sub = (t0, t1, text) => bigword({ t0, t1, text, trk: 'river', tdx: -120, tdy: 90, size: 58, col: '#FFFFFF', plateCol: 'rgba(17,19,23,0.82)', style: 'rise' });
gfx.push(sub(31.2, 32.42, 'комната'), sub(32.56, 33.93, 'банкетный зал'), sub(34.06, 35.44, 'спальня'));

// ---------------------------------------------------------------- camera: push-ins on the long talking shot + hits
const hits3D = [31.08, 32.44, 33.94];
const zoom = (t) => {
  let s = 1, x = 0.5, y = 0.5;
  if (t >= 30.57 && t < 39.07) { s = 1 + 0.07 * E.inOutSine(prog(t, 30.57, 39.07)); x = 0.38; y = 0.32; }
  for (const h of hits3D) if (t >= h) s *= 1 + 0.018 * Math.exp(-(t - h) * 5) * Math.cos((t - h) * 20);
  if (t >= 3.4 && t < 5.5) { s = 1 + 0.04 * E.outCubic(prog(t, 3.4, 5.2)); x = 0.4; y = 0.25; }
  return { s, x, y };
};
const shake = (t) => { let a = 0; for (const h of hits3D) if (t >= h) a += 6 * Math.exp(-(t - h) * 9); return a; };

// ---------------------------------------------------------------- sound cues (synthesized SFX, mixed under the voice)
const { cue } = K;
for (const c of [[0, 1.94, 3.4, 5.36, 9.18, 10.5, 17.2, 27.84, 30.34, 32.42, 33.94, 35.46]]) c.forEach((t) => cue(t, 'whoosh_s', -22));
[[0.02], [4.33], [5.95], [9.7], [11.75], [29.27], [31.03], [32.39], [33.89], [36.13]].forEach(([t]) => cue(t, 'pop', -18));
cue(0.2, 'click', -17); cue(0.3, 'shimmer', -21);
[2.42, 2.98].forEach((t) => { cue(t, 'click', -15); cue(t + 0.32, 'pop_hi', -16); });
cue(5.62, 'whoosh', -15); cue(7.32, 'whoosh', -13); cue(7.42, 'pop', -16);
cue(9.45, 'shimmer', -15); cue(12.38, 'impact', -10); cue(12.38, 'whoosh', -15);
cue(13.95, 'whoosh_l', -18); cue(15.45, 'click', -15); cue(15.6, 'shimmer', -20);
cue(21.5, 'pop', -14); cue(18.0, 'whoosh', -14); cue(18.1, 'pop', -16);
[24.56, 25.34, 26.3].forEach((t) => { cue(t, 'pop', -14); cue(t + 0.25, 'blip', -19); });
cue(26.4, 'water', -14); cue(28.15, 'shimmer', -15);
[31.08, 32.44, 33.94].forEach((t) => { cue(t, 'impact', -11); cue(t + 0.12, 'ticks', -22); });
cue(35.5, 'pop', -12); [35.65, 35.77, 35.89].forEach((t) => cue(t, 'blip', -19));
cue(37.35, 'riser', -16); cue(37.35, 'impact', -12); cue(39.75, 'whoosh_s', -18);

const samples = Number(new URLSearchParams(location.search).get('samples') || 3);
await K.run({ video: { dir: 'A', fps: 60, frames: 2402 }, fps: 60, elements: [...gfx, ...caps], zoom, shake, samples });
