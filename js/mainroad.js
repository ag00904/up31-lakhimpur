// Main Road and its corners, drawn from photographs of the town found through Google image search: Hiralal Dharamshala in the bend of the
// overbridge, Hotel Ashirwad beside it, the bank building opposite the tehsil, the tree of Imli Chauraha, a corner of Sabzi Mandi and the
// stalls of Khaprail Bazar. Local metres, +z towards the street. Fronts follow the photographs; sides, backs and depths are guesses.
import * as THREE from 'three';
import { hash, TAU } from './util.js';
import { crown, leafyTree } from './trees.js';
import { rod } from './chowks.js';

const half = r => new THREE.CircleGeometry(r, 12, 0, Math.PI);
const shutter = (b, sign, x, z, w, h, ry = 0, y = .12) => sign.goods('shutter', x, y, z, w, h, ry);

/* ---------- Hiralal Dharamshala: three curved storeys, galleries with red pillars, pierced brick parapets, stained top ---------- */
const HD = (() => { // outline of the front as [x, z, normal angle]: a wide bow with round ends
  const R = 42, r = 4, a0 = Math.asin(15 / R), P = [], cx = (R - r) * Math.sin(a0), cz = (R - r) * Math.cos(a0) - R; P.push([-cx - r, -12, -Math.PI / 2]);
  for (let i = 0; i <= 6; i++) { const t = -Math.PI / 2 + (Math.PI / 2 - a0) * i / 6; P.push([-cx + r * Math.sin(t), cz + r * Math.cos(t), t]); }
  for (let i = 1; i < 12; i++) { const t = -a0 + 2 * a0 * i / 12; P.push([R * Math.sin(t), R * Math.cos(t) - R, t]); }
  for (let i = 0; i <= 6; i++) { const t = a0 + (Math.PI / 2 - a0) * i / 6; P.push([cx + r * Math.sin(t), cz + r * Math.cos(t), t]); }
  P.push([cx + r, -12, Math.PI / 2]); return P;
})();
export function dharamshala(b, sign) {
  b.framed = true; const C = '#e6dac6', C2 = '#efe7d6', RED = '#8c2f2a', IN = '#7fae9f', n = HD.length - 1, at = (i, y, o = 0) => { const [x, z, t] = HD[i]; return [x + Math.sin(t) * o, y, z + Math.cos(t) * o]; };
  const band = (y0, y1, o, col, inner = -1.9) => { for (let i = 0; i < n; i++) { const c = typeof col === 'function' ? col(i) : col; b.quad(at(i, y0, o), at(i + 1, y0, o), at(i + 1, y1, o), at(i, y1, o), c); if (inner !== null) { b.quad(at(i, y1, o), at(i + 1, y1, o), at(i + 1, y1, inner), at(i, y1, inner), '#cfc4b0'); b.quad(at(i, y0, inner), at(i + 1, y0, inner), at(i + 1, y0, o), at(i, y0, o), '#a89f90'); } } };
  const back = (y0, y1, col) => { for (let i = 0; i < n; i++) b.quad(at(i, y0, -1.9), at(i + 1, y0, -1.9), at(i + 1, y1, -1.9), at(i, y1, -1.9), typeof col === 'function' ? col(i) : col); };
  band(0, .14, .35, '#a79f92'); back(.14, 3.4, i => i % 2 ? '#d8ccb6' : '#cfc2ab'); back(5.2, 7.2, IN); back(9.1, 11, '#8fb8ab');
  band(3.4, 5.2, 0, i => i % 5 === 2 ? '#dccfb9' : C); band(7.2, 9.1, 0, C2); band(11, 12.9, 0, i => i % 4 === 1 ? '#d8cdb9' : C);
  for (const y of [5.2, 9.1, 12.9]) band(y - .14, y + .02, .13, '#d2c6b1', 0); for (const y of [3.4, 7.2, 11]) band(y - .02, y + .12, .07, '#c8bca6', 0);
  // roof and the plain sides
  for (let i = 0; i < n; i++) { const A = at(i, 12.4, -.2), B = at(i + 1, 12.4, -.2); b.quad(A, B, [B[0], 12.4, -12], [A[0], 12.4, -12], '#b3a892'); }
  const X = HD[n][0]; b.box(X * 2 - .1, 12.9, .3, 0, 0, -12, '#d3c7b0'); b.box(X * 2 - 4, 3, 3, 0, 12.4, -10, '#cdbfa6'); b.cyl(.9, .9, 1.6, 9, 12.4, -8, '#20242a', { seg: 10 });
  // pillars: square red ones below, slim round pairs in the galleries
  for (let i = 1; i < n; i++) { const [, , t] = HD[i], bend = i < 7 || i > n - 7; if (bend && i % 2 === 0) continue; { const p = at(i, 0, -.32); b.box(.36, 3.3, .36, p[0], .1, p[2], RED, { ry: t }); } for (const y of [5.2, 9.1]) for (const s of i % 2 ? [-.22, .22] : [0]) { const p = at(i, 0, -.26), X0 = p[0] + Math.cos(t) * s, Z0 = p[2] - Math.sin(t) * s; b.cyl(.13, .13, 2, X0, y, Z0, y > 8 ? '#a5503f' : RED, { seg: 7 }); b.box(.34, .12, .34, X0, y + 1.78, Z0, C2, { ry: t }); } }
  // pierced brickwork in the parapets of the galleries, doors behind them, black streaks of rain on the top
  for (let i = 0; i < n; i++) {
    const [ax, , az] = at(i, 0, .012), [cx, , cz] = at(i + 1, 0, .012), L = Math.hypot(cx - ax, cz - az), at1 = (u, y) => [ax + (cx - ax) * u, y, az + (cz - az) * u]; if (i === 0 || i === n - 1) { b.quad(at1(.3, 5.6), at1(.55, 5.6), at1(.55, 6.9), at1(.3, 6.9), '#4d3a30'); continue; }
    const m = Math.max(3, Math.round(L / .34)); for (const y0 of [4.1, 7.95]) if (y0 > 5 || i % 3 === 0) for (let j = 0; j < 4; j++) for (let k = 0; k < m; k++) { const u = (k + .2 + (j % 2) * .3) / m; if (u + .5 / m > .97) continue; b.quad(at1(u, y0 + j * .2), at1(u + .5 / m, y0 + j * .2), at1(u + .5 / m, y0 + j * .2 + .1), at1(u, y0 + j * .2 + .1), '#6d6355'); }
    for (let k = 0; k < 4; k++) { const u = hash(i * 7 + k) * .85, w = .04 + hash(i + k * 3) * .09, d = .5 + hash(i * 3 + k) * 1.2; b.quad(at1(u, 12.75 - d), at1(u + w, 12.75 - d), at1(u + w * 1.6, 12.75), at1(u - w * .3, 12.75), hash(k + i) < .5 ? '#8b8475' : '#a39a88'); }
    const q = at(i, 0, -1.87), r = at(i + 1, 0, -1.87), x = (q[0] + r[0]) / 2, z = (q[2] + r[2]) / 2, t = Math.atan2(HD[i][2] === HD[i + 1][2] ? Math.sin(HD[i][2]) : (Math.sin(HD[i][2]) + Math.sin(HD[i + 1][2])) / 2, (Math.cos(HD[i][2]) + Math.cos(HD[i + 1][2])) / 2);
    if (i > 6 && i < n - 6) { for (const y of [5.25, 9.15]) b.box(i % 2 ? 1 : 1.2, i % 2 ? 1.7 : 1, .08, x, i % 2 ? y : y + .7, z, i % 2 ? '#5a3a2a' : '#30524c', { ry: t }); shutter(b, sign, x, z, 2, 2.6, t); if (i % 4 === 1) sign.goods('posters', x + Math.sin(t) * .06, .6, z + Math.cos(t) * .06, 1.3, 1.3, t); }
  }
  // boards: the painted name above, traders' boards on the lower band; plastic chairs stacked in front as at the furniture shop
  sign('hd_name', 0, 7.42, .16, 6.6, 0, .56); sign('hd_furn', -9.3, 3.62, -.86, 5.2, -.22, 1.2); sign('hd_closed', 8.6, 3.7, -.72, 3.6, .2, .9); b.at2(-15.6, 0, -3.55, -1, () => { b.box(3, 1.5, .1, 0, 3.55, .55, '#f2efe6', { bottom: true }); sign('hd_furn', 0, 3.62, .62, 2.8, 0, 1.3); sign('hd_name', 0, 7.42, .5, 2.6, 0, .5); });
  for (let k = 0; k < 4; k++) for (let j = 0; j < 4 + k % 2; j++) { const x = -10.6 + k * .75, y = .14 + j * .13, c = ['#c8202c', '#1c5fa0', '#e9e4d6', '#5b2d1c'][k]; b.box(.5, .06, .48, x, y + .42, -.2 - k * .06, c, { bottom: true }); b.box(.5, .5, .05, x, y + .42, -.44 - k * .06, c); if (!j) for (const s of [-1, 1]) for (const q of [-1, 1]) b.box(.05, .42, .05, x + s * .2, y, -.2 - k * .06 + q * .18, c); }
}
dharamshala.solids = [[0, -6.2, 22, 11.6, 13], [-13.8, -7.4, 7.4, 9.4, 13], [13.8, -7.4, 7.4, 9.4, 13]];
dharamshala.clear = [[0, -5, 38, 16]];

