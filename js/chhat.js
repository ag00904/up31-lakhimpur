// Chhat: people on the roofs and in the doors of ordinary houses. On the first sunny days people sat on the roofs (Amar Ujala, 23 December 2026); kites fly over the town from November to February (reports of banned
// kite string, 14 February 2025, 27 February and 20 November 2026). Quilts hung over the roof wall to air are common in the towns of UP in winter and not from a report. Which house it is, is a guess.
import * as THREE from 'three';
import { G, makePed } from './sim.js';
import { W, nearestRoad, solidAt } from './world.js';
import { Batch, hash, dist, rand, pick, angDiff, clamp, fxMaterial } from './util.js';
import { leafOf } from './makaan.js';
import { man, lady } from './jagah.js';
import { KID, person, flow } from './log.js';
import { air } from './mausam.js';
const P = () => G.player, LIVE = new Map(); let t0 = 0, next = 6, door = null, mat = null, sail = null;
const at = (b, x, z) => { const c = Math.cos(b.th), s = Math.sin(b.th); return [b.x + x * c + z * s, b.z - x * s + z * c]; };
const mesh = b => { const m = new THREE.Mesh(b.build(), mat ||= fxMaterial()); m.castShadow = m.receiveShadow = true; return m; };
/** the houses that stand drawn round the player */
function* homes(R) { const Q = P(); for (const c of W.chunks.values()) if (c.group && Math.abs(c.x - Q.x) < 100 + R && Math.abs(c.z - Q.z) < 100 + R) for (const b of c.b) if (b.fronts && Math.abs(b.x - Q.x) < R && Math.abs(b.z - Q.z) < R) yield b; }
const seen = (x, z) => { const Q = P(); return Math.cos(angDiff(G.cam.yaw, Math.atan2(x - Q.x, z - Q.z))) > .3; };

