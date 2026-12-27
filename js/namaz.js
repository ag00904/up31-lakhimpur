// The Idgah Masjid and the prayer wall of the Idgah in Naurangabad. From news photographs of the Eid prayer (June 2025, May 2026): the long, plain white side wall with
// a door under a scalloped arch between two green strips, pink pillars and fans behind it, the raised floor in the grass, canopies of pleated white and of orange
// cloth on thin poles with a red and white frill, prayer mats, the round white seat about a tree, balloon sellers by the road. The wall in pink, blue and green with
// leaf-shaped battlements follows the historic Idgah of Kheri town, 9 km away, which is not on the map; here it stands in for Naurangabad, whose own look nobody has shown.
// Guesses: the street front, roof and minarets of the Idgah Masjid, and how its parts lie to each other. Local metres, +z towards the street.
import * as THREE from 'three';
import { act } from './acts.js';
import { G } from './sim.js';
import { at, crew, man, lady, walker } from './jagah.js';
import { arch, bars } from './dham.js';
import { rod } from './chowks.js';
import { leafyTree } from './trees.js';
import { lathe, onion, kalash } from './mandirs.js';
import { inside, minar, shoes, namazi } from './masjid.js';
import { hash, pick, TAU } from './util.js';
const say = t => G.hooks.toast(t), W = '#f3f5f1', GR = '#2f8f4e', PINK = '#d78fa2', X0 = 8.2, X1 = 18.4, Z0 = -14.5, Z1 = 5.5, H = 5, DZ = -3.4;

/** a canopy of pleated cloth on thin poles: sags between them, a scalloped edge all round */
function canopy(b, x0, x1, z0, z1, h, col, edge, seed) {
  const N = 16, M = 10, w = x1 - x0, d = z1 - z0, Y = (i, j) => { const u = i / N, v = j / M; return h + Math.sin(v * Math.PI) * .7 - Math.sin(u * Math.PI) * .22 - (i % 2 ? .1 : 0) - hash(i * 3 + j * 7 + seed) * .05; }, P = (i, j) => [x0 + w * i / N, Y(i, j), z0 + d * j / M];
  for (const x of [x0 + .06, x1 - .06]) for (const z of [z0 + .06, (z0 + z1) / 2, z1 - .06]) b.cyl(.026, .026, h + (Math.abs(z - (z0 + z1) / 2) < .1 ? .66 : 0), x, 0, z, '#2f3d36', { seg: 6 });
  b.of('cloth', () => {
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const c = col(i, j), A = P(i, j), B = P(i + 1, j), C = P(i + 1, j + 1), D = P(i, j + 1); b.quad(A, B, C, D, c); b.quad(D, C, B, A, c, undefined, .4); }
    const frill = (p, q, n, k) => { for (let i = 0; i < n; i++) { const L = t => p.map((v, a) => v + (q[a] - v) * t), a = L(i / n), e = L((i + 1) / n), s = k * (.72 + .28 * (i % 2)), A = [a[0], a[1] - k, a[2]], B = [e[0], e[1] - s, e[2]], c = edge(i); b.quad(a, e, B, A, c); b.quad(A, B, e, a, c); } };
    frill([x0, h, z0], [x1, h, z0], 22, .42); frill([x0, h, z1], [x1, h, z1], 22, .42); for (const x of [x0, x1]) for (const [a, e, y, f] of [[z0, (z0 + z1) / 2, h, h + .7], [(z0 + z1) / 2, z1, h + .7, h]]) frill([x, y, a], [x, f, e], 11, .36);
  });
}
/** small mats that people bring along, two tones and a fringe */
const mat = (b, x, z, y, k) => { const [c, e] = [['#8a2438', '#d9a441'], ['#1f4a78', '#8fb4c8'], ['#5a2f22', '#c9a35a'], ['#2f6b4a', '#d8d2a4'], ['#a8432f', '#e4d6b0']][k % 5]; b.of('cloth', () => b.box(.66, .014, 1.12, x, y, z, c, { ry: (hash(k) - .5) * .12 })); b.box(.5, .004, .92, x, y + .014, z, e); b.box(.42, .004, .82, x, y + .018, z, c); b.box(.2, .004, .4, x, y + .022, z + .1, e); };

