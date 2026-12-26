// Landmark models. Shapes and colours follow photographs of the real buildings (see README for sources and for what is still a guess).
// Everything is drawn in local metres with +z towards the street. sign(key, x, y, z, width) puts up a board from the sign atlas.
import * as THREE from 'three';

const TAU = Math.PI * 2, DARK = '#3a2f28', WHITE = '#f6f1e6';

/** points of an arch outline from the left foot over the top to the right foot; kind: round, point or scallop */
function outline(w, h, kind, seg = 10) {
  const a = w / 2, rise = kind === 'point' ? w * .62 : a, y0 = h - rise, P = [[-a, 0]];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, s = -Math.cos(t * Math.PI);
    if (kind === 'point') P.push([s * a, y0 + rise * (1 - Math.abs(s) ** 1.45)]);
    else { const k = kind === 'scallop' ? .86 + .14 * Math.abs(Math.sin(t * Math.PI * 5)) : 1; P.push([s * a * k, y0 + Math.sin(t * Math.PI) * rise * k]); }
  }
  P.push([a, 0]); return { P, y0, rise };
}
/** An archway on a wall facing +z: dark opening, coloured surround of width t, optional keystone */
export function arch(b, x, y, z, w, h, col, o = {}) {
  const { t = .28, kind = 'round', dark = DARK, key, legs = true, glow = 0, seg = kind === 'scallop' ? 20 : 10 } = o, { P, y0, rise } = outline(w, h, kind, seg);
  for (let i = 0; i < P.length - 1; i++) {
    const [ax, ay] = P[i], [cx, cy] = P[i + 1]; if (cx - ax > .001) b.quad([x + ax, y, z], [x + cx, y, z], [x + cx, y + cy, z], [x + ax, y + ay, z], dark, 0, glow);
    if (!t || !legs && (!i || i === P.length - 2)) continue; const out = (px, py) => [x + px * (1 + 2 * t / w), y + (py > y0 ? y0 + (py - y0) * (1 + t / rise) : py), z + .05];
    b.quad(out(ax, ay), [x + ax, y + ay, z + .05], [x + cx, y + cy, z + .05], out(cx, cy), col);
  }
  if (key) b.box(.24, t * 1.5, .08, x, y + h - .02, z + .05, key, { tx: 1.4 });
}
const row = (b, n, gap, x, y, z, w, h, col, o) => { for (let i = 0; i < n; i++) arch(b, x + (i + .5 - n / 2) * gap, y, z, w, h, col, o); };
/** a bar between two points in the plane of the frame */
function bar(b, p, q, r, col) { const d = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), L = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); b.geo(new THREE.BoxGeometry(r, L, r), col, { x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2, z: (p[2] + q[2]) / 2, rx: e.x, ry: e.y, rz: e.z }); }
function palm(b, x, z, h) {
  b.cyl(.26, .17, h, x, 0, z, '#a59f92', { seg: 7 });
  for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, c = Math.cos(a), s = Math.sin(a), e = .38, m = [x + c * 1.4, h + .75, z + s * 1.4], q = [x + c * 2.8, h - .5 - i % 2 * .6, z + s * 2.8], A = [m[0] - s * e, m[1], m[2] + c * e], B = [m[0] + s * e, m[1], m[2] - c * e], O = [x, h, z], col = i % 2 ? '#5f8238' : '#4a6c2c'; b.quad(O, A, q, B, col); b.quad(O, B, q, A, col); }
}
const bush = (b, x, z, r) => b.geo(new THREE.IcosahedronGeometry(r, 1), y => y > .2 ? '#5f8a35' : '#3f6426', { x, y: r * .8, z });
const fence = (b, x0, x1, z, col, h = 1.3) => { for (const y of [.25, h - .15]) b.box(x1 - x0, .07, .07, (x0 + x1) / 2, y, z, col); for (let x = x0; x <= x1 + .01; x += .45) b.box(.05, h, .05, x, 0, z, col); };

