// Landmark models. Shapes and colours follow photographs of the real buildings (see README for sources and for what is still a guess).
// Everything is drawn in local metres with +z towards the street. sign(key, x, y, z, width) puts up a board from the sign atlas.
import * as THREE from 'three';
import { crown, leafyTree } from './trees.js';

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
const bush = (b, x, z, r) => crown(b, x, r * .8, z, r, .9, 3, x + z, 1, 12);
const fence = (b, x0, x1, z, col, h = 1.3) => { for (const y of [.25, h - .15]) b.box(x1 - x0, .07, .07, (x0 + x1) / 2, y, z, col); for (let x = x0; x <= x1 + .01; x += .45) b.box(.05, h, .05, x, 0, z, col); };

/* ---------- railway station: long cream hall with red fins, tall portal with a painted panel, steel frames in the forecourt ---------- */
/** a cement lattice screen */
const jali = (b, x, y, z) => { b.box(3.4, 1.7, .05, x, y, z, '#5c554a'); for (let i = 0; i <= 9; i++) b.box(.1, 1.7, .08, x - 1.7 + i * .378, y, z + .03, '#eee7d8'); for (let i = 0; i <= 5; i++) b.box(3.5, .1, .08, x, y + i * .32, z + .03, '#eee7d8'); };
function station(b, sign) {
  const L = 76, H = 6.4, zf = 4.5, cream = '#f3eee2', red = '#96202f';
  b.box(L, H, 9, 0, 0, 0, cream); b.box(L + .3, .3, 9.3, 0, H, 0, '#d8caa8'); b.box(L, .12, .3, 0, 3.15, zf + .12, '#c9b98f'); b.box(L, .7, .06, 0, 0, zf + .02, '#8b3a28');
  for (let x = -L / 2 + 1; x <= L / 2 - .9; x += 5.28) { if (Math.abs(x) < 5.6) continue; b.box(.42, H + .7, .75, x, 0, zf + .25, red); if (x > -34 && x < -7 || x > 24) jali(b, x + 2.64, .85, zf + .03); else b.box(1.7, 1.75, .06, x + 2.64, 1.1, zf + .02, '#2f3b40', { glow: .35 }); for (let i = 1; i < 6; i++) b.box(.05, 3, .05, x + i * .88, 3.3, zf + .02, '#dccfae'); }
  // portal
  for (const s of [-1, 1]) { b.box(1.05, 10.6, 3.6, s * 4.6, 0, zf + 1.6, red, { tx: .72 }); b.box(1.2, 2.7, 3.75, s * 4.6, 0, zf + 1.6, '#2b2a2c', { tx: .97 }); b.box(1.1, 1.9, .3, s * 3.55, 2.7, zf + 3.1, '#3f8fc0'); }
  b.box(8.3, 6, 3, 0, 4.1, zf + 1.4, '#e6d8b4', { bottom: true }); b.box(7, 3.9, .1, 0, 0, zf + .02, '#29231f'); b.box(6.4, .12, 2.4, 0, 3.9, zf + 1.5, '#fff0c0', { glow: .9, bottom: true }); for (const y of [.5, .95]) for (const s of [-1, 1]) b.box(2.1, .06, .06, s * 2.2, y, zf + 3, '#444');
  const m = zf + 2.92, mur = (w, h, x, y, c, o) => b.box(w, h, .05, x, y, m, c, o); // own drawing of the panel: old station house with three tiled roofs under a blue sky
  mur(7.9, 3.4, 0, 6.6, '#5aa0bf'); mur(7.9, .55, 0, 6.6, '#8fb06a'); for (const s of [-1, 1]) for (const k of [0, 1]) b.geo(new THREE.CircleGeometry(.62 - k * .15, 9), k ? '#3f6f3a' : '#56863f', { x: s * (3.1 + k * .5), y: 7.35 + k * .35, z: m + .05 });
  mur(4.4, 1, 0, 7.15, '#f3ead6'); for (const [x, w] of [[-1.6, .75], [-.55, .5], [0, .5], [.55, .5], [1.6, .75]]) arch(b, x, 7.15, m + .06, w * .7, .8, '#b8a27a', { t: .05, dark: '#4b3a34', seg: 6 });
  for (const [x, w, h] of [[-1.6, 1.7, .75], [1.6, 1.7, .75], [0, 2.7, 1.25]]) { b.tri([x - w / 2, 8.13, m + .07], [x + w / 2, 8.13, m + .07], [x, 8.13 + h, m + .07], '#8c3f2c'); b.box(w, .07, .03, x, 8.1, m + .06, '#5d2a1e'); } b.box(.05, .5, .03, 0, 9.3, m + .05, '#5d2a1e');
  sign('stationwall', 0, 4.4, m + .02, 7.7); b.box(.7, .7, .7, 0, 10.1, zf + 1.4, '#d9cba6'); b.cyl(.05, .05, .9, 0, 10.8, zf + 1.4, '#333'); b.box(.6, .3, .3, 0, 11.5, zf + 1.5, '#333');
  // red name on the roof, porch over the booking hall
  sign('stationroof', -22, H + .9, zf - .4, 7.6, 0, 1.7); sign('stationroof', 20, H + .8, zf - .4, 6, 0, 1.4); for (const x of [-27, -17]) sign('station', x, 4.45, zf + .72, 4.3, 0, 1.1); for (const x of [17.6, 22.4]) b.cyl(.05, .05, .9, x, H, zf - .5, '#555'); for (const x of [-25.4, -18.6]) b.cyl(.05, .05, .9, x, H, zf - .5, '#555'); b.box(14, .8, 4.6, -22, 3.3, zf + 2.3, red, { bottom: true }); b.box(14.1, .12, 4.7, -22, 4.08, zf + 2.3, '#e8dfd0'); for (const x of [-28, -16]) { b.box(.75, 3.3, .75, x, 0, zf + 3.9, '#ddd3bd'); b.box(.8, .8, .8, x, 0, zf + 3.9, '#6b3a30'); } for (const x of [-25.5, -18.5]) for (const y of [.45, .8, 1.15]) b.box(3.2, .05, .05, x, y, zf + 4.2, '#aeb4b8'); b.box(5, 2.6, .08, -22, 0, zf + .05, '#29231f');
  // black steel frames, tapering to the foot, four each side
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * (9 + i * 3.5), z = 15, n = 6, B = [[x - s * .5, 0], [x + s * .5, 0]], T = [[x - s * 1.7, 5.4], [x + s * 1.5, 7.6]], c = '#33353a', at = (k, t) => [B[k][0] + (T[k][0] - B[k][0]) * t, B[k][1] + (T[k][1] - B[k][1]) * t, z]; bar(b, at(0, 0), at(0, 1), .16, c); bar(b, at(1, 0), at(1, 1), .16, c); bar(b, at(0, 1), at(1, 1), .16, c); for (let j = 1; j < n; j++) bar(b, at(0, j / n), at(1, j / n), .08, c); for (let j = 0; j < n; j++) bar(b, at(j % 2, j / n), at((j + 1) % 2, (j + 1) / n), .06, c); }
  b.box(86, .05, 14, 0, 0, 11.6, '#a79c8b'); b.box(11, .04, 18, 0, 0, 30, '#c0ad8c'); for (const s of [-1, 1]) { b.box(37, .14, 3.2, s * 24.5, 0, 20.2, '#d9d5cb'); for (let i = 0; i < 46; i++) for (const q of [0, 1]) b.quad([s * 24.5 - 18.4 + i * .8 + q * .4, .15, 18.7 + q * .75], [s * 24.5 - 18.4 + i * .8 + q * .4, .15, 19.4 + q * .75], [s * 24.5 - 18 + i * .8 + q * .4, .15, 19.4 + q * .75], [s * 24.5 - 18 + i * .8 + q * .4, .15, 18.7 + q * .75], '#4f5357'); b.box(37, .15, .34, s * 24.5, 0, 20.5, '#e8b62c'); fence(b, s < 0 ? -43 : 6.2, s < 0 ? -6.2 : 43, 21.9, '#1d1f22', 1.15); } // patterned walkway with the yellow line for blind passengers, black railing
  // forecourt: railings, flag, palms, lamp posts
  b.cyl(.17, .08, 25, 27, 0, 24, '#d9d9d6', { seg: 8 }); for (const [y, c] of [[23, '#f08a24'], [21.6, '#f7f5ee'], [20.2, '#2f8a45']]) for (let j = 0; j < 4; j++) for (const k of [0, 1]) { const e = u => Math.sin(u * 1.5) * .35 - u * .3, u0 = j * 1.7, u1 = u0 + 1.7, q = [[27 + u0, y + e(u0), 24 + e(u0) * .6], [27 + u1, y + e(u1), 24 + e(u1) * .6], [27 + u1, y + 1.4 + e(u1), 24 + e(u1) * .6], [27 + u0, y + 1.4 + e(u0), 24 + e(u0) * .6]]; k ? b.quad(q[3], q[2], q[1], q[0], c) : b.quad(...q, c); }
  for (const [x, h] of [[32, 9.6], [35, 8.6], [38.5, 9.2], [18, 8.8], [-24, 9], [-38, 8.4]]) palm(b, x, 25.5, h); for (const x of [-34, -14, 13, 33]) { b.cyl(.1, .07, 7.4, x, 0, 22.6, '#17181b', { seg: 7 }); for (const s of [-1, 1]) { bar(b, [x, 6.9, 22.6], [x + s * .8, 7.45, 22.6], .05, '#17181b'); bar(b, [x + s * .8, 7.45, 22.6], [x + s * 1.5, 7.1, 22.6], .05, '#17181b'); bar(b, [x, 6.2, 22.6], [x + s * .7, 6.7, 22.6], .035, '#17181b'); b.cyl(.34, .08, .3, x + s * 1.5, 6.75, 22.6, '#17181b', { seg: 9 }); b.cyl(.2, .2, .08, x + s * 1.5, 6.7, 22.6, '#fff0c0', { glow: 1, seg: 7 }); } }
  // white water tower beside the hall
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, e = (i + 1) / 8 * TAU, P = (t, y) => [46 + Math.cos(t) * 3.1, y, 2 + Math.sin(t) * 3.1]; b.cyl(.34, .3, 13, P(a, 0)[0], 0, P(a, 0)[2], '#ecebe6', { seg: 6 }); for (const y of [3.4, 6.8, 10.2]) bar(b, P(a, y), P(e, y), .3, '#dcdad3'); } b.cyl(.7, .7, 13, 46, 0, 2, '#dcdad3', { seg: 8 }); b.cyl(3.6, 4.5, .5, 46, 13, 2, '#e2e0d9', { seg: 18 }); b.cyl(4.2, 4.2, 5, 46, 13.5, 2, '#f5f4f0', { seg: 18 }); b.cyl(4.5, 4.5, .3, 46, 18.4, 2, '#e2e0d9', { seg: 18 }); for (const y of [19.1, 19.5]) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, e = (i + 1) / 12 * TAU; bar(b, [46 + Math.cos(a) * 4.3, y, 2 + Math.sin(a) * 4.3], [46 + Math.cos(e) * 4.3, y, 2 + Math.sin(e) * 4.3], .05, '#8c9296'); } for (let y = 1; y < 18.4; y += .5) b.box(.5, .05, .05, 46, y, 6.6, '#8c9296');
  // platform with the red and white edge, blue and white striped roof
  b.box(84, .85, 5.4, 0, 0, -9.6, '#b7aea0'); for (let i = 0; i < 42; i++) b.box(2, .5, .06, -41 + i * 2, .33, -12.31, i % 2 ? '#f1eee6' : '#b8402f'); b.box(84, .05, .4, 0, .85, -11.6, '#f0c93a');
  for (let i = 0; i < 24; i++) b.box(2.5, .14, 5.6, -28.75 + i * 2.5, 5, -8.6, i % 4 === 3 ? '#e9eef0' : '#3f7ba6', { bottom: true }); for (let x = -27; x <= 27; x += 6) { b.cyl(.13, .13, 4.2, x, .8, -9.8, '#e6e6e0'); b.box(.12, .16, 5, x, 4.8, -8.8, '#cfd4d4', { bottom: true }); } for (const x of [-15, 3, 21]) { b.box(2.2, .4, .5, x, .85, -8, '#c5432f'); b.box(2.2, .6, .1, x, 1.1, -7.8, '#c5432f'); }
  for (const x of [-36, 34]) { for (const q of [-1.7, 1.7]) b.cyl(.08, .08, 2.6, x + q, .85, -9, '#444'); sign('station', x, 2.1, -8.92, 4.4); sign('station', x, 2.1, -9.08, 4.4, Math.PI); }
  // footbridge over the lines
  const X = 38, D = 6.3, g = '#8c9296', roof = i => i % 3 === 2 ? '#e9eef0' : '#3f7ba6'; b.box(2.4, .3, 17, X, D, -18.5, '#a9a69d', { bottom: true }); for (const s of [-1, 1]) { b.box(.08, .1, 17, X + s * 1.15, D + 1.3, -18.5, g); for (let i = 0; i <= 8; i++) b.box(.08, 2.6, .08, X + s * 1.15, D + .3, -26.8 + i * 2.075, g); } for (let i = 0; i < 6; i++) b.box(3, .1, 2.84, X, D + 2.9, -25.6 + i * 2.84, roof(i), { bottom: true });
  for (const z of [-10.6, -26.4]) { for (const s of [-1, 1]) for (const q of [-1, 1]) b.cyl(.13, .13, D, X + s, 0, z + q * .8, g, { seg: 6 }); const y0 = z > -20 ? .85 : 0, n = 14; for (let i = 0; i < n; i++) b.box(.72, .2, 2.2, X - 1.6 - i * .72, D - (i + 1) * (D - y0) / n, z, '#a9a69d', { bottom: true }); for (const q of [-1.05, 1.05]) { bar(b, [X - 1.2, D + 1.1, z + q], [X - 1.2 - n * .72, y0 + 1.1, z + q], .08, g); for (let i = 2; i < n; i += 4) { const y = D - (i + 1) * (D - y0) / n; bar(b, [X - 1.6 - i * .72, y, z + q], [X - 1.6 - i * .72, y + 2.9, z + q], .07, g); } } for (let i = 0; i < 5; i++) { const x0 = X - 1.2 - i * 2.02, x1 = x0 - 2.02, y = t => D + 2.95 - (D - y0) * (X - 1.2 - t) / (n * .72); b.quad([x1, y(x1), z + 1.4], [x0, y(x0), z + 1.4], [x0, y(x0), z - 1.4], [x1, y(x1), z - 1.4], roof(i)); b.quad([x1, y(x1), z - 1.4], [x0, y(x0), z - 1.4], [x0, y(x0), z + 1.4], [x1, y(x1), z + 1.4], '#6d7f8a'); } }
}
station.solids = [[0, 0, 76, 9, 7], [-4.6, 6, 1.2, 3.8, 10], [4.6, 6, 1.2, 3.8, 10], [0, -9.6, 84, 5.4, .85], [46, 2, 7, 7, 18], [-24.5, 21.9, 37, .3, 1.1], [24.5, 21.9, 37, .3, 1.1], [-28, 8.4, .8, .8, 3.4], [-16, 8.4, .8, .8, 3.4], ...[-1, 1].flatMap(s => [0, 1, 2, 3].map(i => [s * (9 + i * 3.5), 15, 1, .3, 7])), [27, 24, .4, .4, 15], [38, -26.4, 2.4, 2.2, 6]];

