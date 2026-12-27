// The player doing things you can see: a move of the body, what is in the hands, the sound, the person across the counter, and a camera that looks at it.
import * as THREE from 'three';
import { G, inTrain } from './sim.js';
import { solidAt } from './world.js';
import { MOVES } from './motion.js';
import { angDiff, damp, dist } from './util.js';
const P = () => G.player, sfx = n => G.hooks.sfx(n);
let A = null;
export const busy = () => !!A;
/** play move k. o: say and run happen at time o.at; face: angle to turn to; sit: place on a seat; partner: the other person's move; hold: stay in the move until stop() */
export function act(k, o = {}) {
  const p = P(), M = MOVES[k]; if (A) finish(true); A = { k, M, t: 0, w: 0, o, at: o.at ?? M.k * .55, done: false, yaw0: G.cam.yaw, x: p.x, z: p.z, snd: 0, moved: false, len: o.len || M.k }; G.act = A; p.move = { k, t: 0, w: 0 }; p.act = null; p.stride = 0; p.sp = 0; if (o.put) Object.assign(p, o.put); if (o.partner) { const q = o.who || nearPed(); if (q) { q.was = { h: q.h, act: q.act, move: q.move }; q.act = null; q.move = { k: o.partner, t: 0 }; A.q = q; } }
  // look at it from the front, a little to one side, wherever there is room for the camera
  const h = o.face ?? p.h; A.h = h; A.cam = null; let far = 1.3; for (const a of [.7, -.7, 1.25, -1.25, 1.9, -1.9, 2.6, -2.6]) { const y = h + Math.PI + a; let s = .5; while (s < 3 && !inTrain(p.x - Math.sin(y) * s, p.z - Math.cos(y) * s, p.y + 1.2, .3) && !solidAt(p.x - Math.sin(y) * s, p.z - Math.cos(y) * s, p.y + 1.2, .5)) s += .3; if (s > far + .4) { far = s; A.cam = y; } if (s >= 3) break; }
}
function nearPed() { const p = P(); let b = null, d = 3.4; for (const q of G.peds) { if (q.gone || q.st === 'down' || q.st === 'flee' || Math.abs((q.y || 0) - p.y) > 1) continue; const e = dist(q, p); if (e < d) { d = e; b = q; } } return b; }
const effect = () => { if (A.done) return; A.done = true; A.o.run?.(); if (A.o.say) G.hooks.toast(A.o.say); };
function finish(early) { const a = A; if (!a) return; effect(); const p = P(); if (A !== a) return; A = null; G.act = null; p.move = a.o.after || null; if (a.o.up) { Object.assign(p, a.o.up); } p.mode = 0; if (a.q) { const q = a.q; q.h = q.was.h; q.act = q.was.act; q.move = q.was.move || null; } if (!a.moved && !early) G.cam.back = a.h; a.o.end?.(); }
export const stop = () => finish(true);
export function tick(dt) {
  const p = P(); if (!A) { if (G.cam.back !== undefined) { const d = angDiff(G.cam.yaw, G.cam.back); G.cam.yaw += d * Math.min(1, dt * 3); if (Math.abs(d) < .05 || G.cam.idle < .1 || Math.hypot(G.input.x, G.input.y) > .3) G.cam.back = undefined; } return; }
  A.t += dt; const I = G.input, on = Math.hypot(I.x, I.y) > .3, B = A.M; if (G.over || p.car || p.down > 0) return finish(true); if (on && A.t > .6 && !A.o.must) return finish(true);
  p.move.t = B.loop ? A.t : Math.min(A.t, B.k); p.move.w = Math.min(1, A.t * 5); if (!A.o.put) p.h += angDiff(p.h, A.h) * Math.min(1, dt * 7); if (A.q) { if (A.q.move) A.q.move.t = MOVES[A.q.move.k]?.loop ? A.t : Math.min(A.t, MOVES[A.q.move.k].k); if (!A.o.stay) A.q.h += angDiff(A.q.h, Math.atan2(p.x - A.q.x, p.z - A.q.z)) * Math.min(1, dt * 6); }
  for (const [list, n] of [[B.bell, 'bell'], [B.sip, 'sip'], [B.bite, 'bite'], [B.page, 'page'], [B.coin && [B.coin], 'cash'], [B.take && [B.take], 'door']]) if (list) for (const t of list) if (A.t >= t && A.t - dt < t) { sfx(n); if (n === 'bell') G.bellT = G.t; }
  if (G.cam.idle < .25 && A.t > .3) A.moved = true; if (A.cam !== null && !A.moved) { G.cam.yaw += angDiff(G.cam.yaw, A.cam) * (1 - Math.exp(-dt * 3.2)); G.cam.pitch = damp(G.cam.pitch, A.o.pitch ?? .12, 3, dt); G.cam.idle = Math.max(G.cam.idle, .5); }
  if (A.t >= A.at) effect(); if (A && A.t >= A.len && !A.o.hold) finish();
}
/* ---------- things in hands, of the player and of everyone else ---------- */
const col = (g, c) => { const k = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g.index ? g.toNonIndexed() : g; };
const merge = L => { const n = L.reduce((s, g) => s + g.attributes.position.count, 0), out = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const a = new Float32Array(n * 3); let o = 0; for (const g of L) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(a, 3)); } return out; };
const cyl = (a, b, h, y, c, s = 14, open = false) => col(new THREE.CylinderGeometry(a, b, h, s, 1, open).translate(0, y, 0), c), box = (w, h, d, x, y, z, c) => col(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c), sph = (r, x, y, z, c, sy = 1) => col(new THREE.SphereGeometry(r, 9, 7).scale(1, sy, 1).translate(x, y, z), c);
// [shape, sits between both hands, height above the palm]
const THINGS = {
  // what people carry through the street: cloth bag, thin plastic bag, bundle for the head, walking stick, phone
  thaila: [() => merge([box(.3, .32, .1, 0, -.4, 0, '#b8894a'), box(.302, .07, .102, 0, -.33, 0, '#8a2f3a'), box(.02, .22, .02, .07, -.15, 0, '#8a6a3a'), box(.02, .22, .02, -.07, -.15, 0, '#8a6a3a')])], panni: [() => merge([col(new THREE.SphereGeometry(1, 10, 8).scale(.12, .15, .09).translate(0, -.26, 0), '#24262a'), box(.07, .1, .012, 0, -.09, 0, '#2c2f34')])],
  potli: [() => merge([col(new THREE.SphereGeometry(1, 14, 10).scale(.225, .16, .2).translate(0, .12, 0), '#a89a7c'), sph(.045, 0, .29, 0, '#94866a'), box(.13, .025, .04, .03, .285, .04, '#94866a')]), 1], lathi: [() => col(new THREE.CylinderGeometry(.013, .015, 1.12, 7).translate(0, -.42, 0), '#8a5f35')], phone: [() => box(.072, .15, .011, 0, .035, .02, '#15171b')],
  cup: [() => merge([cyl(.036, .025, .075, .02, '#a4552f'), cyl(.033, .033, .004, .053, '#7a4a22')])], glass: [() => merge([cyl(.036, .03, .12, .03, '#dfe6e6'), cyl(.034, .034, .006, .09, '#f8f3e4')])],
  plate: [() => merge([cyl(.095, .05, .035, .035, '#6f7f3a', 12), cyl(.08, .08, .01, .047, '#5c4a22', 12), sph(.035, .02, .065, .01, '#c98a3a', .8), sph(.03, -.035, .062, .02, '#d09a4a', .8), sph(.028, 0, .06, -.035, '#7d9a3a', .7)])], bite: [() => sph(.02, 0, .03, 0, '#c98a3a', .8)],
  note: [() => box(.075, .003, .15, 0, .03, 0, '#8f7fb0')], pack: [() => merge([box(.15, .09, .13, 0, .06, 0, '#cfc7b2'), box(.152, .012, .02, 0, .1, 0, '#b3201b')]), 1], book: [() => merge([box(.13, .012, .19, -.067, .05, 0, '#f0ead8'), box(.13, .012, .19, .067, .05, 0, '#efe8d2'), box(.29, .006, .2, 0, .041, 0, '#8a2f2a')]), 1],
  flower: [() => merge([[0, 0, 0], [.03, .01, .02], [-.03, .005, .015], [.01, .012, -.03], [-.015, .02, -.02]].map(([x, y, z], i) => sph(.024, x, .045 + y, z, i % 2 ? '#e8871e' : '#f2b632', .7))), 1], bat: [() => merge([box(.045, .6, .11, 0, -.42, 0, '#d9b67a'), cyl(.018, .018, .34, .02, '#23262a')])], stick: [() => box(.018, .018, .2, 0, .01, .08, '#c9ccce')], candle: [() => merge([cyl(.011, .011, .13, .07, '#f4f0e6', 8), sph(.012, 0, .15, 0, '#ffb340', 1.8)])],
  bag: [() => merge([box(.62, .24, .4, 0, .0, 0, '#23446e'), box(.63, .03, .41, 0, 0, 0, '#c9ccce'), box(.42, .2, .3, .05, .22, 0, '#7a1f24')]), 1], cane: [() => { const L = []; for (let i = 0; i < 16; i++) L.push(box(.04, .04, 2 + (i % 3) * .2, (i % 5) * .05 - .1, (i / 5 | 0) * .05 - .06, (i % 4) * .05, ['#8b9a45', '#a49a55', '#7d6a3a'][i % 3])); return merge(L); }, 1],
  rifle: [() => merge([box(.03, .05, .34, 0, .02, -.3, '#6b4226'), box(.03, .09, .16, 0, -.03, -.42, '#6b4226'), col(new THREE.CylinderGeometry(.011, .011, .72, 7).rotateX(Math.PI / 2).translate(0, .05, .14), '#23262b'), box(.02, .05, .02, 0, -.02, -.18, '#23262b')]), 1],
  brick: [() => box(.24, .14, .4, 0, .02, 0, '#a5492f'), 1],
  hoe: [() => merge([col(new THREE.CylinderGeometry(.017, .02, 1.05, 7).rotateX(Math.PI / 2).translate(0, 0, .27), '#a87a4a'), box(.19, .025, .3, 0, -.13, .8, '#5d6467').rotateX(0)]), 1],
  sack: [() => { const g = new THREE.SphereGeometry(1, 14, 10), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), f = v => Math.sign(v) * Math.pow(Math.abs(v), .6); a.setXYZ(i, f(x) * .42, f(y) * .15, f(z) * .25); } g.computeVertexNormals(); return col(g.translate(0, .1, 0), '#c9b489'); }, 1], bar: [() => { const L = [col(new THREE.CylinderGeometry(.014, .014, 1.7, 8).rotateZ(Math.PI / 2), '#b9bfc4')]; for (const s of [-1, 1]) for (const [r, x] of [[.2, .66], [.15, .73]]) L.push(col(new THREE.CylinderGeometry(r, r, .05, 18).rotateZ(Math.PI / 2).translate(s * x, 0, 0), '#23262b')); return merge(L); }, 1],
};
const sets = {}, o3 = new THREE.Object3D(); let scene = null, n = {};
export function init(sc) { scene = sc; }
function set(k) { if (sets[k]) return sets[k]; const m = new THREE.InstancedMesh(THINGS[k][0](), new THREE.MeshLambertMaterial({ vertexColors: true }), 40); m.frustumCulled = false; m.castShadow = true; m.count = 0; scene.add(m); return sets[k] = m; }
const hoeing = t => { const K = [[0, .62], [.35, .5], [.95, -.95], [1.3, .75], [1.9, .62]]; t %= 1.9; let i = 0; while (i < 3 && K[i + 1][0] < t) i++; const [a, u] = K[i], [b, v] = K[i + 1], q = (t - a) / (b - a); return u + (v - u) * q; };
const swing = t => { const K = [[0, .15], [.2, -2.1], [.42, .1], [.7, 2.3], [1.2, .15]]; let i = 0; while (i < 3 && K[i + 1][0] < t) i++; const [a, u] = K[i], [b, v] = K[i + 1], q = Math.max(0, Math.min(1, (t - a) / (b - a))); return u + (v - u) * q; };
function put(k, x, y, z, h, tilt = 0, roll = 0) { const m = set(k), i = n[k] || 0; if (i >= 40) return; n[k] = i + 1; o3.position.set(x, y, z); o3.rotation.set(tilt, h, roll, 'YXZ'); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); }
export function draw(list) {
  if (!scene) return; n = {}; for (const p of list) { const H = p.hands, q = p.held; if (!p.move || !H || !q || p.gone) continue; let [g, h] = q; if (h === 'sack' && p.load?.length) h = p.load; if (g && THINGS[g]) { const two = THINGS[g][1]; put(g, two ? (H[0] + H[3]) / 2 : H[0], two ? (H[1] + H[4]) / 2 : H[1], two ? (H[2] + H[5]) / 2 : H[2], p.h, g === 'book' ? .5 : 0); }
    if (h === 'fly') { const t = (p.move.t ?? 0) - 2.1, s = .1 + t * 1.5; put('flower', (H[0] + H[3]) / 2 + Math.sin(p.h) * s, (H[1] + H[4]) / 2 + .5 * t - 2.6 * t * t, (H[2] + H[5]) / 2 + Math.cos(p.h) * s, p.h + t * 5); } else if (h && THINGS[h]) { const two = THINGS[h][1], sip = h === 'cup' || h === 'glass' ? p.pour || 0 : 0; put(h, two ? (H[0] + H[3]) / 2 : H[3], two ? (H[1] + H[4]) / 2 : H[4], two ? (H[2] + H[5]) / 2 : H[5], p.h, h === 'hoe' ? hoeing(p.move.t ?? 0) : -sip, h === 'bat' ? p.move.k === 'bat' ? swing(p.move.t ?? 0) : .15 : 0); } }
  for (const k in sets) { const m = sets[k]; m.count = n[k] || 0; m.visible = m.count > 0; if (m.count) m.instanceMatrix.needsUpdate = true; }
}