/* ---------- railway station: long cream hall with red fins, tall portal with a painted panel, steel frames in the forecourt ---------- */
function station(b, sign) {
  const L = 76, H = 6.4, zf = 4.5, cream = '#efe3c4', red = '#b9341f';
  b.box(L, H, 9, 0, 0, 0, cream); b.box(L + .3, .3, 9.3, 0, H, 0, '#d8caa8'); b.box(L, .12, .3, 0, 3.15, zf + .12, '#c9b98f'); b.box(L, .7, .06, 0, 0, zf + .02, '#8b3a28');
  for (let x = -L / 2 + 1; x <= L / 2 - .9; x += 5.28) { if (Math.abs(x) < 5.6) continue; b.box(.42, H + .7, .75, x, 0, zf + .25, red); b.box(1.7, 1.75, .06, x + 2.64, 1.1, zf + .02, '#2f3b40', { glow: .35 }); for (let i = 1; i < 6; i++) b.box(.05, 3, .05, x + i * .88, 3.3, zf + .02, '#dccfae'); }
  // portal
  for (const s of [-1, 1]) { b.box(1.05, 10.6, 3.6, s * 4.6, 0, zf + 1.6, red, { tx: .72 }); b.box(1.2, 2.7, 3.75, s * 4.6, 0, zf + 1.6, '#2b2a2c', { tx: .97 }); b.box(1.1, 1.9, .3, s * 3.55, 2.7, zf + 3.1, '#3f8fc0'); }
  b.box(8.3, 6, 3, 0, 4.1, zf + 1.4, '#e6d8b4', { bottom: true }); b.box(7, 3.9, .1, 0, 0, zf + .02, '#29231f'); b.box(6.4, .12, 2.4, 0, 3.9, zf + 1.5, '#fff0c0', { glow: .9, bottom: true }); for (const y of [.5, .95]) for (const s of [-1, 1]) b.box(2.1, .06, .06, s * 2.2, y, zf + 3, '#444');
  const m = zf + 2.92, mur = (w, h, x, y, c, o) => b.box(w, h, .05, x, y, m, c, o); // own drawing of the panel: old station house with three tiled roofs under a blue sky
  mur(7.9, 3.4, 0, 6.6, '#5aa0bf'); mur(7.9, .55, 0, 6.6, '#8fb06a'); for (const s of [-1, 1]) for (const k of [0, 1]) b.geo(new THREE.CircleGeometry(.62 - k * .15, 9), k ? '#3f6f3a' : '#56863f', { x: s * (3.1 + k * .5), y: 7.35 + k * .35, z: m + .05 });
  mur(4.4, 1, 0, 7.15, '#f3ead6'); for (const [x, w] of [[-1.6, .75], [-.55, .5], [0, .5], [.55, .5], [1.6, .75]]) arch(b, x, 7.15, m + .06, w * .7, .8, '#b8a27a', { t: .05, dark: '#4b3a34', seg: 6 });
  for (const [x, w, h] of [[-1.6, 1.7, .75], [1.6, 1.7, .75], [0, 2.7, 1.25]]) { b.tri([x - w / 2, 8.13, m + .07], [x + w / 2, 8.13, m + .07], [x, 8.13 + h, m + .07], '#8c3f2c'); b.box(w, .07, .03, x, 8.1, m + .06, '#5d2a1e'); } b.box(.05, .5, .03, 0, 9.3, m + .05, '#5d2a1e');
  sign('stationwall', 0, 4.4, m + .02, 7.7); b.box(.7, .7, .7, 0, 10.1, zf + 1.4, '#d9cba6'); b.cyl(.05, .05, .9, 0, 10.8, zf + 1.4, '#333'); b.box(.6, .3, .3, 0, 11.5, zf + 1.5, '#333');
  // red name on the roof, porch over the booking hall
  sign('stationroof', -22, H + .5, zf - .4, 8.4); for (const x of [-25.4, -18.6]) b.cyl(.05, .05, .9, x, H, zf - .5, '#555'); b.box(13, .55, 4, -22, 3.3, zf + 2, '#a8322a', { bottom: true }); for (const x of [-28, -22, -16]) b.cyl(.14, .14, 3.3, x, 0, zf + 3.7, '#e9e3d4'); b.box(5, 2.6, .08, -22, 0, zf + .05, '#29231f');
  // black steel frames, tapering to the foot, four each side
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * (9 + i * 3.5), z = 15, n = 6, B = [[x - s * .5, 0], [x + s * .5, 0]], T = [[x - s * 1.7, 5.4], [x + s * 1.5, 7.6]], c = '#33353a', at = (k, t) => [B[k][0] + (T[k][0] - B[k][0]) * t, B[k][1] + (T[k][1] - B[k][1]) * t, z]; bar(b, at(0, 0), at(0, 1), .16, c); bar(b, at(1, 0), at(1, 1), .16, c); bar(b, at(0, 1), at(1, 1), .16, c); for (let j = 1; j < n; j++) bar(b, at(0, j / n), at(1, j / n), .08, c); for (let j = 0; j < n; j++) bar(b, at(j % 2, j / n), at((j + 1) % 2, (j + 1) / n), .06, c); }
  b.box(80, .05, 17, 0, 0, 13, '#b8ae9e'); b.box(11, .04, 18, 0, 0, 30, '#c0ad8c'); b.box(80, .07, 2.6, 0, 0, 19.6, '#c9a58f'); for (let i = 0; i < 40; i += 2) b.box(2, .08, 2.6, -39 + i * 2, 0, 19.6, '#a9a39a');
  // forecourt: railings, flag, palms, lamp posts
  fence(b, -32, -22, 14, '#26282c'); b.cyl(.13, .07, 17, 27, 0, 13, '#d9d9d6', { seg: 8 }); for (const [y, c] of [[16.2, '#f08a24'], [15.6, '#f7f5ee'], [15, '#2f8a45']]) for (const k of [0, 1]) { const q = [[27, y, 13], [30, y - .25, 13.2], [30, y + .37, 13.2], [27, y + .6, 13]]; k ? b.quad(q[3], q[2], q[1], q[0], c) : b.quad(...q, c); }
  palm(b, 31, 12, 8.4); palm(b, 34.5, 14, 7.6); palm(b, -34, 13, 8); for (const x of [-22, 22]) { b.cyl(.08, .06, 5.4, x, 0, 17.5, '#2a2c30', { seg: 6 }); for (const s of [-1, 1]) { b.box(.9, .06, .06, x + s * .45, 5.3, 17.5, '#2a2c30'); b.cyl(.16, .1, .3, x + s * .85, 4.98, 17.5, '#fff0c0', { glow: 1, seg: 6 }); } }
  // white water tower beside the hall
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; b.cyl(.24, .22, 9, 43 + Math.cos(a) * 2.2, 0, 2 + Math.sin(a) * 2.2, '#ecebe6', { seg: 5 }); } for (const y of [3, 6]) b.cyl(2.4, 2.4, .25, 43, y, 2, '#dcdad3', { seg: 10 }); b.cyl(3, 3, 3.6, 43, 9, 2, '#f3f2ee', { seg: 14 }); b.cyl(3.15, .5, 1, 43, 12.6, 2, '#d8d6cf', { seg: 14 });
  // platform with the red and white edge, blue and white striped roof
  b.box(84, .85, 5.4, 0, 0, -9.6, '#b7aea0'); for (let i = 0; i < 42; i++) b.box(2, .5, .06, -41 + i * 2, .33, -12.31, i % 2 ? '#f1eee6' : '#b8402f'); b.box(84, .05, .4, 0, .85, -11.6, '#f0c93a');
  for (let i = 0; i < 24; i++) b.box(2.5, .14, 5.6, -28.75 + i * 2.5, 5, -8.6, i % 4 === 3 ? '#e9eef0' : '#3f7ba6', { bottom: true }); for (let x = -27; x <= 27; x += 6) { b.cyl(.13, .13, 4.2, x, .8, -9.8, '#e6e6e0'); b.box(.12, .16, 5, x, 4.8, -8.8, '#cfd4d4', { bottom: true }); } for (const x of [-15, 3, 21]) { b.box(2.2, .4, .5, x, .85, -8, '#c5432f'); b.box(2.2, .6, .1, x, 1.1, -7.8, '#c5432f'); }
  for (const x of [-36, 34]) { for (const q of [-1.7, 1.7]) b.cyl(.08, .08, 2.6, x + q, .85, -9, '#444'); sign('station', x, 2.1, -8.92, 4.4); sign('station', x, 2.1, -9.08, 4.4, Math.PI); }
  // footbridge over the lines
  const X = 38, D = 6.3, g = '#8c9296', roof = i => i % 3 === 2 ? '#e9eef0' : '#3f7ba6'; b.box(2.4, .3, 17, X, D, -18.5, '#a9a69d', { bottom: true }); for (const s of [-1, 1]) { b.box(.08, .1, 17, X + s * 1.15, D + 1.3, -18.5, g); for (let i = 0; i <= 8; i++) b.box(.08, 2.6, .08, X + s * 1.15, D + .3, -26.8 + i * 2.075, g); } for (let i = 0; i < 6; i++) b.box(3, .1, 2.84, X, D + 2.9, -25.6 + i * 2.84, roof(i), { bottom: true });
  for (const z of [-10.6, -26.4]) { for (const s of [-1, 1]) for (const q of [-1, 1]) b.cyl(.13, .13, D, X + s, 0, z + q * .8, g, { seg: 6 }); const y0 = z > -20 ? .85 : 0, n = 14; for (let i = 0; i < n; i++) b.box(.72, .2, 2.2, X - 1.6 - i * .72, D - (i + 1) * (D - y0) / n, z, '#a9a69d', { bottom: true }); for (const q of [-1.05, 1.05]) { bar(b, [X - 1.2, D + 1.1, z + q], [X - 1.2 - n * .72, y0 + 1.1, z + q], .08, g); for (let i = 2; i < n; i += 4) { const y = D - (i + 1) * (D - y0) / n; bar(b, [X - 1.6 - i * .72, y, z + q], [X - 1.6 - i * .72, y + 2.9, z + q], .07, g); } } for (let i = 0; i < 5; i++) { const x0 = X - 1.2 - i * 2.02, x1 = x0 - 2.02, y = t => D + 2.95 - (D - y0) * (X - 1.2 - t) / (n * .72); b.quad([x1, y(x1), z + 1.4], [x0, y(x0), z + 1.4], [x0, y(x0), z - 1.4], [x1, y(x1), z - 1.4], roof(i)); b.quad([x1, y(x1), z - 1.4], [x0, y(x0), z - 1.4], [x0, y(x0), z + 1.4], [x1, y(x1), z + 1.4], '#6d7f8a'); } }
}
station.solids = [[0, 0, 76, 9, 7], [-4.6, 6, 1.2, 3.8, 10], [4.6, 6, 1.2, 3.8, 10], [0, -9.6, 84, 5.4, .85], [43, 2, 5, 5, 13], ...[-1, 1].flatMap(s => [0, 1, 2, 3].map(i => [s * (9 + i * 3.5), 15, 1, .3, 7])), [27, 13, .4, .4, 15], [38, -26.4, 2.4, 2.2, 6]];

