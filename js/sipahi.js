// Also the sellers behind the carts under the flyover at Rajapur.
// Men who wave the traffic through at two crossings by day: a home guard in khaki is in the press photograph of Nighasan Road (June 2025). Reports name jams at both crossings; the hours are a guess.
import { G, makePed, COP_LOOK, randomLook } from './sim.js';
import { W, nearestRoad, solidAt } from './world.js';
import { dist, angDiff } from './util.js';
const AT = [{ x: 5, z: -1317 }, { x: 599, z: 244 }], man = [];
/** a place at the edge of the tar with a view of the crossing */
function post(q) { let best = null; for (let r = 3; r < 16; r += .5) for (let a = 0; a < 6.28; a += .2) { const x = q.x + Math.sin(a) * r, z = q.z + Math.cos(a) * r, n = nearestRoad(x, z, 2, 16, 0); if (!n || n.d < n.e.w / 2 + .15 || n.d > n.e.w / 2 + .9 || solidAt(x, z, .5, .4)) continue; const s = Math.abs(r - 7); if (!best || s < best.s) best = { x, z, s, h: Math.atan2(q.x - x, q.z - z) }; } return best; }
const TURN = [['palm', 4.8], ['hail', 6], ['palm', 3.6], ['shoo', 3], [null, 3.5]];
function wave(p, dt) { p.wt = (p.wt ?? 0) - dt; if (p.wt <= 0) { p.wi = ((p.wi ?? -1) + 1) % TURN.length; p.wt = TURN[p.wi][1]; p.want = p.base + [0, .5, -.6, .2, 0][p.wi]; p.move = TURN[p.wi][0] ? { k: TURN[p.wi][0], t: 0 } : null; } if (p.move) p.move.t = (p.move.t || 0) + dt; p.h += angDiff(p.h, p.want) * Math.min(1, 3 * dt); return 0; }
export function sipahi() {
  for (const q of W.keepers || []) { const d = dist(q, G.player), open = G.clock > 9 && G.clock < 22; if (q.p?.gone) q.p = null; if (q.p && (d > 110 || !open)) { q.p.gone = true; q.p = null; } else if (!q.p && open && d < 85) { q.p = makePed(q.x, q.z, q.h, { y: 0, keep: true, safe: true, crowd: true, look: { ...randomLook(), kind: 0 }, script(p, dt) { if (q.work) { p.sit = true; p.move ||= { k: 'arm', every: 2.2, t: 0 }; p.move.t = (p.move.t || 0) + dt; } if (q.cook) { p.move ||= { k: 'arm', every: 3, t: 0 }; p.move.t = (p.move.t || 0) + dt; } return 0; } }); } }
  for (const [i, q] of AT.entries()) { const d = dist(q, G.player), day = G.clock > 8.5 && G.clock < 20.5; if (man[i]?.gone) man[i] = null; if (man[i] && (d > 150 || !day)) { man[i].gone = true; man[i] = null; } else if (!man[i] && day && d < 125) { q.p ??= post(q) || 0; if (!q.p) continue; const p = makePed(q.p.x, q.p.z, q.p.h, { y: 0, keep: true, safe: true, crowd: true, look: COP_LOOK(), script: wave }); p.base = p.want = q.p.h; man[i] = p; } }
}