export function idgahMasjid(b, sign) {
  b.framed = true; const cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2, L = Z1 - Z0;
  b.of('grass', () => b.box(15.8, .05, 24, .3, 0, -4.6, '#86985a')); b.of('soil', () => b.box(3.6, .054, 23, -5.6, 0, -4.4, '#b9a27c')); b.of('cement', () => { b.box(12.6, .3, 17, 1.9, 0, -5, '#c9c5b8'); b.box(X1 - X0 + .4, .3, L + .4, cx, 0, cz, '#cfcbbd'); });
  // the building: plain white outside
  b.of('plaster', () => {
    const y = .3; b.box(.3, H, DZ - 1 - Z0, X0, y, (Z0 + DZ - 1) / 2, W); b.box(.3, H, Z1 - DZ - 1, X0, y, (Z1 + DZ + 1) / 2, W); b.box(.3, H - 2.7, 2, X0, y + 2.7, DZ, W, { bottom: true }); b.box(.3, H, L, X1, y, cz, W); b.box(X1 - X0, H, .3, cx, y, Z0, W); b.box(X1 - X0, H, .3, cx, y, Z1, W);
    b.box(X1 - X0 + .3, .25, L + .3, cx, y + H, cz, W, { bottom: true }); for (const x of [X0, X1]) b.box(.2, .8, L + .3, x, H + .55, cz, W); for (const z of [Z0, Z1]) b.box(X1 - X0, .8, .2, cx, H + .55, z, W);
  });
  b.box(.42, .1, L + .4, X0, H + 1.35, cz, GR); b.box(X1 - X0 + .4, .1, .42, cx, H + 1.35, Z1, GR);
  // the door to the lawn: green strips over the whole height, a scalloped arch in relief, dark frame
  b.at2(X0 - .15, 0, DZ, -Math.PI / 2, () => {
    for (const s of [-1, 1]) { b.box(.2, H, .09, s * 1.95, .3, .04, GR); b.box(.12, 2.7, .3, s * .94, .3, -.1, '#3f2a20'); } b.box(2, .12, .3, 0, 2.94, -.1, '#3f2a20');
    b.of('plaster', () => { arch(b, 0, .3, .13, 2.9, 4.3, '#fbfcf8', { kind: 'scallop', band: .16, t: .13 }); arch(b, 0, .3, .1, 2.3, 3.9, '#e3e9e2', { kind: 'scallop', band: .3, t: .1 }); arch(b, 0, .3, .07, 1.86, 3.5, '#d3dcd4', { kind: 'scallop', band: .24, t: .07 }); });
    b.box(.42, .54, .03, -2.7, 1.5, .02, '#e8ecee'); for (let i = 0; i < 5; i++) b.box(.3, .02, .01, -2.7, 1.6 + i * .08, .04, '#59636a'); shoes(b, 1.5, .75, 6); shoes(b, -3.4, .6, 5);
  });
  // inside: mats, the niche to the west, two rows of pink arches
  b.at2(cx, 0, cz, Math.PI, () => inside(b, X1 - X0 - .5, -L / 2 + .16, L / 2 - .2, .3, H, { tile: '#b8607a', wall: '#f1e6e4' }));
  for (const x of [11.5, 15.1]) { b.at2(x, 0, cz, -Math.PI / 2, () => { for (let i = 0; i < 5; i++) { const u = (i - 2) * 3.94; b.of('plaster', () => arch(b, u, .3, .17, 3.2, 3.5, PINK, { kind: 'scallop', band: .37, t: .34 })); for (const s of [-1, 1]) arch(b, u, .3, s > 0 ? .2 : -.17, 3.2, 3.5, '#f4e4e4', { kind: 'scallop', band: .08, t: .03 }); } b.of('plaster', () => b.box(L - .3, H - 3.87, .3, 0, 4.17, 0, '#f0dcdc')); for (let i = 0; i < 6; i++) { const u = (i - 2.5) * 3.94; b.box(.86, .3, .46, u, .3, 0, '#a85c70'); b.box(.84, .12, .44, u, 2.3, 0, '#f4e4e4'); } }); }
  for (const z of [-9, -1, 3]) { b.cyl(.17, .15, .05, 12.4, .3, z, '#4a5257', { seg: 12 }); b.cyl(.022, .018, 1.1, 12.4, .35, z, '#aab2b6', { seg: 8 }); b.geo(new THREE.TorusGeometry(.32, .02, 5, 18).rotateY(Math.PI / 2), '#c9d0d2', { x: 12.36, y: 1.6, z }); b.geo(new THREE.CylinderGeometry(.3, .3, .05, 18).rotateZ(Math.PI / 2), '#aab4b8', { x: 12.36, y: 1.6, z }); }
  // the end at the street, roof
  for (const x of [10.4, cx, 16.2]) arch(b, x, 1.2, Z1 + .2, 1.2, 2.3, GR, { kind: 'point', band: .14, t: .08, dark: '#cfe3d4' }); sign('j_idgah', cx, 4.1, Z1 + .24, 4.4, 0, .86);
  b.cyl(1.7, 1.7, .8, cx, H + .55, 1.6, W, { seg: 18 }); b.cyl(1.82, 1.82, .14, cx, H + 1.3, 1.6, GR, { seg: 18 }); onion(b, cx, H + 1.42, 1.6, 1.8, GR, '#24703c', 20); kalash(b, cx, H + 4, 1.6, .7); for (const x of [X0 + .3, X1 - .3]) minar(b, x, Z1 - .3, 11.4, W, GR, GR, '#24703c', .66);
  // canopies over the raised floor
  const white = (i, j) => i % 2 ? '#eeeef0' : '#e6e7ea'; canopy(b, 1.7, 7.9, -5, 3.2, 3.5, white, i => '#e6e7ec', 3); canopy(b, -4.4, 1.7, -5, 3.2, 3.5, white, i => i % 2 ? '#c4242e' : '#f4f2ee', 9);
  canopy(b, 1.7, 7.9, -13.3, -5, 3.4, (i, j) => (i * 3 + j) % 4 < 2 ? '#e8892c' : (i + j) % 3 ? '#f2ead8' : '#f0b23c', i => '#f0c95a', 5); canopy(b, -4.4, 1.7, -13.3, -5, 3.4, (i, j) => (i + j * 2) % 5 < 2 ? '#e2a0b4' : '#f0eef0', i => '#5a66a8', 7);
  // long white and green sheets, small mats in the last rows and on the grass
  for (let r = 0; r < 7; r++) b.of('cloth', () => b.box(11.9, .012, 1.02, 1.8, .3, 2 - r * 1.3, r % 3 === 2 ? '#3f8f5a' : '#e4e3dc')); for (let r = 0; r < 4; r++) for (let i = 0; i < 11; i++) if (hash(r * 13 + i) < .8) mat(b, -3.6 + i * 1.05, -7.3 - r * 1.35, .3, r * 5 + i); for (let i = 0; i < 9; i++) mat(b, -5.6 + (i % 2) * .85, -1.6 - i * 1.15, .056, i * 3 + 1);
  // tree with a round white seat, low wall and gate posts at the road, taps
  b.cyl(1.1, 1.1, .55, -6.6, 0, 3.4, '#eef0ec', { seg: 18 }); b.cyl(1.16, 1.16, .06, -6.6, .55, 3.4, '#f6f7f4', { seg: 18 }); b.of('soil', () => b.cyl(.92, .92, .02, -6.6, .61, 3.4, '#8a6f4e', { seg: 18 })); leafyTree(b, -6.6, .5, 3.4, 4.2, 2.6, 0, 41, .95); leafyTree(b, -6.4, 0, -14.4, 4.6, 3, 0, 77, .9);
  b.of('plaster', () => { b.box(3.2, .7, .24, -6, 0, 7.2, W); b.box(6.6, .7, .24, 4.7, 0, 7.2, W); }); for (const x of [-4.2, 1.2]) { b.box(.5, 2.9, .5, x, 0, 7.2, W); b.box(.6, .14, .6, x, 2.9, 7.2, GR); onion(b, x, 3.04, 7.2, .24, GR, '#24703c', 10); } b.at2(1, 0, 7.1, 2.1, () => bars(b, 1, 1.7, 1, 0, 0, GR));
  b.box(5, 1, .4, 5, 0, 5.6, '#cfd6d2'); b.box(5.1, .06, .5, 5, 1, 5.6, '#8fb4b8'); b.box(5, .1, .5, 5, .1, 5.1, '#7f9a9c'); for (let i = 0; i < 6; i++) { b.box(.04, .04, .16, 2.9 + i * .84, .75, 5.36, '#b9bfc3'); b.cyl(.17, .19, .3, 2.9 + i * .84, .05, 4.55, '#d9d5c8', { seg: 12 }); }
  // table with bowls of vermicelli, balloons on a pole
  b.of('cloth', () => b.box(1.7, .8, .7, -6.3, 0, -3.4 + 3.2, '#e9e6dc')); for (let i = 0; i < 8; i++) b.cyl(.075, .05, .06, -6.95 + (i % 4) * .28, .8, -.35 + (i >> 2) * .22, '#f6f4ee', { seg: 10 }); lathe(b, -5.8, .8, -.2, [[.12, 0], [.2, .06], [.21, .26], [.19, .28]], 14, '#aeb4b8'); lathe(b, -5.8, .8, -.2, [[.18, .22], [0, .24]], 14, '#f0dca8');
  balloons(b, -7, 6.2, 5);
}
/** a seller's pole with balloons, whirligigs and masks */
export function balloons(b, x, z, seed) { rod(b, [x, 0, z], [x, 2.5, z], .02, '#b08a50', 6); const C = ['#e23a3a', '#f2c230', '#3f8fd8', '#e85fa0', '#4fb35a', '#f08a2a', '#8f5fc8']; for (let i = 0; i < 20; i++) { const a = i * 2.4 + seed, r = .16 + (i % 5) * .11, y = 1.75 + i * .058; const p = [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; b.geo(new THREE.SphereGeometry(.13, 10, 8), C[i % 7], { x: p[0], y: p[1], z: p[2], sy: 1.2, smooth: true }); rod(b, [x, y - .4, z], p, .004, '#e8e4da', 3); } }
const P = i => cz0 + (i - 2.5) * 3.94, cz0 = (Z0 + Z1) / 2;
idgahMasjid.solids = [[X0, (Z0 + DZ - 1) / 2, .3, DZ - 1 - Z0, 6], [X0, (Z1 + DZ + 1) / 2, .3, Z1 - DZ - 1, 6], [X1, cz0, .3, Z1 - Z0, 6], [(X0 + X1) / 2, Z0, X1 - X0, .3, 6], [(X0 + X1) / 2, Z1, X1 - X0, .3, 6], ...[11.5, 15.1].flatMap(x => [0, 1, 2, 3, 4, 5].map(i => [x, P(i), .4, .76, 5])), [11.1, 4.2, 1, 1.2, 1.3, .3], [-6.6, 3.4, 2.1, 2.1, .6], [-6, 7.2, 3.2, .3, .8], [4.7, 7.2, 6.6, .3, .8], [-4.2, 7.2, .5, .5, 3], [1.2, 7.2, .5, .5, 3], [5, 5.6, 5, .4, 1], [-6.3, -.2, 1.7, .7, .9]];
idgahMasjid.floors = [[1.9, -5, 12.6, 17, .3, .3], [(X0 + X1) / 2, cz0, X1 - X0 + .4, Z1 - Z0 + .4, .3, .3]]; idgahMasjid.clear = [[5.4, -4.4, 26.4, 23.6]];

/** the prayer wall in pink, blue and green, w metres wide at depth z */
export function qibla(b, w, z) {
  const BL = '#3f6fc4', PK = '#e39ab4', G1 = '#2f7f62', WH = '#eef0ec', n = Math.round(w / 2.75), s = w / n, H = 3.5, mid = n / 2;
  b.of('plaster', () => b.box(w, H, .5, 0, 0, z, PK)); b.box(w + .1, .5, .56, 0, 0, z, '#8f4a62'); for (const [y, h, d, c] of [[H - .5, .12, .6, BL], [H - .38, .14, .66, G1], [H - .24, .1, .62, WH], [H - .14, .16, .72, BL]]) b.box(w + .1, h, d, 0, y, z, c);
  for (let i = 0; i <= n; i++) { const x = -w / 2 + i * s; b.box(.42, H, .7, x, 0, z, BL); b.box(.18, H - .9, .74, x, .3, z, '#6f98dc'); if (Math.abs(i - mid) > 1.2) { lathe(b, x, H, z, [[.15, 0], [.11, .14], [.17, .26], [.2, .38], [.12, .5], [.05, .56]], 12, WH); b.cyl(.05, .008, .42, x, H + .54, z, G1, { seg: 7 }); } }
  for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * s; if (Math.abs(x) < 2) continue; arch(b, x, .5, z + .32, 1.5, 2.2, '#a8d0b4', { kind: 'point', band: .12, t: .06, dark: G1 }); if (Math.abs(x) > 3.6) for (let k = 0; k < 4; k++) { const X = x + (k - 1.5) * .52, m = [[-.2, 0], [.2, 0], [.2, .4], [0, .72], [-.2, .4]]; for (const f of [1, -1]) for (let q = 1; q < 4; q++) { const T = [m[0], m[q], m[q + 1]].map(([u, v]) => [X + u, H + .02 + v, z + f * .07]); b.tri(...(f > 0 ? T : T.reverse()), k % 2 ? '#dbe6ee' : '#f3dfe2'); } b.box(.1, .22, .16, X, H + .16, z, k % 2 ? '#d78fa2' : '#7fa8cc'); } }
  // the middle: a raised front with niche, scrolls falling away on both sides, a ribbed dome
  b.of('plaster', () => b.box(5.2, 4.9, .8, 0, 0, z, PK)); for (const q of [-1, 1]) { b.box(.44, 5.1, .95, q * 2.5, 0, z, BL); b.box(5.3 / 2, .16, .98, q * 1.33, 4.86, z, q > 0 ? G1 : G1); let p = null; for (let i = 0; i <= 14; i++) { const t = i / 14, x = q * (2.7 + t * 3.1), y = H + .12 + 1.35 * (1 - t) ** 1.6 + Math.sin(t * Math.PI) * .12; if (p) { rod(b, p, [x, y, z], .1, '#f0e2b4', 7); b.box(Math.abs(x - p[0]) + .02, Math.max(.05, (p[1] + y) / 2 - H), .16, (x + p[0]) / 2, H, z, i % 2 ? '#e4d49a' : '#cfe0c0'); } p = [x, y, z]; if (i % 2) b.box(.12, .14, .1, x, y + .08, z, WH); } b.geo(new THREE.TorusGeometry(.2, .075, 7, 16), '#f0e2b4', { x: q * 5.95, y: H + .28, z, smooth: true }); }
  arch(b, 0, .3, z + .5, 3.1, 4, '#f0e2b4', { kind: 'scallop', band: .3, t: .08, dark: '#7fb8d8' }); arch(b, 0, .3, z + .56, 1.8, 2.9, WH, { kind: 'point', band: .16, t: .06, dark: G1 });
  b.cyl(1.05, 1.05, .5, 0, 5.02, z, WH, { seg: 16 }); b.cyl(1.16, 1.16, .1, 0, 5.46, z, BL, { seg: 16 }); onion(b, 0, 5.54, z, 1.12, '#c9c8a8', '#7f8f6a', 16); kalash(b, 0, 7.15, z, .55); for (const q of [-1, 1]) { b.cyl(.2, .17, 1.1, q * 2.5, 5.1, z, WH, { seg: 10 }); onion(b, q * 2.5, 6.2, z, .24, G1, WH, 10); }
  // one slender tower at the end
  const x = w / 2 - .6; lathe(b, x, 0, z, [[.75, 0], [.7, 3.6], [.55, 3.7], [.46, 8.6], [.4, 8.7], [.36, 11]], 10, WH); for (const y of [3.6, 6.2, 8.6]) { b.cyl(.72, .72, .16, x, y, z, y === 6.2 ? BL : G1, { seg: 12 }); } for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; b.cyl(.025, .025, .5, x + Math.cos(a) * .66, 8.76, z + Math.sin(a) * .66, WH, { seg: 4 }); } b.cyl(.68, .68, .05, x, 9.24, z, WH, { seg: 12 }); onion(b, x, 11, z, .46, G1, WH, 12); kalash(b, x, 11.7, z, .4);
}

