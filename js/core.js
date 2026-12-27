// The packed middle of town. The free footprints leave holes along the shopping streets that the real ones do not have,
// so the gaps are closed with invented shops, wall to wall, and the pavement gets its rows of parked motorcycles.
import { hash, clamp } from './util.js';

const CELL = 25, K = (i, j) => i * 4096 + j;
/** share of the ground that is built on, smoothed over 75 m */
export function density(W) {
  const g = new Map(); for (const b of W.buildings) { const k = K(Math.floor(b.x / CELL) + 2000, Math.floor(b.z / CELL) + 2000); g.set(k, (g.get(k) || 0) + b.w * b.d); }
  return (x, z) => { const i = Math.floor(x / CELL) + 2000, j = Math.floor(z / CELL) + 2000; let a = 0; for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) a += g.get(K(i + u, j + v)) || 0; return a / (9 * CELL * CELL); };
}
/** corners and edge middles of a box, for clearance tests */
const rim = (x, z, w, d, th) => { const c = Math.cos(th), s = Math.sin(th), o = []; for (const u of [-.5, -.17, .17, .5]) for (const v of [-.5, 0, .5]) o.push([x + u * w * c + v * d * s, z - u * w * s + v * d * c]); return o; };
const within = (b, x, z, pad) => { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.th), s = Math.sin(b.th); return Math.abs(dx * c - dz * s) < b.w / 2 + pad && Math.abs(dx * s + dz * c) < b.d / 2 + pad; };

