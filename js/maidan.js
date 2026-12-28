// Vilobi Maidan and Arya Kanya Chauraha after news photographs of 2024 to 2026. The old stand: cracked concrete steps, thick whitewashed pillars that narrow upwards and the bare iron
// frame of a roof that is gone, trees behind. The long arcade of the Memorial Hall: white arches, pale blue piers outside, white glass doors and yellow lattice inside, people sitting
// on the floor for a dharna. The crossing: a round island in dark tiles with a steel railing and a square pillar in grey mosaic, broken earth around it, a fruit seller under an
// umbrella. Guesses: where on the ground the stand is, the side of the hall that has the arcade, the top of the pillar, the size of the island. Banners carry no party or slogan of a party.
import * as THREE from 'three';
import { G } from './sim.js';
import { act } from './acts.js';
import { rod } from './chowks.js';
import { archWall } from './sarkar.js';
import { at, crew, walker, man, lady, any } from './jagah.js';
import { leafyTree } from './trees.js';
import { hash, pick, TAU } from './util.js';
const say = t => G.hooks.toast(t);

/* ---------- the stand ---------- */
const N = 5, UP = .42, D = .95, L = 25, Z0 = 2.4; // front edge of the first step
const zs = i => Z0 - i * D, durrie = (b, x, y, z, w, d) => { const n = Math.round(w / .16); for (let i = 0; i < n; i++) b.box(w / n, .02, d, x - w / 2 + (i + .5) * w / n, y, z, i % 2 ? '#a3222a' : '#221c1e'); };
export function vilobi(b, sign) {
  b.framed = true; const C = ['#b9b2a2', '#ada697', '#c1baab'], PW = '#e4e0d4'; b.of('soil', () => b.box(34, .03, 14, 0, 0, 5, '#a8946f'));
  b.of('cement', () => { for (let i = 0; i < N; i++) { const d = i === N - 1 ? 2.1 : D; b.box(L, UP + .04, d, 0, UP * i - .04, zs(i) - d / 2, C[i % 3]); /* only the riser: a taller box would leave a hidden wall */ b.box(L + .04, .07, .12, 0, UP * (i + 1) - .08, zs(i) + .02, '#cbc5b6', { bottom: true }); } for (const s of [-1, 1]) for (let i = 0; i < N; i++) b.box(.5, UP * (i + 1) + .5, D + .02, s * (L / 2 + .25), 0, zs(i) - D / 2, '#a39c8c'); });
  for (let i = 0; i < 46; i++) { const k = hash(i) * N | 0, x = (hash(i * 3) - .5) * (L - 1), l = .15 + hash(i * 5) * .4; b.box(l, .015, .02, x, UP * k + hash(i * 7) * .3, zs(k) + .055, '#5a5348', { rz: (hash(i * 11) - .5) * 1.6 }); } // cracks in the plaster
  // pillars and the bare frame
  const zp = zs(3) - .5, yp = UP * 4; for (const x of [-10, -6, -2, 2, 6, 10]) { b.of('oldwall', () => b.box(.95, 3.5, .95, x, yp, zp, PW, { tx: .72, tz: .72 })); b.box(.74, .12, .74, x, yp + 3.5, zp, '#c9c4b6'); const I = '#3a2f2a', y = yp + 3.4; rod(b, [x, y, zp + 3.6], [x, y + .5, zp], .05, I, 4); rod(b, [x, y + .5, zp], [x, y + .1, zp - 2.2], .05, I, 4); rod(b, [x, y - .7, zp + .3], [x, y + .08, zp + 2.6], .04, I, 4); for (const u of [.9, 1.8, 2.7]) rod(b, [x, y + .5 - u * .139, zp + u], [x, y - .7 + (u - .3) * .34, zp + u], .025, I, 4); }
  for (const [z, y] of [[3.6, 3.42], [1.8, 3.66], [0, 3.92], [-2.2, 3.52]]) rod(b, [-10.8, yp + y, zp + z], [10.8, yp + y, zp + z], .04, '#4a3c34', 4); rod(b, [-9.6, yp + 2.4, zp + .4], [10, yp + 2.55, zp + .4], .03, '#2f3a34', 4);
  // a thin wall behind, trees, banner tied between two pillars, carpet, loudspeaker
  b.of('oldwall', () => b.box(L, 1, .2, 0, UP * N, zs(4) - 2.05, '#b9b2a2')); for (const [x, s] of [[-12, 8.4], [-7, 9.2], [-2.4, 8.6], [3, 9.4], [8, 8.4], [12.6, 8.9]]) leafyTree(b, x, 0, -7.6 - hash(x) * 2, s, 5, 0, x * 5 + 70, .85); b.at2(-4, 0, zp + .62, 0, () => { b.box(3.9, 1.35, .03, 0, yp + 1.8, 0, '#b3202a'); }); sign('dharna', -4, yp + 1.84, zp + .65, 3.8, 0, 1.26); for (const x of [-6, -2]) rod(b, [x, yp + 3.1, zp + .5], [x + (x < -4 ? .05 : -.05), yp + 3.1, zp + .62], .012, '#d9d4c4', 3);
  durrie(b, -1, .035, 4.8, 13, 4.2); for (const x of [-8, 5.6]) { rod(b, [x, 0, 5.4], [x, 2.6, 5.4], .03, '#23262a', 5); b.at2(x, 2.5, 5.45, 0, () => b.geo(new THREE.ConeGeometry(.26, .5, 12, 1, true).rotateX(-Math.PI / 2), '#c9cdd0', { x: 0, y: 0, z: .2 })); } b.cyl(.13, .13, .04, 1.4, .03, 7.6, '#23262a', { seg: 10 }); rod(b, [1.4, .05, 7.6], [1.4, 1.35, 7.6], .014, '#23262a', 5); b.geo(new THREE.SphereGeometry(.05, 7, 5), '#17181a', { x: 1.4, y: 1.4, z: 7.56 });
  b.of('plastic', () => { b.cyl(.2, .26, .5, 7.2, .03, 4.4, '#e8842a', { seg: 12 }); }); for (let i = 0; i < 40; i++) b.box(.12 + hash(i) * .1, .006, .09, (hash(i * 3) - .5) * 26, .04, 3 + hash(i * 7) * 8, ['#c9bfa8', '#8a7a5a', '#e6e2d6'][i % 3], { ry: i });
}
const PX = [-10, -6, -2, 2, 6, 10];
vilobi.solids = [...PX.map(x => [x, zs(3) - .5, .95, .95, 6]), [0, zs(4) - 2.05, L, .3, 3.1], ...[-1, 1].map(s => [s * (L / 2 + .25), zs(2) - 1, .5, 5.6, 2.6]), ...[-12, -7, -2.4, 3, 8, 12.6].map(x => [x, -7.6 - hash(x) * 2, .8, .8, 4])];
vilobi.solids.push(...[1, 2, 3, 4].map(i => [0, (zs(i) + zs(N) - 1.1) / 2, L, zs(i) - zs(N) + 1.1, UP * i - .03])); // the inside of the stand
vilobi.floors = Array.from({ length: N }, (_, i) => { const d = i === N - 1 ? 2.1 : D; return [0, zs(i) - d / 2, L, d, UP * (i + 1), UP * (i + 1)]; }); vilobi.clear = [[0, 1, 36, 24]]; vilobi.r = 20;

