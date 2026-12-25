// Reel J: "Як рӯз бо меҳмон" — celebrity-guest challenge with singer Эҳсони Баҳром at the sauna dacha.
// One continuous phone take, re-cut blogger-style: payoff hook first (94° in the sauna) → tape-rewind → the story.
// Talk sections use jump cuts with punch-in zooms; chapter changes use designed transitions. Same layer stack as reels H/I.
import * as K from './core.js';
import { F, P, font, loadEmoji, word, line, sub, cap, words, emoji, pill, index, wave, card, glint, bubbles, glass } from './fxH.js';
const { spring, SP, E, clamp, prog, lerp, cue, W, H, TAU, hash, sparkles, sweep, brackets, heat } = K;

const FPS = 60;
const CLIPFPS = { E: 30 };
const NFR = { E: 3782 };
// person mattes (1-based source frames) for text behind the people
const MATTE = { E: [[2518, 2606], [54, 224], [708, 882], [1120, 1260], [3018, 3150], [3430, 3615]] };
// [id, clip, src0, src1, transition-out, duration, camera zoom [from, to], speed]
const LIST = [
  ['hook', 'E', 84.0, 86.85, 'rewind', 0.9, [1.1, 1.2]],
  ['intro', 'E', 2.25, 8.75, 'whipL', 0.5, [1.0, 1.06], 1, 0.28],
  ['walk', 'E', 8.8, 13.4, 'zoom', 0.6, [1.02, 1.08], 2.2],
  ['greet', 'E', 13.5, 17.7, 'sheet', 0.7, [1.0, 1.05]],
  ['t1', 'E', 18.9, 23.35, null, 0, [1.0, 1.03], 1, 0.2],
  ['t2', 'E', 23.6, 29.35, null, 0, [1.14, 1.18]],
  ['t3', 'E', 29.35, 32.05, null, 0, [1.0, 1.03]],
  ['t3b', 'E', 32.7, 34.25, null, 0, [1.16, 1.19]],
  ['t4', 'E', 34.25, 37.35, null, 0, [1.0, 1.04]],
  ['t5', 'E', 37.35, 41.6, 'whipL', 0.5, [1.12, 1.16]],
  ['c1', 'E', 42.5, 49.4, null, 0, [1.0, 1.05], 1, 0.45],
  ['c2', 'E', 49.4, 53.7, null, 0, [1.06, 1.24]],
  ['c3', 'E', 53.7, 59.7, 'whipL', 0.5, [1.12, 1.16]],
  ['c4', 'E', 61.4, 66.45, null, 0, [1.0, 1.05]],
  ['go', 'E', 66.45, 72.1, 'iris', 0.7, [1.04, 1.1]],
  ['walk2', 'E', 72.1, 77.5, 'zoom', 0.6, [1.0, 1.06], 2.4],
  ['s1', 'E', 77.5, 80.1, null, 0, [1.04, 1.1]],
  ['s2', 'E', 80.1, 84.0, null, 0, [1.0, 1.07], 1.6],
  ['s3', 'E', 84.0, 87.75, null, 0, [1.1, 1.16]],
  ['s4', 'E', 88.45, 92.0, null, 0, [1.0, 1.06]],
  ['s5', 'E', 92.0, 95.6, 'light', 0.8, [1.02, 1.08]],
  ['pool', 'E', 95.8, 100.6, 'zoom', 0.6, [1.0, 1.06]],
  ['f1', 'E', 100.6, 104.7, null, 0, [1.0, 1.03]],
  ['f2', 'E', 104.95, 112.0, null, 0, [1.12, 1.15], 1, 0.1],
  ['f3', 'E', 112.0, 120.5, null, 0, [1.0, 1.04]],
  ['end', 'E', 120.5, 125.9, null, 0, [1.06, 1.14]],
];
let acc0 = 0;
const SH = LIST.map(([id, clip, a, b, tr, d, zoom, sp, lead]) => { sp = sp || 1; const s = { id, clip, a, b, tr, d, sp, lead: lead || 0, zoom: zoom || [1.0, 1.045], t0: acc0, t1: acc0 + (b - a) / sp }; acc0 += (b - a) / sp; return s; });
const DUR = acc0; window.DUR = DUR; window.FPS = FPS;
const SHO = Object.fromEntries(SH.map((s) => [s.id, s]));
for (const s of SH) { s.fps = CLIPFPS[s.clip] || 60; s.src = (T) => s.a + (T - s.t0) * s.sp; s.frame = (T) => clamp(Math.round(s.src(T) * s.fps), 0, NFR[s.clip] - 1); }
const T0 = (id) => SHO[id].t0, T1 = (id) => SHO[id].t1, at = (id, src) => SHO[id].t0 + (src - SHO[id].a) / SHO[id].sp;
const TRX = SH.filter((s) => s.tr).map((s) => ({ c: s.t1, type: s.tr, d: s.d, A: s, B: SH[SH.indexOf(s) + 1] }));
window.SHOTS = SH.map((s) => [s.id, s.clip, +s.t0.toFixed(3), +s.t1.toFixed(3), s.a]);
// speech pieces for the mux: every real-speed shot keeps its own sound, sped-up walks are silent
window.SPEECH = SH.filter((s) => s.sp === 1).map((s) => [s.a - s.lead, s.b, s.t0 - s.lead]);
window.VO = window.SPEECH.map(([a, b, t0]) => ['E', a, b, t0]);

