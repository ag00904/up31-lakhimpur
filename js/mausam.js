// Mausam: the weather through the day, and the small fires people light at the roadside when it is cold. After reports and photographs in Amar Ujala of November and December 2026: thick
// fog of one colour from the night until the sun comes through at eight or nine, haze for the rest of the day, vehicles with their lights on, a few men standing round a fire by the road.
// How thick the fog is on which morning is invented; no report gives a distance.
import { G, makePed, puff } from './sim.js';
import { W, nearestRoad, solidAt } from './world.js';
import { hash, clamp, dist } from './util.js';
const ramp = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** how foggy the morning of a day is, 0 to 1. The night belongs to the morning after it */
export const morning = d => { const h = hash(d * 7.31 + 2.2); return d <= 1 ? .95 : h < .45 ? 1 : h < .75 ? .55 : .12; };
/** { fog 0..1, haze 0..1, cloud 0..1 } */
export function air() {
  const c = G.clock, d = G.dayN || 0, late = c > 14, m = morning(late ? d + 1 : d), fog = m * (late ? ramp(22.5, 26, c) * .8 : (c < 4 ? .75 + .25 * ramp(1, 4, c) : 1 - ramp(7.4, 10.2, c)));
  const r = G.rain || 0, w = G.wet || 0; return { fog: Math.max(fog * (1 - .5 * r), .46 * r), haze: Math.max(.25 + .5 * m * (1 - ramp(10, 16, late ? 16 : c)), .8 * r), rain: Math.max(r, w * .55), cloud: Math.max(.2 + .55 * hash(d * 3.7 + 9), r, w * .85), grey: d <= 1 ? .35 : hash(d * 5.3 + 4) };
}
let last = 0; export function tickDay() { if (G.clock < last - 12) G.dayN = (G.dayN || 0) + 1; last = G.clock; }

/* ---------- fires ---------- */
const HOT = new Map(); let spots = null, t0 = 0, smoke = 0;
const cold = () => !(G.rain > .1) && (G.clock > 18.5 || G.clock < 9.2);
/** beside a road, near the houses, a long way from one another. Where they stand is invented */
function find() { spots = []; // the town council's own fires: Sadar Chauraha, Sankata Devi Chauraha, Dharamshala Chauraha, bus station, railway station, the women's hospital, the medical college, LRP Chauraha (Amar Ujala, 5 January 2025, 10 and 14 December 2026); on which side of each crossing is not known
  if (W.sites.basera) { const s = W.sites.basera, c = Math.cos(s.h), q = Math.sin(s.h); spots.push({ x: s.x - 3.4 * c + 4.95 * q, z: s.z + 3.4 * q + 4.95 * c, n: 7, bad: false }); }
  for (const [X, Z] of [[250, -313], [-81, -545], [77.9, -135.6], [-518.7, 1148.2], ...['bus', 'station', 'mahila', 'medical'].map(k => W.sites[k]).filter(Boolean).map(s => [(s.road || s).x, (s.road || s).z])]) { let ok = 0; for (let r = 5; r < 40 && !ok; r += 1.5) for (let a = 0; a < 6.28; a += .35) { const x = X + Math.sin(a) * r, z = Z + Math.cos(a) * r, n = nearestRoad(x, z, 0, 14, 0), g = n && n.d - n.e.w / 2; if (n && g > 1.3 && g < 5 && !solidAt(x, z, 1.4, .8) && !solidAt(x, z, 1.4, .3) && !Object.values(W.sites).some(q => q !== W.sites.bus && Math.hypot(q.x - x, q.z - z) < 9) && !spots.some(q => Math.hypot(q.x - x, q.z - z) < 20)) { spots.push({ x, z, n: X * 3 + Z, bad: false }); ok = 1; break; } } }
  for (const e of W.edges) { if (e.rank < 1 || e.rank > 4 || e.deck || e.len < 24 || hash(e.id * 5.7) > .16) continue; const i = e.pts.length >> 1, a = e.pts[i - 1], b = e.pts[i], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, s = hash(e.id) < .5 ? 1 : -1, o = e.w / 2 + 1.5, x = (a.x + b.x) / 2 + (b.z - a.z) / l * o * s, z = (a.z + b.z) / 2 - (b.x - a.x) / l * o * s; if (!spots.some(q => Math.hypot(q.x - x, q.z - z) < 85)) spots.push({ x, z, n: e.id }); } }
export const fires = () => HOT.keys();
export function tick(dt) {
  tickDay(); const P = G.player; if ((t0 -= dt) <= 0) { t0 = 1; if (!spots) find(); const on = cold() && !W.room; for (const [f, L] of HOT) if (!on || dist(f, P) > 95) { for (const p of L) p.gone = true; HOT.delete(f); }
    if (on) for (const f of spots) { if (HOT.has(f) || HOT.size > 3 || Math.abs(f.x - P.x) > 75 || Math.abs(f.z - P.z) > 75 || dist(f, P) > 75) continue; if (f.bad === undefined) { const n = nearestRoad(f.x, f.z, 0, 14, 0); f.bad = Object.values(W.sites).some(q => Math.hypot(q.x - f.x, q.z - f.z) < 13) || !!solidAt(f.x, f.z, .4, .8) || !n || n.d < n.e.w / 2 + .9; } if (f.bad) continue; const L = [], m = G.lowEnd ? 2 : 3 + hash(f.n) * 2 | 0; for (let i = 0; i < m; i++) { const a = f.n + i * 6.28 / (m + .6), r = .95 + hash(f.n + i) * .2, x = f.x + Math.sin(a) * r, z = f.z + Math.cos(a) * r; if (solidAt(x, z, .4, .3)) continue; let p; for (let k = 0; k < 8; k++) { p = makePed(x, z, a + Math.PI, { keep: true, move: { k: 'warm', o: i * 1.7 } }); if (p.look.kind !== 1 && !p.look.av) break; if (k < 7) G.peds.pop(); } if (hash(f.n + i * 3) < .4) p.act = 'talk'; L.push(p); } HOT.set(f, L); } }
  if ((smoke -= dt) > 0) return; smoke = .09; for (const f of HOT.keys()) { const d = dist(f, P); if (d > 60 || HOT.size > 1 && Math.random() < .3) continue; puff(f.x + (Math.random() - .5) * .25, .12, f.z + (Math.random() - .5) * .25, 'ember'); if (Math.random() < .12) puff(f.x, .7, f.z, 'wisp'); }
}
