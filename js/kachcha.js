// New colonies at the edge of the city: lanes of bare earth, cables on bamboo, houses that were never plastered. After news photographs of Baburam Sarraf Nagar in Saidhari
// (July and December 2026) and of Shastri Nagar (August 2026). Reports: eight to ten thousand new houses there, most lanes unpaved, no drains, lines on bamboo in ten to
// fifteen mohallas. The reports do not say which lane is which, so the choice of lanes is a guess, except that the edge of Shastri Nagar and whole neighbourhoods are taken, not single lanes.
import * as THREE from 'three';
import { G } from './sim.js';
import { act } from './acts.js';
import { rod } from './chowks.js';
import { crown } from './trees.js';
import { ilaka } from './ilaka.js';
import { at, crew, walker, man, lady } from './jagah.js';
import { scrap, weeds } from './khulenale.js';
import { hash, pick, TAU } from './util.js';
const say = t => G.hooks.toast(t), MID = [330, -230], BAM = ['#b39a68', '#a48b5b', '#8f7a54', '#bba673'], WIRE = '#17171a';
/** a slow field of hills and hollows: where it is high a whole neighbourhood is unpaved */
const field = (x, z) => { const a = Math.floor(x), c = Math.floor(z), u = x - a, v = z - c, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), q = (i, j) => hash((a + i) * 17.3 + (c + j) * 41.9 + 5); return (q(0, 0) * (1 - s) + q(1, 0) * s) * (1 - t) + (q(0, 1) * (1 - s) + q(1, 1) * s) * t; };
const raw = (x, z) => { if (x > 1230 && x < 1780 && z > -1250 && z < -640) return false; /* the photographs show pavers in Hidayat Nagar */ if (ilaka(x, z) === 'Shastri Nagar') return x < -255; return Math.hypot(x - MID[0], z - MID[1]) > 950 && field(x / 330, z / 330) > .56; };
/** choose the lanes and leave more of the houses along them unfinished. Before anything asks for the look of a house */
export function pickLanes(W, coat, skip) {
  let n = 0, len = 0; for (const e of W.edges) { if (e.rank !== 1 || e.deck || e.coat || e.bank || e.len < 14 || skip(e)) continue; const m = e.pts[e.pts.length >> 1]; if (!raw(m.x, m.z)) continue; e.kach = true; e.iron = e.len > 60 && hash(e.id * 2.9) < .4; e.coat = coat; n++; len += e.len; }
  for (const b of W.buildings) if (b.kind === 0 && !b.names && b.fl < 4 && raw(b.x, b.z)) { const h = hash(b.i * 3.71 + 2); if (h < .3) b.kind = 2; else if (h < .44) b.cem = true; }
  W.kach = [n, len | 0];
}
/** how far the poles of such a lane stand from each other */
export const STEP = 19;