/* ---------- Sankata Devi Mandir: pink hall on dark tiled pillars (repainted from yellow, news photos of 2026), golden dome, street gate with three painted niches, old peepal with shrines ---------- */
function mandir(b, sign) {
  b.framed = true; const V = '#f0c64a', W0 = '#f8efd2'; const Y = '#ee7f9f', M = '#5b2a24', cream = '#f7b6c6', C = '#b81f4f', O = '#ee7a32';
  b.box(24, .3, 15.6, 0, 0, -4.2, '#d9d5ca'); b.box(24, .16, 9, 0, 0, 8.1, '#8f5a4a'); for (let i = 0; i < 26; i++) for (let j = 0; j < 14; j++) { const q = (i * 7 + j * 5) % 9; if (q < 3) b.box(.86, .012, .28 + (q === 1 ? .28 : 0), -11.4 + i * .9 + (j % 2) * .4, .16, 4 + j * .62, ['#a56a54', '#7d4c40', '#99604e'][q]); } for (let i = 0; i < 24; i++) b.box(.94, .3, .3, -11.5 + i, .0, 3.62, i % 2 ? '#c9c4b8' : '#b9b3a6');
  // shrine at the back
  b.box(17, 5.2, 5.4, 2, .3, -8.4, Y); b.box(2.8, 4.2, .1, 1.5, .3, -5.66, '#f08aa8'); arch(b, 1.5, .3, -5.58, 2.1, 3.7, C, { t: .62, kind: 'scallop', dark: '#4a1f17' }); b.box(1.1, 1.5, .08, 1.5, .9, -5.52, '#d9d9dc', { glow: .3 }); b.box(.8, 1, .08, 1.5, 1.1, -5.46, '#c4213f', { glow: .5 });
  for (let i = 0; i < 9; i++) b.cyl(.13, .05, .22, .5 + i * .25, 3.1 + Math.abs(i - 4) * .06, -5.3, '#c99a35', { seg: 6 }); for (const x of [-3.2, 6.4]) arch(b, x, .3, -5.62, 1.2, 2.7, '#b81f4f', { t: .16, dark: '#3a241c' }); for (const x of [-.6, 3.6]) b.box(.35, 4.6, .1, x, .3, -5.58, '#2f8f86');
  // the door as photographed in 2026: crimson half columns, orange lattice strips, a cloud of brass bells
  for (const s of [-1, 1]) { const x = 1.5 + s * 1.95; b.box(.42, 4.3, .22, x, .3, -5.5, C); for (const y of [1.1, 2.6, 3.9]) b.box(.56, .16, .3, x, y, -5.48, C); b.box(.5, 4.1, .12, 1.5 + s * 2.6, .4, -5.52, O); for (let i = 0; i < 6; i++) arch(b, 1.5 + s * 2.6, .55 + i * .64, -5.44, .24, .5, '#f6a15c', { t: .05, kind: 'point', dark: '#c4511e' }); }
  for (let i = 0; i < 46; i++) { const q = i * 2.4, x = 1.5 + Math.cos(q) * (.25 + (i % 9) * .19), z = -4.7 + Math.sin(q) * .55, y = 4.75 - (i * 7 % 11) * .11 - Math.abs(x - 1.5) * .12, r = i % 13 ? .1 + (i % 3) * .025 : .24; b.cyl(.012, .012, 5.1 - y, x, y, z, '#7a5a2a', { seg: 3 }); b.cyl(r, r * .45, r * 1.7, x, y - r * 1.2, z, i % 2 ? '#b8812f' : '#d6a24a', { seg: 6 }); }
  // steel queue railings to the door
  for (const x of [-.4, .9, 2.1, 3.4]) { for (const y of [.75, 1.15]) b.box(.06, .06, 6.4, x, y, -1.9, '#c9ced2'); for (const z of [-5, -2.9, -.8, 1.2]) b.cyl(.04, .04, .95, x, .3, z, '#c9ced2', { seg: 5 }); b.geo(new THREE.SphereGeometry(.11, 8, 6), '#e3e7ea', { x, y: 1.35, z: 1.25 }); }
  // the lane from the gate: puja shops under a barrel of blue sheet, bells down the middle
  b.at2(6.2, -.14, 0, 0, () => {
  for (let k = 0; k < 8; k++) for (let i = 0; i < 6; i++) { const A = i / 6 * Math.PI, D = (i + 1) / 6 * Math.PI, z0 = 3 + k, z1 = z0 + .98, p = (t, z) => [-Math.cos(t) * 2.6, 3.75 + Math.sin(t) * .95, z], col = ['#2f6fb8', '#2a66ab', '#3478c2'][(i + k) % 3]; b.quad(p(A, z1), p(D, z1), p(D, z0), p(A, z0), col, 0, .12); b.quad(p(A, z0), p(D, z0), p(D, z1), p(A, z1), col, 0, .25); }
  for (const s of [-1, 1]) for (const z of [3.2, 6.8, 10.4]) b.cyl(.07, .07, 3.6, s * 2.6, .3, z, '#e6e6e2', { seg: 6 }); for (const z of [4.5, 6.6, 8.7]) { b.cyl(.02, .02, .7, 0, 4, z, '#6b5a3a', { seg: 3 }); b.cyl(.26, .11, .42, 0, 3.6, z, '#a8772e', { seg: 8 }); }
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const z = 4.2 + k * 2.3, x = s * (s > 0 ? 4.1 : 4.3), w = s > 0 ? 2.2 : 2.8; b.box(w, .8, 2.1, x, .3, z, ['#c4312a', '#e08a2a', '#b81f4f'][k]); b.box(w, .1, 2.2, x, 3.1, z, '#8c2f3a', { bottom: true }); b.box(.1, 2.7, 2.1, x + s * w / 2, .4, z, '#7a4b2a'); for (let i = 0; i < 9; i++) { const zz = z - .85 + i % 5 * .42; b.box(.05, .75 + i % 3 * .18, .3, x - s * (w / 2 - .12), 2.1 - i % 3 * .18, zz, ['#d3202f', '#f2b233', '#e84f7a', '#2f8f5a', '#ee7a1c'][(i + k) % 5]); b.box(.32, .22, .3, x - s * .5, 1.1, zz, ['#f5a524', '#c4213f', '#f7e9c8', '#ee7a1c'][(i * 3 + k) % 4], { tx: .6, tz: .6 }); } }
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { sign.goods('puja', s * 2.95, .95, 4.2 + k * 2.3, 1.9, .9, -s * Math.PI / 2); sign.goods('garland', s * 2.75, 2.15, 4.2 + k * 2.3, 1.9, .85, -s * Math.PI / 2); } });
  // open hall in front of it, with the havan kund
  for (const x of [-6, -2, 5, 10]) for (const z of [-1.2, 2.6]) { b.box(.62, 4.4, .62, x, .3, z, M); for (const y of [1.3, 2.5, 3.7]) b.box(.66, .06, .66, x, y, z, '#cbb79c'); } b.box(17, .75, .5, 2, 4.4, 2.7, V, { bottom: true }); for (const s of [-6.3, 10.3]) b.box(.4, .75, 8.4, s, 4.4, -1.4, C, { bottom: true }); 
  b.box(20, .22, 15.6, 2, 5.15, -4.2, W0, { bottom: true }); b.box(20.2, .1, 15.8, 2, 5.37, -4.2, V); b.box(18, .34, .22, 2, 5.47, 2.4, V); b.box(18.2, .16, .34, 2, 6.36, 2.4, V); for (let i = 0; i < 40; i++) b.cyl(.1, .07, .55, -6.8 + i * .45, 5.81, 2.4, i % 2 ? W0 : '#f6dc8a', { seg: 6 }); for (const x of [-7, -2.6, 2, 6.6, 11]) { b.box(.42, 1.2, .42, x, 5.47, 2.4, W0); b.geo(new THREE.SphereGeometry(.2, 8, 6), '#e8902c', { x, y: 6.85, z: 2.4 }); } for (const s of [-7, 11]) b.box(.25, .95, 13.6, s, 5.47, -4.4, V);
  for (const [x, w, c] of [[-4, 3.2, '#ee7a2c'], [2, 4.4, '#f0a48c'], [8, 3.2, '#ee7a2c']]) b.box(w, .72, .08, x, 4.42, 3, c); sign('s_mahewa', 2, 4.44, 3.06, 4.2, 0, .68);
  { let y = 5.4, w = 2.4; for (let i = 0; i < 8; i++) { const n = 2.4 * (1 - .72 * ((i + 1) / 8) ** 1.6); b.box(w, .5, w, 7.6, y, -9, i % 2 ? '#f3e2b4' : W0, { tx: n / w, tz: n / w }); y += .5; w = n; } b.geo(new THREE.SphereGeometry(.26, 8, 6), '#e6b32e', { x: 7.6, y: y + .2, z: -9 }); b.cyl(.06, .01, .8, 7.6, y + .4, -9, '#e6b32e', { seg: 5 }); }
  b.box(1.7, .3, 1.7, 7.4, .3, .6, '#2f2c2b'); b.box(1.3, .32, 1.3, 7.4, .3, .6, '#17120f'); b.box(.6, .1, .6, 7.4, .62, .6, '#ff8a2a', { glow: 1 }); for (const x of [-4, 1.5, 7.5]) b.box(1.4, .1, .16, x, 5.02, .8, '#fff4d0', { glow: 1, bottom: true });
  // golden dome over the side shrine
  b.box(5, 4.4, 5.2, -9.2, .3, -8.4, Y); b.box(5.3, .3, 5.5, -9.2, 4.7, -8.4, cream, { bottom: true }); arch(b, -9.2, .3, -5.76, 1.4, 2.9, C, { t: .2, dark: '#3a241c' }); b.cyl(2.15, 2.15, .8, -9.2, 5, -8.4, '#ecd9a8', { seg: 14 }); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; b.geo(new THREE.ConeGeometry(.42, .75, 4), '#cf5f73', { x: -9.2 + Math.cos(a) * 2.1, y: 6, z: -8.4 + Math.sin(a) * 2.1 }); } b.geo(new THREE.SphereGeometry(2.3, 16, 9, 0, TAU, 0, 1.75), '#e8b52c', { x: -9.2, y: 6.3, z: -8.4, sy: .92 }); b.cyl(.5, .3, .3, -9.2, 8.3, -8.4, '#cf5f73', { seg: 10 }); b.geo(new THREE.SphereGeometry(.28, 8, 6), '#f3cf4a', { x: -9.2, y: 8.85, z: -8.4 }); b.cyl(.07, .01, 1.1, -9.2, 9, -8.4, '#f3cf4a', { seg: 5 });
  // saffron flag
  b.cyl(.05, .04, 5, 10.4, 5.7, -9, '#888', { seg: 5 }); for (const k of [0, 1]) { const q = [[10.4, 10.6, -9], [10.4, 9.4, -9], [12.2, 10, -8.8]]; b.tri(...(k ? q : q.slice().reverse()), '#ee7a1c'); }
  // peepal on its marble platform with small stone shrines
  b.at2(-17, -.14, .3, 0, () => {
  b.box(4.6, .9, 4.6, 8.4, .3, 7, '#c3c4c0'); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; b.cyl(.5, .3, 4.6, 8.4 + Math.cos(a) * .42, 1.1, 6.6 + Math.sin(a) * .42, i % 2 ? '#6f6152' : '#7d6f5e', { seg: 5 }); } crown(b, 8.4, 7.6, 6.6, 3.7, .7, 0, 4, 1.05, 44);
  for (const [x, z] of [[7, 8.6], [8.4, 8.7], [9.8, 8.6]]) { b.box(1.1, 1.2, .9, x, 1.2, z, '#8d8477'); b.box(.6, .8, .05, x, 1.35, z + .46, '#e8621c', { glow: .4 }); b.box(1, 1.5, .8, x, 2.4, z, '#81796d', { tx: .25, tz: .25 }); }
  });
  for (const s of [-1, 1]) b.box(.4, 2.2, s > 0 ? 23 : 15, s * 11.8, .2, s > 0 ? .2 : -4, '#d9c287'); b.box(24, 2.2, .4, 0, .2, -11.8, '#d9c287');
  b.at2(6.2, 0, 0, 0, () => {
  // street gate: dark pillars, ledge, three niches under scalloped arches
  for (const s of [-1, 1]) { b.box(1.1, 4.6, 1.3, s * 2.9, 0, 11.4, '#6a625b'); }
  b.box(7.4, .5, 1.6, 0, 4.6, 11.4, '#5f6b74', { bottom: true }); b.box(6.8, 2.2, .3, 0, 5.1, 10.9, '#3f7f8c'); for (const x of [-2.2, 0, 2.2]) { arch(b, x, 5.1, 11.12, 1.45, 1.9, '#3f9a5a', { t: .24, kind: 'scallop', dark: '#1f4f5c' }); b.geo(new THREE.SphereGeometry(.3, 8, 5), '#e2572f', { x, y: 5.75, z: 11.3, sy: 1.5 }); b.geo(new THREE.TorusGeometry(.36, .07, 4, 10), '#f5a524', { x, y: 5.85, z: 11.5 }); } for (const x of [-3.3, -1.1, 1.1, 3.3]) { b.cyl(.14, .12, 1.7, x, 5.1, 11.5, '#d9e6d2', { seg: 8 }); b.cyl(.2, .2, .15, x, 6.8, 11.5, '#e08a2a', { seg: 8 }); } b.box(7.2, .3, 1, 0, 7.1, 11.1, '#3f9a5a', { bottom: true }); for (const x of [-2.2, 0, 2.2]) b.geo(new THREE.SphereGeometry(.5, 10, 6, 0, TAU, 0, Math.PI / 2), '#e8b52c', { x, y: 7.4, z: 11.1 });
  sign('mandir', 0, 3.35, 12.12, 4.7); for (let i = 0; i < 17; i++) b.box(.24, .26, .08, -2.3 + i * .29, 3.2 - Math.sin(i / 16 * Math.PI) * .4, 12.1, i % 2 ? '#f39c12' : '#ffd23c');
  });
  // forecourt as in a visitor photograph of 2018: white spire and a low red room at the left, navratri banner, stalls under umbrellas, red flags
  const Q = (w, h, d, x, y, z, c, o) => b.box(w, h, d, x, y, z, c, o); { let y = .3, w = 2.7; Q(w, 3, w, -10, y, -3.6, '#f6f3ec'); arch(b, -10, .3, -2.22, 1.1, 2, '#c4312a', { t: .14, dark: '#3a241c' }); Q(3, .2, 3, -10, 3.3, -3.6, '#d9503a'); y = 3.5; for (let i = 0; i < 10; i++) { const n = 2.7 * (1 - .74 * ((i + 1) / 10) ** 1.6), t = n / w; Q(w, .62, w, -10, y, -3.6, '#f9f6ef', { tx: t, tz: t }); Q(w * .3, .62, w * 1.12, -10, y, -3.6, '#ebe5d6', { tx: t, tz: t }); Q(w * 1.12, .62, w * .3, -10, y, -3.6, '#ebe5d6', { tx: t, tz: t }); y += .62; w = n; } b.cyl(.5, .42, .24, -10, y, -3.6, '#e9e2d0', { seg: 12 }); b.geo(new THREE.SphereGeometry(.26, 8, 6), '#e6b32e', { x: -10, y: y + .42, z: -3.6 }); b.cyl(.06, .01, .8, -10, y + .6, -3.6, '#e6b32e', { seg: 5 }); }
  Q(3, 2.7, 4, -10.2, .16, 1.4, '#c4382c'); Q(3.3, .14, 4.3, -10.2, 2.86, 1.4, '#e8a04a'); for (let i = 0; i < 6; i++) b.geo(new THREE.CylinderGeometry(.33, .33, .16, 10, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), '#e2574a', { x: -11.45 + i * .5, y: 3, z: 3.4 }); arch(b, -10.6, .16, 3.43, 1.1, 2, '#f0c64a', { t: .12, dark: '#2a1a16' }); Q(.9, 1.1, .06, -9.25, 1.1, 3.44, '#f4f1ea'); for (let i = 0; i < 5; i++) Q(.7, .05, .02, -9.25, 1.3 + i * .16, 3.48, '#5a5f70');
  for (const x of [-1.7, 2.3]) b.cyl(.05, .05, 4.4, x, .1, 11.5, '#a9adb0', { seg: 5 }); Q(4, 1, .05, .3, 3.3, 11.5, '#c4182c'); sign('s_nav', .3, 3.34, 11.56, 3.9, 0, .92);
  for (const [x, z, c, d] of [[-4.4, 9.6, '#d8482a', '#f2c23a'], [-1.2, 8.6, '#2f6fb8', '#f4f1ea'], [-5.4, 5.2, '#2f8a4a', '#f2c23a']]) { b.cyl(.03, .03, 2.5, x, .16, z, '#8a8f92', { seg: 5 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, e = (i + 1) / 8 * TAU, A = [x + Math.sin(a) * 1.5, 2.2, z + Math.cos(a) * 1.5], E = [x + Math.sin(e) * 1.5, 2.2, z + Math.cos(e) * 1.5]; b.tri(A, E, [x, 2.75, z], i % 2 ? c : d); b.tri(E, A, [x, 2.75, z], i % 2 ? c : d); } Q(1.7, .7, .9, x, .16, z + .2, '#8a5a36'); for (let i = 0; i < 8; i++) Q(.34, .16, .34, x - .6 + i % 4 * .4, .86, z + (i > 3 ? .4 : 0), ['#f39c12', '#ffd23c', '#c4213f', '#f7e9c8'][(i * 3) % 4], { tx: .5, tz: .5 }); }
  for (const [x, z, h] of [[-11.2, 9.8, 6.5], [-6.6, 11, 5.2], [2.4, 4.2, 6.4], [11, 10.6, 5.6]]) { b.cyl(.04, .03, h, x, .1, z, '#9a9da0', { seg: 5 }); const y = h + .1; for (const f of [0, 1]) { const q = [[x, y, z], [x, y - 1, z], [x + 1.3, y - .5, z + .15]]; b.tri(...(f ? q : q.reverse()), '#d8261c'); } } b.cyl(.09, .06, 11, -7.4, .1, 3.2, '#b9bdc0', { seg: 7 }); Q(1.6, .1, .3, -7.4, 11, 3.3, '#6b7075');
}
mandir.solids = [[2, -8.4, 17, 5.4, 6], [-9.2, -8.4, 5, 5.2, 9], [-8.6, 7.3, 4.6, 4.6, 2], [11.8, 0, .5, 24, 2.3], [-11.8, -4, .5, 15, 2.3], ...[-1, 1].map(s => [6.2 + s * 2.9, 11.4, 1.1, 1.3, 4.6]), [0, -11.8, 24, .5, 2.3], [7.4, .6, 1.7, 1.7, .6], [1.9, 6.5, 2.8, 6.8, 3], [10.3, 6.5, 2.2, 6.8, 3], [-10, -3.6, 2.7, 2.7, 9], [-10.2, 1.4, 3, 4, 2.9], [-4.4, 9.8, 1.7, .9, 1], [-1.2, 8.8, 1.7, .9, 1], [-5.4, 5.4, 1.7, .9, 1], ...[-6, -2, 5, 10].flatMap(x => [[x, -1.2, .62, .62, 4], [x, 2.6, .62, .62, 4]])];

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