/* ---------- Sankata Devi Mandir: yellow hall on dark tiled pillars, golden dome, street gate with three painted niches, old peepal with shrines ---------- */
function mandir(b, sign) {
  const Y = '#e2b23c', M = '#5b2a24', cream = '#f2dd9a';
  b.box(24, .3, 24, 0, 0, 0, '#d9d5ca'); for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) b.box(.9, .02, .9, -9 + i * .9, .3, 4 + j * .9, '#4a4a48');
  // shrine at the back
  b.box(17, 5.2, 5.4, 2, .3, -8.4, Y); b.box(2.8, 4.2, .1, 1.5, .3, -5.66, '#e39a3a'); arch(b, 1.5, .3, -5.58, 2.1, 3.7, '#c9365a', { t: .62, kind: 'scallop', dark: '#4a1f17' }); b.box(1.1, 1.5, .08, 1.5, .9, -5.52, '#d9d9dc', { glow: .3 }); b.box(.8, 1, .08, 1.5, 1.1, -5.46, '#c4213f', { glow: .5 });
  for (let i = 0; i < 9; i++) b.cyl(.13, .05, .22, .5 + i * .25, 3.1 + Math.abs(i - 4) * .06, -5.3, '#c99a35', { seg: 6 }); for (const x of [-3.2, 6.4]) arch(b, x, .3, -5.62, 1.2, 2.7, '#d9683a', { t: .16, dark: '#3a241c' }); for (const x of [-.6, 3.6]) b.box(.35, 4.6, .1, x, .3, -5.58, '#2f8f86');
  // open hall in front of it, with the havan kund
  for (const x of [-6, -2, 5, 10]) for (const z of [-1.2, 2.6]) { b.box(.62, 4.4, .62, x, .3, z, M); for (const y of [1.3, 2.5, 3.7]) b.box(.66, .06, .66, x, y, z, '#cbb79c'); } b.box(17, .75, .5, 2, 4.4, 2.7, '#b8354b', { bottom: true }); for (const s of [-6.3, 10.3]) b.box(.4, .75, 8.4, s, 4.4, -1.4, '#b8354b', { bottom: true }); for (const x of [-4, 1.5, 7.5]) b.box(2.7, .6, .06, x, 4.47, 2.98, ['#2b3f63', '#1f5a53', '#4a2b52'][(x + 4) / 5 | 0]);
  b.box(18, .35, 13.6, 2, 5.15, -4.4, cream, { bottom: true }); b.box(18.6, .2, 14.2, 2, 5.5, -4.4, Y, { bottom: true }); b.box(18, .9, .25, 2, 5.7, 2.4, Y); b.box(17.4, .4, .06, 2, 5.95, 2.55, '#f0e6cf'); for (let i = 0; i < 29; i++) b.box(.3, .3, .04, -6.4 + i * .6, 6, 2.6, i % 2 ? '#8c3a34' : '#4b6b8c', { tx: .2 }); for (const s of [-7, 11]) b.box(.25, .9, 13.6, s, 5.7, -4.4, Y);
  b.box(1.7, .3, 1.7, 1.5, .3, .8, '#2f2c2b'); b.box(1.3, .32, 1.3, 1.5, .3, .8, '#17120f'); b.box(.6, .1, .6, 1.5, .62, .8, '#ff8a2a', { glow: 1 }); for (const x of [-4, 1.5, 7.5]) b.box(1.4, .1, .16, x, 5.02, .8, '#fff4d0', { glow: 1, bottom: true });
  // golden dome over the side shrine
  b.box(5, 4.4, 5.2, -9.2, .3, -8.4, Y); b.box(5.3, .3, 5.5, -9.2, 4.7, -8.4, cream, { bottom: true }); arch(b, -9.2, .3, -5.76, 1.4, 2.9, '#c9365a', { t: .2, dark: '#3a241c' }); b.cyl(2.15, 2.15, .8, -9.2, 5, -8.4, '#ecd9a8', { seg: 14 }); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; b.geo(new THREE.ConeGeometry(.42, .75, 4), '#cf5f73', { x: -9.2 + Math.cos(a) * 2.1, y: 6, z: -8.4 + Math.sin(a) * 2.1 }); } b.geo(new THREE.SphereGeometry(2.3, 16, 9, 0, TAU, 0, 1.75), '#e8b52c', { x: -9.2, y: 6.3, z: -8.4, sy: .92 }); b.cyl(.5, .3, .3, -9.2, 8.3, -8.4, '#cf5f73', { seg: 10 }); b.geo(new THREE.SphereGeometry(.28, 8, 6), '#f3cf4a', { x: -9.2, y: 8.85, z: -8.4 }); b.cyl(.07, .01, 1.1, -9.2, 9, -8.4, '#f3cf4a', { seg: 5 });
  // saffron flag
  b.cyl(.05, .04, 5, 10.4, 5.7, -9, '#888', { seg: 5 }); for (const k of [0, 1]) { const q = [[10.4, 10.6, -9], [10.4, 9.4, -9], [12.2, 10, -8.8]]; b.tri(...(k ? q : q.slice().reverse()), '#ee7a1c'); }
  // peepal on its marble platform with small stone shrines
  b.box(4.6, .9, 4.6, 8.4, .3, 7, '#c3c4c0'); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; b.cyl(.5, .3, 4.6, 8.4 + Math.cos(a) * .42, 1.1, 6.6 + Math.sin(a) * .42, i % 2 ? '#6f6152' : '#7d6f5e', { seg: 5 }); } for (const [x, y, z, s] of [[8.4, 8.4, 6.6, 2.7], [10.4, 7, 5.6, 1.9], [6.6, 7.1, 7.6, 1.9], [7.6, 7.2, 4.9, 1.8], [9.6, 7.1, 8.6, 1.8]]) b.geo(new THREE.IcosahedronGeometry(s, 1), y => y > .3 ? '#7ea044' : '#527a32', { x, y, z, sy: .8 });
  for (const [x, z] of [[7, 8.6], [8.4, 8.7], [9.8, 8.6]]) { b.box(1.1, 1.2, .9, x, 1.2, z, '#8d8477'); b.box(.6, .8, .05, x, 1.35, z + .46, '#e8621c', { glow: .4 }); b.box(1, 1.5, .8, x, 2.4, z, '#81796d', { tx: .25, tz: .25 }); }
  // street gate: dark pillars, ledge, three niches under scalloped arches
  for (const s of [-1, 1]) { b.box(1.1, 4.6, 1.3, s * 2.9, 0, 11.4, '#6a625b'); b.box(7.4, 2.2, .4, s * 7.9, .2, 11.6, '#d9c287'); b.box(7.6, .18, .5, s * 7.9, 2.4, 11.6, M); b.box(.4, 2.2, 23, s * 11.8, .2, .2, '#d9c287'); } b.box(24, 2.2, .4, 0, .2, -11.8, '#d9c287');
  b.box(7.4, .5, 1.6, 0, 4.6, 11.4, '#5f6b74', { bottom: true }); b.box(6.8, 2.2, .3, 0, 5.1, 10.9, '#3f7f8c'); for (const x of [-2.2, 0, 2.2]) { arch(b, x, 5.1, 11.12, 1.45, 1.9, '#3f9a5a', { t: .24, kind: 'scallop', dark: '#1f4f5c' }); b.geo(new THREE.SphereGeometry(.3, 8, 5), '#e2572f', { x, y: 5.75, z: 11.3, sy: 1.5 }); b.geo(new THREE.TorusGeometry(.36, .07, 4, 10), '#f5a524', { x, y: 5.85, z: 11.5 }); } for (const x of [-3.3, -1.1, 1.1, 3.3]) { b.cyl(.14, .12, 1.7, x, 5.1, 11.5, '#d9e6d2', { seg: 8 }); b.cyl(.2, .2, .15, x, 6.8, 11.5, '#e08a2a', { seg: 8 }); } b.box(7.2, .3, 1, 0, 7.1, 11.1, '#3f9a5a', { bottom: true }); for (const x of [-2.2, 0, 2.2]) b.geo(new THREE.SphereGeometry(.5, 10, 6, 0, TAU, 0, Math.PI / 2), '#e8b52c', { x, y: 7.4, z: 11.1 });
  sign('mandir', 0, 3.35, 12.12, 4.7); for (let i = 0; i < 17; i++) b.box(.24, .26, .08, -2.3 + i * .29, 3.2 - Math.sin(i / 16 * Math.PI) * .4, 12.1, i % 2 ? '#f39c12' : '#ffd23c');
}
mandir.solids = [[2, -8.4, 17, 5.4, 6], [-9.2, -8.4, 5, 5.2, 9], [8.4, 7, 4.6, 4.6, 2], ...[-1, 1].flatMap(s => [[s * 11.8, 0, .5, 24, 2.3], [s * 7.3, 11.5, 9.4, 1.3, 4.6]]), [0, -11.8, 24, .5, 2.3], [1.5, .8, 1.7, 1.7, .6], ...[-6, -2, 5, 10].flatMap(x => [[x, -1.2, .62, .62, 4], [x, 2.6, .62, .62, 4]])];

