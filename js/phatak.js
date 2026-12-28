// The gates where the railway crosses a road. Reports: the crossing at Krishna Talkies on Gola Road is the busiest of the town, its gates close for every train and the road jams (Amar Ujala, March and November 2026); men and
// motorcycles pass under the closed boom (November 2026). A photograph of May 2025 shows the boom: black and yellow, with a round red disc in the middle. The other crossings copy it; the gateman's cabin is a guess.
import * as THREE from 'three';
import { Batch, clamp, dist, fxMaterial } from './util.js';
import { G, sfx, railPoint, CARS } from './sim.js';
import { W, nearestRoad } from './world.js';
import { rod } from './chowks.js';
const GATES = [], UP = 1.36, LEN = 8; let mesh = null;
/** posts, the rest for the boom, the cabin, and the line of every boom */
export function gates({ place, solidAt, addSolid }) {
  const R = W.mainRail; let run = 0; for (let k = 1; k < R.length; k++) {
    const p = R[k - 1], q = R[k], l = Math.hypot(q[0] - p[0], q[1] - p[1]); for (const e of W.edges) { if (e.deck || e.rank < 1) continue; for (let i = 1; i < e.pts.length; i++) {
      const a = e.pts[i - 1], c = e.pts[i], L = Math.hypot(c.x - a.x, c.z - a.z), D = (c.x - a.x) * (q[1] - p[1]) - (c.z - a.z) * (q[0] - p[0]); if (!L || Math.abs(D) < 1e-6) continue; const t = ((p[0] - a.x) * (q[1] - p[1]) - (p[1] - a.z) * (q[0] - p[0])) / D, u = ((p[0] - a.x) * (c.z - a.z) - (p[1] - a.z) * (c.x - a.x)) / D; if (t < 0 || t > 1 || u < 0 || u > 1) continue;
      const x = a.x + t * (c.x - a.x), z = a.z + t * (c.z - a.z); if (GATES.some(g => Math.hypot(g.x - x, g.z - z) < 9)) continue; const s = Math.abs(D) / L / l, cot = Math.sqrt(1 - Math.min(1, s * s)) / s, off = 3.4 / s + (e.w / 2 + 1) * cot; GATES.push({ x, z, s: run + u * l, h: Math.atan2(c.x - a.x, c.z - a.z), off, w: e.w, rank: e.rank, down: 0, booms: [] }); } } run += l; }
  for (const g of GATES) for (const i of [-1, 1]) { let x = g.x + Math.sin(g.h) * g.off * i, z = g.z + Math.cos(g.h) * g.off * i, h = g.h, w = g.w; const n = nearestRoad(x, z, 1, 5, 0); if (n) { x = n.x; z = n.z; w = n.e.w; h = n.h; if (Math.cos(h - g.h) < 0) h += Math.PI; }
    const o = w / 2 + .75, hh = i > 0 ? h + Math.PI : h, C = Math.cos(hh), S = Math.sin(hh), B = { x, z, h: hh, w, len: w + 1.3, px: x + C * o, pz: z - S * o, broken: false, g }; g.booms.push(B); // drivers at this side look along hh; the post is on their left
    addSolid(B.px, B.pz, .5, .5, hh, 1.3); addSolid(x - C * o, z + S * o, .2, .2, hh, 1);
    place({ x, z, h: hh, r: 8 }, b => { b.framed = true; b.of('cement', () => b.box(.7, .22, .8, o, 0, 0, '#a39c8e')); b.of('metal', () => { b.box(.34, 1.05, .4, o, .2, 0, '#c9a227'); b.box(.36, .12, .42, o, .62, 0, '#1d1d1f'); }); rod(b, [-o, 0, 0], [-o, .98, 0], .045, '#d9d4c6', 6); for (const u of [-.09, .09]) rod(b, [-o, .96, 0], [-o + u, 1.18, 0], .025, '#d9d4c6', 5); }); }
  for (const g of GATES) if (g.rank > 1) { const d = Math.sin(g.h), c = Math.cos(g.h); found: for (const v of [6, 7.2, 8.4, -6, -7.2, -8.4]) for (const u of [1, -1]) for (const o of [g.w / 2 + 2.6, g.w / 2 + 3.6]) { const x = g.x + d * v + c * o * u, z = g.z + c * v - d * o * u; if (solidAt(x, z, .3, 1.7) || (nearestRoad(x, z, 0, 14, 0)?.d ?? 9) < 2.4 + g.w / 2) continue; const h = g.h - u * Math.PI / 2; addSolid(x, z, 2.6, 2.4, h, 3); place({ x, z, h, r: 4 }, hut); (W.keepers ||= []).push({ x: x + Math.sin(h) * 1.7, z: z + Math.cos(h) * 1.7, h }); break found; } }
  return GATES;
}
/** the gateman's cabin: whitewashed, a red-brown foot, flat slab, door and window towards the road */
function hut(b) { b.framed = true; b.of('oldwall', () => { b.box(2.5, 2.7, 2.3, 0, 0, 0, '#e3dcc8'); b.box(2.56, .7, 2.36, 0, 0, 0, '#8a3b2c'); }); b.box(3, .14, 2.9, 0, 2.7, .1, '#aba597', { bottom: true }); b.box(.8, 1.95, .04, -.6, .1, 1.17, '#2f5d7a'); b.box(.7, .8, .04, .6, 1.1, 1.17, '#20282c'); for (let i = 0; i < 5; i++) b.box(.025, .8, .02, .32 + i * .14, 1.1, 1.2, '#d9d4c6'); b.cyl(.13, .13, .03, 1.5, 1.5, .6, '#a8781f', { seg: 10 }); }
/** seconds until the engine reaches the gate, and whether the last coach has passed it */
function eta(g) { const d = g.s - G.trainS; if (d < 0) return d > -(CARS * 16.4 + 6) ? 0 : 1e9; return d / Math.max(G.trainV, 6) + (G.halt > 0 ? G.halt : 0); }
/** bring the booms down before a train and up after it; a vehicle that runs into one breaks it */
export function step(dt) {
  if (G.trainS === undefined) return; for (const g of GATES) {
    const t = g.t = eta(g), shut = t < 17, d = dist(g, G.player); if (shut !== g.shut) { g.shut = shut; g.bell = 0; if (!shut) for (const B of g.booms) B.broken = false; } g.down = clamp(g.down + (shut ? dt / 4 : -dt / 5), 0, 1); if (d > 260) continue; if (shut && g.down < 1 && d < 70 && (g.bell -= dt) <= 0) { g.bell = .75; sfx('bell', g, .3); }
    if (g.down < .75) continue; for (const B of g.booms) { if (B.broken) continue; for (const v of G.vehicles) { if (v.driver === 'npc' && !v.off || Math.abs(v.x - B.x) > 9 || Math.abs(v.z - B.z) > 9) continue; const S = Math.sin(B.h), C = Math.cos(B.h), dx = v.x - B.x, dz = v.z - B.z, a = dx * S + dz * C, u = dx * C - dz * S; if (Math.abs(u) > B.w / 2 + .4 || Math.abs(a) > v.T.len / 2 + .1) continue; const f = v.vx * S + v.vz * C; if (Math.abs(f) > 5) { B.broken = true; v.vx *= .75; v.vz *= .75; if (v.f) v.f *= .75; sfx('crash', v, .5); G.gateHit = G.t; break; } if (f * a < 0) { v.vx -= S * f; v.vz -= C * f; v.f = 0; v.x += S * Math.sign(a) * .05; v.z += C * Math.sign(a) * .05; } } }
  }
}
/** metres to a closed boom ahead of this driver, or Infinity */
export function ahead(v, half) { let m = Infinity; for (const g of GATES) { if (g.down < .02 && !g.shut || Math.abs(g.x - v.x) > 60 || Math.abs(g.z - v.z) > 60) continue; for (const B of g.booms) { const S = Math.sin(B.h), C = Math.cos(B.h), dx = B.x - v.x, dz = B.z - v.z, a = dx * S + dz * C, u = dx * C - dz * S; if (a < half - .4 || a > 45 || Math.abs(u) > B.w / 2 + 1.5 + a * .15 || Math.sin(v.h) * S + Math.cos(v.h) * C < .5) continue; m = Math.min(m, a - half); } } return m; }
/** people walk under the boom until the train is close, then they wait */
export function holds(p) { for (const g of GATES) { if (!(g.t < 6) || Math.abs(g.x - p.x) > 16 || Math.abs(g.z - p.z) > 16) continue; for (const B of g.booms) { const S = Math.sin(B.h), C = Math.cos(B.h), dx = B.x - p.x, dz = B.z - p.z, a = dx * S + dz * C; if (a > -1.2 && a < 1.2 && Math.abs(dx * C - dz * S) < B.w / 2 + 3 && Math.sin(p.h) * S + Math.cos(p.h) * C > .3) return true; } } return false; }
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), K = new THREE.Vector3();
export function draw() {
  if (!GATES.length) return; if (!mesh) { const b = new Batch(); b.framed = true; for (let i = 0; i < 16; i++) b.box(LEN / 16, .1, .08, (i + .5) * LEN / 16, -.05, 0, i % 2 ? '#1c1c1e' : '#e2b01f'); b.box(.7, .3, .3, -.55, -.15, 0, '#3a3d40'); for (const s of [-1, 1]) b.geo(new THREE.CylinderGeometry(.3, .3, .02, 18).rotateX(Math.PI / 2), '#d3202c', { x: LEN / 2, y: 0, z: s * .06, glow: .45 }); mesh = new THREE.InstancedMesh(b.build(), fxMaterial(), GATES.length * 2); mesh.frustumCulled = false; mesh.castShadow = true; W.scene.add(mesh); }
  let n = 0; for (const g of GATES) { if (dist(g, G.player) > 420) continue; for (const B of g.booms) { const k = 1 - g.down, a = B.broken ? -.13 : UP * k * k * (3 - 2 * k); E.set(0, B.h + Math.PI + (B.broken ? .7 : 0), a, 'YXZ'); Q.setFromEuler(E); M.compose(V.set(B.px, 1.08, B.pz), Q, K.set(B.len / LEN, 1, 1)); mesh.setMatrixAt(n++, M); } } mesh.count = n; mesh.instanceMatrix.needsUpdate = true;
}
