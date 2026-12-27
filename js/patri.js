// A piece of Nahar Patri behind Don Bosco School after a news photograph of August 2026: a low turquoise shop, a house in bare cement and pale green
// with a cafe on the ground floor, a glass food cart, a balcony with steel railing and washing, and the long red hoarding at the canal.
// The inside of the cafe and its exact plot are guesses. Local metres, z = 0 at the road, the houses lie towards -z, the canal towards +z.
import * as THREE from 'three';
import { G, puff } from './sim.js';
import { act } from './acts.js';
import { rod } from './chowks.js';
import { at, crew, walker, man, lady, sit } from './jagah.js';
import { N, canalAt, canalFloor, ditchAt } from './nahar.js';
import { hash, pick } from './util.js';
const say = t => G.hooks.toast(t), P = () => G.player;

const shutter = (b, x, z, w, h, c) => { for (let y = 0; y < h; y += .11) b.box(w, .1, .05, x, .12 + y, z, y / .11 % 2 < 1 ? c : '#6b4f42', { sz: .012 }); b.box(w + .24, .36, .34, x, h + .1, z + .1, '#4c3a33', { bottom: true }); };
const table = (b, x, z, y) => { b.box(.8, .04, .8, x, y + .72, z, '#c4401c', { bottom: true }); b.cyl(.03, .03, .72, x, y, z, '#8d9498'); b.cyl(.24, .24, .02, x, y, z, '#8d9498'); };
const chair = (b, x, z, y, ry, c) => b.at2(x, y, z, ry, () => { b.box(.42, .04, .42, 0, .43, 0, c, { bottom: true }); b.box(.42, .42, .04, 0, .5, -.2, c); for (const u of [-.18, .18]) for (const v of [-.18, .18]) b.box(.035, .43, .035, u, 0, v, c); });
export function cafe(b, sign) {
  const T = '#4fc0ae', C = '#a39c8d', M = '#b9cfbf', F = .45, Z = -1.9, D = 8.6, H = 3.3;
  b.of('soil', () => b.box(22, .03, 2.2, 0, .01, -.9, '#a48c6c')); b.of('cement', () => b.box(12.6, .04, 1.9, 3.6, .02, -.95, '#aaa396'));
  // the low turquoise shop
  b.of('oldwall', () => { b.box(5.6, 3.1, 6, -7.6, 0, Z - 3, T); b.box(5.8, .16, .4, -7.6, 3.1, Z - .1, '#3da596', { bottom: true }); }); shutter(b, -8.6, Z + .04, 2, 2.3, '#7a5a4c'); b.box(.9, 2.1, .06, -6, .05, Z + .02, '#4a3a34'); b.of('rubber', () => b.geo(new THREE.TorusGeometry(.17, .06, 6, 14), '#1d1d1f', { x: -10, y: 3.02, z: Z + .14 }));
  // the house: bare cement flank, green front, open below
  const X0 = -4.6, X1 = 9.4, W = X1 - X0, XM = (X0 + X1) / 2;
  b.of('cement', () => { b.box(W, F, D + .6, XM, 0, Z - D / 2 + .3, '#8f897c'); for (const [y, d] of [[.15, .9], [.3, .6]]) b.box(3, y, d, 1.7, 0, Z + .6 + d / 2, '#9d978a'); });
  b.of('cement', () => { b.box(.26, 9.9, D, X0 + .13, F, Z - D / 2, C); b.box(3.4, 6.5, .22, X0 + 1.8, F + H, Z - .1, C); }); b.of('plaster', () => { b.box(.26, 6.6, D, X1 - .13, F, Z - D / 2, M); b.box(W, 9.9, .24, XM, F, Z - D, M); b.box(.24, H, D, -.9, F, Z - D / 2, '#efe7d2'); b.box(.24, H, 6.4, 6, F, Z - D + 3.2, '#efe7d2'); });
  for (const y of [F + H, F + H * 2]) b.box(W, .22, D + .5, XM, y - .2, Z - D / 2 + .3, '#d6d0c0', { bottom: true }); b.box(W, .2, D + .3, XM, F + H * 3 - .2, Z - D / 2, C, { bottom: true });
  // left bay: a gym with a grille; its open stair
  b.box(2.9, 2.6, .05, X0 + 1.75, F, Z - 1.2, '#3a4148'); for (let i = 0; i < 12; i++) b.box(.03, 2.6, .04, X0 + .4 + i * .25, F, Z - 1.1, '#c9cdd0'); b.box(3.1, .5, .05, X0 + 1.75, F + 2.65, Z - 1.1, '#2d3b66');
  // the cafe: 6.7 wide, open to the road under a tin awning
  b.of('tile', () => b.box(6.6, .02, 8.2, 2.55, F, Z - 4.2, '#d8cbb0')); b.box(6.6, .02, 8, 2.55, F + H - .24, Z - 4.2, '#f2eee2', { glow: .5, bottom: true });
  b.of('plaster', () => { for (const x of [-.5, 5.7]) b.box(.4, H, .4, x, F, Z - .2, '#8fae9c'); }); b.of('sheet', () => b.quad([-1, F + 2.35, Z + 1.7], [6.3, F + 2.35, Z + 1.7], [6.3, F + 2.95, Z], [-1, F + 2.95, Z], '#7d8488')); b.of('sheet', () => b.quad([-1, F + 2.93, Z], [6.3, F + 2.93, Z], [6.3, F + 2.33, Z + 1.7], [-1, F + 2.33, Z + 1.7], '#5f6568')); for (const x of [-.9, 6.2]) rod(b, [x, 0, Z + 1.6], [x, F + 2.36, Z + 1.6], .035, '#4a4f52');
  sign('mcafe', -2.9, F + H + .1, Z + .34, 4.4, 0, 1.15); sign('mcafe', 2.7, F + 2.42, Z + 1.76, 3.4, 0, .8);
  b.of('tile', () => { b.box(3.2, 1.05, .7, 3.6, F, Z - 6.4, '#c4281e'); b.box(3.4, .06, .85, 3.6, F + 1.05, Z - 6.4, '#2b2420'); }); b.box(1.3, .5, .05, 2.8, F + 2.1, Z - 8.4, '#2a2320', { glow: .1 }); b.box(3.6, 1, .05, 3.4, F + 1.7, Z - 8.44, '#f2c230', { glow: .2 }); for (let i = 0; i < 8; i++) { b.box(1.4, .05, .02, 2.6 + (i % 2) * 1.7, F + 1.82 + (i / 2 | 0) * .2, Z - 8.4, i < 2 ? '#c4281e' : '#3a2a20'); }
  b.cyl(.2, .22, .32, 2.7, F + 1.11, Z - 6.4, '#b9c2c6', { seg: 14 }); b.cyl(.21, .2, .06, 2.7, F + 1.43, Z - 6.4, '#d5dade', { seg: 14 }); b.box(.5, .4, .4, 4.6, F + 1.11, Z - 6.4, '#d5dade'); b.of('metal', () => { b.box(1.1, .8, .6, .3, F, Z - 7.6, '#8d9498'); b.cyl(.34, .2, .16, .3, F + .82, Z - 7.6, '#2b2b2d', { seg: 14 }); }); b.box(.75, 1.9, .7, 5.3, F, Z - 7.8, '#c4281e'); b.box(.62, 1.4, .03, 5.3, F + .3, Z - 7.44, '#a9c4d0', { glow: .5 });
  for (const [x, z] of [[.7, Z - 2.2], [4.1, Z - 2.4], [.7, Z - 4.6]]) { table(b, x, z, F); chair(b, x - .72, z, F, Math.PI / 2, '#e8e4da'); chair(b, x + .72, z, F, -Math.PI / 2, '#e8e4da'); b.cyl(.05, .04, .11, x + .1, F + .76, z - .1, '#c4281e', { seg: 8 }); }
  for (let i = 0; i < 9; i++) { b.geo(new THREE.SphereGeometry(.05, 7, 5), '#fff3c4', { x: -.6 + i * .78, y: F + 2.62 - Math.sin(i / 8 * 3.14) * .12, z: Z - .5, glow: 1 }); }
  // the glass food cart and the red standing board on the forecourt
  b.at2(7.6, 0, Z + 1.05, 0, () => { b.of('metal', () => { b.box(1.7, .75, .8, 0, .35, 0, '#aeb4b6'); b.box(1.8, .05, .9, 0, 1.1, 0, '#c9cdd0', { bottom: true }); for (const x of [-.85, .85]) for (const z of [-.4, .4]) b.box(.03, 1, .03, x, 1.12, z, '#8d9498'); b.box(1.9, .06, 1, 0, 2.1, 0, '#d5dade', { bottom: true }); }); b.box(1.7, .34, .03, 0, 2.16, .47, '#e2b52c'); for (let i = 0; i < 6; i++) b.geo(new THREE.SphereGeometry(.07, 8, 6), i % 2 ? '#f1ead8' : '#e2a24a', { x: -.6 + i * .24, y: 1.2, z: .05 + (i % 3) * .1, sy: .7 }); b.cyl(.17, .17, .22, .5, 1.12, -.2, '#b9c2c6', { seg: 12 }); for (const s of [-.6, .6]) b.of('rubber', () => b.geo(new THREE.CylinderGeometry(.24, .24, .08, 14).rotateX(Math.PI / 2), '#232325', { x: s, y: .24, z: .44 })); });
  b.box(.75, 1.7, .06, -.3, .1, Z + 1.55, '#c4281e'); b.box(.6, .5, .02, -.3, 1.2, Z + 1.59, '#f2c230'); for (let i = 0; i < 5; i++) b.box(.52, .05, .02, -.3, .35 + i * .15, Z + 1.59, '#f7ead0');
  // upstairs: doors, windows, the long balcony with its steel railing and washing
  for (const [x, y] of [[1, 0], [5.4, 0], [1, 1], [5.4, 1]]) { const Y = F + H * (1 + y); b.of('plaster', () => b.box(W - 3.6, H - .2, .2, 4.4 + .6, Y, Z - 1.5, y ? '#a8c4b4' : M)); b.box(1, 2.2, .06, x, Y, Z - 1.36, '#6b4a34'); b.box(1.5, 1.2, .06, x + 2.1, Y + .9, Z - 1.36, '#33424c', { glow: .3 }); for (let k = 0; k < 5; k++) b.box(.03, 1.2, .03, x + 1.5 + k * .3, Y + .9, Z - 1.31, '#e9e4d6'); }
  for (const y of [1, 2]) { const Y = F + H * y; for (const h of [.35, .62, .95]) rod(b, [X0 + 3.6, Y + h, Z + .5], [X1, Y + h, Z + .5], .022, '#d5dade', 6); for (let i = 0; i <= 11; i++) rod(b, [X0 + 3.6 + i * .945, Y, Z + .5], [X0 + 3.6 + i * .945, Y + .95, Z + .5], .02, '#c9ced2', 5); b.box(W - 3.4, .16, .06, 4.6, Y - .2, Z + .56, '#c46a86'); for (let i = 0; i < 5; i++) if (hash(i + y * 3) < .75) b.of('cloth', () => b.quad([1.4 + i * 1.5, Y + .3, Z + .54], [2.3 + i * 1.5, Y + .26, Z + .54], [2.3 + i * 1.5, Y + .97, Z + .53], [1.4 + i * 1.5, Y + .97, Z + .53], ['#d95a8a', '#c4281e', '#e8e4da', '#3f78b0', '#e8b530'][(i + y) % 5])); }
  b.box(.8, .56, .3, 8.6, F + H + 2.1, Z - 1.2, '#e8e6e0'); b.cyl(.2, .2, .03, 8.6, F + H + 2.38, Z - 1.03, '#4a4f52', { seg: 12, rx: Math.PI / 2 });
  // the hoarding on its posts at the canal, over the low culvert wall
  b.framed = true; b.at2(2.4, 0, 6.6, Math.PI, () => { sign('mcafe', 0, 1.15, .06, 6.4, 0, 1.75); }); b.at2(2.4, 0, 6.6, 0, () => sign('mcafe', 0, 1.15, .06, 6.4, 0, 1.75)); for (const x of [-.7, 5.5]) rod(b, [x, 0, 6.6], [x, 3, 6.6], .05, '#6b6f70'); b.box(6.5, .06, .06, 2.4, 1.1, 6.6, '#6b6f70'); b.box(6.5, .06, .06, 2.4, 2.92, 6.6, '#6b6f70');
}
cafe.solids = [[-7.6, -4.9, 5.6, 6, 3.2], [-4.47, -6.2, .26, 8.6, 10], [9.27, -6.2, .26, 8.6, 7], [2.4, -10.5, 14, .24, 10], [-.9, -6.2, .24, 8.6, 3.7], [6, -7.3, .24, 6.4, 3.7], [-2.85, -3.1, 3.2, .3, 3.2], [-.5, -2.1, .4, .4, 3.7], [5.7, -2.1, .4, .4, 3.7], [3.6, -8.3, 3.4, .85, 1.55], [.3, -9.5, 1.1, .6, 1.4], [5.3, -9.7, .75, .7, 2.4], [.7, -4.1, .8, .8, 1.2], [4.1, -4.3, .8, .8, 1.2], [.7, -6.5, .8, .8, 1.2], [7.6, -.85, 1.9, .95, 2.2], [-.3, -.35, .75, .1, 1.8], [-.7, 6.6, .15, .15, 3], [5.5, 6.6, .15, .15, 3]];
cafe.floors = [[2.4, -5.9, 14, 9.2, .45, .45], [1.7, -.98, 3, .75, 0, .45]]; cafe.clear = [[-.5, -5.6, 21, 12]];

