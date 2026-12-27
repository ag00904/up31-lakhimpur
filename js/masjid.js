// The mosques of the town, each with a hall one can walk into. From photographs: the prayer hall of Kachehri Masjid (April 2021: bare cement walls, a raw brick
// pillar, brown curtains in the doorways, woven mats in red and olive) and the pink arcade under a white slab with fans on the piers, seen at Rahmali Shah Masjid
// in Kheri town (February 2026) and used here for Rifaqati Masjid. Names and places are from the open map and newspaper lists; all other looks are guesses.
// Local metres, +z towards the street, z = 7.3 the wall at the street.
import * as THREE from 'three';
import { act } from './acts.js';
import { G } from './sim.js';
import { at, crew, man, walker } from './jagah.js';
import { arch, bars, chair, fan, sized } from './dham.js';
import { lathe, onion, kalash } from './mandirs.js';
import { hash, pick, TAU } from './util.js';
const say = t => G.hooks.toast(t);

/** woven plastic mats, a row for each line of people, with a band and rows of small shapes */
function mats(b, w, z0, z1, y) { const R = [['#a5432f', '#d8b65a'], ['#7d8a45', '#39422a'], ['#9c3a34', '#cfa84c'], ['#8c9650', '#2f3a2c']], d = 1.25; let i = 0; for (let z = z0; z + d <= z1 + .1; z += d, i++) { const [c, e] = R[i % 4]; b.of('cloth', () => b.box(w, .012, d - .05, 0, y, z + d / 2, c)); for (const q of [.12, d - .2]) b.box(w - .1, .004, .05, 0, y + .012, z + q, e); const n = Math.floor(w / .62); for (let k = 0; k < n; k++) { const x = -w / 2 + (k + .5) * w / n; b.geo(new THREE.CircleGeometry(.2, 4).rotateX(-Math.PI / 2), e, { x, y: y + .017, z: z + d * .5 }); b.geo(new THREE.CircleGeometry(.11, 4).rotateX(-Math.PI / 2), c, { x, y: y + .02, z: z + d * .5 }); b.box(.05, .004, .5, x + w / n / 2, y + .014, z + d * .48, e); } } }
/** what stands in every hall: niche, steps for the sermon, clocks with the times, book shelf, fans, lamps */
export function inside(b, w, zb, zf, Y, H, { tile = '#2f8a6a', wall = '#eef0ea' } = {}) {
  mats(b, w - .7, zb + .5, zf - .4, Y); const z = zb + .02; b.of('tile', () => b.box(3, 3, .06, 0, Y, z, tile)); arch(b, 0, Y, z + .12, 1.5, 2.4, '#f2efe4', { kind: 'point', band: .3, t: .08 }); lathe(b, 0, Y, z - .02, [[.75, 0], [.75, 1.7], [.5, 2.15], [.1, 2.4]], 12, wall); for (const s of [-1, 1]) b.cyl(.07, .07, 2.1, s * 1.18, Y, z + .16, '#d9b04a', { seg: 9 }); b.box(3.1, .1, .16, 0, Y + 3, z + .06, '#d9b04a');
  for (let i = 0; i < 3; i++) b.box(.9, .26 * (i + 1), .34, 2.2, Y, z + 1.2 - i * .34, '#7a5230'); b.box(.05, .7, 1, 1.75, Y + .4, z + .6, '#5e3d22'); b.box(.9, .9, .06, 2.2, Y + .78, z + .16, '#5e3d22');
  b.box(1.5, 1, .05, -2.7, Y + 1.7, z + .04, '#f7f7f2'); b.box(1.56, .1, .06, -2.7, Y + 2.7, z + .05, tile); for (let i = 0; i < 6; i++) { const x = -3.2 + (i % 3) * .5, y = Y + 2.45 - (i / 3 | 0) * .46; b.geo(new THREE.CylinderGeometry(.17, .17, .03, 16).rotateX(Math.PI / 2), '#24303a', { x, y, z: z + .08 }); b.geo(new THREE.CylinderGeometry(.15, .15, .035, 16).rotateX(Math.PI / 2), '#ffffff', { x, y, z: z + .083 }); for (const [l, a] of [[.08, i], [.12, i * 2.3]]) b.geo(new THREE.BoxGeometry(.014, l, .006).translate(0, l / 2, 0), '#17181a', { x, y, z: z + .104, rz: -a }); }
  b.box(1.4, .05, .3, -4.4, Y + 1.5, z + .16, '#7a5230'); for (let i = 0; i < 9; i++) b.box(.1, .26 + hash(i) * .06, .2, -5 + i * .14, Y + 1.55, z + .16, ['#1e5b34', '#7a1f1c', '#2f4a7a', '#b58a2c'][i % 4]); for (const x of [-w * .28, w * .28]) for (const q of [.35, .72]) fan(b, x, Y + H - .5, zb + (zf - zb) * q); for (const x of [-w * .3, 0, w * .3]) b.box(1.1, .05, .06, x, Y + H - .5, z + .06, '#ffffff', { glow: .9 }); for (const s of [-1, 1]) b.box(.03, .5, .3, s * (w / 2 - .28), Y + 2.4, zb + 2, '#26282b');
}
/** taps to wash, a line of stone seats in front of them */
export const taps = (b, x, z, n) => { b.box(.5, 1, n * .8, x - .25, 0, z, '#cfd6d2'); b.box(.62, .06, n * .8 + .1, x - .25, 1, z, '#8fb4b8'); b.box(.4, .1, n * .8, x + .3, .3, z, '#7f9a9c'); for (let i = 0; i < n; i++) { const Z = z + (i - (n - 1) / 2) * .8; b.box(.16, .04, .04, x + .06, .75, Z, '#b9bfc3'); b.cyl(.02, .02, .08, x + .13, .68, Z, '#b9bfc3', { seg: 6 }); b.cyl(.17, .19, .36, x + .85, .3, Z, '#d9d5c8', { seg: 12 }); } };
export const shoes = (b, x, z, n) => { for (let i = 0; i < n; i++) for (const q of [0, .11]) b.box(.09, .05, .25, x + i * .34 + q + hash(i) * .08, .3, z + hash(i * 3) * .16, ['#2a2320', '#6b4a30', '#1f3a5a', '#7a7a78'][i % 4], { ry: hash(i) - .5 }); };
/** wall at the street with a gate and the name */
const street = (b, sign, w, W, T, key) => { for (const s of [-1, 1]) { b.box((w - .6) / 2, 1.5, .24, s * (w / 4 + 1.45), .1, 7.3, W); b.box((w - .6) / 2 + .1, .12, .34, s * (w / 4 + 1.45), 1.6, 7.3, T); b.box(.6, 3.2, .6, s * 1.6, .1, 7.3, T); b.at2(s * 1.28, .1, 7.2, s * 1.9, () => bars(b, 1.2, 1.9, s * .6, 0, 0, T)); } b.box(3.9, .8, .4, 0, 3.1, 7.3, T, { bottom: true }); sign(key, 0, 3.14, 7.54, 3.7, 0, .72); };
export const minar = (b, x, z, tall, W, T, D, D2, s = 1) => { lathe(b, x, 0, z, [[.85 * s, 0], [.8 * s, 1], [.66 * s, 1.1], [.62 * s, tall * .64]], 8, W); for (const t of [.36, .64, 1]) b.cyl(.95 * s, .95 * s, .26, x, tall * t, z, T, { seg: 10 }); b.cyl(.5 * s, .46 * s, tall * .36, x, tall * .64, z, W, { seg: 8 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; b.cyl(.05, .05, 1, x + Math.cos(a) * .5 * s, tall + .26, z + Math.sin(a) * .5 * s, W, { seg: 4 }); } onion(b, x, tall + 1.25, z, .6 * s, D, D2, 10); kalash(b, x, tall + 2.1, z, .5); for (const q of [-1, 1]) b.geo(new THREE.CylinderGeometry(.28, .07, .55, 10, 1, true).rotateX(Math.PI / 2), '#9aa0a4', { x: x + q * .3, y: tall * .64 + .6, z: z + .8 * s }); };
const hall = (b, w, H, zb, zf, W, inner, Y = .3) => { const d = zf - zb, z = (zb + zf) / 2; for (const s of [-1, 1]) { b.box(.3, H, d, s * (w / 2 - .15), Y, z, W); b.box(.03, H, d - .1, s * (w / 2 - .31), Y, z, inner); } b.box(w, H, .3, 0, Y, zb - .15, W); b.box(w - .6, H, .02, 0, Y, zb + .01, inner); b.box(w, .3, d + .3, 0, Y + H, z - .15, W, { bottom: true }); };

export function masjid(b, sign, o) {
  b.framed = true; const { W = '#f4f5ee', D = '#2f8a5f', T = '#2f8a5f', key, tall = 12, pale = '#dff0e6', w = 13, onions = [2.1, 1.25] } = o; b.of('marble', () => b.box(w + 3, .3, 15, 0, 0, 0, '#d8d3c4')); hall(b, w, 4.7, -6.7, .7, W, '#f3f4ee');
  const P = [[-5.1, 1.7, 3.2], [-2.7, 1.7, 3.2], [0, 2.1, 4], [2.7, 1.7, 3.2], [5.1, 1.7, 3.2]]; for (const [x, a, h] of P) { arch(b, x, .3, .76, a, h, T, { kind: 'scallop', band: .24, t: .1 }); if (x) b.box(1.7, .5, .06, x, 4.1, .74, pale); } for (const x of [-6.2, -3.9, -1.45, 1.45, 3.9, 6.2]) b.box(x * x > 30 ? .6 : .7, 4.7, .34, x, .3, .55, W); for (const [x, a, h] of P) b.box(a + .5, 4.7 - h, .3, x, .3 + h, .5, W);
  b.box(w + .6, .35, 8, 0, 5.3, -3, T, { bottom: true }); for (let i = 0; i < 17; i++) arch(b, -w / 2 + (i + .5) * w / 17, 5.65, .95, w / 17 * .62, .85, W, { kind: 'point', t: .06, dark: pale }); b.box(w, 1.05, .2, 0, 5.65, .8, W);
  const dome = (x, R) => { b.cyl(R * .92, R * .92, .9, x, 5.6, -3, W, { seg: 14 }); b.cyl(R * 1.02, R * 1.02, .14, x, 6.4, -3, T, { seg: 14 }); onion(b, x, 6.5, -3, R, D, o.D2 || D, 18); kalash(b, x, 6.5 + R * 1.45, -3, .7); }; dome(0, onions[0]); for (const s of [-1, 1]) dome(s * w / 3, onions[1]);
  for (const s of [-1, 1]) minar(b, s * (w / 2 + .5), 1, tall, W, T, D, o.D2 || D); inside(b, w - .6, -6.7, .6, .3, 4.7, { tile: T }); taps(b, -6.9, 4.7, 5); shoes(b, 2.4, 1.5, 7); street(b, sign, w, W, T, key);
}
const gate = [[-4.7, 7.3, 6.2, .3, 1.6], [4.7, 7.3, 6.2, .3, 1.6]], shellOf = (w, h) => [[-w / 2 + .15, -3, .3, 7.4, h], [w / 2 - .15, -3, .3, 7.4, h], [0, -6.85, w, .3, h], [2.2, -5.9, 1, 1.2, 1.3, .2]];
masjid.solids = [...shellOf(13, 6), ...[-6.2, -3.9, -1.45, 1.45, 3.9, 6.2].map(x => [x, .6, .7, .4, 6]), [-7, 1, 1.5, 1.5, 12], [7, 1, 1.5, 1.5, 12], [-7.15, 4.7, .6, 4, 1.1], ...gate]; masjid.clear = [[0, 0, 16.5, 15.4]]; masjid.floors = [[0, 0, 16, 15, .3, .3]];

/** the pink arcade: wide round arches between slim piers, white slab, small arched windows at the left, a fan on every pier */
export function arcade(b, sign, o) {
  b.framed = true; const { key } = o, P = '#dc8fc4', P2 = '#c878b4', W = '#eef0ee', w = 14; b.of('marble', () => b.box(16, .3, 15, 0, 0, 0, '#d5cfc0')); hall(b, w, 4, -6.7, .7, P, '#e3a2ce'); b.box(w + 1, .22, 9.6, 0, 4.3, -2.9, W, { bottom: true }); b.box(w + 1.06, .3, .1, 0, 4.24, 1.9, W); b.box(w, .7, .24, 0, 4.52, .4, P); b.box(w + .1, .08, .4, 0, 5.2, .4, W);
  for (let i = 0; i < 5; i++) { const x = -4.7 + i * 2.35; arch(b, x, .3, .8, 1.95, 3.1, P, { band: .2, t: .34 }); b.box(1.95, .14, .1, x, 2.5, .7, W); b.cyl(.012, .012, .3, x, 3, .6, '#8a8a8a', { seg: 4 }); } b.box(w, 1, .3, 0, 3.3 + .02, .62, P); for (let i = 0; i <= 5; i++) { const x = -5.875 + i * 2.35; b.geo(new THREE.TorusGeometry(.2, .025, 5, 14), W, { x, y: 3.15, z: 1.12, rx: .35 }); b.geo(new THREE.CylinderGeometry(.19, .19, .05, 14).rotateX(Math.PI / 2 + .35), '#d5dad8', { x, y: 3.15, z: 1.1 }); b.box(.07, .07, .3, x, 3.05, .93, '#8a8f92'); }
  for (const s of [-1, 1]) { b.box(1.2, 3.2, .34, s * 6.4, .3, .6, P); for (const x of [6.15, 6.65]) arch(b, s * x, .9, .8, .36, 1.7, W, { t: .05, dark: '#5a3a5a' }); } inside(b, w - .6, -6.7, .5, .3, 4, { tile: P2, wall: '#f0cfe4' });
  for (const s of [-1, 1]) minar(b, s * 7.2, 1, 8.6, P, W, W, '#e9c3de', .72); for (const x of [-3.5, 3.5]) onion(b, x, 4.6, -3.2, 1.2, W, '#e9c3de', 18); b.cyl(1.75, 1.75, .5, 0, 4.5, -3.2, P, { seg: 18 }); onion(b, 0, 5, -3.2, 1.8, W, '#e9c3de', 20); kalash(b, 0, 7.6, -3.2, .7); taps(b, -7.1, 4.9, 5); shoes(b, 1, 1.4, 8); street(b, sign, 13, P, W, key);
}
arcade.solids = [...shellOf(14, 5), ...[0, 1, 2, 3, 4, 5].map(i => [-5.875 + i * 2.35, .6, .4, .5, 5]), [-6.4, .6, 1.2, .4, 5], [6.4, .6, 1.2, .4, 5], [-7.2, 1, 1.2, 1.2, 9], [7.2, 1, 1.2, 1.2, 9], [-7.35, 4.9, .6, 4, 1.1], ...gate]; arcade.clear = [[0, 0, 16.5, 15.4]]; arcade.floors = [[0, 0, 16, 15, .3, .3]];

/** Kachehri Masjid: a plain hall still without paint, one raw brick pillar, curtains in the doorways */
export function kachehri(b, sign) {
  b.framed = true; const C = '#b9b8a6', C2 = '#c9c8b4', w = 12; b.at2(0, 0, -7.6, 0, () => {
    b.of('cement', () => { b.box(14, .3, 15, 0, 0, 0, '#c2bcab'); hall(b, w, 3.6, -6.7, .7, C, C2); for (const [x, a] of [[-5.1, 1.8], [-2, 1.9], [2, 1.9], [5.1, 1.8]]) b.box(a, 3.6, .3, x, .3, .55, C); b.box(w, 1.2, .3, 0, 2.7, .55, C); b.box(w + 1, .18, 9.4, 0, 3.9, -2.6, '#a9a796', { bottom: true }); b.box(w, .9, .2, 0, 4.08, .6, C); });
    for (const x of [-3.55, 0, 3.55]) { const s = x < 0 ? -1 : 1; b.of('cloth', () => { for (let i = 0; i < 5; i++) b.box(.12, 2.35, .1, x + s * (.95 - i * .1) - s * .05, .3, .42 + (i % 2) * .05, i % 2 ? '#4a342c' : '#5e443a'); }); b.box(2.2, .04, .04, x, 2.66, .42, '#8a8f92'); }
    b.of('brick', () => { for (const s of [-1, 1]) b.box(.46, 3.6, .46, s * 2.9, .3, -2.6, '#a8553c'); }); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) b.cyl(.018, .018, .7 + hash(i) * .3, s * 5.6 + (i % 3) * .1 - .1, 4.08, -5.8 + (i / 3 | 0) * 2.4, '#7a4a30', { seg: 4 }); inside(b, w - .6, -6.7, .5, .3, 3.6, { tile: '#7fae96', wall: '#d9d8c8' }); b.box(1, 1.2, .7, -5, .3, -.2, '#c9cdc8'); for (let i = 0; i < 9; i++) b.box(.8, .04, .02, -5, .5 + i * .1, .16, '#8a8f8f');
    minar(b, 5.2, -1, 8.4, '#e6e6dc', '#3f8a62', '#3f8a62', '#4f9a72', .62); taps(b, -6.2, 4.7, 4); shoes(b, -1, 1.4, 6); chair(b, 4.6, 4.4, .4, '#e8e6de'); street(b, sign, 12, C2, '#3f8a62', 'j_kach');
  });
}
{ const S = [...shellOf(12, 5), [-5.1, .55, 1.8, .3, 5], [-2, .55, 1.9, .3, 5], [2, .55, 1.9, .3, 5], [5.1, .55, 1.8, .3, 5], [-2.9, -2.6, .5, .5, 4], [2.9, -2.6, .5, .5, 4], [-6.45, 4.7, .6, 3.2, 1.1], [-4.45, 7.3, 5.7, .3, 1.6], [4.45, 7.3, 5.7, .3, 1.6]]; kachehri.solids = S.map(([x, z, ...r]) => [x, z - 7.6, ...r]); kachehri.floors = [[0, -7.6, 14, 15, .3, .3]]; kachehri.clear = [[0, -7.6, 14.6, 15.4]]; }