/* ---------- roofs ---------- */
const QUILT = [['#a8323a', '#e2b93a'], ['#2f5f9a', '#e6e2d6'], ['#7a3a7a', '#e08a4a'], ['#2f7a5a', '#e6d8b0'], ['#c9622c', '#5a2a3a']];
/** a quilt over the roof wall: patterned outside, hanging down in front and behind */
function quilt(x, y, z, k) { const b = new Batch(), [c, d] = QUILT[k % 5]; b.framed = true; b.of('cloth', () => { const N = 6, L = [[.13, -.55], [.12, -.02], [.0, .05], [-.12, -.02], [-.14, -.35]], w = 1.35; for (let j = 0; j < 4; j++) for (let i = 0; i < N; i++) { const X = q => -w / 2 + w * q / N, wv = q => .02 * Math.sin(q * 2.1 + k); const [z1, y1] = L[j], [z2, y2] = L[j + 1]; b.quad([X(i), y1 + (j ? 0 : wv(i)), z1], [X(i + 1), y1 + (j ? 0 : wv(i + 1)), z1], [X(i + 1), y2, z2], [X(i), y2, z2], (i === 0 || i === N - 1 || j === 0 && i % 2) ? d : c); } }); const m = mesh(b); return [m, x, y, z]; }
const HOURS = { rajai: [9.5, 16.4, 1], dhoop: [10, 17, 1], patang: [13.5, 17.8, 1], sham: [17, 19.6, 0] };
const open = k => { const [a, b, sun] = HOURS[k]; return G.clock > a && G.clock < b && !(G.rain > .1) && (!sun || (G.wet || 0) < .5 && air().fog < .35); };
function kindOf(b) { const r = hash(b.i * 3.31); for (const [k, p] of [['patang', .3], ['rajai', .68], ['sham', .5], ['dhoop', 1]]) if (open(k) && r < p) return k; return null; }
function up(b) {
  let k = kindOf(b); if (!k) return null; const f = b.fronts[hash(b.i * 5.7) * b.fronts.length | 0]; if (k === 'rajai' && f.rt === 4) k = 'dhoop'; const S = { k, b, L: [], M: [], y: f.top + .05 }, wall = f.rt === 4 ? .9 : .36, m = (f.x0 + f.x1) / 2, w = f.x1 - f.x0, z = f.T - wall;
  const put = (x, zz, h, o) => { const [X, Z] = at(b, x, zz), p = makePed(X, Z, b.th + h, { keep: true, safe: true, roof: S.y, y: S.y, ...o }); S.L.push(p); return p; }, hang = ([mm, x, y, zz]) => { const [X, Z] = at(b, x, zz); mm.position.set(X, y, Z); mm.rotation.y = b.th; W.scene.add(mm); S.M.push(mm); };
  if (k === 'rajai') { const n = w > 5 ? 2 : 1; if (f.rt !== 4) for (let i = 0; i < n; i++) hang(quilt(m + (n > 1 ? (i - .5) * 1.6 - .5 : -.6), f.top + (f.rt ? .98 : .8), f.T - .08, b.i + i)); put(m + (n > 1 ? 1.1 : .75), z, rand(-.3, .3), { look: lady(), move: { k: 'wait', o: rand(0, 6) } }); }
  else if (k === 'patang') { const a = hash(b.i) * 1.6 - .8; S.boy = put(m, z, a, { look: hash(b.i * 7) < .6 ? KID(.2) : man({ hat: 0 }), move: { k: 'dor', o: rand(0, 2) } }); if (w > 3.4) put(m + (a > 0 ? -.8 : .8), z - .1, a * .6, { look: KID(.1), move: { k: 'wait', o: 1 } }); S.a = b.th + a; S.kite = kite(b.i); W.scene.add(S.kite.g, S.kite.line); }
  else { put(m - .4, z, rand(-.4, .4), { look: hash(b.i * 9) < .5 ? lady() : man(), move: { k: k === 'sham' ? 'phonewalk' : 'wait', o: rand(0, 6) } }); if (hash(b.i * 11) < .45 && w > 3.2) { const q = put(m + .45, z, -.6, { look: lady(), move: { k: 'talk1', every: 8, o: rand(0, 6) } }); S.L[0].h = b.th + .7; q.h = b.th - .7; } }
  return S;
}
/* ---------- kites: a paper diamond on a line that sags a little ---------- */
function kite(i) {
  sail ||= new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); const C = [['#d23a3a', '#f0e6d0'], ['#e8b52c', '#3a5fa8'], ['#3a9a5a', '#e84a7a'], ['#7a3a9a', '#f0c030'], ['#e8762c', '#2a2a2e']][Math.floor(hash(i * 2.3) * 5)], g = new THREE.BufferGeometry(), r = .42, v = [[-r, 0, .05], [0, r, 0], [r, 0, .05], [0, -r, 0], [0, 0, -.03], [-.1, -r - .16, .02], [.1, -r - .16, .02]], T = [[0, 4, 1, 0], [1, 4, 2, 1], [2, 4, 3, 0], [3, 4, 0, 1], [3, 5, 6, 1]], p = [], c = [];
  for (const t of T) { const k = new THREE.Color(C[t[3]]); for (let j = 0; j < 3; j++) { p.push(...v[t[j]]); c.push(k.r, k.g, k.b); } } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, sail), l = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(42), 3)), new THREE.LineBasicMaterial({ color: 0xe8e4da, transparent: true, opacity: .4 })); l.frustumCulled = false; m.scale.setScalar(1.6); return { g: m, line: l, o: hash(i) * 50 };
}
function fly(S) {
  const K = S.kite, t = G.t * .55 + K.o, a = S.a + Math.sin(t * .37) * .22, L = 27 + Math.sin(t * .23) * 6, e = .72 + Math.sin(t * .51) * .1 + Math.sin(t * 1.7) * .02, p = S.boy, hx = p.x + Math.sin(p.h) * .35, hz = p.z + Math.cos(p.h) * .35, hy = S.y + 1.35, x = hx + Math.sin(a) * L * Math.cos(e), z = hz + Math.cos(a) * L * Math.cos(e), y = hy + L * Math.sin(e);
  K.g.position.set(x, y, z); K.g.rotation.set(.75, a + Math.PI, Math.sin(t * 2.3) * .35 + Math.sin(t * .8) * .3, 'YXZ'); p.h += angDiff(p.h, a) * .02; const q = K.line.geometry.attributes.position; for (let i = 0; i < 14; i++) { const u = i / 13; q.setXYZ(i, hx + (x - hx) * u, hy + (y - hy) * u - Math.sin(u * Math.PI) * 1.5, hz + (z - hz) * u); } q.needsUpdate = true;
}
const down = S => { for (const p of S.L) p.gone = true; for (const m of S.M) { W.scene.remove(m); m.geometry.dispose(); } if (S.kite) { W.scene.remove(S.kite.g, S.kite.line); S.kite.g.geometry.dispose(); S.kite.line.geometry.dispose(); } };

