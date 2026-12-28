// Open drains and waste plots, after news photographs of 21 and 27 December 2026: the drain along the wall of the courts on Kachehri Road, with a wall
// full of posters, slabs of all heights across it and a hole in one that shows the bent bars; the drain corner with a steel footbridge in front of a photo
// studio; the plot of Hidayat Nagar that is covered with coloured waste, with a sheet-metal cart and cows. What stands is from the photographs, the
// exact places along the roads are guesses (the paper names only road or mohalla). The posters carry no names and no portraits.
// Local metres, z = 0 at the road, the place lies towards -z. The drains are real openings, see addDitch in nahar.js.
import * as THREE from 'three';
import { G } from './sim.js';
import { act } from './acts.js';
import { rod } from './chowks.js';
import { at, crew, walker, man, lady } from './jagah.js';
import { ditch } from './galiyan.js';
import { leafyTree } from './trees.js';
import { RAG, useScrap } from './basti.js';
import { hash, pick, TAU } from './util.js';
const say = t => G.hooks.toast(t), LEAF = ['#4f7d2c', '#5f8a34', '#3f6a26', '#7da544'], MUD = ['#2e2b24', '#3b362b', '#4a4234', '#26241f'], CEM = ['#958f81', '#8a8476', '#9f998a', '#7f796c'];
// what the waste of a mohalla is made of, by number: many white and black bags, wrappers, little else
const BAG = ['#d9dad4', '#c4c6c0', '#b9c8ce', '#2a2a2d', '#38383b', '#a39b88', '#b5b4aa', '#8d8472', '#a9bcc2', '#6f6859', '#cfcabb'], WRAP = ['#c8372f', '#e8b530', '#3f78b0', '#d95a8a', '#8fae5a', '#e07a2a', '#7a3a8a', '#d8342f', '#f0d24a', '#4aa36a'];

