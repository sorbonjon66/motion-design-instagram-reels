// Reel H: family dacha with sauna + pool — maximal motion design pass.
// Layers per frame: graded footage → "behind" graphics → subject/foreground matte (text behind the host / behind the building)
// → finish (vignette, grain) → "front" graphics → 3-D (three.js). Every scene change uses a different designed transition.
import * as K from './core.js';
import { F, P, font, loadEmoji, word, line, sub, words, emoji, pill, index, wave, card, glint, bubbles, glass } from './fxH.js';
const { spring, SP, E, clamp, prog, lerp, cue, W, H, TAU, hash, sparkles, sweep, brackets, heat } = K;

const FPS = 60;
const CLIPFPS = { '9368': 30 };
const NFR = { '9368': 154, '9369': 299, '9370': 154, '9373': 387, '9375': 208, '9378': 325, '9381': 162, '9382': 166, '9383': 224, '9384': 359, '9385': 299, '9388': 316, '9389': 246, '9392': 263, '9394': 493, '9399': 265, '9400': 185, '9402': 318, '9403': 165, '9406': 138, '9410': 400, '9411': 426, '9414': 322 };
const MATTE = { '9368': [1, 104], '9394': [1, 240], '9399': [45, 255], '9414': [1, 322] };
// [id, clip, src0, src1, transition-out, duration, camera zoom [from, to]]
const LIST = [
  ['hook', '9368', 0.15, 3.55, 'textmask', 1.0, [1.0, 1.05]],
  ['pool', '9394', 0.3, 3.7, 'whipL', 0.5, [1.08, 1.0]],
  ['yard', '9383', 1.3, 3.4, 'slices', 0.7],
  ['terr', '9384', 0.0, 3.0, 'sheet', 0.7],
  ['view', '9385', 0.0, 2.6, 'flip', 0.8],
  ['grill', '9382', 0.0, 2.5, 'whipU', 0.5],
  ['door', '9381', 0.0, 2.3, 'zoom', 0.7],
  ['sauna', '9369', 0.2, 3.6, 'light', 0.8],
  ['sign', '9370', 0.2, 2.0, 'iris', 0.7],
  ['shower', '9373', 0.0, 2.4, 'slices', 0.7],
  ['rest', '9375', 0.0, 3.0, 'flip', 0.8],
  ['hats', '9378', 0.2, 2.2, 'whipL', 0.5],
  ['host', '9399', 0.8, 4.1, 'zoom', 0.6, [1.0, 1.04]],
  ['dining', '9388', 0.5, 3.9, 'sheet', 0.7],
  ['living', '9389', 0.0, 2.8, 'whipL', 0.5],
  ['hall', '9400', 0.0, 3.0, 'diag', 0.7],
  ['slip', '9392', 0.6, 2.8, 'iris', 0.7],
  ['bed1', '9403', 0.0, 2.5, 'whipL', 0.5],
  ['bed2', '9402', 0.2, 2.8, 'light', 0.6],
  ['bed3', '9406', 0.0, 1.8, 'slices', 0.7],
  ['bath', '9410', 0.0, 2.8, 'whipU', 0.5],
  ['wc', '9411', 3.0, 5.4, 'flip', 0.8],
  ['outro', '9414', 0.0, 5.3, 'blur', 1.0, [1.0, 1.04]],
  ['end', '9394', 3.9, 8.2, null, 0, [1.12, 1.18]],
];
let acc0 = 0;
const SH = LIST.map(([id, clip, a, b, tr, d, zoom]) => { const s = { id, clip, a, b, tr, d, zoom: zoom || [1.0, 1.045], t0: acc0, t1: acc0 + (b - a) }; acc0 += b - a; return s; });
const DUR = acc0; window.DUR = DUR; window.FPS = FPS;
const SHO = Object.fromEntries(SH.map((s) => [s.id, s]));
for (const s of SH) { s.fps = CLIPFPS[s.clip] || 60; s.src = (T) => s.a + (T - s.t0); s.frame = (T) => clamp(Math.round(s.src(T) * s.fps), 0, NFR[s.clip] - 1); }
const T0 = (id) => SHO[id].t0, T1 = (id) => SHO[id].t1, at = (id, src) => SHO[id].t0 + (src - SHO[id].a);
const TRX = SH.filter((s) => s.tr).map((s) => ({ c: s.t1, type: s.tr, d: s.d, A: s, B: SH[SH.indexOf(s) + 1] }));
window.SHOTS = SH.map((s) => [s.id, s.clip, +s.t0.toFixed(3), +s.t1.toFixed(3), s.a]);
// tracks are stored in clip-source time; map reel time → source time per track
const TRK = { bld: 'pool', swing: 'yard', grill: 'grill', stove: 'sauna', sign: 'sign', wall: 'hall', tv: 'hall', head: 'bed2', bed: 'bed1', lake: 'view', lamp: 'dining', shower: 'shower', shower2: 'bath', hat: 'hats', view: 'terr', sofa: 'rest' };
await Promise.all(Object.entries(TRK).map(async ([name, id]) => {
  await K.loadTracks([name], `IMG_${SHO[id].clip}`);
  K.TMAP[name] = (t) => SHO[id].src(t);
}));

