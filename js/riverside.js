// Seth Ghat and the Mukti Dham gate by the Ul river, the shopping building on Mela Road, the school gate and transformer yard further up,
// and the transformer corner at Arya Kanya Chauraha, drawn from news photographs of 2026. Local metres, +z towards the street or the water.
import * as THREE from 'three';
import { hash, TAU } from './util.js';
import { rod } from './chowks.js';
import { leafyTree } from './trees.js';

/** a tree standing in a landmark, with the whitewashed foot that the trees of the ghat have */
const shade = (b, x, z, h, r, seed, white = 1) => { leafyTree(b, x, 0, z, h, r, 0, seed, .92); if (white) b.cyl(.34, .28, 1.25, x, 0, z, '#e9e4d6', { seg: 7 }); };
const rail = (b, p, q, col = '#c9ced1', posts = 5) => { for (const y of [.45, .75, 1]) rod(b, [p[0], p[1] + y, p[2]], [q[0], q[1] + y, q[2]], y > .9 ? .035 : .02, col); for (let i = 0; i <= posts; i++) { const t = i / posts; b.box(.06, 1.02, .06, p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, col); } };

/* ---------- Seth Ghat: yellow and white temple buildings on a raised terrace, steps with steel rails down to the river ---------- */
export function sethghat(b, sign) {
  const Y = '#e8c94a', R = '#8e2a24', W = '#efe9dc', H = 1.2;
  b.box(25, H, 12.6, 0, 0, -1.7, '#b9ae9c'); for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) b.box(2, .012, 2, -11.5 + i * 2.08, H, -7 + j * 2.08, '#a8604c'); b.box(25.2, .2, .25, 0, H - .16, 4.6, R);
  for (let i = 0; i < 8; i++) { const y = H - (i + 1) * .15; b.box(25, y + .15, .82, 0, 0, 5 + i * .8, i % 2 ? '#d8d2c5' : '#cbc4b5'); b.box(25, .05, .06, 0, y + .1, 5.4 + i * .8, R); }
  for (let i = 0; i < 5; i++) b.box(5, .24 * (i + 1), .4, 0, 0, -9.8 + i * .38, '#c6beae');
  for (const x of [-12.3, -4.2, 4.2, 12.3]) rail(b, [x, H, 4.7], [x, 0, 11.2]); rail(b, [-12.3, H, -7.9], [-2.8, H, -7.9]); rail(b, [2.8, H, -7.9], [12.3, H, -7.9]); for (const x of [-12.3, 12.3]) rail(b, [x, H, -7.9], [x, H, 4.7]);
  // the temple: yellow walls, red bands, a ribbed spire
  { const x = -7.4, z = -3.6; b.box(6, .35, 6, x, H, z, W); b.box(5, 3.3, 5, x, H + .35, z, Y); for (const y of [0, 1.6, 3.05]) b.box(5.1, .22, 5.1, x, H + .35 + y, z, R); b.box(5.8, .25, 5.8, x, H + 3.65, z, W, { bottom: true });
    let w = 4, y = H + 3.9; for (let i = 0; i < 8; i++) { const t = 1 - i * .095; b.box(w * t, .66, w * t, x, y, z, i % 2 ? '#f0dc86' : Y, { tx: .93, tz: .93 }); for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.box(u ? .14 : .9 * t, .66, v ? .14 : .9 * t, x + u * w * t / 2, y, z + v * w * t / 2, R); y += .66; } b.geo(new THREE.SphereGeometry(.72, 10, 5), W, { x, y: y + .1, z, sy: .45 }); b.cyl(.16, .02, 1, x, y + .3, z, '#e9b52e', { seg: 7 }); b.cyl(.03, .03, 2.6, x + .5, y - .4, z, '#888', { seg: 4 }); b.tri([x + .5, y + 2.2, z], [x + 1.9, y + 1.85, z], [x + .5, y + 1.4, z], '#ec6a1c');
    b.box(1.7, 2.3, .1, x, H + .35, z + 2.5, '#4c1e16'); b.box(1.1, 1.6, .1, x, H + .6, z + 2.55, '#ffbd45', { glow: .8 }); for (const u of [-1.15, 1.15]) { b.cyl(.15, .13, 2.5, x + u, H + .35, z + 2.75, W, { seg: 7 }); } b.box(2.9, .3, .8, x, H + 2.85, z + 2.7, R, { bottom: true }); }
  // the hall on the other side, open to the river
  { const x = 6.6, z = -4.1; b.box(9.4, .3, 5.6, x, H, z, R); b.box(9, 3.3, .25, x, H + .3, z - 2.5, Y); for (const u of [-4.4, 4.4]) b.box(.25, 3.3, 5, x + u, H + .3, z, Y); for (const u of [-2.9, 0, 2.9]) { b.box(.42, 3.3, .42, x + u, H + .3, z + 2.3, W); b.box(.56, .3, .56, x + u, H + .3, z + 2.3, R); } b.box(10, .28, 6.2, x, H + 3.6, z, W, { bottom: true }); b.box(10.1, .5, .16, x, H + 3.88, z + 3.05, Y); b.box(10.1, .5, .16, x, H + 3.88, z - 3.05, Y); sign('sethghat', x, H + 3.0, z + 3.14, 4.4); for (let i = 0; i < 4; i++) b.box(1.5, .4, .5, x - 3 + i * 2, H + .3, z - 1.4, '#a49a8a'); b.box(2, .06, .1, x, H + 3.5, z, '#fff0c0', { glow: 1, bottom: true }); }
  // brick altars of the Chhath puja along the water, clay pots
  for (let i = 0; i < 7; i++) { const x = -10.8 + i * 3.6; b.box(1, .22, 1, x, H, 3.4, '#b06a4c'); b.box(.7, .22, .7, x, H + .22, 3.4, '#a85f42'); b.cyl(.12, .16, .22, x, H + .44, 3.4, '#b5532e', { seg: 7 }); b.box(.06, .06, .06, x, H + .67, 3.4, '#ffb03a', { glow: 1.4 }); }
  // strings of small lights hanging between poles on the bank, on both sides of the steps
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * (14.4 + i * 4.2), z = 8.4 - i * (s > 0 ? .3 : 1.6); b.cyl(.05, .05, 4, x, 0, z, '#7d5a35', { seg: 5 }); if (i) { const z0 = 8.4 - (i - 1) * (s > 0 ? .3 : 1.6), x0 = s * (14.4 + (i - 1) * 4.2); rod(b, [x0, 3.9, z0], [x, 3.9, z], .015, '#2b2622'); for (let k = 1; k < 7; k++) for (let j = 0; j < 6; j++) b.box(.05, .05, .05, x0 + (x - x0) * k / 7, 3.6 - j * .42, z0 + (z - z0) * k / 7, j % 2 ? '#ffe9a8' : '#ffd36a', { glow: 1.6 }); } }
  // boats at the steps
  for (const [x, z, r] of [[-7, 14.2, .3], [2.5, 14.8, -.2]]) { const c = Math.cos(r), s = Math.sin(r), P = (u, y, v) => [x + u * c + v * s, y, z - u * s + v * c]; for (const e of [-1, 1]) { b.quad(P(-2.3, .5, 0), P(-1.2, .42, e * .62), P(-1.2, .06, e * .4), P(-2, .08, 0), '#2f5f7a'); b.quad(P(-1.2, .42, e * .62), P(1.2, .42, e * .62), P(1.2, .06, e * .4), P(-1.2, .06, e * .4), '#36688a'); b.quad(P(1.2, .42, e * .62), P(2.3, .5, 0), P(2, .08, 0), P(1.2, .06, e * .4), '#2f5f7a'); } for (const u of [-.8, .6]) b.quad(P(u, .34, -.55), P(u + .3, .34, -.55), P(u + .3, .34, .55), P(u, .34, .55), '#8a5d38'); }
  shade(b, -15.5, -3.5, 8.4, 4.2, 3); shade(b, 15.4, -6, 9, 4.6, 11); shade(b, 17.8, 2.6, 6.6, 3.1, 19);
}
sethghat.solids = [[-7.4, -3.6, 5, 5, 9.6], [6.6, -6.6, 9, .3, 4.8], [2.2, -4.1, .3, 5, 4.8], [11, -4.1, .3, 5, 4.8], [-12.5, -1.7, .3, 12.6, 1.15], [12.5, -1.7, .3, 12.6, 1.15], [-7.6, -8, 9.8, .3, 2.1], [7.6, -8, 9.8, .3, 2.1], [-15.5, -3.5, .7, .7, 4], [15.4, -6, .7, .7, 4], [17.8, 2.6, .7, .7, 4]];
sethghat.floors = [[0, -1.7, 25, 12.6, 1.2, 1.2], [0, 7.8, 25, 6.4, 0, 1.2], [0, -9, 5, 2, 1.2, 0]]; sethghat.clear = [[0, 0, 40, 26]];