await loadEmoji(['microphone', 'star', 'sparkles', 'waving_hand', 'handshake', 'hot_springs', 'pool_8_ball', 'crown', 'cook', 'pot_of_food', 'fire', 'meat_on_bone', 'fork_and_knife_with_plate', 'thermometer', 'eyes', 'smiling_face_with_heart-eyes', 'wood', 'hot_face', 'water_wave', 'telephone_receiver', 'party_popper', 'hundred_points', 'glowing_star', 'house_with_garden', 'speech_balloon']);
await K.init3D();
const UNB = 'node_modules/@fontsource/unbounded/files/unbounded-cyrillic-900-normal.woff';
const UNBL = 'node_modules/@fontsource/unbounded/files/unbounded-latin-900-normal.woff';

// ================================================================ GRAPHICS
const g = [];
const add = (...els) => g.push(...els);
const S = (id, dt) => T0(id) + dt;
// subtitle from a phrase spoken in [a, b] (source seconds) of shot id; word timing spread by word length
const say = (id, text, a, b, y) => {
  const ws = text.split(' '), L = ws.reduce((n, w) => n + w.length + 1, 0); let c = 0;
  const words = ws.map((w) => { const s0 = a + ((b - a) * c) / L; c += w.length + 1; return [w, at(id, s0), at(id, a + ((b - a) * c) / L)]; });
  SUBQ.push({ t0: words[0][1] - 0.15, t1: words.at(-1)[2] + 0.45, y, words });
};
const SUBQ = [];
const NAME = 'ЭҲСОНИ БАҲРОМ';
const MASKWORD = 'САУНА';

// ---- 0 HOOK: the payoff first — 94° counts up behind the singer in the sauna, the question on top
add(line({ t0: S('hook', 0.0), t1: T1('hook') + 0.3, text: 'ЯК РӮЗ БО МЕҲМОН', y: 0.085, size: 34, wt: 700, track: 12, col: P.gold2 }));
add(word({ t0: S('hook', 0.05), t1: T1('hook') + 0.3, text: NAME, y: 0.135, size: 96, fam: F.ui, wt: 900, grad: ['#FFFFFF', '#FFE9C2'], style: 'rise', stagger: 0.03, sh: 0.5 }));
add(line({ t0: S('hook', 0.35), t1: T1('hook') + 0.3, text: 'чӣ хел истироҳат мекунад?', y: 0.19, size: 78, fam: F.serif, wt: 600, it: true, col: P.gold2 }));
add(degCounter({ t0: S('hook', 0.15), t1: T1('hook') + 0.2, hit: at('hook', 85.95), x: 0.62, y: 0.47, size: 330, layer: 'behind' }));
add(emoji({ t0: at('hook', 86.0), t1: T1('hook') + 0.2, name: 'hot_face', x: 0.82, y: 0.62, size: 150, rot: 10 }));
say('hook', '*Ҷонон* аст, *ҷонон* аст!', 84.1, 85.1); say('hook', '*Наваду* *чор* градус будааст!', 85.3, 86.6);
cue(S('hook', 0.05), 'impact', -16); cue(S('hook', 0.35), 'whoosh_s', -24); cue(S('hook', 0.15), 'ticks', -26); cue(at('hook', 85.95), 'impact', -18); cue(at('hook', 86.0), 'pop', -18);

// ---- 1 INTRO: host in front of the dacha; МЕҲМОН behind him, the star's name plate when he says it
add(index({ t0: S('intro', 0.4), t1: T1('t5') - 0.3, n: 1, label: 'меҳмон' }));
add(line({ t0: at('intro', 2.0), t1: at('intro', 7.3), text: 'як рӯз бо', y: 0.2, size: 96, fam: F.serif, wt: 600, it: true, col: P.gold2 }));
add(word({ t0: at('intro', 2.05), t1: at('intro', 5.1), text: 'МЕҲМОН', y: 0.315, size: 200, fam: F.ui, wt: 900, grad: ['#FFFFFF', '#F6E3BF'], style: 'rise', stagger: 0.06, out: 'up', layer: 'behind', sh: 0.3 }));
add(word({ t0: at('intro', 5.2), t1: at('intro', 7.35), text: 'ЭҲСОНИ', y: 0.255, size: 150, fam: F.ui, wt: 900, grad: ['#FFFFFF', '#F6E3BF'], style: 'rise', stagger: 0.04, out: 'up', layer: 'behind', sh: 0.3 }));
add(word({ t0: at('intro', 5.35), t1: at('intro', 7.35), text: 'БАҲРОМ', y: 0.34, size: 150, fam: F.ui, wt: 900, grad: [P.gold2, P.gold], style: 'rise', stagger: 0.04, out: 'up', layer: 'behind', sh: 0.3 }));
add(emoji({ t0: at('intro', 5.5), t1: T1('intro') - 0.1, name: 'microphone', x: 0.84, y: 0.2, size: 130, rot: 14 }));
add(sparkles({ t0: at('intro', 5.3), t1: T1('intro'), x: 0.5, y: 0.3, n: 8, spread: 420, seed: 9, size: 24 }));
say('intro', 'Як рӯзи мо бо *меҳмонон*', 2.0, 3.85); say('intro', 'Меҳмони мо имрӯз — акаи *Эҳсони* *Баҳром*', 4.0, 7.35); say('intro', '*Биёед,* пешашон равем!', 7.5, 8.7);
cue(at('intro', 2.05), 'impact', -18); cue(at('intro', 2.0), 'whoosh_s', -24); cue(at('intro', 5.2), 'impact', -20); cue(at('intro', 5.5), 'pop', -18); cue(at('intro', 5.3), 'shimmer', -24);