await loadEmoji(['house_with_garden', 'water_wave', 'person_in_steamy_room', 'fire', 'bed', 'shower', 'couch_and_lamp', 'sparkles', 'telephone_receiver', 'sun', 'fork_and_knife_with_plate', 'droplet', 'hot_springs', 'television', 'crescent_moon', 'check_mark_button', 'snow-capped_mountain', 'round_pushpin', 'flat_shoe', 'glowing_star', 'zzz', 'meat_on_bone', 'soap', 'mobile_phone', 'star']);
await K.init3D();
const UNB = 'node_modules/@fontsource/unbounded/files/unbounded-cyrillic-900-normal.woff';

// ================================================================ GRAPHICS
const g = [];
const add = (...els) => g.push(...els);
const S = (id, dt) => T0(id) + dt;
// subtitle from [word, srcStart, srcEnd] in a clip's own time
const subAt = (id, ws, y) => sub({ t0: at(id, ws[0][1]) - 0.15, t1: at(id, ws.at(-1)[2]) + 0.55, y, words: ws.map(([w, a, b]) => [w, at(id, a), at(id, b)]) });

// ---- 1 HOOK: giant ДАЧА behind the host (person matte), serif "оилавӣ", 3-D house sticker, subtitles
add(word({ t0: S('hook', 0.1), t1: T1('hook') - 0.5, text: 'ДАЧА', y: 0.36, size: 330, grad: ['#FFFFFF', '#F3E2C2'], style: 'rise', stagger: 0.08, out: 'up', layer: 'behind', sh: 0.25, track: 6 }));
add(line({ t0: S('hook', 0.55), t1: T1('hook') - 0.45, text: 'оилавӣ', y: 0.235, size: 112, fam: F.serif, wt: 500, it: true, col: P.gold2, layer: 'behind' }));
add(line({ t0: S('hook', 0.9), t1: T1('hook') - 0.45, text: 'БО САУНА  ·  БО БАССЕЙН', y: 0.462, size: 34, wt: 700, track: 9, layer: 'behind', sh: 0.6 }));
add(emoji({ t0: S('hook', 1.2), t1: T1('hook') - 0.3, name: 'house_with_garden', x: 0.8, y: 0.135, size: 150, disc: true, rot: 8 }));
add(subAt('hook', [['Боз', 0.72, 0.95], ['як', 0.95, 1.18], ['дачаи', 1.18, 1.58], ['саунадори', 1.58, 2.26], ['оилавӣ', 2.26, 2.72], ['барои', 2.72, 3.02], ['шумо', 3.02, 3.42]]));
cue(S('hook', 0.12), 'impact', -16); cue(S('hook', 0.55), 'whoosh_s', -24); cue(S('hook', 1.2), 'pop', -18);

// ---- 2 POOL: БАССЕЙН sits in the sky BEHIND the building (sky key), tracked to the camera; wave strokes over the water
add(index({ t0: S('pool', 0.35), t1: T1('grill') - 0.3, n: 1, label: 'ҳавлӣ' }));
add(word({ t0: S('pool', 0.05), t1: T1('pool') - 0.3, text: 'БАССЕЙН', x: 0.5, y: 0.25, size: 150, grad: ['#FFFFFF', '#CDEFF5'], style: 'track', track: 4, out: 'scatter', layer: 'behind', sh: 0.15, seed: 4 }));
add(line({ t0: S('pool', 0.6), t1: T1('pool') - 0.35, text: 'ДАР ҲАВОИ КУШОД', x: 0.5, y: 0.305, size: 30, wt: 700, track: 12, layer: 'behind', sh: 0.5 }));
add(wave({ t0: S('pool', 0.7), t1: T1('pool') - 0.1, y: 0.68, x0: 0.06, len: 0.6, amp: 14 }));
add(emoji({ t0: S('pool', 1.1), t1: T1('pool') - 0.2, name: 'water_wave', x: 0.79, y: 0.7, size: 170, rot: -10 }));
add(sparkles({ t0: S('pool', 1.0), t1: T1('pool'), x: 0.5, y: 0.75, n: 7, spread: 240, seed: 21, size: 22 }));
cue(S('pool', 0.05), 'whoosh_l', -20); cue(S('pool', 0.35), 'click', -22); cue(S('pool', 1.1), 'pop', -18); cue(S('pool', 1.0), 'water', -24);