/* ---------- Mukti Dham, the cremation ground: white gate with brick red panels and a black board, burning sheds behind ---------- */
export function muktidham(b, sign) {
  const W = '#ece8de', R = '#8f3a2c', K = '#17181b';
  for (const s of [-1, 1]) { b.box(1.7, 4.6, 1.5, s * 3.6, 0, 0, W); for (const y of [.5, 1.9, 3.3]) for (const z of [.77, -.77]) b.box(1.05, 1.05, .05, s * 3.6, y, z, R); b.box(1.9, .3, 1.7, s * 3.6, 0, 0, R); b.box(1.95, .22, 1.75, s * 3.6, 4.5, 0, W); }
  b.box(9.4, 1.7, .5, 0, 4.7, 0, K, { bottom: true }); sign('mukti', 0, 4.9, .27, 7.6, 0, 1.3); sign('mukti', 0, 4.9, -.27, 7.6, Math.PI, 1.3); b.box(9.8, .2, 1.9, 0, 6.4, 0, W, { bottom: true }); b.quad([-5, 6.6, 1.05], [5, 6.6, 1.05], [4.6, 7.4, 0], [-4.6, 7.4, 0], '#a03a2c'); b.quad([5, 6.6, -1.05], [-5, 6.6, -1.05], [-4.6, 7.4, 0], [4.6, 7.4, 0], '#a03a2c');
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) b.box(.05, 2.3, .05, s * 2.7 , .1, -.1 - i * .28, '#1d1f22'); for (const s of [-1, 1]) for (const y of [.2, 1.3, 2.35]) b.box(.06, .06, 2.5, s * 2.7, y, -1.25, '#1d1f22'); // gates stand open
  // the small white arch with little domes beside it
  { const x = -8.2; for (const s of [-1, 1]) { b.box(.7, 3.3, .7, x + s * 1.35, 0, 0, W); b.box(.9, .2, .9, x + s * 1.35, 3.2, 0, '#d9b04a'); } b.box(3.5, .9, .6, x, 3.3, 0, W, { bottom: true }); b.box(2.4, .5, .5, x, 4.2, 0, W, { tx: .6 }); for (const u of [-1.4, 0, 1.4]) { const y = u ? 4.2 : 4.7; b.cyl(.34, .3, .4, x + u, y, 0, W, { seg: 8 }); b.geo(new THREE.SphereGeometry(.36, 8, 6), u ? W : '#e3c25a', { x: x + u, y: y + .5, z: 0 }); b.cyl(.04, .01, .5, x + u, y + .8, 0, '#d9a227', { seg: 5 }); } }
  for (const [x, w] of [[-13.2, 6], [8.6, 8]]) { b.box(w, 1.2, .3, x, 0, 0, '#a5553c'); b.box(w, .1, .42, x, 1.2, 0, '#c9bda8'); for (let i = 0; i < w / .7; i++) b.box(.6, .02, .32, x - w / 2 + .4 + i * .7, .3 + (i % 3) * .28, 0, '#8f4530'); }
  b.box(26, .06, 19, -1.5, 0, -10.4, '#b3a893'); for (const [x, z] of [[-8, -11], [4, -13]]) { for (const u of [-2.6, 2.6]) for (const v of [-1.9, 1.9]) b.cyl(.14, .12, 4.3, x + u, .06, z + v, '#9aa1a5', { seg: 6 }); b.quad([x - 3.2, 4.2, z + 2.6], [x + 3.2, 4.2, z + 2.6], [x + 3.2, 5.2, z], [x - 3.2, 5.2, z], '#7f8c94'); b.quad([x + 3.2, 4.2, z - 2.6], [x - 3.2, 4.2, z - 2.6], [x - 3.2, 5.2, z], [x + 3.2, 5.2, z], '#74818a'); b.box(3.4, .7, 1.6, x, .06, z, '#8d8272'); b.box(2.6, .08, 1.1, x, .76, z, '#3a352f'); }
  for (let i = 0; i < 9; i++) b.cyl(.13, .13, 2.2, 9.2 + (i % 3) * .28, .1 + (i / 3 | 0) * .24, -8, '#6d4d33', { seg: 6, rx: Math.PI / 2 }); shade(b, -11.6, -4.6, 8.5, 4.2, 5, 0); shade(b, 9.6, -15, 9.4, 4.6, 8, 0);
}
muktidham.solids = [[-3.6, 0, 1.7, 1.5, 7], [3.6, 0, 1.7, 1.5, 7], [-2.7, -1.25, .14, 2.5, 2.4], [2.7, -1.25, .14, 2.5, 2.4], [-9.55, 0, .7, .7, 4], [-6.85, 0, .7, .7, 4], [-13.2, 0, 6, .4, 1.3], [8.6, 0, 8, .4, 1.3], [-8, -11, 3.4, 1.6, .8], [4, -13, 3.4, 1.6, .8], [-11.6, -4.6, .7, .7, 4], [9.6, -15, .7, .7, 4]]; muktidham.clear = [[-1.5, -8, 30, 26]];