// ---- 2 WALK (2.2x): fast-forward badge
add(ffBadge({ t0: S('walk', 0.05), t1: T1('walk') - 0.05, k: 'x2' }));
cue(S('walk', 0.05), 'ticks', -24);

// ---- 3 GREETING: САЛОМ drops in, wave + handshake stickers, lower-third name
add(word({ t0: S('greet', 0.1), t1: S('greet', 2.0), text: 'САЛОМ!', y: 0.17, size: 200, fam: F.ui, wt: 900, col: '#fff', style: 'drop', stagger: 0.05, sh: 0.45 }));
add(emoji({ t0: S('greet', 0.4), t1: S('greet', 2.1), name: 'waving_hand', x: 0.8, y: 0.28, size: 150, rot: 12 }));
add(emoji({ t0: S('greet', 0.6), t1: S('greet', 2.1), name: 'handshake', x: 0.2, y: 0.28, size: 140, rot: -10 }));
add(namePlate({ t0: at('greet', 15.2), t1: T1('greet') + 0.3, y: 0.565, name: NAME, role: 'овозхон', star: true }));
say('greet', '*Ассалому* алайкум!', 13.7, 14.7);
cue(S('greet', 0.1), 'impact', -20); cue(S('greet', 0.4), 'pop', -18); cue(S('greet', 0.6), 'pop_hi', -20); cue(at('greet', 15.2), 'whoosh', -22);

// ---- 4 TALK: jump cuts, punch-ins, words he says become graphics
say('t1', '— Чӣ хел, ака? — *Беҳтарин!*', 18.75, 20.6); say('t1', 'Барои *меҳмондорӣ,* барои ҳамааш!', 22.27, 23.25);
add(emoji({ t0: at('t1', 20.15), t1: at('t1', 21.6), name: 'hundred_points', x: 0.8, y: 0.27, size: 140, rot: 10 }));
add(emoji({ t0: at('t1', 22.3), t1: T1('t1'), name: 'handshake', x: 0.2, y: 0.3, size: 140, rot: -8 }));
cue(at('t1', 20.15), 'pop', -18); cue(at('t1', 22.3), 'pop', -20);
say('t2', 'Ҳама чизе ки дар *сауна* даркор аст —', 23.8, 26.2); say('t2', 'чизҳои стандартӣ,', 26.8, 27.5); say('t2', 'ҳама дар сатҳи *олӣ!*', 28.17, 29.1);
add(word({ t0: at('t2', 25.3), t1: at('t2', 28.0), text: 'САУНА', y: 0.29, size: 200, grad: ['#FFFFFF', '#F6E3BF'], style: 'track', track: 6, out: 'scatter', layer: 'behind', sh: 0.25, seed: 3 }));
add(word({ t0: at('t2', 28.1), t1: T1('t2') - 0.02, text: 'САТҲИ', y: 0.24, size: 170, fam: F.ui, wt: 900, col: '#fff', style: 'rise', stagger: 0.03, out: 'none', layer: 'behind', sh: 0.3 }));
add(word({ t0: at('t2', 28.25), t1: T1('t2') - 0.02, text: 'ОЛӢ', y: 0.33, size: 210, fam: F.ui, wt: 900, grad: [P.gold2, P.gold], style: 'rise', stagger: 0.05, out: 'none', layer: 'behind', sh: 0.3 }));
add(starRow({ t0: at('t2', 28.2), t1: T1('t2'), y: 0.415 }));
cue(at('t2', 25.3), 'whoosh_s', -22); cue(at('t2', 28.1), 'impact', -18); [0, 1, 2, 3, 4].forEach((i) => cue(at('t2', 28.3) + i * 0.08, 'blip', -24));
say('t3', 'Барои ҳама, барои мардум —', 30.85, 31.95); say('t3b', 'ин тавсия аст, *биёед!*', 32.73, 33.5);
add(pill({ t0: S('t3', 0.15), t1: T1('t3b') - 0.1, text: 'Сауна чанд градус? То охир бинед', x: 0.5, y: 0.2, size: 38, anchor: 'center', emo: 'eyes' }));
add(emoji({ t0: S('t3b', 0.1), t1: T1('t3b'), name: 'speech_balloon', x: 0.8, y: 0.34, size: 120, rot: 8 }));
cue(S('t3', 0.15), 'pop', -20); cue(S('t3b', 0.1), 'pop_hi', -22);
say('t4', '*Сауна,* *билярд* — ҳар чӣ ки ҳаст, биёед!', 34.25, 37.3);
add(pill({ t0: at('t4', 34.3), t1: T1('t4') - 0.05, text: 'САУНА', x: 0.08, y: 0.24, size: 52, emo: 'hot_springs' }));
add(pill({ t0: at('t4', 35.8), t1: T1('t4') - 0.05, text: 'БИЛЯРД', x: 0.42, y: 0.33, size: 52, emo: 'pool_8_ball' }));
cue(at('t4', 34.3), 'pop', -18); cue(at('t4', 35.8), 'pop', -18);
add(word({ t0: S('t5', 0.0), t1: T1('t5') - 0.15, text: 'БЕҲТАРИН', y: 0.245, size: 140, fam: F.ui, wt: 900, col: '#fff', style: 'rise', stagger: 0.035, out: 'up', layer: 'behind', sh: 0.3 }));
add(word({ t0: S('t5', 0.2), t1: T1('t5') - 0.15, text: 'ҶОЙ', y: 0.34, size: 240, fam: F.ui, wt: 900, grad: [P.gold2, P.gold], style: 'rise', stagger: 0.06, out: 'up', layer: 'behind', sh: 0.3 }));
add(emoji({ t0: at('t5', 40.8), t1: T1('t5'), name: 'crown', x: 0.8, y: 0.17, size: 140, rot: 12 }));
say('t5', 'Барои *коллективҳо* — *беҳтарин* ҷой аст!', 38.2, 41.5);
cue(S('t5', 0.0), 'impact', -18); cue(at('t5', 40.8), 'pop', -18);