/* ---------- what lies on the earth ---------- */
export const stone = (b, x, y, z, s, i, K = ['#a29a8b', '#8d8577', '#b3ab9b', '#9d6a52']) => { const c = K[i % K.length], m = 5, P = (j, r, h) => { const a = (j % m) / m * TAU + i, k = s * r * (.75 + hash(i * 3 + j % m) * .5); return [x + Math.cos(a) * k, y + h * s, z + Math.sin(a) * k * .8]; }, d = new THREE.Color(c).multiplyScalar(.72); for (let j = 0; j < m; j++) { b.quad(P(j + 1, 1, 0), P(j, 1, 0), P(j, .7, .55), P(j + 1, .7, .55), j % 2 ? d : c); b.tri(P(j, .7, .55), [x, y + s * .7, z], P(j + 1, .7, .55), c); } };
const LEAF = ['#5f8a34', '#6f9440', '#4f7d2c', '#8a9a4a', '#a59a58'];
const tuft = (b, x, z, s, i) => { for (let j = 0; j < 5; j++) { const a = hash(i + j * 7) * TAU, e = s * (.3 + hash(i * 3 + j) * .5), c = Math.cos(a), q = Math.sin(a), h = s * (.6 + hash(i + j) * .7), C = LEAF[(i + j) % 5]; b.tri([x - q * .025, .03, z + c * .025], [x + q * .025, .03, z - c * .025], [x + c * e, h, z + q * e], C); b.tri([x + q * .025, .03, z - c * .025], [x - q * .025, .03, z + c * .025], [x + c * e, h, z + q * e], C); } };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), EARTH = [.64, .52, .37], RUT = [.4, .315, .225], TURF = [.44, .47, .23], SIDE = [.92, .8, .62], DAMP = [.3, .235, .165], MURK = [.5, .455, .37], bump = (x, w) => Math.max(0, 1 - x * x / (w * w));
/** the whole surface in one net of coloured points, so that nothing has a hard edge: ruts, a green middle, grass at the foot of the walls, then wet hollows. at(x, z) gives the piece for the bushes */
export function lane(e, rd, y, { along, at, busy, holes }) {
  const w = e.w, t = Math.min(.92, w * .17), H = w / 2 + .85, N = 16, base = rd.pos.length / 3, rows = Math.max(1, Math.round(e.len / 1.5)), wave = (s, k) => Math.sin(s * .19 + e.id + k) * .5 + Math.sin(s * .43 + e.id * 2 + k * 3) * .5;
  for (let r = 0; r <= rows; r++) { const s = e.len * r / rows, a = along(e, s), c = Math.cos(a.h), q = Math.sin(a.h), end = Math.min(1, s / 2.5, (e.len - s) / 2.5), sway = wave(s, 1) * .22, deep = .8 + .3 * wave(s, 5), mid = Math.max(0, .35 + wave(s, 9) * .75), gl = Math.max(0, .5 + wave(s, 13) * .7), gr = Math.max(0, .5 + wave(s, 17) * .7);
    for (let i = 0; i <= N; i++) { const o = -H + 2 * H * i / N, g = hash(e.id * 1.7 + r * 5.3 + i * 11.1), edge = Math.max(0, (Math.abs(o) - w / 2 + .35) / 1.2); let k = mix(EARTH, [.73, .61, .45], g * .6); k = mix(k, RUT, Math.min(1, (bump(o + t - sway, .55) + bump(o - t - sway, .55)) * deep) * end * .95); k = mix(k, TURF, Math.min(.75, bump(o - sway, .42) * mid) * end); k = mix(k, TURF, Math.min(.8, bump(Math.abs(o) - w / 2 - .1, .75) * (o < 0 ? gl : gr) * (.6 + g * .7)) * end); k = mix(k, SIDE, Math.min(1, edge)); rd.pos.push(a.x + c * o, y - edge * .035, a.z - q * o); rd.nor.push(0, 1, 0); rd.uv.push(.06 + .38 * i / N, s / 8); rd.col.push(...k); if (r && i) { const v = base + r * (N + 1) + i; rd.idx.push(v - N - 2, v, v - N - 1, v - N - 2, v - 1, v); } } }
  for (let s = 5 + hash(e.id) * 12; s < e.len - 5; s += 8 + hash(s + e.id) * 20) { const g = hash(s * 2.3 + e.id), u = g < .5 ? -1 : 1, a = along(e, s), o = u * t + (g - .5) * .5, x = a.x + Math.cos(a.h) * o, z = a.z - Math.sin(a.h) * o; if (busy(x, z)) continue; const R = .55 + g * 40 % 1 * .55; holes?.push([x, z, R * .8, .55]); const B = rd.pos.length / 3, n = 18, c = Math.cos(a.h), q = Math.sin(a.h); rd.pos.push(x, y + .012, z); rd.nor.push(0, 1, 0); rd.uv.push(.1, .1); rd.col.push(.6, .57, .5); [[.55, MURK, .012], [.82, [.43, .37, .28], .011], [.93, DAMP, .01], [1.15, RUT, .008], [1.6, mix(EARTH, RUT, .35), .004]].forEach(([m, k, d], j) => { for (let i = 0; i < n; i++) { const b = i / n * TAU, r = R * m * (.76 + .17 * Math.sin(b * 2 + g * 90) + .11 * Math.sin(b * 3 + g * 200) + .07 * hash(g * 70 + i)), X = Math.cos(b) * r * .72, Z = Math.sin(b) * r * 1.75; rd.pos.push(x + c * X + q * Z, y + d, z - q * X + c * Z); rd.nor.push(0, 1, 0); rd.uv.push(...(j > 2 ? [.1 + X * .06, .1 + Z / 8] : [.1, .1])); rd.col.push(...k); const v = B + 1 + j * n + i, l = B + 1 + j * n + (i + 1) % n; if (!j) rd.idx.push(B, l, v); else rd.idx.push(v - n, l, v, v - n, l - n, l); } }); }
  for (const [k, x, z, , i] of e.saman || []) if (k === 'jhaad') { const b = at().at(0, 0, 0), s = .7 + hash(x) * .5; for (let j = 0; j < 2 + i % 2; j++) crown(b, x + (hash(x + j * 3) - .5) * 1.1, s * .55, z + (hash(z + j * 5) - .5) * 1.4, s * (.75 + hash(j + x) * .4), .95, 0, x + j * 7, .85 + hash(z + j) * .3, 13); }
}
/** the small things on it, only made close by: tufts of grass along the walls, stones, broken brick */
export function verge(e, y, { along, at, busy }) {
  const w = e.w, P = (s, o) => { const a = along(e, s); return { x: a.x + Math.cos(a.h) * o, z: a.z - Math.sin(a.h) * o }; };
  for (let s = 3; s < e.len - 3; s += 1.1) { const g = hash(s * 1.7 + e.id * 1.3), u = g < .5 ? -1 : 1, k = g * 50 % 1; if (hash(e.id * 5 + (s / 5 | 0) + u * 9) > .75) continue; const q = P(s, u * (w / 2 - .1 + k * .8)); if (busy(q.x, q.z)) continue; tuft(at(q.x, q.z).at(0, 0, 0), q.x, q.z, .13 + k * .22, e.id + s * 9 | 0); }
  for (let s = 6; s < e.len - 5; s += 5 + hash(s * 3 + e.id) * 9) { const g = hash(s * 4.1 + e.id), u = g < .5 ? -1 : 1, heap = g * 30 % 1 < .22, q = P(s, u * (w / 2 - .25 - g * .3)); if (busy(q.x, q.z)) continue; const b = at(q.x, q.z).at(0, 0, 0); b.of('cement', () => { for (let i = 0; i < (heap ? 15 : 4); i++) { const h = hash(s + i * 7.7), f = hash(s * 2 + i * 3.1); stone(b, q.x + (h - .5) * (heap ? 1 : 1.8), y + (heap && i > 9 ? .08 : .004), q.z + (f - .5) * (heap ? 1 : 1.8), heap ? .09 + h * .09 : .03 + h * .05, i + (s | 0)); } }); }
}

