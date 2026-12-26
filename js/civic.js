// Public places drawn from news photographs of 2025 and 2026: the park at LRP Chauraha, the roadways bus station and Gandhi Park.
// Local metres, +z towards the street. See README for what is known and what is a guess.
import { busLife } from './jagah.js';
import * as THREE from 'three';
import { hash, TAU } from './util.js';
import { tree } from './campus.js';

const ball = (b, col, x, y, z, sx, sy = sx, sz = sx, o = {}) => b.geo(new THREE.SphereGeometry(1, 9, 6), col, { x, y, z, sx, sy, sz, ...o });
const limb = (b, col, x, y, z, h, r = .05, lean = 0) => b.geo(new THREE.CylinderGeometry(r * 1.25, r, h, 6), col, { x, y: y + h / 2, z, rz: lean });
/** iron railing with spear points */
function spears(b, x0, x1, z, col = '#15161a', h = 1.35) {
  for (const y of [.18, h - .28, h - .06]) b.box(x1 - x0, .05, .05, (x0 + x1) / 2, y, z, col);
  const n = Math.round((x1 - x0) / .3); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, post = i % 9 === 0; b.quad([x - .02, .1, z], [x + .02, .1, z], [x + .02, h, z], [x - .02, h, z], col); if (post) b.box(.1, h + .1, .1, x, 0, z, col); b.tri([x - .055, h, z], [x + .055, h, z], [x, h + .2, z], col); }
}
/** cement bench, white sides with a painted seat and back */
function cement(b, x, z, ry, paint) {
  const keep = b.base.clone(); b.base = keep.clone().multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z));
  for (const s of [-1, 1]) { b.box(.14, .42, .5, s * .72, 0, 0, '#e9e6de'); b.box(.14, .55, .13, s * .72, .42, -.24, '#e9e6de'); ball(b, '#e9e6de', s * .72, .98, -.24, .08, .1, .09); }
  b.box(1.5, .08, .46, 0, .42, .04, paint, { bottom: true }); b.box(1.32, .4, .07, 0, .54, -.24, paint, { bottom: true }); b.base = keep;
}
const pot = (b, x, z, col, r = .3, leaf = true) => { b.cyl(r * .7, r, r * 1.5, x, 0, z, col, { seg: 9 }); if (leaf) for (let i = 0; i < 6; i++) { const a = i * 1.05 + x, c = Math.cos(a) * .32, s = Math.sin(a) * .32, y = r * 1.5; b.tri([x - s * .3, y, z + c * .3], [x + s * .3, y, z - c * .3], [x + c, y + .55 + (i % 3) * .16, z + s], i % 2 ? '#4f8a35' : '#6da544'); } };

