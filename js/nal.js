// Small things that stand in the mohallas, after news photographs of 2026: the government hand pump in its round cement ring (near Lohia Bhawan, April), an iron pole that has
// leaned over a lane under its knot of cables (Kheri Town, February), and the ground where monkeys gather in the morning (Sankata Devi, April). The papers name the mohallas,
// not the houses, so the exact spots are guesses. Local metres, +z towards the lane, whose edge is about one metre from the middle of each drawing.
import * as THREE from 'three';
import { G } from './sim.js';
import { act } from './acts.js';
import { rod } from './chowks.js';
import { at, crew, walker, man, lady } from './jagah.js';
import { feed } from './animals.js';
import { hash, TAU } from './util.js';
const say = t => G.hooks.toast(t);

/* ---------- the hand pump: green casing, bare metal tank with its spout, orange head leaning back, long handle ---------- */
function pump(b, broken, seed) {
  const X = .28, C = '#b7b2a6', R = .86;
  b.of('cement', () => { b.cyl(R, R, .035, 0, 0, 0, '#a59f92', { seg: 26 }); for (let i = 0; i < 26; i++) { const a = (i + .5) / 26 * TAU; if (i === 19) continue; b.at2(Math.sin(a) * R, 0, Math.cos(a) * R, a, () => b.box(.225, .17 + hash(i + seed) * .012, .1, 0, 0, 0, C)); } b.at2(Math.sin(19.5 / 26 * TAU) * 1.25, 0, Math.cos(19.5 / 26 * TAU) * 1.25, 19.5 / 26 * TAU, () => { for (const s of [-1, 1]) b.box(.07, .1, .8, s * .13, 0, 0, C); }); });
  for (let i = 0; i < 9; i++) { const r = .1 + hash(i + seed) * .2; b.cyl(r, r, .004, -.25 + hash(i * 3 + seed) * .55 - .15, .035 + i * .0006, -.35 + hash(i * 5 + seed) * .7, broken ? '#a08a6c' : ['#6f6a60', '#7a6f5e', '#8f6a42'][i % 3], { seg: 10 }); }
  b.of('metal', () => {
    b.cyl(.1, .09, .16, X, .03, 0, '#bdb9ad', { seg: 14 }); b.cyl(.085, .085, .48, X, .17, 0, broken ? '#4d7a58' : '#1f9a55', { seg: 14 }); b.box(.3, .02, .26, X, .65, 0, '#a9a89f', { bottom: true }); b.box(.3, .02, .26, X, .675, 0, '#a9a89f'); b.cyl(.095, .095, .2, X, .69, 0, '#c9c5bb', { seg: 14 });
    rod(b, [X - .08, .77, 0], [X - .32, .79, 0], .028, '#b9b5aa', 8); rod(b, [X - .32, .8, 0], [X - .32, .64, 0], .028, '#8f8b80', 8); b.box(.34, .025, .28, X, .89, 0, '#a9a89f', { bottom: true }); for (const s of [-1, 1]) for (const t of [-1, 1]) for (const y of [.63, .87]) b.cyl(.012, .012, .07, X + s * .13, y, t * .11, '#6b665c', { seg: 5 });
    // the head is a steel box whose sides lean back over the spout
    const O = broken ? '#b8613a' : '#e2582a', A = [[X - .13, .915], [X + .15, .915], [X + .05, 1.44], [X - .24, 1.44]], z = .1, f = q => A.map(([x, y]) => [x, y, q]); b.quad(...f(z), O); b.quad(...f(-z).reverse(), O); for (let i = 0; i < 4; i++) { const p = A[i], q = A[(i + 1) % 4]; b.quad([p[0], p[1], -z], [q[0], q[1], -z], [q[0], q[1], z], [p[0], p[1], z], i === 2 ? '#c9502a' : O); }
    b.box(.33, .02, .23, X - .095, 1.44, 0, '#8d887c'); for (const s of [-1, 1]) { b.cyl(.026, .026, .02, X - .08, 1.27, s * .11, '#7a3a24', { seg: 8, rx: Math.PI / 2 }); for (let i = 0; i < 5; i++) b.box(.02 + hash(i + seed) * .05, .02 + hash(i * 3) * .03, .004, X - .1 + hash(i * 7 + seed) * .16, .95 + hash(i * 5 + seed) * .4, s * .102, '#c9c2b2'); }
    if (broken) { rod(b, [X - .17, 1.26, 0], [X - .34, 1.2, 0], .018, '#5f574c', 6); rod(b, [-1.25, .03, -.55], [-.3, .03, -1.02], .017, '#5a4a3c', 6); } else { rod(b, [X - .1, 1.3, 0], [X - .55, 1.16, 0], .022, '#c9502a', 6); rod(b, [X - .5, 1.175, 0], [X - 1.3, .92, 0], .019, '#57534c', 6); rod(b, [X - 1.28, .926, 0], [X - 1.44, .885, 0], .024, '#8d8a82', 6); }
  });
  // dead leaves along the ring, a few green ones; weeds and rubbish round a pump nobody uses
  for (let i = 0; i < 60; i++) { const a = hash(i + seed) * TAU, r = .62 + hash(i * 3) * .18; b.box(.03 + hash(i) * .03, .006, .02, Math.sin(a) * r, .037, Math.cos(a) * r, ['#4a3a2a', '#5f4a34', '#6b4a2f', '#3a2f24'][i % 4], { ry: hash(i * 7) * 6 }); } for (let i = 0; i < 5; i++) b.box(.07, .008, .05, -.6 + hash(i * 3 + seed) * 1.2, .04, -.5 + hash(i * 5 + seed), '#6fae3a', { ry: i });
  if (broken) { for (let i = 0; i < 60; i++) { const a = hash(i * 9 + seed) * TAU, r = .94 + hash(i * 5) * .24, x = Math.sin(a) * r, z = Math.cos(a) * r, h = .12 + hash(i * 3) * .26, c = ['#4f7a3a', '#6a8a3f', '#3f6a30'][i % 3]; b.tri([x - .03, 0, z], [x + .03, 0, z], [x + (hash(i) - .5) * .16, h, z + (hash(i * 2) - .5) * .16], c); b.tri([x + .03, 0, z], [x - .03, 0, z], [x + (hash(i) - .5) * .16, h, z + (hash(i * 2) - .5) * .16], c); } b.of('plastic', () => { b.box(.24, .05, .18, .1, .04, .4, '#2f74b8', { ry: .5 }); b.box(.16, .03, .12, -.3, .04, -.4, '#e8e2d4', { ry: 1.2 }); }); }
  else { b.cyl(.12, .15, .27, X - .32, .04, 0, '#2f6fb0', { seg: 14 }); b.cyl(.135, .135, .01, X - .32, .27, 0, '#8fb4c4', { seg: 14 }); }
}
/** the wooden cart left behind the pump: blue boards with a yellow edge on four cycle wheels */
function thela(b, x, z, ry) {
  b.at2(x, 0, z, ry, () => { b.of('wood', () => { b.box(1.8, .09, 1, 0, .72, 0, '#24405c', { bottom: true }); b.box(1.82, .035, 1.02, 0, .69, 0, '#d8b02a', { bottom: true }); for (const s of [-1, 1]) for (const t of [-1, 1]) b.box(.06, 1.35, .06, s * .84, .8, t * .44, t > 0 ? '#d8b02a' : '#24405c'); b.box(1.84, .05, 1.06, 0, 2.12, 0, '#2f4f6a', { bottom: true }); }); b.bulb(0, 1.85, 0);
    for (const s of [-.52, .52]) for (const t of [-.44, .44]) { b.geo(new THREE.TorusGeometry(.32, .022, 5, 22), '#232527', { x: s, y: .34, z: t }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; rod(b, [s, .34, t], [s + Math.cos(a) * .31, .34 + Math.sin(a) * .31, t], .005, '#8d9498', 3); } } for (const t of [-.44, .44]) { rod(b, [-.52, .34, t], [.52, .34, t], .018, '#2f5f7a', 5); for (const s of [-.52, .52]) rod(b, [s, .34, t], [s, .7, t], .018, '#2f5f7a', 5); } });
}