/** one piece of rubbish lying at height y: a crumpled bag of a few folds or a flat wrapper */
const scrap = (b, x, y, z, i) => {
  const bag = hash(i * 7.3) < .52, s = bag ? .06 + hash(i * 3.7) * .12 : .05 + hash(i * 3.7) * .09, t = hash(i * 5.1) * TAU, c = Math.cos(t) * s, q = Math.sin(t) * s, k = bag ? BAG[hash(i * 9.7) * BAG.length | 0] : WRAP[hash(i * 9.7) * WRAP.length | 0], h = bag ? s * (.5 + hash(i * 2.9) * .6) : .01 + hash(i) * .05;
  if (!bag) return b.quad([x - c, y, z - q], [x + q * .7, y + h, z - c * .7], [x + c, y + h * .4, z + q], [x - q * .7, y + .01, z + c * .7], k);
  const m = 7, w = (j, f, e) => { const a = t + j / m * TAU, r = s * f * (.72 + hash(i + (j % m) * 3.1 + f) * .5); return [x + Math.cos(a) * r * 1.15, y + e * (.75 + hash(j % m + i * 1.7) * .4), z + Math.sin(a) * r]; }, top = [x + (hash(i * 1.3) - .5) * s * .5, y + h * .8, z + (hash(i * 1.7) - .5) * s * .5], dark = new THREE.Color(k).multiplyScalar(.7), lite = new THREE.Color(k).multiplyScalar(.88);
  for (let j = 0; j < m; j++) { b.quad(w(j + 1, 1, -.01), w(j, 1, -.01), w(j, .78, h * .62), w(j + 1, .78, h * .62), hash(i + j) < .5 ? dark : lite); b.tri(w(j, .78, h * .62), top, w(j + 1, .78, h * .62), hash(i * 3 + j) < .5 ? k : lite); }
};
/** a raft of leaves, mud and bags that has jammed on the water */
const raft = (b, sign, x, z, rx, rz, y, n, seed) => {
  const k = Math.max(1, Math.round(rx / rz / 1.5)); for (let i = 0; i < k; i++) sign.goods.lay('raft', x + (i - (k - 1) / 2) * rx * 2 / k, z, rx * 2 / k * 1.3, rz * 2.05, (u, v) => y + .015 + .045 * Math.max(0, 1 - Math.hypot((u - x) / rx, (v - z) / rz)) + i * .002, i % 2 ? Math.PI : 0, 2);
  for (let i = 0; i < n; i++) { const a = hash(i * 1.31 + seed) * TAU, r = Math.sqrt(hash(i * 2.17 + seed)) * .85; scrap(b, x + Math.cos(a) * r * rx, y + .05 * (1 - r) + .02, z + Math.sin(a) * r * rz, i + seed * 31); }
};
/** weeds in a strip */
const weeds = (b, x0, x1, z0, z1, y, n, seed) => { for (let i = 0; i < n; i++) { const x = x0 + hash(i * 1.7 + seed) * (x1 - x0), z = z0 + hash(i * 2.9 + seed) * (z1 - z0), h = .07 + hash(i * 3.9) * .2; for (let k = 0; k < 4; k++) { const a = hash(i + k * 7) * TAU, e = .06 + hash(i + k) * .14; b.tri([x - .025, y, z], [x + .025, y, z], [x + Math.cos(a) * e, y + h * (.5 + hash(k + i * 3) * .5), z + Math.sin(a) * e], LEAF[(i + k) % 4]); } } };
/** fallen leaves */
const litter = (b, x0, x1, z0, z1, y, n, seed) => { for (let i = 0; i < n; i++) { const x = x0 + hash(i * 1.9 + seed) * (x1 - x0), z = z0 + hash(i * 2.7 + seed) * (z1 - z0), r = .03 + hash(i) * .05; b.quad([x - r, y, z], [x, y + .016, z - r * .6], [x + r, y + .005, z], [x, y + .01, z + r * .6], ['#9c6b3a', '#7d4f2a', '#b98a4e', '#5f7a34', '#8a8a3a'][i % 5]); } };
/** the pavers have slid into the drain in steps; e is the edge of the drain, the bite reaches r metres towards the road */
export const bite = (b, x, w, e, r, seed = 0) => { const n = Math.round(w / .22); b.of('soil', () => { for (let i = 0; i < n; i++) { const t = (i + .5) / n, d = r * Math.min(1, Math.sin(t * Math.PI) * 1.5) * (.72 + hash(i + seed) * .3); b.box(.225, .018, d, x + (t - .5) * w, .075, e + d / 2, i % 3 ? '#3d3529' : '#4a4032'); } }); b.of('paver', () => { for (let i = 0; i < n * 1.6; i++) b.box(.2, .07, .16, x + (hash(i * 3 + seed) - .5) * w * .8, .08 + hash(i) * .03, e + .08 + hash(i * 5 + seed) * r * .55, ['#a8958a', '#9d8b80'][i % 2], { ry: hash(i) * 3, rz: (hash(i * 7) - .5) * .5 }); }); b.of('soil', () => { for (let i = 0; i < 8; i++) { const a = x + (i / 8 - .5) * w * .9, c = a + w * .9 / 8, d = q => -.24 - hash(q * 9) * .1; b.quad([a, d(a), e - .5], [c, d(c), e - .5], [c, .085, e + .14], [a, .085, e + .14], i % 2 ? '#3a3227' : '#332c22'); } }); for (let i = 0; i < 7; i++) scrap(b, x + (hash(i * 1.9 + seed) - .5) * w * .8, .09, e + hash(i * 2.3) * r * .6, i + 900 + seed); litter(b, x - w / 2, x + w / 2, e - .1, e + r * .8, .1, 40, seed); };
export { raft, scrap, weeds, litter }; useScrap(scrap);