// ---- 3 YARD: outline/filled echo of ҲАВЛӢ, tracked pill on the swing chair
for (let k = 3; k >= 1; k--) add(word({ t0: S('yard', 0.05 + k * 0.06), t1: T1('yard') - 0.25, text: 'ҲАВЛӢ', y: 0.2 - k * 0.032, size: 250, fam: F.cond, wt: 700, fill: false, stroke: `rgba(255,255,255,${0.75 - k * 0.18})`, strokeW: 3, style: 'rise', stagger: 0.04, sh: 0, out: 'fade' }));
add(word({ t0: S('yard', 0.0), t1: T1('yard') - 0.25, text: 'ҲАВЛӢ', y: 0.2, size: 250, fam: F.cond, wt: 700, col: '#fff', stroke: '#fff', strokeW: 3, fillWipe: [S('yard', 0.35), 0.6], style: 'rise', stagger: 0.04, out: 'fade' }));
add(pill({ t0: S('yard', 0.6), t1: T1('yard') - 0.15, text: 'арғунчак', x: 0.62, y: 0.56, lead: [-330, -250], size: 40, emo: 'sparkles' }));
cue(S('yard', 0.0), 'impact', -22); cue(S('yard', 0.95), 'pop_hi', -20);

// ---- 4 TERRACE: vertical giant ТЕРРАСА up the left edge, view pill tracked to the water
add(word({ t0: S('terr', 0.0), t1: T1('terr') - 0.3, text: 'ТЕРРАСА', x: 0.115, y: 0.47, rot: -Math.PI / 2, size: 150, grad: ['#FFFFFF', '#F6E3BF'], style: 'rise', stagger: 0.05, out: 'sink', sh: 0.35 }));
add(pill({ t0: S('terr', 0.7), t1: T1('terr') - 0.2, text: 'манзара ба об', x: 0.86, y: 0.45, lead: [-620, -240], size: 40, emo: 'snow-capped_mountain' }));
cue(S('terr', 0.0), 'whoosh', -22); cue(S('terr', 1.05), 'pop', -20);

// ---- 5 VIEW: editorial serif + hairline caps, sun sticker, glitter on the water (tracked)
add(line({ t0: S('view', 0.1), t1: T1('view') - 0.3, text: 'манзара', y: 0.2, size: 170, fam: F.serif, wt: 500, it: true, col: '#fff', from: 'up' }));
add(line({ t0: S('view', 0.45), t1: T1('view') - 0.3, text: 'БА ОБ ВА КӮҲҲО', y: 0.255, size: 40, wt: 300, track: 18, from: 'left' }));
add(emoji({ t0: S('view', 0.6), t1: T1('view') - 0.2, name: 'sun', x: 0.83, y: 0.33, size: 150, rot: 0, spin: 3 }));
add(sparkles({ t0: S('view', 0.3), t1: T1('view'), trk: 'lake', tdy: 30, n: 8, spread: 300, seed: 9, size: 24 }));
cue(S('view', 0.1), 'shimmer', -22); cue(S('view', 0.6), 'pop', -20);

// ---- 6 GRILL: stacked outline echo МАНҚАЛ, fire sticker + heat lines tracked on the grill
for (let k = 3; k >= 1; k--) add(word({ t0: S('grill', 0.12 * k), t1: T1('grill') - 0.2, text: 'МАНҚАЛ', y: 0.165 + k * 0.045, size: 210, fam: F.cond, wt: 700, fill: false, stroke: `rgba(255,226,163,${0.85 - k * 0.2})`, strokeW: 2.5, style: 'flip', stagger: 0.03, sh: 0 }));
add(word({ t0: S('grill', 0.0), t1: T1('grill') - 0.2, text: 'МАНҚАЛ', y: 0.165, size: 210, fam: F.cond, wt: 700, grad: [P.gold2, P.gold], style: 'flip', stagger: 0.03, sh: 0.35 }));
add(heat({ t0: S('grill', 0.5), t1: T1('grill'), trk: 'grill', tdy: -40, n: 3, hgt: 200 }));
add(emoji({ t0: S('grill', 0.7), t1: T1('grill') - 0.1, name: 'fire', trk: 'grill', tdx: 150, tdy: -170, size: 150, rot: 6 }));
add(emoji({ t0: S('grill', 1.0), t1: T1('grill') - 0.1, name: 'meat_on_bone', x: 0.83, y: 0.58, size: 120, rot: -14 }));
cue(S('grill', 0.0), 'impact', -22); cue(S('grill', 0.7), 'pop', -18); cue(S('grill', 1.0), 'pop_hi', -22);

