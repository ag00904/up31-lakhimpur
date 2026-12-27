// Guru Govind Singh Chowk, Saujanya Chowk with the divided road between them, the GIC ground and Mela Maidan,
// drawn from news photographs of 2025 and 2026. Local metres, +z towards the street. README says what is a guess.
import * as THREE from 'three';
import { hash, TAU } from './util.js';
import { tree } from './campus.js';
import { crown } from './trees.js';

const ball = (b, col, x, y, z, sx, sy = sx, sz = sx, o = {}) => b.geo(new THREE.SphereGeometry(1, 10, 7), col, { x, y, z, sx, sy, sz, ...o });
const UP = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), Q = new THREE.Quaternion();
/** a straight rod between two points */
export function rod(b, p, q, r, col, seg = 5) { V.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); const l = V.length(), e = new THREE.Euler().setFromQuaternion(Q.setFromUnitVectors(UP, V.normalize())); b.geo(new THREE.CylinderGeometry(r, r, l, seg), col, { x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2, z: (p[2] + q[2]) / 2, rx: e.x, ry: e.y, rz: e.z }); }
/** a hanging chain or rope, drawn as a flat strip */
function swag(b, p, q, sag, col, t = .05, n = 8) { let a = p; for (let i = 1; i <= n; i++) { const u = i / n, c = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u - 4 * sag * u * (1 - u), p[2] + (q[2] - p[2]) * u]; b.quad([a[0], a[1] - t, a[2]], [c[0], c[1] - t, c[2]], [c[0], c[1] + t, c[2]], [a[0], a[1] + t, a[2]], col); a = c; } }
/** draw inside a frame moved to x,z and turned by ry */
function turned(b, x, z, ry, draw) { const keep = b.base.clone(); b.base = keep.clone().multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z)); draw(); b.base = keep; }
const disc = (b, x, y, z, r, cols, seg = 16, o = 0) => { for (let i = 0; i < seg; i++) { const a = i / seg * TAU, e = (i + 1) / seg * TAU; b.tri([x, y, z + o], [x + Math.cos(a) * r, y + Math.sin(a) * r, z], [x + Math.cos(e) * r, y + Math.sin(e) * r, z], cols[i % cols.length]); } };
const quoit = (b, x, y, z, r, col) => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, e = (i + 1) / 10 * TAU, k = .68; b.quad([x + Math.cos(a) * r * k, y + Math.sin(a) * r * k, z], [x + Math.cos(a) * r, y + Math.sin(a) * r, z], [x + Math.cos(e) * r, y + Math.sin(e) * r, z], [x + Math.cos(e) * r * k, y + Math.sin(e) * r * k, z], col); } b.box(.04, r * 2.3, .012, x, y - r * 1.05, z, col); };

/* ---------- Guru Govind Singh Chowk: a low round island with a steel railing and saffron flags ---------- */
export function ggs(b, sign) {
  const R = 4.7, S = 28, at = (r, a, y) => [Math.sin(a) * r, y, Math.cos(a) * r], O = '#ec6a1c', B = '#1f3f94', steel = '#c3c8cb';
  b.cyl(R + .7, R + .7, .16, 0, 0, 0, '#b5ada0', { seg: S });
  for (let i = 0; i < S; i++) { const a = i / S * TAU, e = (i + 1) / S * TAU, c = i % 2 ? '#5d3730' : '#673f37'; b.quad(at(R, a, .1), at(R, e, .1), at(R, e, 1), at(R, a, 1), c); b.quad(at(R + .08, a, 1), at(R + .08, e, 1), at(R + .08, e, 1.1), at(R + .08, a, 1.1), '#c9c2b6'); b.quad(at(R + .08, a, 1.1), at(R + .08, e, 1.1), at(2.7, e, 1.5), at(2.7, a, 1.5), i % 4 < 2 ? '#bdb7ad' : '#aca59b'); b.quad(at(2.7, a, 1.5), at(2.7, e, 1.5), at(2.7, e, 1.95), at(2.7, a, 1.95), c); }
  b.cyl(2.8, 2.8, .1, 0, 1.95, 0, '#c9c2b6', { seg: S }); for (let i = 0; i < 40; i++) { const a = i * 2.4, r = Math.sqrt(i / 40) * 2.2; ball(b, ['#f0a41e', '#e8641c', '#4f8a35', '#5f9a3d'][i % 4], Math.cos(a) * r, 2.12, Math.sin(a) * r, .17, .16); }
  // pipe railing
  for (let i = 0; i < S; i++) { const a = i / S * TAU, e = (i + 1) / S * TAU; if (i % 2 === 0) b.cyl(.04, .04, 1, ...at(R - .15, a, 1.1), steel, { seg: 5 }); for (const y of [1.35, 1.6, 1.85, 2.1]) { const p = at(R - .15, a, y), q = at(R - .15, e, y), t = y > 2 ? .045 : .022; b.quad([p[0], y - t, p[2]], [q[0], y - t, q[2]], [q[0], y + t, q[2]], [p[0], y + t, p[2]], steel); } }
  // the flags with the round emblem, white chains between the poles
  const n = 9; for (let i = 0; i < n; i++) { const a = i / n * TAU + .2, e = (i + 1) / n * TAU + .2, p = at(3.5, a, 1.3), q = at(3.5, e, 1.3), y = 4.7; b.cyl(.05, .045, 3.6, p[0], 1.3, p[2], '#aeb4b8', { seg: 6 }); ball(b, '#c08a3a', p[0], y + .28, p[2], .07, .16);
    swag(b, [p[0], 3.4, p[2]], [q[0], 3.4, q[2]], .75, '#f1efe8', .035); swag(b, [p[0], 3, p[2]], [q[0], 3, q[2]], .6, '#e6ded0', .025);
    turned(b, p[0], p[2], a - .4, () => { b.tri([0, y - .72, 0], [1.75, y - .5, .05], [0, y + .12, 0], O); b.tri([0, y - .72, 0], [1.75, y - .5, .05], [.9, y - .75, .1], O); for (const z of [.045, -.03]) quoit(b, .52, y - .34, z, .2, B); }); }
  // small boards on the railing, cut like a tablet
  for (const a of [Math.PI, -.9, .95, 2.3, -2.3]) { const [x, , z] = at(R, a, 0); turned(b, x, z, a, () => { b.box(1.5, .66, .05, 0, 1.3, .02, O, { bottom: true }); for (const [u, y, r] of [[-.7, 1.63, .22], [.7, 1.63, .22], [0, 1.98, .15]]) b.geo(new THREE.CylinderGeometry(r, r, .05, 12).rotateX(Math.PI / 2), O, { x: u, y, z: .045 }); }); sign('ggsa', x + Math.sin(a) * .06, 1.6, z + Math.cos(a) * .06, 1.3, a, .32); sign('ggsb', x + Math.sin(a) * .06, 1.32, z + Math.cos(a) * .06, 1.1, a, .29); }
  // the tall name board on its yellow post at the southern tip
  const X = 6, Z = 12.6; b.cyl(.09, .08, 4.9, X, 0, Z, '#d9a32b', { seg: 7 }); b.box(1.2, .35, 1.2, X, 0, Z, '#a49a8a'); b.box(3, 1.62, .16, X, 4.8, Z, '#d95f22', { bottom: true }); for (const s of [0, Math.PI]) { const k = s ? -1 : 1; sign('ggsa', X, 5.6, Z + k * .04, 2.9, s, .74); sign('ggsb', X, 4.86, Z + k * .04, 2.9, s, .74); }
  b.box(.62, .9, .03, X + .3, 3.1, Z + .12, '#f2f4f5', { bottom: true }); b.box(.4, .34, .04, X + .12, 4, Z, '#8c9296', { bottom: true });
  for (const [x, z] of [[-3.4, -7.6], [6.6, -8.4]]) { b.cyl(.09, .07, 6.4, x, 0, z, '#17181a', { seg: 7 }); for (const s of [-1, 1]) { b.box(1.1, .06, .06, x + s * .55, 6.3, z, '#17181a'); b.cyl(.05, .3, .28, x + s * 1.1, 6, z, '#17181a', { seg: 8 }); b.box(.3, .08, .3, x + s * 1.1, 5.92, z, '#fff0c0', { glow: 1, bottom: true }); } }
}
ggs.solids = [[0, 0, 7.4, 7.4, 1.6], [0, 0, 9.4, 4, 1.6], [0, 0, 4, 9.4, 1.6], [0, 0, 7.4, 7.4, 1.6, -9, .785], [6, 12.6, .5, .5, 5]];
ggs.clear = [[0, 0, 15, 17], [5, 12, 5, 8]];