/* ---------- the poles ---------- */
const sag = (a, b, d, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * d, a[2] + (b[2] - a[2]) * t];
const line = (wires, a, b, d, n = 6) => { let p = a; for (let i = 1; i <= n; i++) { const q = sag(a, b, d, i / n); wires.push(...p, ...q); p = q; } };
const cable = (b, a, c, d, r = .011, n = 6) => { let p = a; for (let i = 1; i <= n; i++) { const q = sag(a, c, d, i / n); rod(b, p, q, r, WIRE, 3); p = q; } };
/** one bamboo: crooked, thick at the foot, with knots, the top leaning; gives the point where the cables hang */
export function bamboo(b, x, z, h, lean, turn, seed, low) {
  const c = BAM[hash(seed) * 4 | 0], P = i => { const t = i / 5, q = lean * t + Math.sin(t * 5 + seed) * .05; return [x + Math.sin(turn) * q, h * t, z + Math.cos(turn) * q]; }; for (let i = 0; i < 5; i++) { rod(b, P(i), P(i + 1), .052 - i * .005, c, low ? 4 : 6); if (!low) { const q = P(i + .5); rod(b, [q[0], q[1] - .012, q[2]], [q[0], q[1] + .012, q[2]], .058 - i * .005, '#6f5c3c', 6); } } return P(4.85);
}
/** a tall iron pole, brown with rust and old paint, with two arms that point up and three lines */
function iron(b, x, z, h, seed) {
  b.at(x, 0, z, h); b.of('metal', () => { b.box(.13, 7.9, .11, 0, 0, 0, '#6a2f28'); b.box(.2, .3, .2, 0, 0, 0, '#8b8377'); for (const s of [-1, 1]) rod(b, [0, 6.9, 0], [s * .55, 7.3, 0], .035, '#5b2a25', 5); }); for (const [u, v] of [[-.55, 7.3], [.55, 7.3], [0, 7.9]]) b.box(.07, .15, .07, u, v, 0, '#3a2a26'); if (hash(seed) < .3) b.box(.62, .85, .03, 0, 2.5, .1, ['#dfe9ee', '#f0e3b0', '#cfe0ea'][seed * 7 % 3 | 0]); b.at(0, 0, 0);
}
/** poles and lines of one lane. house(x, z) tells whether a wall stands there */
export function poles(e, b, wires, { along, solidAt }) {
  let last = null, i = 0; for (const q of e.poles || []) {
    i++; if (!q) { last = null; continue; } const { x, z, h } = q, s = hash(x * 1.3 + z * 2.1), c = Math.cos(h), n = Math.sin(h), big = e.iron && i % 2; b.at(0, 0, 0); let top; if (big) { iron(b, x, z, h, s); top = [x, 6.2, z]; } else top = bamboo(b, x, z, 4.6 + s * 1.3, .25 + s * s * 1.5, s * 40, s * 30);
    if (last && Math.hypot(last.top[0] - top[0], last.top[2] - top[2]) < 48) { cable(b, last.top, top, .5 + s * .5, .013); cable(b, last.top, [top[0], top[1] - .15, top[2]], .9 + s * .4, .009); for (let k = 0; k < 4; k++) line(wires, [last.top[0], last.top[1] - k * .07, last.top[2]], [top[0], top[1] - .05 - k * .08, top[2]], .35 + k * .23 + s * .3); if (big && last.iron) for (const [u, v] of [[-.55, 7.45], [.55, 7.45], [0, 8.05]]) line(wires, [last.iron.x + Math.cos(last.iron.h) * u, v, last.iron.z - Math.sin(last.iron.h) * u], [x + c * u, v, z - n * u], .5); }
    // the lines into the houses: across the lane and along it, from one pole to many doors
    for (let k = 0; k < 5; k++) { const D = k % 2 ? -(e.w + 1.9) : .9, K = -10 + k * 5 + s * 2, X = x + c * D + n * K, Z = z - n * D + c * K; if (solidAt(X, Z, 3.4, .5)) line(wires, top, [X, 3.3 + hash(k + s) * .8, Z], .25 + hash(k * 3 + s) * .5, 5); }
    if (s < .5) for (let k = 0; k < 2; k++) { let p = null; const R = .14 + hash(s + k) * .14; for (let j = 0; j <= 8; j++) { const t = j / 8 * TAU, w = [top[0] + Math.cos(t) * R, top[1] - .3 - k * .1 + Math.sin(t) * R * 1.4, top[2] + Math.sin(t + k) * .06]; if (p) wires.push(...p, ...w); p = w; } } last = { top, iron: big ? q : last?.iron };
  }
}