// ---- 7 DOOR: chapter 02, subtitles, hot-springs sticker
add(index({ t0: S('door', 0.2), t1: T1('hats') - 0.3, n: 2, label: 'сауна' }));
add(subAt('door', [['Тозагии', 0.02, 0.38], ['саунаро', 0.38, 0.78], ['тамошо', 0.78, 1.08], ['кунед', 1.08, 1.36]]));
add(emoji({ t0: S('door', 0.5), t1: T1('door') - 0.1, name: 'hot_springs', x: 0.8, y: 0.3, size: 160, disc: true }));
cue(S('door', 0.2), 'click', -22); cue(S('door', 0.5), 'pop', -18);

// ---- 8 SAUNA: 3-D extruded САУНА flies from depth; heat lines on the stove; steam sticker
const mSauna = await K.make3D({ text: 'САУНА', fontUrl: UNB, size: 210, depth: 70, face: 0xF2C46D, side: 0x8A5A1C, metal: 0.45, rough: 0.25 });
K.title3D({ t0: S('sauna', 0.05), t1: T1('sauna') - 0.1, mesh: mSauna, anim: (lt) => { const a = spring(lt, SP.wobbly), b = E.inCubic(clamp((lt - 2.75) / 0.35)), z = lerp(-2600, 0, E.outExpo(clamp(lt / 1.1))); return { x: 0.5, y: 0.2 + 0.012 * Math.sin(lt * 2), z, s: 0.82 * clamp(a * 1.2) * (1 - b), rx: (1 - spring(lt, SP.bouncy)) * 1.4 - 0.12, ry: Math.sin(lt * 1.4) * 0.25 - b * 1.4, rz: -0.02 }; } });
add(heat({ t0: S('sauna', 0.6), t1: T1('sauna'), trk: 'stove', tdy: -120, n: 3, hgt: 260, gap: 70 }));
add(emoji({ t0: S('sauna', 1.1), t1: T1('sauna') - 0.1, name: 'person_in_steamy_room', x: 0.76, y: 0.64, size: 170, rot: -6, disc: true }));
add(sparkles({ t0: S('sauna', 0.6), t1: T1('sauna'), x: 0.5, y: 0.2, n: 7, spread: 380, seed: 3, size: 26 }));
cue(S('sauna', 0.05), 'riser', -22); cue(S('sauna', 0.9), 'impact', -18); cue(S('sauna', 1.1), 'pop', -18);

// ---- 9 SIGN: tracked focus brackets + glossy sweep on the real carved sign, three stars pop over it
add(brackets({ t0: S('sign', 0.15), t1: T1('sign') - 0.05, trk: 'sign', w: 560, h: 330 }));
add(sweep({ t0: S('sign', 0.4), t1: S('sign', 1.4), trk: 'sign', w: 620, h: 340, strength: 0.65 }));
[0, 1, 2].forEach((i) => add(emoji({ t0: S('sign', 0.45 + i * 0.12), t1: T1('sign') + 0.2, name: 'glowing_star', trk: 'sign', tdx: (i - 1) * 150, tdy: -250 - (i === 1 ? 40 : 0), size: 110, rot: (i - 1) * 14, bob: 5 })));
cue(S('sign', 0.15), 'click', -20); [0, 1, 2].forEach((i) => cue(S('sign', 0.45 + i * 0.12), 'blip', -22)); cue(S('sign', 0.4), 'shimmer', -22);

// ---- 10 SHOWER: split-text ДУШ (halves slide in from opposite sides), bubbles at the glass
add(splitWord({ t0: S('shower', 0.0), t1: T1('shower') - 0.25, text: 'ДУШ', y: 0.17, size: 300 }));
add(bubbles({ t0: S('shower', 0.4), t1: T1('shower'), x: 0.7, y: 0.66, spread: 0.3, n: 12, seed: 5 }));
add(emoji({ t0: S('shower', 0.7), t1: T1('shower') - 0.1, name: 'shower', trk: 'shower', tdx: 40, tdy: -420, size: 150, rot: 10 }));
cue(S('shower', 0.0), 'whoosh_s', -20); cue(S('shower', 0.35), 'impact', -24); cue(S('shower', 0.7), 'pop', -18);