// ---- 5 COOKING: chapter 02, the star at the pot
add(index({ t0: S('c1', 0.3), t1: T1('c4') - 0.3, n: 2, label: 'ошпазӣ' }));
add(word({ t0: S('c1', 0.1), t1: S('c1', 4.6), text: 'ОШПАЗИ', y: 0.17, size: 150, fam: F.ui, wt: 900, col: '#fff', style: 'rise', stagger: 0.04, sh: 0.45 }));
add(word({ t0: S('c1', 0.3), t1: S('c1', 4.6), text: 'ИМРӮЗА', y: 0.245, size: 150, fam: F.ui, wt: 900, grad: [P.gold2, P.gold], style: 'rise', stagger: 0.04, sh: 0.45 }));
add(line({ t0: S('c1', 0.8), t1: S('c1', 4.6), text: 'бо дасти худаш', y: 0.3, size: 80, fam: F.serif, wt: 600, it: true }));
add(emoji({ t0: S('c1', 0.6), t1: S('c1', 4.7), name: 'cook', x: 0.82, y: 0.37, size: 160, rot: 8, disc: true }));
add(emoji({ t0: at('c1', 47.4), t1: T1('c1') + 0.3, name: 'pot_of_food', x: 0.2, y: 0.25, size: 160, rot: -8 }));
cue(S('c1', 0.1), 'impact', -20); cue(S('c1', 0.3), 'click', -22); cue(S('c1', 0.6), 'pop', -18); cue(at('c1', 47.4), 'pop', -18);
add(word({ t0: S('c2', 0.1), t1: T1('c2') - 0.2, text: 'ДЕГ', y: 0.18, size: 290, grad: ['#FFFFFF', '#F6E3BF'], style: 'scale', out: 'fade', sh: 0.4, track: 10 }));
add(steam({ t0: S('c2', 0.0), t1: T1('c2'), x: 0.48, y: 0.5, w: 0.4 }));
add(emoji({ t0: S('c2', 0.8), t1: T1('c2') - 0.1, name: 'fire', x: 0.17, y: 0.66, size: 130, rot: -6 }));
add(emoji({ t0: S('c2', 1.2), t1: T1('c2') - 0.1, name: 'meat_on_bone', x: 0.84, y: 0.6, size: 130, rot: 12 }));
cue(S('c2', 0.1), 'whoosh_l', -22); cue(S('c2', 0.8), 'pop', -20); cue(S('c2', 1.2), 'pop_hi', -22);
add(word({ t0: S('c3', 0.05), t1: S('c3', 3.4), text: 'БАЪДИ', y: 0.17, size: 150, fam: F.ui, wt: 900, col: '#fff', style: 'drop', stagger: 0.04, sh: 0.45 }));
add(word({ t0: S('c3', 0.25), t1: S('c3', 3.4), text: 'САУНА', y: 0.245, size: 150, fam: F.ui, wt: 900, grad: [P.gold2, P.gold], style: 'drop', stagger: 0.04, sh: 0.45 }));
add(emoji({ t0: S('c3', 0.7), t1: S('c3', 3.5), name: 'fork_and_knife_with_plate', x: 0.82, y: 0.33, size: 140, rot: 10, disc: true }));
add(glint({ t0: S('c3', 3.6), t1: S('c3', 4.8), y: 0.35 }));
cue(S('c3', 0.05), 'impact', -20); cue(S('c3', 0.7), 'pop', -18);
say('c4', 'Сауна *тайёр* шудааст?', 62.6, 63.8); say('c4', 'Ҳа, ба фикрам. Куя, *бинем!*', 64.1, 66.0);
add(emoji({ t0: at('c4', 62.7), t1: T1('c4') - 0.05, name: 'thermometer', x: 0.8, y: 0.25, size: 150, rot: 12, disc: true }));
add(emoji({ t0: at('c4', 64.9), t1: T1('c4') - 0.05, name: 'eyes', x: 0.2, y: 0.28, size: 130, rot: -8 }));
cue(at('c4', 62.7), 'pop', -18); cue(at('c4', 64.9), 'pop_hi', -20);