/* ---------- Shastri Nagar: the waste plot under the fan of cables ---------- */
const win = (b, x, y, z, w, h, c = '#6b4226') => { b.box(w, h, .05, x, y, z, '#1f1c1a'); b.box(w + .14, .07, .09, x, y - .07, z, c); b.box(w + .14, .07, .09, x, y + h, z, c); for (const s of [-1, 0, 1]) b.box(.07, h, .08, x + s * w / 2, y, z, c); };
const seam = (b, x0, x1, y0, y1, z, n) => { for (let i = 0; i < n; i++) b.box(.1, .07, .02, x0 + hash(i * 3.1) * (x1 - x0), y0 + hash(i * 7.7) * (y1 - y0), z, '#4b2b20'); };
export function kooda(b, sign) {
  b.of('soil', () => { b.box(24, .04, 16, 0, 0, -8, '#8b8459'); b.box(13, .02, 7, 3.6, .035, -4.2, '#786b56'); }); b.of('paver', () => { for (let i = 0; i < 26; i++) for (let j = 0; j < 7; j++) if (hash(i * 7 + j) > .06) b.box(.39, .03, .41, -9.5 + j * .41, .03, -.3 - i * .43, ['#a89f92', '#9b9285', '#b1a89a'][(i * 3 + j * 5) % 3], { ry: (hash(i + j * 9) - .5) * .06 }); });
  // the white house of two floors with its set-back wing, red foot, ledges that run round
  b.of('plaster', () => { b.box(12, 7, 4.6, -5.6, 0, -13.7, '#f1f0ea'); b.box(12.5, .95, .16, -5.4, 3.3, -11.3, '#f6f5ef'); b.box(12.5, .8, .16, -5.4, 6.7, -11.3, '#f6f5ef'); b.box(3.4, 1.6, 3.4, -1.6, 7, -14, '#f1f0ea'); b.box(12.04, .62, .06, -5.6, 0, -11.38, '#5b2a2c'); }); for (const [x, y, w, h] of [[-9.4, 4.5, 1.1, 1.2], [-7.1, 4.4, .95, 1.35], [-5, 4.4, 1.1, 1.3], [-1.3, 4.4, 1.2, 1.2]]) win(b, x, y, -11.38, w, h); win(b, -9.2, .95, -11.38, 1.7, 1.3); b.geo(new THREE.CylinderGeometry(.85, .85, .05, 18, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), '#33291f', { x: -9.2, y: 2.25, z: -11.38 }); win(b, -4.9, .95, -11.38, 1.5, 1.3); b.of('metal', () => { b.box(1.5, 2.2, .07, -1.2, .05, -11.36, '#6d7073'); b.box(.95, .6, .5, -7.1, 5.95, -11.2, '#dcdcd6'); }); b.cyl(.02, .02, 1.6, -2.4, 8.6, -14, '#8d9498'); for (const x of [-9.6, -8.3]) { b.cyl(.55, .55, 1.1, x, 7.05, -13.6, '#1d1e20', { seg: 12 }); b.cyl(.3, .2, .12, x, 8.15, -13.6, '#1d1e20', { seg: 10 }); }
  // the brick walls: a high one, then one full of the holes of its scaffold, concrete strips between
  b.of('brick', () => { b.box(5.4, 3.5, .23, 3.2, 0, -14.6, '#a8503a'); b.box(6.1, 2.55, .23, 8.9, 0, -12.4, '#b5674d'); b.box(.23, 2.55, 11.4, 11.9, 0, -6.8, '#b5674d'); b.box(.23, 3.5, 2.2, 5.85, 0, -13.5, '#a8503a'); }); b.of('cement', () => { b.box(.24, 2.6, .27, 8.6, 0, -12.4, '#aaa396'); for (const z of [-9, -5]) b.box(.27, 2.6, .24, 11.9, 0, z, '#aaa396'); }); seam(b, 6.2, 11.7, .5, 2.3, -12.27, 60); for (let i = 0; i < 60; i++) b.box(.02, .07, .1, 11.775, .4 + hash(i * 3) * 1.9, -12 + hash(i * 5.3) * 11, '#4b2b20');
  // the carpet of rubbish, thin at its edge, and tall grass gone to seed behind it
  const y = (x, z) => .05 + .12 * Math.max(0, 1 - Math.hypot((x - 3.4) / 7, (z + 3.9) / 3.4)); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const u = -1.6 + i * 2.05 + hash(i + j) * .6, v = -2.1 - j * 1.75; if (hash(i * 5 + j * 11) < .1) continue; sign.goods.lay(j > 1 || i > 4 || !i ? 'kachra2' : 'kachra', u, v, 2.8, 2.5, (a, c) => y(a, c) + .012 + (i * 5 + j * 3) % 4 * .005, hash(i * 3 + j) * TAU, 4); }
  for (let i = 0; i < 330; i++) { const a = hash(i * 1.37) * TAU, r = hash(i * 2.41) ** .6, u = 3.6 + Math.cos(a) * r * 7, v = -4 + Math.sin(a) * r * 3.3; scrap(b, u, y(u, v) + .02, v, i + 300); }
  for (let i = 0; i < 420; i++) { const u = -.4 + hash(i * 1.7) * 11.6, v = -7.4 - hash(i * 2.9) * (u < 5 ? 4.6 : 4.4), h = .3 + hash(i * 5.1) * .65; for (let k = 0; k < 3; k++) { const a = hash(i + k * 7) * TAU, e = .1 + hash(i * 3 + k) * .22; b.tri([u - .025, .03, v], [u + .025, .03, v], [u + Math.cos(a) * e, h, v + Math.sin(a) * e], ['#8a9a4a', '#a59a58', '#6f9440', '#b3a262'][(i + k) % 4]); } } weeds(b, -6.4, 11.6, -.9, -.2, .03, 90, 5); weeds(b, -11.8, -9.8, -10.8, -.3, .03, 80, 8); crown(b, 5.4, 1.5, -12, 1.3, 1.4, 0, 9, .9, 22); crown(b, 10.7, .7, -11.3, .8, .9, 0, 4, 1, 14);
  // one concrete pole at the house, a broken bamboo that leans, a thin one in front, and some twenty cables that all end at the house
  b.of('cement', () => { b.box(.2, 6.7, .2, -5.2, 0, -9.7, '#a5a094'); b.box(.2, 7.6, .2, 8.4, 0, -.35, '#9d988b'); }); b.box(1.3, .08, .08, 8.4, 7.2, -.35, '#4c463e'); b.box(1.3, .08, .08, 8.4, 6.5, -.35, '#4c463e'); const T = [-5.2, 6.4, -9.7]; rod(b, [-3.3, 0, -3.6], [-5.6, 4.6, -5.4], .07, '#7a6a52', 6); const f = bamboo(b, 5.2, -.9, 6.6, .7, 1.2, 14); rod(b, [-6.2, 0, -9.5], [-6.3, 4.2, -9.4], .05, '#4a4238', 5);
  for (let i = 0; i < 20; i++) { const B = [8.4 + (hash(i * 3) - .5) * 1.1, 6.3 + hash(i * 5) * 1, -.35 + (hash(i) - .5) * .2]; cable(b, B, [T[0], T[1] - hash(i * 7) * 1.3, T[2]], .5 + hash(i * 9) * 1.5, .011, 8); } cable(b, f, T, 1.3, .012, 8); cable(b, f, [11.6, 5.6, -.4], .5, .012); for (let k = 0; k < 3; k++) { let p = null; for (let j = 0; j <= 10; j++) { const t = j / 10 * TAU, q = [f[0] + Math.cos(t) * .22, f[1] - .4 - k * .1 + Math.sin(t) * .3, f[2] + Math.sin(t + k) * .1]; if (p) rod(b, p, q, .009, WIRE, 3); p = q; } }
  for (let k = 0; k < 5; k++) cable(b, [T[0], T[1] - .8 - k * .15, T[2]], [-8 + k * 2, 3.2, -11.3], .5 + hash(k) * .6, .01);
}
kooda.solids = [[8.4, -.35, .25, .25, 7], [-5.6, -13.7, 12, 4.7, 7], [3.2, -14.6, 5.4, .3, 3.5], [8.9, -12.4, 6.1, .3, 2.6], [11.9, -6.8, .3, 11.4, 2.6], [5.85, -13.5, .3, 2.2, 3.5], [-5.2, -9.7, .25, .25, 6], [5.2, -.9, .2, .2, 5], [-3.4, -3.7, .25, .25, 2], [-6.2, -9.5, .2, .2, 4]]; kooda.clear = [[0, -8.2, 24, 16]];