/* ---------- Hotel Ashirwad: white floors with waved balconies edged in maroon, a tower of blue glass, a sweet shop below ---------- */
export function ashirwad(b, sign) {
  b.framed = true; const W = '#f1eee6', M = '#7c2420', S = '#dcd8ce', blk = (x0, x1, h, top) => { const w = x1 - x0, x = (x0 + x1) / 2; b.box(w, h, 11, x, 0, -5.5, W); b.box(w + .1, .25, 11.1, x, h, -5.5, S); b.box(w, 1.1, .2, x, h + .2, -.1, top); };
  blk(-8.6, -3, 14, W); blk(.5, 8.6, 16.6, W); b.box(3.5, 14.9, 10.4, -1.25, 0, -4.7, '#2b4d63'); b.box(3.7, .5, 10.6, -1.25, 14.9, -4.7, M);
  for (let j = 0; j < 12; j++) b.box(3.5, .05, .04, -1.25, 4.4 + j * .87, .52, '#16303e'); for (const x of [-2.4, -1.25, -.1]) b.box(.05, 10.4, .04, x, 4.4, .52, '#16303e'); for (let k = 0; k < 9; k++) b.quad(...(([x, y]) => [[x, y, .515], [x + 1.05, y, .515], [x + 1.05, y + .78, .515], [x, y + .78, .515]])([[-2.95, -2.35, -1.2, -.05][k % 4 === 3 ? 0 : k % 4], 4.46 + (k * 5 % 12) * .87]), k % 2 ? '#3f6a84' : '#54839c');
  // a balcony: white band, its rail a row of maroon waves with fans in the dips
  const balcony = (x0, x1, y, waves) => { const w = x1 - x0, x = (x0 + x1) / 2; b.box(w, .14, 1.35, x, y - .14, .62, S, { bottom: true }); b.box(w, .72, .12, x, y - .14, 1.28, W, { bottom: true }); for (const s of [x0 + .06, x1 - .06]) b.box(.12, .8, 1.3, s, y - .14, .62, W); const m = waves * 8; for (let i = 0; i < m; i++) { const f = u => y + .6 + .34 * Math.abs(Math.sin(u * Math.PI * waves)), a = i / m, c = (i + 1) / m, xa = x0 + w * a, xc = x0 + w * c; b.quad([xa, y + .5, 1.35], [xc, y + .5, 1.35], [xc, f(c) - .1, 1.35], [xa, f(a) - .1, 1.35], W); b.quad([xa, f(a) - .12, 1.38], [xc, f(c) - .12, 1.38], [xc, f(c) + .02, 1.38], [xa, f(a) + .02, 1.38], M); b.quad([xa, f(a) + .02, 1.38], [xc, f(c) + .02, 1.38], [xc, f(c) + .02, 1.2], [xa, f(a) + .02, 1.2], M); }
    for (let i = 1; i < waves; i++) { const X = x0 + w * i / waves; b.geo(half(.36), M, { x: X, y: y + .62, z: 1.33 }); for (const r of [.5, 1, 1.57, 2.14, 2.64]) rod(b, [X, y + .64, 1.39], [X + Math.cos(r) * .5, y + .64 + Math.sin(r) * .4, 1.39], .02, M, 3); } };
  const wall = (x0, x1, y, k) => { const w = x1 - x0; b.box(.42, 3.1, .5, k ? x1 - .3 : x0 + .3, y, .05, M); for (const [u, t] of k ? [[.22, 1], [.5, 0], [.76, 1]] : [[.45, 1], [.85, 0]]) { const X = x0 + w * u; if (t) { b.box(1.1, .9, .06, X, y + .9, .03, '#23262b'); b.geo(half(.55), '#23262b', { x: X, y: y + 1.8, z: .062 }); for (const s of [-.2, .2]) b.box(.03, 1.3, .03, X + s, y + .9, .08, '#5b5f66'); } else b.box(.85, 2, .06, X, y + .1, .03, '#93472f'); } b.box(.6, .3, .06, x0 + w * .62, y + 2.3, .03, '#2f3338'); };
  for (const [i, y] of [4.1, 7.3, 10.5].entries()) { wall(-8.6, -3, y, 0); balcony(-8.75, -3.05, y, 3); wall(.5, 8.6, y + .5, 1); balcony(.55, 8.75, y + .5, 4); b.box(.85, .6, .5, i % 2 ? -5 : 2.7, y + 1.5, .3, '#d8d9d4'); } balcony(-8.75, -3.05, 13.6, 3); balcony(.55, 8.75, 14.2, 4);
  // ground floor: sweets, the way in, the tall window of the restaurant and a juice shop
  b.box(5.4, 3, .1, -5.8, 0, .02, '#2a2320'); sign.goods('sweets', -6.9, .1, .1, 2.6, 2.6); sign.goods('packets', -4.4, .1, .1, 2, 2.5); b.box(4.8, .95, .7, -5.9, 0, .7, '#c9d0d2'); b.box(4.6, .04, .6, -5.9, .95, .7, '#eef3f3'); sign('aw_sweets', -5.85, 2.72, .3, 5.4, 0, 1.12);
  b.box(2.8, 3.1, .1, -1.25, 0, .54, '#1d1a18'); b.box(1.2, 2.3, .05, -1.8, .1, .6, '#6d5a3c'); b.box(.9, 2.2, .05, -.4, .1, .6, '#0f0d0c'); sign('aw_hotel', -1.25, 4.3, .56, 3.3, 0, 1.15);
  const awn = (x, w, y, z, A, B, d = 1.3) => { const m = Math.round(w / .55); for (let i = 0; i < m; i++) { const xa = x - w / 2 + w * i / m, xc = xa + w / m, c = i % 2 ? A : B; b.quad([xa, y - .5, z + d], [xc, y - .5, z + d], [xc, y, z], [xa, y, z], c); b.quad([xc, y - .5, z + d], [xa, y - .5, z + d], [xa, y, z], [xc, y, z], c); b.box(w / m, .2, .03, (xa + xc) / 2, y - .7, z + d, c); } };
  awn(-1.25, 3.4, 3.75, .55, '#b8352c', '#e8dcc0', 1.4); b.box(4, .6, .3, 2.75, 5.1, .12, '#5d5148'); sign.goods('shutter', 2.75, 3.95, .03, 3.8, 1.15); b.box(4, 3.4, .06, 2.75, .55, .02, '#1a2228'); for (const x of [.8, 2.1, 3.4, 4.7]) b.box(.09, 3.4, .06, x, .55, .06, '#e6e6e0'); for (const y of [.55, 2.2, 3.9]) b.box(4, .09, .06, 2.75, y, .06, '#e6e6e0'); for (const x of [1.4, 4.2]) { b.box(.95, .75, .4, x, 0, .3, '#e4e4de'); b.cyl(.3, .3, .02, x, .37, .51, '#8a8f92', { rx: Math.PI / 2, seg: 12 }); }
  sign('aw_swaad', 2.75, 3.86, .1, 3.4, 0, .6); b.box(3.4, 2.7, .1, 6.8, 0, .02, '#241d18'); sign.goods('packets', 6.8, .1, .1, 3, 2.4); b.box(3, .9, .6, 6.8, 0, .6, '#b8352c'); awn(6.8, 3.6, 3.5, .05, '#d08a1e', '#a5322a', 1.7); sign('aw_juice', 6.8, 3.55, .1, 3.4, 0, .5);
  b.box(.9, .4, .9, 2, 17.7, -3, W); b.geo(new THREE.SphereGeometry(.7, 10, 5, 0, TAU, 0, 1), '#8b8f92', { x: -2.6, y: 15.9, z: -.3, rx: -2 }); for (let i = 0; i <= 6; i++) b.cyl(.025, .025, .9, -2.9 + i * .55, 15.4, .4, '#6e2a24', { seg: 4 }); b.box(3.5, .05, .05, -1.25, 16.25, .4, '#6e2a24');
}
ashirwad.solids = [[0, -5.2, 17.4, 11.6, 16]];
ashirwad.clear = [[0, -4.6, 18, 13.4]];

