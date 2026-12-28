// What hangs over Main Road and who fills it, after a news photograph of 19 March 2026 (a jam on Main Road at noon): black cables in dozens, along the fronts and across the street, with spare coils
// tied into them; blue and black plastic sheets sagging from the upper floors over the footpath; suits and shirts hung on ropes right out to the street; a seller with a huge bunch of foil balloons;
// people walking on the tar because the footpath is full. Which house has a sheet, how the cables run and where the seller stands is a guess. Sheets hang only where no shop with a known name stands.
import * as THREE from 'three';
import { act } from './acts.js';
import { rod } from './chowks.js';
import { at, crew, man, lady, walker } from './jagah.js';
import { hash, pick, TAU } from './util.js';
import { G } from './sim.js';
import { W } from './world.js';
/** Main Road from Sadar Chauraha to Arya Kanya Chauraha, cut into sections; z runs along the road */
const LINE = [[251, -313], [343, -393], [439, -485], [475, -522]], STEP = 18, WIRE = '#141416';
const CUTS = []; { let n = 0; for (let i = 1; i < LINE.length; i++) { const [a, c] = [LINE[i - 1], LINE[i]], L = Math.hypot(c[0] - a[0], c[1] - a[1]), h = Math.atan2(c[0] - a[0], c[1] - a[1]); for (let s = i === 1 ? 20 : 9; s < L - 6; s += STEP) CUTS.push(['jaal' + n++, a[0] + (c[0] - a[0]) * s / L, a[1] + (c[1] - a[1]) * s / L, h]); } }
const CLOTH = ['#c4391d', '#e0a52a', '#2f7d4f', '#1d5fa5', '#d9417e', '#7b3a86', '#f0e8da', '#e4722e', '#7fb0a4', '#c99ab0', '#1f8f9a', '#e8d27a'], SHEET = ['#2a63ad', '#1f2126', '#2a63ad', '#3b6f86', '#26282d', '#2f7d5a'];
/** a slack black line; two crossed ribbons are enough for something so thin */
function wire(b, p, q, sag, r, n = 6) { let a = p; for (let i = 1; i <= n; i++) { const t = i / n, e = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - Math.sin(t * Math.PI) * sag, p[2] + (q[2] - p[2]) * t], dx = e[0] - a[0], dz = e[2] - a[2], l = Math.hypot(dx, dz) || 1, u = -dz / l * r, w = dx / l * r;
  b.quad([a[0], a[1] - r, a[2]], [e[0], e[1] - r, e[2]], [e[0], e[1] + r, e[2]], [a[0], a[1] + r, a[2]], WIRE); b.quad([e[0], e[1] - r, e[2]], [a[0], a[1] - r, a[2]], [a[0], a[1] + r, a[2]], [e[0], e[1] + r, e[2]], WIRE); b.quad([a[0] - u, a[1], a[2] - w], [a[0] + u, a[1], a[2] + w], [e[0] + u, e[1], e[2] + w], [e[0] - u, e[1], e[2] - w], WIRE); a = e; } }
/** a shirt, or a long suit, on a hanger under the rope; it faces the street */
function suit(b, x, y, z, k, s) { const c = CLOTH[hash(k) * CLOTH.length | 0], d = CLOTH[hash(k * 3.1) * CLOTH.length | 0], long = hash(k * 5.3) < .55, l = long ? .95 : .62, w = .19, e = x - s * .05;
  for (const o of [0, s * .07]) { b.quad([x + o, y - l, z - w * (long ? 1.25 : 1)], [x + o, y - l, z + w * (long ? 1.25 : 1)], [x + o, y - .1, z + w], [x + o, y - .1, z - w], c); b.quad([x + o, y - .1, z - w], [x + o, y - .1, z + w], [x + o, y - .02, z + .06], [x + o, y - .02, z - .06], c); for (const g of [-1, 1]) b.quad([x + o, y - .5, z + g * (w + .15)], [x + o, y - .46, z + g * (w + .04)], [x + o, y - .16, z + g * w], [x + o, y - .1, z + g * w], c); }
  b.quad([e, y - l * .7, z - .03], [e, y - l * .7, z + .05], [e, y - .06, z + .06], [e, y - .06, z - .05], d); if (long) b.quad([e, y - l, z - w * 1.2], [e, y - l, z + w * 1.2], [e, y - l + .08, z + w * 1.2], [e, y - l + .08, z - w * 1.2], d); }
