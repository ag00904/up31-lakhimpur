// Also the sellers behind the carts under the flyover at Rajapur.
// Men who hold up one road and wave the other through by day: a home guard in khaki is in the press photograph of Nighasan Road (June 2025); at Sankata Devi the signal is dead and "the system runs on hand signs"
// (August 2025, June 2026). How long each road waits, the hours, and that one driver in eight does not care are guesses.
import { G, sfx, makePed, COP_LOOK, randomLook } from './sim.js';
import { W, along, nearestRoad, solidAt } from './world.js';
import { dist, angDiff, pick } from './util.js';
export const AT = [{ x: 1, z: -1302 }, { x: 599, z: 244 }, { x: -81, z: -545 }, { x: 250, z: -313 }], man = [], TURNS = AT.map(() => ({ k: 0, t0: 0, last: [0, 0], q: [0, 0] })), HOLD = 1.1;
/** a place at the edge of the tar with a view of the crossing */
function post(q) { let best = null; for (let r = 3; r < 16; r += .5) for (let a = 0; a < 6.28; a += .2) { const x = q.x + Math.sin(a) * r, z = q.z + Math.cos(a) * r, n = nearestRoad(x, z, 2, 16, 0); if (!n || n.d < n.e.w / 2 + .15 || n.d > n.e.w / 2 + .9 || solidAt(x, z, .5, .4)) continue; const s = Math.abs(r - 7); if (!best || s < best.s) best = { x, z, s, h: Math.atan2(q.x - x, q.z - z) }; } return best; }
/** the roads into a crossing: which of its nodes belong together, and which of two turns each road has */
export function roads(q) {
  if (q.R) return q.R; const N = new Set(W.nodes.map((n, i) => i).filter(i => W.adj[i]?.length > 1 && Math.hypot(W.nodes[i].x - q.x, W.nodes[i].z - q.z) < 13)), L = new Map();
  for (const n of N) for (const e of W.adj[n]) { const far = e.u === n ? e.v : e.u; if (N.has(far) || e.deck) continue; const a = along(e, e.u === n ? Math.min(14, e.len) : Math.max(0, e.len - 14)); L.set(e, { n, h: Math.atan2(a.x - q.x, a.z - q.z), rank: e.rank, x: a.x, z: a.z }); }
  const A = [...L.values()].sort((a, b) => b.rank - a.rank)[0]; for (const r of L.values()) r.turn = A && Math.abs(Math.cos(r.h - A.h)) > .7 ? 0 : 1; return q.R = { N, L, both: new Set([...L.values()].map(r => r.turn)).size > 1 };
}
/** The turn that may drive now; just after a change nobody may. He changes when somebody waits on the other side and his own side has run dry, or has had its share. */
const turn = i => {
  const T = TURNS[i]; if (T.at !== G.t) { T.at = G.t; const t = G.t - T.t0, o = 1 - T.k; if (t < 0 || (G.t - T.q[o] < .3 && (t > 11 || t > 4 && G.t - T.last[T.k] > 1.2))) { T.k = o; T.t0 = G.t; } }
  const t = G.t - T.t0; return { k: T.k, now: t > HOLD ? T.k : -1, t };
};
/** must this driver wait before the crossing? answers how far before the middle to stop, or 0 */
export function held(v, n, d) {
  for (let i = 0; i < AT.length; i++) { if (!man[i] || man[i].gone || man[i].st === 'down') continue; const R = roads(AT[i]); if (!R.both || !R.N.has(n)) continue; const r = R.L.get(v.e); if (!r) return 0; const T = turn(i), line = 6.2 + v.T.len / 2; if (d > line - 1.5) TURNS[i].last[r.turn] = G.t; if (r.turn === T.now) return 0; v.bold ??= Math.random() < .13; if (v.bold || d < line - 1.5) return 0; TURNS[i].q[r.turn] = G.t; return line; } return 0;
}
/** Must this walker wait at the edge of the crossing? They go when the vehicles of their own road go, so that nothing comes from the side. One in four does not care, and nobody waits longer than a quarter of a minute. */
export function waits(p) {
  const rest = p.dir > 0 ? p.e.len - p.s : p.s; if (rest > 9.5 || rest < 4.5) { if (p.stopAt === 0) p.stopAt = undefined; if (p.wait1) { p.wait1 = 0; if (p.move?.k === 'lookroad') p.move = p.base ? { k: p.base } : null; } return false; }
  const n = p.dir > 0 ? p.e.v : p.e.u; for (let i = 0; i < AT.length; i++) {
    if (!man[i] || man[i].gone || man[i].st === 'down') continue; const R = roads(AT[i]), r = R.both && R.N.has(n) && R.L.get(p.e); if (!r) continue; const T = { ...turn(i), t0: TURNS[i].t0 }; p.dare ??= Math.random(); p.stopAt ??= 6 + Math.random() * 2.8;
    const rush = p.wait1 && G.t - p.wait1 > 15, late = r.turn === T.now && T.t > 9 && G.t - TURNS[i].q[1 - r.turn] < 1; if (p.dare < .25 || p.went === T.t0 || rest > p.stopAt || rest < p.stopAt - 1.2 || rush || r.turn === T.now && !late) { if (r.turn === T.now && rest <= p.stopAt) p.went = T.t0; if (p.wait1 && (rush || r.turn === T.now)) { p.wait1 = 0; p.stopAt = 0; if (p.move?.k === 'lookroad') p.move = p.base ? { k: p.base } : null; } return false; }
    if (!p.wait1) { p.wait1 = G.t; if (!p.move) p.move = { k: 'lookroad', t: 0 }; } if (p.move?.k === 'lookroad') p.move.t = (p.move.t || 0) + 1 / 60; if (G.t - p.wait1 > 4) TURNS[i].q[r.turn] = G.t; return true;
  } return false;
}
/** palm up to the road that has to stop, then he waves the other one on */
function wave(p, dt) {
  const T = turn(p.at), stage = T.k * 2 + (T.t < 4.2 ? 0 : 1); if (stage !== p.stage) { p.stage = stage; const stop = stage % 2 === 0, want = stop ? 1 - T.k : T.k, L = [...roads(AT[p.at]).L.values()].filter(r => r.turn === want); const r = L.sort((a, b) => dist(b, p) - dist(a, p))[0]; p.want = r ? Math.atan2(r.x - p.x, r.z - p.z) : p.base; p.move = { k: stop ? 'palm' : 'hail', t: 0 }; if (stop) sfx('whistle', p, .5); }
  const c = G.player.car, q = AT[p.at]; if (c && Math.abs(c.f) > 3 && !(p.told > G.t) && dist(c, q) < 9) { const r = roads(q), was = p.came; if (was && was.turn !== T.now && T.now >= 0 && G.t - was.t < 4) { p.told = G.t + 25; sfx('whistle', p, 1); G.hooks.toast(pick(['The policeman shouts: "Arre bhai, haath dikh nahi raha? Ruko!"', 'A long whistle. The policeman shows you his palm, too late.', '"Sabko jaldi hai!" the policeman calls after you.'])); } p.came = null; } else if (c) { const n = nearestRoad(c.x, c.z, 0, 8, 0), r = n && roads(q).L.get(n.e); if (r && dist(c, q) < 24 && dist(c, q) >= 9) p.came = { turn: r.turn, t: G.t }; }
  if (p.move) p.move.t = (p.move.t || 0) + dt; p.h += angDiff(p.h, p.want) * Math.min(1, 3 * dt); return 0;
}
export function sipahi() {
  for (const q of W.keepers || []) { const d = dist(q, G.player), open = G.clock > 9 && G.clock < 22; if (q.p?.gone) q.p = null; if (q.p && (d > 110 || !open)) { q.p.gone = true; q.p = null; } else if (!q.p && open && d < 85) { q.p = makePed(q.x, q.z, q.h, { y: 0, keep: true, safe: true, crowd: true, look: { ...randomLook(), kind: 0 }, script(p, dt) { if (q.work) { p.sit = true; p.move ||= { k: 'arm', every: 2.2, t: 0 }; p.move.t = (p.move.t || 0) + dt; } if (q.cook) { p.move ||= { k: 'arm', every: 3, t: 0 }; p.move.t = (p.move.t || 0) + dt; } return 0; } }); } }
  for (const [i, q] of AT.entries()) { const d = dist(q, G.player), day = G.clock > 8.5 && G.clock < 20.5; if (man[i]?.gone) man[i] = null; if (man[i] && (d > 150 || !day)) { man[i].gone = true; man[i] = null; } else if (!man[i] && day && d < 125) { q.p ??= post(q) || 0; if (!q.p) continue; const p = makePed(q.p.x, q.p.z, q.p.h, { y: 0, keep: true, safe: true, crowd: true, look: COP_LOOK(), script: wave }); p.at = i; p.base = p.want = q.p.h; man[i] = p; } }
}
