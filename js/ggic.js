// The road from the eye hospital crossing on Kachehri Road past the Government Girls' Inter College (GGIC) to Dukhharan Nath Mandir, 230 m, tarred in October 2026. After photographs of July, October and
// November 2026: cars on gravel before a hedge as high as a wall, a row of black timber workshops with racks of laths, across the road a low mossy wall full of plants with leaning posts, a bundle of yellow
// laths on the ground, upright boards for a fence, the board of a car repairer, a pink wall and a creeper on a concrete ring. No picture of the college itself was found: its gate, yard and house are guesses,
// and so is the place of each thing along the road. Local metres, +z towards the street.
import * as THREE from 'three';
import { hash, TAU } from './util.js';
import { rod } from './chowks.js';
import { leafyTree } from './trees.js';
import { cycle } from './sadak.js';
import { goods } from './melaroad.js';
import { crew, man, lady, walker } from './jagah.js';
const GR = ['#2f5f22', '#3a6f2a', '#4a8234', '#27501c', '#568f3c'];
/** big leaves standing off a dark body: a hedge of width w, depth d, height h whose foot is the middle of its back */
function hedge(b, x, z, w, d, h, n, k = 0) {
  b.of('soil', () => { for (let i = 0; i < 5; i++) b.box(w / 5 + .02, h * (.72 + hash(i + k) * .14), d * .62, x - w / 2 + (i + .5) * w / 5, 0, z, '#1d3316'); });
  for (let i = 0; i < n; i++) { const u = hash(i * 1.7 + k), v = Math.sqrt(hash(i * 2.9 + k)), top = hash(i * 7.3 + k) < .28, X = x + (u - .5) * w, bulge = Math.sin(v * 2.6) * .16 + Math.sin(X * 2.1 + k) * .1, Y = top ? h * (.84 + hash(i * 3) * .2) : v * h * .95, Z = top ? z + (hash(i * 5) - .5) * d : z + d / 2 * .72 + bulge + hash(i * 11) * .12, a = (hash(i * 13) - .5) * 2.4, L = .17 + hash(i * 17) * .15, W = L * .3, dx = Math.sin(a) * L, dy = -L * (.2 + hash(i * 19) * .7), dz = top ? (hash(i) - .5) * L : L * .55, c = GR[(i * 7) % 5], p = [X, Y, Z], q = [X + dx * .5 + W, Y + dy * .35, Z + dz * .7], r = [X + dx, Y + dy, Z + dz], s = [X + dx * .5 - W, Y + dy * .35, Z + dz * .7]; b.quad(s, r, q, p, c); if (i % 3 === 0) b.quad(p, q, r, s, c); }
}
/** a rack of laths between posts, black with age */
const rack = (b, x, z, w, h, k = 0) => b.of('wood', () => { for (let i = 0; i <= 3; i++) b.box(.07, h, .08, x - w / 2 + i * w / 3, 0, z, '#3a2a1f'); for (let i = 0; i < h / .13; i++) b.box(w, .055, .03, x + (hash(i + k) - .5) * .06, .06 + i * .13, z + .05, ['#6b4a34', '#7d5a40', '#59402f', '#8a6448'][hash(i * 3 + k) * 4 | 0], { rz: (hash(i * 5 + k) - .5) * .012 }); });
/* ---------- the college: hedge, wall, gate, yard, two storeys with a verandah ---------- */
export function ggic(b, sign) {
  b.framed = true; const C = '#e6d9b4', M = '#8f3a2c', BW = '#5a2f24';
  // gravel and earth from the tar to the hedge
  b.of('soil', () => { b.box(29, .03, 3.4, 0, .02, 1.5, '#8f887b'); b.box(27, .025, 12, 0, .02, -8.2, '#b39a70'); }); for (let i = 0; i < 130; i++) b.box(.05 + hash(i) * .06, .03, .05, (hash(i * 3) - .5) * 28, .045, hash(i * 7) * 3.1, ['#a9a498', '#8a857a', '#c0bbae'][i % 3], { ry: i });
  hedge(b, 4.2, -.75, 17.4, 1.5, 2.9, 1500, 3); rod(b, [-5.2, 0, .1], [-5.1, 2.6, .05], .035, '#b99a5c', 6); rod(b, [-5.05, 0, .12], [-5.15, 2.5, .1], .03, '#a98a4e', 6);
  for (let i = 0; i < 9; i++) b.box(.16 + hash(i) * .2, .02, .14, -4.6 + hash(i * 3) * 1.4, .05, .3 + hash(i * 5) * .7, ['#e8e6e0', '#d9d4c4', '#cfe0ea'][i % 3], { ry: i });
  // wall and gate
  b.of('oldwall', () => { b.box(17.8, 2.1, .22, 4.9, 0, -1.75, C); b.box(1.9, 2.1, .22, -12.9, 0, -1.75, C); }); b.of('plaster', () => { b.box(18, .1, .34, 4.9, 2.1, -1.75, M, { bottom: true }); b.box(2, .1, .34, -12.9, 2.1, -1.75, M, { bottom: true }); for (const x of [-11.7, -4.3]) { b.box(.6, 3.1, .6, x, 0, -1.7, M); b.box(.76, .14, .76, x, 3.1, -1.7, '#d9c9a0', { bottom: true }); } b.box(7.4, 1.35, .3, -8, 3.2, -1.7, '#efe9d6', { bottom: true }); }); sign('ggic', -8, 3.26, -1.53, 7, 0, 1.2);
  for (const s of [-1, 1]) b.at2(-8 + s * 3.35, 0, -1.8, s * 1.3, () => { for (const y of [.12, 1.1, 2.1]) b.box(3.1, .06, .05, -s * 1.55, y, 0, BW); for (let i = 0; i <= 14; i++) b.box(.035, 2.2 + Math.sin(i / 14 * 3.14) * .3, .035, -s * i * .221, .1, 0, BW); b.box(3.1, .95, .02, -s * 1.55, .14, 0, '#6d3a2c'); });
  // the house: class rooms behind a verandah on both floors
  b.of('cement', () => b.box(19.4, .5, 8.6, 4.6, 0, -15, '#a39c8f')); b.of('oldwall', () => b.box(19, 7.4, 5.2, 4.6, .5, -16.6, C)); b.of('plaster', () => { for (const f of [0, 1]) { b.box(19.4, .22, 2.6, 4.6, 3.9 + f * 3.6, -12.8, '#d9c9a0', { bottom: true }); for (let i = 0; i <= 6; i++) b.box(.36, 3.4, .36, -4.7 + i * 3.1, .5 + f * 3.62, -11.75, C); b.box(19, .7, .03, 4.6, .5 + f * 3.62, -13.97, M); } b.box(19.4, .85, .16, 4.6, 7.72, -11.62, C); b.box(19.6, .1, .3, 4.6, 8.55, -11.62, M, { bottom: true }); for (let i = 0; i < 6; i++) b.box(2.74, .8, .1, -3.15 + i * 3.1, 4.12, -11.72, '#cdbb8c'); });
  for (const f of [0, 1]) for (let i = 0; i < 6; i++) { const x = -3.15 + i * 3.1, y = .5 + f * 3.62; if (i % 2) b.box(1.05, 2.1, .06, x, y, -13.96, BW); else { b.box(1.4, 1.2, .06, x, y + 1, -13.96, '#2d3338', { glow: .12 }); for (let k = 0; k < 5; k++) b.box(.025, 1.2, .03, x - .56 + k * .28, y + 1, -13.92, '#8d9498'); } for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI, c = (k + 1) / 6 * Math.PI, R = 1.36, Y = y + 2.55, q = [[x + Math.cos(c) * R, Y + Math.sin(c) * .8, -11.6], [x + Math.cos(a) * R, Y + Math.sin(a) * .8, -11.6], [x + Math.cos(a) * R, Y + .86, -11.6], [x + Math.cos(c) * R, Y + .86, -11.6]]; b.quad(...q, C); } }
  b.of('cement', () => { for (let i = 0; i < 3; i++) b.box(3, .17 * (3 - i), .3, -.05, 0, -10.5 + i * .3 - .0, '#b0a797'); });
  // yard: a tree on a round seat, flagstaff, cycles under a tin roof
  leafyTree(b, -9.5, 0, -10.5, 4.6, 3.4, 0, 11, .82); b.of('cement', () => b.cyl(1.2, 1.2, .42, -9.5, 0, -10.5, '#c9bfa8', { seg: 14 })); b.cyl(.045, .03, 6.2, -4.6, .3, -6.4, '#d9d9d6', { seg: 6 }); b.box(1.3, .3, 1.3, -4.6, 0, -6.4, '#e6d9b4'); b.of('metal', () => { b.quad([5, 2.25, -2.1], [13, 2.25, -2.1], [13, 2.05, -4], [5, 2.05, -4], '#8a8a86'); b.quad([13, 2.24, -2.1], [5, 2.24, -2.1], [5, 2.04, -4], [13, 2.04, -4], '#5a5a58'); }); for (const x of [5.1, 9, 12.9]) rod(b, [x, 0, -3.9], [x, 2.05, -3.9], .035, '#5d5f60', 5); for (let i = 0; i < 9; i++) cycle(b, 5.6 + i * .85 + hash(i) * .2, -3, (hash(i * 3) - .5) * .14, ['#5a1f1c', '#1f3f6a', '#1b1c1e', '#8a2f5a'][i % 4]);
}
ggic.solids = [[4.2, -.9, 17.4, 1.9, 2.7], [4.9, -1.75, 17.8, .25, 2.1], [-12.9, -1.75, 1.9, .25, 2.1], [-11.7, -1.7, .6, .6, 3.2], [-4.3, -1.7, .6, .6, 3.2], [4.6, -16.6, 19, 5.2, 8], ...[0, 1, 2, 3, 4, 5, 6].map(i => [-4.7 + i * 3.1, -11.75, .36, .36, 7]), [-9.5, -10.5, 2.3, 2.3, .42], [-9.5, -10.5, .5, .5, 4], [-4.6, -6.4, 1.3, 1.3, .3], [9, -3, 7.8, 1, 1]];
ggic.floors = [[4.6, -12.7, 19.4, 3, .5, .5], [-.05, -10.6, 3, .95, 0, .5]]; ggic.clear = [[0, -8.5, 28.6, 22]]; ggic.r = 22;
/* ---------- the timber workshops ---------- */
export function lakdi(b, sign) {
  b.framed = true; const W = 15; b.of('soil', () => b.box(W + .6, .03, 7, 0, .02, -2.4, '#8a7a62')); for (let i = 0; i < 60; i++) b.box(.09, .012, .05, (hash(i) - .5) * 14, .05, -.6 + hash(i * 3) * 1.4, ['#d9b777', '#c9a565', '#e6cc96'][i % 3], { ry: i * 2 });
  b.of('wood', () => { for (const x of [-7.4, -4.2, -1, 2.2, 4.9, 7.4]) b.box(.14, 3.1, .14, x, 0, -.9, '#2f231b'); b.box(W, 3, .1, 0, 0, -5.6, '#4a382b'); for (const s of [-1, 1]) b.box(.1, 3, 4.7, s * 7.4, 0, -3.3, '#4a382b'); b.box(W, .5, .08, 0, 2.6, -.88, '#33271e', { bottom: true }); });
  b.of('metal', () => { const N = 14; for (let i = 0; i < N; i++) { const x = -7.8 + i * 15.6 / N, x1 = x + 15.6 / N, c = ['#6f6a62', '#5f5a53', '#7a7268', '#54493f'][hash(i) * 4 | 0], y = hash(i * 3) * .05; b.quad([x, 3.05 + y, .15], [x1, 3.05 + y, .15], [x1, 3.6, -5.8], [x, 3.6, -5.8], c); b.quad([x1, 3.03, .15], [x, 3.03, .15], [x, 3.58, -5.8], [x1, 3.58, -5.8], '#3a342e'); } });
  rack(b, -5.8, -.82, 3, 2.5, 1); rack(b, 3.55, -.82, 2.6, 2.5, 4); rack(b, 6.15, -.82, 2.4, 2.2, 7); b.box(5, .98, .06, -2.4, 2.72, .22, '#d9c27a', { bottom: true }); sign('lakdi', -2.4, 2.76, .26, 4.9, 0, .9); b.box(2.2, .5, .04, 4.6, 2.75, -.76, '#b9b6ac'); b.box(1.5, .3, .01, 4.6, 2.85, -.735, '#8d8a80');
  // open middle: planks, a bed frame on trestles, doors, a cot
  b.of('wood', () => { const T = ['#c9a06a', '#b98d58', '#d9b47c', '#a87a48']; for (let i = 0; i < 22; i++) b.box(3.4, .05, .24, -2.4, .12 + (i / 4 | 0) * .07, -4.7 + (i % 4) * .27, T[i % 4], { bottom: true }); for (let i = 0; i < 9; i++) b.box(.22, 2.5, .05, .2 + i * .24, .05, -5.35 + (i % 3) * .08, T[(i * 3) % 4], { rx: -.1 }); for (const x of [-3.4, -1.6]) for (const z of [-2.6, -1.6]) b.box(.08, .7, .08, x, 0, z, '#6d5138'); b.box(2.3, .09, 1.2, -2.5, .7, -2.1, '#c9a06a', { bottom: true }); b.box(1.1, 2, .05, 1.3, .06, -1.5, '#9a5f32', { rx: -.14 }); for (const y of [.35, 1.2]) b.box(.8, .65, .02, 1.3, y, -1.42, '#83502a', { rx: -.14 }); });
  b.at2(-.2, 0, .55, .05, () => goods(b, 0, 3)); for (let i = 0; i < 60; i++) b.box(.23, .075, .11, 6 + (i % 5) * .24, .04 + (i / 15 | 0) * .078, .1 + (i / 5 | 0) % 3 * .125, ['#a5492f', '#b3573a', '#94402a', '#bd6647'][i % 4], { ry: (hash(i) - .5) * .12 });
}
lakdi.solids = [[0, -5.6, 15, .2, 3.6], [-7.4, -3.3, .2, 4.7, 3.2], [7.4, -3.3, .2, 4.7, 3.2], [-5.8, -.85, 3.1, .2, 3], [4.9, -.85, 5.1, .2, 3], [-1, -.9, .2, .2, 3], [2.2, -.9, .2, .2, 3], [-2.5, -2.1, 2.3, 1.2, .8], [-2.4, -4.4, 3.4, 1.1, .5], [1.3, -5.3, 2.4, .5, 2.4], [1.3, -1.5, 1.1, .3, 2], [6.5, .22, 1.3, .5, .4]]; lakdi.clear = [[0, -2.8, 15.6, 6.6]]; lakdi.r = 12;
/* ---------- opposite: the wall full of plants, the fence of boards ---------- */
export function bagiya(b) {
  b.framed = true; const W = 14; b.of('oldwall', () => b.box(W, .85, .24, -5, 0, -.3, '#4a4a40')); b.box(W + .04, .07, .3, -5, .85, -.3, '#5d5c50'); hedge(b, -5, -1.15, W, 1.3, 1.9, 900, 21); b.of('soil', () => b.box(24, .03, 2.2, 0, .02, .5, '#8d8370')); leafyTree(b, -9.4, 0, -2, 4.4, 2.8, 0, 5, .7); leafyTree(b, 4.6, 0, -1.7, 4.2, 2.6, 1, 8, .72);
  rod(b, [-1.2, 0, .1], [-.5, 3.6, 0], .06, '#4a2f28', 6); b.box(.5, .16, .4, -3.1, 0, .25, '#8d8a80'); rod(b, [-3.1, .1, .25], [-2.5, 3.9, .1], .045, '#2f9a6a', 7); { let p = [-3.1, .3, .3]; for (let i = 1; i <= 10; i++) { const t = i / 10, q = [-3.1 + t * .62 - Math.sin(t * 3.1) * .22, .3 + t * 3.3, .3 - t * .1]; rod(b, p, q, .008, '#1d1d1f', 3); p = q; } }
  // the bundle of yellow laths on the ground
  for (let i = 0; i < 26; i++) b.box(3, .022, .045, 1.1 + (hash(i) - .5) * .25, .05 + (i / 13 | 0) * .023, .3 + (i % 13) * .062, ['#d9b01e', '#e3bd34', '#c99f18'][i % 3], { ry: -.04 + (hash(i * 3) - .5) * .05 });
  b.of('wood', () => { for (let i = 0; i < 34; i++) b.box(.25, 2 + hash(i * 3) * .35, .03, 2.7 + i * .262, 0, -.32 + (i % 2) * .03, ['#5a5048', '#6d6258', '#4a423b', '#7d7266'][hash(i * 7) * 4 | 0], { rz: (hash(i) - .5) * .02 }); }); for (const y of [.5, 1.6]) b.box(9, .07, .05, 7.1, y, -.38, '#3f3831');
}
bagiya.solids = [[-5, -.7, 14, 1.2, 1.9], [7.1, -.3, 9, .16, 2.2], [-9.4, -2, .5, .5, 4], [4.6, -1.7, .5, .5, 4], [-1.1, .1, .16, .16, 3], [-3, .2, .3, .3, 3]]; bagiya.clear = [[0, -.8, 24, 3.2]]; bagiya.r = 14;
/* ---------- the car repairer beside the pink wall ---------- */
export function mistri(b, sign) {
  b.framed = true; const P = '#d98ab8'; b.of('cement', () => b.box(11, .04, 5.4, 0, .02, -1.9, '#8f8a80')); b.of('oldwall', () => { b.box(11, 3.4, .22, 0, 0, -4.4, P); b.box(.22, 2.6, 3.4, 5.4, 0, -2.7, P); });
  for (const [x, z] of [[-5, -.5], [-1.6, -.5], [-5, -4.1], [-1.6, -4.1]]) rod(b, [x, 0, z], [x, z > -1 ? 2.3 : 2.6, z], .05, '#4a3a2e', 6); b.of('sheet', () => { b.quad([-5.4, 2.28, -.1], [-1.2, 2.32, -.1], [-1.2, 2.66, -4.3], [-5.4, 2.62, -4.3], '#33373a'); b.quad([-1.2, 2.31, -.1], [-5.4, 2.27, -.1], [-5.4, 2.61, -4.3], [-1.2, 2.65, -4.3], '#1f2224'); });
  b.at2(.4, 0, -.5, -.18, () => { rod(b, [-.7, 0, 0], [-.62, 2.05, -.25], .03, '#5d5f60', 5); rod(b, [.7, 0, 0], [.62, 2.05, -.25], .03, '#5d5f60', 5); b.box(1.5, 1.35, .03, 0, .68, -.14, '#e9ecea', { rx: -.12, bottom: true }); sign('autoserv', 0, .7, -.02, 1.44, 0, 1.3); });
  b.of('wood', () => { b.box(2, .8, .7, -3.6, 0, -3.4, '#4a3a2e'); }); for (let i = 0; i < 5; i++) b.geo(new THREE.TorusGeometry(.27, .09, 7, 16).rotateX(Math.PI / 2), '#1f1f21', { x: -2.1, y: .1 + i * .17, z: -3.6 }); for (let i = 0; i < 8; i++) b.box(.1 + hash(i) * .14, .05, .1, -4.3 + i * .2, .8, -3.4 + (hash(i * 3) - .5) * .4, ['#8d9498', '#5d5f60', '#a83226'][i % 3]); b.box(.42, .24, .22, -2.5, .02, -1.1, '#a83226'); for (let i = 0; i < 6; i++) b.cyl(.12 + hash(i) * .3, .12 + hash(i) * .3, .004, -4.6 + hash(i * 3) * 3.4, .062, -3 + hash(i * 5) * 2.4, '#2a2826', { seg: 9 });
  // the creeper on its concrete ring at the edge
  b.of('cement', () => { b.cyl(.85, .8, .55, 4.2, 0, .1, '#a49d8e', { seg: 12 }); b.box(.5, 1.3, .1, 3.1, 0, -.4, '#7d786c', { rz: .3 }); }); b.cyl(.28, .24, 2.5, 4.2, .5, .1, '#24401b', { seg: 8 }); for (let i = 0; i < 260; i++) { const a = hash(i) * TAU, y = .5 + hash(i * 3) * 2.7, r = .3 + hash(i * 5) * .12, x = 4.2 + Math.cos(a) * r, z = .1 + Math.sin(a) * r, s = .07; b.quad([x - Math.sin(a) * s, y, z + Math.cos(a) * s], [x + Math.cos(a) * .06, y - s, z + Math.sin(a) * .06], [x + Math.sin(a) * s, y, z - Math.cos(a) * s], [x, y + s, z], GR[i % 5]); }
}
mistri.solids = [[0, -4.4, 11, .3, 3.4], [5.4, -2.7, .3, 3.4, 2.6], [-3.6, -3.4, 2, .7, .9], [-2.1, -3.6, .7, .7, .9], [.4, -.55, 1.5, .3, 2], [4.2, .1, 1.7, 1.7, .6], [4.2, .1, .6, .6, 3], ...[[-5, -.5], [-1.6, -.5]].map(([x, z]) => [x, z, .15, .15, 2.3])]; mistri.clear = [[0, -1.9, 11.4, 5.6]]; mistri.r = 9;

