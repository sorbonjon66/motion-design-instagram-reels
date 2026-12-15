// Reel B: house tour to music (no speech). Graphics land on the measured beat grid.
import * as K from './core.js';
const { sticker, callout, ring, brackets, sweep, sparkles, heat, bigword, spring, SP, E, clamp, lerp, cue } = K;

await K.loadTracks(['chand', 'mood1', 'pool', 'mood2', 'mangal', 'grill', 'shower', 'bed1', 'bed2', 'bed3', 'house'], 'B');
await K.loadIcons(['sofa', 'arrow-up', 'door-open', 'bath', 'shower-head', 'bed-double', 'waves', 'cooking-pot', 'flame', 'house', 'trees', 'sparkles']);
await K.init3D();
const BEATS = (await (await fetch('../src/B_beats.json')).json()).beats;
// first beat at or after t (within 0.12 s before allowed)
const B = (t) => BEATS.find((b) => b >= t - 0.12) ?? t;
const UNBL = 'node_modules/@fontsource/unbounded/files/unbounded-latin-900-normal.woff';
const UNB = 'node_modules/@fontsource/unbounded/files/unbounded-cyrillic-900-normal.woff';

const S = (o) => { cue(o.t0, o.from && o.from !== 'scale' ? 'whoosh' : 'pop', -13); cue(o.t1 - 0.12, 'whoosh_s', -20); return sticker(o); };
const CO = (o) => { cue(o.t0, 'click', -14); cue(o.t0 + 0.32, 'pop_hi', -15); return callout(o); };
const BW = (o) => { cue(o.t0, 'whoosh', -12); cue(o.t0 + 0.05, 'ticks', -20); return bigword(o); };
const BR = (o) => { cue(o.t0, 'click', -15); return brackets(o); };

const g = [];
// living room
g.push(S({ t0: B(3.6), t1: B(6.9), x: 0.5, y: 0.64, icon: 'sofa', label: 'Гостиная', from: 'left', rot: -3, size: 1.6 }));
// chandelier: tracked ring + glints
cue(7.5, 'shimmer', -12);
g.push(ring({ t0: 7.5, t1: 9.3, trk: 'chand', rx: 330, ry: 230, width: 8 }));
g.push(sparkles({ t0: 7.5, t1: 9.3, trk: 'chand', n: 10, spread: 330, seed: 5, size: 34 }));
// up the stairs
g.push(S({ t0: B(10.4), t1: B(14.6), x: 0.5, y: 0.26, icon: 'arrow-up', label: 'Наверх', from: 'top', rot: 3, size: 1.6 }));
// hallway
g.push(S({ t0: B(15.1), t1: 16.95, x: 0.5, y: 0.3, icon: 'door-open', label: 'Коридор', from: 'right', rot: -3, size: 1.6 }));
// bathroom
g.push(S({ t0: B(17.1), t1: 19.1, x: 0.5, y: 0.3, icon: 'bath', label: 'Санузел', from: 'left', rot: 3, size: 1.6 }));
g.push(CO({ t0: 19.25, t1: 20.38, trk: 'shower', tdy: 30, dx: 170, dy: 200, label: 'Душ', icon: 'shower-head', size: 1.6 }));
cue(21.4, 'shimmer', -16);
g.push(sparkles({ t0: 21.4, t1: 23.9, x: 0.55, y: 0.45, n: 9, spread: 300, seed: 9, size: 44 }));
// bedrooms
g.push(S({ t0: B(24.6), t1: B(28.0), x: 0.5, y: 0.22, icon: 'bed-double', label: 'Спальня', sub: '01', from: 'top', rot: -2, size: 1.6 }));
g.push(BR({ t0: B(25.2), t1: 28.15, trk: 'bed1', w: 760, h: 330, tdy: -30 }));
g.push(S({ t0: B(28.6), t1: B(31.6), x: 0.5, y: 0.2, icon: 'bed-double', label: 'Спальня', sub: '02', from: 'right', rot: 2, size: 1.6 }));
g.push(BR({ t0: B(29.6), t1: 33.15, trk: 'bed2', w: 640, h: 320, tdy: -20 }));
// balcony + view
g.push(BW({ t0: B(33.4), t1: 35.0, text: 'Балкон', x: 0.5, y: 0.25, size: 150, style: 'rise' }));
g.push(sweep({ t0: 35.7, t1: 36.9, trk: 'mood1', w: 420, h: 110, strength: 0.9 }));
g.push(sparkles({ t0: 35.6, t1: 38.2, trk: 'mood1', n: 5, spread: 160, seed: 14, size: 24 }));
g.push(CO({ t0: B(35.6), t1: 37.35, trk: 'pool', lx: 0.1, ly: 0.66, label: 'Бассейн', icon: 'waves', size: 1.6 }));
g.push(S({ t0: B(38.6), t1: B(41.6), x: 0.5, y: 0.2, icon: 'bed-double', label: 'Спальня', sub: '03', from: 'left', rot: -2, size: 1.6 }));
g.push(BR({ t0: B(39.7), t1: 42.3, trk: 'bed3', w: 760, h: 360, tdy: -40 }));
cue(42.6, 'shimmer', -17);
g.push(sparkles({ t0: 42.6, t1: 44.85, x: 0.5, y: 0.45, n: 9, spread: 320, seed: 19, size: 44 }));
// outside
g.push(BR({ t0: B(45.1), t1: 47.3, trk: 'house', w: 760, h: 300, tdy: 20 }));
g.push(BW({ t0: B(47.4), t1: 49.45, text: 'Двор', x: 0.5, y: 0.3, size: 190, style: 'track' }));
g.push(S({ t0: B(49.7), t1: B(51.4), x: 0.5, y: 0.25, icon: 'waves', label: 'Бассейн', from: 'scale', rot: -3, size: 1.6 }));
g.push(sweep({ t0: 51.75, t1: 52.9, trk: 'mood2', w: 560, h: 140, strength: 0.9 }));
g.push(sparkles({ t0: 51.7, t1: 52.95, trk: 'mood2', n: 5, spread: 240, seed: 23, size: 26 }));
// kitchen + mangal
g.push(S({ t0: B(53.4), t1: 55.0, x: 0.5, y: 0.22, icon: 'cooking-pot', label: 'Кухня', from: 'right', rot: 3, size: 1.6 }));
g.push(S({ t0: B(55.1), t1: 57.55, x: 0.5, y: 0.22, icon: 'flame', label: 'Мангал', from: 'left', rot: -3, size: 1.6 }));
cue(57.7, 'whoosh_l', -16);
g.push(heat({ t0: 57.7, t1: 59.93, trk: 'grill', tdy: -40, hgt: 380, gap: 110, n: 3 }));