/* ---------- district hospital: pink and cream, deep pink porch with its long name board, salmon dialysis block, ward block behind, ambulance bay ---------- */
function hospital(b, sign) {
  const P = '#e7a3bd', cream = '#efe6d8', G = '#b9b2a8', w = 28;
  b.box(w, 7.4, 10, 0, 0, -4, '#f0cfd6'); b.box(w + .02, .8, 10.04, 0, 0, -4, '#a8758a'); for (const f of [0, 1]) { b.box(w + 1, .22, 11, 0, f * 3.6 + 3.3, -4, cream, { bottom: true }); for (let i = 0; i < 8; i++) { const x = (i - 3.5) * 3.4; if (!f && Math.abs(x) < 4.5) continue; b.box(1.7, 1.5, .06, x, f * 3.6 + 1, 1.03, '#56707a', { glow: .5 }); b.box(.06, 1.5, .08, x, f * 3.6 + 1, 1.04, cream); b.box(2.1, .12, .6, x, f * 3.6 + 2.65, 1.3, cream, { bottom: true }); } } b.box(w, .7, .2, 0, 7.4, 1, P); b.box(w, .7, .2, 0, 7.4, -9, P); b.box(w + .3, .12, .4, 0, 8.1, 1, cream);
  // porch
  b.box(8, .3, 6.6, 0, 0, 4, G); b.box(7.4, .3, 6, 0, .15, 3.8, '#a29b92'); for (const s of [-1, 1]) for (const z of [6.4]) { b.box(.8, 3.9, .8, s * 3.4, .3, z, P); b.box(.86, .5, .86, s * 3.4, .3, z, '#8f5c70'); } b.box(8.4, .6, 6.4, 0, 4, 3.8, P, { bottom: true }); b.box(8.6, .12, 6.6, 0, 4.6, 3.8, cream, { bottom: true }); b.box(7.2, 1.75, .3, 0, 4.72, 6.7, '#e4dcc4'); sign('hospital', 0, 4.8, 6.87, 6.4); b.box(3, 2.8, .1, 0, .3, 1.05, '#2f3033'); b.box(2.6, 2.3, .06, 0, .4, 1.1, '#6d868c', { glow: .6 }); b.box(5, .1, .5, 0, 3.86, 3.8, '#fff4d8', { glow: .9, bottom: true });
  b.box(.8, .3, .06, 5.2, 2.4, 1.1, '#c4241c', { glow: .4 }); b.box(.3, .8, .06, 5.2, 2.15, 1.1, '#c4241c', { glow: .4 }); b.box(24, .05, 6, 0, 0, 10, '#9d968c');
  // three storey ward block with corridors, joined at the back
  b.box(30, 10.8, 6, 0, 0, -13.2, '#efd9d3'); b.box(30.4, .3, 6.4, 0, 10.8, -13.2, P); for (const f of [2]) for (let i = 0; i < 9; i++) { b.box(1.6, 1.5, .06, -13 + i * 3.25, f * 3.6 + .95, -10.17, '#56707a', { glow: .5 }); b.box(2, .12, .6, -13 + i * 3.25, f * 3.6 + 2.6, -9.9, cream, { bottom: true }); } for (const x of [-9, 8]) { b.box(2.2, 1.4, 1.6, x, 11.1, -13.2, '#2b3036'); b.cyl(.06, .05, 2.6, x + 2, 11, -13.2, '#888', { seg: 5 }); }
  // dialysis unit: flat salmon front with a deep lintel over a recessed door
  b.box(8.6, 4.6, 7, -18.6, 0, -2.4, '#e9a58c'); b.box(9, .3, 7.4, -18.6, 4.6, -2.4, '#c97f68', { bottom: true }); b.box(7, .9, 1.4, -18.6, 2.9, 1.6, '#dd9079', { bottom: true }); for (const s of [-1, 1]) b.box(.9, 2.9, 1.4, -18.6 + s * 3, 0, 1.6, '#e9a58c'); b.box(3, 2.5, .08, -18.6, 0, 1.14, '#3a3432'); b.box(2.5, 2.1, .06, -18.6, .1, 1.19, '#8fa6ac', { glow: .5 }); sign('dialysis', -18.6, 3.45, 2.32, 4.6);
  // emergency wing with a red canopy, and the ambulances waiting in front
  b.box(8, 4.2, 6.5, 18.4, 0, -2.6, '#f0cfd6'); b.box(8.4, .3, 7, 18.4, 4.2, -2.6, P, { bottom: true }); b.box(5.4, .25, 3, 18.4, 3, 2, '#c4241c', { bottom: true }); for (const s of [-1, 1]) b.cyl(.09, .09, 3, 18.4 + s * 2.4, 0, 3.2, '#ddd', { seg: 6 }); b.box(3.2, 2.4, .08, 18.4, 0, .7, '#6d868c', { glow: .6 }); sign('emergency', 18.4, 3.25, .72, 4.2);
  for (const x of [15.6, 19.4]) { b.box(1.9, 1.75, 4.4, x, .45, 7.6, '#f6f6f2', { tx: .92, bottom: true }); b.box(1.8, .75, .06, x, 1.25, 9.8, '#25323a'); b.box(1.94, .22, 4.42, x, .95, 7.6, '#c4241c'); b.box(1, .16, .3, x, 2.2, 8.4, '#3357ff', { glow: 1 }); for (const s of [-1, 1]) for (const z of [6.2, 9]) b.geo(new THREE.CylinderGeometry(.34, .34, .2, 10), '#1b1b1c', { x: x + s * .9, y: .34, z, rz: Math.PI / 2 }); }
  // tin roofed waiting shed with benches
  b.box(7, .12, 3.4, -10, 2.7, 9.4, '#5f8fae', { bottom: true }); for (const x of [-13.2, -6.8]) for (const z of [8, 10.8]) b.cyl(.06, .06, 2.7, x, 0, z, '#8f9699', { seg: 5 }); for (const x of [-12, -10, -8]) { b.box(1.6, .08, .45, x, .45, 9.2, '#c9ccce', { bottom: true }); b.box(1.6, .4, .06, x, .6, 9, '#c9ccce'); }
  for (const s of [-1, 1]) { b.box(8.4, 1.4, .3, s * 17.7, 0, 14, cream); b.box(8.4, .15, .4, s * 17.7, 1.4, 14, P); } b.box(9.8, 1, .3, 0, 3.3, 14, P, { bottom: true }); for (const x of [-4.4, 4.4]) b.box(.8, .9, .8, x, 2.6, 14, P); sign('hospital', 0, 3.2, 14.18, 4.8);
  for (const s of [-1, 1]) { b.box(9, 1.4, .3, s * 9, 0, 14, cream); b.box(9, .15, .4, s * 9, 1.4, 14, P); b.box(.8, 2.6, .8, s * 4.4, 0, 14, P); bush(b, s * 7, 2.6, .7); bush(b, s * 11, 2.8, .8); }
}
hospital.solids = [[0, -13.2, 30, 6, 11], [-18.6, -2.4, 8.6, 7, 5], [-21.6, 1.6, .9, 1.4, 3], [-15.6, 1.6, .9, 1.4, 3], [18.4, -2.6, 8, 6.5, 4.4], [15.6, 7.6, 1.9, 4.4, 2.2], [19.4, 7.6, 1.9, 4.4, 2.2], [-10, 9.2, 5.6, .7, 1], [-17.7, 14, 8.4, .5, 1.5], [17.7, 14, 8.4, .5, 1.5], [0, -4, 28, 10, 8], [-3.4, 6.4, .8, .8, 4], [3.4, 6.4, .8, .8, 4], [-9, 14, 9.6, .5, 1.5], [9, 14, 9.6, .5, 1.5]];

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
  const R = '#ad4a42', W = '#ddd5c4', o = { t: .22, dark: '#38262a', key: W };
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