// ---- 11 REST ROOM: glass checklist card of what is really there
add(card({ t0: S('rest', 0.15), t1: T1('rest') - 0.1, x: 0.08, y: 0.135, w: 0.84, title: 'ҲУҶРАИ ИСТИРОҲАТ', rows: [['couch_and_lamp', 'Диван'], ['television', 'Телевизор'], ['fork_and_knife_with_plate', 'Мизу курсӣ']] }));
cue(S('rest', 0.15), 'whoosh_s', -22); [0, 1, 2].forEach((i) => cue(S('rest', 0.4 + i * 0.16), 'blip', -22));

// ---- 12 HATS: playful serif line + steam emoji + glitter on the hat
add(line({ t0: S('hats', 0.1), t1: T1('hats') - 0.25, text: 'ҳатто кулоҳҳои сауна', y: 0.2, size: 92, fam: F.serif, wt: 600, it: true, col: '#fff' }));
add(sparkles({ t0: S('hats', 0.3), t1: T1('hats'), trk: 'hat', n: 7, spread: 260, seed: 14, size: 24 }));
add(emoji({ t0: S('hats', 0.4), t1: T1('hats') - 0.05, name: 'sparkles', x: 0.2, y: 0.33, size: 130, rot: -12 }));
cue(S('hats', 0.1), 'shimmer', -22); cue(S('hats', 0.4), 'pop_hi', -20);

// ---- 13 HOST (house): chapter 03, giant ХОНА behind him (person matte), subtitles
add(index({ t0: S('host', 0.3), t1: T1('host') - 0.3, n: 3, label: 'хона' }));
add(index({ t0: S('living', 0.2), t1: T1('slip') - 0.3, n: 3, label: 'хона' }));
add(word({ t0: S('host', 0.15), t1: T1('host') - 0.35, text: 'ХОНА', y: 0.4, size: 340, grad: ['#FFFFFF', '#EDE3D2'], style: 'drop', stagger: 0.07, out: 'up', layer: 'behind', sh: 0.25 }));
add(subAt('host', [['Як', 1.8, 2.14], ['бор', 2.14, 2.3], ['тозагии', 2.3, 2.7], ['хонаро', 2.7, 3.02], ['тамошо', 3.02, 3.38], ['кунем', 3.38, 3.74]], 0.8));
cue(S('host', 0.15), 'impact', -18); cue(S('host', 0.3), 'click', -22);

// ---- 14 DINING: ЗАЛ wipes in from the left edge (oversized, bleeding off frame), glow on the chandelier, table pill
add(word({ t0: S('dining', 0.0), t1: T1('dining') - 0.3, text: 'ЗАЛ', x: 0.42, y: 0.115, size: 400, grad: ['#FFFFFF', '#E9E1D6'], style: 'wipe', out: 'fade', sh: 0.3, drift: -18 }));
add(sparkles({ t0: S('dining', 0.5), t1: T1('dining'), trk: 'lamp', n: 8, spread: 200, seed: 31, size: 26 }));
add(pill({ t0: S('dining', 1.0), t1: T1('dining') - 0.2, text: 'мизи хӯрокхӯрӣ', x: 0.5, y: 0.62, lead: [-120, 170], size: 40, emo: 'fork_and_knife_with_plate' }));
cue(S('dining', 0.0), 'whoosh', -20); cue(S('dining', 0.5), 'shimmer', -24); cue(S('dining', 1.35), 'pop', -20);

// ---- 15 LIVING: editorial pairing (italic serif + hairline caps), couch sticker on glass
add(line({ t0: S('living', 0.05), t1: T1('living') - 0.3, text: 'бароҳат', y: 0.19, size: 180, fam: F.serif, wt: 500, it: true }));
add(line({ t0: S('living', 0.4), t1: T1('living') - 0.3, text: 'МЕБЕЛИ КЛАССИКӢ', y: 0.245, size: 40, wt: 300, track: 16, from: 'left' }));
add(emoji({ t0: S('living', 0.7), t1: T1('living') - 0.1, name: 'couch_and_lamp', x: 0.8, y: 0.37, size: 140, disc: true }));
cue(S('living', 0.05), 'whoosh_s', -22); cue(S('living', 0.7), 'pop', -20);

