// Smaller things of the mohallas: the pen and inkpot of Kalam Dawat Chauraha, the Ashok pillar near Gandhi Vidyalaya, tyre shops of
// Naurangabad road, the rubbish plots of Hidayat Nagar and the Chakbandi office on Rajapur road. Local metres, +z towards the street.
import * as THREE from 'three';
import { hash, TAU } from './util.js';
import { rod } from './chowks.js';
import { leafyTree } from './trees.js';
import { rubbish, carpet } from './basti.js';

/* ---------- Kalam Dawat Chauraha: an inkpot with a tall quill on a tiled plinth. Known from reports only, the shape is a guess ---------- */
export function kalamdawat(b, sign) {
  b.cyl(2, 1.9, .5, 0, 0, 0, '#a8452f', { seg: 10 }); b.cyl(1.5, 1.4, .9, 0, .5, 0, '#e9e2d0', { seg: 10 }); b.cyl(1.55, 1.55, .1, 0, 1.4, 0, '#a8452f', { seg: 10 }); sign('kalamdawat', 0, .62, 1.46, 2, 0, .62);
  b.cyl(.85, .95, .75, 0, 1.5, 0, '#22407a', { seg: 12 }); b.cyl(.95, .5, .3, 0, 2.25, 0, '#22407a', { seg: 12 }); b.cyl(.5, .5, .22, 0, 2.55, 0, '#d9b13a', { seg: 12 }); b.cyl(.42, .42, .02, 0, 2.77, 0, '#101018', { seg: 12 });
  rod(b, [0, 2.6, 0], [1.05, 5.9, 0], .05, '#e9d9a8', 6); for (let i = 0; i < 13; i++) { const t = i / 12, x = .3 + t * .75, y = 3.55 + t * 2.35, w = .42 * Math.sin((.15 + t * .85) * Math.PI) + .06; for (const s of [-1, 1]) b.tri([x, y, .02], [x + .06, y + .3, .02], [x + s * w + .12, y + (s < 0 ? .42 : .16), .02], i % 2 ? '#f4efe2' : '#dcd4c0'); }
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; b.box(.05, .8, .05, Math.cos(a) * 1.95, .5, Math.sin(a) * 1.95, '#d9b13a'); const c = a + TAU / 10; for (const y of [.8, 1.25]) rod(b, [Math.cos(a) * 1.95, y, Math.sin(a) * 1.95], [Math.cos(c) * 1.95, y, Math.sin(c) * 1.95], .02, '#d9b13a', 4); }
}
kalamdawat.solids = [[0, 0, 3.6, 3.6, 5]]; kalamdawat.clear = [[0, 0, 4.4, 4.4]];

/* ---------- the Ashok pillar near the taxi stand. The pillar follows the municipal drawing of July 2026; the garden round it is still to be built ---------- */
export function ashok(b, sign) {
  const S = '#e2d6bd', D = '#c4b594', G = '#b99a4c'; b.box(15, .12, 13, 0, 0, 0, '#7f8f4a'); b.box(2.2, .14, 6, 0, 0, 3.4, '#b8b0a2');
  b.cyl(2.4, 2.3, .3, 0, 0, 0, '#b8b0a2', { seg: 12 }); b.cyl(1.15, 1.05, 1.3, 0, .3, 0, S, { seg: 8 }); b.cyl(1.25, 1.25, .14, 0, 1.6, 0, D, { seg: 8 }); b.cyl(.6, .46, 7, 0, 1.74, 0, S, { seg: 12 });
  for (const y of [4.6, 6, 7.2, 8]) b.cyl(.62, .62, .16, 0, y, 0, D, { seg: 12 }); b.cyl(.5, .85, .8, 0, 8.7, 0, D, { seg: 12 }); b.cyl(.85, .85, .3, 0, 9.5, 0, S, { seg: 12 });
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + TAU / 8, x = Math.sin(a), z = Math.cos(a); b.box(.5, .75, .5, x * .36, 9.8, z * .36, S, { ry: a, tx: .8, tz: .8 }); b.box(.4, .42, .42, x * .5, 10.45, z * .5, D, { ry: a }); for (const s of [-1, 1]) b.box(.13, .42, .13, x * .62 + s * z * .16, 9.8, z * .62 - s * x * .16, D); }
  for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, c = a + TAU / 20; rod(b, [Math.cos(a) * .75, 11.75 + Math.sin(a) * .75, 0], [Math.cos(c) * .75, 11.75 + Math.sin(c) * .75, 0], .06, G, 4); if (i % 2) rod(b, [0, 11.75, 0], [Math.cos(a) * .72, 11.75 + Math.sin(a) * .72, 0], .025, G, 3); }
  for (const s of [-1, 1]) { b.box(6, .7, .2, s * 4.5, 0, 6.4, '#d9cfba'); b.box(6.1, .1, .32, s * 4.5, .7, 6.4, D); b.box(.5, 1.5, .5, s * 1.4, 0, 6.4, S); b.box(.62, .12, .62, s * 1.4, 1.5, 6.4, D); b.box(.2, .7, 13, s * 7.5, 0, 0, '#d9cfba'); } b.box(15.2, .7, .2, 0, 0, -6.5, '#d9cfba'); sign('ashok', -4.4, .12, 6.52, 2.4, 0, .5);
  for (const [x, z, k] of [[-5.6, -4.6, 1], [5.4, -4.2, 2], [-5.4, 3, 3], [5.6, 3.4, 4]]) leafyTree(b, x, .1, z, 1.7 + k * .3, .9, 0, k * 11, .95);
}
ashok.solids = [[0, 0, 2.6, 2.6, 9], [-4.5, 6.4, 6, .3, .8], [4.5, 6.4, 6, .3, .8], [-7.5, 0, .3, 13, .8], [7.5, 0, .3, 13, .8], [0, -6.5, 15, .3, .8]]; ashok.clear = [[0, 0, 16, 14]];