/* ---------- civil court heritage building: white over brick red, arcaded wings, projecting porch, upper storey set back, new white block behind ---------- */
function court(b, sign) {
  const W = '#eef0f0', R = '#b5523f', C = '#8d3526', ring = { t: .3, dark: '#33262a', key: W };
  for (const s of [-1, 1]) { b.box(11.5, 4.5, 7, s * 9.6, 0, -3.5, W); b.box(11.5, 2, 7.04, s * 9.6, 0, -3.5, R); row(b, 4, 2.7, s * 9.7, 0, .04, 1.75, 3.3, R, ring); b.box(12, .28, 7.7, s * 9.6, 4.5, -3.4, C, { bottom: true }); b.box(11.7, .5, 7.2, s * 9.6, 4.78, -3.5, W); }
  b.box(28, 2.5, 4.4, 0, 4.7, -5, W); b.box(28.6, .24, 5, 0, 7.2, -5, C, { bottom: true }); for (let x = -12; x <= 12; x += 3) { if (Math.abs(x) < 5) continue; b.box(1.1, .55, .06, x, 5.9, -2.77, '#4b4a4c'); b.box(1.5, .1, .5, x, 6.55, -2.55, W, { bottom: true }); }
  // porch
  b.box(8.6, 4.9, 6, 0, 0, 0, W); b.box(8.64, 2.4, 6.04, 0, 0, 0, R); b.box(9.4, .35, 6.8, 0, 4.9, .1, C, { bottom: true }); arch(b, 0, 0, 3.05, 2.4, 3.9, R, { ...ring, t: .38 }); for (const x of [-2.9, 2.9]) arch(b, x, .3, 3.05, 1.3, 3, R, ring);
  b.box(8, 3.4, 5, 0, 5.2, -2.6, W); b.box(8.7, .3, 5.6, 0, 8.6, -2.6, C, { bottom: true }); b.box(8, .5, 5, 0, 8.9, -2.6, W); for (const x of [-2.4, 0, 2.4]) { b.box(1.1, .7, .06, x, 6.5, -.07, '#4b4a4c'); b.box(1.5, .1, .5, x, 7.3, .15, C, { bottom: true }); } b.box(5.6, 1.5, .3, 0, 9.2, -.3, '#cfc9bd'); sign('court', 0, 9.3, -.1, 4.9);
  // the newer four storey block
  b.box(22, 13.6, 5.4, 1, 0, -12, '#f1f1f0'); b.box(22.3, .3, 5.7, 1, 13.6, -12, '#d9d9d8'); for (let f = 1; f < 4; f++) for (let i = 0; i < 7; i++) { b.box(1.5, 1.2, .06, -7.7 + i * 2.9, f * 3.3 + 1, -9.27, '#5d7480', { glow: .35 }); b.box(1.8, .1, .5, -7.7 + i * 2.9, f * 3.3 + 2.35, -9.1, '#dfdfde', { bottom: true }); }
  b.box(29, .06, 9, 0, 0, 9, '#b98f82'); for (const s of [-1, 1]) { b.box(9.5, .07, 7, s * 8.6, 0, 9.2, '#7f9c42'); palm(b, s * 4.9, 6, 9.5); bush(b, s * 3.4, 5.2, .95); bush(b, s * 12.4, 4.6, .8); } b.cyl(.28, .28, 1.3, -6.2, 0, 1.6, '#c4241c', { seg: 9 }); b.cyl(.34, .1, .3, -6.2, 1.3, 1.6, '#c4241c', { seg: 9 });
  for (const s of [-1, 1]) { b.box(9.5, 1.4, .3, s * 9.2, 0, 14, W); b.box(9.5, .14, .4, s * 9.2, 1.4, 14, C); b.box(.7, 2.4, .7, s * 4.2, 0, 14, R); }
}
court.solids = [[0, -3.5, 31, 7, 7], [0, 0, 8.6, 6, 9], [1, -12, 22, 5.4, 13], ...[-1, 1].flatMap(s => [[s * 9.2, 14, 10, .5, 1.5], [s * 4.9, 6, .5, .5, 9]])];