const K = 'nahar', F = .45, wrk = o => man({ kind: 0, ...o });
export const LIFE = { nahar: () => crew(K, add => { add(3.6, -9.2, 0, { y: F, look: wrk({ shirt: '#c4281e' }), move: { k: 'sell', every: 12 } }); add(1.3, -9.5, -Math.PI / 2, { y: F, look: wrk({ shirt: '#e8e4da' }), move: { k: 'trim', every: 5 } }); add(-.02, -4.1, Math.PI / 2, sit({ y: F, look: man(), move: { k: 'eat', every: 13 } })); add(1.42, -4.1, -Math.PI / 2, sit({ y: F, look: lady(), move: { k: 'talk1', every: 9 } })); add(4.82, -4.3, -Math.PI / 2, sit({ y: F, look: man(), move: { k: 'eat', every: 15, o: 4 } })); add(7.6, -1.75, 0, { look: man(), move: { k: 'sell', every: 11, o: 3 } }); add(7.2, .3, Math.PI, { look: lady(), move: { k: 'buy', every: 10 } }); add(-8, .2, 0, { ...walker(K, -9, .3, 8, .5), look: lady() }); }) };
export const PARKED = [['scooter', K, -3.2, -.6, .3], ['bike', K, -2.1, -.7, .1], ['hatch', K, -6.5, .9, Math.PI / 2]];
let wetT = 0;
/** falling into the canal, on foot or with a vehicle */
export function tick(dt) {
  const p = P(), q = !G.room && !(p.y < -10) && (ditchAt(p.x, p.z) || canalAt(p.x, p.z)), deep = q && p.y < -.7 && canalFloor(p.x, p.z) < -.8; wetT -= dt; p.wade = !!deep && !p.car;
  if (!deep) { p.inWater = false; return; } if (!p.inWater) { p.inWater = true; if (wetT < 0) { wetT = 25; say(ditchAt(p.x, p.z) ? 'Into the open drain! It smells the way it looks. Climb out at the side.' : p.car ? 'Into the canal! Reverse up the bank, or get out and climb.' : 'Black water up to the waist. Walk up the bank to get out.'); } G.hooks.sfx('crash', .25); for (let i = 0; i < 14; i++) puff(p.x + (hash(i) - .5) * 1.6, -.7, p.z + (hash(i * 3) - .5) * 1.6, 'dust'); }
}
export function spots(spot, eat, { heal, facing, pay, once }) {
  const s = at(K, 0, 0).h; eat({ ...at(K, 3.4, -7.4), y: F, r: 1.7, look: s + Math.PI }, 'Eat a plate of steamed momos', 60, 40, 'Eight momos and red chutney that makes your eyes run. Health up.'); eat({ ...at(K, 7.6, .2), r: 1.6, look: s + Math.PI }, 'Eat chowmein from the cart', 40, 30, 'Cabbage, vinegar, a lot of chilli, out of a paper plate. Health up.');
  spot({ ...at(K, 4.1, -5.5), y: F, r: 1.3, label: 'Sit down with a cold coffee, ₹50', run() { if (G.money < 50) return say('You need ₹50'); G.money -= 50; act('rest', { face: s, at: 7, say: 'Cold coffee with ice cream on top. Outside the scooters run along the canal.', run() { heal(20); } }); } });
  // on the canal bank, a little away from the hoarding
  spot({ ...at(K, -5, 6.5), r: 1.9, label: 'Sit on the canal bank', run() { act('rest', { face: s, at: 6, len: 12, say: 'Two egrets, one slipper going slowly towards Gola Road. Health up.', run() { heal(15); } }); } });
  spot({ ...at(K, -9, 6.5), r: 1.9, label: 'Pull rubbish out of the canal, ₹35', run() { act('dig', { face: s, len: 9.5, at: 9, must: 0, run() { if (!once('naharsafai', 90)) return say('The bank is clean for now. Come back later.'); pay(35); say('Bags, a tyre, half a chair. The mohalla collects ₹35 for you.'); } }); } });
}
