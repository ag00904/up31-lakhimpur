// Yatayat: how people drive here. Nobody keeps a lane: every driver looks at the width of the road ahead and takes the line that gets them on, two-wheelers through gaps
// a car cannot use. Rickshaws crawl along the edge looking for passengers and stand at an angle at the crossings, lorries come into the town at night.
// Who drives where, and where they stand, follows reports in Amar Ujala of 2026 (see COMPONENTS.md); the gaps between vehicles follow a study of traffic in six Indian cities.
import { G } from './sim.js';
import { ahead } from './phatak.js';
import { W, along, nearestRoad, solidAt } from './world.js';
import { holesNear } from './gaddha.js';
import { held } from './sipahi.js';
import { school, pupil } from './chhutti.js';
import { clamp, angDiff, hash, dist } from './util.js';
const TOWN = { x: 250, z: -500, r: 1150 }, inTown = p => Math.hypot(p.x - TOWN.x, p.z - TOWN.z) < TOWN.r, built = p => inTown(p) || p.x > -20 && p.x < 260 && p.z < -1300 /* Nighasan Road: rows of shops to the edge of the map */ || p.x > 580 && p.x < 1400 && p.z > 200 && p.z < 2200 /* Kheri Road */, between = (h, a, b) => a < b ? h >= a && h < b : h >= a || h < b;
/* ---------- who is on the road ---------- */
const BASE = { bike: 22, bullet: 5, scooter: 12, erick: 24, auto: 2.5, hatch: 5, wagonr: 4, van: 1, sedan: 3.5, suv: 4, tractor: 1.6, truck: 1.4, bus: 1, bus2: .8, bus3: .5, tempo: 1.1, eeco: 1.6 };
/** a kind of vehicle for this road at this hour. Heavy ones stay out of the town from half past eight in the morning to nine in the evening */
export function kind(e, at) {
  const h = G.clock, town = inTown(at), day = between(h, 8.5, 21), night = between(h, 21.5, 5.5), school = between(h, 7, 8.2) || between(h, 12.4, 13.6), m = { ...BASE }; if (town && day) { m.truck = 0; m.tractor = .25; } if (!town) { m.truck = 3; m.tractor = 4; m.erick = 8; m.tempo = 4; m.eeco = 3; m.bus3 = 1.2; } if (night) { m.truck *= town ? 3 : 2.4; m.erick = 2.5; m.auto = 2; m.tempo = .3; m.scooter = 4; } if (school) { m.erick *= 1.4; m.scooter *= 1.5; m.bus2 = 2.6; m.van = 7; } else if (!day) m.van = .3;
  if (e.rank <= 1) { for (const k of ['bus', 'bus2', 'bus3', 'truck']) m[k] = 0; m.tempo *= .4; m.tractor *= .5; m.sedan *= .5; m.suv *= .5; m.auto *= .5; } if (e.w < 4.7) for (const k of ['hatch', 'wagonr', 'van', 'sedan', 'suv', 'auto', 'tempo', 'eeco']) m[k] *= .12; if (e.w < 6) m.bus = m.bus2 = m.bus3 = m.truck = m.tractor = 0; if (e.lined >= 2 && e.lined < 5) { m.bus *= .1; m.bus2 *= .3; m.bus3 *= .1; m.tractor *= .4; } let s = 0; for (const k in m) s += m[k]; let r = Math.random() * s; for (const k in m) if ((r -= m[k]) <= 0) return k; return 'bike';
}
/** how full the roads are: thin at night, most from five to eight, a second peak when the schools let out */
export const flow = (h, p) => (between(h, 22, 5) ? .3 : between(h, 5, 7.5) ? .65 : between(h, 12.4, 13.6) ? 1.6 : between(h, 17, 20) ? 1.65 : between(h, 20, 22) ? .8 : 1.3) * (built(p) ? 1 : .62);
const PACE = { bike: 1.2, bullet: 1.2, scooter: 1.06, erick: 1.45, auto: 1, tractor: 1.1, truck: .82, bus: .9, bus2: .85, bus3: .9, tempo: .95 };
export const pace = v => (PACE[v.type] || 1) * (v.seek ? .5 : 1);
/* ---------- the line a driver takes ---------- */
/** sideways place on the road, seen from the middle, plus to the left */
export function line(v, dt, top) {
  const e = v.e, w = e.w / 2, T = v.T, half = T.wid / 2, dual = W.dual.has(e) || e.deck, lo = dual ? half + .5 : -w + half + .15, hi = Math.max(lo, w - half + (T.bike && !e.deck ? .35 : .1)), c = Math.max(.7, e.w * (e.w > 9 ? .23 : .2)); v.habit ??= Math.random();
  const keep = clamp(v.seek || v.stopT > 0 && T.taxi ? hi : v.wrong && !dual ? -w + .8 : T.bike ? c + (v.habit - .35) * w * .75 : T.taxi ? c + (hi - c) * (.3 + v.habit * .7) : c * (.8 + v.habit * .4), lo, hi); v.lat ??= keep;
  if ((v.planT = (v.planT ?? Math.random() * .2) - dt) <= 0) { v.planT = .16 + Math.random() * .08; v.goal = choose(v, lo, hi, keep, top); }
  const d = (v.goal ?? keep) - v.lat, r = Math.min(T.bike ? 2.2 : 1.6, .12 + Math.abs(v.f) * (T.bike ? .34 : .26)); v.lat = clamp(v.lat + clamp(d, -r * dt, r * dt), lo, hi); return v.lat;
}
function choose(v, lo, hi, keep, top) {
  const e = v.e, T = v.T, p = along(e, v.s), h = v.dir > 0 ? p.h : p.h + Math.PI, sx = Math.sin(h), cx = Math.cos(h), me = (v.x - p.x) * cx - (v.z - p.z) * sx, rest = v.dir > 0 ? e.len - v.s : v.s, see = 10 + v.f * 2.2, L = []; top = Math.max(2, top);
  const add = (o, hl, hw, vo, clr) => { const dx = o.x - v.x, dz = o.z - v.z, a = dx * sx + dz * cx; if (a > see + hl || a < -11 || Math.abs((o.y || 0) - v.y) > 1.5) return; L.push([a, (o.x - p.x) * cx - (o.z - p.z) * sx, hl, hw, vo, clr]); };
  for (const o of G.vehicles) if (o !== v && Math.abs(o.x - v.x) < see + 6 && Math.abs(o.z - v.z) < see + 6) { const k = Math.cos(o.h - h), q = Math.abs(k), s = Math.sqrt(1 - Math.min(1, q * q)), vo = Math.abs(o.f) * k; add(o, q * o.T.len / 2 + s * o.T.wid / 2, q * o.T.wid / 2 + s * o.T.len / 2, vo, (T.bike || o.T.bike ? .2 : .3) + .014 * Math.abs(v.f + Math.max(0, -vo)) * 2); }
  for (const o of G.near || []) if (Math.abs(o.x - v.x) < 18 && Math.abs(o.z - v.z) < 18) add(o, .3, .3, 0, .3); if (!G.player.car) add(G.player, .35, .35, 0, .45); for (const o of G.cows) add(o, o.r || .9, o.r || .9, 0, .4); const H = holesNear(v.x + sx * 8, v.z + cx * 8, 9);
  let best = keep, bs = -1e9, slow = null; const n = Math.max(1, Math.ceil((hi - lo) / .45)); for (let i = 0; i <= n + 2; i++) {
    const c = i === n + 1 ? keep : i === n + 2 ? clamp(v.goal ?? keep, lo, hi) : lo + (hi - lo) * i / n; if ((rest < 9 || v.told) && c < Math.min(.4, keep)) continue; let s = 0, use = top; for (const [a, b, hl, hw, vo, clr] of L) { const near = T.len / 2 + hl, wd = T.wid / 2 + hw + clr, in1 = Math.abs(b - c) < wd; if (Math.abs(a) < near + .3) { if ((c - me) * (b - me) > 0 && Math.abs(c - me) > Math.max(.12, Math.abs(b - me) - wd + clr * .6)) s -= 6; continue; }
      if (a < 0) { if (in1 && Math.abs(c - me) > .5 && vo > v.f + 1.2 && -a - near < (vo - v.f) * 1.6) s -= 1.6; continue; } if (!in1) continue; const g = a - near; if (vo < -.8) { const t = g / (v.f - vo + .1); if (t < 3.4) { s -= (3.4 - t) * 1.6; use = Math.min(use, Math.max(0, g - 1) * .5); } } else use = Math.min(use, Math.max(0, vo) + Math.max(0, g - 1.2) * .5); }
    if (H) for (const q of H) { const a = (q.x - v.x) * sx + (q.z - v.z) * cx; if (a < 1 || a > 16) continue; const b = Math.abs((q.x - p.x) * cx - (q.z - p.z) * sx - c); if (q.h === undefined && (T.bike ? b < q.r + .15 : Math.abs(b - T.wid * .4) < q.r + .1)) s -= q.d * (T.bike ? .5 : .32); }
    s += use / top * 2.4 - Math.abs(c - keep) * (T.bike ? .1 : .14) - Math.abs(c - v.lat) * .07 - (c < .3 && !v.wrong ? (.3 - c) * (T.bike ? .16 : .26) : 0); if (i === n + 1) slow = use; if (i === n + 2) s += .1; if (s > bs) { bs = s; best = c; } }
  if (best < keep - .8 && slow < top * .75 && !(v.passT > G.t)) { v.passT = G.t + 5; v.passes = (v.passes || 0) + 1; if (Math.random() < .45) v.beep = true; } return best;
}
/** before a crossing: off the pedal, and wait a moment for whoever is already in it */
export function crossing(v, dt, top) {
  const shut = v.e.deck ? Infinity : ahead(v, v.T.len / 2); if (shut < 45) { top = Math.min(top, Math.max(0, shut - .9) * .55); if (shut < 3) { v.still = 0; v.held = 0; } }
  const e = v.e, n = v.dir > 0 ? e.v : e.u, d = v.dir > 0 ? e.len - v.s : v.s; if (d > 16 || W.adj[n].length < 3 || e.deck) { v.give = 0; v.told = 0; return top; } const stop = held(v, n, d); if (stop) { v.told = 1; v.still = 0; v.held = 0; return Math.min(top, Math.max(0, d - stop) * .75); } if (v.told) { v.told = 0; v.give = 0; } top = Math.min(top, 4.2 + d * .4 + e.rank * .5); if (d > 11 || (v.give || 0) > 2.4) return top;
  const N = W.nodes[n]; for (const o of G.vehicles) { if (o === v || Math.abs(o.x - N.x) > 9 || Math.abs(o.z - N.z) > 9 || Math.abs(o.f) < 1 || Math.abs(Math.cos(o.h - v.h)) > .75 || Math.abs((o.y || 0) - v.y) > 1.5) continue; const q = Math.hypot(o.x - N.x, o.z - N.z), out = (o.x - N.x) * Math.sin(o.h) + (o.z - N.z) * Math.cos(o.h) > 2; if (!out && q < d - 1 && (o.driver === 'player' || (o.e?.rank ?? 0) >= e.rank - 1)) { v.give = (v.give || 0) + dt; return Math.min(top, Math.max(0, (d - 4) * .8)); } } return top;
}
/** an empty rickshaw draws to the edge, stands a while and goes on */
export function look(v, dt) {
  if (!v.T.taxi || v.pax || v.stopT > 0) { v.seek = 0; return; } if (v.seek > 0) { if ((v.seek -= dt) <= 0) { v.seek = 0; const d = v.dir > 0 ? v.e.len - v.s : v.s; if (d > 6 && v.lat > v.e.w / 2 - v.T.wid / 2 - .7) v.stopT = 2.5 + Math.random() * 6; } } else if (!v.e.deck && v.f > 1 && Math.random() < dt * .035) v.seek = 3.2;
}
/* ---------- the stands that are none ---------- */
// Sankata Devi: tempos and vans for Pharadhan and Gola between the rickshaws; the same on Gola Road beyond the railway; vans before the Rajapur police post, four-wheelers at Guru Gobind Singh Chowk and outside the old church
const MIX = { gola: ['tempo', 'tempo', 'erick', 'tempo', 'eeco'], devi: ['erick', 'tempo', 'erick', 'erick', 'eeco', 'erick', 'tempo'], van: ['eeco', 'eeco', 'suv', 'eeco', 'sedan'], raja: ['eeco', 'erick', 'eeco', 'tempo'] }, ROOM = { tempo: [2.1, .85, 1.3], eeco: [2.6, .85, 1.5], suv: [2.7, .95, 1.65], sedan: [2.7, .95, 1.65] };
const STANDS = [['Gola Road', -293, -769, 6, 'gola'], ['Guru Gobind Singh Chowk', 599, 244, 4, 'van'], ['the church', 1131, -908, 3, 'van'], ['Rajapur', 0, 0, 5, 'raja'], ['Sankata Devi', -81, -545, 7, 'devi'], ['the station', -22, -361, 6], ['Dharamshala', 78, -136, 6], ['Naurangabad', 1145, -611, 6], ['Mela crossing', 9, -1316, 6], ['the bus stand', 344, 54, 5], ['the hospital', 448, -175, 5], ['Saujanya', 848, 784, 4]]; let slots = null;
/** places along the edge near each of those crossings, nose out towards the road, where nothing stands yet */
function build() {
  slots = []; const raja = W.cross.find(q => q[2] === 'Rajapur Chauraha'); STANDS.forEach(([name, x, z, n, mix], i) => { if (name === 'Rajapur') { if (!raja) return; [x, z] = raja; } const n0 = nearestRoad(x, z, 1, 40, 0); if (!n0) return; const nodes = [n0.e.u, n0.e.v].sort((a, b) => Math.hypot(W.nodes[a].x - x, W.nodes[a].z - z) - Math.hypot(W.nodes[b].x - x, W.nodes[b].z - z)), node = nodes[0], S = { name, x, z, L: [] }; const E = W.adj[node].filter(e => !e.deck && e.rank >= 2 && e.w >= 6 && !W.dual.has(e));
    for (const all of [0, 1]) for (let s = 11; s < 46 && S.L.length < n; s += 1.75) for (const e of E) for (const sd of e.w < 9 ? [hash(e.id) < .5 ? 1 : -1] : [1, -1]) { if (S.L.length >= n || s > e.len - 9 || !all && hash(e.id * 3 + sd + i) < .35) continue; const a = along(e, e.u === node ? s : e.len - s), o = (e.w / 2 - .55) * sd, X = a.x + Math.cos(a.h) * o, Z = a.z - Math.sin(a.h) * o, way = sd > 0 ? a.h : a.h + Math.PI, t = mix ? MIX[mix][S.L.length % MIX[mix].length] : hash(s * 7 + i) < .92 ? 'erick' : 'auto', [gap, wide, half] = ROOM[t] || [1.65, .75, 1.1], h = way - (t === 'erick' || t === 'auto' ? .55 + hash(s + i) * .35 : .12 + hash(s + i) * .2); // left of the road: nose turned in towards the middle
      if (solidAt(X, Z, .5, wide) || [half, -half].some(u => solidAt(X + Math.sin(h) * u, Z + Math.cos(h) * u, .5, wide * .67)) || slots.concat(S).some(o => o.L.some(q => Math.hypot(q.x - X, q.z - Z) < (gap + (ROOM[q.t] || [1.65])[0]) / 2 + (gap > 1.65 ? 1.2 : 0)))) continue; const near = nearestRoad(X, Z, 0, 20, 0); if (near && near.e !== e && near.d < near.e.w / 2 + .5) continue; S.L.push({ x: X, z: Z, h, e, dir: sd > 0 ? 1 : -1, s: e.u === node ? s : e.len - s, t }); }
    slots.push(S); }); return slots;
}
export const stands = () => slots || build();
/** fill the stands near the player. make(type, x, z, h, o) makes a vehicle; seen(p): may not appear there */
export function wait(P, make, seen, warp) {
  const day = between(G.clock, 6, 21.5); for (const S of stands()) { if (dist(S, P) > 210) { for (const q of S.L) if (q.v && !G.vehicles.includes(q.v)) q.v = null; continue; } S.L.forEach((q, i) => { if (q.v && (!G.vehicles.includes(q.v) || !q.v.stand)) { q.v = null; q.free = G.t + 12 + i * 5; } if (q.v || !day && i > 1 || !warp && (G.t < (q.free || 0) || seen(q)) || G.vehicles.some(o => dist(o, q) < o.T.len / 2 + .9)) return; q.v = make(q.t, q.x, q.z, q.h, { driver: 'npc', mood: .95, stand: q, e: q.e, dir: q.dir, s: q.s }); }); }
}
/** one that waits at a stand: goes when somebody has got in, or now and then because somebody further on waved */
export function standing(v, dt) { if (v.pax || Math.random() < dt * .006) { if ((v.goT = (v.goT ?? 1.2) - dt) <= 0) { v.lat = v.e.w / 2 - .6; v.stand = null; v.stopT = 0; v.goT = undefined; } } v.f = v.vx = v.vz = 0; return !!v.stand; }
/** the others in a shared rickshaw. It leaves when it is full or nearly, so most that are under way have somebody on the middle bench */
export function company(v, look) {
  if (!v.co && school() && !v.stand && hash(v.id * 1.7 + 3) < .6) { v.co = Array.from({ length: 5 }, (_, i) => pupil(i)); v.pax = pupil(v.id); }
  if (!v.co) { const n = v.stand ? Math.random() * 1.7 | 0 : between(G.clock, 6, 21.5) ? Math.random() * 3.7 | 0 : Math.random() * 1.6 | 0; v.co = Array.from({ length: n }, look); } return v.co;
}
/** two turned boxes, a palm's width apart: does v at x, z with heading h stand inside o? */
function inside(v, x, z, h, o) {
  const s = Math.sin(h), c = Math.cos(h), L = v.T.len / 2, B = v.T.wid / 2, dx = o.x - x, dz = o.z - z, l = o.T.len / 2 + .04, b = o.T.wid / 2 + .04, S = Math.sin(o.h), C = Math.cos(o.h), q = Math.abs(s * S + c * C), r = Math.abs(s * C - c * S);
  return !(Math.abs(dx * s + dz * c) > L + l * q + b * r || Math.abs(dx * c - dz * s) > B + l * r + b * q || Math.abs(dx * S + dz * C) > l + L * q + B * r || Math.abs(dx * C - dz * S) > b + L * r + B * q);
}
/** would v run into somebody by moving to x, z with heading h? Whoever is already touching may only move apart */
export function blocked(v, x, z, h) {
  for (const o of G.vehicles) { if (o === v || Math.abs(o.x - x) > 8 || Math.abs(o.z - z) > 8 || Math.abs((o.y || 0) - v.y) > 1.5 || !inside(v, x, z, h, o)) continue; if (!inside(v, v.x, v.z, v.h, o) || (o.x - v.x) * Math.sin(h) + (o.z - v.z) * Math.cos(h) > .3) return o; } return null;
}