/* ---------- The bank building opposite the tehsil: blue-grey frame, brick-red fins, orange board; a cloth shop with a bare frame beside it ---------- */
export function bank(b, sign) {
  b.framed = true; const G = '#6d8795', G2 = '#5a7280', R = '#c24a34', W = 13; b.box(W, 16.2, 10, 0, 0, -5.6, '#738c99'); b.box(W + .3, .5, 10.4, 0, 16.2, -5.6, G2);
  for (const y of [3.7, 6.9, 10.1, 13.3]) b.box(W + .2, .42, .9, 0, y - .42, -.28, G, { bottom: true }); for (let i = 0; i <= 4; i++) b.box(.42, 12.6, .8, -W / 2 + .2 + i * (W - .4) / 4, 3.6, -.24, G2);
  for (let f = 0; f < 4; f++) for (let i = 0; i < 4; i++) { const y = 3.72 + f * 3.2, x0 = -W / 2 + .45 + i * 3.15, fin = (i + f) % 2 ? 1 : 0, wx = x0 + (fin ? 1.95 : .85), rx = x0 + (fin ? .6 : 2.15); if (!f) { b.box(2.7, 2.5, .06, x0 + 1.4, y + .1, -.58, '#1e272d'); continue; } b.box(1.5, 2.5, .06, wx, y + .1, -.58, '#1e272d'); for (const s of [-.75, 0, .75]) b.box(.09, 2.5, .1, wx + s, y + .1, -.54, '#93a6b0'); b.box(1.5, .09, .1, wx, y + 1.7, -.54, '#93a6b0'); for (let k = 0; k < 8; k++) b.box(1.15, .2, .34, rx, y + .12 + k * .32, -.42, k % 2 ? R : '#d9654a', { bottom: true }); b.box(1.2, 2.55, .06, rx, y + .1, -.58, '#8e3323'); }
  for (const y of [4.6, 7.8, 11]) for (const z of [-3, -6.4]) for (const q of [-1, 1]) { b.box(.05, 1.3, 1.1, q * 6.52, y, z, '#2a343a'); b.box(.4, .08, 1.5, q * 6.7, y + 1.4, z, G2, { bottom: true }); } for (const q of [-1, 1]) { b.cyl(.06, .06, 15, q * 6.6, .5, -8.6, '#8b9296', { seg: 5 }); for (let k = 0; k < 7; k++) { const z = -1.2 - k * 1.35, d = 1 + hash(k * 3 + q) * 2.6, X = q * 6.515, P = [[X, 16.1 - d, z], [X, 16.1 - d, z - .25], [X, 16.1, z - .5], [X, 16.1, z + .15]]; b.quad(...(q > 0 ? P : P.reverse()), '#5f7580'); } }
  // railing of the first floor, the board, cooling units, the shutter and the notices beside the door
  for (let i = 0; i <= 26; i++) b.box(.05, .8, .05, -W / 2 + .3 + i * .476, 3.72, .2, '#a9b8c0'); b.box(W, .07, .07, 0, 4.5, .2, '#a9b8c0'); b.box(6.6, 1.75, .12, 1.4, 3.1, .3, '#d9581a', { bottom: true }); sign('mb_bank', 1.4, 3.14, .37, 6.4, 0, 1.6);
  for (const x of [-3.6, -4.8]) { b.box(.95, .7, .4, x, 2.5, .05, '#e2e4df'); b.cyl(.28, .28, .02, x, 2.82, .26, '#7d858a', { rx: Math.PI / 2, seg: 12 }); }
  b.box(W, 3.25, .1, 0, 0, -.55, '#b9c6cc'); b.box(1.3, 2.3, .06, 1.2, .1, -.47, '#5f9fc0'); b.box(2.2, .62, .08, 1.2, 2.45, -.42, '#c8202c'); sign('mb_open', 1.2, 2.47, -.37, 2.1, 0, .56); sign.goods('posters', -.5, .4, -.48, 1.2, 1.9); sign.goods('posters', 2.7, .4, -.48, 1.1, 1.9); sign.goods('shutter', 5, .1, -.48, 2.6, 2.7); sign.goods('shutter', -4.6, .1, -.48, 2.9, 2.3); sign('mb_atm', -2.1, 1, -.44, 1.2, 0, 1.3);
  for (let i = 0; i <= 5; i++) { b.box(.05, 1.05, .05, 3.6 + i * .5, 0, 1.1, '#7b8489'); } b.box(2.6, .05, .05, 4.85, 1, 1.1, '#7b8489'); b.box(2.6, .05, .05, 4.85, .5, 1.1, '#7b8489'); b.box(W, .12, 1.6, 0, 0, .3, '#a8a196');
  // the cloth merchant beyond it
  const x0 = -10.3, T = '#b39a7e'; b.box(7, 11.6, 9, x0, 0, -5.1, '#a98f74'); for (const y of [3.4, 6.7, 9.9]) { b.box(7.2, .24, 2, x0, y - .24, -.1, T, { bottom: true }); b.box(7.2, .75, .12, x0, y, .84, y > 6 ? '#a5523c' : '#c9b79c'); b.box(5.9, 2, .06, x0, y + .5, -.58, '#2a2624'); for (const s of [-3.4, 0, 3.4]) b.box(.3, 3, .3, x0 + s, y, .6, T); } b.box(1.5, 3.1, .1, x0 - 1.6, 6.8, -.5, '#b8392c'); b.box(7.2, .2, 2, x0, 11.9, -.1, T, { bottom: true }); for (const s of [-3.3, -1.2, 1, 3.2]) b.cyl(.03, .03, 1.1, x0 + s, 12.1, .5, '#7a4a2a', { seg: 4 });
  b.box(6.6, 3, .1, x0, 0, -.55, '#2b211b'); sign.goods('bolts', x0 - 1.6, .1, -.46, 3, 2.5); sign.goods('saree', x0 + 1.7, .1, -.46, 3, 2.6); b.box(6.4, .06, .06, x0, 2.75, 1.05, '#8b8f92'); for (let i = 0; i < 3; i++) { sign.goods(['kurta', 'saree', 'kurta'][i], x0 - 2.1 + i * 2.1, 1.05, 1.06, 2, 1.7); sign.goods(['kurta', 'saree', 'kurta'][i], x0 - 2.1 + i * 2.1, 1.05, 1.03, 2, 1.7, Math.PI); } sign.goods('kurta', x0 - 1.7, 4.1, .92, 3, 2.2); sign('mb_cloth', x0, 3.42, .92, 6.2, 0, .72);
}
bank.solids = [[0, -5.3, 13.2, 10.6, 16], [-10.3, -5.2, 7, 9.4, 12]];
bank.clear = [[-3.6, -4.7, 21, 12]];