/* ---------- the arcade of the Memorial Hall ---------- */
const BL = 31, F = .5, AZ = 3.6, BAY = 3.4, NB = 9; // body behind z = 0, veranda from 0 to AZ
export function baramda(b, sign) {
  b.framed = true; const W = '#f4f3ee', SKY = '#c4dde6'; b.of('plaster', () => { b.box(BL, 5, 4, 0, 0, -2, '#ad4a42'); b.box(BL + .1, 4.4, .12, 0, F, .03, W); }); b.of('marble', () => b.box(BL, F, AZ + .5, 0, 0, AZ / 2 + .2, '#cfcac0')); b.box(BL, .28, .4, 0, 0, AZ + .62, '#b9b2a6');
  b.of('plaster', () => b.box(BL, .2, AZ + .4, 0, 4.6, AZ / 2, '#ffffff', { bottom: true, glow: .5 })); b.of('cement', () => b.box(BL + .6, .3, AZ + 4.8, 0, 4.8, AZ / 2 - 2, '#c9c2b4')); b.box(BL + .7, .7, .2, 0, 4.7, AZ + .32, '#ddd5c4');
  b.of('plaster', () => { for (let i = 0; i < NB; i++) { const x = (i - (NB - 1) / 2) * BAY; archWall(b, x - BAY / 2, x + BAY / 2, 4.7, AZ + .2, .5, x, 1.2, 2.45, SKY, W); } for (const s of [-1, 1]) archWall2(b, s, W); });
  for (let i = 0; i <= NB; i++) { const x = (i - NB / 2) * BAY; for (const [y, h, d] of [[F, .35, .14], [2.2, .1, .1], [2.38, .1, .14]]) b.box(1.02, h, d, x, y, AZ + .22 + d / 2, '#f2f5f4', { bottom: true }); } for (const y of [4.1, 4.35]) b.box(BL, .1, .1, 0, y, AZ + .26, '#f2f5f4', { bottom: true });
  // white doors with nine panes a leaf and a round light over them, lattice panels between
  for (let i = 0; i < NB; i++) { const x = (i - (NB - 1) / 2) * BAY; if (i % 3 !== 1) { b.box(1.7, 2.9, .07, x, F, .1, '#e9e8e2'); for (const s of [-1, 1]) for (let u = 0; u < 2; u++) for (let v = 0; v < 5; v++) b.box(.3, .3, .02, x + s * (.24 + u * .36), F + 1.05 + v * .35, .15, '#7f97a0', { glow: .15 }); for (const s of [-1, 1]) b.box(.72, .72, .02, x + s * .42, F + .18, .15, '#dcdad2'); b.geo(new THREE.CircleGeometry(.8, 14, 0, Math.PI), '#8fa5ac', { x, y: F + 2.98, z: .11 }); for (let k = 1; k < 5; k++) { const a = k * Math.PI / 5; rod(b, [x, F + 2.98, .13], [x + Math.cos(a) * .8, F + 2.98 + Math.sin(a) * .8, .13], .02, W, 4); } b.box(.05, .16, .06, x + .08, F + 1, .18, '#c9a23a'); }
    else { b.box(1.2, 2.6, .05, x, F + .2, .1, '#8d7a4a'); for (let u = -3; u <= 3; u++) b.box(.04, 2.6, .03, x + u * .19, F + .2, .14, '#e3c25a'); for (let v = 0; v <= 13; v++) b.box(1.2, .04, .03, x, F + .2 + v * .2, .15, '#e3c25a'); } }
  for (const x of [-10, 0, 10]) { b.cyl(.02, .02, .55, x, 4.05, AZ / 2, '#d9d6cc', { seg: 5 }); for (let k = 0; k < 3; k++) b.at2(x, 4.05, AZ / 2, k * 2.094, () => b.box(1.1, .015, .14, .6, 0, 0, '#e6e2d6', { bottom: true })); }
  const mat = (x, z, w, d, c, e) => { for (let i = 0; i < w / .3; i++) b.box(.15, .012, d, x - w / 2 + .15 + i * .3, F, z, i % 2 ? c : e); }; mat(4, 2, 17, 2.7, '#d9c64a', '#7fae5a'); for (let i = 0; i < 9; i++) b.box(.3, .34, .18, -3.6 + i * 1.9, F + .01, 3.05, ['#23262a', '#5a3a6a', '#2f5f8a'][i % 3], { ry: hash(i) }); sign('dharna', 13.4, F + 2.4, .2, 2.6, 0, .9);
}
/** the round-headed way in at each end of the arcade */
function archWall2(b, s, W) { b.at2(s * (BL / 2 - .2), 0, AZ / 2, s * Math.PI / 2, () => archWall(b, -AZ / 2 + .1, AZ / 2 - .1, 4.6, .15, .3, 0, 1, 2.5, W)); }
baramda.solids = [[0, -2, BL, 4.1, 5], ...Array.from({ length: NB + 1 }, (_, i) => [(i - NB / 2) * BAY, AZ - .05, i % NB ? 1 : .6, .5, 4.7]), ...[-1, 1].flatMap(s => [[s * (BL / 2 - .2), .35, .3, .7, 4.6], [s * (BL / 2 - .2), AZ - .4, .3, .7, 4.6]])];
baramda.floors = [[0, AZ / 2 + .2, BL, AZ + .5, F, F], [0, AZ + .62, BL, .4, .28, .28]]; baramda.clear = [[0, 1.4, BL + 2, 10]]; baramda.r = 20;