// ---- 6 TO THE SAUNA: chapter 03
add(index({ t0: S('go', 0.3), t1: T1('s5') - 0.3, n: 3, label: 'сауна' }));
add(word({ t0: S('go', 2.2), t1: T1('go') - 0.1, text: '?°C', y: 0.2, size: 230, grad: ['#FFFFFF', '#FFD9A8'], style: 'scale', out: 'fade', sh: 0.4 }));
say('go', 'Биёед, меравем, мебинем — чанд *градус* шудааст', 68.8, 72.0);
cue(S('go', 2.2), 'impact', -20);
add(ffBadge({ t0: S('walk2', 0.05), t1: T1('walk2') - 0.05, k: 'x2' }));
cue(S('walk2', 0.05), 'ticks', -24);
add(word({ t0: S('s1', 0.05), t1: T1('s1') - 0.1, text: 'САУНА', y: 0.18, size: 240, grad: ['#FFFFFF', '#F6E3BF'], style: 'wipe', out: 'fade', sh: 0.4, track: 8 }));
add(emoji({ t0: at('s1', 78.6), t1: T1('s1'), name: 'smiling_face_with_heart-eyes', x: 0.8, y: 0.3, size: 140, rot: 10 }));
say('s1', 'Эй, *ҷонон* будааст!', 77.7, 79.3);
cue(S('s1', 0.05), 'whoosh', -20); cue(at('s1', 78.6), 'pop', -18);
add(line({ t0: S('s2', 0.1), t1: T1('s2') - 0.15, text: 'чӯби табиӣ', y: 0.19, size: 120, fam: F.serif, wt: 600, it: true }));
add(emoji({ t0: S('s2', 0.4), t1: T1('s2') - 0.1, name: 'wood', x: 0.8, y: 0.29, size: 130, rot: 8 }));
add(sparkles({ t0: S('s2', 0.3), t1: T1('s2'), x: 0.5, y: 0.45, n: 7, spread: 340, seed: 13, size: 22 }));
cue(S('s2', 0.1), 'shimmer', -24); cue(S('s2', 0.4), 'pop', -20);
// payoff: 3-D 94° flies in from depth when he says the number
const m94 = await K.make3D({ text: '94°', fontUrl: UNBL, size: 230, depth: 80, face: 0xF2C46D, side: 0x8A4A1C, metal: 0.45, rough: 0.25 });
const h94 = at('s3', 85.6);
K.title3D({ t0: h94 - 0.1, t1: T1('s3') - 0.05, mesh: m94, anim: (lt) => { const a = spring(lt, SP.wobbly), b = E.inCubic(clamp((lt - (T1('s3') - h94 - 0.4)) / 0.35)), z = lerp(-2600, 0, E.outExpo(clamp(lt / 1.0))); return { x: 0.62, y: 0.2 + 0.01 * Math.sin(lt * 2), z, s: 0.85 * clamp(a * 1.2) * (1 - b), rx: (1 - spring(lt, SP.bouncy)) * 1.3 - 0.1, ry: Math.sin(lt * 1.4) * 0.28 - b * 1.4, rz: -0.03 }; } });
add(emoji({ t0: h94 + 0.3, t1: T1('s3') - 0.05, name: 'fire', x: 0.2, y: 0.22, size: 150, rot: -10 }));
add(sparkles({ t0: h94, t1: T1('s3'), x: 0.62, y: 0.2, n: 8, spread: 380, seed: 5, size: 26 }));
say('s3', '*Ҷонон* аст, *ҷонон* аст!', 84.1, 85.1); say('s3', '*Наваду* *чор* градус будааст!', 85.3, 86.6);
cue(h94 - 0.1, 'riser', -22); cue(h94 + 0.3, 'impact', -16); cue(h94 + 0.3, 'pop', -20);
add(pill({ t0: S('s4', 0.9), t1: T1('s4') - 0.1, text: 'ҳарорат — 94°', x: 0.5, y: 0.64, size: 44, anchor: 'center', emo: 'thermometer' }));
add(glint({ t0: S('s4', 1.0), t1: S('s4', 2.4), y: 0.42, h: 0.2 }));
cue(S('s4', 0.9), 'pop', -20); cue(S('s4', 1.0), 'shimmer', -24);
add(line({ t0: S('s5', 0.1), t1: T1('s5') - 0.3, text: 'гарм ва бароҳат', y: 0.19, size: 110, fam: F.serif, wt: 600, it: true, col: P.gold2 }));
add(emoji({ t0: S('s5', 0.5), t1: T1('s5') - 0.2, name: 'hot_springs', x: 0.8, y: 0.3, size: 140, disc: true }));
cue(S('s5', 0.1), 'whoosh_s', -22); cue(S('s5', 0.5), 'pop', -20);

