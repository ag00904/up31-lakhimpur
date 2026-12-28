import * as NO from './number.js';
import { PLACES } from './places.js';
import * as NH from './nahar.js';
import { bosco } from './campus.js';
import { mandi, MANDI, WALL } from './mandi.js';
import { lrp, gandhi } from './civic.js';
import { bus, FIXED as GROUND } from './adda.js';
import { FIXED as MAIDAN } from './maidan.js';
import { FIXED as GALIYAN } from './nal.js';
import { place as atGate } from './aspatal.js';
import { FIXED as UTSAV } from './utsav.js';
import { PLOTS as BHAWAN } from './vikas.js';
import { PLOTS as SEVA, FIXED as TANKS } from './ashram.js';
import { PLOTS as ROADSIDE } from './sadak.js';
import { PLOTS as STATE, FIXED as WORKS } from './sarkar.js';
import { PLOTS as MARKETS, FIXED as STALLS, LAMPED, lampPost, himast } from './bazar.js';
import { ggs, citycenter, gicpark, saujanya, divider, median, compound, gicgate, mela, bhui } from './chowks.js';
import { kalamdawat, ashok, tyreshop, kooda, chakbandi } from './mohalla.js';
import { sethghat, muktidham, melamart, schoolgate, lrpsign } from './riverside.js';
import { aryacorner } from './khudai.js';
import { leafyTree, leafMesh } from './trees.js';
import { dress, plotWall, LOD, ageOf } from './detail.js';
import * as THREE from 'three';
import { Batch, fxMaterial, uniforms, hash, rng, clamp, canvas, TAU } from './util.js';
import { bridgePiece, flyoverPiece } from './streets.js';
import { overhead } from './bheed.js';
import { crossings } from './chhutti.js';
import { kindOf } from './pul.js';
import { MANDIR, bhuigate } from './mandirs.js';
import { masjid, arcade, kachehri } from './masjid.js';
import { idgahMasjid } from './namaz.js';
import { fair } from './mela.js';
import { dharamshala, ashirwad, bank, imli, sabzi, stall, tehsilRow } from './mainroad.js';
import { solidify } from './solid.js';
import { GALI, galiDress, phatak, cornerHouse } from './raniganj.js';
import { galiHomes, banyan } from './ghar.js';
import { facade, pickHomes, stairRoom } from './makaan.js';
import { material as chhaap } from './chhaap.js';
import { goodsTexture, brickTexture, goodsOn, brickOn, patch } from './goods.js';
import { FRONT, FRONT_COLS, FRONT_ROWS, frontAtlas } from './fronts.js';
import * as GD from './gaddha.js';
import * as KH from './khuli.js';
import { sarafa, hoardings, outside, signalAt } from './sarafa.js';
import { melaRoad } from './melaroad.js';
import { stationRoad } from './stationroad.js';
import { garhiRoad } from './garhi.js';
import { nighasanRoad } from './nighasan.js';
import * as GL from './gali.js';
import { paniMesh, riverMaterial, wetBank } from './geela.js';
import { chaiStall, CHAI_SOLIDS } from './aangan.js';
import { golaRoad } from './gola.js';
import { gates } from './phatak.js';
import { naurangRoad } from './naurang.js';
import { guruRoad } from './guru.js';
import { jailRoad } from './jailroad.js';
import { sitapurRoad } from './sitapur.js';
import { arjunRoad, PLOTS as DRAINS } from './arjun.js';
import { rajapurRoad, under } from './rajapur.js';
import { busRoad, hedge, schoolwall } from './busroad.js';
import { STATION, BUS, VIDYA, KHERI, RAJAPUR, GOLA } from './chaurai.js';
import { widths, trimFronts, turnFronts } from './chaurai.js';
import { PLOTS, WET, SURF, COAT } from './basti.js';
import * as KC from './kachcha.js';
import { cafe } from './patri.js';
import * as SAAMAN from './saaman.js';
import { PLOTS as LANES } from './galiyan.js';
import { PLOTS as OFFICES, FIXED } from './bhavan.js';
import { PLOTS as WOMEN } from './mahila.js';
import { PLOTS as PRISON } from './jail.js';
import { TEMPLES, bhuiyamata } from './dham.js';
import { pumpYard, millYard } from './jagah.js';
import * as TX from './textures.js';
import { localBoards, hangLocal, hangAlong, alongLine, drawBoard } from './dukaan.js';
import { MAT, GRAIN, GRAIN_N, grain, grainTexture, grainUniforms } from './grain.js';
import { fillCore, yards, loadCore, loadYards } from './core.js';
export const CH = 200, FLOOR = 3.2;
const V = THREE.Vector3;
export const W = { nodes: [], edges: [], adj: [], solids: new Map(), marks: {}, bounds: null, scene: null, chunks: new Map(), sites: {}, view: 420 };
const key = (i, j) => i * 4096 + j, cell = 20, ecell = 50, egrid = new Map();
const put = (map, k, v) => { const a = map.get(k); a ? a.push(v) : map.set(k, [v]); };

/* ---------- solids: oriented boxes in a hash grid ---------- */
export function addSolid(x, z, w, d, th, h, b = -9) { // th = three.js rotation.y, h = top, b = underside
  const s = { b, x, z, hw: w / 2, hd: d / 2, c: Math.cos(th), s: Math.sin(th), h }; const r = Math.hypot(w, d) / 2;
  for (let i = Math.floor((x - r) / cell); i <= Math.floor((x + r) / cell); i++) for (let j = Math.floor((z - r) / cell); j <= Math.floor((z + r) / cell); j++) put(W.solids, key(i + 2000, j + 2000), s);
  return s;
}
const local = (s, x, z) => { const dx = x - s.x, dz = z - s.z; return [dx * s.c - dz * s.s, dx * s.s + dz * s.c]; };
/** push a circle out of every solid; returns null or the {nx,nz,depth} of the deepest contact and moves p */
export function pushOut(p, r, y = 0) {
  if (y < -10 && W.room) return roomPush(p, r, y); let hit = null;
  for (let n = 0; n < 2; n++) {
    const i0 = Math.floor((p.x - r) / cell), i1 = Math.floor((p.x + r) / cell), j0 = Math.floor((p.z - r) / cell), j1 = Math.floor((p.z + r) / cell);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const L = W.solids.get(key(i + 2000, j + 2000)); if (!L) continue;
      for (const s of L) {
        if (y > s.h - .02 || y + 1.7 < s.b) continue; const [a, b] = local(s, p.x, p.z); if (Math.abs(a) > s.hw + r || Math.abs(b) > s.hd + r) continue;
        let na, nb, d; const qa = clamp(a, -s.hw, s.hw), qb = clamp(b, -s.hd, s.hd);
        if (qa === a && qb === b) { const ea = s.hw - Math.abs(a), eb = s.hd - Math.abs(b); if (ea < eb) { na = Math.sign(a) || 1; nb = 0; d = ea + r; } else { na = 0; nb = Math.sign(b) || 1; d = eb + r; } }
        else { const l = Math.hypot(a - qa, b - qb); if (l >= r) continue; na = (a - qa) / l; nb = (b - qb) / l; d = r - l; }
        const nx = na * s.c + nb * s.s, nz = -na * s.s + nb * s.c; p.x += nx * d; p.z += nz * d; if (!hit || d > hit.depth) hit = { nx, nz, depth: d };
      }
    }
  }
  return hit;
}
/** inside a room below ground only its own walls and furniture count: W.room = { x, z, h, y, c, s, boxes } */
const inRoom = (x, z) => { const r = W.room, dx = x - r.x, dz = z - r.z; return [dx * r.c - dz * r.s, dx * r.s + dz * r.c]; };
function roomPush(p, r, y) { const [a, b] = inRoom(p.x, p.z); let u = a, v = b, hit = false; for (const [x, z, w, d, h] of W.room.boxes) { if (y - W.room.y > h - .02) continue; const A = u - x, B = v - z, qa = clamp(A, -w / 2, w / 2), qb = clamp(B, -d / 2, d / 2), l = Math.hypot(A - qa, B - qb); if (l >= r) continue; hit = true; if (l > 1e-5) { u += (A - qa) / l * (r - l); v += (B - qb) / l * (r - l); } else { const ea = w / 2 - Math.abs(A), eb = d / 2 - Math.abs(B); if (ea < eb) u += (Math.sign(A) || 1) * (ea + r); else v += (Math.sign(B) || 1) * (eb + r); } } if (!hit) return null; const { c, s } = W.room; p.x = W.room.x + u * c + v * s; p.z = W.room.z - u * s + v * c; return { nx: 0, nz: 0, depth: 0 }; }
export function solidAt(x, z, y = 0, pad = 0) { if (y < -10 && W.room) { const [a, b] = inRoom(x, z); return W.room.boxes.find(q => y - W.room.y < q[4] && Math.abs(a - q[0]) < q[2] / 2 + pad && Math.abs(b - q[1]) < q[3] / 2 + pad) || null; } const L = W.solids.get(key(Math.floor(x / cell) + 2000, Math.floor(z / cell) + 2000)); if (L) for (const s of L) if (y < s.h && y >= s.b) { const [a, b] = local(s, x, z); if (Math.abs(a) < s.hw + pad && Math.abs(b) < s.hd + pad) return s; } return null; }
export const lineClear = (a, b, y = 1.5) => { y += Math.min(a.y || 0, b.y || 0); const l = Math.hypot(a.x - b.x, a.z - b.z), n = Math.ceil(l / 2.5); for (let i = 1; i < n; i++) if (solidAt(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n, y)) return false; return true; };

/* ---------- roads with a height: the railway overbridge and the three flyovers of the highway ---------- */
export const BR = { e: null, w: 8.4, half: 5.1, top: 7, ramp: 150 }, DECKS = [BR];
const ease = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));
/** height of the road surface at arc length s of edge e */
export const lift = (e, s) => e?.deck ? e.deck.top * Math.min(ease((s - 14) / e.deck.ramp), ease((e.len - 14 - s) / e.deck.ramp)) : 0;
const airy = (s, e = BR.e) => lift(e, s) > 4.4; // open below, with piers; lower down the ramp stands on earth between walls
function bridgeAt(x, z) { // nearest point of a raised road: arc length, distance, side and which one it is
  let r = null; for (const deck of DECKS) { const e = deck.e; if (!e || x < deck.x0 || x > deck.x1 || z < deck.z0 || z > deck.z1) continue;
    for (let k = 0; k < e.pts.length - 1; k++) { const a = e.pts[k], b = e.pts[k + 1], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, t = clamp(((x - a.x) * dx + (z - a.z) * dz) / (l * l), 0, 1), px = x - a.x - dx * t, pz = z - a.z - dz * t, d = Math.hypot(px, pz); if (!r || d < r.d) r = { d, s: e.cum[k] + l * t, l, ux: dz / l, uz: -dx / l, side: px * dz - pz * dx < 0 ? -1 : 1, deck }; } }
  return r;
}
const box2 = d => { for (const k of ['x', 'z']) { d[k + 0] = Math.min(...d.e.pts.map(p => p[k])) - 30; d[k + 1] = Math.max(...d.e.pts.map(p => p[k])) + 30; } };
const nearBridge = (x, z, r) => { const q = bridgeAt(x, z); return !!q && q.d < r; };
/** ground height for something now at height y: the deck if it is on it, else 0 */
export function floorAt(x, z, y = 0) { if (y < -10 && W.room) return W.room.y; let f = 0; for (const p of PLATES) { const dx = x - p.x, dz = z - p.z; if (dx * dx + dz * dz > p.R) continue; const a = dx * p.c - dz * p.s, b = dx * p.s + dz * p.c; if (Math.abs(a) > p.hw || Math.abs(b) > p.hd) continue; const H = p.h0 + (p.h1 - p.h0) * (p.ax ? .5 - a / p.hw / 2 : .5 - b / p.hd / 2); if (H - .65 <= y && H > f) f = H; } f = Math.max(f, deckAt(x, z, y)); return f > 0 ? f : NH.canalFloor(x, z); }
const PLATES = []; // raised floors, steps and stairs of the landmarks
function deckAt(x, z, y) { const q = bridgeAt(x, z); if (!q || q.d > q.deck.half + .2) return 0; const H = lift(q.deck.e, q.s); return H - 1.3 <= y ? H : 0; }
/** underside of the deck above a point, or Infinity */
export function ceilAt(x, z, y = 0) { if (y < -10 && W.room) return W.room.y + 3.2; const q = bridgeAt(x, z); if (!q || q.d > q.deck.half + .6) return Infinity; const H = lift(q.deck.e, q.s); return H - 1.3 > y ? H - 1.3 : Infinity; }