/* ---------- the island of Arya Kanya Chauraha ---------- */
const R = 2.05;
export function aryachowk(b) {
  const n = 24, P = (r, a, y) => [Math.sin(a) * r, y, Math.cos(a) * r]; b.of('soil', () => { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 2.6 + hash(i) * 1.6; const X = Math.sin(a) * r, Z = Math.cos(a) * r, Q = .8 + hash(i * 3) * .9, m = 14, e = (k, f) => { const t = k / m * TAU; const q = Q * f * (.7 + .22 * Math.sin(t * 2 + i) + .14 * Math.sin(t * 3 + i * 2) + .12 * hash(i * 5 + k % m)); return [X + Math.cos(t) * q * 1.5, Z + Math.sin(t) * q]; }; for (const [f, c, d] of [[1.15, '#a59a86', 0], [.95, '#a8977a', .002], [.7, '#ab9470', .004]]) for (let k = 0; k < m; k++) { const [u, v] = e(k, f), [w, n] = e(k + 1, f); b.tri([X, .066 + i * .0004 + d, Z], [w, .066 + i * .0004 + d, n], [u, .066 + i * .0004 + d, v], c); } } }); b.of('cement', () => { for (let i = 0; i < 70; i++) { const a = i * 2.4, r = 2.3 + hash(i) * 2.2; b.box(.05 + hash(i * 3) * .1, .05, .07, Math.sin(a) * r, .07, Math.cos(a) * r, ['#a39a8a', '#8a8072', '#a5573f'][i % 3], { ry: i }); } });
  b.of('tile', () => { for (let i = 0; i < n; i++) { const a = i / n * TAU, e = (i + 1) / n * TAU; b.quad(P(R, a, 0), P(R, e, 0), P(R, e, .92), P(R, a, .92), i % 2 ? '#2b2c30' : '#34353a'); b.quad(P(R + .1, a, .9), P(R + .1, e, .9), P(R + .1, e, 1.02), P(R + .1, a, 1.02), '#77787c'); b.tri([0, 1.02, 0], P(R + .1, a, 1.02), P(R + .1, e, 1.02), '#8d8c8a'); } });
  for (let i = 0; i < n; i++) { const a = i / n * TAU, e = (i + 1) / n * TAU; if (i % 2 === 0) rod(b, P(R - .08, a, 1.02), P(R - .08, a, 1.66), .022, '#c9ced1', 5); for (const y of [1.24, 1.45, 1.66]) rod(b, P(R - .08, a, y), P(R - .08, e, y), y > 1.6 ? .026 : .015, '#c9ced1', 4); }
  const M = ['#8d8b86', '#7a7874', '#a09d96', '#6b6a67']; b.box(.78, 4.6, .78, 0, 1.02, 0, '#85837e'); for (let k = 0; k < 4; k++) b.at2(0, 0, 0, k * Math.PI / 2, () => { for (let i = 0; i < 6; i++) for (let j = 0; j < 34; j++) if (hash(i * 7 + j * 3 + k) < .62) b.box(.12, .125, .012, -.325 + i * .13, 1.04 + j * .135, .39, M[(i * 5 + j * 3 + k) % 4]); }); b.box(1.1, .16, 1.1, 0, 5.62, 0, '#c9c4b8'); b.box(.9, .5, .9, 0, 5.78, 0, '#8d8b86'); b.cyl(.05, .05, 1.1, 0, 6.28, 0, '#c9ced1', { seg: 6 }); for (const s of [-1, 1]) b.box(.7, .1, .3, s * .45, 7.3, 0, '#e8ecee', { glow: .6, bottom: true });
  // the seller at the foot of the island: grey umbrella, crates, fruit on a sack
  b.at2(1.4, 0, 2.6, .5, () => { b.cyl(.018, .018, 1.5, 0, .1, 0, '#3a3d40', { seg: 5 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, e = (i + 1) / 8 * TAU, q = t => [Math.cos(t) * .85, 1.35, Math.sin(t) * .85]; b.tri(q(e), q(a), [0, 1.66, 0], i % 2 ? '#5a5d62' : '#6a6d72'); b.tri(q(a), q(e), [0, 1.65, 0], '#4a4d52'); } b.of('sacks', () => b.box(1.2, .03, .8, .7, .07, .3, '#c9b48a')); for (let i = 0; i < 26; i++) b.geo(new THREE.SphereGeometry(.05, 6, 4), ['#5f8a2f', '#e8a52a', '#c4302a'][i / 9 | 0], { x: .3 + (i % 9) * .1, y: .13, z: .1 + (i / 9 | 0) * .2 }); b.of('plastic', () => { for (const [x, y] of [[-.9, .06], [-.9, .4], [-1.4, .06]]) { b.box(.46, .3, .34, x, y, .1, '#a3281e'); b.box(.38, .02, .26, x, y + .28, .1, '#3a1510'); } }); });
}
aryachowk.solids = [[0, 0, 3.9, 2.4, 1.1], [0, 0, 2.4, 3.9, 1.1], [0, 0, 3.2, 3.2, 1.1], [0, 0, .8, .8, 5.6], [1.6, 2.7, 2.2, .8, .6]]; aryachowk.clear = [[0, 0, 5, 5.6]]; aryachowk.r = 5;