/** distance from the middle of the road to the wall of the house on one side; 0 where no house stands */
function walls(x, z, h) { const c = Math.cos(h), q = Math.sin(h), near = W.buildings.filter(b => Math.hypot(b.x - x, b.z - z) < 26).map(b => [b, Math.cos(b.th), Math.sin(b.th)]);
  return (s, u) => { for (let o = 3.9; o < 9; o += .1) { const X = x + s * o * c + u * q, Z = z - s * o * q + u * c; for (const [b, C, Q] of near) { const dx = X - b.x, dz = Z - b.z; if (Math.abs(dx * C - dz * Q) < b.w / 2 && Math.abs(dx * Q + dz * C) < b.d / 2) return o; } } return 0; }; }
function jaal(b, i) {
  b.framed = true; const [, x, z, h] = CUTS[i], wall = walls(x, z, h), c = Math.cos(h), q = Math.sin(h), R = k => hash(i * 17.3 + k * 3.71), E = STEP / 2;
  for (const s of [-1, 1]) {
    // nodes every six metres; those at the ends are shared with the next section, so the lines go on
    const node = (n, j) => { const id = i * 3 + n + (s > 0 ? 500 : 0), u = -E + n * 6, o = Math.min(6.4, Math.max(4.7, (wall(s, u) || 5.9) - .22)); return [s * (o - hash(id * 1.9 + j) * .2), 4.35 + j * .24 + (hash(id * 2.7 + j * 5) - .5) * .5, u]; };
    const held = n => wall(s, -E + n * 6) > 0, edge = !i || i > CUTS.length - 4;
    for (let n = 0; n < 3; n++) for (let j = 0; j < 9; j++) if ((!edge || held(n) && held(n + 1)) && hash(i * 7 + n * 3 + j * 1.7 + s) > .12) wire(b, node(n, j), node(n + 1, j), .12 + hash(i + n * 5 + j * 11) * .5, j % 4 ? .009 : .02);
    for (let n = 0; n < 3; n++) if (held(n) && R(n + s * 4 + 9) < .6) { const p = node(n, 3), r = .17 + R(n + 20) * .1; for (let k = 0; k < 4; k++) { let a = null; for (let m = 0; m <= 10; m++) { const t = m / 10 * TAU, e = [p[0] - s * (.05 + k * .02), p[1] - r + Math.cos(t) * r * (1 + k * .06), p[2] + Math.sin(t) * r * (1 + k * .05)]; if (a) wire(b, a, e, 0, .011, 1); a = e; } } for (let k = 0; k < 3; k++) wire(b, [p[0], p[1] - r, p[2]], [p[0] - s * .1, p[1] - 1.1 - R(k + n) * .5, p[2] + R(k) - .5], -.1, .008, 3); }
    // plastic sheet over the footpath, with clothes on the rope at its edge
    let last = -99; for (let u = -E + 1.5; u <= E - 1.5; u += .5) { if (u - last < 5) continue; const w = [-1.3, 0, 1.3].map(d => wall(s, u + d)), o = Math.min(...w); if (o < 4.8 || Math.max(...w) - o > .8) continue; const X = x + s * 5.2 * c + u * q, Z = z - s * 5.2 * q + u * c; if (W.nameAt.some(n => Math.hypot(n.x - X, n.z - Z) < 2.6) || (W.lampPosts || []).some(p => Math.hypot(p[0] - X, p[1] - Z) < 1.7)) continue; last = u;
      const col = SHEET[R(u * 3 + s) * SHEET.length | 0], out = Math.max(3.75, o - 2.1), y0 = 3.75, y1 = 2.85, at = (a, t) => { const v = a / 6, k = t / 4; return [s * (o - .03 + (out - o) * k), y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * .2 * (1 + Math.sin(v * 9 + i)) * .8 - Math.sin(v * Math.PI) * .1 * k + (hash(a * 3 + t * 7 + i) - .5) * .06, u - 1.45 + v * 2.9]; };
      for (let a = 0; a < 6; a++) for (let t = 0; t < 4; t++) { const P = [at(a, t), at(a + 1, t), at(a + 1, t + 1), at(a, t + 1)]; b.quad(...P, col); b.quad(P[3], P[2], P[1], P[0], col); } for (let a = 0; a < 6; a++) { const p = at(a, 4), e = at(a + 1, 4), d = .12 + hash(a + i) * .16; b.quad([p[0], p[1] - d, p[2]], [e[0], e[1] - .14, e[2]], e, p, col); b.quad([e[0], e[1] - .14, e[2]], [p[0], p[1] - d, p[2]], p, e, col); }
      for (const g of [-1.45, 1.45]) { rod(b, [s * out, y1, u + g], [s * (o - .05), 4.7, u + g * 1.1], .008, '#c9bfa6', 3); rod(b, [s * out, y1, u + g], [s * (o - .05), y1 - .1, u + g], .018, '#7d6a4a', 4); } rod(b, [s * (out + .06), y1 - .1, u - 1.45], [s * (out + .06), y1 - .1, u + 1.45], .01, '#c9bfa6', 3);
      b.of('cloth', () => { const n = 5; for (let k = 0; k < n; k++) suit(b, s * (out + .08), y1 - .12, u - 1.15 + k * .56 + (R(k) - .5) * .12, i * 41 + k * 7 + u + s, s); if (R(u) < .6) for (let k = 0; k < 4; k++) suit(b, s * (o - .5), 2.7, u - 1 + k * .62, i * 57 + k * 5 + u - s, s); }); }
  }
  // lines across the street, no two alike
  for (let k = 0; k < 4; k++) { const u = -E + 2 + k * 4.6 + R(k) * 2, v = u + (R(k + 5) - .5) * 9; if (!wall(-1, u) || !wall(1, v)) continue; const f = Math.min(6.4, (wall(-1, u) || 6) - .1), g = Math.min(6.4, (wall(1, v) || 6) - .1), y = 5.3 + R(k + 7) * 1.5, m = 1 + (R(k + 11) * 3 | 0); for (let j = 0; j < m; j++) wire(b, [-f, y + j * .05, u], [g, y + (R(k + 13) - .5) * .9 + j * .06, v], .35 + R(k + j * 3 + 17) * .5, j ? .009 : .016, 8); }
}
/** the man with the balloons: a pole with a cushion of foil hearts, stars and faces above it */
export function gubbare(b) { b.framed = true; const C = ['#d81f6a', '#e23a3a', '#f2c230', '#2f6fd0', '#e85fa0', '#c01f7a', '#f08a2a', '#58b04a']; rod(b, [0, .2, .1], [0, 2.5, .1], .018, '#b08a50', 6);
  for (let i = 0; i < 46; i++) { const a = i * 2.4, y = 1 - i / 45 * 2, r = Math.sqrt(Math.max(0, 1 - y * y)), p = [Math.cos(a) * r * .62, 2.75 + y * .72, .1 + Math.sin(a) * r * .5], s = .17 + hash(i) * .08; b.geo(new THREE.SphereGeometry(1, 9, 7), C[i % 8], { x: p[0], y: p[1], z: p[2], sx: s, sy: s * 1.12, sz: s * .62, ry: a, smooth: true }); if (i % 6 === 2) { b.geo(new THREE.SphereGeometry(1, 6, 5), '#17181a', { x: p[0] * 1.27 - .05, y: p[1] + .04, z: .1 + (p[2] - .1) * 1.3, sx: .02, sy: .03, sz: .02 }); } if (y < .2) rod(b, [0, 1.6, .1], p, .003, '#e8e4da', 3); }
  b.of('metal', () => b.cyl(.09, .09, .55, .45, 0, .1, '#3f6f8f', { seg: 9 })); }