/* ---------- road graph ---------- */
/** y: leave out for any road, or give a height to get only roads on that level */
export function nearestRoad(x, z, minRank = 0, max = 400, y) {
  let best = null, bd = max; const I = Math.floor(x / ecell), J = Math.floor(z / ecell);
  for (let ring = 0; ring * ecell - ecell < bd && ring < 9; ring++) for (let i = I - ring; i <= I + ring; i++) for (let j = J - ring; j <= J + ring; j++) {
    if (Math.max(Math.abs(i - I), Math.abs(j - J)) !== ring) continue; const L = egrid.get(key(i + 2000, j + 2000)); if (!L) continue;
    for (const [e, k] of L) { if (e.rank < minRank) continue; const a = e.pts[k], b = e.pts[k + 1], dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1, t = clamp(((x - a.x) * dx + (z - a.z) * dz) / l2, 0, 1), px = a.x + dx * t, pz = a.z + dz * t, d = Math.hypot(px - x, pz - z); if (d < bd) { const up = lift(e, e.cum[k] + Math.sqrt(l2) * t); if (y !== undefined && Math.abs(up - y) > 2.6) continue; bd = d; best = { e, y: up, x: px, z: pz, d, s: e.cum[k] + Math.sqrt(l2) * t, h: Math.atan2(dx, dz) }; } }
  }
  return best;
}
export function along(e, s) { // point and heading at arc length s
  let k = 0; const n = e.pts.length - 2; while (k < n && e.cum[k + 1] < s) k++;
  const a = e.pts[k], b = e.pts[k + 1], l = e.cum[k + 1] - e.cum[k] || 1, t = clamp((s - e.cum[k]) / l, 0, 1); return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, h: Math.atan2(b.x - a.x, b.z - a.z) };
}
/** A* between two world points over the street graph; returns [{x,z}] */
/** a lane that a compound was built across: not a way through */
const shut = e => { if (!W.guardMs) return false; if (e.shut === undefined) { e.shut = false; if (!e.deck && e.rank < 3 && !W.dual.has(e)) for (let s = 3; s < e.len - 3 && !e.shut; s += 3) { const a = along(e, s); e.shut = solidAt(a.x, a.z, 0, .8); } } return e.shut; };
/** a short way over open ground with nothing standing in it */
function straight(p, q) { const l = Math.hypot(q.x - p.x, q.z - p.z), y = p.y || 0; if (l > 75 || Math.abs(y - (q.y || 0)) > 1 || y < -5) return false; for (let s = 1; s < l - 2; s += 1) if (solidAt(p.x + (q.x - p.x) * s / l, p.z + (q.z - p.z) * s / l, y + .2, .7)) return false; return true; }
export function route(from, to) {
  const S = W.sites?.station, court = p => { if (!S?.road || Math.abs(p.y || 0) > 3) return p; const dx = p.x - S.x, dz = p.z - S.z, f = dx * Math.sin(S.h) + dz * Math.cos(S.h), l = dx * Math.cos(S.h) - dz * Math.sin(S.h); return f > 2 && f < 48 && Math.abs(l) < 48 ? { x: -4.2, z: -292.8, y: 0 } : p; }; /* the forecourt opens to Station Road, although the lane behind the station is nearer */ if (straight(from, to)) return [{ x: from.x, z: from.z }, { x: to.x, z: to.z }]; const a = court(from), b = court(to), A = nearestRoad(a.x, a.z, 0, 400, a.y), B = nearestRoad(b.x, b.z, 0, 400, b.y); if (!A || !B) return null;
  const leg = (e, a, b) => { const q = e.pts.filter((_, i) => e.cum[i] > Math.min(a, b) && e.cum[i] < Math.max(a, b)); return a > b ? q.reverse() : q; }, end0 = { x: A.x, z: A.z }, end1 = { x: B.x, z: B.z }; // bends of an edge between two arc lengths
  if (A.e === B.e) return [end0, ...leg(A.e, A.s, B.s), end1];
  const N = W.nodes, g = new Map(), prev = new Map(), done = new Set(), heap = [], H = n => Math.hypot(N[n].x - to.x, N[n].z - to.z) * .8;
  const push = (f, n) => { let i = heap.length; heap.push([f, n]); while (i) { const p = i - 1 >> 1; if (heap[p][0] <= heap[i][0]) break;[heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (; ;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break;[heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return t; };
  g.set(A.e.u, A.s); g.set(A.e.v, Math.min(g.get(A.e.v) ?? 1e9, A.e.len - A.s)); push(g.get(A.e.u) + H(A.e.u), A.e.u); push(g.get(A.e.v) + H(A.e.v), A.e.v);
  let end = -1, total = Infinity; while (heap.length) {
    const [f, n] = pop(); if (f >= total) break; if (done.has(n)) continue; done.add(n); for (const [m, l] of [[B.e.u, B.s], [B.e.v, B.e.len - B.s]]) if (n === m && g.get(n) + l * .8 < total) { total = g.get(n) + l * .8; end = n; }
    for (const e of W.adj[n]) { const m = e.u === n ? e.v : e.u, c = g.get(n) + e.len * (e.rank >= 3 ? .8 : e.w < 5 ? 1.9 : e.rank < 1 ? 1.6 : 1) * (shut(e) ? 30 : 1); if (c < (g.get(m) ?? 1e9)) { g.set(m, c); prev.set(m, [n, e]); push(c + H(m), m); } }
  }
  if (end < 0) return null; const out = [end1, ...leg(B.e, B.s, end === B.e.u ? 0 : B.e.len)]; let n = end;
  while (prev.has(n)) { const [p, e] = prev.get(n), q = e.u === n ? e.pts : [...e.pts].reverse(); for (const a of q) out.push(a); n = p; }
  out.push({ x: N[n].x, z: N[n].z }, ...leg(A.e, n === A.e.u ? 0 : A.e.len, A.s), end0); return keepLeft(out.reverse());
}
/** on the divided road the way runs along the left carriageway, not along the divider */
function keepLeft(L) {
  if (!W.dual?.size) return L; const o = [L[0]]; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], l = Math.hypot(b.x - a.x, b.z - a.z), n = l > .5 && nearestRoad((a.x + b.x) / 2, (a.z + b.z) / 2, 2, 4, 0); if (!n || !W.dual.has(n.e)) { o.push(b); continue; } const q = n.e.w * .255, ox = (b.z - a.z) / l * q, oz = -(b.x - a.x) / l * q; o.push({ x: a.x + ox, z: a.z + oz }, { x: b.x + ox, z: b.z + oz }); if (i === L.length - 1) o.push(b); } return o;
}
/** crossings by name: pins from the open places data, or worked out from streets that the news names together (see README) */
export const CROSS = [[-81, -545, 'Sankata Devi Chauraha'], [250, -313, 'Sadar Chauraha'], [481, -528, 'Arya Kanya Chauraha'], [78, -136, 'Hiralal Dharamshala Chauraha'], [606, 249, 'Guru Govind Singh Chowk'], [848, 784, 'Saujanya Chowk'], [-524, 1148, 'LRP Chauraha'], [703, -827, 'Imli Chauraha'], [1137, -605, 'Kalam Dawat Chauraha'], [1227, -870, 'Hidayat Nagar Chauraha'], [1732, -273, 'Naurangabad Chauraha'], [-1495, 216, 'Chhauch Chauraha'], [1347, 2176, 'Rajapur Chauraha'], [9, -1316, 'Mela Maidan Chauraha']];
function snapCross() { for (const c of CROSS) { let b = null, bd = 90; W.nodes.forEach((n, i) => { const big = W.adj[i].filter(e => e.rank >= 2).length, d = Math.hypot(n.x - c[0], n.z - c[1]) + (W.adj[i].length < 3 ? 60 : 0) + (big < 3 ? 25 : 0); if (d < bd) { bd = d; b = n; } }); if (b) { c[0] = b.x; c[1] = b.z; } } W.cross = CROSS; }
/** streets whose surface the news photographs show: see SURF in basti.js */
function coatRoads() { const seen = new Set(); W.adj.forEach(a => a.forEach(e => { if (seen.has(e) || e.rank < 1 || e.deck) return; seen.add(e); if (e.bank) e.coat = COAT.cc; if (e.lined && e.lined !== 5) e.coat = e.lined === 6 ? COAT.four : e.lined === 4 ? COAT.dust : e.lined >= 2 ? COAT.bazar : COAT.lined; const m = along(e, e.len / 2); for (const [k, r, L, low = 2] of SURF) if (e.rank >= low && !e.lined && L.some((p, i) => i && segDist(L[i - 1], p, m.x, m.z) < r)) e.coat = COAT[k]; })); }
/** the road between Guru Govind Singh Chowk and Saujanya Chowk is divided, two lanes each way (news photo, October 2025) */
function widenAvenue() { const [a, b] = ['Guru Govind Singh Chowk', 'Saujanya Chowk'].map(n => { const c = CROSS.find(q => q[2] === n); return { x: c[0], z: c[1], y: 0 }; }); W.leafy = route(a, b); W.dual = new Set(); for (let i = 1; i < W.leafy.length; i++) { const p = W.leafy[i - 1], q = W.leafy[i]; if (Math.hypot(q.x - p.x, q.z - p.z) < 1) continue; const n = nearestRoad((p.x + q.x) / 2, (p.z + q.z) / 2, 2, 5, 0); if (n && !n.e.w2 && !n.e.bank) W.dual.add(n.e); }
  for (const e of W.dual) { const m = along(e, e.len / 2); if (Math.min(Math.hypot(m.x - a.x, m.z - a.z), Math.hypot(m.x - b.x, m.z - b.z)) < 24) W.dual.delete(e); else e.w = 11.4; }
  // the road that comes down from Gandhi Vidyalaya has a low divider with a hedge (news photo, July 2026)
  for (let i = 1; i < VIDYA.length; i++) { const p = VIDYA[i - 1], q = VIDYA[i], n = nearestRoad((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 2, 5, 0); if (n && !n.e.deck) { n.e.w = 11.4; n.e.hedge = true; n.e.lined = 5; W.dual.add(n.e); } }
  // from the Rajapur crossing to the canal bridge the road was widened from 7 to 14 m with a divider down the middle (news, March 2026)
  const R = route({ x: 1324, z: 2160, y: 0 }, { x: 1155, z: 1384, y: 0 }); for (let i = 1; i < R.length; i++) { const p = R[i - 1], q = R[i]; if (Math.hypot(q.x - p.x, q.z - p.z) < 1) continue; const n = nearestRoad((p.x + q.x) / 2, (p.z + q.z) / 2, 2, 5, 0); if (n && !n.e.deck && !n.e.bank && !W.dual.has(n.e)) { n.e.w = 14; n.e.plain = true; n.e.lined = 6; W.dual.add(n.e); } } }
export const inPoly = (P, x, z) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r; };
export const inWater = (x, z) => NH.inCanal(x, z) || W.water.some(w => x > w.x0 && x < w.x1 && z > w.z0 && z < w.z1 && inPoly(w.p, x, z));

/* ---------- loading ---------- */
export async function loadWorld(scene, opt, progress) {
  W.scene = scene; W.view = opt.view; W.low = opt.low; const get = async (n, a, b) => { const r = await fetch(`data/${n}.json`); if (!r.ok) throw Error(n + ' ' + r.status); const j = await r.json(); progress(b); return j; };
  const [map, B, trees, names, streets, boards, lanes, core] = await Promise.all([get('map', 0, .2), get('buildings', .2, .5), get('trees', .5, .55), get('names', .55, .56), get('streets', .56, .57), get('boards', .56, .57), get('widths', .56, .57), globalThis.BAKE_CORE ? null : get('core', .57, .58)]);
  const [x0, z0, x1, z1] = map.bounds; W.bounds = { x0, z0, x1, z1 }; W.map = map;
  W.nodes = map.nodes.map(([x, z]) => ({ x: x / 10, z: z / 10 })); W.adj = W.nodes.map(() => []);
  const moved = layBridge(map);
  for (const [u, v, rank, w, m, wide = w / 10] of map.edges) {
    const pts = [W.nodes[u]]; for (let i = 0; i < m.length; i += 2) { const q = { x: m[i] / 10, z: m[i + 1] / 10 }; pts.push(W.edges.length === BR.i ? q : moved(q)); } pts.push(W.nodes[v]);
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
    const e = { id: W.edges.length, u, v, rank, w: wide, pts, cum, len: cum[cum.length - 1] }; W.edges.push(e); W.adj[u].push(e); if (u !== v) W.adj[v].push(e);
    for (let k = 0; k < pts.length - 1; k++) { const a = pts[k], b = pts[k + 1], n = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / 25) || 1, seen = new Set(); for (let i = 0; i <= n; i++) { const q = key(Math.floor((a.x + (b.x - a.x) * i / n) / ecell) + 2000, Math.floor((a.z + (b.z - a.z) * i / n) / ecell) + 2000); if (!seen.has(q)) { seen.add(q); put(egrid, q, [e, k]); } } }
  }
  for (const i of [...map.canal?.left || [], ...map.canal?.right || []]) W.edges[i].bank = true;
  BR.e = W.edges[BR.i]; BR.e.deck = BR; for (const d of map.decks) { const D = { name: d.name, e: W.edges[d.edge], w: 11, half: d.half, top: d.top, ramp: 190, under: W.edges[d.under], lanes: new Set(d.lanes) }; D.e.deck = D; box2(D); DECKS.push(D); }
  // Raniganj gali runs on straight from Station Road through its gate to Sankata Devi road: two pieces of the open map taken as one lane
  { const at = (x, z) => W.nodes.reduce((p, n, i) => Math.hypot(n.x - x, n.z - z) < Math.hypot(W.nodes[p].x - x, W.nodes[p].z - z) ? i : p, 0), A = at(99, -292), M = at(123, -314), Z = at(130, -398), leg = (u, v) => W.edges.find(e => e.u === u && e.v === v || e.u === v && e.v === u), run = (e, u) => e.u === u ? e.pts : [...e.pts].reverse(), g = leg(A, M), h = leg(M, Z), pts = [...run(g, A), ...run(h, M).slice(1)], cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z)); W.galis = new Set([g, h]); W.gali = { id: g.id, u: A, v: Z, rank: 1, w: 4.4, walk: 1.35, pts, cum, len: cum[cum.length - 1] }; for (const e of W.galis) { e.w = 4.4; e.walk = 1.35; }
    W.station = [leg(at(47, -171), at(25, -222)), leg(at(25, -222), A)].filter(Boolean); for (const e of W.station) e.w = 6.6; }
  snapCross(); widenAvenue(); widths(W, boards.streets, lanes, segDist); coatRoads(); W.water = map.water.map(p => ({ p, x0: Math.min(...p.map(a => a[0])), x1: Math.max(...p.map(a => a[0])), z0: Math.min(...p.map(a => a[1])), z1: Math.max(...p.map(a => a[1])) }));
  W.rails = map.rails.filter(r => r.length > 1 && Math.hypot(r[0][0] - r[r.length - 1][0], r[0][1] - r[r.length - 1][1]) > 30);
  NH.setCanal(map, W.edges, W.rails);
  W.buildings = B.map(([x, z, w, d, a, fl, kind, fh, use = 0, back = 0], i) => ({ x: x / 10, z: z / 10, w: w / 10, d: d / 10, th: -a * Math.PI / 1800, fl, kind, fh: fh / 10, use, part: back > 0, o: i, i: i - back, h: fl * fh / 10 + .75 })); // storeys and heights are measured estimates
  W.turned = turnFronts(W, boards.streets, segDist); W.trimmed = trimFronts(W, segDist); W.streets = streets; W.pinned = streets.flatMap(s => s.shops); W.names = [...W.pinned, ...names]; for (const n of W.names) if (/^(Hotel Ashirwad|New Om Sweets|Swad Restaurant|Heera Lal Dharamshalas?)/.test(n[2])) { n[0] = n[1] = 1e6; } W.galiNames = W.names.length; for (const [t, , k] of GALI) W.names.push([1e6, 1e6, t, k]); W.boards = boards; W.rows = TX.NAME_ROWS; W.cell = {}; for (let i = 0; i < GALI.length; i++) W.cell[W.galiNames + i] = i; W.cell[W.names.findIndex(n => /^Surendra Mohan/.test(n[2]))] = GALI.length; for (const st of boards.streets) { st.first = W.names.length; for (const [t, k] of st.shops) W.names.push([1e6, 1e6, t, k]); } clearBridge(); setBack(); materials(opt); await landmarks(opt); (W.lots ||= []).push((x, z) => NH.onStrip(x, z, .3)); const near = { along, nearestRoad, solidAt, nearBridge, inWater, segDist, route, lanes: new Set(DECKS.flatMap(d => [...d.lanes])) }; if (core) loadCore(W, core); else fillCore(W, near); { const t = turnFronts(W, boards.streets, segDist); W.turned = W.turned.map((v, i) => v + t[i]); } hangNames(); khaprail(); finishBoards(opt); { const b = W.buildings.find(b => Math.max(b.w, b.d) > 55 && Math.hypot(b.x - 106, b.z + 183) < 14); if (b) W.placeLater({ x: b.x + Math.sin(b.th) * b.d / 2, z: b.z + Math.cos(b.th) * b.d / 2, h: b.th, r: 30 }, (q, sign) => { q.framed = true; tehsilRow(q, sign, b.w, b.fh + .35, b.h); }); } progress(.7);
  GD.rate(W, segDist);
  KC.pickLanes(W, COAT.kach, e => W.coreRoads.has(e) || W.galis.has(e));
  for (const b of W.buildings) addSolid(b.x, b.z, b.w, b.d, b.th, b.h); for (const [x, z, L, th] of W.plots) addSolid(x, z, L, .3, th, 1.7); pickHomes(W, { nearestRoad, solidAt }); { const built = new Set(); for (const b of W.buildings) built.add(Math.floor(b.x / 25) * 4096 + Math.floor(b.z / 25)); W.drained = e => { const m = along(e, e.len / 2); let n = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) n += built.has((Math.floor(m.x / 25) + i) * 4096 + Math.floor(m.z / 25) + j); return n > 4; }; } if (!core) yards(W, { nearestRoad, solidAt, addSolid });
  if (!W.noGuard) guards();
  ground(map, trees); progress(.85);
  // sort static content into chunks
  const C = (x, z) => { const k = key(Math.floor((x - x0) / CH), Math.floor((z - z0) / CH)); let c = W.chunks.get(k); if (!c) { const i = k / 4096 | 0, j = k % 4096; W.chunks.set(k, c = { x: x0 + (i + .5) * CH, z: z0 + (j + .5) * CH, b: [], e: [], t: [], f: [], tw: [], y: [], w: [], n: [], group: null }); } return c; };
  if (core) loadYards(core, addSolid, (x, z, o) => C(x, z).y.push(o)); else for (const b of W.buildings) if (b.yard) C(b.x, b.z).y.push(...b.yard);
  SAAMAN.plan(W, { solidAt, addSolid, fronts, typeOf: shopType });
  W.outside = outside({ place: W.placeLater, nearestRoad, solidAt, addSolid });
{ const kit = { place: W.placeLater, nearestRoad, solidAt, addSolid, avoid: Object.values(W.sites).map(s => s.road).filter(Boolean) };
    W.mela = melaRoad({ ...kit, trade: tradeAt, line: W.boards.streets.find(s => s.name === 'Mela Road').line }); W.stand = stationRoad({ ...kit, line: STATION }); W.wait = busRoad({ ...kit, line: BUS, noses: W.noses }); W.garhi = garhiRoad(kit); overhead(kit); crossings(kit);
    { const line = W.boards.streets.find(s => s.name === 'Nighasan Road').line; W.nighAt = { x: 5, z: -1317 }; W.nigh = nighasanRoad({ ...kit, line, names: W.nameAt }); W.nighEdge = melaRoad({ ...kit, trade: tradeAt, line, red: true }); }
    W.sitapur = sitapurRoad({ ...kit, trade: tradeAt, line: W.boards.streets.find(s => s.name === 'Sitapur Road').line }); (W.keepers ||= []).push(...W.sitapur.keep);
    W.naurang = naurangRoad({ ...kit, trade: tradeAt, line: W.boards.streets.find(s => s.name.startsWith('Naurangabad Road')).line });
    W.guru = guruRoad({ ...kit, trade: tradeAt }); gates(kit); W.jailRoad = jailRoad({ ...kit, lots: W.lots }); W.gola = golaRoad({ ...kit, trade: tradeAt, line: GOLA }); (W.keepers ||= []).push(...W.gola.keep);
    W.arjun = arjunRoad({ ...kit, line: W.boards.streets.find(s => s.name.startsWith('Seth Ghat Road')).line });
    W.kheri = rajapurRoad({ ...kit, line: RAJAPUR, near: KHERI, trade: tradeAt }); W.kheri.cars.push(...DECKS.flatMap(d => d.waiting || [])); }
  NH.N.pts.forEach((a, i) => { const b = NH.N.pts[i + 1]; if (b) C((a.x + b.x) / 2, (a.z + b.z) / 2).n.push(i); }); for (const b of W.buildings) C(b.x, b.z).b.push(b); for (const q of W.plots) C(q[0], q[1]).w.push(q); for (const e of W.edges) { const m = along(e, e.len / 2); C(m.x, m.z).e.push(e); }
  for (const [x, z, t] of trees) { const X = x / 10, Z = z / 10; if (W.keep.some(k => Math.hypot(k.x - X, k.z - Z) < k.r) || W.lots?.some(f => f(X, Z)) || nearBridge(X, Z, 8.5) || (q => q && W.dual.has(q.e))(nearestRoad(X, Z, 2, 6.6, 0))) continue; C(X, Z).t.push([X, Z, t]); addSolid(X, Z, .7, .7, 0, 4); }
  { const t0 = performance.now(); const bad = (x, z, r) => inRoadway(x, z, r > .1 ? -.2 : -.45) || r > 0 && (nearBridge(x, z, 8) || NH.onStrip(x, z, .5) || W.keep.some(k => Math.hypot(k.x - x, k.z - z) < k.r) || W.lots?.some(f => f(x, z)) || inWater(x, z)); const sh = new Set(), cell = (x, z) => Math.round(x / 3) * 8192 + Math.round(z / 3); for (const b of W.buildings) if (b.kind === 1) { const c = Math.cos(b.th), s = Math.sin(b.th); for (let u = -b.w / 2; u <= b.w / 2; u += 2) for (const q of [0, 2]) sh.add(cell(b.x + u * c + (b.d / 2 + q) * s, b.z - u * s + (b.d / 2 + q) * c)); } W.saman = GL.furnish({ edges: W.edges.filter(e => !W.galis.has(e)), along, solidAt, addSolid, bad, trade: (x, z) => sh.has(cell(x, z)), tree: (x, z) => { C(x, z).t.push([x, z, 0]); addSolid(x, z, .5, .5, 0, 4); } }); W.samanMs = performance.now() - t0; }
  const wet = f => { for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (inWater(f[0] + i / 4 * f[2], f[1] + j / 4 * f[3])) return true; return false; }; for (const f of map.fields) if (!wet(f) && !W.lots?.some(q => { for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (q(f[0] + i / 6 * f[2], f[1] + j / 6 * f[3])) return true; return false; }) && !W.keep.some(k => Math.hypot(k.x - f[0], k.z - f[1]) < k.r + 24)) C(f[0], f[1]).f.push(f); for (const t of map.towers) { C(...t).tw.push(t); addSolid(t[0], t[1], 5, 5, 0, 20); }
}
/** poles and handcarts of the streets, worked out once so that they can be drawn and also stop you; then every hand-built place gets its missing walls */
/** is this spot on the carriageway of any road? */
const inRoadway = (x, z, pad = 0) => { const r = nearestRoad(x, z, 0, 14, 0); return !!r && r.d < r.e.w / 2 + pad; }; NH.N.road = (x, z) => inRoadway(x, z, .05);
/** height of a flight of steps or a ramp at this spot, if there is one */
const rampAt = (x, z) => { let f = null; for (const p of PLATES) { if (Math.abs(p.h1 - p.h0) < .1) continue; const dx = x - p.x, dz = z - p.z; if (dx * dx + dz * dz > p.R) continue; const a = dx * p.c - dz * p.s, b = dx * p.s + dz * p.c; if (Math.abs(a) > p.hw || Math.abs(b) > p.hd) continue; f = Math.max(f ?? -9, p.h0 + (p.h1 - p.h0) * (p.ax ? .5 - a / p.hw / 2 : .5 - b / p.hd / 2)); } return f; };
function guards() {
  const T0 = performance.now(), later = []; for (const e of W.edges) { if (e.deck) continue; if ((e.rank >= 2 || e.kach || hash(e.id) < .5) && !W.galis.has(e)) { e.poles = []; for (let s = 9; s < e.len - 4; s += e.kach ? KC.STEP : 34) { const a = along(e, s); if (nearBridge(a.x + Math.cos(a.h) * 5, a.z - Math.sin(a.h) * 5, 9)) a.h += Math.PI; /* beside a flyover the poles stand on the far side */ else if (NH.onStrip(a.x + Math.cos(a.h) * (e.w / 2 + 1), a.z - Math.sin(a.h) * (e.w / 2 + 1))) a.h += Math.PI; /* and never on the canal bank */ const x = a.x + Math.cos(a.h) * (e.w / 2 + 1), z = a.z - Math.sin(a.h) * (e.w / 2 + 1); if (solidAt(x, z, 0, .2) || inRoadway(x, z, .15) || nearBridge(x, z, 6.5) || Math.hypot(x - W.sites.nahar.x, z - W.sites.nahar.z) < 7) { e.poles.push(null); continue; } e.poles.push({ x, z, h: a.h }); later.push([x, z, .3, .3, a.h, 7]); } }
    if (e.rank >= 2) { e.carts = []; for (let s = 14; s < e.len - 6; s += 23) { const k = hash(e.id * 3.7 + s); if (k > .3) continue; const a = along(e, s), sd = k < .15 ? 1 : -1, x = a.x + Math.cos(a.h) * sd * (e.w / 2 + 1.3), z = a.z - Math.sin(a.h) * sd * (e.w / 2 + 1.3); if (solidAt(x, z, 0, 1) || inRoadway(x, z, .7) || nearBridge(x, z, 7) || NH.onStrip(x, z, .5)) continue; e.carts.push([x, z, a.h + Math.PI / 2, .8 + k]); later.push([x, z, 1.7, 1, a.h + Math.PI / 2, 1.1]); } } }
  for (const [b, s] of W.models) { const L = [0]; for (const p of PLATES) if (Math.hypot(p.x - s.x, p.z - s.z) < (s.r || 20) + 25) for (const h of [p.h0, p.h1]) if (!L.some(q => Math.abs(q - h) < .25)) L.push(h); W.guards = (W.guards || 0) + solidify(b, { x: s.x, z: s.z, h: s.h }, L.slice(0, 15), { floorAt, solidAt, rampAt, addSolid: (x, z, ...r) => { if (!inRoadway(x, z, -.05)) addSolid(x, z, ...r); } }); }
  later.push(...NH.guardsOf((x, z) => inRoadway(x, z, .1) || nearBridge(x, z, 9))); for (const q of later) addSolid(...q); W.models = null; W.guardMs = performance.now() - T0;
}
/** Find the bridge in the map and move the service lanes beside it clear of its walls. Returns the shift for the points of a road. */
function layBridge(map) {
  let i = -1, L = 0; map.edges.forEach(([u, v, rank], k) => { const a = W.nodes[u], b = W.nodes[v]; if (rank === 5 && Math.min(Math.hypot(a.x + 4, a.z + 293), Math.hypot(b.x + 4, b.z + 293)) < 4 && Math.max(Math.hypot(a.x + 4, a.z + 293), Math.hypot(b.x + 4, b.z + 293)) > L) { L = Math.max(Math.hypot(a.x + 4, a.z + 293), Math.hypot(b.x + 4, b.z + 293)); i = k; } });
  BR.i = i; const E = map.edges[i], [u, v, , , m] = E; E[5] = BR.w; const pts = [W.nodes[u]]; for (let k = 0; k < m.length; k += 2) pts.push({ x: m[k] / 10, z: m[k + 1] / 10 }); pts.push(W.nodes[v]); const cum = [0]; for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k].x - pts[k - 1].x, pts[k].z - pts[k - 1].z));
  BR.e = { pts, cum, len: cum[cum.length - 1], deck: BR }; box2(BR);
  const LANE = 6.4, off = BR.half + .4 + LANE / 2 + .5, near = (x, z) => { const q = bridgeAt(x, z); return q && q.d < off + .3 && q.s > 6 && q.s < BR.e.len - 6; };
  const moved = p => { const q = bridgeAt(p.x, p.z); if (!q || q.d >= off || q.s < 6 || q.s > BR.e.len - 6) return p; const f = q.side * (off - q.d); return { x: p.x + q.ux * f, z: p.z + q.uz * f }; };
  map.edges.forEach((e, k) => { if (k === i) return; let n = 0; const P = [W.nodes[e[0]]]; for (let j = 0; j < e[4].length; j += 2) P.push({ x: e[4][j] / 10, z: e[4][j + 1] / 10 }); P.push(W.nodes[e[1]]); for (let j = 1; j < P.length; j++) for (let t = 0; t <= 1; t += .1) if (near(P[j - 1].x + (P[j].x - P[j - 1].x) * t, P[j - 1].z + (P[j].z - P[j - 1].z) * t)) n++; if (n > 6) { const D = []; for (let j = 1; j < P.length; j++) { const a = P[j - 1], c = P[j], N = Math.ceil(Math.hypot(a.x - c.x, a.z - c.z) / 6) || 1; for (let t = 1; t <= N; t++) if (t < N || j < P.length - 1) D.push((a.x + (c.x - a.x) * t / N) * 10, (a.z + (c.z - a.z) * t / N) * 10); } e[4] = D; e[5] = Math.min(e[3] / 10, LANE); BR.lanes = (BR.lanes || new Set()).add(k); } });
  W.nodes.forEach((p, k) => { if (k !== u && k !== v) Object.assign(p, moved(p)); }); return moved;
}
/** Along a road that was widened, a house whose corner is in the way is set back a little; one that stands well inside is gone. */
function setBack() {
  const L = [...W.dual].filter(e => e.plain || e.hedge); W.buildings = W.buildings.filter(b => { let need = 0, nx = 0, nz = 0; for (const e of L) for (let k = 1; k < e.pts.length; k++) { const a = e.pts[k - 1], c = e.pts[k], R = Math.hypot(b.w, b.d) / 2 + 9; if (b.x < Math.min(a.x, c.x) - R || b.x > Math.max(a.x, c.x) + R || b.z < Math.min(a.z, c.z) - R || b.z > Math.max(a.z, c.z) + R) continue; const l = Math.hypot(c.x - a.x, c.z - a.z) || 1, ux = (c.z - a.z) / l, uz = -(c.x - a.x) / l, side = Math.sign((b.x - a.x) * ux + (b.z - a.z) * uz) || 1, C = Math.cos(b.th), Q = Math.sin(b.th);
      for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1], [0, -1], [1, 0], [-1, 0]]) { const x = b.x + i * b.w / 2 * C + j * b.d / 2 * Q, z = b.z - i * b.w / 2 * Q + j * b.d / 2 * C, t = ((x - a.x) * (c.x - a.x) + (z - a.z) * (c.z - a.z)) / l; if (t < -1 || t > l + 1) continue; const o = ((x - a.x) * ux + (z - a.z) * uz) * side, n = e.w / 2 + 1.2 - o; if (n > need) { need = n; nx = ux * side; nz = uz * side; } } }
    if (need > 3.4) return false; b.x += nx * need; b.z += nz * need; return true; });
}
/** Houses that stand under the bridge or on the lanes beside it make way. */
function clearBridge() {
  const lanes = [...new Set(DECKS.flatMap(d => [...d.lanes]).map(k => W.edges[k]).flatMap(e => [e, ...W.adj[e.u], ...W.adj[e.v]]))].filter(e => !e.deck); // with the side streets that now end on them
  const boxes = lanes.map(e => [Math.min(...e.pts.map(p => p.x)) - 14, Math.max(...e.pts.map(p => p.x)) + 14, Math.min(...e.pts.map(p => p.z)) - 14, Math.max(...e.pts.map(p => p.z)) + 14]);
  W.buildings = W.buildings.filter(b => { if (!nearBridge(b.x, b.z, 30) && !boxes.some(q => b.x > q[0] && b.x < q[1] && b.z > q[2] && b.z < q[3])) return true; const c = Math.cos(b.th), q = Math.sin(b.th); for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const u = i / 6 * b.w, v = j / 6 * b.d, x = b.x + u * c + v * q, z = b.z - u * q + v * c; if (nearBridge(x, z, 6.6)) return false; for (const e of lanes) for (let k = 1; k < e.pts.length; k++) if (segDist([e.pts[k - 1].x, e.pts[k - 1].z], [e.pts[k].x, e.pts[k].z], x, z) < e.w / 2 + .3) return false; } return true; });
}
/** Find open ground of radius r near an anchor, clear the houses on it and turn it to face the street. */
function site(ax, az, r, minRank = 1, reach = 160, must = false) {
  let best = null; for (let k = 0; k < 420; k++) { const R = Math.sqrt(k / 420) * reach, a = k * 2.4, x = ax + Math.cos(a) * R, z = az + Math.sin(a) * R, n = nearestRoad(x, z, 0, 90); if (!n) continue; const q = nearestRoad(x, z, minRank, 90, 0); if (!q || q.d < q.e.w / 2 + r * .82 || n.d < n.e.w / 2 + r * .82) continue; if (W.keep.some(o => Math.hypot(o.x - x, o.z - z) < o.r + r) || W.rails.some(L => L.some((p, i) => i && segDist(L[i - 1], p, x, z) < r + 5)) || inWater(x, z)) continue; const c = R + Math.max(0, q.d - r - 8) * 2.5; if (!best || c < best.c) best = { x, z, c, q }; }
  if (!best && must) return null; if (!best) best = { x: ax, z: az, q: nearestRoad(ax, az, minRank, 400, 0) }; const s = { x: best.x, z: best.z, r, h: Math.atan2(best.q.x - best.x, best.q.z - best.z), road: { x: best.q.x, z: best.q.z, h: best.q.h, w: best.q.e.w } }; claim(s.x, s.z, r); return s;
}
const segDist = (a, b, x, z) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z); };
function claim(x, z, r) { W.keep.push({ x, z, r }); W.buildings = W.buildings.filter(b => Math.hypot(b.x - x, b.z - z) > r + Math.min(b.w, b.d) * .5); }