/* ---------- the iron pole that leans over the lane under its knot of cables ---------- */
/** where a cable can be tied: along, height of the wall, across. The far ones first, then a 0, then the houses beside the pole */
const WALLS = [[[-26, 7.2, -1.8], [-24, 7.2, -1.1], [-22, 7.2, -2.4], [-18, 7.2, 9.9], [16, 7.2, -1.4], [18, 7.2, -1.3], [20, 7.2, -1.3], [22, 7.2, -1.3], 0, [-14, 4, -0.4], [-14, 7.2, 8.6], [-12, 4, -0.4], [-10, 4, -0.4], [-10, 7.2, 9.3], [-8, 4, -0.4], [-8, 7.2, 9.2], [10, 3.8, 8.8], [12, 3.8, 8.8]], [[-18, 9, -0.7], [-16, 9, -0.7], [-20, 7.2, 8.8], [-18, 7.2, 8.8], [16, 6.4, -0.4], [20, 4.2, -0.4], [22, 4.2, -0.4], [22, 4.2, 6.6], 0, [-14, 9, -0.7], [-12, 9, -0.7], [-8, 4.2, -0.8], [-6, 4.2, -1], [-4, 4.2, -1], [-4, 4.2, 8.7], [-2, 4.2, 8.8], [0, 4.2, 8.8], [2, 7.2, -1.8]], [[-18, 7.2, -1], [-16, 7.2, -1], [-26, 6.4, 7.0], [-24, 6.4, 7.0], [16, 9, -1], [18, 9, -1], [20, 9, -1], [16, 7.6, 7.0], 0, [-14, 7.2, -1], [-12, 7.2, -1], [-10, 4, -0.7], [-8, 7.8, 7.2], [-6, 7.8, 7.2], [-2, 7.8, 7.0], [4, 7.8, 9], [8, 7.8, 9], [14, 9, -1]], [[-26, 7.8, 6.6], [-24, 7.8, 6.6], [-22, 7.2, 7.8], [-20, 7.2, 8.0], [16, 7.8, -2.2], [18, 7.8, -2.0], [20, 7.8, -2.5], [24, 7.2, 8.7], 0, [-14, 4.2, 8.0], [-12, 4.2, 8.6], [-8, 7.6, -0.7], [-6, 7.6, -0.7], [-2, 7.6, -2.2], [4, 9, 6.9], [6, 7.8, -1], [6, 9, 7.0], [8, 7.8, -1.1]], [[-26, 7.6, -0.4], [-24, 7.6, -0.4], [-22, 7.6, -0.4], [-20, 7.6, -0.4], [20, 9, -1], [22, 9, -1.1], [24, 9, -1.1], [16, 7.2, 8.6], 0, [-14, 7.2, 9], [-12, 7.2, 8.8], [-8, 4.2, -0.4], [-8, 6.8, 8.8], [-6, 4.2, -0.4], [-6, 6.8, 8.6], [-4, 4.2, -0.4], [-4, 6.8, 8.2], [-2, 4.2, -0.4]]];
function pole(b, seed, walls) {
  const H = 8.6, tx = -.7, tz = 3.1, P = t => [tx * t, H * t, tz * t], BK = '#2b2624', r = i => hash(i * 1.7 + seed);
  b.of('metal', () => { for (let i = 0; i < 6; i++) { const w = .085 - i * .006; rod(b, P(i / 6), P((i + 1) / 6), w, ['#4a362c', '#54402f', '#463229'][i % 3], 7); } for (const t of [.42, .6, .78]) { const p = P(t); b.cyl(.1, .1, .07, p[0], p[1], p[2], '#6a5a50', { seg: 8 }); } });
  b.of('cement', () => { b.cyl(.42, .34, .16, 0, 0, -.02, '#9a9488', { seg: 9 }); }); for (let i = 0; i < 6; i++) b.box(.16 + r(i) * .1, .1, .14, -.5 + r(i * 3), .0, -.4 + r(i * 5) * .6, '#8f887a', { ry: r(i) * 3 });
  // cross arms with brown insulators, an old street light
  const arm = (t, L, n) => { const p = P(t); rod(b, [p[0] - L, p[1], p[2] - .1], [p[0] + L, p[1] + .08, p[2] + .1], .028, '#5a4438', 5); for (let i = 0; i < n; i++) { const u = -L + (i + .5) * 2 * L / n; b.cyl(.05, .065, .12, p[0] + u, p[1] + .05, p[2], '#6b3f2c', { seg: 8 }); b.cyl(.06, .03, .05, p[0] + u, p[1] + .17, p[2], '#3f2a22', { seg: 8 }); } }; arm(.95, .55, 4); arm(.84, .42, 3); arm(.74, .3, 2); { const p = P(.68); rod(b, p, [p[0] + .9, p[1] + .22, p[2] + .5], .024, '#6b665c', 5); b.box(.5, .07, .16, p[0] + 1.1, p[1] + .19, p[2] + .6, '#c9cdcf', { ry: -.5, bottom: true }); }
  const cable = (p, q, sag, w, n = 7, c = BK) => { let a = p; for (let k = 1; k <= n; k++) { const t = k / n, d = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - Math.sin(t * Math.PI) * sag, p[2] + (q[2] - p[2]) * t]; rod(b, a, d, w, c, 3); a = d; } };
  // thick runs along the lane, thin ones to the houses on both sides, loops and loose ends round the head
  const cut = walls.indexOf(0); walls.slice(0, cut).forEach(([x, h, z], i) => cable(P(.97 - i * .03), [x, h - .4 - r(i) * .5, z], .5 + r(i + 3) * .7, i % 4 < 2 ? .02 : .011, 9));
  walls.slice(cut + 1).forEach(([x, h, z], i) => { for (let k = 0; k < 2; k++) cable(P(.7 + r(i * 2 + k + 30) * .24), [x + k * .7, h - .5 - r(i + k * 7 + 40) * 1.1, z], .25 + r(i + k + 50) * .6, .008 + r(i + k) * .005, 6, (i + k) % 5 === 3 ? '#4a4f55' : BK); });
  for (let i = 0; i < 9; i++) { const p = P(.66 + r(i + 60) * .28); b.geo(new THREE.TorusGeometry(.16 + r(i + 61) * .24, .008 + r(i) * .007, 4, 20), BK, { x: p[0] + (r(i + 62) - .3) * .7, y: p[1] + (r(i + 63) - .5) * .4, z: p[2] + (r(i + 64) - .4) * .6, rx: r(i + 65) * 2, ry: r(i + 66) * 3 }); }
  for (let i = 0; i < 16; i++) { const p = P(.62 + r(i + 70) * .33), q = P(.6 + r(i + 80) * .35); cable([p[0] + (r(i) - .5) * .8, p[1], p[2] + (r(i + 5) - .5) * .8], [q[0] + (r(i + 7) - .5) * 1.1, q[1], q[2] + (r(i + 8) - .5) * 1.1], .3 + r(i + 90) * .7, .007, 5); }
  for (let i = 0; i < 5; i++) { const p = P(.8 - i * .02), q = P(.3 + r(i + 95) * .12); cable([p[0] + .08 + i * .04, p[1], p[2] + .05], [q[0] + .1 + i * .07, q[1], q[2] + .16 + i * .05], -.05, .012, 5); }
}
const wells = [], P = (k, broken, cart) => { const D = b => { pump(b, broken, k * 3.7); if (cart) thela(b, 2.3, -.35, .04); }; D.solids = [[.1, 0, .62, .34, 1.4], ...(cart ? [[2.3, -.35, 1.85, 1.05, 2.1]] : [])]; D.clear = [cart ? [1.05, 0, 4.6, 2] : [0, 0, 2.1, 2]]; D.r = 3; wells.push([`nal${k}`, broken]); return D; };
const K = k => { const D = b => pole(b, k * 5.3, WALLS[k - 1]); D.solids = [[0, 0, .3, .3, 2.2]]; D.clear = [[0, 0, 1.1, 1.1]]; D.r = 3; return D; };