/* ---------- the shopping building south of the chowk: grey, white and blue front, bare white side wall ---------- */
export function citycenter(b, sign) {
  const W = 17, D = 14, z = D / 2, G = '#5d6b78', L = '#e2e4e4', B = '#1d5fb4', GL = '#31434f', K = '#23262b', F = 4;
  b.box(W, 16.6, D, 0, 0, -.3, '#dcdad4'); b.box(W * .62, 3.4, D * .7, 1.6, 16.6, -1, '#cfccc4'); b.box(4, 2.6, 4, 5.6, 20, -2, '#c4c0b7');
  // rain streaks on the bare wall
  for (let i = 0; i < 34; i++) { const h = 1.6 + hash(i * 3.3) * 7, y = 16.4 - h - hash(i) * 3; const q = -z + 1 + hash(i * 5.1) * 12, w = .12 + hash(i * 7) * .3; b.quad([W / 2 + .02, y + h, q - w], [W / 2 + .02, y + h, q + w], [W / 2 + .02, y, q + w * .2], [W / 2 + .02, y, q - w * .3], i % 3 ? '#d2cec5' : '#c4bfb4'); }
  // ground floor shops with long dark boards
  b.box(W, 2.9, .1, 0, 0, z - .28, K); for (let i = 0; i < 5; i++) { const x = -6.8 + i * 3.4; b.box(3, 2.5, .06, x, .1, z - .2, '#3d5866', { glow: .5 }); b.box(.16, 2.9, .5, x - 1.7, 0, z, '#d6d3cb'); for (const u of [-.75, .75]) b.box(.05, 2.5, .04, x + u, .1, z - .15, '#aeb4b8'); } b.box(W + .1, .85, 1, 0, 2.9, z, K, { bottom: true }); [['ccfood', -4.2], ['cctrends', 4.2]].forEach(([k, x]) => sign(k, x, 2.98, z + .47, 7.6, 0, .7));
  // first floor glass, white slats, then the blue strip and the grey frames
  b.box(W * .56, 4.4, .5, W * .2, 4, z - .1, G, { bottom: true }); b.box(W * .5, 3.4, .1, W * .2, 4.4, z + .2, GL, { glow: .5 }); for (let i = 0; i <= 6; i++) b.box(.07, 3.4, .05, W * .2 - W * .25 + i * W * .5 / 6, 4.4, z + .27, '#9aa4aa'); b.box(W * .5, .07, .05, W * .2, 6.1, z + .27, '#9aa4aa');
  for (let i = 0; i < 24; i++) b.box(W * .4, .24, .12 + (i % 2) * .05, -W * .3, 4 + i * .33, z - .2, i % 2 ? L : '#cfd3d4'); for (const [x, y] of [[-7, 5.4], [-4.4, 5.4], [-7, 8.6], [-4.4, 8.6]]) { b.box(1.5, 1.7, .1, x, y, z - .02, G); b.box(1.2, 1.4, .1, x, y + .15, z + .02, GL, { glow: .4 }); }
  sign('citycenter', -W * .3 + .2, 7.35, z + .06, 5.6, 0, 1.05);
  b.box(2.2, 13, .5, -.6, 4, z, B, { bottom: true }); for (let i = 1; i < 6; i++) b.box(2.22, .05, .02, -.6, 4 + i * 2.1, z + .26, '#164a8e');
  b.box(W * .5, 3.8, .3, W * .24, 8.9, z - .1, G, { bottom: true }); b.box(W * .42, 2.9, .1, W * .24, 9.3, z + .1, '#3f5a72', { glow: .5 }); sign('mart', W * .24, 10.2, z + .1, 5.6, 0, 1.3);
  b.box(W, .5, 1.1, 0, 12.7, z, G, { bottom: true }); b.box(W * .5, 3.2, .12, W * .24, 13.2, z - .28, GL, { glow: .4 }); b.box(W * .4, 3.2, .12, -W * .3, 13.2, z - .28, L);
  // steel rails on the terraces
  for (const [x0, x1, y, q] of [[-W / 2, W / 2, 13.2, z + .4], [-W / 2, W / 2, 16.6, z - .4], [-3.6, 6.8, 20, z - 3.4]]) { for (const h of [.3, .6, .9, 1.1]) b.box(x1 - x0, .05, .05, (x0 + x1) / 2, y + h, q, '#d5dadd'); for (let x = x0; x <= x1 + .01; x += (x1 - x0) / 8) b.box(.06, 1.12, .06, x, y, q, '#d5dadd'); }
  for (let i = 0; i < 4; i++) b.box(.95, 1.1, .7, 3 + i * 1.2, 20, -4.6, '#d9d9d4'); b.box(3.2, 2.2, .14, -5.6, 17.3, z - 1, '#c4241c', { bottom: true }); sign('mart', -5.6, 17.7, z - .98, 3, 0, 1.3); b.box(W + 1, .14, 2.2, 0, 0, z + 1.1, '#b9b2a6');
}
citycenter.solids = [[0, -.3, 17, 14, 16]]; citycenter.clear = [[0, 4, 18, 23]];