/* ---------- Kachehri Road, along the wall of the courts ---------- */
const KW = -4.3, GAP = [[-11.2, 3], [-1.6, 1.5], [1.1, 1.1], [9.4, 2.6]], SL = [.1, .2, .14, .12];
export function kachnala(b, sign) {
  const D = kachnala.ditch[0], [x0, x1, dz, w, , wet] = D, near = x => GAP.some(([g, l]) => Math.abs(x - g) < l / 2 + .2);
  // the shoulder of concrete, cast in lengths, with sand in the joints
  b.of('cement', () => { for (let i = 0; i < 8; i++) b.box(3.96, .08, .92, -14 + i * 4, .01, .32, CEM[i % 4]); }); b.of('soil', () => { for (let i = 0; i < 9; i++) b.box(.09, .02, .9, -16 + i * 4, .085, .32, '#8c7a5a'); });
  ditch(b, D, .09, .12, .2, .26, near); // broken front edge: lumps that lean over the water
  b.of('cement', () => { for (let i = 0; i < 26; i++) { const x = x0 + .4 + hash(i * 3.3) * 31; if (near(x)) continue; b.box(.2 + hash(i) * .3, .12, .2 + hash(i * 3) * .15, x, -.05 - hash(i * 7) * .2, dz + w / 2 - .06, CEM[i % 4], { ry: hash(i * 5) * 3, rz: (hash(i * 9) - .5) * .7, bottom: true }); } });
  for (const [x, l, n, s] of [[-14, 1.6, 7, 1], [-7.6, 1.9, 9, 2], [-4.6, 1.2, 4, 3], [4.2, 2.1, 9, 4], [6.9, .9, 3, 5], [13.4, 1.7, 7, 6]]) raft(b, sign, x, dz + (hash(s) - .5) * .2, l, w * .46, wet, n, s);
  // earth and broken concrete between drain and wall
  b.of('soil', () => b.box(32, .1, 1.85, 0, 0, -3.35, '#85735a')); b.of('cement', () => { for (const [x, l] of [[-13, 5], [-1, 6], [8.4, 5.6]]) b.box(l, .05, 1.3, x, .085, -3.5, '#a29c8e'); }); weeds(b, -15.8, 15.8, -4.05, -2.5, .1, 150, 3); litter(b, -15.8, 15.8, -4.1, -2.5, .14, 230, 5); litter(b, -15.8, 15.8, -.3, .7, .1, 60, 9);
  for (let i = 0; i < 9; i++) scrap(b, -14 + hash(i * 3) * 28, .1, .55 - hash(i) * .5, i + 60);
  // the slabs; the second one has a hole with the bars showing
  b.of('cement', () => { GAP.forEach(([g, l], i) => { if (i === 0) return; b.box(l, SL[i], 2, g, .02, dz, CEM[i], { bottom: true, ry: i === 2 ? .05 : 0 }); }); b.box(l0(0) - 1.26, SL[0], 2, -12.07, .02, dz, '#928c7d', { bottom: true }); });
  { const [g] = GAP[0], X = g + .62, hw = .87, hz = 1, n = 28, y = SL[0] + .02; const hole = a => { const r = .44 + hash((a * 3.1 | 0) + 4) * .1 + Math.sin(a * 5) * .035; return [X + Math.cos(a) * r * 1.15, dz + .12 + Math.sin(a) * r]; }, rim = a => { const c = Math.cos(a), s = Math.sin(a), k = Math.min(hw / Math.max(1e-4, Math.abs(c)), hz / Math.max(1e-4, Math.abs(s))); return [X + c * k, dz + s * k]; };
    b.of('cement', () => { for (let i = 0; i < n; i++) { const A = i / n * TAU + Math.PI / 4, B = (i + 1) / n * TAU + Math.PI / 4, [p, q] = hole(A), [r, s] = hole(B), [t, u] = rim(A), [v, k] = rim(B); b.quad([p, y, q], [r, y, s], [v, y, k], [t, y, u], '#928c7d'); b.quad([p, y - .13, q], [r, y - .13, s], [r, y, s], [p, y, q], '#6f6a5e'); b.quad([t, y - .1, u], [v, y - .1, k], [v, y, k], [t, y, u], '#8d887b'); } });
    for (const [a, c, d] of [[-.3, .1, .06], [.05, -.06, .02], [.33, .05, -.09]]) rod(b, [X + a, y - .07, dz - .5], [X + c * .6 + a, y - .1 + d, dz + .72], .013, '#7a4a2e', 5); for (const z of [-.12, .3]) rod(b, [X - .6, y - .06, dz + z], [X + .6, y - .09, dz + z + .07], .013, '#6b4029', 5); }
  // the wall of the compound: grey and damp, then yellow; posters over posters
  b.of('oldwall', () => { b.box(17, 2.1, .3, -7.5, 0, KW, '#a9a294'); b.box(15, 2.1, .3, 8.5, 0, KW, '#d9a93c'); b.box(32, .5, .36, 0, 0, KW, '#77705f'); b.box(32, .1, .42, 0, 2.1, KW, '#8f897b', { bottom: true }); for (let x = -15.8; x < 16; x += 3.95) b.box(.36, 2.25, .4, x, 0, KW, x < 1 ? '#9d9688' : '#cb9c36'); });
  const F = KW + .16; for (let i = 0; i < 8; i++) { const x = -13.85 + i * 3.95, k = hash(i * 3.7); if (k < .74) sign.goods('posters', x + (hash(i) - .5) * .3, .55 + hash(i * 5) * .12, F + .02, 2.6 + k * .9, 1.35, 0); else sign('chunav', x, 1.05, F + .02, 2.7, 0, .85); if (i % 3 === 1) sign('erickad', x + 1.1, 1.62, F + .03, 1, 0, .42); }
  for (let i = 0; i < 60; i++) { const x = -15.5 + hash(i * 3.1) * 31, h = .1 + hash(i) * .28; b.quad([x, 2.1 - h, F + .012], [x + .03 + hash(i * 3) * .05, 2.1 - h * .8, F + .012], [x + .05, 2.1, F + .012], [x, 2.1, F + .012], '#4c483e'); }
  leafyTree(b, 14.6, 0, -6.3, 7.5, 2.7, 0, 5, .85); leafyTree(b, -9, 0, -6.6, 8.4, 3, 0, 8, .8);
}
const l0 = i => GAP[i][1];
kachnala.ditch = [[-16, 16, -1.45, 1.1, .9, -.4]]; kachnala.solids = [[0, KW, 32, .4, 2.2]]; kachnala.floors = GAP.map(([g, l], i) => [g, -1.45, l, 2, SL[i] + .02, SL[i] + .02]); kachnala.clear = [[0, -2.2, 32, 5.6]];