export function fillCore(W, { along, nearestRoad, solidAt, nearBridge, inWater, segDist, lanes }) {
  const dens = W.dens = density(W), grid = new Map(), put = b => { const r = Math.hypot(b.w, b.d) / 2; for (let i = Math.floor((b.x - r) / 20); i <= Math.floor((b.x + r) / 20); i++) for (let j = Math.floor((b.z - r) / 20); j <= Math.floor((b.z + r) / 20); j++) { const k = K(i + 2000, j + 2000), L = grid.get(k); L ? L.push(b) : grid.set(k, [b]); } };
  const at = (x, z) => grid.get(K(Math.floor(x / 20) + 2000, Math.floor(z / 20) + 2000)) || []; W.buildings.forEach(put);
  const hits = (b, pad) => { for (const [x, z] of rim(b.x, b.z, b.w, b.d, b.th)) for (const o of at(x, z)) if (within(o, x, z, pad)) return true; for (const [x, z] of [[b.x, b.z]]) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const o of at(x + i * 12, z + j * 12)) if (Math.abs(o.x - x) < 14 && Math.abs(o.z - z) < 14 && rim(o.x, o.z, o.w, o.d, o.th).some(q => within(b, q[0], q[1], pad))) return true; return false; };
  const roadOk = b => rim(b.x, b.z, b.w, b.d, b.th).every(([x, z]) => { const n = nearestRoad(x, z, 0, 30, 0); return !n || n.d > n.e.w / 2 + 1.1; });
  const free = b => roadOk(b) && !hits(b, -.02) && !W.keep.some(k => Math.hypot(k.x - b.x, k.z - b.z) < k.r + 3) && rim(b.x, b.z, b.w, b.d, b.th).every(([x, z]) => !solidAt(x, z, 0, .4) && !nearBridge(x, z, 6) && !inWater(x, z) && !W.lots?.some(f => f(x, z))) && !W.rails.some(L => L.some((p, i) => i && segDist(L[i - 1], p, b.x, b.z) < 11));
  // lanes of the neighbourhoods: more houses in the gaps, then a plot wall with a gate wherever a house stands back from the lane
  const quiet = e => !e.deck && !W.galis.has(e) && !W.dual.has(e) && !W.coreRoads.has(e) && !lanes.has(e.id) && e.rank < 3;
  function homes() { for (const e of W.edges) { if (!quiet(e)) continue; const mid = along(e, e.len / 2); if (dens(mid.x, mid.z) < .115) continue; for (const side of [-1, 1]) for (let s = 1.5; s < e.len - 3;) { const seed = hash(e.id * 5.3 + s * 2.7 + side * 9); if (seed > .62) { s += 4 + seed * 7; continue; } let done = false;
    for (const w of [5 + seed * 7, 4.6]) { if (s + w > e.len - .5) continue; const a = along(e, s + w / 2), nx = Math.cos(a.h) * side, nz = -Math.sin(a.h) * side; for (const d of [10, 7, 4.8]) { const o = e.w / 2 + 1.25 + hash(seed * 77) * 2.2 + d / 2, fl = 1 + (hash(seed * 91) < .62) + (hash(seed * 37) < .16), b = { x: a.x + nx * o, z: a.z + nz * o, w, d, th: Math.atan2(-nx, -nz), fl, kind: hash(seed * 53) < .07 ? 1 : hash(seed * 59) < .12 ? 2 : 0, fh: 3.1, use: 0, part: false, fill: true }; if (!free(b)) continue; b.i = 800000 + n++; b.h = fl * 3.1 + .75; W.buildings.push(b); put(b); done = true; break; } if (done) { s += w + (hash(seed * 13) < .5 ? .15 : 1.4); break; } } if (!done) s += 1.5; } } }
  function plots() { W.plots = []; const spots = Object.values(W.sites).filter(q => q.road).map(q => q.road); for (const e of W.edges) { if (!quiet(e)) continue; const mid = along(e, e.len / 2), D = dens(mid.x, mid.z); if (D < .05) continue; const o = e.w / 2 + (e.rank > 1 ? 1.9 : 1.15);
    for (const side of [-1, 1]) { const spot = s => { const a = along(e, s), nx = Math.cos(a.h) * side, nz = -Math.sin(a.h) * side, x = a.x + nx * o, z = a.z + nz * o, r = nearestRoad(x, z, 0, 14, 0); if (!r || r.d < r.e.w / 2 + 1 || r.e !== e && r.d < r.e.w / 2 + 1.6 || W.keep.some(k => Math.hypot(k.x - x, k.z - z) < k.r + 2) || W.lots?.some(f => f(x, z)) || spots.some(q => Math.hypot(q.x - x, q.z - z) < 11) || solidAt(x, z, 0, .5) || nearBridge(x, z, 6) || inWater(x, z) || at(x, z).some(b => within(b, x, z, .35)) || W.rails.some(L => L.some((p, i) => i && segDist(L[i - 1], p, x, z) < 8))) return null;
        let home = false; for (let v = 2; v < 24 && !home; v += 2.5) { const X = x + nx * v, Z = z + nz * v; for (const b of at(X, Z)) if (within(b, X, Z, .6)) { if (b.kind === 1 && v < 6) return null; home = true; } } return home ? [x, z] : null; };
      let run = []; const flush = () => { while (run.length > 3) { const m = Math.min(run.length, 7 + (hash(e.id + run.length * 3.1 + side) * 8 | 0)), a = run[0], b = run[m - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = hash(a[0] * 1.3 + a[1] * 2.1); let bend = 0; for (let i = 1; i < m - 1; i++) bend = Math.max(bend, segDist(a, b, run[i][0], run[i][1])); if (bend < .5 && t > .1 && L > 2.5) W.plots.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, L, Math.atan2(-(b[1] - a[1]), b[0] - a[0]) + (side > 0 ? Math.PI : 0), t]); run = run.slice(m - 1 + (t < .3 ? 2 : 0)); } run = []; };
      for (let s = 2.2; s < e.len - 2; s += 1) { const q = spot(s); if (q) run.push(q); else flush(); } flush(); } } }
  const main = e => !e.deck && !W.galis.has(e) && (e.rank >= 2 || lanes.has(e.id) || W.station.includes(e)); let n = 0; W.coreRoads = new Set();
  // the road from Guru Govind Singh Chowk to Saujanya Chowk has big trees and twin lamps instead of shops (news photo, October 2025)
  const [g0, g1] = ['Guru Govind Singh Chowk', 'Saujanya Chowk'].map(n => { const c = W.cross.find(q => q[2] === n); return { x: c[0], z: c[1], y: 0 }; }), leafy = W.leafy, green = p => leafy.some((q, i) => i && segDist([leafy[i - 1].x, leafy[i - 1].z], [q.x, q.z], p.x, p.z) < 9) && Math.min(Math.hypot(p.x - g0.x, p.z - g0.z), Math.hypot(p.x - g1.x, p.z - g1.z)) > 45;
  for (const e of W.edges) {
    if (green(along(e, e.len / 2))) continue; const m = main(e); if (!m && (e.rank !== 1 || W.galis.has(e))) continue; const mid = along(e, e.len / 2), D = dens(mid.x, mid.z); const named = W.streets.some(t => t.line.some((p, i) => i && segDist(t.line[i - 1], p, mid.x, mid.z) < 7)) || e.rank === 3 && Math.hypot(mid.x - 1330, mid.z - 2200) < 230; /* Rajapur Chauraha: closed rows of shops in the photographs of June 2026 */ if (!named && D < (m ? .13 : .2)) continue; if (m) W.coreRoads.add(e);
    const set = m ? 2.7 : .95; for (const side of [-1, 1]) for (let s = 1; s < e.len - 1;) {
      let done = false; const seed = hash(e.id * 7.7 + s * 3.1 + side); for (const w of [3.7 + seed * 2.6, 3.4]) { if (s + w > e.len + 1) continue; const a = along(e, s + w / 2), nx = Math.cos(a.h) * side, nz = -Math.sin(a.h) * side;
        for (const d of [8.5, 6, 4.2]) { const o = e.w / 2 + set + d / 2, fl = m ? 1 + (hash(seed * 91) < .86) + (hash(seed * 37) < .27) : 1 + (hash(seed * 91) < .6), b = { x: a.x + nx * o, z: a.z + nz * o, w: w + .04, d, th: Math.atan2(-nx, -nz), fl, kind: m || hash(seed * 53) < .3 ? 1 : 0, fh: 3.3, use: 0, part: false, fill: true }; if (!free(b)) continue; b.i = 800000 + n++; b.h = fl * 3.3 + .75; W.buildings.push(b); put(b); done = true; break; } if (done) { s += w; break; } }
      if (!done) s += 1; }
  }
  homes(); 
  // what already faces a main street there is a shop with a floor above it; what now stands behind another shop is not on the street any more
  let shops = 0, behind = 0; for (const b of W.buildings) { if (b.part) continue; const s = Math.sin(b.th), c = Math.cos(b.th), x = b.x + b.d / 2 * s, z = b.z + b.d / 2 * c; if (!b.fill && at(x + 1.2 * s, z + 1.2 * c).some(o => o.fill && within(o, x + 1.2 * s, z + 1.2 * c, .2))) { b.hid = true; behind++; }
    const r = nearestRoad(x, z, 0, 14, 0); if (!r || !W.coreRoads.has(r.e) || b.hid || r.d > r.e.w / 2 + 8) continue; b.core = r.e.w / 2; b.gap = r.d - r.e.w / 2; if (!b.fill && b.kind !== 3) { if (b.w > 2.6) { b.kind = 1; shops++; } if (b.fl < 2 && hash(b.i * 6.1) < .8) { b.fl = 2; b.fh = Math.max(3, b.fh); b.h = 2 * b.fh + .75; } } }
  plots(); W.coreStats = { filled: n, shops, behind, roads: W.coreRoads.size, plots: W.plots.length };
}
const COL = ['#1b1d22', '#1b1d22', '#b3201b', '#24427a', '#4a4d52', '#e6e4de', '#7a1c2c'], KINDS = ['moto', 'scoot', 'crates', 'board', 'tree', 'twin'], SIZE = { moto: [.5, 1.6, 1], scoot: [.5, 1.6, 1], crates: [.7, .6, .8], board: [.7, .2, 1], tree: [.6, .6, 4], twin: [.3, .3, 6] };
/** motorcycles and shop goods on the pavement: [kind, x, z, turn, colour] */
export function yards(W, { nearestRoad, solidAt, addSolid }) {
  const clear = Object.values(W.sites).filter(s => s.road).map(s => s.road); const busy = W.streets.filter(t => /^(Main|Hospital) Road/.test(t.name)); let n = 0; for (const b of W.buildings) { if (b.core === undefined || b.gap < 1.9 || b.kind === 3) continue; const full = busy.some(t => t.line.some((p, i) => i && Math.hypot(...(([ax, az], [bx, bz]) => { const l = (bx - ax) ** 2 + (bz - az) ** 2, u = clamp(((b.x - ax) * (bx - ax) + (b.z - az) * (bz - az)) / l, 0, 1); return [b.x - ax - u * (bx - ax), b.z - az - u * (bz - az)]; })(t.line[i - 1], p)) < 14)) ? .62 : 1; const c = Math.cos(b.th), s = Math.sin(b.th), k = clamp(Math.round(b.w / 4.4), 1, 4), Y = b.yard = [];
    for (let a = 0; a < k; a++) { const w = b.w / k, u0 = (a + .5) / k * b.w - b.w / 2, put = (u, v, kind, rot, col, sw, sd, sh) => { const x = b.x + u * c + (b.d / 2 + v) * s, z = b.z - u * s + (b.d / 2 + v) * c, r = nearestRoad(x, z, 0, 20, 0); if (!r || r.d < r.e.w / 2 + .75 || clear.some(q => Math.hypot(q.x - x, q.z - z) < 7) || solidAt(x, z, 0, .25)) return; Y.push([kind, x, z, b.th + rot, col]); addSolid(x, z, sw, sd, b.th + rot, sh); n++; };
      const lean = (hash(b.i * 1.9) - .5) * .8, far = Math.min(1.75, b.gap - 1.1); for (const side of [-1, 1]) for (let u = 1.05; u < w / 2 - .15; u += .78) { const q = hash(b.i * 3.7 + a * 11 + side * 5 + u * 13) * full; /* photographs of November 2026: handle to handle */ if (q < .44) put(u0 + side * u, far, q < .28 ? 'moto' : 'scoot', lean, COL[q * 97 % COL.length | 0], .5, 1.6, 1); else if (q < .52) put(u0 + side * u, .55, 'crates', 0, null, .7, .6, .8); else if (q < .56) put(u0 + side * u, .5, 'board', (q - .54) * 14, COL[q * 197 % COL.length | 0], .7, .2, 1); } } }
  // motorcycles in a row along the station front (news photo, September 2025), outside the bus station and at the park
  W.parked = []; const rank = (k, x0, x1, z, th) => { const S = W.sites[k], c = Math.cos(S.h), q = Math.sin(S.h); for (let x = x0, i = 0; x < x1; x += .78 + (hash(x) < .16 ? 1.2 : 0), i++) { if (hash(x * 3.3) < .15) continue; const X = S.x + x * c + z * q, Z = S.z - x * q + z * c; if (!solidAt(X, Z, 0, .2)) W.parked.push([hash(x * 7) < .72 ? 'moto' : 'scoot', X, Z, S.h + th + (hash(x * 5) - .5) * .3, COL[hash(x * 9) * COL.length | 0]]); } };
  rank('station', -36.5, -29.5, 6.5, 2.7); rank('station', -14, -6.5, 6.5, 2.7); rank('station', 7, 21, 6.5, 2.7); rank('bus', 2.4, 6.4, 12.4, .3); rank('gandhi', 5, 14, 19.2, 2.9);
  W.avenue = []; let run = 0; for (let i = 1; i < W.leafy.length; i++) { const a = W.leafy[i - 1], q = W.leafy[i], l = Math.hypot(q.x - a.x, q.z - a.z) || 1, h = Math.atan2(q.x - a.x, q.z - a.z), w = (nearestRoad((a.x + q.x) / 2, (a.z + q.z) / 2, 0, 20, 0)?.e.w || 8) / 2;
    for (let s = 9 - run % 9; s < l; s += 9) { const k = Math.round((run + s) / 9); for (const side of [-1, 1]) { const x = a.x + (q.x - a.x) * s / l + Math.cos(h) * side * (w + 2.4), z = a.z + (q.z - a.z) * s / l - Math.sin(h) * side * (w + 2.4); if (!solidAt(x, z, 0, .8) && !W.lots?.some(f => f(x, z)) && !(nearestRoad(x, z, 0, 20, 0)?.d < w + 1.2)) W.avenue.push(['tree', x, z, k * 1.7, null]); } } run += l; }
  W.coreStats.yard = n;
}