/* ---------- Shastri Nagar: the low white house with one side of bare brick, a bamboo at its corner ---------- */
export function kona(b, sign) {
  const X = .4, L = 9, D = 5, F = -2.2, Z = F - D / 2; b.of('soil', () => { b.box(12, .04, 9, 0, 0, -4.4, '#8a7a5e'); b.box(11.6, .02, 1.7, 0, .035, -1.2, '#9a896b'); });
  b.of('oldwall', () => { b.box(L, 3.35, D, X, 0, Z, '#eeebe2'); }); b.of('plaster', () => { b.box(L + .02, .5, .03, X, 0, F + .005, '#b9ae98'); b.box(L + .1, .16, .7, X, 3.2, F + .3, '#e9e6dc', { bottom: true }); b.box(L + .1, .3, .12, X, 3.35, F + .6, '#f3f1ea'); }); b.of('brick', () => { b.box(.12, 3.7, D + .1, X - L / 2 - .05, 0, Z, '#a34e38'); for (let i = 0; i < 12; i++) b.box(.24, .075 + hash(i) * .15, .3, X - L / 2, 3.7, F - .3 - i * .4, '#8d4532'); }); b.of('cement', () => { b.box(.14, .42, D + .12, X - L / 2 - .06, 0, Z, '#8d877a'); b.box(1.5, .28, .8, 3.5, 0, F + .4, '#a29c8e'); b.box(1.1, .14, .4, 3.5, 0, F + 1, '#a29c8e'); });
  b.of('wood', () => b.box(.95, 2.05, .06, 3.5, .28, F + .01, '#2b2623')); b.box(1.15, .08, .1, 3.5, 2.33, F + .02, '#8f897b'); b.of('metal', () => b.quad([2.7, 2.55, F + 1.1], [4.9, 2.55, F + 1.1], [4.9, 2.85, F + .02], [2.7, 2.85, F + .02], '#a9b0b3')); b.box(.85, 1.15, .03, 4.45, 1.2, F + .02, '#3f8fc4'); b.box(.6, .2, .035, 4.45, 1.95, F + .022, '#f2f6f8'); b.box(.35, .4, .035, 4.4, 1.4, F + .022, '#d8e8f0'); b.box(.3, .3, .12, 1.1, 1.75, F + .06, '#5a5d60'); b.box(.22, .3, .1, 2.1, 1.7, F + .05, '#d9d9d3'); b.box(.26, .3, .05, -.6, 2.1, F + .01, '#221f1c');
  b.at2(2.2, 3.55, Z, .3, () => { b.box(1.7, .05, 1, 0, .55, 0, '#26334a', { rx: .45, bottom: true }); for (const u of [-.7, .7]) { rod(b, [u, 0, -.3], [u, .75, -.35], .02, '#9aa0a3', 4); rod(b, [u, 0, .35], [u, .35, .35], .02, '#9aa0a3', 4); } });
  const T = bamboo(b, X - L / 2 - .35, F + .35, 4.7, .28, .5, 3), wall = [-.6, 2.25, F + .08]; for (let k = 0; k < 5; k++) { cable(b, T, wall, .15 + k * .12, .013, 8); cable(b, T, [X - L / 2 - 6 - k * .7, 5.2 + hash(k), 2.6 + k * .5], .35 + k * .12, .012); } cable(b, wall, [1.1, 2, F + .12], .22, .012, 5); cable(b, wall, [2.1, 1.95, F + .1], .4, .009, 6); cable(b, wall, [4.9, 2.6, F + .1], .3, .009, 6); cable(b, T, [4.8, 3.9, F + .5], .9, .009, 8);
  // the gutter that the rain has cut, rags in it, grass along the brick
  b.of('soil', () => { for (let i = 0; i < 16; i++) b.box(.5, .012, .2 + hash(i) * .16, -1 + i * .42, .055, -1 + Math.sin(i * .6) * .16, ['#5d5140', '#6a5d49'][i % 2], { ry: Math.sin(i) * .2 }); }); for (let i = 0; i < 46; i++) scrap(b, -1.4 + hash(i * 3) * 7, .06, -1.05 + (hash(i * 5) - .5) * .9, i + 911); weeds(b, -5.9, -4.3, -7, -.4, .04, 150, 3); weeds(b, 5.1, 5.9, -7, -1, .04, 40, 6); for (let i = 0; i < 14; i++) stone(b, -3 + hash(i) * 8, .05, -.6 - hash(i * 3) * .8, .04 + hash(i * 7) * .06, i);
}
kona.solids = [[.4, -4.7, 9, 5.1, 3.6], [-4.45, -1.85, .2, .2, 4.5]]; kona.floors = [[3.5, -1.8, 1.5, .8, .28, .28]]; kona.clear = [[0, -4.4, 12, 9]];