/* ---------- district hospital: pink and cream, with the deep pink porch and its long name board ---------- */
function hospital(b, sign) {
  const P = '#e7a3bd', cream = '#efe6d8', G = '#b9b2a8', w = 28;
  b.box(w, 7.4, 10, 0, 0, -4, '#f0cfd6'); b.box(w + .02, .8, 10.04, 0, 0, -4, '#a8758a'); for (const f of [0, 1]) { b.box(w + 1, .22, 11, 0, f * 3.6 + 3.3, -4, cream, { bottom: true }); for (let i = 0; i < 8; i++) { const x = (i - 3.5) * 3.4; if (!f && Math.abs(x) < 4.5) continue; b.box(1.7, 1.5, .06, x, f * 3.6 + 1, 1.03, '#56707a', { glow: .5 }); b.box(.06, 1.5, .08, x, f * 3.6 + 1, 1.04, cream); b.box(2.1, .12, .6, x, f * 3.6 + 2.65, 1.3, cream, { bottom: true }); } } b.box(w, .7, .2, 0, 7.4, 1, P); b.box(w, .7, .2, 0, 7.4, -9, P); b.box(w + .3, .12, .4, 0, 8.1, 1, cream);
  // porch
  b.box(8, .3, 6.6, 0, 0, 4, G); b.box(7.4, .3, 6, 0, .15, 3.8, '#a29b92'); for (const s of [-1, 1]) for (const z of [6.4]) { b.box(.8, 3.9, .8, s * 3.4, .3, z, P); b.box(.86, .5, .86, s * 3.4, .3, z, '#8f5c70'); } b.box(8.4, .6, 6.4, 0, 4, 3.8, P, { bottom: true }); b.box(8.6, .12, 6.6, 0, 4.6, 3.8, cream, { bottom: true }); b.box(7.2, 1.75, .3, 0, 4.72, 6.7, '#e4dcc4'); sign('hospital', 0, 4.8, 6.87, 6.4); b.box(3, 2.8, .1, 0, .3, 1.05, '#2f3033'); b.box(2.6, 2.3, .06, 0, .4, 1.1, '#6d868c', { glow: .6 }); b.box(5, .1, .5, 0, 3.86, 3.8, '#fff4d8', { glow: .9, bottom: true });
  b.box(.8, .3, .06, 5.2, 2.4, 1.1, '#c4241c', { glow: .4 }); b.box(.3, .8, .06, 5.2, 2.15, 1.1, '#c4241c', { glow: .4 }); b.box(24, .05, 6, 0, 0, 10, '#9d968c');
  for (const s of [-1, 1]) { b.box(9, 1.4, .3, s * 9, 0, 14, cream); b.box(9, .15, .4, s * 9, 1.4, 14, P); b.box(.8, 2.6, .8, s * 4.4, 0, 14, P); bush(b, s * 7, 3.2, .7); bush(b, s * 11, 3.4, .8); }
}
hospital.solids = [[0, -4, 28, 10, 8], [-3.4, 6.4, .8, .8, 4], [3.4, 6.4, .8, .8, 4], [-9, 14, 9.6, .5, 1.5], [9, 14, 9.6, .5, 1.5]];