export const FIXED = [['vilobi', vilobi, 846, -655, 0, 20], ['baramda', baramda, 791, -585.4, Math.PI, 20], ['aryachowk', aryachowk, 468.4, -527.4, .9, 5]];
export const PARKED = [['bike', 'vilobi', 15.6, 6, .4], ['scooter', 'vilobi', 16.6, 6.2, .5], ['bike', 'vilobi', 17.5, 6, .3], ['bike', 'baramda', -13, 6.4, .2], ['bike', 'baramda', -12, 6.5, .1], ['erick', 'baramda', 10, 7.6, 1.5]];
export const LIFE = {
  vilobi: () => crew('vilobi', add => {
    const seat = (i, x, e = {}) => add(x, zs(i) - .16, 0, { y: UP * i, pose: 1, lift: -.22, look: any(), ...e }); [[0, -5.4], [0, -4.2], [0, -2.9], [0, -.6], [0, .7], [0, 3.4], [1, -6.6], [1, -3.4], [1, -1.2], [1, 1.8], [1, 4.6], [2, -4.8], [2, -.2], [2, 3]].forEach(([i, x], k) => seat(i, x + hash(k) * .3, { move: k % 4 === 1 ? { k: 'talk1', every: 9, o: k } : k % 6 === 2 ? { k: 'drink', every: 21, o: k } : undefined }));
    for (const [x, z] of [[-5, 4.2], [-3.4, 5], [-1.6, 4.1], [.4, 5.2], [2.2, 4.4], [4, 5.4]]) add(x, z, Math.PI * (z > 4.8 ? .1 : -.05), { pose: 5, look: hash(x) < .6 ? lady() : man() }); add(1.4, 7.9, Math.PI, { look: man({ kind: 0, shirt: '#f4f2ec', pant: '#f4f2ec', hat: 0 }), move: { k: 'talk1', every: 5 } }); add(7.4, UP ? zs(3) + .1 : 0, 0, { y: UP * 3, look: man({ shirt: '#7fb0b8' }) }); add(12, 8, 0, { ...walker('vilobi', 13, 9, 7, 6) }); }),
  baramda: () => crew('baramda', add => { const Q = { y: F, pose: 5 }; for (let i = 0; i < 16; i++) add(-3.6 + (i / 2 | 0) * 1.55 + hash(i) * .4, i % 2 ? 1.3 : 2.5, -Math.PI / 2 + (hash(i * 3) - .5) * .4, { ...Q, look: i % 5 === 4 ? man({ kind: 0, shirt: '#e8ecee' }) : lady(i % 6 === 1 ? { shirt: '#f4f4f2' } : {}) }); add(-6.2, 1.9, Math.PI / 2, { y: F, look: man({ kind: 0, shirt: '#f6f4ee', pant: '#f6f4ee', hat: 0 }), move: { k: 'talk1', every: 5 } }); add(-7.6, 2.8, 1.8, { y: F, look: man({ kind: 0, shirt: '#8fb0c8' }) }); add(0, 7, 0, { ...walker('baramda', -12, 7.8, 13, 7) }); }),
  aryachowk: () => crew('aryachowk', add => { add(1.2, 2.5, .5, { pose: 5, look: man({ kind: 0, shirt: '#e9e2cc', hat: 3 }), move: { k: 'give', every: 9 } }); add(2.5, 3.7, -2.6, { look: lady(), move: { k: 'examine', every: 8 } }); }) };