/* ---------- the footbridge of the photo studio ---------- */
export function pulstudio(b, sign) {
  const D = pulstudio.ditch[0], [, , dz, w, , wet] = D; b.of('paver', () => { for (let i = 0; i < 7; i++) b.box(1.98, .06, .7, -6 + i * 2, .02, .4, ['#a8a197', '#9d968c', '#b0a99e'][i % 3]); }); ditch(b, D, .1, .1, .3, .2, x => x < -4.2 || x > 5.4);
  raft(b, sign, 3.6, dz + .12, 1.75, w * .44, wet, 34, 11); raft(b, sign, -2.9, dz + .3, .9, .35, wet, 5, 12); raft(b, sign, .2, dz + .45, .5, .2, wet, 3, 13);
  b.of('cement', () => { b.box(2.8, .14, 2.5, -5.6, .02, dz, '#b5afa1', { bottom: true }); b.box(1.6, .14, 2.5, 6.2, .02, dz, '#aca698', { bottom: true }); b.box(.55, .7, .5, 5.2, -.3, dz + .75, '#8d887b'); });
  // the bridge: a rusty frame with bars on it, a yellow rail and the board of the shop
  const X0 = -4.3, X1 = 2.4, Z0 = -2.95, Z1 = -1.95, y = .3; b.of('metal', () => { for (const z of [Z0, Z1]) b.box(X1 - X0, .16, .06, (X0 + X1) / 2, y - .13, z, '#8f4630', { bottom: true }); for (const x of [X0, X1]) b.box(.06, .16, 1, x, y - .13, (Z0 + Z1) / 2, '#8f4630', { bottom: true }); for (let z = Z0 + .06; z < Z1; z += .075) b.box(X1 - X0, .02, .035, (X0 + X1) / 2, y, z, '#6e4a3a', { bottom: true }); });
  for (let i = 0; i <= 4; i++) rod(b, [X0 + .05 + i * 1.63, y, Z1], [X0 + .05 + i * 1.63, y + .92, Z1], .022, '#c9a23a', 6); for (const h of [.42, .92]) rod(b, [X0, y + h, Z1], [X1, y + h, Z1], .02, '#d3ac40', 6); b.box(3.7, .74, .03, -.9, y + .2, Z1 - .05, '#17181c', { bottom: true }); sign('studio', -.9, y + .57, Z1 - .025, 3.6, 0, .7); sign('studio', -.9, y + .57, Z1 - .075, 3.6, Math.PI, .7);
  rod(b, [X1 + .02, y, Z1], [X1 + .02, y + .92, Z1], .022, '#c9a23a', 6);
  // the grey house with a door of glass, a rolled-down shutter, a case of sample pictures
  b.of('plaster', () => { b.box(13.6, 3.7, 1.4, 0, 0, -3.7, '#8b949c'); b.box(13.6, .16, 1.75, 0, 3.7, -3.6, '#b5b3aa', { bottom: true }); b.box(13.6, .5, .05, 0, 3.86, -2.75, '#a5a8a6'); b.box(13.6, .45, .04, 0, 0, -2.98, '#5b6066'); });
  b.box(1.1, 2.15, .05, -2.9, y, -2.98, '#3a4650'); b.box(.95, 2, .02, -2.9, y + .06, -2.95, '#7f99a6'); for (const s of [-1, 1]) b.box(.06, 2.2, .07, -2.9 + s * .55, y, -2.96, '#d8dadb'); b.box(.03, .3, .05, -2.52, y + .95, -2.92, '#d8dadb');
  b.of('metal', () => { for (let i = 0; i < 24; i++) b.box(2.8, .09, .05, 4.4, .25 + i * .1, -2.97, i % 2 ? '#8f7f73' : '#7a6b60'); }); b.box(1.5, 1.1, .08, .6, 1.15, -2.95, '#26292e'); for (let i = 0; i < 6; i++) { const x = .14 + (i % 3) * .46, Y = 1.24 + (i / 3 | 0) * .5; b.box(.38, .43, .02, x, Y, -2.9, ['#d8c9a8', '#7fa3c0', '#c98a7a', '#8fae7a', '#b9a0c0', '#e0d6c4'][i]); }
  sign('studio', -2.2, 2.93, -2.96, 4.6, 0, .8); for (let i = 0; i < 24; i++) b.box(.02 + hash(i) * .04, .3 + hash(i * 3) * .9, .01, -6.6 + hash(i * 7) * 13.2, 3.66 - .3 - hash(i * 3) * .9, -2.985, '#5e646a');
  // on the corner: a square post of concrete, half painted white, a leaning iron pole on its block, loose cables, weeds
  b.of('cement', () => { b.box(.38, 2.7, .38, 5.7, .1, -.12, '#a29d92'); b.box(.4, 1.7, .4, 5.7, .75, -.12, '#e4e2dc'); b.box(.42, .24, .42, 4.7, .02, .05, '#9c978a'); }); rod(b, [4.7, .2, .05], [4.95, 6.6, .02], .055, '#6b6a66', 8); for (let i = 0; i < 4; i++) rod(b, [4.88, 3.6 - i * .15, .03], [4.5 - i * .06, .35, -.42 + i * .05], .009, '#17171a', 4); weeds(b, 4.2, 6.6, -.35, .35, .05, 46, 7);
}
pulstudio.ditch = [[-6.8, 6.8, -1.75, 2.1, 1.05, -.62]]; pulstudio.solids = [[0, -3.7, 13.6, 1.4, 3.8], [-1, -1.95, 6.6, .08, 1.2], [5.7, -.12, .4, .4, 2.8], [4.7, .05, .3, .3, 6]];
pulstudio.floors = [[-5.6, -1.75, 2.8, 2.5, .16, .16], [6.2, -1.75, 1.6, 2.5, .16, .16], [-.95, -2.45, 6.8, 1.05, .32, .32]]; pulstudio.clear = [[0, -2, 13.6, 5.2]];