gubbare.solids = [[.45, .1, .2, .2, .55]]; gubbare.r = 3; gubbare.clear = [[0, .4, 2, 2]];
/** racks of ready-made clothes on the footpath under a sheet, folded trousers on a plank */
export function kapde(b) { b.framed = true; const z0 = -.55, z1 = .75; for (const x of [-2, 0, 2]) { rod(b, [x, 0, z1], [x, 2.35, z1], .022, '#8d6f45', 5); rod(b, [x, 0, z0], [x, 2.9, z0], .022, '#8d6f45', 5); } for (let a = 0; a < 8; a++) for (let t = 0; t < 3; t++) { const f = (a, t) => [-2.15 + a * .54, 2.95 - t * .2 - Math.sin(a / 8 * TAU) * .05 * t, z0 - .1 + t * .5]; const P = [f(a, t), f(a, t + 1), f(a + 1, t + 1), f(a + 1, t)]; b.quad(...P, '#2a63ad'); b.quad(P[3], P[2], P[1], P[0], '#24559a'); }
  for (const [y, z] of [[2.2, z1], [2.5, z0]]) rod(b, [-2, y, z], [2, y, z], .014, '#9aa0a4', 5); b.of('cloth', () => { for (let r = 0; r < 2; r++) for (let i = 0; i < 11; i++) if (r || i < 4 || i > 6) b.at2(-1.8 + i * .36, 0, r ? z0 + .06 : z1, Math.PI / 2 + (hash(i + r) - .5) * .5, () => suit(b, 0, r ? 2.48 : 2.18, 0, i * 3.7 + r * 31, -1)); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) b.box(.36, .055, .3, -1.7 + i * .42, .62 + j * .056, .1, CLOTH[(i * 5 + j * 3) % 12]); }); b.of('wood', () => { b.box(4, .06, .62, 0, .55, .1, '#8a6a42'); for (const x of [-1.8, 0, 1.8]) b.box(.1, .55, .5, x, 0, .1, '#6d5233'); }); }