/* ---------- people and what one can do ---------- */
/** a man in kurta and prayer cap */
export const namazi = shirt => man({ kind: 2, shirt: shirt || pick(['#f4f1e8', '#e6eef0', '#dfe6d6', '#f4f1e8', '#cfdce4', '#d9d2c0', '#e6cfd0', '#f4f1e8']), pant: '#e8e4da', hat: 0, topi: pick(['#f6f5f0', '#f6f5f0', '#f6f5f0', '#e9e2cf', '#f1f1ee', '#2a2f38', '#4f7a5e', '#8d8478']) });
const ALL = ['gottaya', 'huda', 'rifaqati', 'sunehri', 'kachehri'], off = k => k === 'kachehri' ? -7.6 : 0, K = namazi;

export const LIFE = Object.fromEntries(ALL.map(k => [k, () => crew(k, add => { const o = off(k), n = k.length; for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) if (hash(r * 7 + i + n) < .62) add(-3.4 + i * 1.6 + hash(i + r) * .3, -4.4 + r * 1.3 + o, Math.PI, { y: .31, look: K(), move: { k: 'dua', every: 9, o: i * 2 + r } }); add(-4.6, -1.2 + o, 1.2, { y: .31, sit: true, look: K(), move: { k: 'read', every: 12 } }); add(1.4, 4.6 + o, 0, { ...walker(k, 1, 6 + o, .3, 1.8 + o), look: K() }); add(4.2, 5.2 + o, -.8, { y: .3, look: K(), move: { k: 'talk1', every: 8 } }); add(4.9, 5.9 + o, 2.5, { y: .3, look: K() }); })]));
export function spots(spot, eat, { heal }) {
  for (const k of ALL) { const o = off(k), h = () => at(k, 0, 0).h + Math.PI; spot({ ...at(k, .8, -1.2 + o), y: .3, r: 1.8, label: 'Pray with the others', run() { act('namaz', { face: h(), at: 6, say: 'Shoulder to shoulder, one long quiet breath. Health up.', run() { heal(60); } }); } }); spot({ ...at(k, (k === 'rifaqati' ? -5.9 : k === 'kachehri' ? -5 : -5.7), 4.7 + o), y: .3, r: 1.5, label: 'Wash at the taps', run() { act('drink', { face: h() + Math.PI * 1.5, at: 4, say: 'Cold water on hands, face and feet. Health up.', run() { heal(10); } }); } }); }
}