/* ---------- the shopping building on Mela Road: dark grey sheets, blue board, half finished top floor ---------- */
export function melamart(b, sign) {
  const W = 17, D = 26, z = D / 2, G = '#4a4f55', C = '#c9c3b5', B = '#8f4d38';
  b.box(W, 10.8, D, 0, 0, 0, '#bdb5a6'); b.box(W + .1, .3, D + .1, 0, 3.6, 0, C); b.box(W + .1, .3, D + .1, 0, 7.2, 0, C);
  b.box(W * .66, 7, .5, -W * .17, 3.9, z, G, { bottom: true }); for (let i = 1; i < 7; i++) b.box(.04, 7, .03, -W * .5 + i * W * .66 / 7, 3.9, z + .26, '#3a3e43'); for (let i = 0; i < 4; i++) b.box(W * .6, .5, .06, -W * .17, 5 + i * 1.5, z + .27, i === 1 ? '#e9ecee' : '#565c63'); sign('coaching', -W * .17, 7.6, z + .3, 7, 0, 1.6); sign('melamart', -W * .17, 5.05, z + .32, 5, 0, 1);
  // the unfinished end: brick and bare columns
  b.box(W * .32, 7, .3, W * .33, 3.9, z - .1, B); for (const x of [W * .18, W * .33, W * .48]) b.box(.4, 7.4, .5, x, 3.7, z, '#aaa294'); b.box(W * .33, .4, .5, W * .33, 7.1, z, '#aaa294'); b.box(1.6, 3.2, .1, W * .25, 4, z + .15, '#7fb2bd', { glow: .4 }); b.box(1.6, 2.6, .1, W * .41, 7.6, z + .15, '#2b2a28');
  // open top floor with a sheet roof, the red board above
  for (let i = 0; i < 5; i++) for (const q of [z - 1, z - 8]) b.box(.35, 2.9, .35, -W / 2 + .5 + i * (W - 1) / 4, 10.8, q, '#a39b8c'); b.quad([-W / 2 - .4, 13.6, z + .3], [W / 2 + .4, 13.6, z + .3], [W / 2 + .4, 14.8, z - 9], [-W / 2 - .4, 14.8, z - 9], '#8a5f4a'); b.box(W, 1, .2, 0, 10.8, z - .2, '#b9b0a0'); b.box(2.4, 1.9, .3, -W * .3, 14.4, z - 1, '#c8262b', { bottom: true }); for (const s of [-1, 1]) b.box(.5, .9, .05, -W * .3 + s * .45, 14.9, z - .83, '#f4f1ea');
  // ground floor: glass, awning beam, parapet of the terrace in white and yellow
  b.box(W * .92, 3, .1, 0, .2, z + .02, '#39525e', { glow: .5 }); for (let i = 0; i <= 6; i++) b.box(.2, 3.3, .3, -W * .46 + i * W * .92 / 6, 0, z + .1, C); b.box(W + .6, .25, 2.4, 0, 3.45, z + 1.1, C, { bottom: true }); for (let i = 0; i < 14; i++) b.box((W + .6) / 14 - .06, .85, .1, -W / 2 - .3 + (i + .5) * (W + .6) / 14, 3.7, z + 2.25, i % 2 ? '#e6c34a' : '#efece2');
  b.box(W + 1, .16, 4.4, 0, 0, z + 2.2, '#b6aea0'); for (let i = 0; i < 3; i++) { const x = -5 + i * 4.6; b.cyl(.03, .03, 2.3, x, .16, z + 4, '#8a8f92', { seg: 4 }); b.geo(new THREE.ConeGeometry(1.35, .55, 10, 1, true), ['#c8262b', '#3f8f3a', '#c8262b'][i], { x, y: 2.55, z: z + 4 }); b.box(1.5, .8, .8, x, .16, z + 4, ['#2f6fa8', '#d9a227', '#7d5a35'][i]); }
}
melamart.solids = [[0, 0, 17, 26, 10.8], ...[-5, -.4, 4.2].map(x => [x, 17, 1.5, .8, 1])]; melamart.clear = [[0, 4.2, 19, 35]];