export const PLOTS = [['ggic', ggic, 739.6, -551.7, 3.3], ['lakdi', lakdi, 719.3, -567.8, 1], ['bagiya', bagiya, 744.9, -567.9, .9], ['mistri', mistri, 728.5, -580.8, .8]];
const girl = i => lady({ shirt: i % 2 ? '#e9ecf0' : '#7fa3c9', pant: '#e9ecf0', size: .94, role: 'studentf' });
export const LIFE = {
  ggic: () => crew('ggic', add => { for (const [x, z, h, i] of [[-7, -.2, 2.2, 0], [-6.2, -.5, -1.4, 1], [-9.4, -7.2, .6, 2], [-8.4, -6.6, -2.4, 3], [3, -8, 1.2, 4], [4, -7.7, -1.7, 5]]) add(x, z, h, { look: girl(i), move: i % 2 ? { k: 'talk1', every: 7, o: i } : undefined }); add(-8, -4, 0, { ...walker('ggic', -8, 1.6, -7.4, -8), look: girl(1) }); add(-11, -.9, .4, { look: man({ shirt: '#8f7a4a', pant: '#8f7a4a', kind: 0 }) }); }),
  lakdi: () => crew('lakdi', add => { add(-2.5, -1.15, Math.PI, { look: man({ kind: 0, shirt: '#c9b48a' }), move: { k: 'trim', every: 3 } }); add(.4, -3.2, 2.4, { look: man({ kind: 0 }), move: { k: 'lift', every: 9 } }); add(-3.7, .4, 1.4, { look: man() }); }),
  mistri: () => crew('mistri', add => { add(-3.4, -2.6, Math.PI, { look: man({ kind: 0, shirt: '#3a4a5a' }), move: { k: 'trim', every: 5 } }); add(-1, -1.8, -1.2, { look: man(), move: { k: 'talk1', every: 8 } }); }),
};
/** cars on the gravel before the hedge, a scooter and a car at the repairer's */
export const PARKED = [['suv', 'ggic', 1.2, 1.5, 1.57], ['hatch', 'ggic', 6.6, 1.5, 1.57], ['wagonr', 'ggic', 11.8, 1.6, 1.57], ['scooter', 'mistri', -1.9, -1.7, .4], ['bike', 'lakdi', 5.2, .5, 1.2]];