/* ---------- the open gym, play corner and ball court on the GIC ground ---------- */
export function gicpark(b, sign) {
  const R = '#cf2b2b', G = '#59626b', E = '#1f9a55'; b.box(46, .04, 24, 0, 0, 0, '#83a04c'); b.box(15, .07, 12, -14.5, 0, 2, '#b4ada3'); for (let i = 0; i < 15; i++) b.box(.04, .005, 12, -21.5 + i, .07, 2, '#9b948a'); b.box(17, .07, 9.4, 13.6, 0, -4.5, '#b9a793');
  const post = (x, z, h = 2.4, r = .08, c = G) => { b.cyl(r, r, h, x, 0, z, c, { seg: 8 }); ball(b, '#d9dcde', x, h + .02, z, r * 1.25); }, bar = (x0, y0, z0, x1, y1, z1, c = R, r = .035) => rod(b, [x0, y0, z0], [x1, y1, z1], r, c);
  // six-sided climbing frame, walkers, chest press, sit-up bench
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, e = (i + 1) / 6 * TAU, x = -14 + Math.cos(a) * 1.9, z = 2 + Math.sin(a) * 1.9, X = -14 + Math.cos(e) * 1.9, Z = 2 + Math.sin(e) * 1.9; post(x, z, 3.1, .09); bar(x, 2.8, z, X, 2.8, Z, G); if (i % 2) for (const y of [.6, 1, 1.4, 1.8, 2.2]) bar(x, y, z, X, y, Z, i === 3 ? R : '#b9bec2', .025); }
  for (const [x, z] of [[-19.4, 5], [-19.4, 0], [-9.6, 5.6], [-9.2, -1.4]]) { post(x, z, 1.9); post(x + 1.5, z, 1.9); bar(x, 1.4, z, x + 1.5, 1.4, z); for (const s of [-1, 1]) { bar(x + .75, 1.4, z + s * .28, x + .75 + s * .5, .3, z + s * .28); b.box(.62, .05, .2, x + .75 + s * .5, .27, z + s * .28, R, { bottom: true }); bar(x + .75, 1.4, z + s * .28, x + .75 - s * .35, 2, z + s * .28, G); } }
  for (const [x, z] of [[-16.4, -2.4], [-12.2, -2.6]]) { post(x, z, 2.2); for (const s of [-1, 1]) { b.box(.42, .06, .42, x + s * .7, .5, z, R, { bottom: true }); b.box(.06, .6, .42, x + s * .48, .55, z, R); bar(x, 1.8, z, x + s * 1, 1.3, z, G); } }
  // ball court: a green pipe cage in front of a painted wall
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const x = 5.4 + i * 3.3; b.cyl(.05, .05, 4, x, 0, -4.5 + s * 4.7, E, { seg: 5 }); } for (const s of [-1, 1]) for (const y of [2, 4]) b.box(16.5, .06, .06, 13.6, y, -4.5 + s * 4.7, E, { bottom: true }); for (let i = 0; i < 6; i++) b.box(.06, .06, 9.4, 5.4 + i * 3.3, 4, -4.5, E, { bottom: true }); b.box(6.2, .02, .06, 13.6, 1.5, -4.5, '#eee');
  mural(b, 12, -10.6, 22, 3.1); mural(b, -12, -10.8, 22, 1.7, 1);
  // roundabout seat, slide tower, spring horse, benches
  b.cyl(1.5, 1.5, .16, 0, .05, 7.4, '#cfcac0', { seg: 16 }); b.cyl(.12, .1, 1.1, 0, .2, 7.4, G); ball(b, '#f0b429', 0, 1.36, 7.4, .13); for (let i = 0; i < 12; i++) { if (i % 6 > 3) continue; const a = i / 12 * TAU, e = (i + 1) / 12 * TAU, p = (r, q, y) => [Math.cos(q) * r, y, 7.4 + Math.sin(q) * r]; b.quad(p(.8, a, .62), p(1.3, a, .62), p(1.3, e, .62), p(.8, e, .62), '#ef7d1a'); bar(...p(1.35, a, 1.05), ...p(1.35, e, 1.05)); bar(...p(1.35, a, .2), ...p(1.35, a, 1.05)); }
  { const x = 8, z = 6.4; for (const u of [-.8, .8]) for (const v of [-.8, .8]) b.cyl(.06, .06, 3.1, x + u, 0, z + v, '#f0b429', { seg: 6 }); b.box(1.8, .1, 1.8, x, 1.5, z, '#2d6fb0', { bottom: true }); b.prism([[-1.1 + z, 3.1], [1.1 + z, 3.1], [z, 3.9]], 2, '#e6502e', { x }); for (let i = 0; i < 6; i++) b.box(.09, .8, .05, x - .62 + i * .25, 1.6, z - .85, i % 2 ? '#f0b429' : R); b.quad([x - 1, 1.55, z - .3], [x - 1, 1.55, z + .3], [x - 3.6, .2, z + .3], [x - 3.6, .2, z - .3], R); for (const s of [-1, 1]) b.quad([x - 1, 1.55, z + s * .3], [x - 3.6, .2, z + s * .3], [x - 3.6, .45, z + s * .32], [x - 1, 1.8, z + s * .32], '#e5524a'); for (let i = 0; i < 5; i++) b.box(.7, .05, .25, x + 1 + (4 - i) * .24, .2 + i * .28, z, G, { bottom: true });
    let p = [x + .2, 1.5, z + 1]; for (let i = 1; i <= 9; i++) { const a = i * .5, q = [x + .2 + Math.sin(a) * 1.3, 1.5 - i * .14, z + 2.3 - Math.cos(a) * 1.3]; rod(b, p, q, .36, i % 2 ? '#aab4ba' : '#98a4ab', 8); p = q; } }
  { const x = 16, z = 5.6; b.cyl(.16, .16, .4, x, 0, z, '#33383c'); ball(b, '#f2c21d', x, .72, z, .5, .24, .18); ball(b, '#f2c21d', x + .5, 1.06, z, .2, .26, .13); }
  for (const x of [-3.4, 3.4, 13, 20]) { b.box(1.5, .07, .42, x, .42, 9.6, '#8a5a34', { bottom: true }); b.box(1.5, .4, .06, x, .56, 9.8, '#8a5a34', { bottom: true }); for (const s of [-1, 1]) b.box(.08, .44, .4, x + s * .6, 0, 9.6, '#33383c'); }
  // the tall mast with floodlights and the hundred-foot flag
  b.cyl(.28, .12, 21, 22, 0, 9, '#b4babd', { seg: 8 }); b.cyl(.9, .9, .2, 22, 20.4, 9, '#8a9194', { seg: 10 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; b.box(.5, .4, .3, 22 + Math.cos(a) * 1, 20.2, 9 + Math.sin(a) * 1, '#fff4d2', { glow: 1, bottom: true }); }
  b.box(3, .5, 3, -21, 0, 9, '#e6e3d8'); b.cyl(.24, .1, 30.4, -21, .5, 9, '#d9dcdd', { seg: 8 }); for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) { const f = u => Math.sin(u * 1.1) * .16 * u, x0 = -20.9 + i, y = 30.4 - (k + 1) * 1.35; b.quad([x0, y, 9 + f(i)], [x0 + 1, y, 9 + f(i + 1)], [x0 + 1, y + 1.35, 9 + f(i + 1)], [x0, y + 1.35, 9 + f(i)], ['#ff9a33', '#ffffff', '#138808'][k]); } for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, e = (i + 1) / 12 * TAU, p = (r, q) => [-17.9 + Math.cos(q) * r, 28.37 + Math.sin(q) * r, 9 + .02 + s * .04]; b.quad(p(.48, a), p(.58, a), p(.58, e), p(.48, e), '#0a3a8c'); b.tri(p(.02, a - .4), p(.5, a), p(.02, a + .4), '#0a3a8c'); }
  [[-22, -8, 5], [-3, -8, 5.6], [1.4, 2, 5], [20, 2, 4.6]].forEach(([x, z, h], i) => tree(b, x, z, h, 3, i * 3));
}
/** a wall painted with hills, a lake and a hut, or with stripes */
function mural(b, x, z, w, h, k = 0) {
  b.box(w, h, .24, x, 0, z, '#e7e3d8'); const Z = z + .13, q = (x0, y0, x1, y1, c, o = 0) => b.quad([x0, y0, Z + o], [x1, y0, Z + o], [x1, y1, Z + o], [x0, y1, Z + o], c), X = x - w / 2; b.box(w + .1, .08, .34, x, h, z, '#c4bdae');
  if (k) { for (let i = 0; i < 11; i++) q(X + i * 2, .12, X + i * 2 + 1.96, h - .1, ['#e8c04a', '#f2efe6', '#3f8fc4', '#e76a4a', '#79b45a'][i % 5]); for (let i = 0; i < 11; i++) { const c = X + i * 2 + 1; disc(b, c, h * .52, Z + .01, .42, [['#c4391d', '#fff'], ['#1f5fa8', '#1f5fa8'], ['#fff', '#f2c21d'], ['#fff', '#fff'], ['#e23c6e', '#fff']][i % 5], 10); } return; }
  q(X, 0, X + w, h * .3, '#4f9a4a', .004); q(X, h * .3, X + w, h, '#5fb0df', .004); q(X + w * .45, h * .12, X + w, h * .34, '#3d86c6', .008);
  for (let i = 0; i < 12; i++) { const c = X + 1 + i * w / 12, H = h * (.66 + hash(i) * .24); b.tri([c - 1.5, h * .32, Z + .01], [c + 1.5, h * .32, Z + .01], [c, H, Z + .01], i % 2 ? '#2f3f56' : '#46566c'); b.tri([c - .3, H - .22, Z + .014], [c + .3, H - .22, Z + .014], [c, H, Z + .014], '#eef2f4'); }
  for (let i = 0; i < 26; i++) { const c = X + .4 + hash(i * 3) * (w - .8), s = .3 + hash(i * 9) * .4, y = h * (.12 + hash(i * 5) * .2); b.tri([c - s * .5, y, Z + .02], [c + s * .5, y, Z + .02], [c, y + s * 1.9, Z + .02], ['#1f6a3a', '#2f8a45', '#174f2e'][i % 3]); }
  for (const [c, C, K] of [[X + w * .16, '#e8b530', '#b3341f'], [X + w * .34, '#d98a5a', '#7a2f22']]) { q(c - .7, h * .16, c + .7, h * .42, C, .024); b.tri([c - .95, h * .42, Z + .026], [c + .95, h * .42, Z + .026], [c, h * .64, Z + .026], K); q(c - .16, h * .16, c + .16, h * .34, '#5a3422', .03); } q(X + w * .8, h * .2, X + w * .835, h * .66, '#f4f8fa', .02);
}
gicpark.solids = [[12, -10.6, 22, .5, 3.1], [-12, -10.8, 22, .5, 1.7], [-14, 2, 3.4, 3.4, 2.8], [0, 7.4, 2.6, 2.6, 1], [8, 6.4, 2, 2, 3], [22, 9, .7, .7, 20], [-21, 9, 3, 3, .5], [-21, 9, .6, .6, 30]]; gicpark.clear = [[0, 0, 50, 26]];