/* ---------- reserve police lines: chequered stone gate with the slanted red board, grey steel gates, parade ground with red and white steps ---------- */
function police(b, sign) {
  const S = 21, stone = (w, h, d, x, z) => { b.box(w, h, d, x, 0, z, '#b9a898'); const n = Math.round(h / .42), m = Math.round(w / .42), k = Math.round(d / .42); for (let i = 0; i < n; i++) { for (let j = 0; j < m; j++) if ((i + j) % 2) for (const f of [-1, 1]) b.box(w / m, h / n, .03, x - w / 2 + (j + .5) * w / m, i * h / n, z + f * (d / 2 + .005), '#6d574b'); for (let j = 0; j < k; j++) if ((i + j) % 2) for (const f of [-1, 1]) b.box(.03, h / n, d / k, x + f * (w / 2 + .005), i * h / n, z - d / 2 + (j + .5) * d / k, '#6d574b'); } };
  for (const s of [-1, 1]) { stone(1.7, 4.9, 1.7, s * 4.7, S); b.box(1.8, .5, 1.8, s * 4.7, 0, S, '#4a4a4c'); b.box(1.9, .2, 1.9, s * 4.7, 4.9, S, '#d9d2c4'); b.box(.7, .95, .06, s * 4.7, 2.1, S + .9, '#d5d3cc'); b.geo(new THREE.SphereGeometry(.22, 8, 6), '#a9a69e', { x: s * 4.7, y: 2.7, z: S + .95 }); b.box(.42, .5, .1, s * 4.7, 2.15, S + .95, '#a9a69e', { tx: .6 }); // lion plaque
    for (let x = 0; x <= 8; x++) { const t = x / 8, z = S - .3 - t * 2.9; b.box(.07, 2.3, .07, s * (3.8 - t * .5), .1, z, '#a7aaab'); } for (const y of [.2, 1.2, 2.3]) b.quad([s * 3.8, y, S - .3], [s * 3.3, y, S - 3.2], [s * 3.3, y + .09, S - 3.2], [s * 3.8, y + .09, S - .3], '#a7aaab');
    b.box(17.4, 2.1, .3, s * 14.3, 0, S, '#a8917f'); for (let i = 0; i < 21; i++) b.box(.4, .4, .02, s * (6 + i * .82), .5 + i % 2 * .6, S + .17, '#8d7667'); b.box(17.4, .16, .44, s * 14.3, 2.1, S, '#d9d2c4'); }
  const a = [-5.5, 4.95], c = [5.5, 5.7]; // the board climbs to the right, as on the real gate
  for (const z of [S - .22, S + .22]) b.quad([a[0], a[1], z], [c[0], c[1], z], [c[0], c[1] + 1.25, z], [a[0], a[1] + 1.25, z], '#d8301f'); b.quad([a[0], a[1] + 1.25, S + .22], [c[0], c[1] + 1.25, S + .22], [c[0], c[1] + 1.25, S - .22], [a[0], a[1] + 1.25, S - .22], '#b3281a'); b.quad([a[0], a[1], S - .22], [c[0], c[1], S - .22], [c[0], c[1], S + .22], [a[0], a[1], S + .22], '#b3281a');
  sign('policeline', 0, 5.3, S + .22, 7.6, 0, 1.25);
  b.box(1.9, 2.5, 1.9, 8, 0, S - 2.4, '#17305e'); b.box(1.5, .9, 1.92, 8, 1.1, S - 2.4, '#9fb6bd', { glow: .4 }); b.box(2.4, .16, 2.4, 8, 2.5, S - 2.4, '#c4241c', { bottom: true });
  // drive, parade ground, saluting dais
  b.box(7, .05, 15, 0, 0, 13.4, '#a79f92'); b.box(38, .05, 19, 0, 0, -3.4, '#7d9a45'); for (const z of [-12.9, 6.1]) b.box(38, .06, .35, 0, 0, z, '#efe9da'); for (const x of [-19, 19]) b.box(.35, .06, 19, x, 0, -3.4, '#efe9da');
  b.box(5, .9, 3.4, -14, 0, 3.4, '#efe9da'); b.box(5.1, .25, 3.5, -14, .62, 3.4, '#b8354b'); for (const x of [-16.2, -11.8]) for (const z of [2, 4.8]) b.cyl(.07, .07, 3, x, .9, z, '#f3f1ea', { seg: 6 }); b.box(5.8, .18, 4.2, -14, 3.9, 3.4, '#b8354b', { bottom: true }); b.box(5.9, .3, 4.3, -14, 3.7, 3.4, '#f1c64a', { bottom: true });
  b.cyl(.09, .05, 11, 0, 0, 3.6, '#e9e9e5'); b.box(1.6, .5, 1.6, 0, 0, 3.6, '#efe9da'); for (const [y, k] of [[10.4, '#f08a24'], [10, '#f7f5ee'], [9.6, '#2f8a45']]) b.box(1.9, .4, .03, .98, y, 3.6, k);
  // red and white spectator steps with the steel frame behind
  for (let i = 0; i < 3; i++) { b.box(22, .4 * (i + 1), .8, 5, 0, -14.4 - i * .8, i % 2 ? '#f1ece0' : '#b9503f'); } for (let x = -5; x <= 15; x += 5) b.cyl(.07, .07, 4.4, x, 0, -17, '#e6e6e0', { seg: 5 }); for (const y of [3.8, 4.4]) b.box(20.2, .09, .09, 5, y, -17, '#e6e6e0'); for (let x = -5; x < 15; x += 1.25) b.box(.06, .6, .06, x + .6, 3.8, -17, '#e6e6e0');
  // barracks and stores
  b.box(8, 7, 5, -13.4, 0, -17.4, '#ecd9ae'); for (const y of [3.4, 7]) b.box(8.6, .25, 5.8, -13.4, y, -17.2, '#8a2f25', { bottom: true }); for (const f of [0, 1]) row(b, 3, 2.5, -13.4, f * 3.5 + .1, -14.86, 1.5, 2.8, '#8a2f25', { t: .16, dark: '#4a4038' }); sign('police', -13.4, 7.1, -14.5, 4.6);
  for (const [x, z] of [[-19.6, 12], [-14, 15.5], [14, 14.5], [19.6, 10]]) { leafyTree(b, x, 0, z, 3.6, 2.9, 1, x); b.cyl(.38, .36, 1.1, x, 0, z, '#f1ece0', { seg: 6 }); } for (const s of [-1, 1]) for (const z of [8.5, 12.5, 16.5]) bush(b, s * 4.4, z, .55);
}
police.solids = [...[-1, 1].flatMap(s => [[s * 4.7, 21, 1.8, 1.8, 5], [s * 14.3, 21, 17.4, .5, 2.2], [s * 3.55, 19.2, .3, 2.9, 2.4]]), [8, 18.6, 1.9, 1.9, 2.6], [-14, 3.4, 5, 3.4, .9], [5, -15.2, 22, 2.4, 1.2], [-13.4, -17.4, 8, 5, 7], [0, 3.6, .5, .5, 9], ...[[-19.6, 12], [-14, 15.5], [14, 14.5], [19.6, 10]].map(([x, z]) => [x, z, .7, .7, 4])];