const tyre = (b, x, y, z, r, flat, a = 0) => { const n = 9, w = r * .36; for (let i = 0; i < n; i++) { const p = i / n * TAU, q = p + TAU / n, c = i % 2 ? '#1b1b1d' : '#26262a'; const P = (u, R, h) => flat ? [x + Math.cos(u) * R, y + h, z + Math.sin(u) * R] : [x + Math.cos(u) * R * Math.cos(a) + h * Math.sin(a), y + r + Math.sin(u) * R, z - Math.cos(u) * R * Math.sin(a) + h * Math.cos(a)];
  b.quad(P(p, r, 0), P(q, r, 0), P(q, r, w), P(p, r, w), c); b.quad(P(p, r * .55, w), P(q, r * .55, w), P(q, r, w), P(p, r, w), '#303034'); b.quad(P(p, r * .55, 0), P(q, r * .55, 0), P(q, r, 0), P(p, r, 0), '#303034'); } };
/* ---------- a tyre shop that has spread onto the roadside, after the photo of Naurangabad road ---------- */
export function tyreshop(b, sign) {
  b.box(7, 3.2, 3.4, 0, 0, -2.4, '#c9bda3'); b.box(6.2, 2.4, .1, 0, .15, -.68, '#241f1b'); for (const [x, c] of [[-2.2, '#2f6fa8'], [2.2, '#2f6fa8']]) b.box(1.8, 2.4, .05, x, .15, -.62, c); for (let i = 0; i < 9; i++) for (const x of [-2.2, 2.2]) b.box(1.8, .03, .07, x, .3 + i * .27, -.6, '#24557f');
  b.box(7.4, .06, 2.6, 0, 2.85, .5, '#2f7fb8', { bottom: true }); for (const x of [-3.4, 3.4]) b.cyl(.04, .04, 2.85, x, 0, 1.7, '#7d7468', { seg: 4 }); sign('tyres', 0, 3.02, -.4, 5.6, 0, 1);
  for (let k = 0; k < 4; k++) for (let i = 0; i < 4 + (hash(k * 3) * 3 | 0); i++) tyre(b, -2.9 + k * .95, i * .21, .9 + hash(k) * .3, .42, 1); for (let i = 0; i < 6; i++) tyre(b, 1.3 + i * .36, 0, 1.1, .4, 0, 1.45); for (let i = 0; i < 5; i++) tyre(b, -2.8 + i * 1.35, 1.85, 1.75, .36, 0, .1);
  rod(b, [-3.4, 2.62, 1.75], [3.4, 2.62, 1.75], .03, '#6b6258', 4); b.box(.7, .6, .45, 3, 0, .4, '#c8452f'); b.cyl(.22, .22, .8, 2.4, 0, .2, '#d9742a', { seg: 8 });
}
tyreshop.solids = [[0, -2.4, 7, 3.4, 3.2], [-1.4, 1, 3.8, .9, 1], [2.2, 1.1, 2.4, .8, .9]]; tyreshop.clear = [[0, -1.2, 8, 6]];