kapde.solids = [[0, .1, 4, .75, .85], ...[-2, 0, 2].map(x => [x, .75, .12, .12, 2.3])]; kapde.r = 5; kapde.clear = [[0, .4, 4.6, 2.2]];

/** the sections over the road; called when houses and names stand */
export function overhead(kit) { CUTS.forEach(([k, x, z, h], i) => { const n = kit.nearestRoad(x, z, 1, 40, 0), s = W.sites[k] = { x, z, h, r: 9, road: { x: n.x, z: n.z, h: n.h, w: n.e.w } }; kit.place(s, b => jaal(b, i)); }); }
export const PLOTS = [['gubbare', gubbare, 322.2, -368.8, 1], ['kapde', kapde, 446.6, -486, 1]];
export const LIFE = {
  gubbare: () => crew('gubbare', add => { add(0, -.12, 0, { look: man({ kind: 2, shirt: '#d9e2e6' }), move: { k: 'talk1', every: 7 } }); add(.9, 1.2, -2.6, { look: lady() }); add(.2, 1.3, Math.PI, { look: { ...man({ kind: 0, shirt: '#e0a52a' }), size: .66 }, move: { k: 'wave', every: 6 } }); }),
  kapde: () => crew('kapde', add => { add(-1, -.95, 0, { look: man({ kind: 0 }), move: { k: 'talk1', every: 6 } }); add(-.6, 1.5, Math.PI, { look: lady(), move: { k: 'examine', every: 9 } }); add(.4, 1.6, Math.PI, { look: lady() }); }),
  // people on the tar along both edges, alone and in twos
  ...Object.fromEntries(CUTS.map(([k], i) => [k, () => crew(k, add => { const s = i % 2 ? 1 : -1, z = -7 + i % 5, w = (x, a, e, o) => add(x, a, 0, { ...walker(k, x, a, x, e), wait: hash(i + x) * 3, look: o }); w(s * 2.95, z, 8.5, i % 3 ? lady() : man()); w(s * 3.45, z + .4, 8.8, i % 3 === 1 ? { ...lady(), size: .7 } : lady()); w(-s * 3.2, 8, -8, man({ kind: 2, shirt: '#efece4', pant: '#efece4', hat: i % 2 ? 1 : 0 })); if (i % 3 === 0) add(-s * 3.1, z + 3, s * 1.2, { look: man(), move: { k: 'talk1', every: 8 } }), add(-s * 3.2, z + 3.9, s * 2.4, { look: man() }); })])),
};
const say = t => G.hooks.toast(t), back = k => at(k, 0, 0).h + Math.PI;
export function spots(spot, eat) {
  eat({ ...at('gubbare', -.6, 1), r: 1.5, look: back('gubbare') }, 'Buy a foil balloon for a child', 30, 0, 'A pink heart on a string. The child in the yellow shirt takes it and is gone in the crowd before you can say a word.');
  spot({ ...at('kapde', 0, 1.7), r: 1.8, label: 'Bargain for a shirt', run() { act('examine', { face: back('kapde'), at: 3, len: 4.6, say: pick(['"Three fifty." "One fifty." "Brother, the buttons alone cost one fifty." You both enjoy it. Nobody buys anything.', '"Fixed price!" says the seller, and comes down by a hundred when you turn to go.', 'You hold a shirt against the light. Under all these cables there is not much of it.']) }); } });
}