/* ---------- Saujanya Chowk: a railed island with crimson pillars under cream caps ---------- */
export function saujanya(b, sign) {
  const C = '#7e1f33', K = '#8d2a3c', M = '#5d1526', Y = '#ecd08a', P = [[-4.1, -4.1], [4.1, -3.7], [3.1, 3.9], [-1.6, 4.6]]; b.cyl(6.3, 6.3, .3, 0, 0, 0, '#b3a994', { seg: 20 }); b.cyl(5.7, 5.7, .4, 0, .06, 0, '#6f9040', { seg: 20 });
  for (const [x, z] of P) { b.cyl(.92, .92, .4, x, .1, z, '#c7a45f', { seg: 12 }); for (let i = 0; i < 8; i++) { const y = .5 + i * .38; b.cyl(.72, .72, .345, x, y, z, i % 2 ? C : K, { seg: 12 }); b.cyl(.675, .675, .04, x, y + .345, z, M, { seg: 12 }); }
    b.cyl(.92, .9, .2, x, 3.55, z, Y, { seg: 14 }); b.geo(new THREE.SphereGeometry(.86, 14, 7, 0, TAU, 0, Math.PI / 2), Y, { x, y: 3.74, z, sy: .95 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; rod(b, [x + Math.cos(a) * .84, 3.8, z + Math.sin(a) * .84], [x + Math.cos(a) * .3, 4.5, z + Math.sin(a) * .3], .035, '#cfae5e', 4); }
    b.geo(new THREE.ConeGeometry(.2, 1, 8), M, { x, y: 4.95, z, rz: .06 }); ball(b, M, x, 4.5, z, .26, .18); b.box(.5, .2, .1, x, 4.0, z + .8, M); }
  // spear railing with cream ropes
  P.forEach((p, i) => { const q = P[(i + 1) % P.length], dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz), n = Math.round(L / .3), m = Math.max(1, Math.round(L / 2.4)); for (let k = 2; k < n - 1; k++) { const x = p[0] + dx * k / n, z = p[1] + dz * k / n, h = k % 4 ? 1.75 : 2.05; b.box(.04, h - .4, .04, x, .4, z, '#16171a'); b.tri([x - dx / L * .05, h, z - dz / L * .05], [x + dx / L * .05, h, z + dz / L * .05], [x, h + .22, z], '#16171a'); } for (const y of [.6, 1.5]) rod(b, [p[0], y, p[1]], [q[0], y, q[1]], .025, '#16171a', 4);
    for (let k = 0; k < m; k++) { const A = [p[0] + dx * k / m, 2.05, p[1] + dz * k / m], B = [p[0] + dx * (k + 1) / m, 2.05, p[1] + dz * (k + 1) / m]; swag(b, A, B, .62, '#e6cf93', .045); if (k) { b.box(.1, 1.7, .1, A[0], .4, A[2], '#16171a'); b.box(.36, .1, .14, A[0], 2, A[2], '#e6cf93'); } } });
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = i % 2 ? 1.2 : 2.7; crown(b, Math.cos(a) * r, .95, Math.sin(a) * r, .62 + hash(i) * .25, .9, i % 3 ? 0 : 3, i, 1, 9); } crown(b, .2, 1.5, .2, 1.1, 1.1, 1, 4, 1, 14);
  // the arrow post
  const X = -5.4, Z = -1; b.cyl(.075, .07, 4.4, X, .2, Z, '#c9ced1', { seg: 8 }); [['kheriroad', 3.35, .3, 1, 1], ['kalekt', 3.72, 1, 1, .7], ['sjname', 4.08, 1.25, 1, .75], ['vikasroad', 2.95, -.9, -1, .7], ['ggsroad', 2.6, -.25, -1, 1.1]].forEach(([k, y, a, s, w]) => { const c = Math.cos(a), q = Math.sin(a), l = 1.35 * w, x = X + s * c * (l / 2 + .07), z = Z - s * q * (l / 2 + .07), e = X + s * c * (l + .07), f = Z - s * q * (l + .07); turned(b, x, z, a, () => b.box(l, .32, .03, 0, y, 0, '#0d6a4c', { bottom: true })); b.tri([e, y, f], [e + s * c * .2, y + .16, f - s * q * .2], [e, y + .32, f], '#0d6a4c'); for (const t of [0, Math.PI]) sign(k, x - Math.sin(a + t) * .035, y + .01, z - Math.cos(a + t) * .035, l, a + t, .3); });
}
saujanya.solids = [[0, 0, 8.4, 8.4, 2], [-5.4, -1, .3, .3, 4]]; saujanya.clear = [[0, 0, 14, 14], [-1, -7, 12, 5], [1, 9, 6, 8]];