/* ---------- Tulsi Memorial Hospital: cream block with three bands of blue glass, glazed stair tower with a rounded head, dark board on the roof ---------- */
function tulsi(b, sign) {
  const C = '#e9dfca', L = '#f4eddd', G = '#1f5f9c', zf = 2, X = -3.4, w = 21;
  b.box(w, 13.6, 13, X, 0, zf - 6.5, C); for (let f = 0; f < 3; f++) { const y = 2 + f * 3.8; b.box(w - .5, 1.95, .08, X, y, zf + .02, G, { glow: .4 }); b.box(w + .3, .35, .5, X, y + 1.95, zf + .1, L, { bottom: true }); b.box(w + .3, .3, .5, X, y - .3, zf + .1, L, { bottom: true }); for (let i = 0; i < 15; i++) b.box(.07, 1.95, .1, X - w / 2 + 1 + i * 1.36, y, zf + .04, i % 3 ? '#17497a' : '#4f8fc4'); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) if (s < 0) b.box(.06, 1.5, 1.6, X + s * (w / 2 + .01), y + .1, zf - 3 - i * 3.6, G, { glow: .4 }); } b.box(w + .3, 1, .3, X, 13.6, zf - .1, C);
  b.box(10.6, 1.8, .24, X - .4, 14.7, zf, '#33383e'); sign('tulsi', X + .3, 14.75, zf + .1, 7); b.box(.3, .95, .06, X - 4.4, 15.12, zf + .16, '#d8303f', { glow: .5 }); b.box(.95, .3, .06, X - 4.4, 15.45, zf + .16, '#d8303f', { glow: .5 }); for (const x of [-7, 0, 6]) b.box(.12, 1.2, .12, x - 1.8, 14, zf - .2, '#666');
  // stair tower on the right, its head a half round
  const T = 9.6, tw = 5.4; b.box(tw, 14.6, 8, T, 0, zf - 3.4, C); const g = (x0, y0, x1, y1, x2, y2, z, k) => b.tri([x0, y0, z], [x1, y1, z], [x2, y2, z], k); for (let i = 0; i < 10; i++) { const p = i / 10 * Math.PI, q = (i + 1) / 10 * Math.PI, A = [T + Math.cos(p) * tw / 2, 14.6 + Math.sin(p) * 1.5], B = [T + Math.cos(q) * tw / 2, 14.6 + Math.sin(q) * 1.5]; g(T, 14.6, A[0], A[1], B[0], B[1], zf + .6, C); g(T, 14.6, B[0], B[1], A[0], A[1], zf - 7.4, C); b.quad([A[0], A[1], zf + .6], [A[0], A[1], zf - 7.4], [B[0], B[1], zf - 7.4], [B[0], B[1], zf + .6], L); }
  b.box(3.3, 12.4, .1, T, 1.6, zf + .62, '#2a78b8', { glow: .4 }); for (let i = 1; i < 9; i++) b.box(3.3, .07, .06, T, 1.6 + i * 1.38, zf + .7, '#dfe9ee'); for (const x of [-.85, 0, .85]) b.box(.07, 12.4, .06, T + x, 1.6, zf + .7, '#dfe9ee'); for (const s of [-1, 1]) b.box(.3, 13, .16, T + s * 1.85, 1.3, zf + .66, L);
  // entrance canopy, doors, forecourt
  b.box(6, .16, 3, X + 4, 3.1, zf + 1.6, '#6b4a3a', { bottom: true }); for (const s of [-1, 1]) b.cyl(.07, .07, 3.1, X + 4 + s * 2.6, 0, zf + 2.9, '#c9ccce', { seg: 6 }); b.box(3.6, 2.5, .1, X + 4, 0, zf + .06, '#7fa8bd', { glow: .7 }); b.box(27, .05, 9, 0, 0, 7, '#a9a49b');
  // boundary with the row of blue boards on top
  for (const [x0, x1] of [[-13.6, -3.6], [3.2, 13.6]]) { const m = (x0 + x1) / 2, W = x1 - x0; b.box(W, 1.5, .3, m, 0, 11.6, '#cfc8ba'); for (let x = x0; x <= x1 + .1; x += W / 4) b.box(.5, 2.9, .5, x, 0, 11.6, '#e6dfd0'); b.box(W, .12, .4, m, 1.5, 11.6, '#a9a294'); for (let i = 0; i < 5; i++) b.box(W, .06, .08, m, 1.75 + i * .24, 11.6, '#3a3a3c'); } for (const [k, x, y, q] of [['opd', -8.6, 1.65, 4.8], ['tulsib', 5.8, 1.65, 4.6], ['opd', 11, 1.65, 4.6]]) sign(k, x, y, 11.9, q); b.box(4.8, 1.2, .08, -8.6, 1.65, 11.82, '#1f78b8'); b.box(9.8, 1.15, .08, 8.4, 1.65, 11.82, '#1f78b8');
  for (const x of [-12, 12.2]) bush(b, x, 9.6, .8); bush(b, 4, 9.8, .6); for (let i = 0; i < 4; i++) { b.box(.5, .7, 1.5, -11 + i * 1.1, .3, 7, ['#b3201b', '#1d2a44', '#111315', '#c2185b'][i]); for (const z of [6.3, 7.7]) b.geo(new THREE.CylinderGeometry(.28, .28, .1, 9), '#1b1b1c', { x: -11 + i * 1.1, y: .28, z, rz: Math.PI / 2 }); }
}
tulsi.solids = [[-3.4, -4.5, 21, 13, 14], [9.6, -1.4, 5.4, 8, 15], [-8.6, 11.6, 10.4, .5, 3], [8.4, 11.6, 10.8, .5, 3], [-9.4, 7, 4, 1.6, 1]];

