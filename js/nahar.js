// The city canal and the roads on its two banks (Nahar Patri), 5.7 km from the Gola Road end past Awas Vikas and Don Bosco to the south east.
// The course is what lies between the two bank roads of the open map, see tools/canal.py. The looks follow news photographs of 2026: a lined
// channel 5 to 6 feet deep with sloping concrete sides, dark still water, grass and rubbish on narrow verges, short concrete posts with grey
// heads, low brick culverts with cement coping. Where each post and tree stands is a guess. The canal is a real ditch: you can fall into it.
import * as THREE from 'three';
import { hash, clamp, rng } from './util.js';

export const DEEP = 1.5, SURFACE = -.86; const cell = 20, grid = new Map(), key = (i, j) => (i + 400) * 4096 + j + 400;
export const N = { pts: [], bridges: [], ditches: [], road: () => false };
const smoothT = g => { const f = g / 2 - 2.75; return Math.min(f - Math.max(1, f * .36), 3.3); }, run = t => Math.min(1.25, t * .52);

/** line: [x, z, distance between the middles of the two bank roads]; roads that cross it, and railway lines */
export function setCanal(map, edges, rails) {
  N.pts = []; N.bridges = []; N.ditches = []; grid.clear(); if (!map.canal) return; const L = map.canal.line.map(p => [...p]);
  for (const [a, b, put] of [[L[1], L[0], 'unshift'], [L[L.length - 2], L[L.length - 1], 'push']]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = (b[0] - a[0]) / l, v = (b[1] - a[1]) / l; for (let i = 1; i < 40; i++) L[put]([b[0] + u * i * 10, b[1] + v * i * 10, b[2]]); } // on into the fields beyond the map
  let s = 0; N.pts = L.map(([x, z, g], i) => { if (i) s += Math.hypot(x - L[i - 1][0], z - L[i - 1][1]); const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = smoothT(g); return { x, z, s, t, f: g / 2 - 2.75, r: run(t), nx: (b[1] - a[1]) / l, nz: -(b[0] - a[0]) / l }; });
  N.pts.forEach((p, i) => { if (!i) return; const a = N.pts[i - 1], seen = new Set(); for (const q of [a, p]) for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) seen.add(key(Math.floor(q.x / cell) + u, Math.floor(q.z / cell) + v)); for (const k of seen) { if (!grid.has(k)) grid.set(k, []); grid.get(k).push(i - 1); } });
  const bank = new Set([...map.canal.left, ...map.canal.right]), across = (pts, w, rail) => { for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], b = pts[k], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz); if (l < .5) continue; const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), z0 = Math.min(a.z, b.z), z1 = Math.max(a.z, b.z);
    for (let i = 1; i < N.pts.length; i++) { const p = N.pts[i - 1], q = N.pts[i]; if (Math.max(p.x, q.x) < x0 || Math.min(p.x, q.x) > x1 || Math.max(p.z, q.z) < z0 || Math.min(p.z, q.z) > z1) continue; const ex = q.x - p.x, ez = q.z - p.z, D = dx * ez - dz * ex; if (Math.abs(D) < 1e-6) continue; const t = ((p.x - a.x) * ez - (p.z - a.z) * ex) / D, u = ((p.x - a.x) * dz - (p.z - a.z) * dx) / D; if (t < 0 || t > 1 || u < 0 || u > 1) continue; const x = a.x + dx * t, z = a.z + dz * t, sin = Math.abs(D) / l / Math.hypot(ex, ez); if (!N.bridges.some(o => Math.hypot(o.x - x, o.z - z) < 3)) N.bridges.push({ x, z, ux: dx / l, uz: dz / l, w: w / 2 + (rail ? .6 : 1.5), L: (p.t + .5) / Math.max(.45, sin), i: i - 1, rail }); } } };
  const [bx0, bx1, bz0, bz1] = [Math.min(...L.map(p => p[0])), Math.max(...L.map(p => p[0])), Math.min(...L.map(p => p[1])), Math.max(...L.map(p => p[1]))];
  for (const e of edges) if (!bank.has(e.id) && !e.deck && e.pts.some(p => p.x > bx0 && p.x < bx1 && p.z > bz0 && p.z < bz1)) across(e.pts, e.w); for (const r of rails) across(r.map(([x, z]) => ({ x, z })), 4.4, true);
}
/** the side walls of a culvert end where the bank roads begin, also when the road crosses at a slant: [side, middle, length] */
function sideWalls(b) { const o = []; for (const s of [-1, 1]) { let lo = 9, hi = -9; for (let u = -b.L; u <= b.L; u += .25) { const q = canalAt(b.x + b.ux * u + b.uz * s * (b.w - .16), b.z + b.uz * u - b.ux * s * (b.w - .16)); if (q && q.d < q.f - .15) { lo = Math.min(lo, u); hi = Math.max(hi, u); } } if (hi - lo > 1) o.push([s, (lo + hi) / 2, hi - lo]); } return o; }
/** the nearest point of the middle line within reach: distance, side, and the shape of the channel there */
export function canalAt(x, z) { const L = grid.get(key(Math.floor(x / cell), Math.floor(z / cell))); if (!L) return null; let r = null; for (const i of L) { const a = N.pts[i], b = N.pts[i + 1], dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz || 1, k = clamp(((x - a.x) * dx + (z - a.z) * dz) / l, 0, 1), px = x - a.x - dx * k, pz = z - a.z - dz * k, d = Math.hypot(px, pz); if (!r || d < r.d) r = { d, i, k, side: px * dz - pz * dx > 0 ? 1 : -1, t: a.t + (b.t - a.t) * k, f: a.f + (b.f - a.f) * k, r: a.r + (b.r - a.r) * k }; } return r; }
const onBridge = (x, z, pad = 0) => N.bridges.some(b => { const dx = x - b.x, dz = z - b.z; return Math.abs(dx * b.uz - dz * b.ux) < b.w + pad && Math.abs(dx * b.ux + dz * b.uz) < b.L + 1; });
/** an open drain with upright walls, cut out of the ground in front of a place: from x0 to x1 along the road, middle line z, width, depth, water level */
export function addDitch(s, [x0, x1, z, w, deep, wet]) { const c = Math.cos(s.h), q = Math.sin(s.h), X = (x0 + x1) / 2; N.ditches.push({ x: s.x + X * c + z * q, z: s.z - X * q + z * c, c, q, l: (x1 - x0) / 2, w: w / 2, deep, wet }); }
export const ditchAt = (x, z, pad = 0) => N.ditches.find(d => { const dx = x - d.x, dz = z - d.z; return Math.abs(dx * d.c - dz * d.q) < d.l + pad && Math.abs(dx * d.q + dz * d.c) < d.w + pad; });
const corners = d => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [d.x + u * d.l * d.c + v * d.w * d.q, d.z - u * d.l * d.q + v * d.w * d.c]);
/** outlines of all openings in the ground */
export const openings = () => [...(N.pts.length ? [outline()] : []), ...N.ditches.map(corners)];
/** ground height, 0 or below */
export function canalFloor(x, z) { const u = ditchAt(x, z); if (u) return -u.deep; const q = canalAt(x, z); if (!q || q.d >= q.t || onBridge(x, z)) return 0; return -DEEP * clamp((q.t - q.d) / q.r, 0, 1); }
export const inCanal = (x, z, pad = 0) => { if (ditchAt(x, z, pad)) return true; const q = canalAt(x, z); return !!q && q.d < q.t - .4 + pad && !onBridge(x, z); };
/** the strip between the two roads */
export const onStrip = (x, z, pad = 0) => { const q = canalAt(x, z); return !!q && q.d < q.f + pad; };
export const byCanal = p => { const q = canalAt(p.x, p.z); return !!q && q.d < q.f + 6; };
/** outline of the opening in the ground */
export const outline = () => [...N.pts.map(p => [p.x + p.nx * p.t, p.z + p.nz * p.t]), ...[...N.pts].reverse().map(p => [p.x - p.nx * p.t, p.z - p.nz * p.t])];
/** posts, culvert walls and trees: [x, z, w, d, turn, top, underside] */
export function guardsOf(taken) {
  const out = []; N.posts = []; N.trees = [];
  N.pts.forEach((p, i) => { if (i < 41 || i > N.pts.length - 41) return; for (const sd of [-1, 1]) { const g = i * 2 + (sd > 0), o = p.f - .38, x = p.x + p.nx * sd * o, z = p.z + p.nz * sd * o; if (onBridge(x, z, 2) || taken(x, z)) continue; if ((i + (sd > 0 ? 1 : 0)) % 3 === 0 && hash(g) < .84) { N.posts.push([x, z, i, (hash(g * 3) - .5) * .12]); out.push([x, z, .3, .3, 0, .8]); } else if (hash(g * 7.7) < (p.f > 3.9 ? .3 : .16)) { N.trees.push([x - p.nx * sd * .5, z - p.nz * sd * .5, i, .75 + hash(g * 5) * .7]); out.push([x - p.nx * sd * .5, z - p.nz * sd * .5, .45, .45, 0, 4]); } } });
  for (const b of N.bridges) { const th = Math.atan2(b.ux, b.uz); b.walls = b.rail ? [] : sideWalls(b); for (const [s, m, l] of b.walls) out.push([b.x + b.ux * m + b.uz * s * (b.w - .16), b.z + b.uz * m - b.ux * s * (b.w - .16), .32, l, th, .62]); out.push([b.x, b.z, b.w * 2, b.L * 2, th, -.45]); }
  return out;
}