/* ---------- the divider of the road between the two chowks: black and yellow, lamps in the middle ---------- */
/** the plain concrete divider of the Rajapur road, kerb below and upright above, still unpainted in the news photo of March 2026 */
export function median(b, len) {
  const n = Math.max(1, Math.round(len / 3)), s = len / n; for (let i = 0; i < n; i++) { const z = -len / 2 + (i + .5) * s, c = ['#b9b6ab', '#aeaba0', '#c1beb4'][i % 3]; b.box(.62, .24, s, 0, 0, z, '#9d998d', { tx: .86 }); b.box(.4, .66, s - .03, 0, .24, z, c, { tx: .62 }); b.box(.27, .012, s - .03, 0, .9, z, i % 2 ? '#dfa526' : '#2b2c2e'); for (const d of [-1, 1]) b.box(.03, .14, s - .03, d * .128, .76, z, i % 2 ? '#dfa526' : '#2b2c2e'); /* being painted in March 2026; the colours are those of the other dividers of the town */ if (i % 5 === 2) for (const d of [-1, 1]) b.box(.03, .16, .22, d * .19, .55, z, i % 2 ? '#e3b52a' : '#c4391d', { glow: .4 }); }
  for (let z = -len / 2 + 9; z < len / 2 - 4; z += 30) { b.cyl(.1, .06, 8, 0, .3, z, '#8f999e', { seg: 6 }); for (const u of [-1, 1]) { b.box(1.7, .07, .07, u * .85, 8.2, z, '#8f999e'); b.box(.7, .09, .26, u * 1.7, 8.12, z, '#fff0c0', { glow: 1, bottom: true }); } }
}
export function divider(b, len) {
  const Y = '#dfa526', K = '#1d1e20', n = Math.max(1, Math.round(len / 1.1)), s = len / n; for (let i = 0; i < n; i++) b.box(.52, .42, s, 0, 0, -len / 2 + (i + .5) * s, i % 2 ? Y : '#2b2c2e', { tx: .72 });
  for (const e of [-1, 1]) b.box(.6, .5, .6, 0, 0, e * (len / 2 + .2), Y, { tx: .8, tz: .7 });
  const m = Math.max(1, Math.round(len / 2.4)), p = len / m; for (let i = 0; i < m; i++) { const z = -len / 2 + (i + .5) * p, c = i % 4 === 1 || i % 4 === 2 ? K : Y; b.box(.08, 1.05, .08, 0, .42, z - p / 2, K); for (const y of [.55, 1.36]) b.box(.05, .06, p, 0, y, z, c, { bottom: true }); for (let k = 0; k < 15; k++) { const q = z - p / 2 + (k + .5) * p / 15; b.quad([0, .5, q - .03], [0, .5, q + .03], [0, 1.4, q + .03], [0, 1.4, q - .03], c); } }
  for (let z = -len / 2 + 7; z < len / 2 - 2; z += 27) { b.cyl(.1, .07, 6.2, 0, .4, z, '#17181a', { seg: 7 }); b.box(.34, .5, .34, 0, .4, z, Y); b.cyl(.12, .12, .1, 0, 2.7, z, Y, { seg: 7 }); for (const u of [-1, 1]) { rod(b, [0, 6.3, z], [u * .6, 6.75, z], .035, '#17181a'); rod(b, [u * .6, 6.75, z], [u * 1.15, 6.55, z], .035, '#17181a'); b.cyl(.34, .06, .3, u * 1.15, 6.25, z, '#17181a', { seg: 9 }); b.box(.3, .08, .3, u * 1.15, 6.18, z, '#fff0c0', { glow: 1, bottom: true }); } }
}
/** a length of the yellow compound wall of the college with trees looking over it; +z is the street */
export function compound(b, len, k) {
  const n = Math.max(1, Math.round(len / 3)), s = len / n; b.box(len, 1.9, .22, 0, 0, 0, '#dcb95f'); b.box(len, .3, .28, 0, 0, 0, '#8d5a3c'); b.box(len + .1, .1, .36, 0, 1.9, 0, '#b9a06a'); for (let i = 0; i <= n; i++) b.box(.34, 2.15, .36, -len / 2 + i * s, 0, 0, '#cfa84e'); for (let i = 0; i < len * 1.1; i++) b.box(.08 + hash(i + k) * .3, .15 + hash(i * 3 + k) * .9, .01, (hash(i * 7 + k) - .5) * (len - 1), i % 3 ? 1.88 - (.15 + hash(i * 3 + k) * .9) : .3, .106, i % 2 ? '#cfad5a' : '#c6a052');
  for (let x = -len / 2 + 3, i = 0; x < len / 2 - 1; x += 6.5, i++) tree(b, x, -3 - hash(x + k) * 2, 4 + hash(i + k) * 2.4, 3 + hash(i * 3 + k) * 1.2, i + k * 3);
}
export function gicgate(b, sign, open) { for (const s of [-1, 1]) { b.box(1.1, 5, 1.1, s * 3.6, 0, 0, '#e8dfc8'); b.box(1.3, .25, 1.3, s * 3.6, 5, 0, '#a4452f'); if (open) { b.box(.09, 2.1, 3.2, s * 3, .1, -2, '#2b4d86'); continue; } b.box(3.2, 2.1, .09, s * 1.55, .1, -.3, '#2b4d86'); for (let i = 0; i < 9; i++) b.box(.05, 2.1, .12, s * (.25 + i * .33), .12, -.3, '#1d3866'); } b.box(8.4, 1.5, .5, 0, 5.2, 0, '#e8dfc8', { bottom: true }); sign(open ? 'gic' : 'gicgate', 0, 5.3, .24, 7.4, 0, 1.3); }