/** spotted stag statue, about life size, facing +x */
function stag(b, x, z) {
  const C = '#c0622a', D = '#8d3f1c', L = '#e9cfa6'; b.box(2, .22, 1.1, x, 0, z, '#b9ae9d'); const y = .22;
  ball(b, C, x, y + 1.02, z, .62, .27, .22); ball(b, C, x + .45, y + 1.08, z, .26, .28, .2); ball(b, L, x, y + .88, z, .5, .17, .17);
  b.geo(new THREE.CylinderGeometry(.11, .19, .72, 8), C, { x: x + .68, y: y + 1.45, z, rz: -.42 }); ball(b, C, x + .86, y + 1.82, z, .17, .13, .11); b.geo(new THREE.ConeGeometry(.085, .3, 7), D, { x: x + 1.08, y: y + 1.77, z, rz: -1.62 });
  for (const s of [-1, 1]) { b.tri([x + .78, y + 1.88, z + s * .07], [x + .7, y + 1.86, z + s * .09], [x + .68, y + 2, z + s * .27], C); for (const u of [.42, -.44]) limb(b, u > 0 ? C : D, x + u, y, z + s * .13, .9, .038, u > 0 ? 0 : .06); // antlers
    let p = [x + .8, y + 1.92, z + s * .06]; for (const [dx, dy, dz] of [[-.1, .26, .16], [-.02, .26, .08], [.08, .2, -.03]]) { const q = [p[0] + dx, p[1] + dy, p[2] + s * dz], v = new THREE.Vector3(dx, dy, s * dz), l = v.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize())), rod = (k, L2, o) => b.geo(new THREE.CylinderGeometry(.013, .024, L2, 5), '#2b211b', o); rod(0, l, { x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2, z: (p[2] + q[2]) / 2, rx: e.x, ry: e.y, rz: e.z }); rod(1, .22, { x: q[0] + .08, y: q[1] + .06, z: q[2], rz: -.9 }); p = q; } }
  b.geo(new THREE.ConeGeometry(.06, .22, 5), L, { x: x - .66, y: y + 1, z, rz: 2.6 });
  for (let i = 0; i < 26; i++) { const a = hash(i * 3.1) * 1.05 - .5, t = hash(i * 7.7) * 1.1 + .1, s = i % 2 ? 1 : -1, k = Math.sqrt(1 - Math.min(.9, (a / .62) ** 2)); ball(b, '#f6ead2', x + a, y + 1.02 + Math.sin(t) * .27 * k, z + s * Math.cos(t) * .222 * k, .028, .028, .014); }
}
/** white zebu cow with a drinking calf, facing -x */
export function cow(b, x, z, k = 1, y = .12) {
  const C = '#f0eee8', D = '#c9b9a0', q = (dx, dy, dz) => [x + dx * k, y + dy * k, z + dz * k], B = (c, dx, dy, dz, a, e, f) => { const p = q(dx, dy, dz); ball(b, c, ...p, a * k, e * k, f * k); };
  B(C, 0, 1.02, 0, .82, .36, .3); B(C, -.52, 1.14, 0, .36, .34, .26); B(C, -.5, 1.42, 0, .2, .17, .14); B(D, -.72, .92, 0, .16, .32, .06); B(C, -.98, 1.34, 0, .27, .2, .14); B(C, -1.24, 1.42, 0, .23, .14, .12); B('#3a302c', -1.44, 1.36, 0, .07, .08, .09); B('#e3b7a6', .28, .68, 0, .16, .1, .13);
  for (const s of [-1, 1]) { const e = q(-1.14, 1.5, s * .1), t = q(-1.08, 1.42, s * .36), u = q(-1.02, 1.54, s * .12); b.tri(e, t, u, D); b.geo(new THREE.ConeGeometry(.028 * k, .3 * k, 5), '#3d342c', { x: q(-1.2, 1.66, s * .13)[0], y: q(0, 1.66, 0)[1], z: q(0, 0, s * .14)[2], rx: s * .5 }); for (const u2 of [-.56, .56]) limb(b, C, x + u2 * k, y, z + s * .17 * k, .92 * k, .065 * k); }
  limb(b, D, x + .82 * k, y + .38 * k, z, .72 * k, .022 * k); B('#4a3f36', .82, .36, 0, .05, .1, .05);
}
/* ---------- the park at LRP Chauraha: a strip of 60 by 9 m, stone beds, statues, railing, benches ---------- */
export function lrp(b, sign) {
  const L = 60, X = L / 2, stones = ['#a9a59c', '#c9c2b4', '#8d8b88', '#b79f86', '#d9d3c6', '#777a7c'];
  b.box(L, .06, 9, 0, 0, 0, '#a08d70'); b.box(L, .08, 1.5, 0, 0, 2.7, '#b3b2ae'); b.box(L + 1, .16, 3, 0, 0, 6, '#b9b0a0'); b.box(L, .3, .3, 0, 0, 4.35, '#aaa295');
  // beds with cement kerbs, filled with river stones
  const beds = [[-26.5, 5], [-20.4, 5.6], [-13.4, 7], [-5.2, 8], [4, 9], [13.5, 8.6], [22.8, 8.8]]; beds.forEach(([x, w], i) => { for (const z of [-3.6, 1.7]) b.box(w + .5, .24, .28, x, 0, z, '#b6a78e'); for (const s of [-1, 1]) b.box(.28, .24, 5.5, x + s * (w / 2 + .12), 0, -.95, '#b6a78e'); if (!i) return; b.box(w, .12, 5.2, x, 0, -.95, '#9a958c');
    for (let k = 0; k < w * 7.5; k++) { const h = n => hash(k * 1.7 + i * 91 + n * 13.3), r = .16 + h(1) * .15; b.geo(new THREE.OctahedronGeometry(r, 0), stones[h(2) * 6 | 0], { x: x + (h(3) - .5) * (w - .4), y: .14, z: -.95 + (h(4) - .5) * 4.9, sy: .62, ry: h(5) * 6, sx: 1.3 }); } });
  stag(b, -26.6, -.8); cow(b, -12.6, -1.2); cow(b, -12.2, -.5, .5, .14);
  // painted metal plant, lights, small palms
  for (const x of [-16.6, 8, 19]) { b.cyl(.05, .04, .9, x, .1, -.6, '#3a5a2c', { seg: 5 }); for (let i = 0; i < 9; i++) { const a = i * .7, c = Math.cos(a), s = Math.sin(a), y = .7 + (i % 3) * .34, r = .62; b.quad([x, y, -.6], [x + c * r * .5 - s * .2, y + .34, -.6 + s * r * .5 + c * .2], [x + c * r, y + .3, -.6 + s * r], [x + c * r * .5 + s * .2, y + .34, -.6 + s * r * .5 - c * .2], i % 2 ? '#39b43a' : '#7ed23c'); } }
  for (const x of [-23, -9, 0, 9.5, 18, 27]) { b.cyl(.03, .03, .8, x, 0, -3.1, '#222', { seg: 4 }); b.box(.4, .28, .1, x, .8, -3.1, '#1a1c20'); b.box(.34, .22, .02, x, .83, -3.04, '#fff0c0', { glow: 1 }); }
  for (const x of [-21.5, -8, 2.4, 16]) for (let i = 0; i < 7; i++) { const a = i * .9, c = Math.cos(a), s = Math.sin(a); b.tri([x - s * .06, .2, -2.2 + c * .06], [x + s * .06, .2, -2.2 - c * .06], [x + c * .55, 1.1 + (i % 2) * .4, -2.2 + s * .55], '#4a7d38'); }
  for (let x = -29; x < 30; x += 2.6) pot(b, x, 2.05, '#8fd420');
  // artificial green hedge on the fence behind, dark with lighter leaves
  b.box(L, 2, .1, 0, .25, -4.35, '#24502c'); for (let i = 0; i < 260; i++) { const x = (hash(i * 1.3) - .5) * L, y = .4 + hash(i * 5.1) * 1.8, s = .16 + hash(i * 2.2) * .16; b.tri([x - s, y, -4.27], [x + s, y - .05, -4.27], [x, y + s, -4.24], ['#2f6a36', '#1c4424', '#3c7a3c'][i % 3]); } for (let x = -X; x <= X; x += 5) b.box(.08, 2.5, .08, x, 0, -4.45, '#4a4e50');
  spears(b, -X, X, 4.35); for (const s of [-1, 1]) { b.box(.4, 1.8, .4, s * X, 0, 4.35, '#d6cfc0'); const keep = b.base.clone(); b.base = keep.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(s * X, 0, 0)); spears(b, -4.3, 4.3, 0); b.base = keep; }
  // benches and red clay pots on the footpath, power poles behind
  for (let i = 0; i < 12; i++) { const x = -27.5 + i * 5; cement(b, x, 5.3, 0, '#e4662f'); pot(b, x + 2.4, 5.3, '#cf5a2c', .42); }
  for (const x of [-9, 21]) { b.box(.2, 9, .2, x, 0, -4.9, '#7a3b2c'); b.box(1.8, .1, .1, x, 8.4, -4.9, '#4c463e'); } for (const [x, z, h] of [[-28, -8, 5], [-19, -9, 4.4], [-10, -8.4, 5.4], [-1, -9, 4.6], [8, -8.6, 5]]) tree(b, x, z, h, 2.7, x);
  b.cyl(.2, .15, 7.6, -30.6, 0, -7, '#8c877d', { seg: 7 }); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, c = Math.cos(a), s = Math.sin(a); b.quad([-30.6, 7.6, -7], [-30.6 + c - s * .5, 7.9, -7 + s + c * .5], [-30.6 + c * 1.9, 7 - (i % 2) * .5, -7 + s * 1.9], [-30.6 + c + s * .5, 7.9, -7 + s - c * .5], i % 2 ? '#4d6b30' : '#3a5526'); }
}
lrp.solids = [[0, 4.35, 60, .3, 1.5], [0, -4.4, 60, .3, 2.4], [-30, 0, .3, 8.8, 1.5], [30, 0, .3, 8.8, 1.5], ...Array.from({ length: 12 }, (_, i) => [-27.5 + i * 5, 5.25, 1.6, .55, .5]), ...Array.from({ length: 12 }, (_, i) => [-25.1 + i * 5, 5.3, .8, .8, .8])];
lrp.clear = [[0, -1, 64, 17]];