export const FIXED = [
  ['nal1', P(1, false, true), -18.4, -444.3, .31, 3], ['nal2', P(2, false), 842.6, 959.6, -2.54, 3], ['nal3', P(3, false, true), 165.3, -1242.7, .82, 3], ['nal4', P(4, false), 304.7, 267.7, .83, 3], ['nal5', P(5, true), -331.4, -561.9, 2.58, 3], ['nal6', P(6, true), 1519.5, -840.2, .9, 3], ['nal7', P(7, false), 793.4, 1086.7, 2.98, 3], ['nal8', P(8, true), 1236, 674.4, -.65, 3],
  ['khamba1', K(1), 1037.3, 1023.1, -2.71, 3], ['khamba2', K(2), -290.9, 448.8, 1, 3], ['khamba3', K(3), 386.8, 474.8, .83, 3], ['khamba4', K(4), 285.9, -243.2, -.64, 3], ['khamba5', K(5), 1437.1, -778.1, -2.17, 3]];

const water = (k, i) => () => crew(k, add => { add(.35, -.62, 0, { look: i % 2 ? man() : lady(), move: { k: 'lift', every: 5, o: { h: 1 } } }); add(-1.55, -.35, 1.5, { look: i % 2 ? lady() : man({ shirt: '#4a6a8a' }) }); if (i % 2) add(0, 2.4, 0, { ...walker(k, 9, 2.6, -9, 2.7), look: lady() }); });
export const LIFE = { nal1: water('nal1', 0), nal2: water('nal2', 1), nal3: water('nal3', 0), nal4: water('nal4', 1), nal7: water('nal7', 1), khamba1: () => crew('khamba1', add => add(-3, 1.3, .2, { look: man() })), khamba4: () => crew('khamba4', add => { add(1.6, 1.4, -.4, { look: man() }); add(2.3, 1.6, -1.6, { look: man() }); }) };