/* ---------- the school gate on Mela Road with the caged transformer and the knot of wires beside it ---------- */
export function schoolgate(b, sign) {
  const W = '#ebe8e0', K = '#15161a', Y = '#b9803a';
  for (const s of [-1, 1]) { b.box(1, 5, 1, s * 3, 0, 0, W); b.box(1.2, .25, 1.2, s * 3, 5, 0, '#2f5fa8'); } b.box(5, .6, .6, 0, 4.2, 0, W, { bottom: true }); for (const s of [-1, 1]) for (const x of [-1, 1]) b.box(.9, .7, .5, x * 2, 3.6, 0, W, { bottom: true }); // rounded shoulders of the arch
  for (const x of [-4.4, 4.4]) b.box(.12, 6.6, .12, x, 0, .9, '#3a3d42'); b.box(9.2, 1.15, .14, 0, 5.4, .9, K, { bottom: true }); sign('bps', 0, 5.45, .98, 8.6, 0, 1.05); b.box(4.4, 1, .05, 0, 2.95, .55, '#f1efe8', { bottom: true }); sign('admission', 0, 3, .59, 4.2, 0, .9);
  for (const s of [-1, 1]) { b.box(2.3, 2.6, .06, s * 1.25, .1, -.2, '#2f5fa8'); for (let i = 0; i < 4; i++) b.box(.05, 2.6, .1, s * (.4 + i * .56), .1, -.2, '#23467f'); }
  // transformer behind a rusty cage
  const X = -9.2; for (const u of [-1.7, 1.7]) { b.cyl(.13, .1, 9, X + u, 0, -.6, '#4a3f35', { seg: 6 }); } for (const y of [3, 6.9, 8.4]) b.box(4.2, .16, .16, X, y, -.6, '#4a3f35'); b.box(1.7, 1.5, 1.1, X, 3.15, -.6, '#6f777b'); for (let i = 0; i < 5; i++) b.box(.1, 1.2, 1.4, X - .6 + i * .3, 3.25, -.6, '#5c6468'); for (const u of [-.5, 0, .5]) b.cyl(.07, .05, .6, X + u, 4.65, -.6, '#7a3b2a', { seg: 6 });
  for (let i = 0; i <= 18; i++) for (const q of [1.6, -2.4]) b.box(.05, 1.9, .05, X - 2.7 + i * .3, 0, q, Y); for (const q of [1.6, -2.4]) for (const y of [.1, .95, 1.85]) b.box(5.4, .06, .06, X, y, q, Y); for (let i = 0; i <= 13; i++) for (const u of [-2.7, 2.7]) b.box(.05, 1.9, .05, X + u, 0, -2.4 + i * .3, Y); for (const u of [-2.7, 2.7]) for (const y of [.1, 1.85]) b.box(.06, .06, 4, X + u, y, -.4, Y);
  // two leaning poles, the knot of wires and what hangs from it
  rod(b, [-14, 0, 1.4], [-13.2, 8.6, 1.2], .13, '#3f3a35', 6); rod(b, [-12.4, 0, 1.6], [-12.8, 8.2, 1.3], .12, '#4a443d', 6); for (let i = 0; i < 26; i++) { const a = hash(i * 1.7) * TAU, c = hash(i * 3.1) * TAU, r = .4 + hash(i) * .55; rod(b, [-13, 7.3, 1.3], [-13 + Math.cos(a) * r, 7.3 + Math.sin(c) * r * 1.3, 1.3 + Math.sin(a) * r], .028, '#17181a', 3); }
  for (let i = 0; i < 6; i++) { let P = null; for (let k = 0; k <= 8; k++) { const t = k / 8, q = [-13 + 3.8 * t, 7.6 - i * .16 - Math.sin(t * Math.PI) * (.5 + i * .14) + t * .4, 1.3 - 1.9 * t]; if (P) rod(b, P, q, .022, '#17181a', 3); P = q; } } b.box(2.4, 1.2, .06, -14.2, 3.4, 1.55, '#d9d4c8', { bottom: true }); b.box(2.2, .5, .07, -14.2, 4, 1.56, '#3b5fa8'); b.box(1, 1, .05, -12.2, 2.9, 1.66, '#e8b92a', { rz: .78 });
}
schoolgate.solids = [[-3, 0, 1, 1, 5], [3, 0, 1, 1, 5], [0, -.2, 5, .2, 2.7], [-9.2, -.4, 5.4, 4, 2], [-14, 1.4, .4, .4, 8], [-12.4, 1.6, .4, .4, 8]]; schoolgate.clear = [[-5, -.5, 21, 6]];