/* ---------- the waste plot of Hidayat Nagar ---------- */
const HW = 24;
export function kachra(b, sign) {
  const D = kachra.ditch[0], [x0, x1, dz, w, , wet] = D, near = x => Math.abs(x - 7.6) < 1.9;
  b.of('paver', () => { for (let i = 0; i < 12; i++) b.box(1.98, .06, .85, -11 + i * 2, .02, .3, ['#a2917f', '#96867a', '#ab9b8c'][i % 3]); }); ditch(b, D, .08, .3, .16, .24, near); for (let i = 0; i < 5; i++) raft(b, sign, x0 + 2 + i * 4.6, dz, .5 + hash(i) * .5, w * .42, wet, 4, i + 21);
  b.of('cement', () => b.box(3.6, .14, 1.6, 7.6, .02, dz, '#928c7d', { bottom: true })); b.of('soil', () => { b.box(HW, .06, 12, 0, 0, -8, '#7a6c59'); b.box(3, .02, 11, 7.4, .06, -7.5, '#8d7d66'); });
  // black mud scooped out and left to dry at the edge
  b.of('soil', () => { for (let i = 0; i < 14; i++) b.box(.3 + hash(i) * .4, .05 + hash(i * 3) * .06, .2 + hash(i * 5) * .3, -9 + hash(i * 7) * 12, .07, .1 + hash(i * 9) * .4, MUD[i % 4], { ry: hash(i) * 3 }); });
  // the carpet: thick near the lane, thin towards the back, a track through it at the slab
  const y = (x, z) => .07 + .2 * Math.max(0, 1 - Math.hypot((x + 3) / 9, (z + 5.4) / 4)) + .05 * Math.abs(Math.sin(x * 1.7) * Math.sin(z * 2.1)); b.of('soil', () => { for (let i = 0; i < 20; i++) for (let j = 0; j < 10; j++) { const u = -12 + i * .9, v = -2.6 - j * .8, A = (a, c) => [a, y(a, c) - .012, c]; b.quad(A(u, v), A(u + .9, v), A(u + .9, v - .8), A(u, v - .8), hash(i * 7 + j * 3) < .5 ? '#5f5546' : '#6b604f'); } });
  for (let i = 0; i < 11; i++) for (let j = 0; j < 5; j++) { const u = -10.9 + i * 2.15 + hash(i * 3 + j) * .5, v = -3.55 - j * 1.75 - hash(i + j * 5) * .4; if (Math.abs(u - 7.6) < 1.9 || hash(i * 7 + j * 3.3) < j * .13 - .1) continue; sign.goods.lay(j > 2 || u > 6 || hash(i + j * 9) < .2 ? 'kachra2' : 'kachra', u, v, 2.9, 2.7, (a, c) => (a > 6 ? .07 : y(a, c)) + .012 + (i * 5 + j * 3) % 4 * .006, hash(i * 5 + j) * TAU, 4); }
  for (let i = 0; i < 620; i++) { const u = -11.8 + hash(i * 1.37) * 23.4, v = -2.55 - hash(i * 2.41) ** 1.35 * 10.8; if (Math.abs(u - 7.5 + (v + 8) * .06) < 1.6 || hash(i * 3.9) < (-v - 5) / 14) continue; scrap(b, u, (u > 6 ? .07 : y(u, v)) + .02, v, i); }
  b.of('brick', () => { for (let i = 0; i < 30; i++) b.box(.23, .075, .11, 3.6 + hash(i) * 1.7, .1 + (i / 12 | 0) * .06, -2.9 - hash(i * 3) * .8, ['#a5492f', '#b3573a', '#94402a'][i % 3], { ry: hash(i * 5) * 3 }); });
  // the cart of the municipality: a box of dented sheet on three wheels, its flap hanging open
  b.at2(1.2, .12, -7.2, .55, () => { b.of('metal', () => { b.box(1.9, .08, 1.15, 0, .62, 0, '#6d5a4a', { bottom: true }); b.box(1.86, 1.25, 1.1, 0, .7, 0, '#9ba2a5', { bottom: true }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.box(.04, 1.25, .03, -.9 + i * .6, .7, s * .56, '#7c8488'); b.box(1.95, .05, .05, 0, 1.92, .55, '#6f777b'); b.box(1.95, .05, .05, 0, 1.92, -.55, '#6f777b'); b.box(.62, .62, .03, -.42, .62, .72, '#838b8e', { rx: .5 }); b.box(.7, .66, .02, -.42, 1.02, .565, '#2a2723'); for (let i = 0; i < 9; i++) b.box(.1 + hash(i) * .3, .05 + hash(i * 3) * .2, .012, -.8 + hash(i * 5) * 1.5, .75 + hash(i * 7), .562, '#8a5a3a'); }); for (const s of [-1, 1]) { b.geo(ring(), '#1c1c1e', { x: -.4, y: .34, z: s * .68 }); b.cyl(.05, .05, .06, -.4, .31, s * .68, '#8d9498', { seg: 8 }); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI; rod(b, [-.4 - Math.cos(a) * .32, .34 - Math.sin(a) * .32, s * .68], [-.4 + Math.cos(a) * .32, .34 + Math.sin(a) * .32, s * .68], .007, '#8d9498', 3); } } b.geo(ring(), '#1c1c1e', { x: 1.75, y: .34, z: 0 }); rod(b, [.9, .66, 0], [1.75, .62, 0], .025, '#3f6f4a', 6); rod(b, [1.75, .34, 0], [1.68, .98, 0], .022, '#3f6f4a', 6); rod(b, [1.68, .98, -.28], [1.68, .98, .28], .016, '#8d9498', 5); });
  for (let i = 0; i < 40; i++) scrap(b, 1 + (hash(i * 3) - .5) * 1.6, 2 + hash(i) * .08, -7.2 + (hash(i * 5) - .5) * .7, i + 77);
  b.of('cement', () => b.box(.2, 6.8, .2, -6.4, 0, -.22, '#a5a094')); weeds(b, -11.8, 11.8, -2.6, -2.1, .06, 60, 2); weeds(b, -11.8, 11.8, -13.6, -11.6, .05, 90, 4); leafyTree(b, 10.4, 0, -12.6, 6.8, 2.5, 0, 3, .9);
}
const ring = () => new THREE.TorusGeometry(.33, .035, 6, 18);
kachra.ditch = [[-12, 12, -1.15, .8, .8, -.34]]; kachra.solids = [[1.2, -7.2, 2.2, 1.7, 2], [10.4, -12.6, .5, .5, 4], [-6.4, -.22, .2, .2, 6]]; kachra.floors = [[7.6, -1.15, 3.6, 1.6, .16, .16]]; kachra.clear = [[0, -6.8, HW, 14]];