export const PLOTS = [['kooda', kooda, -322, -838, .6], ['kona', kona, -367, -960, .6]];
const wrk = o => man({ kind: 0, pant: '#4a4038', hat: 3, ...o });
export const LIFE = {
  kooda: () => crew('kooda', add => { add(-8.2, -3, 0, { ...walker('kooda', -8.2, -.6, -8.2, -10.6), look: lady() }); add(4.6, -4.4, 1.9, { y: .1, look: wrk({ kind: 0 }), move: { k: 'dig' } }); add(-1.4, .5, 2.6, { look: man({ shirt: '#cfd8dc' }), move: { k: 'talk1', every: 10 } }); add(-2.2, 1.1, -.6, { look: man() }); }),
  kona: () => crew('kona', add => { add(2.2, -1.1, .4, { look: lady(), move: { k: 'talk1', every: 9 } }); add(3, -.2, Math.PI + .4, { look: lady() }); }),
};
export const PARKED = [['hatch', 'kooda', -1.4, -9.6, Math.PI / 2], ['bike', 'kona', .2, -1.2, 1.4]];
export function spots(spot, eat, { pay, once, loaded }) {
  const back = k => at(k, 0, 0).h + Math.PI;
  spot({ ...at('kooda', 1.6, -3.4), y: .1, r: 2, label: 'Sort plastic for the scrap dealer, ₹45', when: () => !loaded(), run() { act('dig', { face: back('kooda'), len: 9.5, at: 9, must: 0, run() { if (!once('koodadig', 90)) return say('Enough for now. Come back later.'); pay(45); say(pick(['Bottles, milk bags, half a chair. ₹45.', 'Somebody throws another bag over the wall while you work. ₹45.'])); } }); } });
  spot({ ...at('kooda', 4.4, -.5), r: 1.7, label: 'Look up at the cables', run() { act('examine', { face: back('kooda'), at: 3, len: 4.2, say: pick(['You count nineteen, then lose your place. One of them goes to nobody.', 'The bamboo is rotten at the foot. The cables hold it up, not the other way round.']) }); } });
  spot({ ...at('kona', 1.4, -.7), r: 1.7, label: 'Ask about the electricity', run() { act('talk1', { face: back('kona'), at: 2.4, say: pick(['"The new pole is in the file. The bamboo is in the ground."', '"When the wind blows, one house goes dark and the next one gets our share."', '"The department gives a pole and cable now, they say. We have given the form."']) }); } });
}