// ---- 7 POOL + FINAL: chapter 04
add(index({ t0: S('pool', 0.3), t1: T1('f3') - 0.3, n: 4, label: 'бассейн' }));
add(word({ t0: S('pool', 0.1), t1: T1('pool') - 0.2, text: 'БАССЕЙН', y: 0.18, size: 140, grad: ['#FFFFFF', '#D6F2F6'], style: 'track', track: 4, out: 'scatter', sh: 0.35, seed: 6 }));
add(emoji({ t0: S('pool', 0.7), t1: T1('pool') - 0.1, name: 'water_wave', x: 0.82, y: 0.28, size: 140, rot: -10 }));
add(bubbles({ t0: S('pool', 0.5), t1: T1('pool'), x: 0.6, y: 0.7, spread: 0.5, n: 10, seed: 4 }));
say('pool', '*Марҳамат* кунед, биёед!', 97.9, 99.3);
cue(S('pool', 0.1), 'whoosh_l', -20); cue(S('pool', 0.7), 'water', -18);
add(word({ t0: at('f1', 100.75), t1: T1('f1') - 0.1, text: 'БЕҲТАРИН', y: 0.3, size: 140, fam: F.ui, wt: 900, grad: ['#FFFFFF', '#F6E3BF'], style: 'rise', stagger: 0.035, out: 'up', layer: 'behind', sh: 0.3 }));
add(emoji({ t0: at('f1', 101.4), t1: T1('f1'), name: 'glowing_star', x: 0.82, y: 0.2, size: 130, rot: 10 }));
say('f1', '*Беҳтарин* ҷой аст!', 100.8, 101.8);
cue(at('f1', 100.75), 'impact', -18); cue(at('f1', 101.4), 'pop', -20);
say('f2', 'Кӣ дачаи саунадор хоҳад —', 105.0, 107.1); say('f2', 'ба *рақамҳои* зери навор занг занед!', 107.2, 109.4); say('f2', '*Брон* кунед — пешакӣ занг занед', 109.5, 111.9);
add(ringPhone({ t0: at('f2', 107.2), t1: T1('f2') - 0.05, x: 0.8, y: 0.25 }));
add(pill({ t0: at('f2', 107.6), t1: T1('f2') - 0.1, text: 'рақамҳо — зери навор', x: 0.5, y: 0.555, size: 42, anchor: 'center', emo: 'telephone_receiver' }));
add(downArrows({ t0: at('f2', 107.8), t1: T1('f2') - 0.1, y: 0.585 }));
cue(at('f2', 107.2), 'pop', -18); cue(at('f2', 107.6), 'whoosh_s', -22);
add(directBtn({ t0: S('f3', 0.2), t1: at('f3', 116.3), y: 0.22 }));
add(word({ t0: at('f3', 116.55), t1: T1('f3') - 0.05, text: 'БИЁЕД!', y: 0.3, size: 190, fam: F.ui, wt: 900, grad: [P.gold2, P.gold], style: 'drop', stagger: 0.05, out: 'none', layer: 'behind', sh: 0.3 }));
add(emoji({ t0: at('f3', 117.0), t1: T1('f3'), name: 'party_popper', x: 0.82, y: 0.17, size: 140, rot: 12 }));
say('f3', 'Биёед, бинед, *истироҳат* кунед!', 116.6, 120.4);
cue(S('f3', 0.2), 'pop', -18); cue(at('f3', 116.55), 'impact', -18); cue(at('f3', 117.0), 'pop', -18);

// ---- 8 END CARD
const END0 = T0('end');
const mDacha = await K.make3D({ text: 'ДАЧА', fontUrl: UNB, size: 230, depth: 76, face: 0xFFFFFF, side: 0xC98E2B, metal: 0.2, rough: 0.3 });
K.title3D({ t0: END0 + 0.05, t1: DUR + 0.1, mesh: mDacha, anim: (lt) => { const a = spring(lt, SP.wobbly), z = lerp(-1800, 0, E.outExpo(clamp(lt / 1.0))); return { x: 0.5, y: 0.12, z, s: 0.78 * clamp(a * 1.15), rx: (1 - spring(lt, SP.bouncy)) * -1.3 - 0.1, ry: Math.sin(lt * 1.5) * 0.24, rz: 0 }; } });
add(line({ t0: END0 + 0.4, t1: DUR + 0.1, text: 'бо сауна ва бассейн', y: 0.195, size: 72, fam: F.serif, wt: 600, it: true, col: P.gold2 }));
add(card({ t0: END0 + 0.6, t1: DUR + 0.1, x: 0.1, y: 0.235, w: 0.8, rowH: 92, step: 0.13, rows: [['hot_springs', 'Сауна — 94°'], ['pool_8_ball', 'Билярд'], ['water_wave', 'Бассейн'], ['pot_of_food', 'Ошхона ва дег']] }));
add(ctaBar({ t0: END0 + 1.6, t1: DUR + 0.1, y: 0.62 }));
add(directBtn({ t0: END0 + 2.0, t1: DUR + 0.1, y: 0.72 }));
cue(END0, 'riser', -20); cue(END0 + 0.6, 'impact', -18); [0, 1, 2, 3].forEach((i) => cue(END0 + 0.85 + i * 0.13, 'blip', -26)); cue(END0 + 1.6, 'pop', -18); cue(END0 + 2.0, 'pop_hi', -20);

SUBQ.sort((a, b) => a.t0 - b.t0).forEach((q, i, A) => { if (A[i + 1]) q.t1 = Math.min(q.t1, A[i + 1].t0 - 0.03); add(cap({ ...q, seed: i })); });
window.SUBS = SUBQ.map((q) => [q.t0 + 0.15, q.t1, q.words.map((w) => w[0].replace(/\*/g, '')).join(' ')]);
for (const tr of TRX) {
  const n = { whipL: 'whoosh', zoom: 'whoosh_l', slices: 'whoosh_s', sheet: 'whoosh_s', iris: 'whoosh_s', light: 'shimmer', rewind: 'rewind' }[tr.type];
  cue(tr.c - (tr.type === 'rewind' ? tr.d / 2 : 0), n, tr.type.startsWith('whip') || tr.type === 'zoom' ? -18 : tr.type === 'rewind' ? -20 : -24, tr.type === 'whipL' ? 0.4 : 0);
}
// jump cuts inside the talk get a soft click so the punch-ins feel intentional
for (const s of SH) if (!s.tr && s !== SH.at(-1)) cue(s.t1, 'click', -30);