/* ---------- somebody comes out of a house, or goes in ---------- */
function begin() {
  const Q = P(), N = []; for (const b of homes(46)) for (const f of b.fronts) if (f.door) { const [x, z] = at(b, f.door.x, b.d / 2 + 1.1), d = Math.hypot(x - Q.x, z - Q.z); if (d < 5 || d > 42 || !seen(x, z) || solidAt(x, z, .4, .22) || solidAt(...at(b, f.door.x, b.d / 2 + .5), .75, .18)) continue; const n = nearestRoad(x, z, 0, 16, 0); if (n && !n.e.deck) N.push([d + rand(0, 14), b, f.door, x, z, n]); }
  if (!N.length) return; N.sort((a, b) => a[0] - b[0]); const [, b, d, x, z, n] = N[0], S = { b, d, x, z, n, t: 0, s: 0, L: null };
  const w = d.w, B = new Batch(); B.framed = true; B.of('plain', () => B.quad([-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, d.h, 0], [-w / 2, d.h, 0], '#17130f')); B.quad([-w / 2, 0, .002], [w / 2, 0, .002], [w / 2 - .12, .16, .002], [-w / 2 + .12, .16, .002], '#4a433a'); S.hole = mesh(B); const C = new Batch(); C.framed = true; C.of(d.wood ? 'wood' : 'metal', () => leafOf(C, 0, w, 0, d.h, .01, d.wood ? 5 : d.gk, d.col, d.wood ? '#3a2a1e' : d.col2)); if (!d.wood || true) C.of('plain', () => C.quad([0, 0, .006], [w, 0, .006], [w, d.h, .006], [0, d.h, .006], d.col)); S.leaf = mesh(C);
  const [X, Z] = at(b, d.x, b.d / 2 + .012), [U, V] = at(b, d.x - w / 2, b.d / 2 + .02); S.hole.position.set(X, d.y, Z); S.leaf.position.set(U, d.y, V); S.hole.rotation.y = S.leaf.rotation.y = b.th; S.hole.visible = false; W.scene.add(S.hole, S.leaf);
  const who = Math.random() < .5 ? G.peds.find(p => p.st === 'walk' && !p.role && !p.keep && !p.with?.length && !p.lead && Math.abs(p.x - x) < 9 && Math.abs(p.z - z) < 9 && dist(p, Q) > 3) : null; if (who) { S.p = who; S.in = true; who.keep = true; who.er = null; } else { const [a, c] = at(b, d.x, b.d / 2 - .7); S.p = makePed(a, c, b.th, { keep: true, y: d.y, roof: d.y }); person(S.p); S.p.st = 'idle'; } S.p.script = (p, dt) => step(S, p, dt); door = S;
}
function toward(p, x, z, v, dt) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < v * dt * 1.3) return true; p.h += angDiff(p.h, Math.atan2(dx, dz)) * Math.min(1, 8 * dt); p.x += dx / d * v * dt; p.z += dz / d * v * dt; return false; }
function level(S, p) { const c = Math.cos(S.b.th), s = Math.sin(S.b.th), z = (p.x - S.b.x) * s + (p.z - S.b.z) * c - S.b.d / 2; p.roof = z < .1 ? S.d.y : S.d.y * clamp(1 - (z - .1) / .8, 0, 1); if (z > .95) p.roof = undefined; }
function step(S, p, dt) {
  S.t += dt; const { b, d } = S; if (!S.in) { if (S.s === 0) { if (S.t > .7) S.s = 1; return 0; } level(S, p); if (toward(p, S.x, S.z, 1.05, dt)) { p.roof = undefined; p.script = null; p.keep = false; p.st = 'walk'; p.e = S.n.e; p.s = S.n.s; p.side = Math.sign((S.x - S.n.x) * Math.cos(S.n.h) - (S.z - S.n.z) * Math.sin(S.n.h)) || 1; p.dir = Math.random() < .5 ? 1 : -1; S.s = 3; S.t = 0; return 0; } return 1.05; }
  if (S.s === 0) { if (S.t > 16) { release(S); return 0; } if (toward(p, S.x, S.z, 1.2, dt)) { S.s = 1; S.t = 0; } return 1.2; } if (S.s === 1) { p.h += angDiff(p.h, b.th + Math.PI) * Math.min(1, 7 * dt); if (S.t > .8) S.s = 2; return 0; } level(S, p); const [x, z] = at(b, d.x, b.d / 2 - .7); if (toward(p, x, z, 1, dt)) { p.gone = true; S.s = 3; S.t = 0; } return 1;
}
function release(S) { const p = S.p; p.script = null; p.keep = false; p.roof = undefined; p.st = p.st === 'down' ? 'down' : 'flee'; p.t = 0; S.s = 3; S.t = 0; }
function swing(dt) { const S = door; if (!S) return; if (S.s < 3 && (S.p.st === 'down' || S.p.gone || S.p.script === null)) { if (S.p.st === 'down') { S.p.script = null; S.p.keep = false; S.p.roof = undefined; } S.s = 3; S.t = 0; } const want = S.s === 3 ? 0 : S.in ? S.s >= 1 ? 1 : 0 : 1; if (S.s === 3) S.t += dt; S.o = clamp((S.o || 0) + clamp(want - (S.o || 0), -dt * 1.5, dt * 1.7), 0, 1); if (want && !S.rang) { S.rang = true; const d = dist(S, P()); if (d < 22) G.hooks.sfx('door', 1 - d / 24); } S.hole.visible = S.o > .01; S.leaf.scale.x = Math.max(.1, Math.cos(S.o * 1.47)); if (S.s === 3 && S.o <= 0 && S.t > .3 || dist(S, P()) > 75) { if (S.s < 3) release(S); W.scene.remove(S.hole, S.leaf); S.hole.geometry.dispose(); S.leaf.geometry.dispose(); door = null; } }
export const live = () => [LIVE, door];
export function tick(dt) {
  const out = W.room || P().y < -5; if ((t0 -= dt) <= 0 || G.warp) { t0 = 1.1; const Q = P(); for (const [b, S] of LIVE) { const d = dist(b, Q); if (out || d > 100 || !open(S.k) && (d > 50 || !seen(b.x, b.z)) || !b.fronts) { down(S); LIVE.delete(b); } }
    const most = G.lowEnd ? 2 : 5; if (!out && LIVE.size < most) { const N = []; for (const b of homes(72)) if (hash(b.i * 13.7) < .055 && b.fl < 4 && !LIVE.has(b) && (G.warp || dist(b, Q) > 28 || !seen(b.x, b.z))) N.push([dist(b, Q), b]); N.sort((a, b) => a[0] - b[0]); for (const [, b] of N) { if (LIVE.size >= most) break; if ([...LIVE.keys()].some(q => dist(q, b) < 9)) continue; const S = up(b); if (S) LIVE.set(b, S); } } }
  for (const S of LIVE.values()) if (S.kite) fly(S);
  swing(dt); if (!door && !out && !P().car && (next -= dt) <= 0) { next = rand(5, 13) / Math.max(.3, flow(G.clock)); if (G.clock > 5.5 && G.clock < 22.5) begin(); }
}