// 3-D MOOD: opening title and end tag
const mood = await K.make3D({ text: 'MOOD', fontUrl: UNBL, size: 210, depth: 70, face: 0xFFFFFF, side: 0x1A1C20, metal: 0.15, rough: 0.3 });
const mood2 = await K.make3D({ text: 'MOOD', fontUrl: UNBL, size: 210, depth: 70, face: 0xFFC531, side: 0xB8770A });
cue(0.63, 'impact', -9); cue(0.63, 'riser', -16);
K.title3D({ t0: 0.4, t1: 3.3, mesh: mood, anim: (lt) => { const a = spring(lt - 0.23, SP.wobbly), b = E.inCubic(clamp((lt - 2.65) / 0.25)); return { x: 0.5, y: 0.2, s: 0.78 * a * (1 - b), rx: (1 - spring(lt - 0.23, SP.bouncy)) * -1.4 - 0.1, ry: Math.sin(lt * 1.5) * 0.25 + b * 1.6, rz: 0 }; } });
cue(B(58.2), 'impact', -11);
K.title3D({ t0: B(58.2), t1: 59.94, mesh: mood2, anim: (lt) => { const a = spring(lt, SP.wobbly); return { x: 0.5, y: 0.2, s: 0.7 * a, rx: (1 - spring(lt, SP.bouncy)) * 1.2 - 0.1, ry: Math.sin(lt * 1.5) * 0.25, rz: 0 }; } });

// camera: a breath of push on beat hits (subtle, keeps frame fully readable)
const pushes = [0.63, B(33.4), B(47.4), B(58.2)];
const zoom = (t) => { let s = 1.0; for (const h of pushes) if (t >= h) s *= 1 + 0.035 * Math.exp(-(t - h) * 4) * Math.cos((t - h) * 10); return { s: Math.max(1, s), x: 0.5, y: 0.45 }; };

const samples = Number(new URLSearchParams(location.search).get('samples') || 4);
await K.run({ video: { dir: 'B', fps: 30, frames: 1798 }, fps: 30, elements: g, zoom, samples });