/* ---------- Kotwali Sadar: single storey, yellow, wide crimson arches, crimson coping ---------- */
function kotwali(b, sign) {
  const Y = '#f0cd55', R = '#b8243a', o = { t: .55, dark: '#4a4440' };
  b.box(20, 4.3, 7, 0, 0, -5.5, Y); b.box(20.6, .4, 7.6, 0, 4.3, -5.5, R, { bottom: true }); b.box(20, .5, 7, 0, 4.7, -5.5, Y); for (const x of [-7.7, -3.9, 3.9, 7.7]) arch(b, x, 0, -1.96, 1.9, 3, R, o);
  b.box(5.6, 4.6, 3.2, 0, 0, -.8, Y); b.box(6.2, .4, 3.8, 0, 4.6, -.8, R, { bottom: true }); arch(b, 0, 0, .84, 2.4, 3.3, R, { ...o, t: .6 }); sign('kotwali', 0, 5, 1, 5.6); b.box(5.9, 1.55, .1, 0, 4.98, .9, '#17305e');
  for (const s of [-1, 1]) { b.box(3.4, 3.9, 9, s * 10.8, 0, 1.4, Y); b.box(3.9, .4, 9.5, s * 10.8, 3.9, 1.4, R, { bottom: true }); b.box(1.6, 1.4, .06, s * 10.8, 1.2, 5.93, '#54707a', { glow: .5 }); arch(b, s * 10.8, 0, 5.92, 0.01, .01, R, { t: 0 }); }
  b.box(17.6, .06, 9, 0, 0, 3, '#a9a49b'); for (const x of [-6, -2.6, 2.6, 6]) { b.cyl(.28, .36, .5, x, 0, -.2 + (Math.abs(x) < 3 ? 1.7 : 0), '#9b4a2c', { seg: 8 }); bush(b, x, -.2 + (Math.abs(x) < 3 ? 1.7 : 0), .55); } b.cyl(.07, .05, 8, 7.4, 0, 4, '#ddd'); for (const [y, c] of [[7.6, '#f08a24'], [7.3, '#f7f5ee'], [7, '#2f8a45']]) b.box(1.4, .3, .03, 8.1, y, 4, c);
  for (const s of [-1, 1]) { b.box(8, 1.5, .3, s * 7.4, 0, 10, Y); b.box(8, .2, .42, s * 7.4, 1.5, 10, R); b.box(.8, 3.6, .8, s * 3.3, 0, 10, R); } b.box(7.4, .9, .3, 0, 3.6, 10, '#17305e', { bottom: true }); sign('police', 0, 3.55, 10.18, 4);
}
kotwali.solids = [[0, -5.5, 20, 7, 5], [0, -.8, 5.6, 3.2, 5], [-10.8, 1.4, 3.4, 9, 4], [10.8, 1.4, 3.4, 9, 4], [-7.4, 10, 8.4, .5, 1.6], [7.4, 10, 8.4, .5, 1.6]];

