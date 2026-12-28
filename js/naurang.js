// Naurangabad Road from Shahpura Kothi after two photographs of October and November 2026, before its planned rebuilding: a blue electric load carrier with bright pictures on its box, a white car among motorcycles and
// bicycles on the brick strip, dark iron poles leaning over the road, tyres hung before a repair shop, a bare iron stall frame with a cloth and a blue drum, a yellow switch box, a wall with round iron ornaments in its
// gates, trees over the walls. The photographs show about a hundred metres; where along the 700 m each thing stands is a guess. The pictures on the box are plain patterns of my own.
import * as THREE from 'three';
import { hash } from './util.js';
import { rod } from './chowks.js';
import { leafyTree } from './trees.js';
import { steps } from './sarafa.js';
import { spotter } from './melaroad.js';
import { cycle } from './sadak.js';
const TAU = Math.PI * 2;
/** electric three-wheeler with a load box, nose towards +x */
function loader(b, k) {
  b.framed = true; const B = '#1f5fa8', D = '#1b2733', tyre = (x, z) => { b.geo(new THREE.CylinderGeometry(.27, .27, .13, 16).rotateX(Math.PI / 2), '#1b1b1d', { x, y: .28, z }); b.geo(new THREE.CylinderGeometry(.15, .15, .14, 10).rotateX(Math.PI / 2), '#c9ced1', { x, y: .28, z }); }; tyre(1.35, 0); for (const z of [-.5, .5]) { tyre(-.35, z); tyre(-1.05, z); }
  b.of('metal', () => { b.box(2.05, .1, 1.12, -.68, .52, 0, D, { bottom: true }); for (const z of [-.56, .56]) b.box(2.05, .52, .04, -.68, .62, z, B); for (const x of [-1.7, .34]) b.box(.04, .52, 1.12, x, .62, 0, B); for (const z of [-.585, .585]) for (let i = 0; i < 5; i++) b.box(.03, .56, .02, -1.66 + i * .49, .6, z, '#dfe6ea'); });
  const P = ['#e8c22c', '#d95a8a', '#e9e4d8', '#e07a24', '#5fb0c9', '#8fc05a']; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = -1.42 + i * .49, c = P[(i * 2 + k + (s > 0 ? 1 : 0)) % 6]; b.box(.36, .36, .012, x, .7, s * .592, c); b.box(.17, .2, .016, x, .78, s * .594, P[(i * 2 + k + 3) % 6]); b.box(.28, .05, .018, x, .72, s * .594, '#a3221f'); }
  b.of('sacks', () => { for (let i = 0; i < 6; i++) b.box(.62, .24, .48, -1.36 + (i % 3) * .66, .66 + (i > 2 ? .22 : 0), i > 2 ? .22 : -.22, ['#dcd6c6', '#c9bfa6', '#7fae5a'][(i + k) % 3], { ry: (hash(i + k) - .5) * .2 }); });
  b.of('metal', () => { b.box(.72, .3, .95, .74, .5, 0, B, { bottom: true }); b.box(.16, .75, .8, 1.42, .55, 0, B, { rz: .16 }); b.box(1.35, .06, 1.12, .82, 1.82, 0, B, { bottom: true, rz: -.03 }); for (const z of [-.46, .46]) { rod(b, [1.42, 1.25, z], [1.28, 1.84, z], .02, D, 5); rod(b, [.4, .8, z], [.4, 1.84, z], .02, D, 5); } }); b.box(.5, .12, .85, .66, .8, 0, '#1d1d20'); b.box(.12, .42, .85, .42, .9, 0, '#1d1d20'); b.box(.03, .52, .8, 1.37, 1.27, 0, '#8fb0b8', { rz: .22 }); rod(b, [1.3, .9, 0], [1.1, 1.16, 0], .02, '#2b2d30', 5); rod(b, [1.1, 1.16, -.3], [1.1, 1.16, .3], .016, '#2b2d30', 5); b.cyl(.09, .09, .05, 1.52, .92, 0, '#f0ecd8', { seg: 10 });
}
/** dark iron pole that leans, old bills at its foot */
function pole(b, k, sd) { const H = 9, L = (.5 + hash(k) * .9) * sd; b.of('metal', () => { rod(b, [0, 0, 0], [L, H, 0], .1, ['#4a3a33', '#57443a', '#3f332d'][k % 3], 8); for (const y of [H - .5, H - 1.2]) { const x = L * y / H; b.box(1.3, .08, .08, x, y, 0, '#40352f'); for (const u of [-.55, .55]) b.cyl(.04, .05, .15, x + u, y + .06, 0, '#e6e1d4', { seg: 6 }); } }); for (let i = 0; i < 3; i++) b.box(.2, .28, .016, L * (1.5 + i * .3) / H, 1.35 + i * .3, i % 2 ? .11 : -.11, ['#e9e6da', '#d8c65a', '#dfe6ea'][(i + k) % 3], { rz: (hash(i + k) - .5) * .3 }); }
/** the frame of an empty stall under a cloth, bricks at its feet, a blue drum */
function frame(b, k) { b.framed = true; b.of('metal', () => { for (const x of [-1.1, 0, 1.1]) for (const z of [-.35, .35]) rod(b, [x, .1, z], [x, 1, z], .02, '#6a4a3c', 5); for (const z of [-.35, .35]) for (const y of [.4, 1]) rod(b, [-1.1, y, z], [1.1, y, z], .018, '#6a4a3c', 5); }); b.of('cloth', () => { for (let i = 0; i < 6; i++) b.box(.4, .02, .82, -.95 + i * .38, 1.01 + hash(i + k) * .02, 0, '#6d5140'); b.box(2.2, .24, .02, 0, .78, .4, '#5f4638'); }); for (const x of [-1.1, 0, 1.1]) b.box(.26, .1, .85, x, 0, 0, '#9a5038'); b.cyl(.28, .28, .85, 1.6, 0, 0, '#2f8ac0', { seg: 16 }); for (const y of [.26, .55, .83]) b.cyl(.295, .295, .025, 1.6, y, 0, '#2676a6', { seg: 16 }); }
/** yellow-brown switch box of the electricity office on a plinth */
const box = b => { b.framed = true; b.box(1.3, .2, .6, 0, 0, 0, '#9b958a'); b.of('metal', () => { b.box(1.15, 1.25, .45, 0, .2, 0, '#c58a4a'); b.box(1.25, .05, .55, 0, 1.45, 0, '#b07a40', { bottom: true }); }); for (const x of [-.29, .29]) { b.box(.54, 1.1, .012, x, .28, .232, '#cf9554'); b.box(.03, .14, .03, x * .2, .8, .245, '#3a322a'); for (let i = 0; i < 4; i++) b.box(.3, .014, .006, x, 1.05 + i * .05, .242, '#7a5630'); } b.tri([-.1, .92, .246], [.1, .92, .246], [0, 1.1, .246], '#d8c22c'); };
/** a plot wall with a gate of round iron ornaments */
function gate(b, k) {
  b.framed = true; const C = ['#d9d2bd', '#cfc9b8', '#e0d6b8'][k % 3], Z = -.12; b.of('oldwall', () => { for (const s of [-1, 1]) { b.box(1.35, 1.9, .22, s * 2.05, 0, Z, C); b.box(1.45, .1, .32, s * 2.05, 1.9, Z, '#b8ad96', { bottom: true }); b.box(.36, 2.35, .36, s * 1.36, 0, Z, C); } }); const I = '#5a2f24';
  b.of('metal', () => { for (const s of [-1, 1]) { for (const [u, a] of [[.05, 0], [1.15, 0]]) rod(b, [s * u, .12, Z], [s * u, 2, Z], .025, I, 5); for (const y of [.15, 1.1, 1.75]) rod(b, [s * .05, y, Z], [s * 1.15, y, Z], .02, I, 5); b.box(1.08, .92, .02, s * .6, .15, Z, '#6d3a2c'); for (let i = 1; i < 8; i++) rod(b, [s * (.05 + i * .1375), 1.1, Z], [s * (.05 + i * .1375), 2.02 + Math.sin(i / 8 * Math.PI) * .24, Z], .01, I, 4); for (const [r, t] of [[.3, .022], [.17, .018]]) b.geo(new THREE.TorusGeometry(r, t, 5, 20), I, { x: s * .6, y: 1.46, z: Z + .02 }); b.geo(new THREE.CylinderGeometry(.06, .06, .03, 10).rotateX(Math.PI / 2), '#b08a3a', { x: s * .6, y: 1.46, z: Z + .03 }); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, c = [s * .6, 1.46]; rod(b, [c[0] + Math.cos(a) * .06, c[1] + Math.sin(a) * .06, Z + .02], [c[0] + Math.cos(a) * .3, c[1] + Math.sin(a) * .3, Z + .02], .01, I, 4); } } });
  for (let i = 0; i < 40; i++) { const x = 1.5 + hash(i + k) * 1.2, y = 1.7 + hash(i * 3) * .6, z = Z + (hash(i * 5) - .5) * .5, r = .12; b.tri([x - r, y, z], [x + r, y + .04, z], [x, y - .2 - hash(i) * .2, z + .08], ['#4f7d2c', '#5f8a34', '#3f6a26', '#c23f7a'][i % 9 === 8 ? 3 : i % 3]); }
}
export function naurangRoad({ place, nearestRoad, solidAt, addSolid, line, avoid, trade }) {
  const P = steps(line, 1), out = { cars: [], count: {}, spots: [] }, spot = spotter({ nearestRoad, solidAt, avoid }, P, e => e.rank > 1 && !e.lined), busy = [], put = [];
  const lane = (p, u) => nearestRoad(p.x + Math.cos(p.h) * u, p.z - Math.sin(p.h) * u, 0, 9, 0), free = (p, w, d) => !busy.some(q => Math.hypot(q.x - p.x, q.z - p.z) < q.r + w + .3) && ![-1, -.5, 0, .5, 1].some(u => solidAt(p.x + Math.cos(p.h) * u * w, p.z - Math.sin(p.h) * u * w, .2, d) || (lane(p, u * w)?.e.rank ?? 9) < 2);
  /** one thing of a kind every gap metres, half width w, half depth d, at one of the distances o from the tar */
  const row = (t, from, gap, o, w, d, f, ok = () => true) => { let n = 0; for (const sd of [1, -1]) for (let s = from + (sd > 0 ? 0 : gap / 2); s < P.length - 14; s += gap) { let done = false; for (let j = 0; j < gap * .75 && !done; j += 2) for (const v of o) { const k = Math.floor(s + j), p = spot(k, sd, v, d); if (!p || !free(p, w, d) || !ok(p)) continue; busy.push({ x: p.x, z: p.z, r: w }); out.spots.push({ ...p, t }); f(p, k, sd); n++; done = true; break; } } out.count[t] = n; };
  const draw = (p, w, d, h, f) => { addSolid(p.x, p.z, w, d, p.h, h); put.push([p, f]); };
  row('gate', 24, 90, [3.4, 3, 2.6, 2.2], 2.8, .3, (p, k) => draw(p, 5.4, .35, 2, b => gate(b, k)), p => ![-3, -1.5, 0, 1.5, 3].some(u => [0, 1.2, 2.4].some(v => trade(p.x + Math.cos(p.h) * u - Math.sin(p.h) * v, p.z - Math.sin(p.h) * u - Math.cos(p.h) * v)))); // never before a shop
  row('loader', 40, 150, [1.1, 1.4], 1.75, .7, (p, k) => draw(p, 3.3, 1.2, 1.8, b => loader(b, k)));
  row('car', 18, 58, [1.05, 1.3], 2, .8, (p, k, sd) => out.cars.push({ t: ['suv', 'wagonr', 'hatch', 'suv', 'erick', 'sedan'][Math.floor(hash(k * 4.7) * 6)], x: p.x, z: p.z, h: P[k].h + (sd > 0 ? 0 : Math.PI), k: 'naurang' }));
  row('box', 70, 190, [1.6, 2, 1.2], .7, .35, p => draw(p, 1.3, .6, 1.5, box));
  row('frame', 55, 160, [1.3, 1.7], 1.9, .45, (p, k) => draw(p, 3.2, .8, 1, b => frame(b, k)));
  row('cycle', 30, 46, [1, 1.4], 1, .5, (p, k) => draw(p, 1.7, .7, .9, b => { cycle(b, -.35, 0, 1.35, ['#5a1f1c', '#1f3f6a', '#1b1c1e'][k % 3]); if (k % 2) cycle(b, .4, .05, 1.5, '#23402c'); }));
  row('pole', 36, 84, [.45, .7], .2, .15, (p, k) => draw(p, .26, .26, 8, b => b.at2(0, 0, 0, Math.PI / 2, () => pole(b, k, hash(k * 3) < .5 ? 1 : -1))));
  row('tree', 20, 52, [2.2, 2.8, 1.7, 3.6], .5, .35, (p, k) => { const r = [2, 1.4, .8].find(q => !solidAt(p.x, p.z, 4.4, q)); if (r) draw(p, .5, .5, 4, b => leafyTree(b, 0, 0, 0, 3.9 + hash(k), (r > 1.8 ? 2.8 : r > 1 ? 2.1 : 1.6) + hash(k * 1.3) * .5, k % 2, k, .66 + hash(k * 7) * .2)); });
  const M = new Map(); for (const q of put) { const i = Math.floor(q[0].s / 60); (M.get(i) ?? M.set(i, []).get(i)).push(q); }
  for (const L of M.values()) { const o = { x: L[0][0].x, z: L[0][0].z, h: 0, r: 40 }; place(o, b => { b.framed = true; for (const [p, f] of L) b.at2(p.x - o.x, 0, p.z - o.z, p.h, () => f(b)); }); }
  return out;
}