export function spots(spot, eat, { heal, once }) {
  for (const [k, broken] of wells) { const s = at(k, -.3, .9), face = at(k, 0, 0).h + Math.PI; spot({ ...s, r: 1.7, label: broken ? 'Try the hand pump' : 'Drink from the hand pump', run() { act(broken ? 'lower' : 'drink', { face, at: broken ? 2 : 4.4, run() { if (broken) return say('It coughs, but no water comes. This pump has been out of order for months.'); heal(15); say('You work the long handle and drink from your palm. Cold water. Health up.'); } }); } }); }
  for (const [k, x] of [['nal1', 5], ['khamba1', -4], ['nal2', -5], ['khamba3', 5], ['khamba2', 5], ['nal3', 5]]) { const s = at(k, x, 3.4); spot({ ...s, r: 5, label: 'Throw chana to the monkeys, ₹10', run() { if (G.money < 10) return say('You need ₹10'); G.money -= 10; act('give', { at: 1.2, run() { const p = G.player, n = feed(G.cows, p.x + Math.sin(p.h) * 1.8, p.z + Math.cos(p.h) * 1.8); if (n && once('bandar', 240)) heal(5); say(n ? 'They come running from both sides of the lane. Stand still and keep your bag closed.' : 'No monkeys here just now. The chana stays for the pigeons.'); } }); } }); }
}