/* ---------- Imli Chauraha: one great spreading tree on a round platform, stalls under blue sheets round the edge ---------- */
export function imli(b, sign) {
  b.framed = true; const S = 26, ring = (r0, r1, y0, y1, col) => { for (let i = 0; i < S; i++) { const a = i / S * TAU, e = (i + 1) / S * TAU, p = (r, q, y) => [Math.sin(q) * r, y, Math.cos(q) * r]; b.quad(p(r0, a, y0), p(r0, e, y0), p(r1, e, y1), p(r1, a, y1), typeof col === 'function' ? col(i) : col); } };
  ring(11.5, 0, .02, .035, i => i % 2 ? '#8d877d' : '#8a847a'); ring(3.35, 3.35, 0, .34, i => i % 2 ? '#d9d4c8' : '#c9522e'); ring(3.35, 2.5, .34, .34, '#b5ada0'); ring(2.5, 2.5, .34, .8, '#c9c1b3'); ring(2.5, 0, .8, .82, '#a99f90');
  // trunk that forks low, and a crown as wide as in the picture from above
  const bark = '#5c4a3a'; b.cyl(.95, .62, 3.2, 0, .8, 0, bark, { seg: 10 }); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; b.cyl(.34, .12, 1.3, Math.sin(a) * .75, .8, Math.cos(a) * .75, bark, { seg: 5 }); }
  for (let i = 0; i < 7; i++) { const a = i * 2.4 + .3, r = 2.6 + hash(i) * 1.4, y = 6.4 + hash(i * 3) * 1.6; rod(b, [Math.sin(a) * .2, 3.6, Math.cos(a) * .2], [Math.sin(a) * r, y, Math.cos(a) * r], .17, bark, 5); } rod(b, [0, 3.6, 0], [.3, 9, .2], .28, bark, 6);
  for (let i = 0; i < 7; i++) { const a = i * TAU / 7; crown(b, Math.sin(a) * 3.7, 7.4 + hash(i * 5) * 1.1, Math.cos(a) * 3.7, 2.9, .82, 1, i * 3 + 1, .92 + hash(i) * .16, 26); } for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .4; crown(b, Math.sin(a) * 1.9, 9.9, Math.cos(a) * 1.9, 2.8, .85, 1, i * 5 + 40, 1.05, 24); } crown(b, 0, 11.3, 0, 2.5, .8, 1, 77, 1.12, 24);
  // threads round the trunk, a small lamp niche, the board
  for (const y of [1.7, 1.85, 2, 2.2]) b.cyl(.86, .85, .04, 0, y, 0, y > 1.9 ? '#e0b52c' : '#c4281c', { seg: 12 }); for (const s of [-1, 1]) b.cyl(.04, .04, 2.6, s * 1.5, .34, 2.95, '#8f9699', { seg: 6 }); b.box(3.3, .8, .06, 0, 2.2, 2.95, '#0d6a4c', { bottom: true }); sign('im_name', 0, 2.24, 2.99, 3.1, 0, .7);
  // stalls on the outer edge, away from the roads
  for (const [k, a] of [[0, -2.45], [1, -1.95], [2, -1.45], [3, 2.75]]) b.at2(Math.sin(a) * 9.6, 0, Math.cos(a) * 9.6, a + Math.PI, () => stall(b, sign, k));
}
imli.solids = [[0, 0, 4.6, 4.6, 1], [0, 0, 6.4, 2.4, 1], [0, 0, 2.4, 6.4, 1], [0, 0, 1.6, 1.6, 9]];
imli.clear = [[0, 0, 23, 23]];

