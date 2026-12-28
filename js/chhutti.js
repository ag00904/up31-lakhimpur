// The crossings watched by nobody, and the hour when the schools let out. After news photographs of 31 May 2026: poles at the crossings with two long arms and black tin boxes from which the police cameras
// have gone, a loose hood on an electric pole, a lamp with solar panels, a bamboo tied up beside it, cables in bundles and a coil of spare wire. The report counts over eighty cameras at about twenty places
// and names eleven crossings; at Mishrana three still work. After reports of 7 April and 15 July 2026: pupils pour out between half past twelve and half past one, e-rickshaws made for six carry far more
// children, vans and parents wait in front of the gates. On which corner each pole stands, how many pupils there are and where they go is a guess.
import { rod } from './chowks.js';
import { act } from './acts.js';
import { at, crew, man, lady, walker } from './jagah.js';
import { VIDYA } from './chaurai.js';
import { hash, pick, rand, TAU } from './util.js';
import { G } from './sim.js';
import { W } from './world.js';
const NAMED = ['Sadar', 'Sankata Devi', 'Saujanya', 'Hiralal', 'Guru Govind', 'Naurangabad', 'LRP', 'Rajapur', 'Chhauch', 'Mela Maidan'], POST = '#4b5055', TIN = '#2a2220', K = '#17171a';
export const school = (h = G.clock) => h >= 7 && h < 8.2 || h >= 12.4 && h < 13.6;
const line = (b, p, q, sag, r, n = 6) => { let a = p; for (let i = 1; i <= n; i++) { const t = i / n, e = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - Math.sin(t * Math.PI) * sag, p[2] + (q[2] - p[2]) * t]; rod(b, a, e, r, K, 3); a = e; } };
/** a tin box open below; without a camera only the hook plate is left. +z is the way it looks */
const hood = (b, x, y, z, ry, cam) => b.at2(x, y, z, ry, () => { b.box(.24, .02, .5, 0, .2, .1, TIN, { bottom: true }); for (const s of [-1, 1]) b.box(.015, .2, .46, s * .12, 0, .1, TIN, { bottom: true }); b.box(.24, .2, .015, 0, 0, -.13, TIN, { bottom: true }); b.box(.05, .12, .05, 0, .02, -.02, '#6d6a66', { bottom: true }); if (cam) { b.cyl(.055, .055, .3, 0, .1, 0, '#e6e8e6', { seg: 9, rx: Math.PI / 2 }); b.cyl(.045, .045, .01, 0, .1, .31, '#101113', { seg: 9, rx: Math.PI / 2 }); } });
function pole(b, k, cam) {
  b.framed = true; b.box(.5, .2, .5, 0, 0, 0, '#8f8a7c'); b.cyl(.085, .07, 5.2, 0, .1, 0, POST, { seg: 8 }); const ends = [[1.9, 6.1, 2.1], [-2, 5.75, 1.7]]; ends.forEach((e, i) => { rod(b, [0, 5.2, 0], e, .05, POST, 7); hood(b, e[0], e[1] - .22, e[2], Math.atan2(e[0], e[2]) + (i ? .3 : -.2), cam && !i); });
  // box of the police on the post, a torn strip of flex, the solar lamp
  b.box(.42, .55, .2, 0, 1.55, .16, '#d7dad8'); b.box(.4, .12, .01, 0, 1.92, .265, '#1f3f7a'); b.box(.4, .06, .01, 0, 1.8, .265, '#b3201b'); b.box(.05, .07, .02, .15, 1.68, .265, '#2a2c2e'); for (let i = 0; i < 5; i++) { const y = 5.05 - i * .42, x = .1 + Math.sin(i * 1.3) * .07; b.quad([x, y - .42, .08 + i * .015], [x + .1, y - .42, .1 + i * .015], [x + .1, y, .08 + i * .015], [x, y, .06 + i * .015], '#cfcabd'); b.quad([x + .1, y - .42, .1 + i * .015], [x, y - .42, .08 + i * .015], [x, y, .06 + i * .015], [x + .1, y, .08 + i * .015], '#c4bfb1'); }
  // concrete pole with its bundle and coil, a bamboo tied to it
  if (k % 3 !== 1) { const X = -1.15, Z = -.25; b.of('cement', () => b.box(.22, 7.4, .18, X, 0, Z, '#8d887c')); rod(b, [X + .3, 0, Z + .1], [X + .42, 6.6, Z + .05], .04, '#9b8256', 6); for (const y of [1.4, 3.1, 5]) b.box(.62, .03, .26, X + .16, y, Z + .04, '#3a3c3e'); b.box(.4, .5, .22, X + .42, 5.7, Z + .12, '#d9d9d2');
    for (let j = 0; j < 6; j++) { let p = [X + .1 + j * .03, 6.9, Z + .12]; for (let i = 1; i <= 6; i++) { const q = [X + .1 + j * .03 + (hash(k + i * 3 + j) - .5) * .12, 6.9 - i * .85, Z + .13 + hash(j + i) * .05]; rod(b, p, q, .012, K, 3); p = q; } } for (let c = 0; c < 5; c++) for (let i = 0; i < 12; i++) { const r = .2 + c * .012, a = i / 12 * TAU, e = (i + 1) / 12 * TAU; rod(b, [X + Math.cos(a) * r, 1.75 + Math.sin(a) * r, Z + .14 + c * .012], [X + Math.cos(e) * r, 1.75 + Math.sin(e) * r, Z + .14 + c * .012], .009, K, 3); }
    for (let j = 0; j < 5; j++) line(b, [X, 6.9 - j * .16, Z], [0, 5 - j * .03, 0], .25 + j * .1, .008, 5); hood(b, X, 4.2, Z + .22, .5, false); line(b, [X, 4.2, Z + .2], [X + .1, 3.3, Z + .3], -.1, .006, 4); }
  if (k % 2) { const X = 1, Z = -.4; b.cyl(.05, .05, 5.4, X, 0, Z, '#3f5f56', { seg: 7 }); for (const y of [4.1, 4.95]) b.at2(X, y, Z, 0, () => { b.quad([-.5, 0, .28], [.5, 0, .28], [.5, .42, -.3], [-.5, .42, -.3], '#26364f'); b.quad([.5, -.02, .28], [-.5, -.02, .28], [-.5, .4, -.3], [.5, .4, -.3], '#c9ccca'); for (let i = 1; i < 5; i++) b.quad([-.5 + i * .2, .012, .28], [-.488 + i * .2, .012, .28], [-.488 + i * .2, .432, -.3], [-.5 + i * .2, .432, -.3], '#aab4bd'); }); }
}
/** where the schools let out: site of the gate, or a point of the road */
const GATES = [['ggic', 1], ['gicol', 0], ['aryak', 1], ['bosco', 2], ['shishu', 2], ['vidya', 0]];
export function crossings({ place, nearestRoad, solidAt, addSolid }) {
  const put = []; NAMED.forEach((nm, k) => { const c = W.cross.find(q => q[2].startsWith(nm)); if (!c) return;
    find: for (const r of [9, 10.5, 12, 14, 16, 18, 21]) for (let i = 0; i < 24; i++) { const a = i * 2.4 + k, x = c[0] + Math.sin(a) * r, z = c[1] + Math.cos(a) * r, n = nearestRoad(x, z, 1, 20, 0), g = n && n.d - n.e.w / 2; if (!n || g < .6 || g > 2.2) continue; const h = Math.atan2(n.x - x, n.z - z), C = Math.cos(h), Q = Math.sin(h), m = nearestRoad(x, z, 0, 20, 0); if (m && m.d < m.e.w / 2 + .5) continue;
      if ([[0, 0], [-1.15, -.25], [1, -.4], [-.6, 0], [.5, 0]].some(([u, v]) => solidAt(x + u * C + v * Q, z - u * Q + v * C, 0, .4))) continue; const key = 'nazar' + k; W.sites[key] = { x, z, h, r: 4, road: { x: n.x, z: n.z, h: n.h, w: n.e.w } }; addSolid(x, z, .4, .4, h, 5); if (k % 3 !== 1) addSolid(x - 1.05 * C - .25 * Q, z + 1.05 * Q - .25 * C, .6, .3, h, 7); if (k % 2) addSolid(x + C - .4 * Q, z - Q - .4 * C, .2, .2, h, 5); place(W.sites[key], b => pole(b, k, nm === 'Sadar')); put.push(key); break find; } });
  for (const [k] of GATES) { const s = k === 'vidya' ? { road: { x: VIDYA[0][0], z: VIDYA[0][1] } } : W.sites[k]; if (!s) continue; const n = nearestRoad(s.road.x, s.road.z, 1, 30, 0); if (n) W.sites['chh' + k] = { x: n.x, z: n.z, h: n.h, r: 8, road: { x: n.x, z: n.z, h: n.h, w: n.e.w } }; }
  return put;
}
const SKIN = ['#a8714a', '#8d5a38', '#c08a60'], boy = () => ({ kind: 0, shirt: '#f1f1ee', pant: pick(['#26304a', '#6d6f72']), skin: pick(SKIN), size: rand(.76, .95), hat: 0, role: 'student', bag: Math.random() * 4 | 0 }), girl = () => ({ kind: 2, shirt: '#f1f1ee', pant: pick(['#8fb0d8', '#f1f1ee']), skin: pick(SKIN), size: rand(.76, .94), hat: 0, role: 'studentf', bag: Math.random() * 4 | 0 });
/** who sits in an e-rickshaw at that hour: children, as many as there are seats */
export const pupil = i => i % 2 ? girl() : boy();
export const LIFE = Object.fromEntries(GATES.map(([k, g]) => { const f = () => crew('chh' + k, add => { const w = W.sites['chh' + k].road.w / 2 - .45, who = () => g === 1 ? girl() : g ? pupil(Math.random() * 2 | 0) : Math.random() < .85 ? boy() : girl();
  for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, d = i % 4 < 2 ? 1 : -1, x = s * (w - hash(i * 3) * .7), z0 = d * (2 + hash(i) * 14), z1 = d * (26 + hash(i * 7) * 16); add(x, z0, d > 0 ? 0 : Math.PI, { ...walker('chh' + k, x, z1, x, z0), leg: 0, wait: hash(i * 5) * 4, look: who() }); if (i % 3 === 0) add(x - s * .55, z0 - .3, d > 0 ? 0 : Math.PI, { ...walker('chh' + k, x - s * .55, z1, x - s * .55, z0 - .3), wait: hash(i * 5) * 4 + .2, look: who() }); }
  for (let i = 0; i < 5; i++) { const s = i % 2 ? 1 : -1, z = -6 + i * 3; add(s * w, z, -s * 1.57, { look: i % 3 ? man() : lady(), move: i % 2 ? { k: 'talk1', every: 9 } : null }); add(s * (w - .1), z + .8, s * .6, { look: who() }); } }); f.when = () => school(); return ['chh' + k, f]; }));
const back = k => at(k, 0, 0).h + Math.PI;
export function spots(spot) { NAMED.forEach((nm, k) => { if (!W.sites['nazar' + k]) return; spot({ ...at('nazar' + k, .1, 1), r: 1.5, label: 'Look for the camera', run() { act('examine', { face: back('nazar' + k), at: 3, len: 4.6, say: nm === 'Sadar' ? 'One camera is still here. Whether anybody looks at the other end is a different question.' : pick(['Two arms, two tin boxes, no camera. The pole still says police.', 'Eighty cameras were put up in the town. Here only the hook is left.', 'A crow has moved into the camera box. She sees everything.']) }); } }); }); }