// ================================================================ extra elements
function degCounter({ t0, t1, hit, x, y, size, layer = 'front' }) {
  return { t0, t1, layer, draw(ctx, t) {
    const lt = t - t0, q = E.outCubic(clamp((t - t0) / (hit - t0))), n = Math.round(94 * q);
    const a = clamp(lt / 0.2) * (1 - E.inCubic(prog(t, t1 - 0.3, t1))), pop = t > hit ? 1 + 0.12 * Math.exp(-(t - hit) * 7) * Math.cos((t - hit) * 20) : 1;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x * W, y * H); ctx.scale(pop, pop);
    ctx.font = font(size, 900); ctx.textAlign = 'center';
    const gr = ctx.createLinearGradient(0, -size * 0.75, 0, size * 0.1); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(1, t > hit ? '#FFB46B' : '#FFE2A3');
    ctx.shadowColor = t > hit ? 'rgba(255,120,40,0.75)' : 'rgba(0,0,0,0.35)'; ctx.shadowBlur = t > hit ? 60 : 30;
    ctx.fillStyle = gr; ctx.fillText(`${n}°`, 0, size * 0.33); ctx.restore();
  } };
}
function namePlate({ t0, t1, y, name, role, star = false }) {
  const fN = font(64, 900), fR = font(40, 600, F.serif, true), wN = K.measure(name, fN), wR = K.measure(role, fR), w = Math.max(wN, wR) + 120, h = 170, x0 = 70;
  return { t0, t1, draw(ctx, t) {
    const lt = t - t0; if (lt < 0) return; const q = E.outExpo(clamp(lt / 0.6)), b = E.inCubic(prog(t, t1 - 0.35, t1));
    const ww = w * q, yy = y * H;
    ctx.save(); ctx.globalAlpha = 1 - b; ctx.translate(-80 * b, 0);
    glass(ctx, x0, yy, Math.max(4, ww), h, 28, { dark: true });
    ctx.save(); K.rr(ctx, x0, yy, Math.max(4, ww), h, 28); ctx.clip();
    ctx.fillStyle = P.gold; ctx.fillRect(x0, yy, 12, h);
    const m = E.outExpo(clamp((lt - 0.15) / 0.6));
    ctx.globalAlpha *= m; ctx.textAlign = 'left';
    ctx.font = font(26, 700); ctx.letterSpacing = '6px'; ctx.fillStyle = P.gold2; ctx.fillText(star ? '★ МЕҲМОНИ МО' : 'МЕҲМОНИ МО', x0 + 50, yy + 46); ctx.letterSpacing = '0px';
    ctx.font = fN; ctx.fillStyle = '#fff'; ctx.fillText(name, x0 + 50 - 30 * (1 - m), yy + 108);
    ctx.font = fR; ctx.fillStyle = P.gold2; ctx.fillText(role, x0 + 50, yy + 152);
    ctx.restore(); ctx.restore();
  } };
}
function ffBadge({ t0, t1, k }) {
  return { t0, t1, draw(ctx, t) {
    const lt = t - t0, q = spring(lt, SP.snappy), b = E.inCubic(prog(t, t1 - 0.2, t1)), x = W * 0.8, y = H * 0.1;
    ctx.save(); ctx.globalAlpha = clamp(lt / 0.1) * (1 - b); ctx.translate(x, y); ctx.scale(q, q);
    glass(ctx, -120, -50, 240, 100, 50, { dark: true });
    ctx.fillStyle = '#fff'; for (let i = 0; i < 2; i++) { const o = -70 + i * 34, f = 0.5 + 0.5 * Math.sin(lt * 14 - i); ctx.globalAlpha = (0.5 + 0.5 * f) * (1 - b); ctx.beginPath(); ctx.moveTo(o, -22); ctx.lineTo(o + 32, 0); ctx.lineTo(o, 22); ctx.closePath(); ctx.fill(); }
    ctx.globalAlpha = 1 - b; ctx.font = font(48, 900); ctx.textAlign = 'left'; ctx.fillText(k, 8, 17);
    ctx.restore();
  } };
}
function starRow({ t0, t1, y }) {
  const els = [0, 1, 2, 3, 4].map((i) => emoji({ t0: t0 + i * 0.08, t1, name: 'star', x: 0.5 + (i - 2) * 0.115, y, size: 100, rot: (i - 2) * 6, bob: 4 }));
  return { t0, t1, draw(ctx, t) { for (const e of els) if (t >= e.t0) { ctx.save(); e.draw(ctx, t); ctx.restore(); } } };
}
function steam({ t0, t1, x, y, w }) {
  return { t0, t1, draw(ctx, t) {
    const lt = t - t0, a = clamp(lt / 0.5) * (1 - E.inCubic(prog(t, t1 - 0.4, t1)));
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 14; i++) { const ph = (lt * 0.35 + hash(i, 3)) % 1, px = (x + (hash(i, 5) - 0.5) * w + Math.sin(lt * 1.3 + i) * 0.03) * W, py = y * H - ph * 520, r = 60 + ph * 140;
      const gr = ctx.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, `rgba(255,255,255,${0.22 * a * Math.sin(Math.PI * ph)})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gr; ctx.fillRect(px - r, py - r, r * 2, r * 2); }
    ctx.restore();
  } };
}
function downArrows({ t0, t1, y }) {
  return { t0, t1, draw(ctx, t) {
    const lt = t - t0, b = 1 - E.inCubic(prog(t, t1 - 0.3, t1));
    for (let i = 0; i < 3; i++) { const qq = (lt * 0.9 + i / 3) % 1; ctx.save(); ctx.globalAlpha = b * clamp(lt / 0.3) * Math.sin(Math.PI * qq); ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 10; const ay = y * H + 20 + qq * 50; ctx.beginPath(); ctx.moveTo(W / 2 - 26, ay); ctx.lineTo(W / 2, ay + 24); ctx.lineTo(W / 2 + 26, ay); ctx.stroke(); ctx.restore(); }
  } };
}
// "write to us in Direct" button: dark glass pill with a drawn paper-plane icon (generic, not a logo)
function directBtn({ t0, t1, y }) {
  const txt = 'ё ба Директ нависед', fnt = font(42, 800), tw = K.measure(txt, fnt), h = 104, w = tw + 190;
  return { t0, t1, draw(ctx, t) {
    const lt = t - t0; if (lt < 0) return; const q = spring(lt, SP.snappy), b = E.inCubic(prog(t, t1 - 0.3, t1)), yy = y * H;
    ctx.save(); ctx.globalAlpha = clamp(lt / 0.12) * (1 - b); ctx.translate(W / 2, yy); ctx.scale(clamp(q, 0, 1.2), clamp(q, 0, 1.2));
    glass(ctx, -w / 2, -h / 2, w, h, h / 2, { dark: true, border: 'rgba(255,226,163,0.8)' });
    // paper plane
    const px = -w / 2 + 70, fly = Math.sin(lt * 3) * 4;
    ctx.save(); ctx.translate(px, fly); ctx.rotate(-0.35); ctx.strokeStyle = P.gold2; ctx.lineWidth = 5; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-26, -4); ctx.lineTo(28, -22); ctx.lineTo(10, 26); ctx.lineTo(0, 4); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(28, -22); ctx.stroke(); ctx.restore();
    ctx.font = fnt; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(txt, -w / 2 + 120, 15);
    // tap ripple every 1.5 s
    const rp = (lt * 0.66) % 1; ctx.globalAlpha *= (1 - rp) * 0.7; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; K.rr(ctx, -w / 2 - rp * 30, -h / 2 - rp * 30, w + rp * 60, h + rp * 60, h / 2 + rp * 30); ctx.stroke();
    ctx.restore();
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
// ================================================================ PICTURE
const cache = new Map();
async function img(url) {
  if (cache.has(url)) return cache.get(url);
  const im = new Image(); im.src = url; const p = im.decode().then(() => im).catch(() => null); cache.set(url, p);
  if (cache.size > 140) cache.delete(cache.keys().next().value);
  return p;
}
const frameURL = (s, T) => `../frames/J/${s.clip}/${String(s.frame(T) + 1).padStart(5, '0')}.jpg`;
const srcURL = (clip, src) => `../frames/J/${clip}/${String(clamp(Math.round(src * CLIPFPS[clip]), 0, NFR[clip] - 1) + 1).padStart(5, '0')}.jpg`;
const matteURL = (s, T) => { const f = s.frame(T) + 1; return (MATTE[s.clip] || []).some(([a, b]) => f >= a && f <= b) ? `../frames/J/${s.clip}_m/${String(f).padStart(5, '0')}.png` : null; };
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
  } else if (type === 'rewind') {
    // tape rewind: the hook plays backwards at speed with VHS jitter, chroma split and a ◀◀ badge, then a flash into the story
    if (p < 0.72) {
      const r = (p / 0.72) ** 2, src = A.b - r * 7.5, im = await img(srcURL(A.clip, src));
      const jit = (hash(Math.floor(T * 60), 3) - 0.5) * 24;
      put(c, im, A, T, { dy: jit, filter: `saturate(0.6) contrast(1.15) brightness(${(1 - 0.15 * r).toFixed(2)})` });
      c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.35; put(c, im, A, T, { dx: 14, filter: 'sepia(1) hue-rotate(-50deg) saturate(4)' }); put(c, im, A, T, { dx: -14, filter: 'sepia(1) hue-rotate(150deg) saturate(4)' }); c.restore();
      c.save(); c.fillStyle = 'rgba(0,0,0,0.18)'; for (let yy = 0; yy < H; yy += 6) c.fillRect(0, yy, W, 2);
      const by = ((T * 2.3) % 1) * H; c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(0, by, W, 40); c.restore();
      c.save(); c.globalAlpha = clamp(p / 0.08); c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 20; const bx = W / 2 - 70, byy = H * 0.47;
      for (let i = 0; i < 2; i++) { const o = bx + i * 70; c.beginPath(); c.moveTo(o + 70, byy - 55); c.lineTo(o, byy); c.lineTo(o + 70, byy + 55); c.closePath(); c.fill(); } c.restore();
    } else {
      const e = (p - 0.72) / 0.28; put(c, ib, B, T, { s: 1 + 0.08 * (1 - E.outCubic(e)) });
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,255,255,${(0.9 * (1 - e)).toFixed(3)})`; c.fillRect(0, 0, W, H); c.restore();
    }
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
