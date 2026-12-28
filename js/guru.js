// The road from Arya Kanya Chauraha to Baksa Market after photographs of 28 November and 23 December 2026: a yellow garden wall with trees and long-leaved shrubs before the houses, the red board
// "Dayanand Marg" of the Arya Samaj between two rusty posts, raised cement steps before the shops, bamboo stuck upright to keep wheels off, paving blocks and brick stacks left along the edge; and after one of
// July 2026 the low shops of the town council at Baksa Market: white weathered parapet, yellow walls, a barrow shut up under blue plastic, a motorcycle under a grey cover. Where along the road each thing
// stands is a guess, and so is that the open shop sells tin trunks ("baksa" means trunk); the photograph shows one red board of a steel works. Local metres, +z towards the street.
import * as THREE from 'three';
import { hash } from './util.js';
import { rod } from './chowks.js';
import { steps } from './sarafa.js';
import { spotter } from './melaroad.js';
import { leafyTree } from './trees.js';
/** from Arya Kanya Chauraha to where the works end */
export const GURU = [[481, -528], [472, -534], [377, -624], [367, -637], [357, -657], [351, -665], [340, -674], [328, -676], [308, -668], [297, -670], [264, -694], [254, -699], [240, -702], [210, -706], [190, -710], [179, -716], [164, -729], [152, -749], [144, -768], [142, -793], [139, -802], [124, -833], [113, -857]];
const BL = ['#9c8d80', '#8d7f73', '#a99a8b', '#7f7267', '#b3a596', '#96705c'], BR = ['#a5492f', '#b3573a', '#94402a', '#bd6647'];
/** a shrub of long hanging leaves on a few stems */
function shrub(b, x, z, h, k, G = ['#3f6b2c', '#4f7d34', '#33591f', '#5f8a3c']) {
  for (let i = 0; i < 4; i++) rod(b, [x, 0, z], [x + (hash(i + k) - .5) * h * .4, h * .7, z + (hash(i * 3 + k) - .5) * h * .3], .018, '#5d4a34', 4);
  for (let i = 0; i < 150; i++) { const a = hash(i * 1.7 + k) * 6.283, v = .18 + hash(i * 2.3 + k) * .82, r = h * .3 * Math.sin(Math.min(1, v * 1.15) * 2.6) + .06, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r * .7, Y = v * h, L = .2 + hash(i * 5) * .14, c = Math.cos(a), s = Math.sin(a), w = .042; b.quad([X - s * w, Y, Z + c * w], [X + s * w, Y, Z - c * w], [X + c * L * .8 + s * .01, Y - L * .75, Z + s * L * .6 - c * .01], [X + c * L * .8 - s * .01, Y - L * .75, Z + s * L * .6 + c * .01], G[i % 4]); b.quad([X + s * w, Y, Z - c * w], [X - s * w, Y, Z + c * w], [X + c * L * .8 - s * .01, Y - L * .75, Z + s * L * .6 + c * .01], [X + c * L * .8 + s * .01, Y - L * .75, Z + s * L * .6 - c * .01], G[(i + 1) % 4]); }
}
/** the garden strip: a low yellow wall, earth, shrubs, a thin iron fence; with the street board or without it */
export function strip(b, sign, k, board, D, tree) {
  b.framed = true; const L = 5.6, F = D / 2; b.of('plaster', () => { b.box(L, .42, .14, 0, 0, F - .07, '#d9b01e'); for (const s of [-1, 1]) b.box(.14, .42, D, s * (L / 2 - .07), 0, 0, '#d0a61c'); b.box(L + .04, .05, .2, 0, .42, F - .07, '#a9a08e'); }); b.of('soil', () => b.box(L - .3, .3, D - .2, 0, 0, -.05, '#6d5a42'));
  for (let i = 0; i < 9; i++) rod(b, [-L / 2 + .2 + i * .65, .45, F - .2], [-L / 2 + .2 + i * .65, .95, F - .2], .01, '#2f3330', 4); for (const y of [.62, .92]) rod(b, [-L / 2 + .2, y, F - .2], [L / 2 - .2, y, F - .2], .01, '#2f3330', 4);
  for (let i = 0; i < 4; i++) shrub(b, -L / 2 + .7 + i * 1.4, -.1, 1.5 + hash(i + k) * 1.1, i * 7 + k); if (tree) leafyTree(b, .9, 0, -.08, 3.6, 1.7, 0, k, .7);
  if (board) { for (const s of [-1, 1]) rod(b, [-1.4 + s * .95, .3, F + .02], [-1.4 + s * .95, 3.1, F + .02], .03, '#8a4326', 6); for (const y of [1.62, 3]) rod(b, [-2.35, y, F + .02], [-.45, y, F + .02], .02, '#8a4326', 5); b.box(1.8, 1.24, .03, -1.4, 1.7, F + .03, '#7a1f28', { bottom: true }); sign('dmarg', -1.4, 1.72, F + .06, 1.76, 0, 1.2); }
  for (let i = 0; i < 14; i++) b.box(.22, .07, .11, L / 2 - .5 + (i % 2) * .24, .47 + (i >> 1) % 3 * .075, -.1 + (i / 6 | 0) * .13, BR[i % 4], { ry: (hash(i) - .5) * .2 });
}
/** the raised cement floor before a shop with the iron grating over the drain */
function chabutra(b, k) { b.framed = true; const c = ['#a39c8f', '#b0a797', '#968f84'][k % 3]; b.of('cement', () => { b.box(3.2, .24, .8, 0, 0, 0, c); b.box(1.1, .12, .3, .7, 0, .54, '#8d867a'); }); b.box(3.2, .03, .04, 0, .23, .4, '#7a7468'); for (let i = 0; i < 13; i++) b.box(.03, .02, .62, -1.45 + i * .1, .242, 0, '#4a4540'); for (const z of [-.3, .3]) b.box(1.3, .022, .03, -.85, .242, z, '#4a4540'); }
/** paving blocks thrown along the edge, or good ones stacked; earth and stones around */
function blocks(b, k) {
  b.framed = true; b.of('soil', () => { for (let i = 0; i < 8; i++) { const x0 = -2.4 + i * .6, x1 = x0 + .6, H = x => .3 * Math.max(0, 1 - (x / 2.4) ** 2) * (.7 + hash(Math.round(x * 5) + k) * .6), P = (x, z, y) => [x, .02 + y, z]; for (const s of [-1, 1]) { const q = [P(x0, s * .55, 0), P(x1, s * .55, 0), P(x1, 0, H(x1)), P(x0, 0, H(x0))]; b.quad(...(s > 0 ? q : q.reverse()), '#8f7a5c'); } } });
  b.of('cement', () => { for (let i = 0; i < 95; i++) { const x = (hash(i + k) + hash(i * 3 + k) - 1) * 2.3, z = (hash(i * 5 + k) - .5) * 1.05, y = Math.max(.02, .33 * (1 - (x / 2.4) ** 2) * (1 - Math.abs(z) * 1.6)); b.box(.2, .08, .11, x, y, z, BL[i % 6], { rx: (hash(i * 7) - .5) * 1.4, ry: hash(i * 11) * 3.1, rz: (hash(i * 13) - .5) * 1.4, bottom: true }); } });
}
/** a bamboo stuck upright in the sand with a rag, stones round its foot */
function pole(b, k) { b.framed = true; const t = (hash(k) - .5) * .3; rod(b, [0, 0, 0], [t, 2.5 + hash(k * 3) * .6, .08], .028, '#b99a5c', 6); for (let y = .4; y < 2.4; y += .42) b.cyl(.032, .032, .02, t * y / 2.8, y, .08 * y / 2.8, '#8f7440', { seg: 6 }); for (let i = 0; i < 6; i++) b.box(.16, .1, .12, Math.cos(i) * .16, 0, Math.sin(i) * .16, BR[i % 4], { ry: i }); if (k % 2) b.quad([t * .8, 2.2, .1], [t * .8 + .3, 2.1, .13], [t * .8 + .26, 1.85, .1], [t * .8, 1.95, .08], '#c8372f'); }
/** a motorcycle under a grey cover: one cloth over tank, seat and handlebar, its hem in folds above the wheels */
export function shrouded(b, k = 0) {
  b.framed = true; const c = ['#8d8f91', '#7a828c', '#a39f95'][k % 3], N = 30, M = 22, g = new THREE.PlaneGeometry(1, 1, N, M), a = g.attributes.position, bell = (x, m, w) => Math.exp(-(((x - m) / w) ** 2));
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const u = i / N, v = j / M * 2 - 1, x = -1 + u * 1.95, top = .74 + bell(x, -.75, .3) * .1 + bell(x, .12, .25) * .16 + bell(x, .5, .14) * .34 - bell(x, 1, .22) * .3, hw = .13 + bell(x, .5, .13) * .24 + bell(x, .1, .3) * .05, e = Math.min(1, Math.abs(v) / .38), dn = Math.max(0, (Math.abs(v) - .38) / .62), hem = .24 + Math.sin(x * 9 + k) * .05 + bell(x, .55, .3) * .05, fold = Math.sin(x * 23 + k * 2) * .035 * dn; a.setXYZ(j * (N + 1) + i, x + Math.sin(v * 5) * .02, top - e * e * .06 + (hem - top + .06) * dn, Math.sign(v) * (hw * Math.min(1, e) + dn * (.13 + fold))); }
  g.computeVertexNormals(); const q = g.clone(); q.index.array.reverse(); q.computeVertexNormals(); b.of('cloth', () => { b.geo(g, c, { smooth: true }); b.geo(q, c, { smooth: true }); for (const [x, t] of [[-1, .6], [.95, .47]]) { const w = x < 0 ? 1 : -1; const A = [x, .26, -.24 * w], B = [x, .26, .24 * w], C = [x, t + .1, .1 * w], D = [x, t + .1, -.1 * w]; b.quad(A, B, C, D, c); } });
  for (const x of [-.68, .68]) b.geo(new THREE.TorusGeometry(.24, .05, 6, 16), '#1d1d1f', { x, y: .29, z: 0 }); rod(b, [-.1, .3, .1], [-.2, 0, .3], .015, '#3a3d40', 5);
}
/** a barrow for the evening, shut: tin roof, flowered cloth, blue plastic tied round it */
export function shutBarrow(b, k = 0) {
  b.framed = true; const W = 2.1, D = 1.15, BL2 = '#2a6fb5'; for (const x of [-.6, .6]) for (const z of [-.62, .62]) { b.geo(new THREE.TorusGeometry(.33, .022, 5, 20), '#1d1e20', { x, y: .35, z }); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI; rod(b, [x + Math.cos(a) * .32, .35 + Math.sin(a) * .32, z], [x - Math.cos(a) * .32, .35 - Math.sin(a) * .32, z], .004, '#9aa0a2', 3); } }
  b.of('wood', () => { b.box(W, .1, D, 0, .74, 0, '#2f78b8', { bottom: true }); for (const s of [-1, 1]) b.box(W, .16, .05, 0, .8, s * D / 2, '#2a6ba6'); for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(.07, 1.1, .07, x * .95, .84, z * .5, '#6d5138'); }); b.of('metal', () => { b.quad([-1.3, 1.98, .85], [1.3, 1.94, .85], [1.3, 2.12, -.75], [-1.3, 2.14, -.75], '#8f8f8c'); b.quad([1.3, 1.93, .85], [-1.3, 1.97, .85], [-1.3, 2.13, -.75], [1.3, 2.11, -.75], '#5a5a58'); });
  b.of('cloth', () => { b.box(W - .1, .5, .02, 0, 1.47, .56, ['#8fb8a4', '#c9a98f'][k % 2]); for (let i = 0; i < 24; i++) b.box(.05, .05, .005, -.95 + (i % 12) * .17, 1.53 + (i / 12 | 0) * .2 + hash(i) * .06, .573, i % 3 ? '#e9e4d6' : '#b8506a'); });
  b.of('sheet', () => { const n = 8; for (let i = 0; i < n; i++) { const X = u => -1.05 + u * 2.1 / n, s = u => Math.sin(u / n * Math.PI), y = u => 1.42 - s(u) * .16, y2 = u => .98 - s(u) * .08 + hash(u + k) * .06, z = u => .6 + hash(u * 3 + k) * .05; b.quad([X(i), y2(i), z(i)], [X(i + 1), y2(i + 1), z(i + 1)], [X(i + 1), y(i + 1), z(i + 1) - .03], [X(i), y(i), z(i) - .03], i % 3 ? BL2 : '#3a80c4'); } b.quad([-1.07, .5, -.55], [-1.07, .42, .58], [-1.05, 1.5, .55], [-1.05, 1.6, -.55], BL2); b.quad([-1.07, .42, .58], [-1.07, .5, -.55], [-1.05, 1.6, -.55], [-1.05, 1.5, .55], '#1f5a96'); b.quad([1.06, .7, .58], [1.06, .72, -.55], [1.05, 1.6, -.55], [1.05, 1.5, .55], BL2); });
}
export function guruRoad({ place, nearestRoad, solidAt, addSolid, avoid, trade }) {
  const P = steps(GURU, 1), out = { cars: [], count: {}, spots: [], keep: [] }, spot = spotter({ nearestRoad, solidAt, avoid }, P, e => e.rank === 2), busy = [];
  const at = (p, u, v = 0) => [p.x + Math.cos(p.h) * u + Math.sin(p.h) * v, p.z - Math.sin(p.h) * u + Math.cos(p.h) * v], free = (p, w, d) => !busy.some(q => Math.hypot(q.x - p.x, q.z - p.z) < q.r + w + .3) && [-1, -.5, 0, .5, 1].every(u => { const [x, z] = at(p, u * w), n = nearestRoad(x, z, 0, 9, 0); return !solidAt(x, z, .2, d) && (!n || n.e.rank > 1 || n.d > n.e.w / 2 + d); });
  const shop = p => [1.2, 2, 3].some(v => trade(...at(p, 0, -v)));
  const row = (t, from, gap, os, w, d, f, ok = () => true, end = P.length - 8) => { let n = 0; for (const sd of [1, -1]) for (let s = from + (sd > 0 ? 0 : gap / 2); s < end; s += gap) { let done = false; for (let j = 0; j < gap * .8 && !done; j += 1.5) for (const o of os) { const k = Math.floor(s + j), p = spot(k, sd, o, d); if (!p || !free(p, w, d) || !ok(p)) continue; busy.push({ x: p.x, z: p.z, r: w }); out.spots.push({ ...p, t }); f(p, k, sd); n++; done = true; break; } } out.count[t] = n; };
  const draw = (p, r, f) => place({ x: p.x, z: p.z, h: p.h, r }, f);
  row('step', 20, 21, [1.9, 1.6, 1.35, 1.1, .9, .75], 1.7, .42, (p, k) => { draw(p, 3, b => chabutra(b, k)); }, shop);
  row('blocks', 26, 64, [.55, .75, 1], 2.4, .45, (p, k) => { addSolid(p.x, p.z, 3.4, .7, p.h, .34); draw(p, 4, b => blocks(b, k)); });
  row('barrow', 58, 96, [.95, 1.2, 1.5, 1.8], 1.3, .8, (p, k) => { addSolid(p.x, p.z, 2.2, 1.2, p.h, 2); draw(p, 3, b => shutBarrow(b, k)); });
  row('cover', 40, 70, [.6, .8, 1.1, 1.5], 1.1, .42, (p, k) => { addSolid(p.x, p.z, 2, .6, p.h, 1); draw(p, 2, b => shrouded(b, k)); });
  row('pole', 12, 30, [.25, .4, .6], .2, .15, (p, k) => { addSolid(p.x, p.z, .12, .12, 0, 2.4); draw(p, 2, b => pole(b, k)); });
  row('car', 48, 88, [1, 1.2, 1.5], 2.3, .95, (p, k, sd) => out.cars.push({ t: ['suv', 'hatch', 'sedan', 'erick'][(k * 7) % 4], x: p.x, z: p.z, h: P[k].h + (sd > 0 ? 0 : Math.PI), k: 'guru' }));
  return out;
}
/* ---------- the low council shops at Baksa Market ---------- */
/** a tin trunk painted with a border and flowers, clasp and handles */
const trunk = (b, x, y, z, s, k) => { const C = [['#2f6f9a', '#e8c23a'], ['#2f7a4a', '#e9e4d6'], ['#a83a2c', '#e8c23a'], ['#b9c0c4', '#8d9498'], ['#3f4f8a', '#e07a9a']][k % 5], w = .95 * s, h = .42 * s, d = .55 * s; b.of('metal', () => { b.box(w, h * .74, d, x, y, z, C[0]); b.box(w + .03, h * .26, d + .03, x, y + h * .74, z, C[0], { bottom: true }); }); const f = z + d / 2; for (const u of [-1, 1]) b.box(.03, h, .012, x + u * (w / 2 - .03), y, f + .012, C[1]); b.box(w, .02, .012, x, y + .03, f + .008, C[1]); b.box(.07, .13, .03, x, y + h * .6, f + .02, '#c9ced1'); if (k % 5 !== 3) for (const u of [-.28, .28]) { for (let i = 0; i < 5; i++) { const a = i * 1.257; b.box(.045, .045, .006, x + u * w + Math.cos(a) * .05, y + h * .34 + Math.sin(a) * .05, f + .008, C[1]); } b.box(.04, .04, .008, x + u * w, y + h * .34, f + .012, '#e8e4da'); } };
export function sandook(b, sign) {
  b.framed = true; const Y = '#d3a93a', WH = '#d9d8d2', H = 2.9, X = [-7.2, -3.6, 0, 3.6, 7.2]; b.of('cement', () => b.box(16.6, .16, 7.4, 0, 0, -2.6, '#9b958a'));
  // three of the shops are open or shuttered, the fourth is only a yellow wall with its door bricked up
  b.of('oldwall', () => { b.box(14.6, H, .24, 0, .16, -5.9, Y); for (const x of [-7.2, -3.6, 0, 3.6, 7.2]) b.box(.26, H, 4.9, x, .16, -3.5, Math.abs(x) > 7 ? Y : '#c9a03a'); b.box(3.4, H, .24, -5.4, .16, -1.2, Y); for (const x of X) b.box(.34, H, .3, x, .16, -1.1, '#e2dfd6'); });
  b.of('oldwall', () => { b.box(15.2, .16, 6, 0, H + .16, -3.2, WH, { bottom: true }); b.box(15.2, 1, .2, 0, H + .3, -.9, WH); for (const s of [-1, 1]) b.box(.2, .8, 5.4, s * 7.5, H + .3, -3.4, WH); b.box(15.4, .1, .9, 0, H + .06, -.62, '#b9b6ac', { bottom: true }); });
  b.of('brick', () => { b.box(9.5, 2.5, .22, 2.4, H + .32, -4.6, '#a5573f'); b.box(.22, 2.5, 1.3, -2.3, H + .32, -5.2, '#a5573f'); }); rod(b, [-1, H, -3], [-1, H + 3.4, -3], .03, '#6d5a42', 5);
  // shutter
  b.of('metal', () => { for (let i = 0; i < 22; i++) b.box(3.2, .1, .05 + (i % 2) * .03, -1.8, .2 + i * .125, -1.25, i % 2 ? '#7a6a5c' : '#8d7b6b'); b.box(3.2, .12, .1, -1.8, .16, -1.2, '#4a4540'); }); for (const s of [-1, 1]) b.box(.09, .14, .06, -1.8 + s * 1.2, .3, -1.16, '#2a2a2c');
  // open: trunks in piles, a cupboard, tin sheets, the anvil of the tinsmith
  b.box(6.6, .02, 4, 3.6, H + .12, -3.6, '#e9e2cc', { glow: .25, bottom: true }); let n = 0; for (const [x, z, m, s] of [[1.1, -4.9, 5, 1.1], [2.4, -4.9, 5, 1], [4.6, -4.9, 5, 1.1], [5.9, -4.9, 4, 1.05], [.75, -3.2, 4, .9], [6.5, -3.2, 4, .85], [2.6, -1.4, 3, .85], [4.55, -1.4, 3, .9]]) { let y = .16; for (let i = 0; i < m; i++) { const q = s * (1 - i * .07); trunk(b, x + (hash(n) - .5) * .06, y, z, q, n * 3 + i); y += .42 * q + .01; n++; } }
  b.of('metal', () => { b.box(.95, 1.85, .5, 3.55, .16, -5.3, '#7f8a94'); for (const s of [-1, 1]) b.box(.45, 1.7, .02, 3.55 + s * .23, .24, -5.04, '#8f9aa4'); b.box(.7, 1.3, .02, 6.9, .16, -1.7, '#b9c0c4', { rx: -.12 }); }); b.of('wood', () => b.box(.4, .36, .4, 1.55, .16, -.6, '#6d5138')); b.box(.36, .1, .16, 1.55, .52, -.6, '#4a4f52');
  // boards on the parapet
  b.box(5.2, 1.06, .1, 4, H + .44, -.68, '#8d1f1c'); sign('sandook', 4, H + .47, -.62, 5.1, 0, 1); 
  // left: blue plastic on poles over a cot, a plant thicket; before the wall the covered motorcycle and the shut barrow
  b.of('sheet', () => { b.quad([-10.3, 2.3, .4], [-7.4, 2.5, .4], [-7.4, 2.95, -2.6], [-10.3, 2.8, -2.6], '#2a6fb5'); b.quad([-7.4, 2.49, .4], [-10.3, 2.29, .4], [-10.3, 2.79, -2.6], [-7.4, 2.94, -2.6], '#1f5a96'); }); for (const [x, z, h] of [[-10.2, .3, 2.3], [-7.5, .3, 2.5], [-10.2, -2.5, 2.8]]) rod(b, [x, 0, z], [x, h, z], .045, '#7a5c3e', 6);
  b.of('wood', () => { b.box(1.9, .06, .9, -8.9, .42, -1.5, '#5f8fb0', { bottom: true }); for (const u of [-.88, .88]) for (const v of [-.4, .4]) b.box(.06, .42, .06, -8.9 + u, 0, -1.5 + v, '#4a7a9a'); }); b.of('cloth', () => { b.box(1.8, .06, .85, -8.9, .48, -1.5, '#e9e4d6'); b.box(1.8, .062, .16, -8.9, .48, -1.15, '#b03a3a'); });
  for (const [x, z, h] of [[-7.5, -.35, 2], [-6.95, -.3, 1.4]]) { b.cyl(.18, .13, .3, x, 0, z, '#a4552f', { seg: 10 }); shrub(b, x, z, h, x * 3, ['#4f8a30', '#63a03a', '#3f7526', '#76b04a']); }
  b.at2(-5.7, 0, .15, .12, () => shrouded(b, 0)); b.at2(-3.2, 0, .3, -.06, () => shutBarrow(b, 0));
}
sandook.solids = [[-5.4, -3.6, 3.8, 4.9, 4.2], [-1.8, -3.6, 3.6, 4.9, 4.2], [3.6, -5.2, 7.4, 1.6, 4.2], [7.25, -3.4, .3, 5, 4.2], [.75, -3.2, .9, .6, 1.7], [6.5, -3.2, .9, .6, 1.7], [2.6, -1.4, .9, .55, 1.2], [4.55, -1.4, .9, .55, 1.2], [3.6, -1.1, .3, .3, 3], [1.55, -.6, .4, .4, .6], [-5.7, .15, 2, .6, 1], [-3.2, .3, 2.2, 1.2, 2], [-8.9, -1.5, 1.9, .9, .5], [-7.3, -.35, .9, .5, 1.2]]; sandook.clear = [[-1.3, -2.8, 18, 7.4]]; sandook.r = 12;