/* ---------- Mela Maidan in the week of Dussehra: the 65-foot Ravana ---------- */
export function mela(b, sign) {
  const RX = 0, RZ = 4; effigy(b, RX, RZ); b.box(5.4, .08, 3, RX, .55, RZ + 2.6, '#a06a3c', { bottom: true }); for (const x of [-2.4, 0, 2.4]) for (const z of [1.4, 3.8]) b.cyl(.06, .06, .55, RX + x, 0, RZ + z, '#6b4526', { seg: 5 });
  // guy ropes
  for (const [x, z] of [[-17, 14], [18, 13], [-13, -9], [14, -9]]) { rod(b, [RX + Math.sign(x) * 1.4, 13, RZ], [x, .1, z], .022, '#cfc6b2', 3); b.cyl(.07, .05, .6, x, 0, z, '#6b4526', { seg: 5 }); }
  // bamboo fence and the pile of poles
  for (const [x0, z0, x1, z1] of [[-31, 22, -31, 2], [-31, 2, -22, -6]]) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / .34); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; rod(b, [x, 0, z], [x + (hash(i) - .5) * .3, 1.5 + hash(i * 3) * .7, z + (hash(i * 7) - .5) * .3], .03, i % 3 ? '#c9a563' : '#a8844a', 4); } for (const y of [.5, 1.25]) rod(b, [x0, y, z0], [x1, y, z1], .03, '#b8935a', 4); }
  for (let i = 0; i < 22; i++) rod(b, [-27 + hash(i) * 3, 0, 15 + hash(i * 2) * 4], [-26 + hash(i * 3) * 3, 3 + hash(i * 5) * 3, 16.5 + hash(i * 7) * 2], .035, i % 2 ? '#c9a563' : '#b08d50', 4); b.prism([[13, .02], [20, .02], [16.6, 2.3]], 5, '#8f7a5a', { x: -25.6 });
  // carts, a balloon seller, a resting cow, bricks
  const cart = (x, z, ry, top, stuff) => turned(b, x, z, ry, () => { b.box(1.9, .1, 1.1, 0, .8, 0, '#7d5a35', { bottom: true }); for (const u of [-.8, .8]) for (const v of [-.45, .45]) b.cyl(.03, .03, 2.3, u, 0, v, '#5a4633', { seg: 4 }); b.quad([-1.3, 2.2, -.9], [1.3, 2.2, -.9], [0, 2.75, 0], [0, 2.75, 0], top); b.quad([-1.3, 2.2, .9], [1.3, 2.2, .9], [0, 2.75, 0], [0, 2.75, 0], top); for (const s of [-1, 1]) b.tri([s * 1.3, 2.2, -.9], [s * 1.3, 2.2, .9], [0, 2.75, 0], top); for (let i = 0; i < 12; i++) ball(b, stuff[i % stuff.length], -.75 + (i % 6) * .3, 1, -.25 + (i / 6 | 0) * .5, .14, .12); for (const v of [-.6, .6]) b.geo(new THREE.CylinderGeometry(.36, .36, .06, 12).rotateX(Math.PI / 2), '#23201d', { x: 0, y: .36, z: v }); });
  cart(12, 13, -.3, '#c4391d', ['#e8b530', '#c98a3a']); cart(16, 17, -.8, '#2d6fb0', ['#d9342b', '#f2efe6']); cart(-13, 18, .4, '#f0b429', ['#e76aa0', '#7ed23c', '#f2efe6']); cart(20, 9, -1.3, '#2f8a5f', ['#8a5a34', '#c98a3a']);
  { const x = 8, z = 17; b.cyl(.03, .03, 2.6, x, 0, z, '#8a6a3a', { seg: 5 }); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .75 * Math.sqrt(hash(i) + .1); ball(b, ['#e23c6e', '#f2c21d', '#2d86b8', '#7b3a86', '#4fb04a', '#ef7d1a'][i % 6], x + Math.cos(a) * r, 2.1 + (i % 7) * .24, z + Math.sin(a) * r, .19, .23); } }
  { const x = -19, z = 12; ball(b, '#4a3b30', x, .42, z, .95, .42, .45); ball(b, '#4a3b30', x - 1.05, .72, z + .1, .32, .2, .17); for (const s of [-1, 1]) { b.geo(new THREE.ConeGeometry(.04, .32, 5), '#22201d', { x: x - 1, y: 1, z: z + .1 + s * .14, rx: s * .6 }); b.box(.7, .13, .14, x - .4, 0, z + s * .4, '#3d3027'); } }
  for (let i = 0; i < 60; i++) b.box(.24, .08, .12, 21 + hash(i) * 2.4, (i % 5) * .08, -4 + hash(i * 3) * 1.6, i % 3 ? '#b3583c' : '#9a4a34');
  MT.forEach(([x, z, h, r], i) => tree(b, x, z, h, r, i * 3));
  // the row of low sheds on the far side
  for (let i = 0; i < 6; i++) { const x = -14 + i * 5.2, c = ['#8f8a7f', '#a89f8c', '#7d8a86'][i % 3]; b.box(5, 2.5, 3.4, x, 0, -13.4, ['#cbbfa6', '#b8b2a4', '#d6c9ae'][i % 3]); b.box(3.6, 2, .06, x, 0, -11.68, i % 3 === 1 ? '#2b2420' : '#6f7a80'); b.quad([x - 2.6, 2.35, -9.9], [x + 2.6, 2.35, -9.9], [x + 2.6, 2.85, -11.8], [x - 2.6, 2.85, -11.8], c); for (const s of [-1, 1]) b.cyl(.04, .04, 2.35, x + s * 2.4, 0, -10, '#6b5a44', { seg: 4 }); }
}
const MT = [[-25, -8, 6, 5.4], [-18, -9.6, 5.4, 4.6], [16, -8.4, 6, 5], [22, -10, 5.6, 4.2]];
const STAR = ['#ff8a2a', '#3fe04a', '#ff3f6a', '#ffd23a', '#ff5a2a'], DARK = ['#141322', '#4a1030', '#0f2a22', '#1a1530'];
/** panels of coloured paper with a star on each, wrapped round a body of changing width */
function papered(b, cx, cz, rows, cols, ez = 1) {
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < cols; i++) {
    const [y0, r0] = rows[j], [y1, r1] = rows[j + 1], P = (u, v, o = 0) => { const a = (i + u) / cols * TAU, r = r0 + (r1 - r0) * v + o; return [cx + Math.sin(a) * r, y0 + (y1 - y0) * v, cz + Math.cos(a) * r * ez]; }, e = .05;
    b.quad(P(0, 0), P(1, 0), P(1, 1), P(0, 1), '#eceae4'); b.quad(P(e, e, .015), P(1 - e, e, .015), P(1 - e, 1 - e, .015), P(e, 1 - e, .015), DARK[(i * 3 + j * 5) % 4]); const c = STAR[(i * 2 + j * 3) % 5]; for (let k = 0; k < 8; k++) { const a = k * TAU / 8, w = .2; b.tri(P(.5 + Math.cos(a - w) * .1, .5 + Math.sin(a - w) * .1, .05), P(.5 + Math.cos(a) * .4, .5 + Math.sin(a) * .4, .05), P(.5 + Math.cos(a + w) * .1, .5 + Math.sin(a + w) * .1, .05), c); }
  }
}
function effigy(b, X, Z) {
  const R = '#d3283a', D = '#a81c30';
  for (const s of [-1, 1]) { papered(b, X + s * 1.75, Z, [[.6, .74], [1.9, .8], [3.2, .9], [4.6, 1]], 8); b.box(1.7, .5, 2.1, X + s * 1.75, .1, Z + .25, D); }
  for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, e = (i + 1) / 28 * TAU, p = (r, q, y) => [X + Math.sin(q) * r, y, Z + Math.cos(q) * r * .72]; b.quad(p(3.35, a, 4.35 + (i % 2) * .16), p(3.35, e, 4.35 + ((i + 1) % 2) * .16), p(3.05, e, 5.2), p(3.05, a, 5.2), i % 2 ? R : '#e0384a'); b.tri([X, 4.8, Z], p(3.2, a, 4.8), p(3.2, e, 4.8), D); }
  papered(b, X, Z, [[5.15, 3], [6.55, 2.6], [8, 2.18], [9.4, 2.2], [10.8, 2.5], [12, 2.5], [13.2, 1.75], [14, .95]], 14, .72);
  // arms out and up
  for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) { const x = X + s * (2.3 + i * .98), c = DARK[i % 4]; b.box(.92, 1.02, .95, x, 11.1, Z, c, { bottom: true }); for (const u of [-.49, .49]) b.box(.06, 1.08, 1.01, x + u, 11.07, Z, '#eceae4', { bottom: true }); disc(b, x, 11.6, Z + .49, .34, [STAR[i], c], 12); disc(b, x, 11.6, Z - .49, .34, [STAR[i], c], 12); }
    b.box(1, 2.1, .95, X + s * 7.1, 11.1, Z, DARK[1], { bottom: true }); disc(b, X + s * 7.1, 12.2, Z + .49, .36, ['#ffd23a', DARK[1]], 12); for (let i = 0; i < 7; i++) { const x = X + s * (3 + i * .66), l = 1.6 + hash(i + s) * 1.6; b.quad([x - .05, 11.1, Z], [x + .05, 11.1, Z], [x + .3 * s, 11.1 - l, Z + .2], [x + .2 * s, 11.1 - l, Z + .2], i % 2 ? R : '#f0c8d0'); } }
  for (const [x, r] of [[6.6, 1.4], [-6.9, 1.15]]) { disc(b, X + x, 14, Z + .5, r, ['#c4263a', '#f0dfae'], 32, .35); disc(b, X + x, 14, Z + .62, r * .62, ['#8d1730', '#d9344a'], 24, .3); ball(b, '#ffd23a', X + x, 14, Z + .9, .18); }
  b.quad([X - 7.4, 12.6, Z + .9], [X - 6.9, 12.6, Z + .9], [X - 7.7, 18.8, Z + 1], [X - 8.3, 18, Z + 1], '#dfe7ec'); b.tri([X - 8.3, 18, Z + 1], [X - 7.7, 18.8, Z + 1], [X - 8.6, 20, Z + 1], '#c9d6de'); b.box(1.5, .25, .3, X - 7.1, 12.5, Z + .9, '#e0b23a', { bottom: true });
  // the big head, four and five smaller ones beside it, the crown
  const face = (x, y, z, r, c) => { ball(b, c, x, y, z, r, r * 1.28, r * .9); const f = z + r * .82; for (const s of [-1, 1]) { ball(b, '#fbf8ee', x + s * r * .38, y + r * .3, f - .02, r * .24, r * .15, r * .1); ball(b, '#17120f', x + s * r * .38, y + r * .3, f + r * .06, r * .09); b.quad([x + s * r * .12, y + r * .5, f], [x + s * r * .72, y + r * .72, f - r * .14], [x + s * r * .72, y + r * .84, f - r * .14], [x + s * r * .12, y + r * .6, f], '#17120f'); b.quad([x, y - r * .3, f + r * .16], [x, y - r * .44, f + r * .16], [x + s * r * .8, y - r * .22, f - r * .2], [x + s * r * .92, y + r * .02, f - r * .28], '#17120f'); } b.geo(new THREE.ConeGeometry(r * .17, r * .55, 5), c, { x, y: y + r * .08, z: f + r * .1 }); b.box(r * .9, r * .22, .08, x, y - r * .74, f - r * .12, '#f4efe2', { bottom: true }); };
  b.cyl(.95, .85, 1, X, 13.8, Z, '#c22436', { seg: 12 }); face(X, 15.9, Z + .1, 1.25, '#cf3b3f'); for (const s of [-1, 1]) { [.78, .66, .58, .5].forEach((r, i) => { const x = X + s * (1.75 + i * .82 - i * i * .04); face(x, 15.25 - i * .02, Z + .1, r * .74, i % 2 ? '#b93441' : '#d14a4a'); b.geo(new THREE.ConeGeometry(r * .62, r * 1.3, 8), i % 2 ? '#2a2036' : '#8d1730', { x, y: 15.25 + r * 1.45, z: Z + .1 }); }); disc(b, X + s * 1.55, 14.4, Z + .5, .3, ['#e0b23a', '#8d1730'], 12); }
  b.cyl(1.2, 1, .7, X, 17.1, Z, '#e0b23a', { seg: 14 }); for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * Math.PI; b.geo(new THREE.ConeGeometry(.2, .9, 5), i % 2 ? '#2a2036' : '#cf3b3f', { x: X + Math.sin(a) * 1.05, y: 18, z: Z + Math.cos(a) * .9 }); } b.geo(new THREE.ConeGeometry(.85, 1.1, 10), '#b22338', { x: X, y: 18.2, z: Z }); disc(b, X, 18.9, Z + .1, .82, ['#c4263a', '#e35a5a'], 20, .25); disc(b, X, 18.9, Z + .08, .82, ['#c4263a', '#e35a5a'], 20, -.25); b.geo(new THREE.ConeGeometry(.3, 1.3, 6), '#7a1f2a', { x: X, y: 20, z: Z });
}
mela.solids = [[-1.75, 4.2, 1.8, 2.2, 4.4], [1.75, 4.2, 1.8, 2.2, 4.4], [-31, 12, .3, 20, 2], [-25.6, 16.6, 5, 5, 3], [-1, -13.4, 31, 3.4, 2.5], [12, 13, 1.9, 1.1, 2.4], [16, 17, 1.4, 1.4, 2.4], [-13, 18, 1.8, 1.2, 2.4], [20, 9, 1.2, 1.9, 2.4], [-19, 12, 2, 1, .9], ...MT.map(([x, z]) => [x, z, 1, 1, 6])];
mela.clear = [[-2, 8, 66, 48]];