/** a roadside stall: 0 fruit cart under an umbrella, 1 bangles, 2 sweets and snacks in baskets, 3 blue sheet on bamboo with cloth, 4 red hangings */
export function stall(b, sign, k) { b.sell(() => openStall(b, sign, k), k > 2 ? 2.9 : 1.95, 1.1, k > 2 ? .95 : 1.2); }
function openStall(b, sign, k) {
  const wood = '#8a6238', cart = c => { b.box(1.9, .09, 1.05, 0, .78, 0, wood, { bottom: true }); b.box(1.94, .16, .05, 0, .74, .54, c); for (const x of [-.75, .75]) { b.geo(new THREE.CylinderGeometry(.3, .3, .06, 12).rotateX(Math.PI / 2), '#26262a', { x, y: .3, z: .5 }); b.geo(new THREE.CylinderGeometry(.3, .3, .06, 12).rotateX(Math.PI / 2), '#26262a', { x, y: .3, z: -.5 }); b.box(.06, .5, .9, x, .3, 0, wood); } };
  const parasol = (c, c2, r = 1.25, y = 2.35) => { b.cyl(.03, .03, y, 0, 0, -.42, '#9aa0a3', { seg: 5 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, e = (i + 1) / 8 * TAU, p = q => [Math.sin(q) * r, y - .32, -.2 + Math.cos(q) * r]; b.tri(p(a), p(e), [0, y + .12, -.2], i % 2 ? c : c2); b.tri(p(e), p(a), [0, y + .12, -.2], i % 2 ? c : c2); } };
  b.bulb(.2, k > 3 ? 2.1 : 1.95, k > 2 ? .3 : .1);
  if (k === 0) { cart('#2a7a4a'); parasol('#c8202c', '#e9b62a'); for (let i = 0; i < 18; i++) b.geo(new THREE.SphereGeometry(.1, 6, 4), ['#e8761c', '#c8202c', '#e8c22c', '#7fae3a'][(i / 5) | 0], { x: -.75 + (i % 9) * .19, y: .93 + (i > 8 ? .09 : 0), z: .15 + (i % 2) * .2 }); b.box(.4, .3, .3, .6, .87, -.25, '#c9a66b'); }
  else if (k === 1) { cart('#6b2060'); parasol('#d6457e', '#f1e6e2'); sign.goods('bangles', 0, .88, -.44, 1.8, .95); b.box(1.8, .95, .03, 0, .88, -.47, '#3a1c2c'); for (let i = 0; i < 10; i++) b.cyl(.07, .07, .22, -.8 + i * .18, .87, .2, ['#c8202c', '#e8c22c', '#2f8a42', '#b8287e'][i % 4], { seg: 7 }); }
  else if (k === 2) { cart('#1c5fa0'); parasol('#c8202c', '#a5182a', 1.35); for (let i = 0; i < 6; i++) { const x = -.7 + (i % 3) * .7, z = i > 2 ? -.22 : .24; b.cyl(.2, .29, .14, x, .87, z, '#b58a4e', { seg: 9 }); b.geo(new THREE.SphereGeometry(.26, 8, 4, 0, TAU, 0, 1.4), ['#e0a13a', '#d9d2c0', '#b5541c', '#e8c22c', '#c98a4a', '#e6d6a8'][i], { x, y: .95, z, sy: .6 }); } }
  else if (k === 3) { for (const x of [-1.6, 1.6]) for (const [z, h] of [[-.9, 2.8], [1, 2.3]]) b.cyl(.04, .035, h, x, 0, z, '#a98f5a', { seg: 5 }); const B = '#2f6fb0', q = [[-1.8, 2.25, 1.2], [1.8, 2.2, 1.2], [1.8, 2.85, -1.1], [-1.8, 2.8, -1.1]], m = [0, 2.3, .1]; for (let i = 0; i < 4; i++) { b.tri(q[i], q[(i + 1) % 4], m, i % 2 ? B : '#2a65a4'); b.tri(q[(i + 1) % 4], q[i], m, '#24568c'); } b.box(3, .7, 1.1, 0, 0, 0, wood); b.box(3.1, .05, 1.2, 0, .7, 0, '#c9a24a'); sign.goods('saree', 0, .85, -.85, 3, 1.75); for (let i = 0; i < 7; i++) b.box(.36, .1 + hash(i) * .25, .5, -1.25 + i * .42, .75, .1, ['#a3123a', '#0f6b5c', '#b4810f', '#1d3f8a', '#d6457e', '#e9e4d6', '#5b1f73'][i]); }
  else { for (const x of [-1.4, 1.4]) b.cyl(.035, .035, 2.4, x, 0, -.3, '#a98f5a', { seg: 5 }); b.box(3, .05, .05, 0, 2.35, -.3, '#a98f5a'); sign.goods('chunri', 0, .75, -.26, 2.8, 1.6); sign.goods('chunri', 0, .75, -.33, 2.8, 1.6, Math.PI); b.box(2.6, .55, .8, 0, 0, .15, '#b3201b'); sign.goods('puja', 0, .56, .15, 2.4, .5); }
}

/* ---------- A corner of Sabzi Mandi: tall cream house with an arched window, the yellow house with its gable, a snack counter, sheets over the vegetables ---------- */
export function sabzi(b, sign) {
  b.framed = true; const CR = '#ece2d0', Y = '#e2c758', Y2 = '#f0dd86'; b.box(6, 10.6, 9, -7, 0, -5.4, CR); b.box(6.2, .3, 9.2, -7, 10.6, -5.4, '#dcd0ba'); b.box(6, .9, .16, -7, 10.8, -.95, CR); for (const s of [-1, 1]) b.box(.3, 10.6, .2, -7 + s * 2.85, 0, -.86, '#f5eedf');
  b.box(2.9, .85, .06, -7, 7.2, -.87, '#5d6a70'); b.geo(half(1.45), '#5d6a70', { x: -7, y: 8.05, z: -.838 }); b.geo(new THREE.RingGeometry(1.45, 1.62, 14, 1, 0, Math.PI), '#cdbfa6', { x: -7, y: 8.05, z: -.82 }); for (let i = 0; i < 11; i++) b.box(.04, .95, .04, -8.35 + i * .27, 7.1, -.72, '#e8e4da'); b.box(2.9, .06, .06, -7, 8.05, -.72, '#e8e4da');
  b.box(1.5, 1.6, .06, -6.6, 4.9, -.87, '#3a2f28'); for (let i = 0; i < 6; i++) b.box(.04, 1.6, .04, -7.2 + i * .24, 4.9, -.8, '#8b7a62'); b.box(1.9, .1, .6, -6.6, 6.6, -.6, '#dcd0ba', { bottom: true }); sign('sm_cloth', -7, 3.3, -.82, 5.5, 0, 1.25); b.box(5.6, 3, .1, -7, 0, -.88, '#3a332c'); for (let i = 0; i < 20; i++) b.box(.05, 2.9, .05, -9.6 + i * .275, .05, -.78, '#57524a');
  // yellow house
  b.box(8, 6.7, 8.6, 0, 0, -5.6, Y); b.prism([[-9.9, 6.7], [-.9, 6.7], [-.9, 6.8], [-9.9, 6.8]], 8.3, '#c9b04a', {}); { const g = [[-4.2, 6.7], [4.2, 6.7], [0, 8.6]]; b.tri([g[0][0], g[0][1], -.9], [g[1][0], g[1][1], -.9], [0, 8.6, -.9], Y2); b.tri([g[1][0], g[1][1], -1.1], [g[0][0], g[0][1], -1.1], [0, 8.6, -1.1], Y); rod(b, [-4.3, 6.75, -.85], [0, 8.7, -.85], .11, '#b89a3a', 4); rod(b, [4.3, 6.75, -.85], [0, 8.7, -.85], .11, '#b89a3a', 4); }
  b.box(8.1, .2, 2, 0, 3.5, -.4, Y2, { bottom: true }); for (let i = 0; i <= 22; i++) b.cyl(.06, .05, .72, -3.85 + i * .35, 3.7, .5, Y2, { seg: 6 }); b.box(8.1, .13, .2, 0, 4.42, .5, Y); for (const x of [-3.8, -1.3, 1.3, 3.8]) { b.cyl(.17, .14, 2.3, x, 4.4, .3, '#f4ecc8', { seg: 9 }); b.box(.44, .16, .44, x, 6.5, .3, Y2); } b.box(8.2, .2, 1.6, 0, 6.66, -.3, Y2, { bottom: true }); for (const x of [-2.5, 0, 2.5]) { b.box(1.05, 2.1, .06, x, 3.72, -1.27, x ? '#4f6a4a' : '#6a4a2e'); b.box(1.3, .14, .1, x, 5.85, -1.25, '#b89a3a'); }
  b.box(7.6, 3.2, .1, 0, 0, -1.28, '#2d2620'); b.box(3.8, .95, 1.5, -2, 2.6, -.3, '#36505a', { bottom: true }); sign('sm_cafe', -2, 2.72, .46, 3, 0, .7); for (let i = 0; i < 9; i++) b.quad([-3.8 + i * .42, 2.6, .44], [-3.38 + i * .42, 2.6, .44], [-3.5 + i * .42, 2.34, .44], [-3.68 + i * .42, 2.34, .44], '#b8542c'); b.box(2.9, 1.05, .75, -2.1, 0, .85, '#aeb4b6'); b.box(3, .05, .85, -2.1, 1.05, .85, '#dfe4e5'); sign('sm_menu', -2.1, .22, 1.23, 2.5, 0, .62); for (const s of [-1.35, 0, 1.35]) b.box(.04, .4, .04, -2.1 + s, 1.1, 1.15, '#c9ced2'); b.box(2.75, .04, .04, -2.1, 1.5, 1.15, '#c9ced2'); sign.goods('sweets', 2, .1, -1.2, 3.2, 2.7); b.box(3.4, .06, 1.8, 2.1, 2.95, -.2, '#6f8a90', { bottom: true });
  // vegetables on the ground and on low planks under black and blue sheets, a pipal over them
  leafyTree(b, 10.6, 0, -3.6, 5.6, 4.2, 1, 9, 1); for (const [x, z, ry, c] of [[6.8, -1.4, .1, '#24272b'], [10.4, .6, -.15, '#2f5f96'], [7.4, -5.4, .05, '#2b2f33']]) b.at2(x, 0, z, ry, () => { for (const s of [-1.6, 1.6]) for (const t of [-1.2, 1.2]) b.cyl(.04, .035, t < 0 ? 2.6 : 2.2, s, 0, t, '#a98f5a', { seg: 5 }); const q = [[-1.8, 2.15, 1.4], [1.8, 2.2, 1.4], [1.8, 2.65, -1.4], [-1.8, 2.6, -1.4]], m = [.2, 2.12, .1]; for (let i = 0; i < 4; i++) { b.tri(q[i], q[(i + 1) % 4], m, c); b.tri(q[(i + 1) % 4], q[i], m, c); } b.box(3, .3, 1.6, 0, 0, 0, '#9a7a50'); for (let i = 0; i < 10; i++) { const X = -1.2 + (i % 5) * .6, Z = i > 4 ? .4 : -.35; b.cyl(.24, .3, .12, X, .3, Z, '#b58a4e', { seg: 8 }); b.geo(new THREE.SphereGeometry(.27, 7, 4, 0, TAU, 0, 1.4), ['#c8302c', '#5f9a3d', '#e8e2d0', '#6a2a6a', '#d9841f', '#7fae3a', '#c9a24a', '#3f7a35', '#e8c22c', '#b5442c'][(i * 3 + (x | 0)) % 10], { x: X, y: .38, z: Z, sy: .6 }); } });
}
sabzi.solids = [[-7, -5.4, 6, 9.1, 10], [0, -5.6, 8, 8.6, 7], [-2.1, .85, 3, .85, 1.1], [6.8, -1.4, 3, 1.6, .9, -9, .1], [10.4, .6, 3, 1.6, .9, -9, -.15], [7.4, -5.4, 3, 1.6, .9], [10.6, -3.6, .8, .8, 5]];
sabzi.clear = [[1.2, -4.2, 23.4, 12.4]];

/** upper floor of the long row before the tehsil: open bays between white piers, some closed with blue boards, a sagging eave with weeds on it.
    Drawn over the plain house of the map (w wide, from y0 up to h), so the shops below keep their doors. */
export function tehsilRow(b, sign, w, y0, h) {
  const m = Math.round(w / 3.9), s = w / m, H = h - y0, W = '#e9e2d2', at = i => -w / 2 + s * (i + .5), sag = x => .14 * Math.sin(x * .21) + .07 * Math.sin(x * .7);
  b.box(w, H - .3, .1, 0, y0, .06, '#d9d0bd');
  for (let i = 0; i <= m; i++) b.box(.5, H - .35, .42, -w / 2 + s * i, y0, .2, i % 5 === 2 ? '#d6cdb9' : W);
  for (let i = 0; i < m; i++) { const x = at(i), r = hash(i * 3.3), hh = H - 1.15; b.box(s - .5, hh, .05, x, y0 + .55, .11, '#1f1d1b'); b.box(s - .5, .55, .3, x, y0, .2, i % 3 ? W : '#cfc5b0'); b.box(s - .5, .28, .3, x, y0 + H - .62, .2, W);
    if (r < .3) { b.box((s - .5) / 2, hh, .06, x - (s - .5) / 4, y0 + .55, .17, '#3f8fc4'); b.box(.06, hh, .08, x, y0 + .55, .18, '#d9e4ea'); } else if (r < .5) { b.box(s - .6, .9, .06, x, y0 + .6, .19, '#4f9bc9'); } else if (r < .72) for (let k = 0; k < 7; k++) b.box(.05, hh, .05, x - (s - .8) / 2 + k * (s - .8) / 6, y0 + .55, .2, '#77706a'); else b.box(s - .5, .1, .12, x, y0 + 1.5, .2, '#c9bfa8');
    if (r > .62) { b.box(.8, .6, .45, x + .6, y0 + .62, .42, '#dcdcd4', { bottom: true }); b.cyl(.23, .23, .02, x + .6, y0 + .92, .66, '#80888c', { rx: Math.PI / 2, seg: 10 }); }
    if (i % 2) { const c = ['#c8202c', '#e9b62a', '#1c5fa0', '#d8488f', '#f2efe6'][i % 5]; b.box(s * .7, .85, .07, x, y0 - .02, .5, c, { bottom: true }); } }
  const n = Math.round(w / 1.3); for (let i = 0; i < n; i++) { const a = -w / 2 + w * i / n, c = a + w / n, ya = y0 + H - .22 + sag(a), yc = y0 + H - .22 + sag(c), col = hash(i) < .35 ? '#7d776a' : hash(i) < .7 ? '#a89f8d' : '#928a7b'; b.quad([a, ya, 1.05], [c, yc, 1.05], [c, yc + .26, 1.05], [a, ya + .26, 1.05], col); b.quad([a, ya + .26, 1.05], [c, yc + .26, 1.05], [c, yc + .3, -.2], [a, ya + .3, -.2], '#9a9282'); b.quad([a, ya, 0], [c, yc, 0], [c, yc, 1.05], [a, ya, 1.05], '#6f685c'); if (hash(i * 7.7) < .42) crown(b, a + .5, ya + .42, .75, .34 + hash(i * 2) * .38, .6, 3, i, 1, 5); }
}