/* ---------- Naseeruddin (Willoughby) Memorial Hall, 1924: red with white trim, pediment with a trefoil, arcades, curved gable ---------- */
function hall(b, sign) {
  const R = '#9a4340', W = '#ddd5c4', o = { t: .22, dark: '#38262a', key: W };
  b.box(24, .5, 17, 0, 0, -3.4, '#b7aea0'); b.box(23, 4.6, 12, 0, .5, -4.4, R); b.box(23.5, .4, 12.5, 0, 5.1, -4.4, W, { bottom: true }); b.box(23.1, .3, .1, 0, 3.05, 1.62, W); for (const s of [-1, 1]) row(b, 3, 2.35, s * 7.7, .5, 1.66, 1.45, 3.2, W, o);
  b.box(14, 4, 11, 0, 5.5, -5, R); b.box(14.6, .4, 11.6, 0, 9.5, -5, W, { bottom: true }); for (const x of [-5.4, 5.4]) b.box(1.3, .7, .06, x, 7.6, .53, '#3f3436');
  // curved gable with the name board
  for (let i = 0; i < 9; i++) { const t = (i + .5) / 9 * 2 - 1; b.box(5.6 / 9 + .01, 1.1 + 1.3 * Math.sqrt(1 - t * t * .8), .5, t * 2.8, 9.9, .4, R); b.box(5.6 / 9 + .01, .16, .6, t * 2.8, 11 + 1.3 * Math.sqrt(1 - t * t * .8), .4, W); } for (const s of [-1, 1]) b.box(1.5, 1, .5, s * 3.5, 9.9, .4, R); sign('hall', 0, 10.35, .68, 4);
  for (const x of [-7, 7]) for (const z of [.4, -10.2]) { b.cyl(.34, .22, .5, x, 9.9, z, W, { seg: 8 }); b.geo(new THREE.SphereGeometry(.4, 8, 6), W, { x, y: 10.7, z, sy: 1.2 }); b.cyl(.14, .01, .6, x, 11, z, W, { seg: 6 }); }
  // porch and pediment
  b.box(9.6, 4.7, 3.4, 0, .5, 3, R); b.box(10.2, .55, 4, 0, 5.2, 3, W, { bottom: true }); for (const x of [-4.4, -1.65, 1.65, 4.4]) { b.box(.7, 4.7, .2, x, .5, 4.75, R); b.box(.8, .3, .28, x, 1.1, 4.76, W); b.box(.8, .24, .28, x, 3.2, 4.76, W); } arch(b, 0, .5, 4.76, 2.1, 3.9, W, o); for (const x of [-3.02, 3.02]) arch(b, x, .5, 4.76, 1.6, 3.3, W, o);
  b.prism([[1, 0], [4.7, 0], [4.7, .01], [1, .01]], 9, R); b.tri([-4.9, 5.75, 4.8], [4.9, 5.75, 4.8], [0, 8.3, 4.8], R); for (const s of [-1, 1]) { const e = [[s * 5.3, 5.7], [0, 8.4], [0, 8.95], [s * 5.3, 6.15]].map(([x, y]) => [x, y, 5.05]); s < 0 ? b.quad(...e, W) : b.quad(e[1], e[0], e[3], e[2], W); const k = [[s * 5.3, 6.15, 5.05], [0, 8.95, 5.05], [0, 8.95, .5], [s * 5.3, 6.15, .5]]; s < 0 ? b.quad(...k, '#8c4038') : b.quad(k[1], k[0], k[3], k[2], '#8c4038'); }
  for (const [x, y] of [[0, 7.15], [-.36, 6.6], [.36, 6.6]]) b.geo(new THREE.CircleGeometry(.46, 14), W, { x, y, z: 4.85 }); for (const [x, y] of [[0, 7.15], [-.36, 6.6], [.36, 6.6]]) b.geo(new THREE.CircleGeometry(.29, 12), '#8f2c2c', { x, y, z: 4.88 });
  for (let i = 0; i < 3; i++) b.box(4 - i * .3, .17, .5, 0, i * .17, 6.1 - i * .4, W);
  for (const s of [-1, 1]) { b.box(6.4, .55, .35, s * 7, 0, 11, W); fence(b, s * 7 - 3, s * 7 + 3, 11, '#7a2f2c', 1.9); for (const x of [3.4, 10.4]) { b.box(.9, 2.1, .9, s * x, 0, 11, WHITE); b.geo(new THREE.SphereGeometry(.42, 9, 6), '#c4332c', { x: s * x, y: 2.4, z: 11 }); } }
}
hall.solids = [[0, -4.4, 23, 12, 9], [0, 3, 9.6, 3.6, 8], [-7, 11, 7.6, .6, 2], [7, 11, 7.6, .6, 2]];