/* ---------- roadways bus station: the building of 1965 ---------- */
export function bus(b, sign) {
  const C = '#d3c394', S = '#a89a74', G = '#e9e2cf', D = '#2b2620', W = 24, zf = 9; // stained yellow plaster
  b.box(W + 4, .12, 26, 0, 0, 1, '#8f897e');
  for (const s of [-1, 1]) { const x = s * 9; b.box(6, 9.2, 18, x, .1, 0, C); b.box(6.1, .25, 18.2, x, 9.3, 0, S); // side blocks with a strip of cement jaali
    for (let i = 0; i < 16; i++) for (const q of [-.22, .22]) b.box(.26, .22, .06, s * 6.9 + q, 4.4 + i * .28, zf + .01, D); for (let i = 0; i < 5; i++) { b.box(2.2 - i * .28, .16, .05, x + s * .2, 8.9 - i * .8, zf + .02, S, { bottom: true }); } // rain stains and sills
    b.box(1.6, 1.5, .06, x + s * .7, 5.2, zf + .02, '#39464c', { glow: .4 }); b.box(1.9, .12, .5, x + s * .7, 6.8, zf + .2, G, { bottom: true }); }
  // open first floor between them: a frame with wire mesh, sunburst vents above
  b.box(12, .55, 1.4, 0, 3.9, zf - .4, G, { bottom: true }); b.box(12, .4, .5, 0, 6.9, zf - .2, C, { bottom: true }); b.box(12, 1.9, .4, 0, 7.3, zf - .25, C, { bottom: true }); b.box(12, .25, .7, 0, 9.2, zf - .2, S, { bottom: true });
  for (const x of [-6, -3.6, 3.6, 6]) b.box(.4, 3, .4, x, 4.4, zf - .25, C); for (let i = 0; i < 17; i++) { const x = -5.8 + i * .72; for (const s of [-1, 1]) { const x1 = Math.max(-5.8, Math.min(5.8, x + s * 2.4)); b.quad([x - .015, 4.45, zf - .3], [x + .015, 4.45, zf - .3], [x1 + .015, 6.9, zf - .3], [x1 - .015, 6.9, zf - .3], '#6e6a60'); } }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const a = Math.PI * (i + .5) / 9, x = s * 4.8, q = zf - .03; b.tri([x + Math.cos(a) * .25, 7.55 + Math.sin(a) * .25, q], [x + Math.cos(a - .1) * 1, 7.55 + Math.sin(a - .1) * 1.35, q], [x + Math.cos(a + .1) * 1, 7.55 + Math.sin(a + .1) * 1.35, q], D); }
  sign('bus', 0, 7.45, zf + .02, 6.2, 0, 1.55); sign('buslong', 0, 3.75, zf + .42, 8.6, 0, 1.75);
  // waiting hall you can walk through to the buses
  b.box(12, .25, 18, 0, 3.7, 0, '#c9c2b0', { bottom: true }); for (const z of [-7, -1.5, 4, 8.4]) for (const x of [-3.2, 3.2]) b.box(.5, 3.7, .5, x, .1, z, '#d9cf9f'); for (const x of [-4.8, 4.8]) for (const z of [-4.4, 1.2]) { b.box(.5, .06, 3, x, .5, z, '#7a4a2a', { bottom: true }); b.box(.08, .5, 3, x + Math.sign(x) * .25, .5, z, '#7a4a2a'); for (const q of [-1.2, 1.2]) b.box(.4, .5, .08, x, .1, z + q, '#4c4f52'); }
  for (const x of [-1.6, 1.6]) { b.box(1.2, .06, .25, x, 3.6, 2, '#fff3c8', { glow: 1, bottom: true }); }
  // lean-to roof and stalls in front
  b.quad([-6.6, 3, zf + 3.4], [-1.6, 3, zf + 3.4], [-1.6, 3.5, zf + .2], [-6.6, 3.5, zf + .2], '#8c8f8e'); for (const x of [-6.4, -1.8]) b.cyl(.05, .05, 3, x, 0, zf + 3.2, '#5b4a3a', { seg: 5 });
  b.box(3, 2.7, 2, -10, .1, zf + 1.5, '#22355e'); b.box(2.4, .5, .05, -10, 2.2, zf + 2.53, '#6d1f1c'); b.box(1.2, .9, .05, -10.3, 1.1, zf + 2.53, '#d7e4dc'); sign('booth', -10, 2.75, zf + 2.5, 2.9, 0, .62);
  b.box(2.6, 2.2, 1.8, -5, .1, zf + 1.4, '#a02a22'); b.box(2.2, 1, .05, -5, 1.1, zf + 2.33, '#2b211a'); b.box(3, 2.4, 1.8, 9.6, .1, zf + 1.4, '#a3221f'); b.box(2.5, 1, .05, 9.6, 1.2, zf + 2.33, '#211a16'); b.box(1.1, 1.9, .9, 7, .1, zf + 1, '#1c4f9c'); b.box(.9, 1.3, .04, 7, .5, zf + 1.47, '#9fc0dd');
  for (const [x, c] of [[-10.6, '#c4391d'], [10.4, '#1d4f8c']]) { b.box(3.4, 1.5, .1, x, 4.6, zf + .3, c, { bottom: true }); b.box(3, .5, .04, x, 5.2, zf + .37, '#f4efe2'); }
  // solar street light
  b.cyl(.07, .06, 5.6, -3.4, 0, zf + 4, '#4c4f52', { seg: 6 }); b.box(1.5, .06, .8, -3.4, 5.6, zf + 4, '#1c2a44', { bottom: true }); b.box(.8, .08, .22, -2.9, 5.1, zf + 4.2, '#fff0c0', { glow: 1, bottom: true });
  // depot yard behind with buses standing
  busLife(b, sign);
  b.box(34, .05, 22, 0, 0, -20, '#9a9184'); [[-8, 0], [-3.4, 1], [6.6, 2]].forEach(([x, k]) => roadways(b, x, -19, k));
}
/** a standing roadways bus, 9 m, nose to +z */
function roadways(b, x, z, k) {
  const A = ['#f1efe8', '#e9e6dc', '#f1efe8'][k], B = ['#a8201c', '#dd5f16', '#dd5f16'][k]; b.box(2.4, 1.1, 9, x, .45, z, B, { bottom: true }); b.box(2.4, 1.5, 9, x, 1.55, z, A, { tx: .96 }); b.box(2.3, .12, 8.8, x, 3.05, z, '#d9d6cb');
  for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) b.box(.04, .75, 1, x + s * 1.19, 1.85, z - 3.7 + i * 1.18, '#26313a'); b.box(.03, .1, 9, x + s * 1.215, 1.42, z, '#f3b61f'); if (k) for (let i = 0; i < 7; i++) { const u = i / 7, y0 = .5 + u * 1.2, w = .28; b.box(.03, .2, w + .3, x + s * 1.222, y0, z + 1.2 - u * u * 2.4, '#f1efe8'); b.box(.034, .2, w, x + s * 1.224, y0, z + 1.5 - u * u * 2.4, '#3f9a45'); } for (const q of [-2.7, 2.9]) b.geo(new THREE.CylinderGeometry(.48, .48, .28, 12).rotateZ(Math.PI / 2), '#17181a', { x: x + s * 1.08, y: .48, z: z + q }); b.box(.4, .18, .05, x + s * .8, .8, z + 4.52, '#fff6d8', { glow: .3 }); }
  b.box(2.1, 1, .05, x, 1.75, z + 4.5, '#26313a'); b.box(1.8, .3, .05, x, 2.78, z + 4.46, '#17181a'); b.box(2.1, .8, .05, x, 1.9, z - 4.5, '#26313a'); b.box(2, .4, 5, x, 3.17, z - 1, '#8d9094', { tx: .95 });
}
bus.solids = [[-9, 0, 6, 18, 9], [9, 0, 6, 18, 9], ...[-7, -1.5, 4, 8.4].flatMap(z => [-3.2, 3.2].map(x => [x, z, .5, .5, 3.7])), [-10, 10.5, 3, 2, 2.7], [-5, 10.4, 2.6, 1.8, 2.3], [9.6, 10.4, 3, 1.8, 2.4], [7, 10, 1.1, .9, 2], [-8, -19, 2.4, 9, 3], [-3.4, -19, 2.4, 9, 3], [6.6, -19, 2.4, 9, 3]];
bus.clear = [[0, 3, 28, 24], [0, -18, 30, 18]];