/* ---------- the corner at Arya Kanya Chauraha: hoardings, transformer behind a yellow fence, the old tree ---------- */
export function aryacorner(b, sign) {
  b.box(6.4, .9, .24, -.4, 0, 1.4, '#9a4f38'); b.box(6.5, .1, .34, -.4, .9, 1.4, '#b9ad99'); for (const x of [-3.4, -.5, 2.4]) b.cyl(.05, .05, 4.6, x, 0, 1.5, '#8b6a42', { seg: 5 }); b.box(2.7, 1.9, .07, -1.95, 2.3, 1.6, '#f2c81f', { bottom: true }); sign('ramkatha', -1.95, 2.35, 1.65, 2.6, 0, 1.75); b.box(2.5, 1.7, .07, .95, 2.2, 1.6, '#3a332c', { bottom: true }); sign('bangles', .95, 2.7, 1.65, 2.3, 0, .8);
  for (let i = 0; i <= 12; i++) b.box(.05, 1.7, .05, 2.8 , 0, 1.4 - i * .3, '#d9a227'); for (const y of [.1, .9, 1.65]) b.box(.05, .05, 3.6, 2.8, y, -.4, '#d9a227'); for (const u of [-1.4, 1.4]) b.cyl(.13, .1, 8.6, u, 0, -.9, '#5a5148', { seg: 6 }); for (const y of [2.9, 6.6, 8]) b.box(3.4, .15, .15, 0, y, -.9, '#5a5148'); b.box(1.5, 1.35, 1, 0, 3.05, -.9, '#747d82'); for (let i = 0; i < 4; i++) b.box(.1, 1.1, 1.3, -.45 + i * .3, 3.15, -.9, '#5f686c'); for (let i = 0; i < 12; i++) { const a = hash(i * 2.3) * TAU; rod(b, [1.2, 7.4, -.9], [1.2 + Math.cos(a) * .6, 7.4 + Math.sin(a) * .7, -.9 + hash(i) * .6 - .3], .025, '#17181a', 3); }
  leafyTree(b, -3.4, 0, -1.4, 8.6, 4.3, 0, 31, .9);
}
aryacorner.solids = [[-.4, 1.4, 6.4, .3, 1], [-.1, -.9, 3.6, 1, 8], [2.8, -.4, .1, 3.6, 1.7], [-3.4, -1.4, .8, .8, 4]]; aryacorner.clear = [[-.4, 0, 7.4, 5]];

/* ---------- the leaning black post with four arrow boards at LRP crossing ---------- */
export function lrpsign(b, sign) { rod(b, [0, 0, 0], [.35, 4.6, 0], .06, '#1d1f22', 6); b.cyl(.3, .3, .3, 0, 0, 0, '#b0a898', { seg: 8 }); for (let i = 0; i < 4; i++) { const y = 3.9 - i * .52, s = i % 2 ? -1 : 1, x = y * .076 + s * .75; b.box(1.45, .4, .05, x, y, 0, '#1f6f43', { bottom: true }); b.tri([x + s * .72, y + .48, 0], [x + s * 1.05, y + .2, 0], [x + s * .72, y - .08, 0], '#1f6f43'); for (const a of [0, Math.PI]) sign('way' + i, x, y + .03, a ? -.04 : .04, 1.35, a, .34); } }
lrpsign.solids = [[0, 0, .5, .5, 4]]; lrpsign.clear = [[0, 0, 2, 2]];