/* ---------- materials ---------- */
let M = {};
function materials(opt) {
  const a = opt.aniso; M.facade = TX.facadeArray(a, opt.low); M.sign = new THREE.MeshLambertMaterial({ map: TX.signAtlas(a) }); W.M = M;
  M.names = new THREE.MeshLambertMaterial(); M.local = new THREE.MeshLambertMaterial(); // its picture is drawn once it is known which boards hang: finishBoards
  M.front = new THREE.MeshLambertMaterial({ map: frontAtlas(a, opt.low) });
  M.goods = new THREE.MeshLambertMaterial({ map: goodsTexture(a), alphaTest: .5, vertexColors: true, side: THREE.DoubleSide }); M.brick = new THREE.MeshLambertMaterial({ map: brickTexture(a), vertexColors: true });
  M.sign.onBeforeCompile = M.names.onBeforeCompile = M.local.onBeforeCompile = M.front.onBeforeCompile = M.goods.onBeforeCompile = s => {
    s.uniforms.uNight = uniforms.uNight; s.uniforms.uHour = uniforms.uHour; const own = s.vertexColors ? 0 : 1; // the goods have colours of their own and simply glow a little
    if (own) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 color; varying float vLit;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLit = color.r;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight; uniform float uHour; ' + (own ? 'varying float vLit;' : '')).replace('#include <emissivemap_fragment>', own ? `float lamp = vLit > .9995 ? .5 : vLit < 0. ? .03 : uHour > 9.2 + step(.6, vLit) * .7 + fract(vLit * 7.) * .5 ? .03 : .28 + .36 * fract(vLit * 13.);
      totalEmissiveRadiance += diffuseColor.rgb*uNight*lamp;` : 'totalEmissiveRadiance += diffuseColor.rgb*uNight*(vMapUv.x > .8 && abs(vMapUv.y - .5) < .0714 ? .04 : .55);'); // paper bills (cell 19) have no lamp
  };
  M.road = new THREE.MeshLambertMaterial({ map: TX.roadTexture(a), vertexColors: true }); grain.uGrain.value = grainTexture(opt.low, a); M.fx = fxMaterial(THREE.MeshLambertMaterial, { side: THREE.DoubleSide }, true); M.noise = TX.noiseTexture(); M.road.onBeforeCompile = s => { grainUniforms(s); // tar, pavers or cast slabs close up, by the strip of the road picture
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGm=position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vGm;' + GRAIN).replace('#include <map_fragment>', '#include <map_fragment>\nfloat st=vMapUv.x*4.; int gl=st<2.?LAYER_TAR:LAYER_CEMENT; diffuseColor.rgb=grainAt(diffuseColor.rgb,vGm,gl,st>2.&&st<3.?.45:1.);'.replace('LAYER_TAR', MAT.asphalt - 2).replace('LAYER_CEMENT', MAT.cement - 2)).replace('#include <normal_fragment_maps>', GRAIN_N); };
  M.wear = new THREE.MeshLambertMaterial({ map: GD.wearTexture(opt.low, a), vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 });
  M.age = grain.uAge.value = TX.ageTexture();
  M.crop = new THREE.MeshLambertMaterial({ map: TX.cropTexture() }); M.wire = new THREE.LineBasicMaterial({ color: 0x1d1a18 }); M.shutter = new THREE.MeshLambertMaterial({ map: M.front.map }); M.halo = new THREE.PointsMaterial({ map: TX.glowTexture(), size: 1.5, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: true }); M.glow = new THREE.MeshBasicMaterial({ map: TX.glowTexture(), color: 0xffffff, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const m = M.wall = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    s.uniforms.uFac = { value: M.facade }; s.uniforms.uAge = { value: M.age }; s.uniforms.uNight = uniforms.uNight; grainUniforms(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 iDim; attribute vec4 iKind; attribute vec2 iShop; flat varying vec3 vShop; varying vec2 vUvB; varying vec2 vMet; flat varying vec4 vInfo; flat varying float vBays; flat varying float vAge;`)
      .replace('#include <begin_vertex>', `vec3 transformed=position; vec3 nn=abs(normal); 
      vBays=1.; vShop=normal.z>.5?vec3(iShop,iDim.x):vec3(0.); vAge=iKind.w; vMet=vec2(0.); if(nn.y>.5){ transformed.y-=.75/iDim.y; vUvB=position.xz*iDim.xz/6.; vMet=position.xz*iDim.xz; vInfo=vec4(mod(iKind.x,4.),2.,iDim.w,iKind.y); }
      else { float len=nn.x>.5?iDim.z:iDim.x; float t=nn.x>.5?position.z+.5:position.x+.5; if(normal.x>.5||normal.z<-.5) t=1.-t; float bays=max(1.,floor(len/3.3+.5));
        vUvB=vec2(t*bays, position.y*iDim.y/iKind.z); vBays=bays; vMet=vec2(t*len, position.y*iDim.y); vInfo=vec4(mod(iKind.x,4.), normal.z>.5&&iKind.x<3.5?1.:normal.x>.5?.3:0., iDim.w, iKind.y); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      ${GRAIN} uniform sampler2DArray uFac; uniform sampler2D uAge; uniform float uNight; flat varying vec3 vShop; varying vec2 vUvB; varying vec2 vMet; flat varying vec4 vInfo; flat varying float vBays; flat varying float vAge; float gGlow; float gSeed; float gLayer;
      float h21(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }`)
      .replace('#include <map_fragment>', `
      if(vShop.x>.5&&vMet.y<2.56){ float su=vMet.x/vShop.z*vShop.x, sb=floor(su); if(mod(floor(vShop.y/exp2(sb)+.01),2.)>.5&&(.5-abs(fract(su)-.5))*vShop.z/vShop.x>.1) discard; } // an open shop: no wall here
      float seed=fract(vInfo.z)*917.; vec2 cid=floor(vUvB); float hh=h21(cid+seed); float layer; vec3 tint=vColor; gGlow=0.;
      if(vInfo.y>1.5){ layer=6.; tint=mix(vec3(1.3,1.26,1.18),tint,.2); }
      else if(vUvB.y>=vInfo.w){ layer=6.; tint*=1.35; }
      else if(vInfo.x>.5&&vInfo.x<1.5&&cid.y<.5&&vInfo.y>.5){ layer=hh<.72||vInfo.z>1.5?4.:3.; tint=vec3(1.); }
      else if(vInfo.x>2.5){ layer=vInfo.y>.5||hh<.4?5.:10.; tint=mix(vec3(1.),tint,.4); }
      else if(vInfo.y<.5){ float s=h21(vec2(seed,9.)); // side and back walls are rarely painted: brick, cement, a few windows
        if(s<.2||vInfo.x>1.5){ layer=hh<.2?7.:9.; tint=vec3(1.); } else if(s<.46){ layer=hh<.25?0.:10.; tint=vec3(.76,.74,.7); } else if(s>.93&&vInfo.y>.2&&vInfo.w>1.5&&vBays>1.5&&cid.y==1.&&cid.x==1.){ layer=16.; tint=vec3(1.); } else layer=hh<.3?0.:hh<.44?2.:10.; }
      else if(cid.y<.5&&vInfo.x!=1.&&cid.x==floor(vBays*.5)){ layer=8.; if(vInfo.x>1.5) tint=vec3(.8,.76,.7); }
      else if(vInfo.x>1.5){ layer=7.; tint=vec3(1.); }
      else if(vInfo.x>.5&&vInfo.w>2.5&&fract(fract(vInfo.z)*91.)<.45){ layer=11.; tint=mix(vec3(1.),tint,.5); }
      else if(vAge>.84){ layer=fract(vInfo.z*53.)<.5?12.:13.; tint=mix(vec3(1.),tint,.35); }
      else if(vAge<.24){ layer=fract(vInfo.z*53.)<.6?14.:15.; tint=mix(vec3(1.),tint,.6); }
      else { float q=fract(fract(vInfo.z)*37.); layer=q<.42?0.:q<.72?1.:2.; if(cid.y<.5&&layer==1.) layer=0.; }
      vec4 tx=texture(uFac, vec3(vUvB, layer)); diffuseColor.rgb=tx.rgb*tint; if(vInfo.x<.5&&vInfo.y>.5&&vInfo.y<1.5&&vUvB.y<.3&&layer!=8.&&h21(vec2(seed,6.))<.6) diffuseColor.rgb*=vec3(.72,.5,.42);
      if(vInfo.y<1.5&&layer!=4.&&layer!=3.&&layer!=8.&&vUvB.y<vInfo.w+.24){ // plaster falls, rain runs down from the parapet, damp climbs from the ground
        vec2 m=vMet+seed*vec2(3.7,1.3)+vInfo.y*5.; vec3 ag=texture2D(uAge,m/vec2(9.5,8.)).rgb; float old=smoothstep(.2,1.,vAge), up=(vInfo.w-vUvB.y)*3.2, wall=smoothstep(.75,.98,tx.a);
        if(layer!=7.&&layer!=9.&&layer!=12.&&layer!=5.){ float th=mix(1.05,.6,old)-smoothstep(1.5,.0,vMet.y)*.1*old; float k=smoothstep(th,th+.025,ag.r)*wall; vec3 br=texture(uFac,vec3(vMet/3.3,17.)).rgb; diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.35*smoothstep(th-.035,th,ag.r)*(1.-k)*wall),br,k); }
        float st=smoothstep(.42,.85,texture2D(uAge,vec2(m.x/11.,m.y/26.)).g)*smoothstep(4.6,.0,up)*old; diffuseColor.rgb*=mix(vec3(1.),vec3(.4,.4,.37),st*.85);
        float dm=smoothstep(1.5,.1,vMet.y+ag.b*1.1-.35)*old; diffuseColor.rgb*=mix(vec3(1.),vec3(.6,.62,.5),dm*.8); }
      float on=step(vInfo.x>.5&&vInfo.x<1.5&&cid.y<.5?.12:.52, h21(cid*1.7+seed+5.)); gGlow=clamp((1.-tx.a)*1.1,0.,1.)*on; gSeed=hh; gLayer=layer;
      if(layer<3.5||layer>4.5) diffuseColor.rgb=grainAt(diffuseColor.rgb,vMet,vInfo.y>1.5||layer==10.?${MAT.cement - 2}:${MAT.plaster - 2},(vInfo.y>1.5?1.:.75)*smoothstep(.6,.95,tx.a)); // the coat itself, close up`)
      .replace('#include <normal_fragment_maps>', GRAIN_N)
      .replace('#include <color_fragment>', '')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += mix(vec3(1.,.62,.26),vec3(.75,.9,1.),step(.7,gSeed))*gGlow*uNight*(texture(uFac,vec3(vUvB,floor(gLayer+.5))).rgb*1.5+.16);');
  };
}