/* ---------- a plot where the mohalla throws its rubbish, with a handcart and buffaloes, after two photos of Hidayat Nagar ---------- */
export function kooda(b, sign) {
  b.of('soil', () => b.box(15, .06, 11, 0, 0, 0, '#7d6a50')); b.of('brick', () => b.box(15.4, 1.9, .24, 0, 0, -5.7, '#96523d')); for (const x of [-7.6, -2.6, 2.6, 7.6]) b.box(.35, 2.1, .35, x, 0, -5.7, '#a8a093');
  carpet(b, sign, -.8, -1.5, 6, 3.6, .5, 5, .07); carpet(b, sign, -5.2, 3.2, 2, 1.4, .16, 11, .07);
  // the iron skip of the nagar palika, rusty and overfull
  b.at2(5.2, .06, 1.8, .4, () => { const G = '#4d6b52', R = '#7a4a30'; b.of('metal', () => { b.box(2, 1.15, .06, 0, .12, 1.0, G); b.box(2, 1.15, .06, 0, .12, -1.0, G); for (const s of [-1, 1]) { b.box(.06, 1.15, 2, s * 1, .12, 0, G); for (const z of [-.6, 0, .6]) b.box(.07, 1.1, .07, s * 1.05, .14, z, R); b.box(.12, .1, 2.2, s * 1.02, 1.25, 0, R); b.box(2.1, .1, .12, 0, 1.25, s * 1.02, R); b.box(.22, .14, .3, s * .8, 0, .7, '#2b2b2d'); b.box(.22, .14, .3, s * .8, 0, -.7, '#2b2b2d'); } b.box(2, .06, 2, 0, .12, 0, R, { bottom: true }); }); rubbish(b, 0, 0, .95, .95, 90, .5, 17, 1.05); });
}
kooda.solids = [[0, -5.7, 15.4, .3, 2], [5.2, 1.8, 2.2, 2.2, 1.6]]; kooda.clear = [[0, -.2, 15, 11]];

/* ---------- the Chakbandi office on Rajapur road: a long low block of old yellow and red brick, ivy on the roof edge, after a photo of 2026 ---------- */
export function chakbandi(b, sign) {
  const L = 26, D = 7, H = 3.7; b.box(L, H, D, 0, 0, 0, '#a8703f'); b.box(L + .5, .16, D + .5, 0, H, 0, '#7d7566', { bottom: true }); b.box(L + .2, .3, D + .2, 0, H - .5, 0, '#96603a');
  for (const s of [-1, 1]) for (let r = 0; r < 21; r++) { const y = .1 + r * .155; for (let i = 0; i < 44; i++) { const h = hash(i * 1.7 + r * 13.1 + s * 5); if (h < .45) continue; const x = -L / 2 + .3 + (i + (r % 2) * .5) * .59, z = s * (D / 2 + .012), c = r < 6 + hash(i * .37) * 5 ? ['#8d3f28', '#9c4a2c', '#7a3622'][h * 9 % 3 | 0] : ['#c99a4e', '#b8863f', '#d9b066'][h * 9 % 3 | 0]; if (x > L / 2 - .5) continue; b.quad([x, y, z], [x + s * .5, y, z], [x + s * .5, y + .12, z], [x, y + .12, z], c); } }
  for (let i = 0; i < 5; i++) { const x = -10.4 + i * 5.2, z = D / 2; if (i === 2) { b.box(1.3, 2.4, .1, x, .1, z + .03, '#5a3d28'); b.box(1.9, .12, .8, x, 2.75, z + .4, '#8d8577', { bottom: true }); b.box(1.8, .14, .9, x, 0, z + .5, '#9a9184'); } else { b.box(1.5, 1.4, .08, x, 1.1, z + .02, '#2a2621'); for (let k = 0; k < 6; k++) b.box(.04, 1.4, .08, x - .65 + k * .26, 1.1, z + .06, '#6b4a36'); b.box(1.8, .1, .5, x, 2.6, z + .25, '#8d8577', { bottom: true }); } }
  b.quad([4.2, 1.6, D / 2 + .02], [5.9, 1.5, D / 2 + .02], [6, 3, D / 2 + .02], [4.4, 3.1, D / 2 + .02], '#d9d6cc'); sign('chakbandi', 0, 2.95, D / 2 + .1, 3.4, 0, .62);
  const G = ['#4f8a35', '#6da544', '#3d6a2a', '#86b04f']; for (let i = 0; i < 620; i++) { const s = hash(i * 2.1) < .7 ? 1 : -1, x = (hash(i * 1.3) - .5) * L * (hash(i * .9) < .5 ? 1 : .5) + (hash(i * .9) < .5 ? 0 : L * .22), z = s * (D / 2 + .1 + hash(i * 3) * .25), y = H + .35 - hash(i * 4.7) ** 2 * 1.9, q = .08 + hash(i * 5.9) * .09; b.tri([x - q, y + q * .4, z], [x, y - q, z + .05 * s], [x + q, y + q * .5, z - .03], G[i % 4]); }
  for (let i = 0; i < 40; i++) { const x = (hash(i * 6.1) - .5) * L, z = D / 2 + .3 + hash(i * 7) * .4; for (const q of [-.5, 0, .5]) b.tri([x + q * .2 - .05, 0, z], [x + q * .2 + .05, 0, z], [x + q * .5, .25 + hash(i) * .3, z], G[i % 4]); }
}
chakbandi.solids = [[0, 0, 26.2, 7.2, 4]]; chakbandi.clear = [[0, 0, 28, 9]];