/* ---------- Gandhi Park (Company Bagh) on Kachahri Road ---------- */
export function gandhi(b, sign) {
  const W = 72, D = 34, w = '#e6e3d8'; b.box(W, .05, D, 0, 0, 0, '#7c8c4a'); b.box(3, .07, D, 0, 0, 0, '#b8a98e'); b.box(W - 8, .07, 2.4, 0, 0, -2, '#b8a98e'); b.cyl(6.4, 6.4, .08, 0, 0, -2, '#b8a98e', { seg: 22 });
  const wall = (x, z, len, side) => side ? (b.box(.25, .9, len, x, 0, z, w), b.box(.32, .1, len, x, .9, z, '#a4452f')) : (b.box(len, .9, .25, x, 0, z, w), b.box(len, .1, .32, x, .9, z, '#a4452f'));
  for (const s of [-1, 1]) { wall(s * 19.5, D / 2, 33); wall(s * W / 2, 0, D, 1); for (let x = 3.6; x < 35.5; x += .5) b.box(.035, .85, .035, s * x, 1, D / 2, '#2f6b45'); b.box(33, .05, .05, s * 19.5, 1.7, D / 2, '#2f6b45'); b.box(.8, 2.7, .8, s * 2.6, 0, D / 2, '#c0673f'); b.box(1, .2, 1, s * 2.6, 2.7, D / 2, w); ball(b, w, s * 2.6, 3.1, D / 2, .3); for (let x = 5; x < 36; x += 7.5) b.box(.4, 1.9, .4, s * x, 0, D / 2, w); }
  wall(0, -D / 2, W); b.box(5.6, .8, .25, 0, 3.4, D / 2, '#1e5b34', { bottom: true }); for (const s of [-1, 1]) b.cyl(.06, .06, .9, s * 2.5, 2.8, D / 2, '#555', { seg: 5 }); sign('gandhi', 0, 3.4, D / 2 + .14, 5.4, 0, .85);
  // round bed with flowers, benches around it
  b.cyl(2.6, 2.6, .5, 0, 0, -2, '#c0673f', { seg: 18 }); for (let i = 0; i < 44; i++) { const a = i * 2.4, r = Math.sqrt(i / 44) * 2.3; ball(b, ['#e2453c', '#f3b61f', '#e76aa0', '#4f8a35'][i % 4], Math.cos(a) * r, .62, -2 + Math.sin(a) * r, .17, .15); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .52; cement(b, Math.sin(a) * 5.4, -2 + Math.cos(a) * 5.4, a + Math.PI, '#7f8f98'); }
  // swings with a green frame and red seats, a slide
  for (const x of [20, 25]) { for (const s of [-1, 1]) for (const q of [-1, 1]) b.quad([x + s * 1.8 - .05, 0, 6 + q * .9], [x + s * 1.8 + .05, 0, 6 + q * .9], [x + s * 1.8 + .05, 2.7, 6], [x + s * 1.8 - .05, 2.7, 6], '#1f7a45'); b.box(3.7, .1, .1, x, 2.68, 6, '#1f7a45', { bottom: true }); for (const u of [-.8, .8]) { b.box(.62, .05, .24, x + u, .5, 6, '#c4263a', { bottom: true }); for (const q of [-.28, .28]) b.box(.02, 2.15, .02, x + u + q, .53, 6, '#9aa2a6'); } }
  b.quad([-22.4, 2, 6], [-21.6, 2, 6], [-21.6, .25, 9.6], [-22.4, .25, 9.6], '#e8b530'); for (let i = 0; i < 6; i++) b.box(.8, .05, .22, -22, .3 + i * .32, 4.6 + i * .22, '#2d6fb0', { bottom: true }); for (const s of [-1, 1]) b.box(.07, 2.8, .07, -22 + s * .42, 0, 6, '#2d6fb0');
  TREES.forEach(([x, z], i) => tree(b, x, z, 4.6 + i % 3, 3 + i % 2 * .6, i));
}
const TREES = [[-32, 12], [-25, -11], [-13, 12], [-12, -12], [10, 12], [13, -12], [31, 13], [30, -10], [-33, -2], [22, -4]];
gandhi.solids = [[-19.5, 17, 33, .3, 1.7], [19.5, 17, 33, .3, 1.7], [-36, 0, .3, 34, 1.4], [36, 0, .3, 34, 1.4], [0, -17, 72, .3, 1.4], [-2.6, 17, .8, .8, 2.7], [2.6, 17, .8, .8, 2.7], [0, -2, 4.8, 4.8, .5], ...TREES.map(([x, z]) => [x, z, .8, .8, 5])];
gandhi.clear = [[0, 1, 74, 38]];