export const PLOTS = [['kachnala', kachnala, 708, -528, 1.3], ['pulstudio', pulstudio, 740, -534, 1.35], ['kachra', kachra, 1264, -955, .6]];

const wrk = o => man({ kind: 0, pant: '#4a4038', hat: 3, ...o });
export const LIFE = {
  kachnala: () => crew('kachnala', add => { add(6.2, -.55, Math.PI, { look: wrk({ shirt: '#e07a2a' }), move: { k: 'dig' } }); add(7.6, .5, -2, { look: man({ shirt: '#cfd8dc' }), move: { k: 'talk1', every: 12 } }); add(-3, .4, .3, { ...walker('kachnala', -14, .45, 14, .45), look: lady() }); }),
  pulstudio: () => crew('pulstudio', add => { add(-3.9, -2.45, 1.4, { y: .32, look: man({ shirt: '#33405a' }), move: { k: 'read', every: 13 } }); add(3, .5, Math.PI, { look: man(), move: { k: 'talk1', every: 9 } }); }),
  kachra: () => crew('kachra', add => { add(-1.6, .5, .2, { ...walker('kachra', -11, .4, 11, .4), look: man({ kind: 0, shirt: '#2a4a7a' }) }); add(-3.6, -6.2, 2.2, { y: .1, look: wrk({ kind: 0 }), move: { k: 'dig' } }); add(9.8, .5, -2.4, { look: lady(), move: { k: 'talk1', every: 8 } }); }),
};
export const PARKED = [['hatch', 'kachra', 8.2, -10.6, 1.2], ['bike', 'pulstudio', -5.9, .5, .4], ['scooter', 'pulstudio', -4.9, .5, .3]];
export function spots(spot, eat, { pay, once, loaded }) {
  const back = k => at(k, 0, 0).h + Math.PI;
  const dig = (k, x, z, y, name, label, n, lines) => spot({ ...at(k, x, z), y, r: 1.9, label: `${label}, ₹${n}`, when: () => !loaded(), run() { act('dig', { face: back(k), len: 9.5, at: 9, must: 0, run() { if (!once(name, 90)) return say('Enough for now. Come back later.'); pay(n); say(pick(lines)); } }); } });
  dig('kachnala', 4.4, -.25, 0, 'kachdig', 'Pull the leaves out of the drain', 40, ['The water moves half a metre, then stops at the next slab. ₹40.', 'Leaves, a lawyer\'s file cover, one shoe. ₹40.']);
  spot({ ...at('kachnala', -10.6, -.1), r: 1.7, label: 'Look into the hole in the slab', run() { act('examine', { face: back('kachnala'), at: 3, len: 4.2, say: pick(['Two bent bars and black water. Someone will put a branch in it before evening.', '"It has been like this since the rains," says a man who walks round it without looking.']) }); } });
  spot({ ...at('kachnala', 0, -3), y: .1, r: 2.2, label: 'Read the posters on the court wall', run() { act('examine', { face: back('kachnala'), at: 3, len: 4, say: pick(['The bar association votes soon. Every candidate is hard-working and has folded hands.', 'A battery shop, a coaching centre, and under them the posters of the last election.']) }); } });
  spot({ ...at('pulstudio', -2.9, -2.35), y: .32, r: 1.3, label: 'Have passport photos taken, ₹40', run() { if (G.money < 40) return say('You need ₹40'); G.money -= 40; act('examine', { face: back('pulstudio'), at: 3, len: 4.2, run() { say(pick(['"Chin down. Do not smile, it is for a form." Eight copies, blue background.', '"Eyes open, bhaiya." The third one is usable. Eight copies.'])); } }); } });
  dig('kachra', -3, -3.4, .1, 'kachradig', 'Sort plastic for the scrap dealer', 45, ['A sack of bottles and milk bags. The scrap dealer weighs it with his thumb on the scale. ₹45.', 'Mostly bags, and bags inside bags. ₹45.']);
  spot({ ...at('kachra', 9.6, -.1), r: 1.7, label: 'Ask the neighbours about the plot', run() { act('talk1', { face: back('kachra'), at: 2.4, say: pick(['"The cart came in October. The cart is still here. The driver is not."', '"At night they come from other mohallas with their bags. In the morning nobody has seen anybody."', '"The cows are the only ones who work here."']) }); } });
}