// ---- 16 HALL: МЕҲМОНХОНА tracked onto the wall (moves with the camera), TV pill tracked to the screen
add(word({ t0: S('hall', 0.1), t1: T1('hall') - 0.3, text: 'МЕҲМОНХОНА', trk: 'wall', tdx: 0, tdy: 80, rot: -Math.PI / 2, size: 112, fam: F.cond, wt: 700, col: 'rgba(255,255,255,0.96)', style: 'rise', stagger: 0.03, sh: 0.3, out: 'fade' }));
add(pill({ t0: S('hall', 0.8), t1: T1('hall') - 0.2, text: 'телевизор', trk: 'tv', tdy: 0, lead: [-60, -260], size: 40, emo: 'television' }));
cue(S('hall', 0.1), 'whoosh', -22); cue(S('hall', 1.15), 'pop', -20);

// ---- 17 SLIPPERS: slipper stickers drop in a cascade, bold + serif pair
add(word({ t0: S('slip', 0.0), t1: T1('slip') - 0.3, text: 'ШИППАКҲО', y: 0.15, size: 130, fam: F.ui, wt: 900, col: '#fff', style: 'drop', stagger: 0.04, sh: 0.45 }));
add(line({ t0: S('slip', 0.5), t1: T1('slip') - 0.3, text: 'барои роҳати шумо', y: 0.205, size: 76, fam: F.serif, wt: 600, it: true, col: P.gold2 }));
[0, 1, 2].forEach((i) => add(emoji({ t0: S('slip', 0.7 + i * 0.15), t1: T1('slip') - 0.05, name: 'flat_shoe', x: 0.2 + i * 0.3, y: 0.8 - (i % 2) * 0.04, size: 120, from: 'drop', rot: (i - 1) * 16 })));
cue(S('slip', 0.0), 'impact', -22); [0, 1, 2].forEach((i) => cue(S('slip', 0.75 + i * 0.15), 'pop_hi', -22));

// ---- 18-20 BEDROOMS: chapter 04, СПАЛЬНЯ assembles from scattered letters then drifts apart; moon + zzz; sweep on headboard
add(index({ t0: S('bed1', 0.3), t1: T1('bed3') - 0.3, n: 4, label: 'хобгоҳ' }));
add(word({ t0: S('bed1', 0.0), t1: T1('bed1') - 0.05, text: 'СПАЛЬНЯ', y: 0.2, size: 140, grad: ['#FFFFFF', '#E7DDF0'], style: 'assemble', stagger: 0.02, out: 'scatter', outDur: 0.5, sh: 0.35, seed: 7 }));
add(emoji({ t0: S('bed1', 0.7), t1: T1('bed1') - 0.05, name: 'crescent_moon', x: 0.82, y: 0.29, size: 140, rot: -18 }));
add(emoji({ t0: S('bed1', 0.95), t1: T1('bed1') - 0.05, name: 'zzz', x: 0.68, y: 0.25, size: 90, rot: 10 }));
add(sweep({ t0: S('bed2', 0.2), t1: S('bed2', 1.6), trk: 'head', w: 900, h: 600, strength: 0.4 }));
add(pill({ t0: S('bed2', 0.5), t1: T1('bed2') - 0.2, text: 'кати дукаса', trk: 'head', tdx: -120, tdy: 330, lead: [-260, 260], size: 40, emo: 'bed' }));
add(line({ t0: S('bed3', 0.05), t1: T1('bed3') - 0.25, text: 'хоби ширин', y: 0.2, size: 150, fam: F.serif, wt: 500, it: true }));
add(sparkles({ t0: S('bed3', 0.2), t1: T1('bed3'), x: 0.5, y: 0.2, n: 6, spread: 300, seed: 17, size: 22 }));
cue(S('bed1', 0.0), 'whoosh_l', -22); cue(S('bed1', 0.3), 'click', -22); cue(S('bed1', 0.7), 'pop', -20); cue(S('bed1', 0.95), 'pop_hi', -22);
cue(S('bed2', 0.2), 'shimmer', -24); cue(S('bed2', 0.85), 'pop', -20); cue(S('bed3', 0.05), 'shimmer', -24);