/* ---------- church: cream with brown lines, two pointed arches, arcaded parapet and a wooden cross ---------- */
function church(b) {
  const C = '#e6d3a6', T = '#6a4630', roof = '#8e4a35';
  b.box(9, 5.6, 14, 0, 0, -4, C); for (const s of [-1, 1]) { const q = [[s * 5, 5.4, 3], [0, 8.8, 3], [0, 8.8, -11.2], [s * 5, 5.4, -11.2]]; s < 0 ? b.quad(...q, roof) : b.quad(q[1], q[0], q[3], q[2], roof); } b.tri([4.5, 5.6, -11], [-4.5, 5.6, -11], [0, 8.6, -11], C); for (const s of [-1, 1]) for (const z of [-8.6, -5.4, -2.2]) { b.box(.1, 2.3, 1, s * 4.52, 1.7, z, '#5d6f86', { glow: .6 }); b.box(.14, .5, 1, s * 4.52, 4, z, '#5d6f86', { glow: .6, tz: .1 }); }
  b.box(10.4, 7, 3, 0, 0, 4.4, C); for (const x of [-2.45, 2.45]) { arch(b, x, 0, 5.94, 3.1, 4.7, T, { t: .3, kind: 'point', dark: '#4b3626' }); b.box(1.5, 2.6, .05, x, 0, 5.97, '#5f3d25'); } b.box(10.5, .16, 3.1, 0, 5.5, 4.4, T); b.box(10.5, .12, 3.1, 0, 5.95, 4.4, T); b.box(.24, 2.3, .16, 0, 3.7, 5.98, T); b.box(1.25, .24, .16, 0, 5, 5.98, T);
  for (let i = 0; i < 14; i++) { const x = -4.55 + i * .7; b.box(.2, .8, .3, x - .35, 7, 5.7, C); b.box(.7, .22, .3, x, 7.8, 5.7, C); } b.box(.2, .8, .3, 4.9, 7, 5.7, C); b.box(10.2, .12, .4, 0, 8.02, 5.7, T); for (const s of [-1, 1]) { b.box(1.1, 8.4, 1.1, s * 5, 0, 5.6, C); b.box(1.3, .2, 1.3, s * 5, 8.4, 5.6, T); b.box(1.1, 1.3, 1.1, s * 5, 8.6, 5.6, C, { tx: .05, tz: .05 }); }
  b.box(.18, 1.7, .18, 0, 8.7, 2.8, WHITE); b.box(.95, .18, .18, 0, 9.7, 2.8, WHITE); for (const s of [-1, 1]) { b.box(6.5, 1.3, .3, s * 6, 0, 10, C); b.box(6.5, .14, .4, s * 6, 1.3, 10, T); bush(b, s * 7, 7.4, .7); }
}
church.solids = [[0, -4, 9, 14, 8], [0, 4.4, 10.8, 3.2, 8], [-6, 10, 6.6, .5, 1.4], [6, 10, 6.6, .5, 1.4]];

export const PLACES = { station, mandir, court, hospital, kotwali, hall, church };