/** the work above takes seconds, so it is done once by tools/bake_core.mjs and stored in data/core.json */
export function packCore(W) {
  const R = (v, k) => Math.round(v * k), road = b => b.core === undefined ? [] : [R(b.core, 10), R(b.gap, 10)];
  return { fill: W.buildings.filter(b => b.fill).map(b => [R(b.x, 100), R(b.z, 100), R(b.w, 100), R(b.d, 10), R(b.th, 1000), b.fl, b.kind, ...road(b)]), old: W.buildings.filter(b => !b.fill && b.o !== undefined && (b.hid || b.core !== undefined)).map(b => [b.o, b.hid ? 1 : 0, b.fl, b.kind, R(b.fh, 10), ...road(b)]),
    roads: [...W.coreRoads].map(e => e.id), plots: W.plots.map(([x, z, L, th, t]) => [R(x, 10), R(z, 10), R(L, 10), R(th, 1000), R(t, 100)]), yard: [...W.buildings.flatMap(b => b.yard || []), ...W.parked, ...W.avenue].map(([k, x, z, t, c]) => [KINDS.indexOf(k), R(x, 10), R(z, 10), R(t, 100), COL.indexOf(c)]) };
}
export function loadCore(W, D) {
  W.plots = D.plots.map(([x, z, L, th, t]) => [x / 10, z / 10, L / 10, th / 1000, t / 100]);
  W.coreRoads = new Set(D.roads.map(i => W.edges[i])); const road = (b, c, g) => { if (c !== undefined) { b.core = c / 10; b.gap = g / 10; } }, old = new Map(W.buildings.map(b => [b.o, b]));
  for (const [o, hid, fl, kind, fh, c, g] of D.old) { const b = old.get(o); if (!b) continue; if (hid) b.hid = true; b.fl = fl; b.kind = kind; b.fh = fh / 10; b.h = fl * b.fh + .75; road(b, c, g); }
  D.fill.forEach(([x, z, w, d, th, fl, kind, c, g], n) => { const b = { x: x / 100, z: z / 100, w: w / 100, d: d / 10, th: th / 1000, fl, kind, fh: 3.3, use: 0, part: false, fill: true, i: 800000 + n, h: fl * 3.3 + .75 }; road(b, c, g); W.buildings.push(b); });
}
/** the stored things on the pavement, handed to `put` for the part of town they stand in */
export function loadYards(D, addSolid, put) { for (const [k, x, z, t, c] of D.yard) { const n = KINDS[k], [w, d, h] = SIZE[n]; addSolid(x / 10, z / 10, w, d, t / 100, h); put(x / 10, z / 10, [n, x / 10, z / 10, t / 100, COL[c]]); } }