/* ---------- ground, water, rails ---------- */
function ribbon(out, pts, w, y, col, u0, u1, vscale, zoff = 0) {
  const n = pts.length; let v = 0; const base = out.pos.length / 3;
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let dx = b.x - a.x, dz = b.z - a.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; let k = 1;
    if (i && i < n - 1) { const ex = p.x - a.x, ez = p.z - a.z, el = Math.hypot(ex, ez) || 1; k = 1 / Math.max(.5, Math.abs((ex * dx + ez * dz) / el)); }
    if (i) v += Math.hypot(p.x - a.x, p.z - a.z); const hx = dz * w / 2 * k, hz = -dx * w / 2 * k;
    const Y = y + (p.y || 0); out.pos.push(p.x + hx, Y, p.z + hz, p.x - hx, Y, p.z - hz); out.uv.push(u0, v / vscale, u1, v / vscale); for (let q = 0; q < 2; q++) { out.col.push(...col); out.nor.push(0, 1, 0); }
    if (i) { const q = base + i * 2; out.idx.push(q - 2, q - 1, q, q, q - 1, q + 1); }
  }
}
const flat = o => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(o.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.col, 3)); g.setIndex(o.idx); return g; };
const newFlat = () => ({ pos: [], nor: [], uv: [], col: [], idx: [] });
/** the ground with the canal cut out of it */
function openGround(x, z, w, d) {
  const s = new THREE.Shape([[x, z], [x + w, z], [x + w, z + d], [x, z + d]].map(p => new THREE.Vector2(p[0], -p[1]))); for (const o of NH.openings()) s.holes.push(new THREE.Path(o.map(p => new THREE.Vector2(p[0], -p[1]))));
  const g = new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) - x) / w, 1 - (p.getZ(i) - z) / d); return g;
}
function ground(map, trees) {
  const { x0, z0, x1, z1 } = W.bounds, pad = 700, S = 2048, w = x1 - x0 + pad * 2, d = z1 - z0 + pad * 2, sx = S / w, sz = S / d, X = x => (x - x0 + pad) * sx, Z = z => (z - z0 + pad) * sz, r = rng(12);
  const c = canvas(S, S, g => {
    g.fillStyle = '#7f8a49'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 2600; i++) { g.fillStyle = ['#8f9a50', '#75843f', '#a39a5a', '#6b7d3c', '#b0a566'][r() * 5 | 0]; g.globalAlpha = .35; g.fillRect(r() * S, r() * S, 8 + r() * 26, 6 + r() * 20); } g.globalAlpha = 1;
    g.fillStyle = 'rgba(168,148,118,.3)'; for (const b of W.buildings) { g.beginPath(); g.arc(X(b.x), Z(b.z), 13, 0, 7); g.fill(); } // trodden earth and dust wherever people live close together
    g.lineCap = 'round'; for (const e of W.edges) { g.strokeStyle = 'rgba(180,156,116,.55)'; g.lineWidth = (e.w + 6) * sx; g.beginPath(); e.pts.forEach((p, i) => i ? g.lineTo(X(p.x), Z(p.z)) : g.moveTo(X(p.x), Z(p.z))); g.stroke(); }
    for (const e of W.coreRoads) { g.strokeStyle = 'rgba(158,143,122,.8)'; g.lineWidth = (e.w + 15) * sx; g.beginPath(); e.pts.forEach((p, i) => i ? g.lineTo(X(p.x), Z(p.z)) : g.moveTo(X(p.x), Z(p.z))); g.stroke(); }
    const poly = (P, col, st) => { g.fillStyle = col; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(X(p[0]), Z(p[1])) : g.moveTo(X(p[0]), Z(p[1]))); g.closePath(); g.fill(); if (st) { g.strokeStyle = st; g.lineWidth = 3; g.stroke(); } };
    { const s = W.sites.station, c = Math.cos(s.h), q = Math.sin(s.h), D = Math.hypot(s.road.x - s.x, s.road.z - s.z); poly([[-46, 4], [46, 4], [46, D - 4], [-46, D - 4]].map(([u, v]) => [s.x + u * c + v * q, s.z - u * q + v * c]), '#a8a298'); } // paved forecourt
    poly([[800, -603], [822, -655], [838, -690], [900, -688], [962, -672], [972, -640], [958, -606], [880, -596], [812, -588]], '#b5a076', '#c2ad83'); /* the open ground beside the Memorial Hall */ for (const [k, x0, z0, x1, z1] of [['mela', -39, -54, 40, 46], ['bhui', -12, 3, 12, 17]]) { const s = W.sites[k], c = Math.cos(s.h), q = Math.sin(s.h); poly([[x0, z0], [(x0 + x1) / 2, z0 - 3], [x1, z0], [x1 + 3, (z0 + z1) / 2], [x1, z1], [x0, z1], [x0 - 3, (z0 + z1) / 2]].map(([u, v]) => [s.x + u * c + v * q, s.z - u * q + v * c]), '#bfa77c', '#b39c74'); } poly(WALL, '#a5957a'); poly(map.gic, '#9aa058', '#a88f62'); poly(map.ground, '#b39a68', '#c9b68c'); for (const q of map.water) poly(q, '#5d6b4a', '#6d6a48');
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.MeshLambertMaterial({ map: t }); m.onBeforeCompile = s => { s.uniforms.uN = { value: M.age }; grainUniforms(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uN; varying vec2 vW;' + GRAIN).replace('#include <map_fragment>', `#include <map_fragment>
      vec3 q0=texture2D(uN,vW/23.).rgb, q1=texture2D(uN,vW/137.).rgb; diffuseColor.rgb*=.72+q0.r*.3+q1.b*.26; // broad patches, then blades and clods: grass where the picture below is green, bare earth where it is not
      float green=smoothstep(-.02,.05,diffuseColor.g-diffuseColor.r+(q0.b-.5)*.16); vec3 ea=grainAt(mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.25,1.02,.8),green*.4),vW,${MAT.soil - 2},1.), nE=gN; vec3 gr=grainAt(diffuseColor.rgb,vW,${MAT.grass - 2},1.); diffuseColor.rgb=mix(ea,gr,green); if(green<.5){ gN=nE; gUv=vW*uGi[${MAT.soil - 2}].x; }`).replace('#include <normal_fragment_maps>', GRAIN_N); };
  const g = NH.openings().length ? openGround(x0 - pad, z0 - pad, w, d) : new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2), me = new THREE.Mesh(g, m); M.ground = m; me.receiveShadow = true; W.scene.add(me); { const w = NH.ditchWater(); if (w) W.scene.add(w); }
  const wm = riverMaterial(); W.scene.add(wetBank(map.water.map(q => q.slice(0, -1))));
  for (const q of map.water) { const s = new THREE.Shape(q.map(p => new THREE.Vector2(p[0], -p[1]))), a = new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2).translate(0, .025, 0), wm); a.receiveShadow = true; W.scene.add(a); }
  // railway
  const bal = canvas(64, 64, g => { const r = rng(2); g.fillStyle = '#8b8178'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 700; i++) { g.fillStyle = `hsl(25,8%,${30 + r() * 40}%)`; g.fillRect(r() * 64, r() * 64, 2, 2); } g.fillStyle = '#6a625a'; g.fillRect(10, 20, 44, 22); }), bt = new THREE.CanvasTexture(bal); bt.wrapT = THREE.RepeatWrapping; bt.colorSpace = THREE.SRGBColorSpace; bt.anisotropy = 4;
  const o = newFlat(), rl = newFlat(); for (const L of W.rails) { const p = L.map(a => ({ x: a[0], z: a[1] })); ribbon(o, p, 4.4, .045, [1, 1, 1], 0, 1, .7); for (const s of [-.84, .84]) { const q = p.map((a, i) => { const b = p[Math.min(i + 1, p.length - 1)], c = p[Math.max(0, i - 1)], l = Math.hypot(b.x - c.x, b.z - c.z) || 1; return { x: a.x + (b.z - c.z) / l * s, z: a.z - (b.x - c.x) / l * s }; }); ribbon(rl, q, .13, .16, [1, 1, 1], 0, 1, 1); } }
  const a = new THREE.Mesh(flat(o), new THREE.MeshLambertMaterial({ map: bt })); a.receiveShadow = true; W.scene.add(a, new THREE.Mesh(flat(rl), new THREE.MeshPhongMaterial({ color: 0x9a8f88, shininess: 80, specular: 0xffffff })));
}

/* ---------- prop templates ---------- */
const T = {};
function templates() {
  const ico = new THREE.IcosahedronGeometry(1, 1), jig = (g, s) => { g = g.clone(); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + (hash(Math.round(p.getX(i) * 50) + Math.round(p.getY(i) * 50) * 7 + Math.round(p.getZ(i) * 50) * 13 + s) - .5) * .38; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } return g; };
  const leaf = (a, b, c) => y => y > .35 ? a : y > -.3 ? b : c;
  let b = new Batch(); b.cyl(.34, .2, 3.4, 0, 0, 0, '#6b5340', { seg: 6 });[[0, 5.2, 0, 2.7], [1.7, 4.5, .5, 1.9], [-1.5, 4.7, -.7, 2], [.2, 4.6, -1.7, 1.8], [-.4, 4.4, 1.7, 1.8]].forEach(([x, y, z, s], i) => b.geo(jig(ico, i), leaf('#7f9c46', '#5f8138', '#42602b'), { x, y, z, s, sy: s * .82 })); T.t0 = b.pack();
  b = new Batch(); b.cyl(.2, .1, 7, 0, 0, 0, '#cabfa8', { seg: 5 });[[0, 7.6, 0, 1.25, 2.3], [.4, 5.6, .3, 1.1, 1.6], [-.4, 4.6, -.3, .9, 1.2]].forEach(([x, y, z, s, sy], i) => b.geo(jig(ico, i + 9), leaf('#8aa05a', '#6d8a49', '#4c6936'), { x, y, z, s, sy })); T.t1 = b.pack();
  b = new Batch(); b.cyl(.22, .15, 6.4, 0, 0, 0, '#8a765c', { seg: 6 }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, c = Math.cos(a), s = Math.sin(a), d = 2.5, e = .42; const m = [c * 1.3, 7.1, s * 1.3], q = [c * d, 6 - (i % 2) * .5, s * d]; b.quad([0, 6.4, 0], [m[0] - s * e, m[1], m[2] + c * e], q, [m[0] + s * e, m[1], m[2] - c * e], i % 2 ? '#6f8f3c' : '#557731'); } T.t2 = b.pack();
  b = new Batch(); b.cyl(.13, .1, 7.6, 0, 0, 0, '#a19c92', { seg: 5 }); b.box(1.6, .1, .1, 0, 7.1, 0, '#4c463e'); for (const x of [-.7, 0, .7]) b.box(.09, .2, .09, x, 7.2, 0, '#7a3a22'); T.pole = b.pack();
  b = new Batch(); b.box(.1, .1, 2.4, 0, 6.5, 1.2, '#6f7476'); b.box(.3, .12, .75, 0, 6.42, 2.3, '#eef4ff', { glow: 1, bottom: true }); T.lamp = b.pack(); b = new Batch(); b.box(.1, .1, 2.4, 0, 6.5, 1.2, '#6f7476'); b.box(.3, .12, .75, 0, 6.42, 2.3, '#a9adac', { bottom: true }); T.dead = b.pack(); b = new Batch(); b.box(.05, .05, 1.1, 0, 5.9, .55, '#6f7476'); b.box(.16, .08, .4, 0, 5.84, 1.1, '#eef4ff', { glow: 1, bottom: true }); T.small = b.pack();
  b = new Batch(); b.cyl(.62, .62, 1.15, 0, .3, 0, '#23262a', { seg: 9 }); b.cyl(.62, .24, .24, 0, 1.45, 0, '#2d3136', { seg: 9 }); b.cyl(.25, .25, .1, 0, 1.68, 0, '#23262a', { seg: 7 }); b.box(1.2, .3, 1.2, 0, 0, 0, '#8d8577'); T.tank = b.pack();
  b = new Batch(); b.cyl(.03, .03, .7, 0, 0, 0, '#777', { seg: 4 }); b.geo(new THREE.ConeGeometry(.42, .16, 9), '#c9cdd0', { y: .85, rx: 2.3, z: .06 }); T.dish = b.pack();
  b = new Batch(); b.box(1.8, .1, 1.1, 0, .75, 0, '#7d5a35', { bottom: true }); b.box(1.7, .35, 1, 0, .85, 0, '#e08a1e', { tx: .8, tz: .7 }); for (const [x, z] of [[-.8, -.45], [.8, -.45], [-.8, .45], [.8, .45]]) b.cyl(.03, .03, 2.2, x, 0, z, '#5a4633', { seg: 4 }); b.box(2.3, .09, 1.7, 0, 2.2, 0, '#c4391d', { bottom: true }); for (const z of [-.62, .62]) b.geo(new THREE.CylinderGeometry(.33, .33, .06, 9), '#2c2723', { x: 0, y: .33, z, rx: Math.PI / 2 }); b.box(.09, .13, .09, 0, 2.02, .2, '#f4f7ff', { glow: 1, bottom: true }); T.cart = b.pack(); T.shut = [0, 1, 2].map(i => { const q = new Batch(); q.at(i * 3.3, 0, 0); const k = q.base.elements[12]; q.covered(1.85, 1.15, 1.2); for (let j = 0; j < q.pos.length; j += 3) q.pos[j] -= k; return q.pack(); });
  b = new Batch(); const st = '#8f9699'; for (const s of [-1, 1]) for (const t of [-1, 1]) { b.quad([s * 2.3, 0, t * 2.3], [s * 2.3 + .2, 0, t * 2.3], [s * .4 + .12, 24, t * .4], [s * .4, 24, t * .4], st); b.quad([s * 2.3, 0, t * 2.3], [s * 2.3, 0, t * 2.3 + .2], [s * .4, 24, t * .4 + .12], [s * .4, 24, t * .4], st); }
  for (let i = 0; i < 6; i++) { const y = i * 4, a = 2.3 - 1.9 * y / 24, c = 2.3 - 1.9 * (y + 4) / 24; for (const s of [-1, 1]) { b.quad([-a, y, s * a], [-a + .14, y, s * a], [c, y + 4, s * c], [c - .14, y + 4, s * c], st); b.quad([s * a, y, a], [s * a, y, a - .14], [s * c, y + 4, -c], [s * c, y + 4, -c + .14], st); } } for (const y of [17, 20, 23]) b.box(9 - (y - 17) * .5, .16, .3, 0, y, 0, st, { bottom: true }); T.tower = b.pack();
  // parked two-wheelers and the things shops put outside; f is the painted part, coloured per bike
  const wheel = (b, z, r, w = .045) => { const n = 13, P = (a, q, x) => [x, r + Math.sin(a) * q, z + Math.cos(a) * q]; for (let i = 0; i < n; i++) { const a = i / n * TAU, e = (i + 1) / n * TAU; b.quad(P(e, r, w), P(a, r, w), P(a, r, -w), P(e, r, -w), '#17181a'); for (const s of [-1, 1]) { const q = [P(a, r * .74, s * w), P(e, r * .74, s * w), P(e, r, s * w), P(a, r, s * w)], k = [P(a, r * .64, s * w * .6), P(e, r * .64, s * w * .6), P(e, r * .75, s * w), P(a, r * .75, s * w)]; s > 0 ? (b.quad(q[1], q[0], q[3], q[2], '#1c1d1f'), b.quad(k[1], k[0], k[3], k[2], '#9ba0a5')) : (b.quad(...q, '#1c1d1f'), b.quad(...k, '#9ba0a5')); } }
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .3, d = .16; for (const s of [-1, 1]) { const v = [P(a - d * 2, r * .16, s * .02), P(a + d * 2, r * .16, s * .02), P(a + d * .5, r * .68, s * .02), P(a - d * .5, r * .68, s * .02)]; s > 0 ? b.quad(v[1], v[0], v[3], v[2], '#5d6266') : b.quad(...v, '#5d6266'); } } b.box(.12, .1, .1, 0, r - .05, z, '#6f757a'); };
  /** a strip bent over a wheel */
  const guard = (b, z, r, a0, a1, w, c) => { for (let i = 0; i < 4; i++) { const a = a0 + (a1 - a0) * i / 4, e = a0 + (a1 - a0) * (i + 1) / 4, P = (t, x) => [x, .3 + Math.sin(t) * r, z + Math.cos(t) * r]; b.quad(P(a, w), P(a, -w), P(e, -w), P(e, w), c); } }, bar = (b, x, y0, z0, y1, z1, w, c) => { b.quad([x + w, y0, z0], [x - w, y0, z0], [x - w, y1, z1], [x + w, y1, z1], c); b.quad([x - w, y0, z0], [x + w, y0, z0], [x + w, y1, z1], [x - w, y1, z1], c); b.quad([x + w, y0, z0 - w], [x + w, y0, z0 + w], [x + w, y1, z1 + w], [x + w, y1, z1 - w], c); b.quad([x - w, y0, z0 + w], [x - w, y0, z0 - w], [x - w, y1, z1 - w], [x - w, y1, z1 + w], c); };
  T.moto = f => { b = new Batch(); const S = '#8d9298', K = '#1a1b1e'; wheel(b, .64, .3); wheel(b, -.6, .3, .055); guard(b, .64, .35, .5, 2.6, .05, f); guard(b, -.6, .36, .9, 2.9, .06, K);
    for (const q of [-.075, .075]) { bar(b, q, .3, .64, .92, .42, .018, S); bar(b, q * 1.3, .3, -.6, .64, -.42, .02, S); } b.box(.05, .05, .62, .1, .24, -.28, '#4b5054'); b.box(.2, .22, .26, 0, .26, .06, '#6d7276', { tx: .8 }); b.box(.17, .16, .16, 0, .46, .12, '#4d5256', { tx: .8, tz: .8 }); for (let i = 0; i < 3; i++) b.box(.2, .012, .19, 0, .49 + i * .04, .12, '#7d8286'); b.box(.05, .34, .05, 0, .28, .32, K);
    b.box(.22, .13, .46, 0, .66, .18, f, { tx: .92, tz: .98, bottom: true }); b.box(.2, .07, .42, 0, .79, .17, f, { tx: .6, tz: .72 }); b.box(.226, .03, .3, 0, .72, .19, '#e6e4de', { tz: .8 }); b.box(.13, .2, .3, 0, .46, -.2, f, { tx: 1.2 }); b.box(.2, .07, .34, 0, .7, -.18, K, { tx: .85 }); b.box(.2, .08, .32, 0, .74, -.5, K, { tx: .8 }); b.box(.16, .1, .4, 0, .62, -.58, f, { tx: 1.1, bottom: true }); b.box(.1, .06, .03, 0, .68, -.79, '#c4281e'); b.box(.13, .1, .015, 0, .5, -.86, '#e9e4d6'); b.box(.3, .025, .03, 0, .74, -.78, S);
    b.box(.18, .19, .13, 0, .76, .52, f, { tx: .75, tz: .7 }); b.box(.13, .11, .02, 0, .8, .585, '#e8ecee'); b.box(.13, .07, .015, 0, .62, .62, '#e9e4d6'); b.box(.6, .025, .03, 0, .97, .36, K); for (const q of [-1, 1]) { b.box(.1, .036, .036, q * .29, .965, .34, '#2b2d30'); b.box(.012, .13, .012, q * .22, .98, .38, K); b.box(.09, .06, .02, q * .25, 1.1, .37, K); b.box(.05, .035, .04, q * .15, .7, .5, '#e8841c'); }
    b.at2(.13, 0, -.32, 0, () => b.box(.06, .07, .62, 0, .26, 0, '#a8adb2', { ry: 0 })); bar(b, -.13, 0, -.1, .3, 0, .012, K); return b.pack(); };
  T.scoot = f => { b = new Batch(); const K = '#1a1b1e'; wheel(b, .58, .22, .05); wheel(b, -.52, .22, .055); guard(b, .58, .27, .35, 2.7, .075, f); b.box(.3, .2, .72, 0, .32, -.42, f, { tx: 1.08, tz: 1.02, bottom: true }); b.box(.325, .16, .74, 0, .52, -.42, f, { tx: .82, tz: .94 }); b.box(.332, .025, .6, 0, .5, -.44, '#c9cdd0', { tz: .95 }); b.box(.25, .08, .66, 0, .68, -.36, K, { tx: .82, tz: .95 }); b.box(.3, .06, .4, 0, .25, .14, '#2b2d31', { bottom: true });
    b.quad([-.19, .28, .34], [.19, .28, .34], [.13, .88, .27], [-.13, .88, .27], f); b.quad([.19, .28, .34], [.1, .46, .5], [.1, .9, .37], [.13, .88, .27], f); b.quad([-.1, .46, .5], [-.19, .28, .34], [-.13, .88, .27], [-.1, .9, .37], f); b.quad([-.1, .46, .5], [.1, .46, .5], [.1, .9, .37], [-.1, .9, .37], f); b.box(.06, .3, .015, 0, .56, .455, '#c9cdd0', { rx: -.3 }); for (const q of [-1, 1]) b.box(.06, .05, .03, q * .1, .72, .42, '#e8841c'); b.box(.2, .13, .16, 0, .87, .3, f, { tx: .7, tz: .8 }); b.box(.12, .08, .02, 0, .9, .385, '#e8ecee'); b.box(.56, .025, .03, 0, .97, .27, K); for (const q of [-1, 1]) { b.box(.1, .036, .036, q * .27, .965, .25, '#2b2d30'); b.box(.012, .13, .012, q * .2, .98, .29, K); b.box(.09, .07, .02, q * .24, 1.1, .28, K); }
    b.box(.16, .06, .03, 0, .5, -.8, '#c4281e'); b.box(.14, .1, .015, 0, .34, -.82, '#e9e4d6'); b.box(.3, .025, .03, 0, .7, -.78, '#9ba0a5'); b.box(.07, .08, .4, .15, .2, -.5, '#8d9298'); return b.pack(); };
  b = new Batch(); b.box(.62, .3, .42, 0, 0, 0, '#2f7d4f'); b.box(.56, .16, .36, 0, .3, 0, '#d9841f', { tx: .8, tz: .7 }); b.box(.5, .26, .4, .1, .46, -.04, '#c9a66b'); T.crates = b.pack();
  b = new Batch(); b.cyl(.09, .07, 6.2, 0, 0, 0, '#17181a', { seg: 7 }); b.box(.3, .5, .3, 0, 0, 0, '#d8a51e'); for (const s of [-1, 1]) { b.box(1.1, .06, .06, s * .55, 6.15, 0, '#17181a'); b.cyl(.05, .3, .28, s * 1.1, 5.85, 0, '#17181a', { seg: 8 }); b.box(.3, .08, .3, s * 1.1, 5.76, 0, '#fff0c0', { glow: 1, bottom: true }); } T.twin = b.pack();
}
const COLORS = ['#f3e9d6', '#f2dcae', '#e9c39a', '#f0c7b8', '#bfd8d2', '#a9c8dd', '#e8e4da', '#dccbd8', '#f4e07f', '#c9dba6', '#e59a7c', '#8fc4c0', '#fbf7ec', '#d8c9a9', '#cfc9bd', '#efe6cf', '#c4bcae', '#f6efe0', '#e6d3b0', '#b9b3a8'].map(c => new THREE.Color(c));
const AWN = ['#c4391d', '#0f5e7d', '#f3b61f', '#2f7d4f', '#7a3c86', '#e4722e', '#3a4a8c'];
const box = (() => { const g = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0); const i = g.index.array; g.setIndex([...i].slice(0, 18).concat([...i].slice(24))); return g; })();
let tplReady = false;

/** When the board being drawn goes dark: 0 to 1 as the hash of its shop (see closeShops), 1 it burns all night, below 0 it never burns. */
let LIT = 1; const litOf = (x, z, kd) => { const H = hash(x * 1.7 + z); return kd === 'shut' ? -1 : kd === 'medical' && H < .5 ? 1 : H * .999; };
export function signQuad(o, idx, x, y, z, th, w, h, out = .14, C = TX.SIGN_COLS, R = TX.SIGN_ROWS) {
  const c = Math.cos(th), s = Math.sin(th), b = o.pos.length / 3, u = idx % C / C, v = 1 - ((idx / C | 0) + 1) / R, X = x + s * out, Z = z + c * out;
  for (const [a, e, uu, vv] of [[-1, 0, 0, 0], [1, 0, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]]) { o.pos.push(X + c * a * w / 2, y + e * h, Z - s * a * w / 2); o.nor.push(s, 0, c); o.uv.push(u + uu / C, v + vv / R); o.col.push(LIT, 1, 1); } o.idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
}
/** corners and picture part of a board in the frame of the batch being drawn */
function boardAt(idx, x, y, z, w, h, th, C, R, lean = 0) { const c = Math.cos(th), s = Math.sin(th), u = idx % C / C, v = 1 - ((idx / C | 0) + 1) / R, P = (a, e) => [x + a * c * w / 2 + s * (.02 + lean * e), y + e * h, z - a * s * w / 2 + c * (.02 + lean * e)]; return [[P(-1, 0), P(1, 0), P(1, 1), P(-1, 1)], [[u, v], [u + 1 / C, v], [u + 1 / C, v + 1 / R], [u, v + 1 / R]]]; }
/** the shop fronts (a board's width each) of a building */
const fronts = b => b.kind === 3 || b.wide ? 1 : clamp(Math.round(b.w / 4.4), 1, 4);
/** is this front open, or has its shutter down? */
const isOpen = (b, a) => b.i >= 900000 || b.use && a === 0 || hash(b.i * 2.9 + a * 5.3) < .88;
/** A street from data/streets.json: every shop keeps its side of the road and its place in the order. Shops are [x, z, name, kind, side, large]. */
function hangStreet(st, hang) {
  const L = st.line, cum = [0]; for (let i = 1; i < L.length; i++) cum.push(cum[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
  const on = (x, z) => { let q = null; for (let i = 1; i < L.length; i++) { const [ax, az] = L[i - 1], ux = L[i][0] - ax, uz = L[i][1] - az, l = Math.hypot(ux, uz), t = clamp(((x - ax) * ux + (z - az) * uz) / l / l, 0, 1), dx = x - ax - ux * t, dz = z - az - uz * t, d = Math.hypot(dx, dz); if (!q || d < q.d) q = { d, s: cum[i - 1] + l * t, side: Math.sign(dx * -uz + dz * ux), px: -dx / d, pz: -dz / d }; } return q; };
  const at = s => { let i = 1; while (i < L.length - 1 && cum[i] < s) i++; const t = clamp((s - cum[i - 1]) / (cum[i] - cum[i - 1]), 0, 1), [a, b] = L[i - 1], [c, d] = L[i], l = cum[i] - cum[i - 1]; return { x: a + (c - a) * t, z: b + (d - b) * t, ux: (c - a) / l, uz: (d - b) / l }; };
  const lot = (q, side, n) => { const rw = nearestRoad(q.x, q.z, 0, 20, 0)?.e.w || 11, w = 5, d = 6.5, nx = -q.uz * side, nz = q.ux * side, th = Math.atan2(-nx, -nz), c = Math.cos(th), s = Math.sin(th); for (let set = 2.6; set < 9; set += 1.6) { const o = rw / 2 + set + d / 2, x = q.x + nx * o, z = q.z + nz * o; let ok = true; for (let i = -2; i <= 2 && ok; i++) for (let j = -2; j <= 3 && ok; j++) { const u = i / 4 * (w + .3), v = j / 4 * d, X = x + u * c + v * s, Z = z - u * s + v * c; if (solidAt(X, Z, 0, .35) || nearBridge(X, Z, 6) || (nearestRoad(X, Z, 0, 40, 0)?.d ?? 99) < (nearestRoad(X, Z, 0, 40, 0)?.e.w || 0) / 2 + 1.2) ok = false; }
    if (ok) { const fl = 1 + (hash(n * 3.3) < .55), b = { x, z, w, d, th, fl, kind: 1, fh: 3.3, use: 0, part: false, i: 950000 + n * 7, h: fl * 3.3 + .75 }; W.buildings.push(b); addSolid(x, z, w, d, th, b.h); return { b, a: 0, x: x + d / 2 * s, z: z + d / 2 * c }; } } return null; };
  const near = W.buildings.filter(b => !b.part && !b.hid && b.w > 2.6 && b.i < 900000).map(b => { const x = b.x + b.d / 2 * Math.sin(b.th), z = b.z + b.d / 2 * Math.cos(b.th), q = on(x, z); return { b, x, z, q }; }).filter(o => o.q.d < 24 && o.q.px * Math.sin(o.b.th) + o.q.pz * Math.cos(o.b.th) > .6 && !solidAt(o.x + 1.6 * Math.sin(o.b.th), o.z + 1.6 * Math.cos(o.b.th), 0, .3)), first = W.names.indexOf(st.shops[0]);
  const shops = st.shops.map((r, i) => ({ n: first + i, s: on(r[0], r[1]).s, side: r[4], large: r[5] }));
  for (const p of shops) if (p.large) { const o = near.filter(o => o.q.side === p.side && !o.b.wide && Math.abs(o.q.s - p.s) < 45).sort((a, b) => Math.abs(a.q.s - p.s) - a.b.w * 1.5 - Math.abs(b.q.s - p.s) + b.b.w * 1.5)[0]; if (o) { o.b.wide = true; if (o.b.fl < 3) { o.b.fl = 3; o.b.h = 3 * o.b.fh + .75; addSolid(o.b.x, o.b.z, o.b.w, o.b.d, o.b.th, o.b.h); } hang(p.n, { b: o.b, a: 0, x: o.x, z: o.z }); } }
  for (const side of [-1, 1]) {
    const F = near.filter(o => o.q.side === side && !o.b.wide).flatMap(({ b }) => { const m = fronts(b), c = Math.cos(b.th), s = Math.sin(b.th); return Array.from({ length: m }, (_, a) => { const u = ((a + .5) / m - .5) * b.w, x = b.x + u * c + b.d / 2 * s, z = b.z - u * s + b.d / 2 * c; return { b, a, x, z, s: on(x, z).s }; }); }).sort((a, b) => a.s - b.s), P = shops.filter(p => p.side === side && !p.large).sort((a, b) => a.s - b.s);
    // cheapest matching that never swaps two neighbours; leaving a shop out costs 24 m
    const C = [Array(F.length + 1).fill(0)], pick = []; for (let i = 1; i <= P.length; i++) { C[i] = [i * 24]; pick[i] = [0]; for (let j = 1; j <= F.length; j++) { const o = [C[i][j - 1], C[i - 1][j] + 24, C[i - 1][j - 1] + Math.abs(F[j - 1].s - P[i - 1].s)], k = o.indexOf(Math.min(...o)); C[i][j] = o[k]; pick[i][j] = k; } }
    for (let i = P.length, j = F.length; i > 0 && j > 0;) { const k = pick[i][j]; if (k === 0) j--; else { if (k === 2) { hang(P[i - 1].n, F[j - 1]); P[i - 1].done = true; j--; } i--; } }
    // the footprints miss some shops: those get a small building of their own in the gap where the pin is
    for (const p of P) if (!p.done) for (let t = 0; t < 21 && !p.done; t++) { const o = lot(at(p.s + (t % 2 ? -1 : 1) * Math.ceil(t / 2) * 2), side, p.n); if (o) { hang(p.n, o); p.done = true; } }
  }
}
/** Hangs every real name on the nearest free shop front. The pins are good to about a house or two, so this is close, not exact. */
function hangNames() {
  const near = new Map(), K = 40, k = (x, z) => Math.floor(x / K) + ',' + Math.floor(z / K); for (const b of W.buildings) if (!b.part && !b.hid && b.w > 2.6 && b.i < 900000) { const q = k(b.x, b.z); near.get(q)?.push(b) ?? near.set(q, [b]); }
  W.nameAt = []; const hang = (n, { b, a, x, z }) => { (b.names ||= {})[a] = n; if (b.kind !== 3) b.kind = 1; W.nameAt.push({ x, z, h: b.th, n, b, name: W.names[n][2].replace('|', ' '), kind: W.names[n][3], off: Math.hypot(x - W.names[n][0], z - W.names[n][1]) }); };
  for (const st of W.streets) hangStreet(st, hang);
  W.names.forEach(([x, z], n) => { if (n < W.pinned.length) return;
    let best = null, bd = 34; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const b of near.get(k(x + i * K, z + j * K)) || []) {
      const m = fronts(b), c = Math.cos(b.th), s = Math.sin(b.th); for (let a = 0; a < m; a++) { if (b.names?.[a] !== undefined) continue; const u = ((a + .5) / m - .5) * b.w, X = b.x + u * c + b.d / 2 * s, Z = b.z - u * s + b.d / 2 * c, inside = Math.abs((x - b.x) * c - (z - b.z) * s) < b.w / 2 && Math.abs((x - b.x) * s + (z - b.z) * c) < b.d / 2, d = (inside ? .3 : 1) * Math.hypot(X - x, Z - z) + (b.kind === 1 ? 0 : b.kind === 3 ? 4 : 9); if (d >= bd) continue; if (b.front === undefined) b.front = !solidAt(b.x + (b.d / 2 + 1.6) * s, b.z + (b.d / 2 + 1.6) * c, 0, .3) && nearestRoad(b.x + b.d / 2 * s, b.z + b.d / 2 * c, 0, 40, 0)?.d < 14; if (b.front) { bd = d; best = { b, a, x: X, z: Z }; } } }
    if (best) hang(n, best);
  });
  W.road = {}; for (const st of W.streets) for (const r of st.shops) W.road[W.names.indexOf(r)] = st.name; const spare = [], NOT = new Set([1, 2, 4, 5, 11, 13]), free = W.buildings.filter(b => !b.part && !b.hid && !b.deep && !b.wide && b.kind !== 3 && b.w > 2.6 && b.i < 900000), rest = () => free.flatMap(b => { const m = fronts(b), c = Math.cos(b.th), s = Math.sin(b.th); return Array.from({ length: m }, (_, a) => { const u = ((a + .5) / m - .5) * b.w; return { b, a, x: b.x + u * c + b.d / 2 * s, z: b.z - u * s + b.d / 2 * c }; }).filter(f => b.names?.[f.a] === undefined && !(f.a === 0 && (NOT.has(b.use) || typeof b.use === 'string'))); });
  const open = f => { const { b } = f; if (b.front === undefined) b.front = !solidAt(b.x + (b.d / 2 + 1.6) * Math.sin(b.th), b.z + (b.d / 2 + 1.6) * Math.cos(b.th), 0, .3) && nearestRoad(b.x + b.d / 2 * Math.sin(b.th), b.z + b.d / 2 * Math.cos(b.th), 0, 40, 0)?.d < 14; return b.front; };
  const by = L => { const x0 = Math.min(...L.map(q => q[0])) - 40, x1 = Math.max(...L.map(q => q[0])) + 40, z0 = Math.min(...L.map(q => q[1])) - 40, z1 = Math.max(...L.map(q => q[1])) + 40; return (x, z) => x > x0 && x < x1 && z > z0 && z < z1; };
  let plots = []; const walls = f => plots.filter(([x, z, L, th]) => { const dx = x - f.x, dz = z - f.z, s = Math.sin(f.b.th), c = Math.cos(f.b.th), v = dx * s + dz * c, u = dx * c - dz * s; return v > -.5 && v < 7 && Math.abs(u) < L / 2 + 1.5 && Math.abs(Math.sin(th) * s + Math.cos(th) * c) > .7; });
  // the market streets: nearly every house has a shop below, and no compound wall in front of it
  for (const st of W.boards.streets) if (st.bazar) { const inBox = by(st.line), gone = new Set(); plots = W.plots.filter(q => inBox(q[0], q[1])); for (const f of alongLine(st.line, rest().filter(f => inBox(f.x, f.z) && open(f)))) if (f.b.kind !== 1 && !f.b.use && f.b.w < 16 && hash(f.b.i * 6.1) < .82) { f.b.kind = 1; for (const q of walls(f)) gone.add(q); } W.plots = W.plots.filter(q => !gone.has(q)); }
  for (const st of W.boards.streets) { const ids = st.shops.map((_, i) => st.first + i); if (!st.line) { spare.push(...ids); continue; } const inBox = by(st.line); plots = W.plots.filter(q => inBox(q[0], q[1])); spare.push(...hangAlong(st.line, ids, rest().filter(f => inBox(f.x, f.z) && open(f) && !walls(f).length), (n, f) => { W.road[n] = st.name.split(',')[0]; hang(n, f); })); }
  // real names of the town whose street is not known: anywhere among the shops of the middle of town
  const F = rest().filter(f => f.b.kind === 1 && Math.hypot(f.x - 300, f.z + 200) < 1300 && open(f)).sort((a, b) => hash(a.x) - hash(b.x)); spare.slice(0, F.length).forEach((n, i) => hang(n, F[i])); W.adrift = spare.length;
}
/** After the last building stands: an invented board for every shop still without one, and the sheet with the pictures of all boards. */
function finishBoards(opt) {
  const all = new Set(W.buildings); W.nameAt = W.nameAt.filter(q => all.has(q.b) && Object.values(q.b.names).includes(q.n)); const cell = W.cell, list = [], add = n => { if (cell[n] === undefined || !list[cell[n]]) { cell[n] = list.length; list.push([W.names[n][2], W.names[n][3], n, W.boards.hi[W.names[n][2]], W.road[n]]); } };
  for (const n of Object.keys(cell).map(Number).sort((a, b) => cell[a] - cell[b])) add(n); for (const q of W.nameAt) add(q.n); for (const b of W.buildings) for (const k in b.names || {}) add(b.names[k]);
  const first = W.names.length, local = localBoards(TX.LOCAL_COLS * TX.LOCAL_ROWS); if (list.length > TX.NAME_COLS * TX.NAME_ROWS) console.warn('names sheet too small', list.length); for (const [t, k] of local) W.names.push([1e6, 1e6, t, k]);
  const bare = []; for (const b of W.buildings) if (b.kind === 1 && !b.wide && !b.deep) { const m = fronts(b), c = Math.cos(b.th), s = Math.sin(b.th); for (let a = 0; a < m; a++) if (b.names?.[a] === undefined && !(a === 0 && b.use && !TX.BY_USE[b.use])) { const u = ((a + .5) / m - .5) * b.w; bare.push({ b, a, kind: a === 0 && b.use ? TX.BY_USE[b.use] : '', x: b.x + u * c + b.d / 2 * s, z: b.z - u * s + b.d / 2 * c }); } }
  hangLocal(bare, local, first); W.localNames = first; W.bare = bare.length; M.names.map = TX.nameAtlas(list, opt.aniso, opt.low, drawBoard); M.local.map = TX.nameAtlas(local.map(([t, k], i) => [t, k, first + i]), opt.aniso, opt.low, drawBoard, TX.LOCAL_COLS, TX.LOCAL_ROWS, .75);
}
/** what is sold behind this spot on the pavement: the kind of the nearest shop front within seven metres */
const tradeAt = (x, z) => { let best = null, bd = 7; for (const b of W.buildings) { if (b.kind !== 1 || Math.abs(b.x - x) > 24 || Math.abs(b.z - z) > 24) continue; const c = Math.cos(b.th), s = Math.sin(b.th), k = fronts(b); for (let a = 0; a < k; a++) { const u = ((a + .5) / k - .5) * b.w, d = Math.hypot(b.x + u * c + b.d / 2 * s - x, b.z - u * s + b.d / 2 * c - z); if (d < bd) { bd = d; best = KH.trade(kindAt(b, a), W.names[b.names?.[a] ?? b.loc?.[a]]?.[2]) || 'none'; } } } return best; };
const kindAt = (b, a) => { const real = b.names?.[a], loc = b.loc?.[a]; return real !== undefined ? W.names[real][3] : isOpen(b, a) ? loc !== undefined ? W.names[loc][3] : TX.BY_USE[b.use] || 'general' : 'shut'; };
/** the open shops of a house: null, or for every front what is sold there (null where the front stays flat) */
const shopType = (b, a) => openOf(b)?.[a] || kindAt(b, a);
const openOf = b => b.open !== undefined ? b.open : b.open = KH.canOpen(b) ? Array.from({ length: fronts(b) }, (_, a) => KH.trade(kindAt(b, a), W.names[b.names?.[a] ?? b.loc?.[a]]?.[2])) : null;
const roomAt = (b, a) => ({ w: b.w / fronts(b), D: KH.depthOf(b), n: b.i * 1.37 + a * 11.3, type: b.open[a] });
/** share of dead street lamps: from the count in Amar Ujala, October 2026 (five on DC Road, six between Imli Chauraha and Mela Maidan, seven on Gola Road, six in Sikatiha); one in ten elsewhere is a guess */
const DARK = [['Naurangabad Road, Aira Road', .45, 700], ['Gola Road', .3, 900], ['Mela Road', .22, 0]], darkAt = (x, z) => { for (const [n, k, far] of DARK) { const L = W.boards?.streets.find(s => s.name === n)?.line; if (!L) continue; let run = 0; for (let i = 1; i < L.length && !(far && run > far); i++) { if (segDist(L[i - 1], L[i], x, z) < 16) return k; run += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); } } return .1; };
const pickSign = (b, a) => { const L = TX.useSigns[b.use]; return L[(b.i + a) % L.length]; };
/** cantilevered balcony on the street side, with a grille or a low wall */
function balcony(far, p, b, H) {
  p.at(b.x, 0, b.z, b.th); far.at(b.x, 0, b.z, b.th); const w = b.w * .94 / 2, z = b.d / 2, o = .95, grille = hash(b.i * 4.4) < .55, c = grille ? ['#3a4a52', '#7a2f25', '#2f5a48'][H * 3 | 0] : '#' + COLORS[hash(b.i * 3.1) * COLORS.length | 0].getHexString();
  for (let f = 1; f < Math.min(b.fl, 5); f++) {
    const y = f * b.fh - .12, t = y + 1; far.box(w * 2, .13, o, 0, y, z + o / 2, '#cfc8b8', { bottom: true });
    if (grille) { for (const h of [.35, .68, 1]) { p.quad([-w, y + h - .05, z + o], [w, y + h - .05, z + o], [w, y + h, z + o], [-w, y + h, z + o], c); for (const s of [-1, 1]) p.quad([s * w, y + h - .05, z], [s * w, y + h - .05, z + o], [s * w, y + h, z + o], [s * w, y + h, z], c); } const n = Math.min(12, Math.round(w * 2 / .7)); for (let i = 0; i <= n; i++) { const x = -w + 2 * w * i / n; p.quad([x - .025, y, z + o], [x + .025, y, z + o], [x + .025, t, z + o], [x - .025, t, z + o], c); } }
    else { far.box(w * 2, .92, .09, 0, y + .1, z + o - .05, c); for (const s of [-1, 1]) p.box(.09, .92, o, s * (w - .05), y + .1, z + o / 2, c); }
  }
}
/** columns left standing for a floor still to be built, a common sight on UP rooftops */
function rebar(p, b) { p.at(b.x, 0, b.z, b.th); const y = b.h - .75, n = b.w > 9 ? 3 : 2; for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const x = (i / (n - 1) - .5) * (b.w - .5), z = s * (b.d / 2 - .25); p.box(.26, 1.15, .26, x, y, z, '#a39c90'); for (const q of [-.08, .08]) p.quad([x + q - .014, y + 1.1, z + q], [x + q + .014, y + 1.1, z + q], [x + q + .05, y + 1.95, z + q], [x + q + .02, y + 1.95, z + q], '#6b3a24'); } }
const NONE = Object.assign(new Batch(), { none: true, tri() { }, quad() { }, box() { }, prism() { }, geo() { }, cyl() { }, stamp() { } }), NONE4 = [NONE, NONE, NONE, NONE];
const hasBalcony = b => !b.ghar && !b.wide && !b.deep && b.kind < 2 && b.fl > 1 && b.w > 3.4 && !b.part && hash(b.i * 2.3) < (W.low ? .34 : .6);
/** what a residential lane is paved with: 1 interlocking bricks, 2 cast slabs, 0 worn tar. Photos show bricks in Hidayat Nagar; elsewhere it is invented */
const laneKind = e => { const m = e.pts[e.pts.length >> 1], h = hash(e.id * 1.9 + 4); return m.x > 1230 && m.x < 1780 && m.z > -1250 && m.z < -640 || h < .42 ? 1 : h < .7 ? 2 : 0; };
const LITTER = ['#e4e2dc', '#cfdbe2', '#c8372f', '#e0b23a', '#3f78b0', '#b9a888', '#2e2c2c', '#d8d2c2', '#8a9a4a'];
/** tells whether a spot lies on another road that meets this one, or in water */
const joins = e => { const L = [...W.adj[e.u], ...W.adj[e.v]].filter(q => q !== e); return (x, z) => L.some(q => q.pts.some((B, i) => i && segDist([q.pts[i - 1].x, q.pts[i - 1].z], [B.x, B.z], x, z) < q.w / 2 + .1)) || inWater(x, z); };
/** Everything small in a chunk. p takes what is seen from far, near takes four pieces that are only made and drawn close by; either may be NONE. */
/** is this taken in at night? Boards, crates, and most motorcycles, except at the station and the hospital */
const takenIn = ([kind, x, z]) => kind === 'board' || kind === 'crates' || (kind === 'moto' || kind === 'scoot') && hash(x * 2.3 + z * 1.9) < .82 && Math.hypot(x + 22, z + 361) > 80 && Math.hypot(x - 448, z + 175) > 80;
/** near[4 to 7], where given, are for what goes in at night */
function* smalls(c, p, near) {
  const P0 = p, q4 = (x, z) => near[(x > c.x ? 1 : 0) + (z > c.z ? 2 : 0)], q8 = (x, z) => near[(x > c.x ? 5 : 4) + (z > c.z ? 2 : 0)] || q4(x, z);
  let n0 = 0; for (const it of c.y) { if (!(++n0 & 15)) yield; const [kind, x, z, th, col] = it, p = (takenIn(it) ? q8 : q4)(x, z); if (kind === 'board') { p.at(x, 0, z, th); p.box(.62, .95, .05, 0, .02, 0, col); p.quad([-.27, .1, .03], [.27, .1, .03], [.27, .9, .03], [-.27, .9, .03], '#f0dcae'); p.quad([-.22, .55, .035], [.22, .55, .035], [.22, .72, .035], [-.22, .72, .035], '#b3201b'); } else if (kind === 'tree') { const s = 1 + hash(x) * .5; P0.at(0, 0, 0); leafyTree(P0, x, 0, z, 4.2 * s, 3.2 * s, hash(z) < .5 ? 1 : 0, x, .8 + hash(z) * .3); } else p.stamp(kind === 'crates' ? T.crates : kind === 'twin' ? T.twin : T[kind + col] ||= T[kind](col), x, 0, z, th); }
  yield; for (const [x, z, L, th, t] of c.w) { plotWall(p, q4(x, z), x, z, L, th, t); if (!(++n0 & 7)) yield; } yield;
  if (near !== NONE4 && c.n.length) NH.drawWeeds(q4, c.n);
  if (near !== NONE4) for (const e of c.e) if (e.kach) { KC.verge(e, .075, { along, at: q4, busy: joins(e) }); yield; }
  if (near !== NONE4) for (const e of c.e) if (!e.deck && e.rank < 2) { GL.draw(e, (x, z) => { const n = q4(x, z); n.at(0, 0, 0, 0); return n; }, along, T); yield; }
  if (near !== NONE4) for (const e of c.e) if (!e.deck && e.rank < 4) for (let s = 3, i = 0; s < e.len - 3; s += 2.6 + hash(e.id + s) * 7, i++) { const a = along(e, s), sd = i % 2 ? 1 : -1, o = sd * (e.w / 2 - .5 + hash(s * 3.1 + e.id) * 2), x = a.x + Math.cos(a.h) * o, z = a.z - Math.sin(a.h) * o, r = .07 + hash(s * 7.7) * .13, t = hash(s * 5.3) * TAU, u = Math.cos(t) * r, v = Math.sin(t) * r, y = .1 + e.rank * .012, n = q4(x, z); n.at(0, 0, 0, 0); n.quad([x - u, y, z - v], [x + v * .7, y + .05, z - u * .7], [x + u, y + .01, z + v], [x - v * .7, y + .04, z + u * .7], LITTER[hash(s * 9.1 + e.id) * 9 | 0]); }
  for (let b of c.b) { yield; if (b.mk) facade(p, q4(b.x, b.z), b, ageOf(b)); yield; b = stepBack(b);
    const co = Math.cos(b.th), si = Math.sin(b.th), at = (x, z) => [b.x + x * co + z * si, b.z - x * si + z * co], H = hash(b.i * 1.7), np = q4(b.x, b.z), bal = hasBalcony(b);
    if (bal) balcony(p, np, b, H); if (!np.none && !b.ghar && !b.mk) dress(np, b, bal, q8(b.x, b.z)); yield; if (b.kind === 2 && b.w * b.d > 28 && H < .75 || b.kind === 0 && H > .86) rebar(p, b);
    if (!np.none && openOf(b)) for (let a = 0; a < b.open.length; a++) { if (!b.open[a]) continue; const q = roomAt(b, a), [x, z] = at((a + .5 - b.open.length / 2) * q.w, b.d / 2); const nd = q8(b.x, b.z); nd.at(x, 0, z, b.th); KH.goods(nd, q); yield; }
    if (b.kind === 1 && !b.wide && !np.none) { const k = fronts(b), w = b.w / k; for (let a = 0; a < k; a++) { yield; const [x, z] = at((a + .5 - k / 2) * w, b.d / 2); if (SAAMAN.busy(b)) { np.at(x, 0, z, b.th); SAAMAN.draw(np, b, a, w); const nd = q8(b.x, b.z); nd.at(x, 0, z, b.th); SAAMAN.wares(nd, b, a, w, shopType(b, a), hash(b.i + a * 9) < .6); } if (hash(b.i + a * 9) < .6) { const p = np; p.at(x, 0, z, b.th); const col = AWN[hash(b.i * 5 + a) * AWN.length | 0], hw = w * .46, L = 1.15; const st = Math.max(2, Math.round(w / .8)); for (let q = 0; q < st; q++) { const xa = -hw + 2 * hw * q / st, xb = -hw + 2 * hw * (q + 1) / st; p.quad([xa, 2.2, L], [xb, 2.2, L], [xb, 2.68, .05], [xa, 2.68, .05], q % 2 ? '#f4ead6' : col); } } } }
    if (b.w * b.d > 34 && b.kind < 2 && H > .3 && H < .5) { const [x, z] = at(b.w * .3, b.d * .2); np.stamp(T.dish, x, b.h - .75, z, H * 40); }
    if (b.w * b.d > 30 && b.kind < 3 && H < .42) { const [x, z] = at((H - .2) * b.w, -b.d * .25); p.stamp(T.tank, x, b.h - .75, z, H * 9); }
    if (b.kind === 0 && b.w * b.d > 45 && H > .6) { p.at(...[at(0, -b.d * .25)].map(a => [a[0], b.h - .75, a[1]])[0], b.th); stairRoom(p, np, b, at(0, -b.d * .25)); }
  }
}
const nearGap = (x, z, px, pz) => Math.hypot(Math.max(0, Math.abs(x - px) - CH / 2), Math.max(0, Math.abs(z - pz) - CH / 2)), nearLod = () => (W.low ? 95 : LOD) + 45;
function* buildNear(c) { const near = [0, 1, 2, 3, 4, 5, 6, 7].map(() => new Batch()); yield* smalls(c, NONE, near); const out = []; for (let i = 0; i < 8; i++) { const q = near[i]; yield; if (!q.pos.length) continue; const f = new THREE.Mesh(lean(yield* q.steps()), M.fx); f.castShadow = f.receiveShadow = true; f.userData = { x: c.x + (i & 1 ? 50 : -50), z: c.z + (i & 2 ? 50 : -50), day: i > 3 }; if (q.pani) f.add(paniMesh(q.pani)); if (q.chhaap) { const g = new THREE.Mesh(flat(q.chhaap), chhaap(M.goods.map.anisotropy)); g.receiveShadow = true; f.add(g); } out.push(f); near[i] = null; } const pl = [newFlat(), newFlat()]; for (const it of c.y) if (it[0] === 'moto' || it[0] === 'scoot') NO.quad(pl[takenIn(it) ? 1 : 0], it[0], it[1], it[2], it[3]); pl.forEach((q, i) => { if (!q.pos.length) return; const f = new THREE.Mesh(flat(q), NO.stillPlates()); f.userData = { x: c.x, z: c.z, day: i > 0, far: 60 }; out.push(f); }); if (!c.group) { for (const f of out) { f.geometry.dispose(); for (const k of f.children) k.geometry.dispose(); } return; } const L = c.near = []; for (const f of out) { if (c.near !== L) { f.geometry.dispose(); for (const k of f.children) k.geometry.dispose(); continue; } L.push(f); c.group.add(f); yield 1; } } // you may have gone again before the last piece is up
function dropNear(c) { for (const f of c.near || []) { c.group.remove(f); f.geometry.dispose(); for (const k of f.children) k.geometry.dispose(); } c.near = null; }
/** shops with a real open front: the body of the house starts behind them */
const stepBack = b => b.deep ? { ...b, x: b.x - Math.sin(b.th) * b.deep / 2, z: b.z - Math.cos(b.th) * b.deep / 2, d: b.d - b.deep } : b;
function* buildChunk(c) {
  c.fronts = null; if (!tplReady) { templates(); tplReady = true; } if (!W.lampsAt) { W.lampsAt = new Map(); const cells = [...W.chunks.values()]; for (const l of W.lampList || []) { const c = cells.find(c => Math.abs(c.x - l[0]) <= CH / 2 && Math.abs(c.z - l[2]) <= CH / 2); if (c) W.lampsAt.get(c)?.push(l) || W.lampsAt.set(c, [l]); } } const G = new THREE.Group(), p = new Batch(), pd = new Batch(), pn = new Batch(), sg = newFlat(), nm = newFlat(), lo = newFlat(), fr = newFlat(), rd = newFlat(), dc = newFlat(), gaps = [], wires = [], gl = newFlat(), r = rng((c.x * 73 + c.z * 191) | 0);
  yield* smalls(c, p, NONE4); yield;
  if (c.b.length) {
    const g = new THREE.InstancedBufferGeometry(); g.index = box.index; g.attributes = { ...box.attributes }; const n = c.b.length, dim = new Float32Array(n * 4), cut = new Float32Array(n * 2), kind = new Float32Array(n * 4), me = new THREE.InstancedMesh(g, M.wall, n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new V(0, 1, 0);
    for (let i = 0; i < c.b.length; i++) { if (!(i & 3)) yield; const b = stepBack(c.b[i]);
      me.setMatrixAt(i, m.compose(new V(b.x, 0, b.z), q.setFromAxisAngle(up, b.th), new V(b.w, b.h, b.d))); me.setColorAt(i, COLORS[hash(b.i * 3.1) * COLORS.length | 0]); dim.set([b.w, b.h, b.d, b.names ? hash(b.i) + 2 : hash(b.i)], i * 4); kind.set([b.kind + (b.mk ? 4 : 0), b.fl, b.fh, ageOf(b)], i * 4);
      const co = Math.cos(b.th), si = Math.sin(b.th), at = (x, z) => [b.x + x * co + z * si, b.z - x * si + z * co], H = hash(b.i * 1.7);
      const bal = hasBalcony(b); if (b.deep) continue; const op = openOf(b); if (op) { cut[i * 2] = op.length; cut[i * 2 + 1] = op.reduce((m, t, a) => m + (t ? 2 ** a : 0), 0); }
      // over the busy streets the boards lean forward so that people below can read them; iron struts hold them, and an old board without lettering often hangs above
      const lean = (o, a, x, y, z, w, h) => { const H = hash(b.i * 5.3 + a * 2.9); if (H > .62) return; const L = .22 + H * .55, s = Math.sin(b.th), c = Math.cos(b.th), n = o.pos.length; for (let i = n - 6; i < n; i += 3) { o.pos[i] += s * L; o.pos[i + 2] += c * L; } for (let i = n - 12; i < n; i += 3) o.nor[i + 1] = -L / h * .7; p.at(x, 0, z, b.th); for (const u of [-w / 2 + .02, w / 2 - .02]) { p.tri([u, y, .1], [u, y + h, .1 + L], [u, y + h, .02], '#4c4a47'); p.tri([u, y + h, .1 + L], [u, y, .1], [u, y + h, .02], '#4c4a47'); } p.quad([-w / 2, y + h, .1 + L], [w / 2, y + h, .1 + L], [w / 2, y + h, 0], [-w / 2, y + h, 0], '#5b5854'); p.quad([w / 2, y, .1], [-w / 2, y, .1], [-w / 2, y + h, .1 + L], [w / 2, y + h, .1 + L], '#6b6761');
        if (b.fl > 1 && H < .3 && y + h + 1.5 < b.h) { const y1 = y + h + .25, W1 = w * (.55 + H), u = (H - .15) * 3 * (w - W1), h1 = 1 + H, L1 = .45 + H, C = ['#8f8c86', '#7f8f98', '#a39a86', '#6f3430'][hash(b.i + a * 7) * 4 | 0]; p.quad([u - W1 / 2, y1, .16], [u + W1 / 2, y1, .16], [u + W1 / 2, y1 + h1, .16 + L1], [u - W1 / 2, y1 + h1, .16 + L1], C); p.quad([u + W1 / 2, y1, .14], [u - W1 / 2, y1, .14], [u - W1 / 2, y1 + h1, .14 + L1], [u + W1 / 2, y1 + h1, .14 + L1], '#57534e'); for (const [e, f] of [[y1, .16], [y1 + h1 - .05, .16 + L1]]) p.box(W1 + .04, .05, .05, u, e, f, '#4a3a30', { bottom: true }); for (const t of [-1, 1]) { p.quad([u + t * W1 / 2 - .025, y1, .19], [u + t * W1 / 2 + .025, y1, .19], [u + t * W1 / 2 + .025, y1 + h1, .19 + L1], [u + t * W1 / 2 - .025, y1 + h1, .19 + L1], '#4a3a30'); p.box(.035, .035, L1 + .16, u + t * W1 * .4, y1 + h1 - .1, (L1 + .16) / 2, '#4a3a30', { bottom: true }); } } };
      const board = (a, x, y, z, w, h, out) => { const n = b.names?.[a]; if (n !== undefined) signQuad(nm, W.cell[n], x, y, z, b.th, w, h, out, TX.NAME_COLS, W.rows); else signQuad(lo, b.loc[a] - W.localNames, x, y, z, b.th, w, h, out, TX.LOCAL_COLS, TX.LOCAL_ROWS); };
      LIT = litOf(b.x, b.z); if (b.kind === 3 && b.names && !b.wide) { const [x, z] = at(0, b.d / 2); board(0, x, b.fh - .4, z, Math.min(6.2, b.w * .8), 1.4, .2); } else if (b.kind === 3 && b.use === 1 && !b.part) { const [x, z] = at(0, b.d / 2); signQuad(sg, pickSign(b, 0), x, b.fh - .5, z, b.th, Math.min(5.6, b.w * .8), 1.4, .2); }
      if (b.wide) { const m = Math.max(1, Math.round(b.w / 5.2)), kd = W.names[b.names[0]][3], fh = Math.min(b.h - .8, 3.1); for (let a = 0; a < m; a++) { const [x, z] = at((a + .5 - m / 2) * b.w / m, b.d / 2); signQuad(fr, FRONT[kd], x, .06, z, b.th, b.w / m, fh, .06, FRONT_COLS, FRONT_ROWS); } const [x, z] = at(0, b.d / 2), W1 = Math.min(b.w * .94, 11); board(0, x, b.h - 1.4 - W1 / 4.8, z, W1, W1 / 4.8, .25); } else if (b.kind === 1) { const k = clamp(Math.round(b.w / 4.4), 1, 4), w = b.w / k; for (let a = 0; a < k; a++) { const [x, z] = at((a + .5 - k / 2) * w, b.d / 2); const real = b.names?.[a], loc = b.loc?.[a], kd = real !== undefined ? W.names[real][3] : isOpen(b, a) ? loc !== undefined ? W.names[loc][3] : TX.BY_USE[b.use] || 'general' : 'shut'; LIT = litOf(x, z, kd); if (kd !== 'shut') (c.fronts ||= []).push({ x, z, h: b.th, W: w * .97, H: Math.min(2.8, b.fh - .3), kd, room: op?.[a] ? roomAt(b, a) : null }); if (op?.[a]) { const q = roomAt(b, a), s0 = Math.sin(b.th), c0 = Math.cos(b.th); p.at(x, 0, z, b.th); KH.room(p, q); const u0 = fr.uv.length; signQuad(fr, FRONT[q.type === 'bartan' ? 'steel' : q.type === 'shoes' ? 'general' : kd], x - s0 * q.D, .2, z - c0 * q.D, b.th, w - .2, KH.TOP - .2, .02, FRONT_COLS, FRONT_ROWS); const hi = Math.max(...fr.uv.slice(u0).filter((_, i) => i % 2)), lo = Math.min(...fr.uv.slice(u0).filter((_, i) => i % 2)); for (let i = u0 + 1; i < fr.uv.length; i += 2) if (fr.uv[i] < hi - 1e-6) fr.uv[i] = lo + (hi - lo) * .36; } else signQuad(fr, FRONT[kd], x, .06, z, b.th, w * .97, Math.min(2.75, b.fh - .3), .06, FRONT_COLS, FRONT_ROWS); if (real !== undefined || loc !== undefined) board(a, x, bal ? b.fh - .06 : 2.62, z, Math.min(w * .96, 4.8), 1.05, bal ? 1.02 : .14), !bal && SAAMAN.busy(b) && lean(real !== undefined ? nm : lo, a, x, 2.62, z, Math.min(w * .96, 4.8), 1.05); else signQuad(sg, b.use ? pickSign(b, a) : 0, x, bal ? b.fh - .06 : 2.62, z, b.th, Math.min(w * .94, 4.6), .98, bal ? 1.02 : .14);  if (SAAMAN.busy(b)) { p.at(...[at(0, b.d / 2)].map(q => [q[0], 0, q[1]])[0], b.th); SAAMAN.boards(b, a, k, w, shopType(b, a), bal, (key, u, y, o, W1, H1, t) => { const [X, Z] = at(u, b.d / 2 + o); signQuad(sg, TX.landmarkIndex[key], X, y, Z, b.th + t, W1, H1, .008); }, p); } } } LIT = 1;
    }
    g.setAttribute('iShop', new THREE.InstancedBufferAttribute(cut, 2)); g.setAttribute('iDim', new THREE.InstancedBufferAttribute(dim, 4)); g.setAttribute('iKind', new THREE.InstancedBufferAttribute(kind, 4)); me.castShadow = me.receiveShadow = true; me.computeBoundingSphere(); G.add(me);
  }
  for (const e of c.e) { yield;
    const main = e.rank >= 4 && !W.coreRoads.has(e), y = .055 + e.rank * .012 + (e.id % 7) * .0012, h = hash(e.id), core = W.coreRoads.has(e), ct = e.coat, col = ct ? ct[0] : core ? e.wear < 1 ? [.33, .33, .335] : [.41, .4, .385] : e.rank >= 3 ? e.wear < 1 ? [.25, .25, .265] : [.35, .345, .34] : e.rank === 2 ? e.wear < 1 ? [.33, .33, .335] : [.42, .41, .395] : e.rank === 0 ? [.78, .66, .47] : h < .3 ? [.74, .6, .5] : [.72, .69, .63];
    const deck = !!e.deck, line = deck ? Array.from({ length: Math.ceil(e.len / 2.5) + 1 }, (_, i) => { const s = Math.min(e.len, i * 2.5), q = along(e, s); return { x: q.x, z: q.z, y: lift(e, s) }; }) : e.pts;
    if (!deck) ribbon(rd, e.pts, e.w + (e.bank ? .7 : core && !e.ditch ? 11 : e.ditch === 2 ? .5 : 2.6), .02 + e.rank * .003, core ? [.69, .64, .565] : [.92, .8, .62], .02, .48, 8); const pave = ct || main || core || e.rank !== 1 ? 0 : W.galis.has(e) ? 1 : laneKind(e); if (!e.kach) ribbon(rd, line, e.w, y, pave === 1 ? [.8, .74, .7] : pave === 2 ? [.86, .84, .8] : col, ct ? ct[1] : main ? .5 : pave ? .5 + pave * .5 : 0, ct ? ct[2] : main ? 1 : pave ? 1 + pave * .5 : .5, 8);
    if (e.lined === 6) for (const u of [-1, 1]) ribbon(rd, e.cum.map(s => { const m = along(e, s), o = u * (e.w / 4 + .12); return { x: m.x + Math.cos(m.h) * o, z: m.z - Math.sin(m.h) * o }; }), e.w / 2 - .5, y + .004, col, .5, 1, 8); // each carriageway has its own edge lines and dashes
    if (!deck && !core && !e.kach && e.rank < 3 && !W.dual.has(e) && !W.galis.has(e) && e.len > 14 && W.drained(e) && !CROSS.some(k => Math.hypot(k[0] - along(e, e.len / 2).x, k[1] - along(e, e.len / 2).z) < 38)) for (const s of [-1, 1]) { const o = s * (e.w / 2 + .42), side = []; for (let q = 5; ; q += 6) { const m = along(e, Math.min(q, e.len - 5)); side.push({ x: m.x + Math.cos(m.h) * o, z: m.z - Math.sin(m.h) * o }); if (q >= e.len - 5) break; } if (side.length < 2) continue; ribbon(rd, side, .62, .062, [.95, .93, .88], .02, .1, 8); ribbon(rd, side, .3, .066, [.24, .25, .22], .02, .1, 8); }
    for (const nd of [e.pts[0], e.pts[e.pts.length - 1]]) { const b = rd.pos.length / 3; for (let i = 0; i < 9; i++) { const a = i / 8 * TAU; rd.pos.push(nd.x + (i ? Math.cos(a) * e.w / 2 : 0), y - .003, nd.z + (i ? Math.sin(a) * e.w / 2 : 0)); rd.nor.push(0, 1, 0); rd.uv.push(.25 + (ct ? ct[1] : pave ? .5 + pave * .5 : 0) + (i ? Math.cos(a) * .1 : 0), i ? Math.sin(a) * .3 : 0); rd.col.push(...(pave === 1 ? [.8, .74, .7] : pave === 2 ? [.86, .84, .8] : col)); } for (let i = 1; i <= 8; i++) rd.idx.push(b, b + (i % 8) + 1, b + i); }
    if (e.foot) for (const sd of [-1, 1]) { const o = sd * (e.w / 2 + e.foot / 2 + .12), P = []; for (let q = 0; ; q += 5) { const m = along(e, Math.min(q, e.len)), x = m.x + Math.cos(m.h) * o, z = m.z - Math.sin(m.h) * o; if ([...W.adj[e.u], ...W.adj[e.v]].some(k => k !== e && k.pts.some((B, i) => i && segDist([k.pts[i - 1].x, k.pts[i - 1].z], [B.x, B.z], x, z) < k.w / 2 + (k.foot && Math.abs(k.rank - e.rank) < 3 ? .2 : 1)))) { if (P.length > 1) { ribbon(rd, P, e.foot, .052, [.6, .53, .47], 1, 1.5, 8); } P.length = 0; } else P.push({ x, z }); if (q >= e.len) break; } if (P.length > 1) ribbon(rd, P, e.foot, .052, [.6, .53, .47], 1, 1.5, 8); }
    if (!deck) { const first = !e.felt; e.felt = true; const near = [...W.adj[e.u], ...W.adj[e.v]].filter(q => q !== e), hit = (x, z, r = .5) => near.some(q => { for (let i = 1; i < q.pts.length; i++) { const A = q.pts[i - 1], B = q.pts[i]; if (segDist([A.x, A.z], [B.x, B.z], x, z) < q.w / 2 + r) return true; } return false; }) || inWater(x, z);
      if (ct === COAT.new) GD.lip(rd, e, y, along, hit); else GD.wearOn(dc, e, y, e.kach ? 4 : ct === COAT.sand ? 3 : ct === COAT.cc ? 2 : ct ? 0 : pave, { along, holes: first ? gaps : null, busy: hit, rd, col, wet: core || e.carts?.length }); for (const s of GD.breakers(e)) { const m = along(e, s); if (hit(m.x, m.z, 5) || W.galis.has(e)) continue; GD.breaker(rd, m, e.w - .3, y); if (first) GD.addHole(m.x, m.z, e.w / 2, .8, m.h); } }
    if (e.kach) { KC.lane(e, rd, y, { along, at: () => p, busy: joins(e), holes: e.dug ? null : gaps }); e.dug = true; KC.poles(e, p, wires, { along, solidAt }); continue; }
    if (deck) continue; if ((e.rank >= 2 || h < .5) && !W.galis.has(e)) {
      const lamp = e.rank >= 3; let last = null; for (const q of e.poles || []) {
        if (!q) { last = null; continue; } const a = q, { x, z } = q;
        p.stamp(T.pole, x, 0, z, a.h); const dark = hash(x * 3.1 + z * 1.7) < (lamp ? darkAt(x, z) : .55); if (dark && lamp) p.stamp(T.dead, x, 0, z, a.h - Math.PI / 2); if (!dark) { p.stamp(lamp ? T.lamp : T.small, x, 0, z, a.h - Math.PI / 2); }
        if (last && !nearBridge((last.x + x) / 2, (last.z + z) / 2, 9)) for (const o of [-.7, 0, .7]) { let P = null; for (let i = 0; i <= 5; i++) { const t = i / 5, q = [last.x + (x - last.x) * t + Math.cos(a.h) * o, 7.42 - Math.sin(t * Math.PI) * .75, last.z + (z - last.z) * t - Math.sin(a.h) * o]; if (P) wires.push(...P, ...q); P = q; } } if (core || e.rank === 1) for (const k of [-9, 5]) { let P = null; const D = core ? e.w / 2 + 2.9 : e.w + 1.9, q0 = [x, 6.9, z], X = a.x - Math.cos(a.h) * D + Math.sin(a.h) * k, Z = a.z + Math.sin(a.h) * D + Math.cos(a.h) * k; if (!nearBridge(X, Z, 9) && (core || solidAt(X, Z, 5, 1))) for (let i = 0; i <= 5; i++) { const t = i / 5, q = [q0[0] + (X - x) * t, 6.9 - 1.5 * t - Math.sin(t * Math.PI) * .7, q0[2] + (Z - z) * t]; if (P) wires.push(...P, ...q); P = q; } } if (hash(x * 1.3 + z) < .6) for (let k = 0; k < 3; k++) { let P = null; const R = .28 + hash(x + k) * .4, X = (hash(z + k) - .5) * .9; for (let i = 0; i <= 9; i++) { const t = i / 9 * TAU, q = [x + (Math.cos(t) * R + X) * Math.cos(a.h), 6.7 + Math.sin(t) * R * 1.2 - k * .16, z - (Math.cos(t) * R + X) * Math.sin(a.h) + Math.sin(t * 2 + k) * .12]; if (P) wires.push(...P, ...q); P = q; } } /* coils of spare cable */ last = { x, z };
      }
    }
    for (const [x, z, h, t] of e.carts || []) { pd.stamp(T.cart, x, 0, z, h, 1, 1, t); for (const l of pd.lamps.splice(0)) (p.lamps ||= []).push([...l.slice(0, 7), 1]); pn.stamp(T.shut[hash(x + z) * 3 | 0], x, 0, z, h); }
  }
  yield; for (const [x, z, t] of c.t) { const s = .7 + hash(x + z * 3) * .6; if (t === 2) p.stamp(T.t2, x, 0, z, x * 7, s, s * (.9 + hash(z) * .25), .85 + hash(x) * .3); else { p.at(0, 0, 0); const k = t === 1 ? 2 : hash(x * 3.3) < .45 ? 1 : 0; leafyTree(p, x, 0, z, (t ? 6.6 : 3.4) * s, (t ? 1.9 : 3.1) * s, k, hash(x + z) * 50, .8 + hash(x) * .35); } }
  for (const [x, z] of c.tw) p.stamp(T.tower, x, 0, z, .4);
  if (c.f.length) { const o = newFlat(); for (const [x, z, w, d, k] of c.f) { const h = [2.5, 1.05, .55][k], u = k / 3 + .01, v = u + .31, a = w / 2, b = d / 2; const Q = (P, n, L, H) => { const m = Math.max(1, Math.round(L / 4.5)); for (let i = 0; i < m; i++) { const t0 = i / m, t1 = (i + 1) / m, L3 = (A, B, t) => A.map((q, j) => q + (B[j] - q) * t), B0 = o.pos.length / 3; o.pos.push(...L3(P[0], P[1], t0), ...L3(P[0], P[1], t1), ...L3(P[3], P[2], t1), ...L3(P[3], P[2], t0)); for (let q = 0; q < 4; q++) { o.nor.push(...n); o.col.push(1, 1, 1); } o.uv.push(u, 0, v, 0, v, H, u, H); o.idx.push(B0, B0 + 1, B0 + 2, B0, B0 + 2, B0 + 3); } };
    const X = [x - a, x + a], Z = [z - b, z + b]; Q([[X[0], 0, Z[1]], [X[1], 0, Z[1]], [X[1], h, Z[1]], [X[0], h, Z[1]]], [0, .4, 1], w, h / 3); Q([[X[1], 0, Z[0]], [X[0], 0, Z[0]], [X[0], h, Z[0]], [X[1], h, Z[0]]], [0, .4, -1], w, h / 3); Q([[X[1], 0, Z[1]], [X[1], 0, Z[0]], [X[1], h, Z[0]], [X[1], h, Z[1]]], [1, .4, 0], d, h / 3); Q([[X[0], 0, Z[0]], [X[0], 0, Z[1]], [X[0], h, Z[1]], [X[0], h, Z[0]]], [-1, .4, 0], d, h / 3); const rows = Math.round(d / 4.5); for (let i = 0; i < rows; i++) { const za = Z[1] - d * i / rows, zb = Z[1] - d * (i + 1) / rows; Q([[X[0], h, za], [X[1], h, za], [X[1], h, zb], [X[0], h, zb]], [0, 1, 0], w, 1); } } const f = new THREE.Mesh(flat(o), M.crop); f.receiveShadow = true; G.add(f); }
  yield; for (let i = 0; i < rd.uv.length; i += 2) rd.uv[i] *= .5; // four strips across the road texture
  if (rd.pos.length) { const f = new THREE.Mesh(flat(rd), M.road); f.receiveShadow = true; G.add(f); yield; }
  for (const q of gaps) GD.addHole(...q); if (dc.pos.length) { const f = new THREE.Mesh(flat(dc), M.wear); f.receiveShadow = true; f.renderOrder = 1; G.add(f); }
  if (sg.pos.length) G.add(new THREE.Mesh(flat(sg), M.sign)); if (nm.pos.length) G.add(new THREE.Mesh(flat(nm), M.names)); if (lo.pos.length) G.add(new THREE.Mesh(flat(lo), M.local)); if (fr.pos.length) { const f = new THREE.Mesh(flat(fr), M.front); f.receiveShadow = true; G.add(f); }
  if (c.n.length) { NH.drawCanal(p, c.n, leafyTree); G.add(NH.waterMesh(c.n)); }
  if (p.pos.length) { const f = new THREE.Mesh(lean(yield* p.steps()), M.fx); f.castShadow = f.receiveShadow = true; G.add(f); }
  c.sell = null; if (pd.pos.length) { const v = c.sell = { x: c.x, z: c.z, off: hash(c.x + c.z) * .5 }; for (const [k, q] of [['day', pd], ['night', pn]]) { const f = v[k] = new THREE.Mesh(lean(yield* q.steps()), M.fx); f.castShadow = f.receiveShadow = true; G.add(f); } }
  if (p.leaf) G.add(leafMesh(p.leaf)); if (p.pani) G.add(paniMesh(p.pani)); c.near = null;
  if (wires.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3)); G.add(new THREE.LineSegments(g, M.wire)); }
  yield; // light on the ground: under every street lamp and bulb, and in front of every open shop
  c.lamps = [...(p.lamps || []), ...(W.lampsAt.get(c) || [])]; for (const [kind, x, z] of c.y) if (kind === 'twin') c.lamps.push([x, 5.76, z, .6, 1, .87, .53]);
  // the shops close in two waves, and one medicine shop in two stays open: the shutter comes down and the light on the road goes
  c.waves = []; for (const w of [0, 1, 2]) { const q = newFlat(), sh = newFlat(); for (const f of c.fronts || []) { const H = hash(f.x * 1.7 + f.z); if ((f.kd === 'medical' && H < .5 ? 2 : H < .6 ? 0 : 1) !== w) continue; pool(q, f.x + Math.sin(f.h) * 1.7, f.z + Math.cos(f.h) * 1.7, 3.2, .06, H * 10 % 1 < .3 ? [1, .8, .55] : [.86, .93, 1]); if (w < 2) signQuad(sh, FRONT.shut, f.x, -2.8, f.z, f.h, f.W, f.H, .13, FRONT_COLS, FRONT_ROWS); }
    if (!q.pos.length) continue; const light = new THREE.Mesh(flat(q), M.glow), door = w < 2 ? new THREE.Mesh(flat(sh), M.shutter) : null; light.renderOrder = 3; G.add(light); if (door) { door.receiveShadow = true; door.position.y = 2.86; G.add(door); } c.waves.push({ w, light, door, t: -1, off: hash(c.x * .37 + c.z + w) * .5 }); }
  const lateGl = newFlat(), lateAt = [], lateTint = [], at = [], tint = [], reach = y => y > 10 ? 22 : y > 3.6 ? 1.6 * y : 3.8; for (const [x, y, z, size, r, g, b, sold] of c.lamps) { let crowd = 0; const R = reach(y); for (const o of c.lamps) crowd += Math.max(0, 1 - Math.hypot(o[0] - x, o[2] - z) / R) * (o[1] > 3.6 ? 1 : .6); /* itself counts as one: where many shine on the same spot each gives less, or the road turns white */ const k = y > 3.6 ? size > .5 ? 1 : .6 : .75; if (!(y > 6 && nearBridge(x, z, 7))) pool(sold ? lateGl : gl, x, z, R, k * .42 / Math.max(1, crowd * .8), [r, g, b]); (sold ? lateAt : at).push(x, y - .06, z); (sold ? lateTint : tint).push(r * k, g * k, b * k); }
  if (gl.pos.length) { const f = c.lights = new THREE.Mesh(flat(gl), M.glow); f.renderOrder = 3; G.add(f); }
  const halo = (at, tint) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3)); const f = new THREE.Points(g, M.halo); f.renderOrder = 5; G.add(f); return f; }; c.halos = at.length ? halo(at, tint) : null; c.bulbs = null; if (lateAt.length) { const f = new THREE.Mesh(flat(lateGl), M.glow); f.renderOrder = 3; G.add(f); c.bulbs = [f, halo(lateAt, lateTint)]; }
  const parts = [...G.children]; G.remove(...parts); c.group = G; W.scene.add(G); for (const m of parts) { if (c.group !== G) { m.geometry?.dispose(); continue; } G.add(m); yield 1; } // one a frame goes to the graphics card
}
/** street sellers are out from six in the morning to about half past ten at night */
export const selling = off => { const h = W.clock ?? 12; return h > 5.7 + off && h < 22.3 + off; };
/** has the seller at this place packed up? */
export const packed = (x, z) => !selling(0) && (W.carts || []).some(c => Math.hypot(c[0] - x, c[1] - z) < 2.6);
/** the open stall or the covered cart; the change is made while nobody stands near */
/** what the shops of this part of town take in at night, with the solids that go with it */
function takeIn(c) {
  if (c.out) return c.out; const L = [...c.y.filter(takenIn).map(q => q[5]), ...c.b.flatMap(b => (b.stuff || []).map(q => q[5]))].filter(Boolean).map(s => [s, s.h]);
  return c.out = { x: c.x, z: c.z, off: hash(c.x - c.z) * .4, day: { set visible(on) { for (const [s, h] of L) s.h = on ? h : -99; } } };
}
function packUp(v, x, z, near) { const open = selling(v.off), h = W.clock ?? 12, leap = Math.abs(h - (v.h ?? h)) > .2; v.h = h; if (open === v.open) { v.since = undefined; return; } if (!leap && v.open !== undefined && Math.hypot(v.x - x, v.z - z) < near) { v.since ??= h; if ((h - v.since + 24) % 24 < .7) return; } v.since = undefined; v.open = open; v.day.visible = open; if (v.night) v.night.visible = !open; }
/** shutters down from about half past nine in the evening to nine in the morning, over a few seconds */
function closeShops(v, lit) { const h = W.clock ?? 12, shut = v.w < 2 && (h > 21.2 + v.w * .7 + v.off || h < 9.3 - v.w * .8 - v.off) ? 1 : 0; v.t = v.t < 0 || Math.abs(h - v.h) > .2 ? shut : clamp(v.t + (shut - v.t > 0 ? .012 : shut < v.t ? -.012 : 0), 0, 1); v.h = h; v.light.visible = lit && v.t < .6; if (v.door) { v.door.visible = v.t > 0; v.door.scale.y = Math.max(.01, v.t); } }
/** a patch of light on the ground */
function pool(o, x, z, R, k, [r, g, b]) { const n = o.pos.length / 3; for (const [q, w, u, v] of [[-R, -R, 0, 0], [R, -R, 1, 0], [R, R, 1, 1], [-R, R, 0, 1]]) { o.pos.push(x + q, .16, z + w); o.nor.push(0, 1, 0); o.uv.push(u, v); o.col.push(r * k, g * k, b * k); } o.idx.push(n, n + 2, n + 1, n, n + 3, n + 2); }
/** the lamps nearest to a point, for the few real lights of the scene */
export function lampsNear(x, z, n, reach = 30) { const L = []; for (const c of W.chunks.values()) if (c.group && c.lamps && Math.abs(c.x - x) < CH / 2 + reach && Math.abs(c.z - z) < CH / 2 + reach) for (const l of c.lamps) { if (l[7] && !selling(0)) continue; const d = Math.hypot(l[0] - x, l[2] - z); if (d < reach) L.push([d, l]); } L.sort((a, b) => a[0] - b[0]); const out = []; /* two lanterns on one post count as one */ for (const q of L) if (out.length < n && !out.some(o => Math.hypot(o[1][0] - q[1][0], o[1][2] - q[1][2]) < 2.6)) out.push(q); return out; }
/** once the graphics card has its copy of a street, the copy in memory is let go: that was most of a gigabyte */
function lean(g) { g.computeBoundingSphere(); for (const k in g.attributes) g.attributes[k].onUpload(function () { this.array = null; }); return g; }
/** Build what is near, hide what is far, throw away what is very far. budget = chunks built per call */
export function streamWorld(x, z, budget = 1) {
  const todo = []; let close = null, cd = 1e9; for (const c of W.chunks.values()) {
    const d = Math.max(0, Math.hypot(c.x - x, c.z - z) - CH * .6);
    if (d < W.view) { if (!c.group) todo.push([d, c]); else { c.group.visible = !W.room; if (c.near) for (const f of c.near) f.visible = (!f.userData.day || takeIn(c).open !== false) && Math.hypot(f.userData.x - x, f.userData.z - z) < nearLod() + (f.userData.far || 0); const lit = uniforms.uNight.value > .05; if (c.lights) c.lights.visible = lit; if (c.halos) c.halos.visible = lit; if (c.bulbs) for (const f of c.bulbs) f.visible = lit && selling(0); if (c.sell) packUp(c.sell, x, z, 110); packUp(takeIn(c), x, z, 110); for (const v of c.waves || []) closeShops(v, lit); const g = nearGap(c.x, c.z, x, z); if (!c.near && g < nearLod() && g < cd) { cd = g; close = c; } else if (c.near && g > nearLod() + 70) dropNear(c); } }
    else if (c.group) { c.group.visible = false; if (d > W.view * 1.5) { c.group.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry) { if (o.isInstancedMesh) { o.geometry.deleteAttribute('position'); o.geometry.deleteAttribute('normal'); o.geometry.deleteAttribute('uv'); o.geometry.index = null; } o.geometry.dispose(); } }); W.scene.remove(c.group); c.group = c.lights = c.halos = c.bulbs = c.sell = c.near = c.waves = null; } }
  }
  // one piece of work a frame: the ground under your feet first, then the small things around you, then the distance
  todo.sort((a, b) => a[0] - b[0]); if (!W.room) { const all = it => { while (!it.next().done); };
    if (budget > 1) { if (W.job) { all(W.job.it); W.job = null; close = null; } for (let left = budget; left-- > 0;) { if (todo.length && !(close && todo[0][0] >= 60)) { const c = todo.shift()[1]; if (!c.group) all(buildChunk(c)); } else if (close) { if (!close.near) all(buildNear(close)); close = null; if (budget > 3) for (const c of W.chunks.values()) if (c.group && !c.near && nearGap(c.x, c.z, x, z) < nearLod()) all(buildNear(c)); } else break; } }
    else { // in a running game the work is cut into slices of a few milliseconds, more only where the ground itself is still missing
      const T0 = performance.now(), most = todo[0]?.[0] <= 0 ? 12 : close && cd < 45 || W.job?.c.group && nearGap(W.job.c.x, W.job.c.z, x, z) < 45 ? 7 : 3.5; while (performance.now() - T0 < most) { if (!W.job) { const c = close && !(todo[0]?.[0] < 60) ? close : todo.find(q => !q[1].group)?.[1] || close; if (!c) break; W.job = { c, it: c === close && c.group ? buildNear(c) : buildChunk(c) }; if (c === close) close = null; } const q = W.job.it.next(); if (q.done) { W.job = null; break; } if (q.value) break; } } }
  for (const v of W.sellers || []) packUp(v, x, z, 30); M.glow.opacity = uniforms.uNight.value * .55; M.halo.opacity = uniforms.uNight.value * .8; for (const l of W.landmarkMeshes) { const r = l.userData.r || 150; l.visible = !W.room && Math.hypot(l.userData.x - x, l.userData.z - z) < (r < 104 ? 150 : r < 108 ? 230 : r < 115 ? 350 : W.view + r); } /* a tea stall is a dot at two hundred metres, a temple is not */ return todo.length + (close ? 1 : 0);
}

/** meshes for a room, from a drawing */
export function roomMesh(draw, cast) { const b = new Batch(); b.floor = 'room'; b.at(0, 0, 0, 0); draw(b); const m = new THREE.Mesh(b.build(), M.fx); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; return m; }
/** the open shop front you are standing at: { x, z, th, n: sign number, use, first } */
export function shopAt(p) {
  let best = null, bd = 2.3; if (!W.shopFronts) W.shopFronts = W.buildings.filter(b => b.kind === 1 || b.names);
  for (const b of W.shopFronts) { const dx = p.x - b.x, dz = p.z - b.z; if (Math.abs(dx) > 26 || Math.abs(dz) > 26) continue; const c = Math.cos(b.th), s = Math.sin(b.th), u = dx * c - dz * s, v = dx * s + dz * c - b.d / 2; if (v < -.3 || v > bd || Math.abs(u) > b.w / 2) continue;
    const k = fronts(b), a = clamp(Math.floor((u / b.w + .5) * k), 0, k - 1), nm = b.names?.[a];
    if (nm === undefined ? b.kind !== 1 || !isOpen(b, a) : !W.names[nm][3]) continue; const uu = ((a + .5) / k - .5) * b.w; bd = v; best = { x: b.x + uu * c + b.d / 2 * s, z: b.z - uu * s + b.d / 2 * c, th: b.th, n: b.use && a === 0 ? pickSign(b, a) : 0, use: a === 0 ? b.use : 0, real: W.names[nm ?? b.loc?.[a]] || null }; }
  return best;
}
/* ---------- hand-built landmarks ---------- */
async function landmarks() {
  W.keep = []; W.landmarkMeshes = []; const L = W.map.landmarks, S = W.sites;
  const place = (s, draw) => { const b = new Batch(), o = newFlat(), wares = newFlat(), walls = newFlat(), nm = newFlat(); b.floor = 'yard'; b.at(0, 0, 0, 0);
    const sign = (k, x, y, z, w, th = 0, h = w / 4) => b.framed ? patch(o, b, ...boardAt(TX.landmarkIndex[k] ?? TX.useSigns[k.slice(0, -1)][0], x, y, z, w, h, th, TX.SIGN_COLS, TX.SIGN_ROWS)) : signQuad(o, TX.landmarkIndex[k] ?? TX.useSigns[k.slice(0, -1)][0], x, y, z, th, w, h, .06);
    sign.goods = goodsOn(wares, b); sign.brick = brickOn(walls, b); sign.shop = (n, x, y, z, w, h, th = 0, { lean = 0 } = {}) => patch(nm, b, ...boardAt(W.cell[n], x, y, z, w, h, th, TX.NAME_COLS, W.rows, lean));
    // what sellers have out by day and what stands there at night go into sheets of their own
    const KS = ['pos', 'nor', 'col', 'fx', 'mt'], FL = [o, wares, walls, nm], sets = {}, into = (S, f) => { const kb = KS.map(k => b[k]), kf = FL.map(q => ({ ...q })); KS.forEach((k, i) => b[k] = S.b[i]); FL.forEach((q, i) => Object.assign(q, S.f[i])); f(); KS.forEach((k, i) => b[k] = kb[i]); FL.forEach((q, i) => Object.assign(q, kf[i])); }; b.split = (k, f) => into(sets[k] ||= { b: KS.map(() => []), f: FL.map(newFlat) }, f);
    draw(b, sign); for (const [x, y, z, ...q] of b.lamps || []) { const c = Math.cos(s.h), k = Math.sin(s.h); (W.lampList ||= []).push([s.x + x * c + z * k, y + .03, s.z - x * k + z * c, ...q]); } if (!W.guardMs) (W.models ||= []).push([b, s]); if (sets.day && !W.guardMs) into(sets.day, () => W.models.push([Object.assign(new Batch(), { pos: b.pos, nor: b.nor, col: b.col, fx: b.fx, mt: b.mt, floor: b.floor }), s])); const top = new THREE.Group(); const meshes = G => { if (b.pos.length) { const m = new THREE.Mesh(lean(b.build()), M.fx); m.castShadow = m.receiveShadow = true; G.add(m); } if (o.pos.length) G.add(new THREE.Mesh(flat(o), M.sign)); if (nm.pos.length) G.add(new THREE.Mesh(flat(nm), M.names));
      for (const [q, mat] of [[wares, M.goods], [walls, M.brick]]) if (q.pos.length) { const f = new THREE.Mesh(flat(q), mat); f.receiveShadow = true; f.castShadow = mat === M.brick; G.add(f); } }; const G = top; meshes(G); if (b.leaf) G.add(leafMesh(b.leaf)); if (b.pani) G.add(paniMesh(b.pani));
    for (const [x, z] of b.carts || []) { const c = Math.cos(s.h), k = Math.sin(s.h); (W.carts ||= []).push([s.x + x * c + z * k, s.z - x * k + z * c]); }
    if (sets.day) { const v = { x: s.x, z: s.z, off: hash(s.x + s.z * 1.3) * .5 }; for (const k of ['day', 'night']) if (sets[k]) into(sets[k], () => { meshes(v[k] = new THREE.Group()); G.add(v[k]); }); (W.sellers ||= []).push(v); }
    G.position.set(s.x, .03, s.z); G.rotation.y = s.h; G.userData = { x: s.x, z: s.z, r: 100 + s.r }; W.scene.add(G); W.landmarkMeshes.push(G); return G; };
  W.placeLater = place;
  const solid = (s, x, z, w, d, h, b = -9, th = 0) => { const c = Math.cos(s.h), q = Math.sin(s.h); addSolid(s.x + x * c + z * q, s.z - x * q + z * c, w, d, s.h + th, h, b); };
  const put = (k, D = PLACES[k], reach = 110) => { const s = S[k], area = D.clear || D.solids.map(r => [r[0], r[1], r[2] + 2, r[3] + 2, r[6]]), c = Math.cos(s.h), q = Math.sin(s.h); // any house whose footprint touches the model makes way
    const hits = (x, z) => D.within?.(x, z) || area.some(r => { const a = r[4] || 0, C = Math.cos(a), Q = Math.sin(a), X = x - r[0], Z = z - r[1]; return Math.abs(X * C - Z * Q) < r[2] / 2 && Math.abs(X * Q + Z * C) < r[3] / 2; }); if (D.clear) (W.lots ||= []).push((x, z) => { const X = x - s.x, Z = z - s.z; return hits(X * c - Z * q, X * q + Z * c); });
    W.buildings = W.buildings.filter(o => { if (Math.hypot(o.x - s.x, o.z - s.z) > reach) return true; const C = Math.cos(o.th), Q = Math.sin(o.th); for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const u = i / 6 * o.w, v = j / 6 * o.d, dx = o.x + u * C + v * Q - s.x, dz = o.z - u * Q + v * C - s.z, x = dx * c - dz * q, z = dx * q + dz * c; if (hits(x, z)) return false; } return true; });
    place(s, D); for (const q of D.solids) solid(S[k], ...q); for (const [x, z, w, d, h0, h1, ax, th = 0] of D.floors || []) PLATES.push({ x: s.x + x * c + z * q, z: s.z - x * q + z * c, c: Math.cos(s.h + th), s: Math.sin(s.h + th), hw: w / 2, hd: d / 2, R: (w * w + d * d) / 4, h0, h1, ax }); };
  const arches = (b, n, w, x0, z, y, h, col, dark = '#3f352b') => { for (let i = 0; i < n; i++) { const x = x0 + (i + .5 - n / 2) * w; b.box(w * .66, h * .78, .06, x, y, z, dark); b.box(w * .5, h * .14, .06, x, y + h * .78, z, dark, { tx: .55 }); } };
  // Railway station: beside the longest line, long building with platform and yellow name boards
  const rail = [...W.rails].sort((a, b) => b.length - a.length)[0]; W.mainRail = W.rails.reduce((a, r) => { const l = r.reduce((s, p, i) => i ? s + Math.hypot(p[0] - r[i - 1][0], p[1] - r[i - 1][1]) : 0, 0); return !a || l > a.l ? { r, l } : a; }, null).r;
  let bd = 1e9, bs = null; W.mainRail.forEach((p, i) => { if (!i) return; const a = W.mainRail[i - 1], n = Math.ceil(Math.hypot(p[0] - a[0], p[1] - a[1]) / 4); for (let k = 0; k <= n; k++) { const x = a[0] + (p[0] - a[0]) * k / n, z = a[1] + (p[1] - a[1]) * k / n, d = Math.hypot(x - L.station[0], z - L.station[1]); if (d < bd) { bd = d; bs = { x, z, h: Math.atan2(p[0] - a[0], p[1] - a[1]) }; } } });
  let bestS = null; for (const side of [-1, 1]) for (let o = -160; o <= 160; o += 10) { const nx = Math.cos(bs.h) * side, nz = -Math.sin(bs.h) * side, x = bs.x + nx * 17 + Math.sin(bs.h) * o, z = bs.z + nz * 17 + Math.cos(bs.h) * o; let bad = 0; for (let t = -20; t <= 20; t += 8) { const n = nearestRoad(x + Math.sin(bs.h) * t, z + Math.cos(bs.h) * t, 0, 90); if (n && n.d < 9 + n.e.w / 2) bad++; } const c = bad * 200 + Math.abs(o) + (nearestRoad(x, z, 1, 200)?.d ?? 200) * .8; if (!bestS || c < bestS.c) bestS = { c, x, z, h: Math.atan2(nx, nz) }; }
  S.station = { ...bestS, r: 26 }; { const n = nearestRoad(bestS.x + Math.sin(bestS.h) * 45, bestS.z + Math.cos(bestS.h) * 45, 1, 400, 0); // the street on the town side, not the lane behind the tracks
    S.station.road = { x: n.x, z: n.z, h: n.h, w: n.e.w }; } for (let t = -45; t <= 45; t += 9) for (const f of [0, 13]) claim(S.station.x + Math.cos(S.station.h) * t + Math.sin(S.station.h) * f, S.station.z - Math.sin(S.station.h) * t + Math.cos(S.station.h) * f, f ? 6 : 9); for (const f of [24, 34, 44]) claim(S.station.x + Math.sin(S.station.h) * f, S.station.z + Math.cos(S.station.h) * f, 7);
  put('station');
  S.mandir = site(...L.mandir, 15); put('mandir');
  S.hospital = site(...L.hospital, 22); put('hospital');
  S.police = site(...L.policeline, 25); put('police');
  S.tulsi = site(-1142, 590, 15, 3); put('tulsi'); { const n = nearestRoad(-1004, 409, 0, 60, 0); S.ragghu = { x: -988, z: 447, h: 0, r: 33, road: { x: n.x, z: n.z, h: n.h, w: n.e.w } }; claim(-990, 447, 27); put('ragghu', PLACES.ragghu, 60); } // two old footprints on the west side of the open block are the two temples; the pin of the open listing is beside them
  { const r = nearestRoad(1066, 1246, 2, 60, 0); S.bosco = { x: 1020, z: 1279.5, h: 2.336, r: 40, road: { x: r.x, z: r.z, h: r.h, w: r.e.w } }; put('bosco', bosco, 160); }
  { const r = nearestRoad(1307, 1868, 2, 60, 0); S.mandi = { x: MANDI[0], z: MANDI[1], h: 0, r: 90, road: { x: r.x, z: r.z, h: r.h, w: r.e.w } }; put('mandi', mandi, 260); }
  S.court = site(...L.court, 18); put('court');
  S.church = site(...L.church, 12); put('church');
  // Pappan Motors respray garage, by the bazaar
  S.garage = site(L.bazaar[0] + 60, L.bazaar[1] + 160, 10, 2, 260); place(S.garage, (b, sign) => { for (const s of [-1, 1]) b.box(.4, 4.6, 9, s * 4.6, 0, -1.5, '#d9cbb0'); b.box(9.6, 4.6, .4, 0, 0, -6, '#d9cbb0'); b.box(10.4, .3, 10.4, 0, 4.6, -1.3, '#0e6b62', { bottom: true }); b.box(9.6, .04, 9, 0, .03, -1.5, '#4d4a47'); b.box(1.6, 1.1, .8, 3.4, 0, -5.2, '#c4391d'); sign.goods('posters', 0, 2, -5.78, 2.6, 1.5, 0); for (let i = 0; i < 9; i++) { b.box(.05, .3 + i % 3 * .08, .03, -4.2 + i * .18 + (i > 4 ? 4.6 : 0), 1.7, -5.76, '#aeb4b7'); b.geo(new THREE.TorusGeometry(.3, .075, 7, 16), '#1b1b1d', { x: 2.2 + i % 3 * .7, y: 2.9 + (i / 3 | 0) * .02, z: -5.7 + (i / 3 | 0) * .12 }); } b.box(2.4, .06, .7, -2.2, .85, -5.4, '#7d5434'); for (const x of [-3.3, -1.1]) b.box(.08, .85, .6, x, 0, -5.4, '#5a3d28'); for (let i = 0; i < 6; i++) b.box(.16 + i % 2 * .1, .14, .2, -3.1 + i * .36, .91, -5.4, ['#c4391d', '#33373a', '#8a8f92'][i % 3]); b.cyl(.3, .3, .8, 4, .3, -3.4, '#c4391d', { seg: 12 }); b.box(.4, .4, .4, -3, 0, -2.4, '#6b4a2f'); b.box(1.5, .44, .4, -2.4, 0, 3.4, '#8a5a34'); for (let i = 0; i < 6; i++) b.geo(new THREE.CircleGeometry(.16 + i % 3 * .13, 12).rotateX(-Math.PI / 2), '#3a3732', { x: -2 + i * .8, y: .074 + i * .001, z: -3 + (i * 2.3) % 4 }); for (let i = 0; i < 3; i++) b.cyl(.36, .36, .26, -3.8, i * .27, -5, '#222', { seg: 10 }); b.box(8, .12, .3, 0, 4.4, -1, '#fff6d8', { glow: 1, bottom: true }); sign('garage', 0, 4.75, 3.9, 8); }); for (const s of [-1, 1]) solid(S.garage, s * 4.6, -1.5, .5, 9, 4.6); solid(S.garage, 0, -6, 9.6, .5, 4.6);
  // Shanti Chachi's tea stall, opposite the station
  S.chai = site(S.station.x + Math.sin(S.station.h) * 40 + Math.cos(S.station.h) * 48, S.station.z + Math.cos(S.station.h) * 40 - Math.sin(S.station.h) * 48, 4.2, 1, 120); S.chai.h = .05; /* it faces the yard of the station, not the lane behind it */ S.chai.stand = { x: S.chai.x + Math.sin(.05) * 3.5, z: S.chai.z + Math.cos(.05) * 3.5 }; place(S.chai, chaiStall); for (const q of CHAI_SOLIDS) solid(S.chai, ...q);
  // Petrol pump on the Kheri road, and the sugar mill weighbridge on the edge of town
  S.pump = site(L.lake[0] + 100, L.lake[1] - 260, 13, 3, 420); place(S.pump, (b, sign) => { b.box(16, .1, 14, 0, 0, 0, '#8e8b86'); b.box(13, .8, 8, 0, 4.8, 1, '#ef7d1a', { bottom: true }); for (const x of [-4, 4]) { b.box(.5, 4.8, .5, x, 0, 1, '#eee'); b.box(1.1, 1.8, .7, x, .1, 2.6, '#f4f1e8'); b.box(.9, .4, .72, x, 1.4, 2.6, '#1c3f7a'); } b.box(9, 3.2, 4, 0, 0, -6, '#f4f1e8'); b.box(6, 2, .1, 0, .5, -3.96, '#2b4658', { glow: .6 }); sign('pump', 0, 4.4, 5.02, 6.4); pumpYard(b, sign); }); for (const x of [-4, 4]) solid(S.pump, x, 1.8, 1.2, 2.4, 4.8); solid(S.pump, 0, -6, 9, 4, 3.2);
  S.mill = site(-1500, 700, 26, 1, 700); place(S.mill, (b, sign) => { b.box(30, 11, 14, 0, 0, -12, '#a9a59a'); b.prism([[-19.5, 11], [-4.5, 11], [-12, 15]], 31, '#74828a'); for (const x of [-9, 9]) { b.cyl(1.7, 1.2, 27, x, 0, -20, '#b9553a', { seg: 12 }); b.cyl(1.32, 1.28, 1.6, x, 23, -20, '#f1ece0', { seg: 12 }); } for (let i = 0; i < 7; i++) b.box(2.4, 1.5, .1, -12 + i * 4, 7, -4.95, '#33434a', { glow: .7 }); b.box(9, 5, .1, 0, 0, -4.94, '#4b5257'); b.box(5, .14, 13, 12, 0, 8, '#6e6c69'); b.box(3, 2.8, 3, 17, 0, 6, '#f1e2c0'); sign('mill', 0, 8.6, -4.9, 9); for (let i = 0; i < 5; i++) b.box(5, 1.3, 2.4, -14 + i * 2, 0, 8 + (i % 2) * 3, i % 2 ? '#8b9a45' : '#a49a55', { tx: .8, tz: .7 }); millYard(b, sign); }); solid(S.mill, 0, -12, 30, 14, 12); for (const x of [-9, 9]) solid(S.mill, x, -20, 3.4, 3.4, 27);
  // Sadar Kotwali stands where the open map puts it. 
  S.kotwali = site(179, -270, 13); put('kotwali'); // The hall: its own footprint on Kachahri Road (the only old-size building standing alone on the open ground beside Jawahar Market, where three shops give it as their landmark)
  { const n = nearestRoad(791, -545, 2, 60, 0); S.hall = { x: 791, z: -570.5, h: .06, r: 17, road: { x: n.x, z: n.z, h: n.h, w: n.e.w } }; put('hall'); }
  { const fixed = (k, D, x, z, h, r, rx, rz, reach) => { const n = nearestRoad(rx, rz, /^(sethghat|kooda)/.test(k) ? 0 : 2, 60, 0); S[k] = { x, z, h, r, road: { x: n.x, z: n.z, h: n.h, w: n.e.w } }; put(k, D, reach); };
    fixed('lrp', lrp, -571.6, 1059.3, -.752, 33, -581, 1071, 120); fixed('bus', bus, 415, 136, 2.53, 24, 430, 121, 120); fixed('gandhi', gandhi, 727, -505, Math.PI + .188, 38, 722, -530, 120);
    fixed('ggs', ggs, 614.9, 249.4, 0, 9, 626, 262, 60); fixed('citycenter', citycenter, 621.5, 325, 1.854, 10, 636, 322, 60); fixed('gicpark', gicpark, 659, 236, -1.45, 20, 626, 238, 60);
    fixed('saujanya', saujanya, 856.2, 772.2, 0, 9, 849, 775, 60); fixed('mela', mela, -150, -1365, 2.434, 34, -104, -1396, 90); fixed('fair', fair, -150, -1365, 2.434, 60, -104, -1396, 90); fixed('bhui', bhui, -93, -1333, 1.19, 14, -78, -1328, 60);
    fixed('sethghat', sethghat, 890.4, -2080.3, 2.696, 22, 861, -2085, 60); S.sethghat.road = { x: 861, z: -2084, h: 0, w: 5 }; fixed('muktidham', muktidham, 1365.4, -1903, .934, 20, 1375, -1896, 60);
    fixed('melamart', melamart, -99.2, -610, 1.343, 18, -78, -605, 60); fixed('schoolgate', schoolgate, -15.8, -1047, -1.5, 9, -24, -1047, 60); fixed('aryacorner', aryacorner, 466.5, -523.4, 1.94, 5, 480, -529, 30); fixed('lrpsign', lrpsign, -499, 1119, 2.6, 2, -505, 1125, 20);
    fixed('kalamdawat', kalamdawat, 1143.5, -616, -.566, 3, 1137, -606, 40); fixed('ashok', ashok, 592, 62, 1.5, 9, 609, 62, 60); fixed('tyres1', tyreshop, 1391.2, -365.4, -2.081, 5, 1383, -370, 30); fixed('tyres2', tyreshop, 1399, -422.6, 1.106, 5, 1408, -418, 30); fixed('chakbandi', chakbandi, 1305.5, 2047, 1.604, 14, 1318.5, 2047, 60);
    fixed('kooda1', kooda, 1721, -884.7, -2.272, 8, 1712.8, -891.6, 40); fixed('kooda2', kooda, 1664.7, -953.5, -.936, 8, 1656, -947, 40); fixed('kooda3', kooda, 1676.9, -773.8, -2.158, 8, 1667.9, -779.8, 40); }
  // the mohallas of js/basti.js: each plot faces the road that runs past the given point
  for (const [k, D, x, z, h, r] of [...FIXED, ...GROUND, ...STALLS, ...WORKS, ...TANKS, ...MAIDAN, ...GALIYAN, ...UTSAV, atGate(S.hospital)]) { const n = nearestRoad(x + Math.sin(h) * r * .7, z + Math.cos(h) * r * .7, 1, 200, 0); S[k] = { x, z, h, r, road: { x: n.x, z: n.z, h: n.h, w: n.e.w } }; put(k, D, D.reach || 90); }
  for (const [k, D, x, z, gap] of [...PLOTS, ...LANES, ...OFFICES, ...WOMEN, ...PRISON, ...MARKETS, ...STATE, ...ROADSIDE, ...SEVA, ...BHAWAN, ...DRAINS, ['nahar', cafe, 937, 1391, .5]]) { const n = nearestRoad(x, z, /^(garhi|kv|ssb)/.test(k) ? 3 : 1, 60, 0), l = Math.hypot(x - n.x, z - n.z) || 1, u = (x - n.x) / l, v = (z - n.z) / l, o = n.e.w / 2 + gap; S[k] = { x: n.x + u * o, z: n.z + v * o, h: Math.atan2(-u, -v), r: D.r || 18, road: { x: n.x, z: n.z, h: n.h, w: n.e.w } }; for (const q of D.ditch || []) { NH.addDitch(S[k], q); n.e.ditch = D.bare ? 2 : true; } put(k, D, D.reach || 60); }
  // the new lamps of Main Road and Sankata Devi road, in two rows about twenty metres apart; the thirty of Tehsil Road and the thirty from Saujanya Chowk to the canal (counted in the report of 10 October 2026)
  const tehsil = route({ x: 78, z: -136, y: 0 }, { x: 250, z: -313, y: 0 }).map(p => [p.x, p.z]), kheri = W.boards.streets.find(s => s.name === 'Kheri Road').line.filter(p => p[1] > 783 && p[1] < 1374 && p[0] < 1150);
  for (const [line, step, sides] of [...LAMPED.map(l => [l, 20, [-1, 1]]), [tehsil, 16, [-1, 1]], [kheri, 22, [-1]]]) { const posts = []; for (let i = 1, left = 12; i < line.length; i++) { const [a, c] = [line[i - 1], line[i]], L = Math.hypot(c[0] - a[0], c[1] - a[1]), h = Math.atan2(c[0] - a[0], c[1] - a[1]); let s = left; for (; s < L; s += step) for (const d of sides) { const m = nearestRoad(a[0] + (c[0] - a[0]) * s / L, a[1] + (c[1] - a[1]) * s / L, 1, 8, 0); if (!m) continue; const o = m.e.w / 2 + .55, x = m.x + Math.cos(h) * d * o, z = m.z - Math.sin(h) * d * o, r = nearestRoad(x, z, 0, 12, 0); if (r && r.d < r.e.w / 2 + .35 || solidAt(x, z, 0, .3)) continue; posts.push([x, z, h]); addSolid(x, z, .3, .3, h, 6); } left = s - L; }
    for (let i = 0; i < posts.length; i += 6) { const g = posts.slice(i, i + 6), x = g.reduce((t, p) => t + p[0], 0) / g.length, z = g.reduce((t, p) => t + p[1], 0) / g.length; place({ x, z, h: 0, r: 40 }, b => { for (const p of g) lampPost(b, p[0] - x, p[1] - z, p[2] + Math.PI); }); } W.lampPosts = [...W.lampPosts || [], ...posts]; }
  // the tall mast of Sankata Devi Chauraha, out for a fortnight in October 2026; the corner is a guess
  hunt: for (const r of [11, 12.5, 14, 16, 18]) for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, x = -81 + Math.sin(a) * r, z = -545 + Math.cos(a) * r, n = nearestRoad(x, z, 0, 14, 0); if (!n || n.d < n.e.w / 2 + .9 || solidAt(x, z, 0, .9)) continue; S.himast = { x, z, h: a, r: 4, road: { x: n.x, z: n.z, h: n.h, w: n.e.w } }; put('himast', himast, 4); break hunt; }
  { const kit = { place, nearestRoad, solidAt, addSolid }; W.signal = signalAt(kit, -81, -545); W.sheets = sarafa(kit); W.flex = hoardings(kit, W.buildings); }
  for (const [k, D, x, z, gap] of [...TEMPLES, ['kachehri', kachehri, 1179, -345, .7]]) { const n = nearestRoad(x, z, 1, 60, 0), l = Math.hypot(x - n.x, z - n.z) || 1, u = (x - n.x) / l, v = (z - n.z) / l, o = n.e.w / 2 + gap, s = S[k] = { x: n.x + u * o, z: n.z + v * o, h: Math.atan2(-u, -v), r: 9, road: { x: n.x, z: n.z, h: n.h, w: n.e.w }, front: D.clear[0], pray: D.pray }; put(k, D, 45); if (D.pray) (W.shrines ||= []).push(k); s.off = 0; }
  for (const [k, D, x, z, reach = 1] of WET) { const n = nearestRoad(x, z, 1, 40, 0); S[k] = { x: n.x, z: n.z, h: n.h, r: 14, road: { x: n.x, z: n.z, h: n.h, w: n.e.w } }; put(k, D, reach); }
  // GIC maidan: goal posts, pitch, stage
  { const P = W.map.gic, cx = P.reduce((s, p) => s + p[0], 0) / P.length, cz = P.reduce((s, p) => s + p[1], 0) / P.length, n = nearestRoad(cx, cz, 1); S.gic = { x: cx, z: cz, r: 40, h: Math.atan2(n.x - cx, n.z - cz), road: { x: n.x, z: n.z, h: n.h, w: n.e.w } }; claim(cx, cz, 34); place(S.gic, (b, sign) => { for (const s of [-1, 1]) { for (const x of [-3.2, 3.2]) b.cyl(.07, .07, 2.5, x, 0, s * 26, '#f5f5f0'); b.box(6.5, .13, .13, 0, 2.5, s * 26, '#f5f5f0'); } b.box(2.6, .03, 18, 9, 0, 0, '#c9b07c'); for (const z of [-8.5, 8.5]) for (const x of [-.12, 0, .12]) b.cyl(.02, .02, .72, 9 + x, 0, z, '#efe3c0'); b.box(11, 1.1, 6, -20, 0, 0, '#a4452f'); b.box(.2, 4, 6, -25.4, 1.1, 0, '#3a4a8c'); b.box(11, .15, 6.4, -20, 5, 0, '#f3b61f', { bottom: true }); for (const z of [-2.8, 2.8]) b.cyl(.09, .09, 4, -14.8, 1.1, z, '#ddd'); for (const x of [-4, 4]) b.cyl(.1, .1, 4.6, x, 0, 31, '#666'); sign('gic', 0, 3.2, 31.1, 8); for (let i = 0; i < 4; i++) b.box(.33, 1.1 - i * .27, 2.4, -14.36 + i * .33, 0, 0, '#8f3a28'); }); solid(S.gic, -20, 0, 11, 6, 1.1); const c = Math.cos(S.gic.h), q = Math.sin(S.gic.h); for (const [x, w, d, h0, h1] of [[-19.85, 11.3, 6, 1.1, 1.1], [-13.55, 1.3, 2.4, 0, 1.1]]) PLATES.push({ x: cx + x * c, z: cz - x * q, c, s: q, hw: w / 2, hd: d / 2, R: (w * w + d * d) / 4, h0, h1, ax: true }); }
  for (const k of ['water_tower0', 'water_tower1']) { const s = S[k] = site(...L[k], 7, 1, 90); place(s, b => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; b.cyl(.36, .3, 15, Math.cos(a) * 3.4, 0, Math.sin(a) * 3.4, '#cfc8ba', { seg: 5 }); } for (const y of [5, 10]) b.cyl(3.6, 3.6, .3, 0, y, 0, '#bdb5a6', { seg: 8 }); b.cyl(3.4, 5, 1.6, 0, 14.6, 0, '#d9e4e6', { seg: 14 }); b.cyl(5, 5, 4, 0, 16.2, 0, '#e6eef0', { seg: 14 }); b.cyl(5.1, .6, 1.7, 0, 20.2, 0, '#8fb3bd', { seg: 14 }); b.cyl(5.05, 5.05, .7, 0, 17.6, 0, '#2d7fa3', { seg: 14 }); }); solid(s, 0, 0, 7, 7, 20); }
  // Temples and mosques where the open map lists them, each with its own model and name board (js/mandirs.js says which follow photographs)
  { const at = (k, D, x, z, h, r, rx, rz, reach = 60) => { const n = nearestRoad(rx, rz, 0, 40, 0); S[k] = { x, z, h, r, road: { x: n.x, z: n.z, h: n.h, w: n.e.w } }; put(k, D, reach); }; // Main Road from photographs, see mainroad.js
    at('hiralal', dharamshala, 49.6, -127, 1.64, 18, 54, -127); at('ashirwad', ashirwad, 90.6, -110.4, 2.532, 10, 94, -115); at('mainbank', bank, 122, -178.3, -2.351, 11, 118, -182); at('imli', imli, 700, -829, .98, 7, 709, -826); }
  S.sabzi = site(290, -514, 9.5, 1, 70); put('sabzi', sabzi, 60);
  { const shrine = (k, D, x, z, r, reach = 60, o) => { const s = site(x, z, r, 1, reach, true) || site(x, z, r, 1, reach * 2.5, true); if (!s) return; S[k] = s; const F = o ? Object.assign((b, sign) => D(b, o.as ? Object.assign((n, ...a) => sign(o.as[n] || n, ...a), sign) : sign, o), D) : D; put(k, F, 45); s.front = D.clear[0]; s.pray = D.pray; s.off = Math.hypot(s.x - x, s.z - z); if (!o?.key) (W.shrines ||= []).push(k); };
    { const g = S.bhui; S.bhuigate = { x: g.x + Math.sin(g.h) * 12.6, z: g.z + Math.cos(g.h) * 12.6, h: g.h, r: 8, road: g.road }; put('bhuigate', bhuigate, 40); }
    shrine('veerbaba', MANDIR.veerbaba, 2052, 2236, 13.5, 90); shrine('balaji', MANDIR.balaji, 1746, 1933, 7.2); shrine('jangali', MANDIR.jangali, 1130, -726, 10.5); shrine('mudia', MANDIR.mudia, 524, -613, 10); shrine('durga', MANDIR.durga, 1405, 641, 8); shrine('hanumat', MANDIR.hanumat, 762, 448, 9, 90); // the compound of the school inspector is not on the open map; put near Vikas Bhawan
    shrine('marwari', MANDIR.marwari, 13, -421, 7); shrine('koopnath', MANDIR.koop, -185, -213, 6.8); shrine('shivgali', MANDIR.shivgali, 472, -173, 4.4); shrine('krishna', MANDIR.krishna, 921, 194, 7.6); shrine('sai', MANDIR.sai, 1154, 361, 11); shrine('hanuman', MANDIR.hanumanred, -342, 1166, 6.4); shrine('bhuiya', bhuiyamata, -343, 796, 6.6); shrine('deveshwar', MANDIR.deveshwar, -699, 63, 7.6); shrine('gopeshwar', MANDIR.gopeshwar, -286, -1563, 8.4); shrine('sankatmochan', MANDIR.sankatmochan, -407, -1663, 6.8);
    shrine('gayatri', MANDIR.gayatri, -1176, -851, 12.5); shrine('gayatri2', MANDIR.koop, -395, -930, 6.8, 60, { as: { m_koop: 'm_gayatri' } }); shrine('shyam', MANDIR.shyam, 1413, -427, 8.8); shrine('janki', MANDIR.janki, 1680, -494, 5.8); shrine('shivala2', MANDIR.shivala, -1526, -117, 5.6, 60, { as: { m_shivala: 'mandir_' } }); shrine('shivnaurang', MANDIR.shivgali, 2351, 402, 4.4);
    shrine('idgahm', idgahMasjid, -186, -133, 9, 60, { key: 'j_idgah' }); shrine('gottaya', masjid, -428, -627, 9, 60, { key: 'j_gotta', w: 13 }); shrine('huda', masjid, 1382, -831, 9, 60, { key: 'j_huda', w: 13, W: '#eef4f8', D: '#f4f8fa', D2: '#9fc6dc', T: '#3a78a8', pale: '#cfe2ee', tall: 14, onions: [2.3, 1.4] }); shrine('rifaqati', arcade, 1658, -1284, 9, 60, { key: 'j_rifa', w: 13, W: '#f3ead2', D: '#0e6b62', D2: '#1f8a7c', T: '#a87a32', pale: '#e8d8a8', tall: 10.5, onions: [1.8, 1.3] }); shrine('sunehri', masjid, 568, -504, 9, 80, { key: 'j_sunehri', w: 13, W: '#fbf9f0', D: '#e3ad2c', D2: '#c98f18', T: '#3f7f5a', pale: '#e4efe4', tall: 12.5, onions: [2.2, 1.5] }); }
  { const s = S.gurudwara = site(1778, 94, 9, 1, 90); place(s, (b, sign) => { const W0 = '#fbfaf4'; b.box(15, .5, 14, 0, 0, 0, '#e6e2d6'); b.box(11, 4.6, 8, 0, .5, -2, W0); b.box(11.6, .3, 8.6, 0, 5.1, -2, '#e0b83c', { bottom: true }); arches(b, 4, 2.6, 0, 2.05, .5, 3.6, ''); b.cyl(2, 2, 1, 0, 5.4, -2, W0, { seg: 12 }); b.geo(new THREE.SphereGeometry(2.1, 12, 8, 0, TAU, 0, 1.8), '#e5b93a', { y: 7, z: -2 }); b.cyl(.06, .02, 1.4, 0, 9, -2, '#e5b93a', { seg: 5 }); for (const x0 of [-4.9, 4.9]) for (const z0 of [-5.4, 1.4]) { b.cyl(.6, .6, .9, x0, 5.4, z0, W0, { seg: 8 }); b.geo(new THREE.SphereGeometry(.68, 8, 6), '#e5b93a', { x: x0, y: 6.5, z: z0 }); } b.cyl(.13, .1, 13, 6.4, 0, 5, '#e8801c', { seg: 6 }); b.tri([6.4, 12.8, 5], [8.6, 12.3, 5], [6.4, 11.6, 5], '#e8801c'); b.box(5, .95, .12, 0, 4.12, 2.12, '#1d3f7a'); sign('g_tegh', 0, 4.16, 2.2, 4.8, 0, .88); }); solid(s, 0, -2, 11, 8, 6); }
  S.lake = { x: L.lake[0], z: L.lake[1], r: 40, road: (n => ({ x: n.x, z: n.z, h: n.h, w: n.e.w }))(nearestRoad(L.lake[0], L.lake[1], 1, 400, 0)) };
  S.bazaar = { x: L.bazaar[0], z: L.bazaar[1], r: 40, road: (n => ({ x: n.x, z: n.z, h: n.h, w: n.e.w }))(nearestRoad(L.bazaar[0], L.bazaar[1], 2, 400, 0)) };
  avenue(place); overbridge(S, place); for (const d of DECKS.slice(1)) flyover(d, S, place); raniganj(S, place);
}
const nearestOn = (e, x, z) => { let q = null; for (let s = 0; s <= e.len; s += 1) { const m = along(e, s), d = Math.hypot(m.x - x, m.z - z); if (!q || d < q.d) q = { x: m.x, z: m.z, s, d }; } return q; };
/** the divider of the avenue with gaps at the side roads, and the compound wall of the college along its east side */
function avenue(place) {
  W.noses = [];
  for (const e of W.dual) { const ends = [e.u, e.v].map(n => W.adj[n].length > 2 ? 11 : 0), a = ends[0], b = e.len - ends[1]; if (b - a < 8) continue;
    // straight pieces between the bends
    const hole = [W.sites.gic.road, W.sites.mandi.road].map(g => [nearestOn(e, g.x, g.z), g]).filter(([m, g]) => Math.hypot(m.x - g.x, m.z - g.z) < 9).map(([m]) => [m.s - 8, m.s + 8])[0] || null; // an opening in front of the ground and of the market gate
    const cuts = [a, ...e.cum.filter(c => c > a + 1 && c < b - 1), ...(hole || []).filter(c => c > a && c < b), b].sort((p, q) => p - q); for (let i = 1; i < cuts.length; i++) { const L = cuts[i] - cuts[i - 1], c = (cuts[i] + cuts[i - 1]) / 2; if (L < 3 || hole && c > hole[0] && c < hole[1]) continue; const m = along(e, c); place({ x: m.x, z: m.z, h: m.h, r: L / 2 }, q => (e.plain ? median : e.hedge ? hedge : divider)(q, L)); addSolid(m.x, m.z, e.hedge ? hedge.wide : .5, L, m.h, e.plain ? 1 : 1.4); }
    if (e.hedge && b - a > 30) for (const s of [a, b]) { const m = along(e, s); W.noses.push({ x: m.x, z: m.z, h: m.h + (s === a ? Math.PI : 0) }); } }
  // the brick wall of the school on the east side, down to where the college wall begins
  { const [a, b] = [[620.6, 87], [623.2, 147]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), h = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), n = 3; for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; place({ x, z, h, r: L / n / 2 }, (q, sign) => schoolwall(q, sign, L / n, i * 7)); addSolid(x, z, L / n, .4, h, 2); } W.lots.push((X, Z) => segDist(a, b, X, Z) < 9); W.buildings = W.buildings.filter(o => segDist(a, b, o.x, o.z) > 5 + Math.min(o.w, o.d) / 2); }
  const line = [[613.7, 150], [615.7, 182.4], [623.6, 237], [626.2, 278.6], [644, 340], [672, 402]], off = 9.4, P = line.map(([x, z], i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x + (b[1] - a[1]) / l * off, z - (b[0] - a[0]) / l * off]; });
  // the way in to the ground, open, where the road comes closest to it
  { const g = W.sites.gic.road, i = 3, [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], t = clamp((g.x - a[0]) * u[0] + (g.z - a[1]) * u[1], 8, l - 8), on = k => [a[0] + u[0] * (t + k), a[1] + u[1] * (t + k)], h = Math.atan2(-u[1], u[0]), m = on(0); place({ x: m[0], z: m[1], h, r: 6 }, (q, sign) => gicgate(q, sign, true)); for (const k of [-3.6, 3.6]) addSolid(...on(k), 1.1, 1.1, h, 5); P.splice(i + 1, 0, on(-4), null, on(4)); }
  // and into the college north of it (js/gicol.js has the posts)
  if (W.sites.gicol) { const g = W.sites.gicol, [a, b] = [P[0], P[1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], t = (g.x - a[0]) * u[0] + (g.z - a[1]) * u[1]; P.splice(1, 0, ...[[-3.7], null, [3.7]].map(k => k && [a[0] + u[0] * (t + k[0]), a[1] + u[1] * (t + k[0])])); }
  for (let i = 1; i < P.length; i++) { if (!P[i] || !P[i - 1]) continue; const [a, b] = [P[i - 1], P[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, h = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); place({ x, z, h, r: L / 2 }, q => compound(q, L, i * 7)); addSolid(x, z, L, .4, h, 2); W.lots.push((X, Z) => segDist(a, b, X, Z) < 9); W.buildings = W.buildings.filter(o => segDist(a, b, o.x, o.z) > 5 + Math.min(o.w, o.d) / 2); }
  { const a = P[P.length - 2], b = P[P.length - 1], h = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), s = { x: b[0] + (b[0] - a[0]) * .075, z: b[1] + (b[1] - a[1]) * .075, h, r: 6 }; place(s, gicgate); for (const k of [-3.6, 3.6]) addSolid(s.x + Math.cos(h) * k, s.z - Math.sin(h) * k, 1.1, 1.1, h, 5); }
}
/** walls, piers and stalls of the bridge as solids, then its model in pieces */
function overbridge(S, place) {
  const e = BR.e, len = e.len, at = s => { const a = along(e, clamp(s - 2, 0, len)), b = along(e, clamp(s + 2, 0, len)), q = along(e, clamp(s, 0, len)); return { x: q.x, z: q.z, h: Math.atan2(b.x - a.x, b.z - a.z), y: lift(e, s) }; };
  const free = (x, z, r) => { const n = nearestRoad(x, z, 0, 30, 0); return (!n || n.d > n.e.w / 2 + r) && !W.rails.some(L => L.some((p, i) => i && segDist(L[i - 1], p, x, z) < 2.6 + r)); }, off = (s, l) => { const q = at(s); return [q.x + Math.cos(q.h) * l, q.z - Math.sin(q.h) * l, q]; };
  for (let s = 0; s < len; s += 4) { const y = Math.max(lift(e, s), lift(e, s + 4)); if (y < .3) continue; for (const d of [-1, 1]) { const [ax, az] = off(s, d * BR.half), [bx, bz] = off(Math.min(len, s + 4), d * BR.half), h = Math.atan2(bx - ax, bz - az), L = Math.hypot(bx - ax, bz - az); addSolid((ax + bx) / 2 + Math.cos(h) * d * .15, (az + bz) / 2 - Math.sin(h) * d * .15, .3, L + .04, h, y + .95, airy(s + 2) ? y - 1.3 : -9); } }
  const edge = [0, len].map((_, i) => { let s = i ? len : 0; while (!airy(s)) s += i ? -.5 : .5; return s; }); for (const s of edge) { const [x, z, q] = off(s, 0); addSolid(x, z, 10.7, .6, q.h, q.y - 1.5); }
  const piers = [], stalls = []; for (let s = edge[0] + 14; s < edge[1] - 10; s += 20) for (const k of [0, 2, -2, 4, -4, 6, -6, 8, -8]) if ([-2.7, 2.7].every(l => free(...off(s + k, l).slice(0, 2), .9))) { piers.push(s + k); for (const l of [-2.7, 2.7]) { const [x, z, q] = off(s + k, l); addSolid(x, z, 1.3, 1.3, q.h, q.y - 1.5); } break; }
  for (let s = edge[0] + 5, k = 0; s < edge[1] - 4; s += 3.6, k++) for (const l of [-3, 3]) { const [x, z, q] = off(s, l); if (hash(k * 3.3 + l) > .62 || piers.some(p => Math.abs(p - s) < 2.6) || !free(x, z, 2) || S.basera && Math.hypot(x - S.basera.x, z - S.basera.z) < 8.5) continue; stalls.push({ s, l, k: k + (l > 0 ? 2 : 0) }); addSolid(x, z, 2, 2.7, q.h, 2.4); }
  const n = Math.ceil(len / 110), W2 = { at, open: airy, piers, stalls, len, ground: s => [-4.4, 0, 4.4].every(l => free(...off(s, l).slice(0, 2), 1.4)) };
  for (const [key, kind] of [['thelapul', 'cart'], ['raspul', 'juice']]) { const c = stalls.filter(q => kindOf(q.k) === kind).map(q => { const [x, z, p] = off(q.s, q.l), h = p.h + Math.sign(q.l) * Math.PI / 2, n = nearestRoad(x, z, 0, 60, 0); return { x, z, h, r: 3, road: { x: n.x, z: n.z, h: n.h, w: n.e.w }, d: Math.hypot(x - 72, z + 120) + n.d * 3 }; }).sort((a, b) => a.d - b.d)[0]; if (c) S[key] = c; } for (let i = 0; i < n; i++) { const s0 = i * 110, s1 = Math.min(len, s0 + 110), c = at((s0 + s1) / 2); place({ x: c.x, z: c.z, h: 0 }, (b, sign) => bridgePiece(b, sign, W2, s0, s1, c)); }
  const gl = newFlat(); for (let s = 28; s < len; s += 28) { if (lift(e, s) < .3) continue; const b = gl.pos.length / 3, l = (s / 28 % 2 ? 1 : -1) * 3; for (const [a, c, u, v] of [[-6.5, -5, 0, 0], [-6.5, 5, 1, 0], [6.5, 5, 1, 1], [6.5, -5, 0, 1]]) { const [x, z] = off(s + a, clamp(l + c, -5, 5)); gl.pos.push(x, lift(e, s + a) + .22, z); gl.nor.push(0, 1, 0); gl.uv.push(u, v); gl.col.push(1, 1, 1); } gl.idx.push(b, b + 1, b + 2, b, b + 2, b + 3); } const g = new THREE.Mesh(flat(gl), M.glow); g.renderOrder = 3; W.scene.add(g);
  BR.piers = piers; const m = at(len * .45); S.overbridge = { x: m.x, z: m.z, y: m.y, r: 30, h: m.h, road: { x: m.x, z: m.z, y: m.y, h: m.h, w: e.w } };
}
/** A flyover of the highway: parapets, piers and the striped barriers of the service roads as solids, then its model in pieces */
function flyover(D, S, place) {
  const e = D.e, len = e.len, at = s => { const a = along(e, clamp(s - 2, 0, len)), b = along(e, clamp(s + 2, 0, len)), q = along(e, clamp(s, 0, len)); return { x: q.x, z: q.z, h: Math.atan2(b.x - a.x, b.z - a.z), y: lift(e, s) }; }, open = s => airy(s, e);
  const off = (s, l) => { const q = at(s); return [q.x + Math.cos(q.h) * l, q.z - Math.sin(q.h) * l, q]; }, rail = (s, l, w, h, b) => { const [ax, az] = off(s, l), [bx, bz] = off(Math.min(len, s + 5), l); addSolid((ax + bx) / 2, (az + bz) / 2, w, Math.hypot(bx - ax, bz - az) + .04, Math.atan2(bx - ax, bz - az), h, b); };
  const cross = (n => { let b = 0, d = 1e9; for (let s = 0; s < len; s += 2) { const q = along(e, s), l = Math.hypot(q.x - n.x, q.z - n.z); if (l < d) { d = l; b = s; } } return b; })(along(D.under, D.under.len / 2)), yard = /^Raj/.test(D.name) ? 74 : 14 /* at Rajapur the tar runs on under the deck in front of the banks (photo of June 2026) */, gap = s => s > cross - 14 && s < cross + yard;
  for (let s = 0; s < len; s += 5) { const y = Math.max(lift(e, s), lift(e, s + 5)); if (y < .25) continue; for (const d of [-1, 1]) { rail(s, d * (D.half + .1), .3, y + .95, open(s + 2.5) ? y - 1.5 : -9); if (!gap(s + 2.5)) rail(s, d * (D.half + .75), .5, .95); } }
  const edge = [0, len].map((_, i) => { let s = i ? len : 0; while (!open(s)) s += i ? -.5 : .5; return s; }); for (const s of edge) { const [x, z, q] = off(s, 0); addSolid(x, z, D.half * 2, .6, q.h, q.y - 1.5); }
  const piers = [], n0 = Math.round((edge[1] - edge[0]) / 26); for (let i = 1; i < n0; i++) { let s = edge[0] + (edge[1] - edge[0]) * i / n0; if (Math.abs(s - cross) < 11) s = cross + (s < cross ? -11.5 : 11.5); piers.push(s); for (const l of [-2.6, 2.6]) { const [x, z, q] = off(s, l); addSolid(x, z, 1.9, 1.5, q.h, q.y - 1.5); } }
  const n = Math.ceil(len / 100), F = { at, open, piers, len, gap, half: D.half, dead: (s, d) => hash(s * 1.7 + d * 3.1 + len) < ({ Rajapur: .36, LRP: .27 }[D.name] || .23) /* 40, 30 and 25 of about 110 lamps dark: report of 17 December 2026; which ones is a guess */ }; for (let i = 0; i < n; i++) { const s0 = i * 100, s1 = Math.min(len, s0 + 100), c = at((s0 + s1) / 2); place({ x: c.x, z: c.z, h: 0 }, (b, sign) => flyoverPiece(b, sign, F, s0, s1, c)); }
  if (yard > 14) { const spots = under(place, addSolid, s => at(cross + s), piers.map(s => s - cross), yard); D.waiting = spots; (W.keepers ||= []).push(...spots.keep); }
  const gl = newFlat(); for (let s = 30; s < len; s += 30) { const on = [-1, 1].filter(d => !F.dead(s, d)).length / 2; if (!on || lift(e, s) < .3) continue; const b = gl.pos.length / 3; for (const [a, c, u, v] of [[-8, -5.6, 0, 0], [-8, 5.6, 1, 0], [8, 5.6, 1, 1], [8, -5.6, 0, 1]]) { const [x, z] = off(s + a, c); gl.pos.push(x, lift(e, s + a) + .24, z); gl.nor.push(0, 1, 0); gl.uv.push(u, v); gl.col.push(on, on, on * .85); } gl.idx.push(b, b + 1, b + 2, b, b + 2, b + 3); } const g = new THREE.Mesh(flat(gl), M.glow); g.renderOrder = 3; W.scene.add(g);
  const m = at(cross), u = nearestOn(W.edges[[...D.lanes].find(k => W.edges[k].u === D.under.u || W.edges[k].v === D.under.u)], m.x, m.z); S['fly' + D.name.slice(0, 3).toLowerCase()] = { x: m.x, z: m.z, r: 30, h: m.h, road: { x: u.x, z: u.z, h: m.h, w: 7 } };
}
/** Khaprail Bazar: stalls and sheets along both edges of Main Road, between the doors of the shops, as in the street photographs */
function khaprail() {
  const e = W.streets.find(s => /Main Road/.test(s.name))?.line; if (!e) return; const spots = []; for (let i = 1; i < e.length; i++) { const [a, b] = [e[i - 1], e[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), h = Math.atan2(b[0] - a[0], b[1] - a[1]); for (let s = 2; s < L - 1; s += 1.3) spots.push([a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L, h]); }
  const out = []; for (const [x, z, h] of spots) if (Math.hypot(x - 320, z + 373) < 92) for (const s of [-1, 1]) { const n = nearestRoad(x, z, 2, 12, 0); if (!n) continue; const o = n.e.w / 2 + .95, X = n.x + Math.cos(h) * o * s, Z = n.z - Math.sin(h) * o * s, th = h - s * Math.PI / 2, k = out.length; if (hash(X * 1.7 + Z) > .5 || out.some(q => Math.hypot(q.x - X, q.z - Z) < 4.2) || W.nameAt.some(q => Math.hypot(q.x - X, q.z - Z) < 3.1 && Math.abs((q.x - X) * Math.sin(h) + (q.z - Z) * Math.cos(h)) < 1.5) || nearestRoad(X, Z, 0, 20, 0).d < n.e.w / 2 + .6 || W.keep.some(q => Math.hypot(q.x - X, q.z - Z) < q.r) || ['purani', 'kapda'].some(q => Math.hypot(W.sites[q].x - X, W.sites[q].z - Z) < (q === 'kapda' ? 10 : 18)) || [-.9, .9].some(u => solidAt(X + Math.sin(h) * u, Z + Math.cos(h) * u, 0, .55) || W.buildings.some(b => { const dx = X + Math.sin(h) * u - b.x, dz = Z + Math.cos(h) * u - b.z, c = Math.cos(b.th), q = Math.sin(b.th); return Math.abs(dx * c - dz * q) < b.w / 2 + .5 && Math.abs(dx * q + dz * c) < b.d / 2 + .5; }))) continue; out.push({ x: X, z: Z, th: th + Math.PI, k: [2, 1, 0, 3, 2, 4, 1, 3][k % 8] }); }
  W.stalls = out; const o = W.sites.khaprail = { x: 320, z: -373, h: 0, r: 60 }; W.placeLater(o, (b, sign) => { b.framed = true; for (const q of out) { b.at2(q.x - o.x, 0, q.z - o.z, q.th, () => stall(b, sign, q.k)); addSolid(q.x, q.z, q.k > 2 ? 3 : 1.9, 1, q.th, 1); } });
}
/** Raniganj gali: narrow shops wall to wall on both sides of the lane, in place of the generic houses, and the old gate near the crossing */
function raniganj(S, place) {
  const e = W.gali, r = rng(77), shops = [], homes = [], inside = (b, x, z, m = 0) => { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.th), q = Math.sin(b.th); return Math.abs(dx * c - dz * q) < b.w / 2 + m && Math.abs(dx * q + dz * c) < b.d / 2 + m; };
  const grid = (b, f) => { const c = Math.cos(b.th), q = Math.sin(b.th); for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const u = i / 6 * b.w, v = j / 6 * b.d; if (f(b.x + u * c + v * q, b.z - u * q + v * c)) return true; } return false; };
  const G0 = 20, G1 = 27; let row = 0; // places of the two walls of the gate along the lane, measured from the crossing
  for (const sd of [-1, 1]) for (let s = sd > 0 ? G0 + .55 : 2.5; s < e.len - 5;) {
    const court = s > G0 && s < G1 - .5, out = s < G0; if (out && s > G0 - 3.4) { s = G0 + .55; continue; } if (court && s > G0 + 4) { s = G1 + .6; continue; }
    const home = s > G1 + 12 && r() < .55 && e.len - s > 9, w = home ? 4.4 + r() * 2.8 : court ? 2.92 : out ? 3.2 : 2.7 + r() * 1.7, d = court ? 5 : 6 + r() * 2.5, a = along(e, s + w / 2), o = e.w / 2 + .5 + d / 2, x = a.x + Math.cos(a.h) * o * sd, z = a.z - Math.sin(a.h) * o * sd, low = court || out, fl = low ? 1 : [1, 2, 2, 2, 3, 3][r() * 6 | 0], fh = low ? 2.95 : 3.05 + r() * .4, b = { x, z, w: w - .05, d, th: a.h - sd * Math.PI / 2, fl, kind: 1, fh, use: 0, part: false, deep: 1.35, i: 900000 + shops.length * 7, h: fl * fh + (low ? .5 : .75) };
    if ([...shops, ...homes].some(q => grid(b, (X, Z) => inside(q.b, X, Z, -.12))) || grid(b, (X, Z) => { const n = nearestRoad(X, Z, 0, 40, 0); return n.d < n.e.w / 2 + .4 || W.keep.some(k => Math.hypot(k.x - X, k.z - Z) < k.r * .8); })) { s += .8; continue; }
    if (home) { b.kind = 0; b.deep = 0; b.ghar = true; b.i = 910000 + homes.length * 7; homes.push({ b, x: x + Math.sin(b.th) * d / 2, z: z + Math.cos(b.th) * d / 2, th: b.th, w: b.w, k: homes.length, fl, fh }); s += w; continue; }
    const f = d / 2, k = row++ % GALI.length; b.names = [W.galiNames + (out ? [27, 26, 24, 25][shops.length % 4] : court ? [25, 24, 0, 21][shops.length % 4] : k)]; const X = x + Math.sin(b.th) * f, Z = z + Math.cos(b.th) * f; shops.push({ b, x: X, z: Z, th: b.th, w: b.w, k: shops.length, low, row: b.names[0] - W.galiNames, n: b.names[0] }); s += w;
  }
  // the one shop of the lane that the open map knows by name
  const real = W.names.findIndex(n => /^Surendra Mohan/.test(n[2])); if (real >= 0 && nearestRoad(W.names[real][0], W.names[real][1], 0, 40, 0)?.e === e) { const [x, z] = W.names[real], q = shops.reduce((p, c) => Math.hypot(c.x - x, c.z - z) < Math.hypot(p.x - x, p.z - z) ? c : p); q.row = 4; q.n = real; q.b.names = [real]; }
  W.buildings = W.buildings.filter(b => Math.hypot(b.x - 115, b.z + 345) > 90 || !grid(b, (X, Z) => [...shops, ...homes].some(q => inside(q.b, X, Z, .1)) || nearestRoad(X, Z, 0, 40, 0).d < 2.6) && ![...shops, ...homes].some(q => grid(q.b, (X, Z) => inside(b, X, Z)))); for (const q of [...shops, ...homes]) { W.buildings.push(q.b); W.keep.push({ x: q.b.x, z: q.b.z, r: q.b.d / 2 + 1 }); }
  const m = along(e, e.len / 2), on = s => along(e, clamp(s, 0, e.len)); place({ x: m.x, z: m.z, h: 0, r: 50 }, (b, sign) => { b.framed = true; galiDress(b, sign, shops, on, e.len, m, G1); galiHomes(b, sign, homes, m); });
  const g = on(G0), h = Math.atan2(on(G0 - 3).x - on(G0 + 3).x, on(G0 - 3).z - on(G0 + 3).z), at = (x, z) => [g.x + Math.cos(h) * x + Math.sin(h) * z, g.z - Math.sin(h) * x + Math.cos(h) * z]; claim(...at(-5, 2), 1.5);
  place({ x: g.x, z: g.z, h, r: 14 }, (b, sign) => { b.framed = true; phatak(b, sign, G1 - G0); }); for (const s of [-1, 1]) { addSolid(...at(s * 3.6, 0), 2.25, 1, h, 7.3); addSolid(...at(s * 3.4, G0 - G1), 1.9, .8, h, 6.9); }
  const c = at(-5.6, 3.1); W.buildings = W.buildings.filter(b => Math.hypot(b.x - c[0], b.z - c[1]) > 2.6 + Math.min(b.w, b.d) / 2); place({ x: c[0], z: c[1], h: h + .15, r: 5 }, (b, sign) => { b.framed = true; cornerHouse(b, sign); }); addSolid(...c, 3.9, 3.9, h, 9); W.keep.push({ x: c[0], z: c[1], r: 2.4 });
  // the old banyan at the mouth of the lane, which addresses here are given by; its exact spot is a guess
  { const q = at(-10.5, 15); claim(...q, 3.4); place({ x: q[0], z: q[1], h, r: 9 }, b => { b.framed = true; banyan(b); }); addSolid(...q, 3.3, 3.3, h, .55); addSolid(...q, 1.3, 1.3, h, 6); }
  S.raniganj = { x: m.x, z: m.z, r: 30, h: m.h, road: { x: m.x, z: m.z, h: m.h, w: e.w } }; W.galiShops = shops.length; W.galiHomes = homes.length;
  // motorcycles stood at the gate and along the shops, as in the photographs
  W.galiBikes = [[27, -1.95, .35], [28.7, -1.9, .3], [30.4, -1.95, .4], [32.1, -1.9, .3], [33.8, -1.95, .35], [39, 1.75, .25], [41, 1.7, .1], [40.2, -1.75, 3], [51, 1.75, .15], [47, -1.75, 3.05], [61, 1.7, .2], [76, -1.75, 3.2]].map(([s, l, t]) => { const q = on(s); return { x: q.x + Math.cos(q.h) * l, z: q.z - Math.sin(q.h) * l, h: q.h + t }; });
}