/* ---------- Bhuiforwanath Mandir ---------- */
export function bhui(b, sign) {
  const W = 21, D = 10, z = D / 2, C = '#f3e6bd', M = '#7a1f2c', Y = '#eab92e', BR = '#5d2d1c'; b.box(W + 1, .45, D + 1.4, 0, 0, .4, '#6f7376'); for (let i = 0; i < 3; i++) b.box(9, .15, .4, 0, i * .15, z + 2.2 - i * .4, '#a9a29a');
  b.box(W, 4, D - 4, 0, .45, -2, '#efe0b4'); b.box(W, .3, D, 0, 4.2, 0, C, { bottom: true }); b.box(W, 2.1, .3, 0, 4.1, z - .1, C, { bottom: true }); b.box(W + .3, .18, .7, 0, 6.2, z - .1, '#e06a1e', { bottom: true }); b.box(W + .2, .12, .5, 0, 4.05, z - .1, Y, { bottom: true });
  // banded pillars
  const px = [-9.9, -6, -2.1, 2.1, 6, 9.9]; for (const x of px) { b.box(1, .5, 1, x, .45, z - .5, BR); b.cyl(.44, .36, 1, x, .95, z - .5, BR, { seg: 8 }); [[1.95, M, .22], [2.17, '#f4f0e6', .08], [2.25, Y, .16], [2.41, M, .16]].forEach(([y, c, h]) => b.cyl(.37, .37, h, x, y, z - .5, c, { seg: 8 })); b.cyl(.34, .3, 1.1, x, 2.57, z - .5, BR, { seg: 8 }); b.cyl(.4, .4, .12, x, 3.3, z - .5, Y, { seg: 8 }); b.box(.92, .4, .92, x, 3.67, z - .5, BR, { tx: 1.1, tz: 1.1, bottom: true }); for (const u of [-.16, .16]) b.box(.12, 2.1, .06, x + u, 4.1, z + .07, u < 0 ? '#c4241c' : Y); }
  // folding steel grilles, the sanctum door and bells
  for (const [x0, x1] of [[-9.4, -6.4], [-5.6, -2.4], [2.4, 5.6], [6.4, 9.4]]) { b.box(x1 - x0, 3.1, .06, (x0 + x1) / 2, .5, z - 4.02, '#5d5a54'); for (let x = x0; x <= x1; x += .2) b.box(.035, 3, .04, x, .5, z - 3.9, '#b9bcbc'); for (let i = 0; i < 6; i++) b.box(x1 - x0, .03, .03, (x0 + x1) / 2, .8 + i * .5, z - 3.87, '#a4a8a8'); }
  b.box(3.6, 3.1, .1, 0, .45, z - 3.96, '#8a5a34'); b.box(2.2, 2.4, .1, 0, .45, z - 3.88, '#ffcf6a', { glow: .7 }); b.cyl(.5, .4, .3, 0, .5, z - 3.6, '#3a3a40', { seg: 12 }); b.geo(new THREE.CapsuleGeometry(.22, .5, 4, 10), '#24242a', { y: 1.1, z: z - 3.6 }); for (const x of [-1, 0, 1]) { b.box(.02, .5, .02, x, 3.7, z - 1, '#8a6a2a'); b.cyl(.2, .08, .26, x, 3.45, z - 1, '#cf9c33', { seg: 9 }); }
  sign('bhuidoor', 0, 3.4, z - 3.86, 2.7, 0, .45); b.box(4, 1.5, .1, 0, 4.6, z + .06, '#2f9ac4'); for (const [x, y, w, h] of [[-.7, 5.35, .7, .42], [.6, 5.35, .95, .2]]) ball(b, '#f1efe8', x, y, z + .1, w, h, .05); ball(b, '#4c8a5a', -.7, 5.4, z + .16, .3, .16, .05); sign('bhui', 0, 4.18, z + .08, 3.8, 0, .4); sign('shlok1', -4.05, 4.5, z + .08, 3.3, 0, 1.3); sign('shlok2', 4.05, 4.5, z + .08, 3.3, 0, 1.3); for (const x of [-8, 8]) b.box(3, 1.3, .06, x, 4.5, z + .06, '#e9d8a4');
  // the tower behind (its real shape is not on any photo found)
  let y = 6.2, w = 4.4; b.box(5, 1, 5, 0, 4.3, -2.2, C); b.box(w, 1.4, w, 0, 5.2, -2.2, C); for (let i = 0; i < 9; i++) { b.box(w, .72, w, 0, y + .4 + i * .72, -2.2, i % 2 ? '#e8952e' : C, { tx: .93, tz: .93 }); b.box(w * .3, .72, w * 1.06, 0, y + .4 + i * .72, -2.2, '#c4391d', { tx: .93, tz: .93 }); b.box(w * 1.06, .72, w * .3, 0, y + .4 + i * .72, -2.2, '#c4391d', { tx: .93, tz: .93 }); w *= .9; } ball(b, Y, 0, 13.6, -2.2, .85, .4); ball(b, Y, 0, 14.1, -2.2, .34, .42); b.cyl(.04, .04, 2.6, .5, 13.6, -2.2, '#888', { seg: 4 }); b.tri([.5, 16.2, -2.2], [1.9, 15.8, -2.2], [.5, 15.3, -2.2], '#e8501c'); for (let i = 0; i < 40; i++) ball(b, ['#ff4a3a', '#ffd23a', '#4ad05a', '#4aa0ff'][i % 4], -W / 2 + (i + .5) * W / 40, 6.05 - Math.abs(Math.sin(i * .8)) * .3, z + .2, .06, .06, .06, { glow: 1 });
}
bhui.solids = [[0, -2, 21, 6, 6], ...[-9.9, -6, -2.1, 2.1, 6, 9.9].map(x => [x, 4.5, .9, .9, 4])]; bhui.floors = [[0, .4, 22, 11.4, .45, .45]]; bhui.clear = [[0, 5, 23, 22]];