export function spots(spot, eat, { heal, facing, pay, once }) {
  const face = (k, x, z) => facing(at(k, x, z));
  spot({ ...at('vilobi', 2.2, 2.9), r: 1.7, label: 'Sit down with the dharna', run() { const s = at('vilobi', 2.2, zs(0) - .16), u = at('vilobi', 2.2, 3); act('sit', { put: { x: s.x, z: s.z, h: s.h, lift: -.22, mode: 1 }, up: { x: u.x, z: u.z, lift: 0 }, len: 6, at: 4.5, run() { heal(15); say(pick(['Somebody passes water and roasted chana. Third day, and the officer is still in a meeting.', 'An old man counts on his fingers how many times the lane was promised.'])); } }); } });
  spot({ ...at('vilobi', .5, 7.7), r: 1.6, label: 'Speak at the microphone', run() { act('talk1', { face: face('vilobi', .5, 2), at: 3, len: 5.5, run() { if (once('bhashan', 240)) { pay(50); say('"Fix the drain before you fix the banner!" They clap, and a chai seller stuffs ₹50 of collection into your pocket.'); } else say('They have heard you. Now somebody else wants the microphone.'); } }); } });
  spot({ ...at('baramda', -5.2, 3), r: 1.7, y: F, label: 'Listen to the health workers', run() { act('talk1', { face: face('baramda', -6.2, 1.9), partner: 'talk1', at: 3, len: 5, say: 'Community health officers, seventeen demands, seven days on the floor. They got their agreement in September.' }); } });
  eat({ ...at('aryachowk', 2.3, 3.4), r: 1.5, look: at('aryachowk', 0, 0).h + Math.PI }, 'Eat a guava with salt', 10, 20, 'Hard, sour and salted. Health up.');
}