/* ---------- Ragghu Mandir: white pillared hall above a stepped tank, yellow eight sided drum through the roof, ribbed white and yellow dome, stairs up the left side ---------- */
const TOP = 1.8, HALL = [0, -9.4, 9.4, 7.6], ROOF = TOP + .6 + 3.5;
function ragghu(b, sign) {
  const W = '#f3efe6', Y = '#f2c61d', R = '#a8283a', B = '#9a5f4a', B2 = '#86503e', S = '#b7a292', [hx, hz, hw, hd] = HALL, f = TOP + .6, zf = hz + hd / 2, xl = hx - hw / 2;
  // terrace and the long brick steps down to the floor of the tank, with a landing half way; more steps from the left bank
  b.box(30, TOP, 12.6, 0, 0, -8.7, B); b.box(30, .04, 12.6, 0, TOP, -8.7, S); b.box(5, TOP, 13, -12.5, 0, 4.1, B); b.box(5, .04, 13, -12.5, TOP, 4.1, S); b.box(30, .04, 13.4, 0, 0, 4.2, '#a89484');
  for (let i = 0; i < 9; i++) { const h = TOP * (1 - (i + 1) / 10), z = -2.4 + i * .62 + .31, x = -10 + i * .62 + .31; b.box(25, h, .62, 2.5, 0, z, i % 2 ? B : B2); b.box(25, .05, .5, 2.5, h, z - .05, S); b.box(.62, h, 13, x, 0, 4.1, i % 2 ? B : B2); b.box(.5, .05, 13, x - .05, h, 4.1, S); }
  // hall: plinth, corner piers, two red pillars in the middle, ochre panels, deep white parapet with red lozenges
  b.box(hw, .6, hd, hx, TOP, hz, '#d9cdb8'); b.box(hw + .1, .12, hd + .1, hx, TOP + .5, hz, W); b.box(hw - .4, .05, hd - .4, hx, f, hz, '#cfc4b2');
  const cols = [-hw / 2 + .35, -1.55, 1.55, hw / 2 - .35], rows = [hz - hd / 2 + .35, hz, zf - .35]; for (const x of cols) for (const z of rows) { const mid = Math.abs(x) < 2 || z === hz; b.box(.6, 2.6, .6, x, f, z, mid ? R : W); b.box(.72, .3, .72, x, f + 2.35, z, W); }
  for (const [n, w, d] of [[0, hw, .5], [1, hw, .5]]) b.box(w, .75, d, hx, f + 2.6, n ? hz - hd / 2 + .25 : zf - .25, W, { bottom: true }); for (const s of [-1, 1]) b.box(.5, .75, hd, s * (hw / 2 - .25), f + 2.6, hz, W, { bottom: true });
  for (const x of [-3, 0, 3]) { b.box(2.3, .26, .06, x, f + 2.95, zf + .01, '#d9a43a'); } for (const s of [-1, 1]) for (const z of [hz - 1.9, hz + 1.9]) b.box(.06, .26, 2.4, s * (hw / 2 + .01), f + 2.95, z, '#d9a43a');
  b.box(hw + .7, .2, hd + .7, hx, f + 3.3, hz, W, { bottom: true }); for (const [w, d, x, z] of [[hw + .7, .2, 0, zf + .25], [hw + .7, .2, 0, hz - hd / 2 - .25], [.2, hd + .7, hw / 2 + .25, hz], [.2, hd - 1.6, -hw / 2 - .25, hz + 1.1]]) b.box(w, 1.05, d, x, f + 3.4, z, W);
  const loz = (x, z, q) => { const P = [[-.55, 0], [0, -.24], [.55, 0], [0, .24]].map(([u, v]) => q ? [x, f + 3.98 + v, z - u * q] : [x + u, f + 3.98 + v, z]); b.quad(...P, R); const I = P.map(p => [q ? p[0] + .02 * q : (p[0] - x) * .5 + x, (p[1] - f - 3.98) * .5 + f + 3.98, q ? (p[2] - z) * .5 + z : p[2] + .02]); b.quad(...I, '#e9b13a'); }; for (const x of [-2.4, 2.4]) loz(x, zf + .37, 0); for (const z of [hz - 2, hz + 2]) loz(hw / 2 + .37, z, 1);
  // eight sided yellow sanctum from the floor up through the roof
  const oct = (r0, r1, h, y, c) => b.geo(new THREE.CylinderGeometry(r1, r0, h, 8, 1).rotateY(Math.PI / 8), c, { x: hx, y: y + h / 2, z: hz - .3 }), top = ROOF, cz = hz - .3; oct(2.05, 2.05, 3.3, f, Y); oct(1.95, 1.95, 2.5, top, Y); oct(2.12, 2.12, .16, top + .3, '#8a2f35'); oct(2.2, 2.3, .22, top + 2.3, '#8a2f35'); oct(2.3, 2.3, .1, top + 2.52, W); oct(1.95, 1.95, .5, top + 2.6, Y);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, c = Math.cos(a), s = Math.sin(a), d = 1.95 * Math.cos(Math.PI / 8) + .03, P = (u, y) => [hx + s * d + c * u, y, cz + c * d - s * u], ap = (w, y0, h, col) => b.quad(P(-w, y0), P(w, y0), P(w, y0 + h), P(-w, y0 + h), col); if (i % 2 === 0) { ap(.4, top + .75, 1.15, '#4a1f1c'); } else { ap(.42, top + 1.3, .5, '#c4522a'); ap(.2, top + 1.8, .2, '#c4522a'); } for (const u of [-.72, .72]) b.quad(P(u - .05, top + .5), P(u + .05, top + .5), P(u + .05, top + 2.3), P(u - .05, top + 2.3), '#d9a510'); }
  // dome: sixteen ribs, white and yellow, red scalloped foot, tall finial
  const prof = [[2, 0], [2.14, .35], [2.1, .8], [1.85, 1.3], [1.35, 1.75], [.7, 2.05], [.42, 2.18]], dy = top + 3.1, N = 32; for (let i = 0; i < N; i++) for (let k = 0; k < prof.length - 1; k++) { const p = (j, [r, y]) => { const a = j / N * TAU, q = r * (j % 2 ? 1 : .93); return [hx + Math.sin(a) * q, dy + y, cz + Math.cos(a) * q]; }; b.quad(p(i, prof[k]), p(i + 1, prof[k]), p(i + 1, prof[k + 1]), p(i, prof[k + 1]), k === 0 ? (i % 2 ? '#b3283a' : W) : (i >> 1) % 2 ? '#f4efe2' : '#e9dcae'); }
  b.cyl(.62, .3, .3, hx, dy + 2.12, cz, Y, { seg: 12 }); b.geo(new THREE.SphereGeometry(.3, 10, 7), Y, { x: hx, y: dy + 2.55, z: cz }); b.cyl(.14, .01, 1.5, hx, dy + 2.7, cz, '#c98a2a', { seg: 7 });
  // Hanuman shrine in the middle bay, Radha Krishna ledge on blue tiles beside it
  arch(b, 0, f, cz + 1.94, 1.5, 2.4, '#a8283a', { t: .16, kind: 'scallop', dark: '#e9a6a4', glow: .15 }); b.box(.9, .5, .3, 0, f, cz + 2.1, '#a8283a'); b.geo(new THREE.SphereGeometry(.2, 9, 7), '#e8621c', { x: 0, y: f + 1.55, z: cz + 2.15 }); b.box(.62, .85, .22, 0, f + .5, cz + 2.12, '#d9531e', { tx: .6, glow: .15 }); b.box(1.7, 2.2, .1, 3, f, hz - hd / 2 + .6, '#7fb2cc'); b.box(1.7, .5, .6, 3, f, hz - hd / 2 + .9, '#8a7a68'); for (const [x, c] of [[2.7, '#e9b820'], [3.2, '#d8303f']]) b.cyl(.13, .05, .45, x, f + .5, hz - hd / 2 + .9, c, { seg: 7 }); b.cyl(.18, .07, .28, 0, f + 2.2, zf - .5, '#c99a35', { seg: 9 });
  // stairs to the roof between two sloping white walls
  const n = 16, sx = xl - 1.05, z0 = zf + 1.2, z1 = hz - hd / 2 + 1.4; for (let i = 0; i < n; i++) { const t = (i + .5) / n, h = (ROOF - TOP) * (i + 1) / n; b.box(1.4, h, (z0 - z1) / n + .01, sx, TOP, z0 + (z1 - z0) * t, i % 2 ? '#8d6a58' : '#7d5c4c'); } for (const s of [-1, 1]) { const x = sx + s * .8, h = ROOF - TOP; b.prism([[z0 + .2, TOP], [z0 + .2, TOP + .8], [z1, TOP + h + .95], [z1 - .9, TOP + h + .95], [z1 - .9, TOP]], .2, W, { x }); } b.box(1.4, .2, .9, sx, ROOF - .2, z1 - .45, W);
  sign('ragghu', 0, f + 3.42, zf + .42, 3.4);
  // big shade trees on the left bank, grey back wall, low wall with a gate on the street side
  for (const [x, z, h, r] of [[-13, 1.5, 5.2, 3.6], [-13.2, 7.4, 4.6, 3], [-11.6, -12.6, 5.4, 3.2], [9, -13.4, 4.4, 2.4]]) leafyTree(b, x, TOP, z, h, r, 0, x);
  b.box(30, 3.6, .3, 0, 0, -15, '#a9a5a3'); for (const [x0, x1] of [[-15, -3], [3, 15]]) { b.box(x1 - x0, 1.1, .28, (x0 + x1) / 2, 0, 11, W); b.box(x1 - x0, .14, .38, (x0 + x1) / 2, 1.1, 11, Y); } for (const s of [-1, 1]) { b.box(.6, 2.6, .6, s * 3, 0, 11, Y); b.geo(new THREE.SphereGeometry(.32, 8, 6), W, { x: s * 3, y: 2.85, z: 11 }); } b.box(.24, 1.1, 14, 15, 0, 4, W);
}
ragghu.solids = [[0, -10, 30, 10, TOP - .15], [-13.6, 4.1, 2.8, 13, TOP - .15], [0, -9.7, 3.7, 3.7, ROOF + 6], ...[-4.35, 4.35].flatMap(x => [-12.85, -5.95].map(z => [x, z, .6, .6, ROOF - .3])), [0, -15, 30, .4, 4], [-9, 11, 12, .5, 1.3], [9, 11, 12, .5, 1.3], [15, 4, .3, 14, 1.3], [-13, 1.5, .9, .9, 6], [-13.2, 7.4, .9, .9, 6], [9, -13.4, .8, .8, 6]];
/** walkable heights: [x, z, width, depth, height at the street end, height at the far end, axis] */
ragghu.floors = [[0, -8.7, 30, 12.6, TOP, TOP], [2.5, .7, 25, 6.2, 0, TOP], [-12.5, 4.1, 5, 13, TOP, TOP], [-6.9, 4.1, 6.2, 13, 0, TOP, 'x'], [0, -9.4, 9.4, 7.6, TOP + .6, TOP + .6], [0, -9.4, 10.1, 8.3, ROOF, ROOF], [-5.75, -7.6, 1.4, 6.6, TOP, ROOF], [-5.75, -12.1, 1.6, 2.4, ROOF, ROOF]];

export const PLACES = { station, mandir, court, hospital, kotwali, hall, church, police, tulsi, ragghu };