// ---- 21-22 BATHROOM: chapter 05, ҲАММОМ flip-up per letter, droplet + soap stickers, bubbles; tidy pill
add(index({ t0: S('bath', 0.3), t1: T1('wc') - 0.3, n: 5, label: 'ҳаммом' }));
add(word({ t0: S('bath', 0.0), t1: T1('bath') - 0.25, text: 'ҲАММОМ', y: 0.16, size: 200, fam: F.ui, wt: 900, grad: ['#FFFFFF', '#D8F1F6'], style: 'flip', stagger: 0.05, sh: 0.4 }));
add(bubbles({ t0: S('bath', 0.3), t1: T1('bath'), x: 0.5, y: 0.72, spread: 0.6, n: 12, seed: 8 }));
add(emoji({ t0: S('bath', 0.6), t1: T1('bath') - 0.1, name: 'droplet', x: 0.18, y: 0.36, size: 120, rot: -10 }));
add(emoji({ t0: S('bath', 0.8), t1: T1('bath') - 0.1, name: 'soap', x: 0.83, y: 0.34, size: 130, rot: 12 }));
add(line({ t0: S('wc', 0.1), t1: T1('wc') - 0.3, text: 'тозаву озода', y: 0.19, size: 140, fam: F.serif, wt: 500, it: true }));
add(pill({ t0: S('wc', 0.45), t1: T1('wc') - 0.2, text: 'душ ва ҳоҷатхона', x: 0.5, y: 0.27, size: 38, anchor: 'center', emo: 'sparkles' }));
cue(S('bath', 0.0), 'impact', -22); cue(S('bath', 0.3), 'click', -22); cue(S('bath', 0.6), 'pop', -20); cue(S('bath', 0.8), 'pop_hi', -22);
cue(S('wc', 0.1), 'shimmer', -24); cue(S('wc', 0.45), 'pop', -22);

// ---- 23 OUTRO: БРОН behind the host, ringing phone sticker, CTA subtitles
add(word({ t0: S('outro', 0.05), t1: T1('outro') - 0.6, text: 'БРОН', y: 0.3, size: 380, grad: ['#FFFFFF', '#F3E2C2'], style: 'scale', stagger: 0.06, out: 'up', layer: 'behind', sh: 0.2, track: 8 }));
add(subAt('outro', [['Барои', 0.3, 0.78], ['брон', 0.78, 1.05], ['кардан', 1.05, 1.42], ['ба', 1.42, 1.56], ['рақамҳои', 1.56, 2.12], ['зери', 2.12, 2.34], ['навор', 2.34, 2.72], ['занг', 2.72, 2.95], ['занед', 2.95, 3.22]], 0.74));
add(ringPhone({ t0: S('outro', 0.9), t1: T1('outro') - 0.4, x: 0.8, y: 0.47 }));
cue(S('outro', 0.05), 'impact', -18); cue(S('outro', 0.9), 'pop', -18); [0, 1, 2].forEach((k) => cue(S('outro', 1.2 + k * 0.7), 'ticks', -30));

// ---- 24 END CARD: blurred pool plate, 3-D gold ДАЧА, amenity card of what the video showed, CTA arrow
const END0 = T0('end');
const mDacha = await K.make3D({ text: 'ДАЧА', fontUrl: UNB, size: 230, depth: 76, face: 0xFFFFFF, side: 0xC98E2B, metal: 0.2, rough: 0.3 });
K.title3D({ t0: END0 + 0.05, t1: DUR + 0.1, mesh: mDacha, anim: (lt) => { const a = spring(lt, SP.wobbly), z = lerp(-1800, 0, E.outExpo(clamp(lt / 1.0))); return { x: 0.5, y: 0.13, z, s: 0.78 * clamp(a * 1.15), rx: (1 - spring(lt, SP.bouncy)) * -1.3 - 0.1, ry: Math.sin(lt * 1.5) * 0.24, rz: 0 }; } });
add(line({ t0: END0 + 0.4, t1: DUR + 0.1, text: 'саунадори оилавӣ', y: 0.205, size: 76, fam: F.serif, wt: 600, it: true, col: P.gold2 }));
add(card({ t0: END0 + 0.6, t1: DUR + 0.1, x: 0.1, y: 0.245, w: 0.8, rowH: 92, step: 0.13, rows: [['water_wave', 'Бассейн'], ['hot_springs', 'Сауна'], ['snow-capped_mountain', 'Терраса бо манзара'], ['fire', 'Манқал'], ['couch_and_lamp', 'Зал ва меҳмонхона'], ['bed', 'Хобгоҳҳо'], ['shower', 'Ҳаммом ва душ']] }));
add(ctaBar({ t0: END0 + 1.9, t1: DUR + 0.1, y: 0.765 }));
cue(END0, 'riser', -20); cue(END0 + 0.6, 'impact', -18); [0, 1, 2, 3, 4, 5, 6].forEach((i) => cue(END0 + 0.85 + i * 0.13, 'blip', -26)); cue(END0 + 1.9, 'pop', -18);