const MUD = ['#7d6b4c', '#8a7654', '#6f6044'], GR = ['#5f8a34', '#6f9a3c', '#527a30', '#7c9444', '#486c2c', '#8a9450'], CEM = ['#b8ad92', '#a89d82', '#c0b69c', '#9a907a'];
const MADAR = ['#8fae6a', '#7d9f58', '#a3bd7e', '#6d8f4a'], RAG = ['#e8e6e0', '#d9d4c4', '#2b2b30', '#cfe0ea', '#c8372f', '#e8b530', '#3f78b0', '#d95a8a', '#7a5a3a'];
const LUSH = ['#66793f', '#727f47', '#5c6f3a', '#7d8450', '#6a7743', '#8a8757', '#576a38'], BANK = ['#9a8a68', '#8a7654', '#a89876'];
const mid = (a, b, k) => k <= 0 ? a : k >= 1 ? b : ({ x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, nx: a.nx + (b.nx - a.nx) * k, nz: a.nz + (b.nz - a.nz) * k, t: a.t + (b.t - a.t) * k, f: a.f + (b.f - a.f) * k, r: a.r + (b.r - a.r) * k });
/** smooth chance along the bank, 0 to 1 */
const noise = (m, s, len) => { const u = m / len, i = Math.floor(u), k = u - i, e = k * k * (3 - 2 * k), H = q => hash(q * 3.17 + s * 11.3 + len); return H(i) + (H(i + 1) - H(i)) * e; };
/** the pieces of the canal that lie in one square of the city */
export function canalPieces(x0, z0, x1, z1) { const o = []; for (let i = 0; i < N.pts.length - 1; i++) { const a = N.pts[i], b = N.pts[i + 1], x = (a.x + b.x) / 2, z = (a.z + b.z) / 2; if (x >= x0 && x < x1 && z >= z0 && z < z1) o.push(i); } return o; }
const at = (p, o, y) => [p.x + p.nx * o, y, p.z + p.nz * o];
/** channel, verges, culverts, posts */
export function drawCanal(p, I, leafyTree) {
  p.at(0, 0, 0); const has = new Set(I);
  // Pieces of about two metres. After the news photograph of March 2026: green right up to the road, a lip that has crumbled away, pale lining that shows
  // only here and there between slips of earth and tufts of grass, a wet dark foot.
  for (const i of I) { const A0 = N.pts[i], B0 = N.pts[i + 1], n = Math.max(1, Math.round(Math.hypot(B0.x - A0.x, B0.z - A0.z) / 2)); for (let k = 0; k < n; k++) { const P0 = mid(A0, B0, k / n), P1 = mid(A0, B0, (k + 1) / n), g = i * 5 + k; for (const s of [-1, 1]) {
      const J = (e, r) => (k + e === n ? hash((i + 1) * 5 * 1.31 + s * 7.7 + r * 3.9) : hash((g + e) * 1.31 + s * 7.7 + r * 3.9)) - .5;
      const Q = (r0, r1, m, c) => { const A = at(P0, s * r0[0](P0, J(0, r0[2])), r0[1](J(0, r0[2]))), B = at(P1, s * r0[0](P1, J(1, r0[2])), r0[1](J(1, r0[2]))), C = at(P1, s * r1[0](P1, J(1, r1[2])), r1[1](J(1, r1[2]))), D = at(P0, s * r1[0](P0, J(0, r1[2])), r1[1](J(0, r1[2]))); p.of(m, () => s > 0 ? p.quad(A, B, C, D, c) : p.quad(B, A, D, C, c)); };
      const lined = noise(i * 10 + k * 2, s, 26) > .42, thin = noise(i * 10 + k * 2, s + 5, 9), v = hash(g * 5.3 + s), w = hash(g * 2.9 + s), worn = thin < .24;
      const R = [[q => q.f + .1, () => .03, 0], [(q, u) => q.t + (q.f - q.t) * (.62 + u * .3), u => .07 + u * .05, 1], [(q, u) => q.t + .3 + u * .3, u => .05 + u * .06, 2], [q => q.t - .02, () => -.03, 3], [(q, u) => q.t - q.r * (.26 + u * .2), u => -DEEP * (.26 + u * .3), 4], [(q, u) => q.t - q.r * (.5 + u * .14), u => -DEEP * (.5 + u * .06), 5], [q => q.t - q.r, () => -DEEP, 6]];
      const green = () => LUSH[(noise(i * 10 + k * 2, s + 9, 7) * 6.9 | 0) % LUSH.length];
      Q(R[0], R[1], worn ? 'soil' : 'grass', worn ? MUD[(v * 3) | 0] : green()); Q(R[1], R[2], v < .1 ? 'soil' : 'grass', v < .1 ? MUD[1] : green()); Q(R[2], R[3], w < .5 ? 'soil' : 'grass', w < .5 ? MUD[g % 3] : green());
      const base = lined ? CEM[(i * 3 + (s > 0)) % 4] : BANK[(i + (s > 0)) % 3], m = lined ? 'cement' : 'soil'; Q(R[3], R[4], m, base); Q(R[4], R[5], m, base); Q(R[5], R[6], 'cement', '#4f4b3c');
      // grass that hangs over the lip in tongues of uneven length, in slips of earth down to the water
      const deep = (lined ? .16 : .42) + thin * (lined ? .4 : .5), T = 5, S = (u, y) => { const a = at(mid(P0, P1, u), 0, 0), q = mid(P0, P1, u), o = s * (q.t - q.r * y + .02); return [a[0] + q.nx * o, -DEEP * y + .035, a[2] + q.nz * o]; }, D = u => Math.min(.56, deep * (.25 + 1.1 * hash((g * T + u) * 2.71 + s * 5.1)));
      p.of('grass', () => { for (let u = 0; u < T; u++) { const c = LUSH[(hash(g * T + u + s) * 97 | 0) % LUSH.length], A = S(u / T, -.03), B = S((u + 1) / T, -.03), C = S((u + 1) / T, D(u + 1)), E = S(u / T, D(u)), M = S((u + .5) / T, (D(u) + D(u + 1)) / 2 * (.5 + hash(g + u * 1.9 + s) * 1.1)); if (s > 0) { p.tri(A, B, M, c); p.tri(B, C, M, c); p.tri(A, M, E, c); } else { p.tri(B, A, M, c); p.tri(C, B, M, c); p.tri(M, A, E, c); } } });
    } } }
  for (const [x, z, i, t] of N.posts || []) if (has.has(i)) { p.at(x, 0, z, i); p.of('cement', () => { p.box(.21, .62, .21, 0, 0, 0, '#d8d4c6', { tx: .92, tz: .92, sz: t }); p.box(.2, .15, .2, 0, .62, t, '#7f7b70'); }); }
  for (const [x, z, i, k] of N.trees || []) if (has.has(i)) { p.at(0, 0, 0); leafyTree(p, x, 0, z, 3.1 * k, 2.6 * k, i % 3 ? 0 : 1, i * 1.7, .8 + hash(i) * .3); }
  for (const b of N.bridges) if (has.has(b.i)) { p.at(b.x, 0, b.z, Math.atan2(b.ux, b.uz)); const L = b.L * 2, w = b.w; p.of('cement', () => { p.box(w * 2, .42, L, 0, -.46, 0, '#8f897b', { bottom: true }); });
      p.of('brick', () => { for (const z of L > 7 ? [-L * .17, L * .17] : [0]) p.box(w * 2 - .1, 1.1, .42, 0, -DEEP, z, '#8a4f3a'); });
      for (const [s, m, l] of b.walls || []) { const x = s * (w - .16); p.of(b.i % 2 ? 'brick' : 'cement', () => p.box(.28, .5, l, x, 0, m, b.i % 2 ? '#a2563f' : '#b9b09a')); p.of('cement', () => { p.box(.38, .11, l + .06, x, .5, m, '#c2baa6', { bottom: true }); for (const e of [-1, 1]) p.box(.46, .72, .5, x, 0, m + e * (l / 2 - .2), '#c9c1ad'); }); for (const e of [-1, 1]) p.box(.02, .3, .5, x - s * .24, .3, m + e * (l / 2 - .2), '#e2b52c'); } }
}
/** tall weeds, rubbish and lilies, only near you */
export function drawWeeds(put, I) {
  for (const i of I) { const a = N.pts[i], b = N.pts[i + 1], thick = hash(Math.floor(i / 3) * 5.3), busy = N.bridges.some(q => Math.hypot(q.x - a.x, q.z - a.z) < 22) ? N.road : () => false; for (let k = 0; k < 104; k++) { const H = hash(i * 53.7 + k * 1.93), u = hash(i * 7.1 + k * 3.7), s = k % 2 ? 1 : -1, x = a.x + (b.x - a.x) * u, z = a.z + (b.z - a.z) * u, w = a.f - a.t, low = H < .3, o = s * (low ? a.t - a.r * 1.3 * H : a.t + .1 + (w - .15) * hash(k * 9.1 + i)), X = x + a.nx * o, Z = z + a.nz * o, y = low ? -DEEP * 1.3 * H : .04; if (onBridge(X, Z, .3) || busy(X, Z)) continue; const p = put(X, Z); p.at(0, 0, 0);
      if (k % 9 === 5) { const r = .04 + hash(k + i) * .1, y1 = y + .04; p.quad([X - r, y1, Z], [X, y1 + .04, Z - r], [X + r, y1, Z], [X, y1 + .02, Z + r], RAG[(H * 977 | 0) % 9]); continue; }
      // a low plant: leaves that lean out from the middle, taller where the bank is overgrown
      const rich = thick > .4 && H > .55, t = (rich ? .26 : .1) + thick * .3 * hash(k * 3.3 + i), n = rich ? 11 : 6; for (let q = 0; q < n; q++) { const f = H * 9 + q * 2.4, h = t * (.5 + hash(q * 3.1 + k) * .7), r = t * (.35 + hash(q * 1.7 + k) * .75), e = rich ? .05 + t * .09 : .028, c = Math.cos(f), v = Math.sin(f), mx = X + c * r * .5, mz = Z + v * r * .5, col = GR[(H * 911 + q | 0) % 6]; p.tri([X, y, Z], [mx - v * e, y + h * .75, mz + c * e], [mx + v * e, y + h * .75, mz - c * e], col); p.tri([mx + v * e, y + h * .75, mz - c * e], [mx - v * e, y + h * .75, mz + c * e], [X + c * r, y + h * (rich ? .8 : 1.1), Z + v * r], col); } }
    // stretches that nobody clears: broad pale leaves of madar on the banks, a jam of white plastic across the water (news photograph of the mohalla Nahar Patri)
    if (thick > .55) for (let k = 0; k < 7; k++) { const H = hash(i * 13.3 + k * 4.1), u = hash(i * 3.7 + k * 5.9), s = k % 2 ? 1 : -1, w = a.f - a.t, o = s * (a.t + .1 + (w - .5) * hash(k * 3.1 + i) - (H < .4 ? .5 : 0)), X = a.x + (b.x - a.x) * u + a.nx * o, Z = a.z + (b.z - a.z) * u + a.nz * o, y0 = H < .4 ? -.35 : .03; if (H > .85 || onBridge(X, Z, .8) || busy(X, Z)) continue; const p = put(X, Z); p.at(0, 0, 0);
      for (let m = 0; m < 4; m++) { const A = H * 9 + m * 1.6, lean = .16 + hash(k + m * 3) * .3, T = .55 + hash(i + m * 7 + k) * .7; for (let q = 0; q < 6; q++) { const t = (q + 1) / 6, cx = X + Math.cos(A) * lean * t, cz = Z + Math.sin(A) * lean * t, cy = y0 + T * t, L = .2 + .1 * hash(q + m * 5), col = MADAR[(q + m + k) % 4]; for (const e of [0, Math.PI]) { const f = A + q * 1.57 + e, c = Math.cos(f), v = Math.sin(f), g = L * .36, P = [cx, cy, cz], M1 = [cx + c * L * .5 - v * g, cy + .07, cz + v * L * .5 + c * g], M2 = [cx + c * L * .5 + v * g, cy + .07, cz + v * L * .5 - c * g], E = [cx + c * L, cy + .02, cz + v * L]; p.quad(P, M2, E, M1, col); p.quad(P, M1, E, M2, col); } } } }
    if (thick > .8 && i % 3 === 1) for (let k = 0; k < 210; k++) { const H = hash(i * 17 + k * 2.3), u = .5 + (hash(i + k * 1.9) - .5) * .34, o = (hash(k * 7.7 + i) - .5) * 1.9 * (a.t - a.r * .55), X = a.x + (b.x - a.x) * u + a.nx * o, Z = a.z + (b.z - a.z) * u + a.nz * o, r = .07 + H * .16, y = SURFACE + .02 + hash(k * 3.9) * .14, t = hash(k * 5.1) * 3; if (onBridge(X, Z)) continue; const p = put(X, Z); p.at(0, 0, 0); const c = Math.cos(t) * r, v = Math.sin(t) * r; p.quad([X - c, y, Z - v], [X + v, y + .04, Z - c], [X + c, y + .01, Z + v], [X - v, y + .05, Z + c], H < .72 ? ['#f1f0ea', '#e4e2da', '#f8f7f3'][k % 3] : RAG[k % 9]); }
    for (let k = 0; k < 5; k++) { const H = hash(i * 31 + k * 7), u = hash(i + k * 2.9), o = (hash(k * 5 + i * 2.3) - .5) * 1.7 * (a.t - a.r * .6), X = a.x + (b.x - a.x) * u + a.nx * o, Z = a.z + (b.z - a.z) * u + a.nz * o, r = .05 + H * .1; const p = put(X, Z); p.at(0, 0, 0); p.quad([X - r, SURFACE + .015, Z], [X, SURFACE + .02, Z - r], [X + r, SURFACE + .015, Z], [X, SURFACE + .02, Z + r], k < 2 ? '#5d7a3a' : RAG[(H * 977 | 0) % 9]); } }
}
/** still, dark water that takes the colour of the sky where you look along it */
const wms = []; export function waterMesh(I, uniforms) {
  if (!I.length) return null; const pos = [], nor = [], idx = []; for (const i of I) for (const p of [N.pts[i], N.pts[i + 1]]) { const w = p.t - p.r * (SURFACE / -DEEP), n = pos.length / 3; pos.push(...at(p, w, SURFACE), ...at(p, -w, SURFACE)); nor.push(0, 1, 0, 0, 1, 0); if (p === N.pts[i + 1]) idx.push(n - 2, n, n - 1, n - 1, n, n + 1); }
  return still(pos, nor, idx);
}
/** the water of all open drains */
export function ditchWater() {
  const pos = [], nor = [], idx = []; for (const d of N.ditches) { const n = pos.length / 3; for (const [x, z] of corners(d)) { pos.push(x, d.wet, z); nor.push(0, 1, 0); } idx.push(n, n + 2, n + 1, n, n + 3, n + 2); } return pos.length ? still(pos, nor, idx, 1) : null;
}
function still(pos, nor, idx, foul = 0) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  let wm = wms[foul]; if (!wm) { wm = wms[foul] = new THREE.MeshPhongMaterial({ color: foul ? '#14160f' : '#3a3e2e', shininess: 60, specular: 0x55564e, side: THREE.DoubleSide }); wm.customProgramCacheKey = () => 'still' + foul; wm.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <opaque_fragment>', `vec3 e=normalize(cameraPosition-vP); float k=pow(1.-clamp(e.y,0.,1.),${foul ? '2.2' : '1.3'}); float r=sin(vP.x*1.9+vP.z*.7)*sin(vP.z*2.3-vP.x*.4); vec3 sky=vec3(.6,.66,.7); float q=sin(vP.x*.21+vP.z*.13)*sin(vP.z*.27-vP.x*.09)+.45*sin(vP.x*.83-vP.z*.61); q=smoothstep(-.7,.6,q); // houses and trees standing in the water
\n#ifdef USE_FOG\nsky=fogColor*${foul ? '1.' : '.5'}*vec3(.95,1.,.9);\n#endif\noutgoingLight=mix(outgoingLight,mix(${foul ? 'vec3(.17,.19,.13)' : 'vec3(.085,.1,.06)'},sky*(.8+.06*r),.25+.75*q),k*${foul ? .42 : .85});\n#include <opaque_fragment>`); }; }
  const m = new THREE.Mesh(g, wm); m.receiveShadow = true; return m;
}