/* ---------- people and what one can do ---------- */
export const LIFE = { idgahm: () => crew('idgahm', add => {
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) if (hash(r * 17 + i * 3) < .86) add(-3.7 + i * 1.18 + hash(i + r) * .16, .5 - r * 1.35, 0, { y: .3, look: namazi(), move: { k: 'dua', every: 9, o: hash(r * 3 + i) * .9 } }); add(1.7, 2.3, 0, { y: .3, look: namazi('#23303a'), move: { k: 'dua', every: 9 } });
  add(12.4, .8, 0, { y: .31, look: namazi(), move: { k: 'dua', every: 9, o: 2 } }); add(13.8, .6, 0, { y: .31, look: namazi(), move: { k: 'read', every: 12 } }); add(-6.4, -1, 0, { look: namazi(), move: { k: 'give', every: 8 } }); add(-6.6, .9, Math.PI, { look: namazi() });
  add(-2.6, 5.4, Math.PI / 2, { look: namazi(), move: { k: 'talk1', every: 7 } }); add(-1.7, 5.4, -Math.PI / 2, { look: namazi() }); add(-6.5, 5.9, .3, { look: man({ kind: 0 }), move: { k: 'sell', every: 9 } }); add(-1, 6.6, 0, { ...walker('idgahm', -1, 7.8, -.4, 4.2), look: namazi() }); add(2.6, 8, 0, { look: man({ kind: 0, shirt: '#b59a63', pant: '#a58a55', hat: 1, role: 'guard' }) }); add(4.4, 4.2, 0, { look: namazi() }); add(-5.2, 8, -.6, { look: lady() });
}) };
export function spots(spot, eat, { heal }) {
  const k = 'idgahm', h = () => at(k, 0, 0).h; spot({ ...at(k, 1.7, -5.4), y: .3, r: 2.2, label: 'Take a place in the row and pray', run() { act('namaz', { face: h(), at: 6, say: 'Hundreds of foreheads touch the ground together. Health up.', run() { heal(60); } }); } }); spot({ ...at(k, 13.2, -3), y: .3, r: 1.8, label: 'Pray inside', run() { act('namaz', { face: h(), at: 6, say: 'Cool under the pink arches, one long quiet breath. Health up.', run() { heal(60); } }); } });
  spot({ ...at(k, 5, 4.2), r: 1.6, label: 'Wash at the taps', run() { act('drink', { face: h(), at: 4, say: 'Cold water on hands, face and feet. Health up.', run() { heal(10); } }); } }); spot({ ...at(k, -6.4, .9), r: 1.4, label: 'Take a bowl of sewai', run() { act('eat', { at: 5.6, partner: 'give', say: 'Vermicelli in sweet milk with dates. He will not take money. Health up.', run() { heal(30); } }); } });
  spot({ ...at(k, -2.2, 6.2), r: 1.5, label: 'Wish them Eid Mubarak', run() { act('give', { at: 1.6, partner: 'give', say: '"Eid Mubarak, bhai!" An embrace, three times, and an invitation to lunch.' }); } }); spot({ ...at(k, -6.2, 7), r: 1.3, label: 'Buy a balloon, ₹10', run() { if (G.money < 10) return say('Ten rupees, bhaiya.'); G.money -= 10; act('buy', { at: 2, say: 'You give it to the smallest boy at the gate. He runs.' }); } });
}