// transition sounds
for (const tr of TRX) {
  const n = { whipL: 'whoosh', whipU: 'whoosh', zoom: 'whoosh_l', textmask: 'whoosh_l', slices: 'whoosh_s', sheet: 'whoosh_s', flip: 'whoosh_s', iris: 'whoosh_s', diag: 'whoosh_s', light: 'shimmer', blur: 'whoosh_l' }[tr.type];
  cue(tr.c, n, tr.type.startsWith('whip') || tr.type === 'zoom' ? -18 : -24, tr.type === 'whipL' ? 0.4 : 0);
}

// ---- voice (his own words only, placed at their sync points)
window.VO = [['9368', 0.4, 3.55, at('hook', 0.4)], ['9381', 0.0, 1.55, at('door', 0.0)], ['9399', 1.6, 3.95, at('host', 1.6)], ['9414', 0.1, 3.45, at('outro', 0.1)]];

// ================================================================ extra elements used above
function splitWord({ t0, t1, text, y, size }) {
  const top = word({ t0, t1, text, y, size, grad: ['#FFFFFF', '#E3F4F8'], style: 'none', sh: 0.35, out: 'fade' });
  return { t0, t1, draw(ctx, t) {
    const lt = t - t0, q = E.outExpo(clamp(lt / 0.7)), sep = (1 - q) * W * 0.9, cy = y * H;
    for (const [s, y0, y1] of [[-1, cy - size, cy], [1, cy, cy + size]]) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, y0, W, y1 - y0); ctx.clip(); ctx.translate(s * sep, 0); top.draw(ctx, Math.max(t, t0 + 0.0001)); ctx.restore();
    }
    // hairline that cuts the word, drawn on and then fading
    const L = E.inOutCubic(clamp(lt / 0.6)), f = 1 - clamp((lt - 0.7) / 0.4);
    if (f > 0) { ctx.save(); ctx.globalAlpha = f; ctx.strokeStyle = P.gold2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W / 2 - (W * 0.45) * L, cy); ctx.lineTo(W / 2 + (W * 0.45) * L, cy); ctx.stroke(); ctx.restore(); }
  } };
}
function ringPhone({ t0, t1, x, y }) {
  const base = emoji({ t0, t1, name: 'telephone_receiver', x, y, size: 170, disc: true, rot: -10, bob: 4 });
  return { t0, t1, draw(ctx, t) {
    const lt = t - t0; const shake = Math.sin(lt * 40) * 6 * (Math.sin(lt * 4) > 0.3 ? 1 : 0);
    ctx.save(); ctx.translate(shake, 0); base.draw(ctx, t); ctx.restore();
    // ring waves
    const b = 1 - E.inCubic(prog(t, t1 - 0.3, t1));
    for (let k = 0; k < 3; k++) { const ph = (lt * 0.9 + k / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - ph) * 0.8 * b * clamp(lt / 0.3); ctx.strokeStyle = P.gold2; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x * W, y * H, 110 + ph * 90, -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(x * W, y * H, 110 + ph * 90, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke(); ctx.restore(); }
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
// phone icon inside the CTA bar (separate so it can use the emoji element)
add(emoji({ t0: END0 + 2.1, t1: DUR + 0.1, name: 'telephone_receiver', x: 0.5 - (K.measure('Барои брон — рақамҳо зери навор', font(42, 800), 0.5) / 2 + 10) / W, y: 0.765, size: 80, rot: -12, bob: 0, spin: 2 }));

// ================================================================ PICTURE
const cache = new Map();
async function img(url) {
  if (cache.has(url)) return cache.get(url);
  const im = new Image(); im.src = url; const p = im.decode().then(() => im).catch(() => null); cache.set(url, p);
  if (cache.size > 140) cache.delete(cache.keys().next().value);
  return p;
}
const frameURL = (s, T) => `../frames/H/${s.clip}/${String(s.frame(T) + 1).padStart(5, '0')}.jpg`;
const matteURL = (s, T) => { const m = MATTE[s.clip]; const f = s.frame(T) + 1; return m && f >= m[0] && f <= m[1] ? `../frames/H/${s.clip}_m/${String(f).padStart(5, '0')}.png` : null; };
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
    const txt = 'БАССЕЙН', tw = K.measure(txt, tctx.font);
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
