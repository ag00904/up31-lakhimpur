// What stands under the railway overbridge, after two news photographs of August 2026 at Hiralal Dharamshala Chauraha: steel food carts with red boards, a juice seller's board,
// a cart tied up under a grey sheet, tin cabins, fruit on steps, and advertisements painted by hand on the pier caps. Which stall stands where is a guess.
// Each stall fits a rectangle of 2.7 by 2 metres. Local metres, +z away from the bridge.
import * as THREE from 'three';
import { G } from './sim.js';
import { act } from './acts.js';
import { rod } from './chowks.js';
import { at, crew, man, lady } from './jagah.js';
import { hash, TAU } from './util.js';
const say = t => G.hooks.toast(t);
const ball = (b, r, x, y, z, c, o = {}) => b.geo(new THREE.SphereGeometry(r, 5, 4), c, { x, y, z, smooth: true, ...o });
const both = (b, q, c) => { b.quad(...q, c); b.quad(...q.slice().reverse(), c); };
export const KIND = ['cart', 'gumti', 'fruit', 'covered', 'juice', 'gumti', 'cart', 'mobile'];
export const kindOf = k => KIND[k % KIND.length];

/** steel pipes, a counter with a griddle, a red board with pictures of the dishes on three sides */
function cart(b, sign, k) {
  const S = '#c3c8ca'; b.of('metal', () => { for (const x of [-1.15, 1.15]) for (const z of [-.7, .6]) b.cyl(.026, .026, 2.42, x, .1, z, S, { seg: 6 }); b.box(2.36, .05, 1.36, 0, .86, -.05, '#a9b0b3', { bottom: true }); b.box(2.36, .5, .03, 0, .34, .6, '#b9bfc2'); b.box(2.3, .04, 1.25, 0, .3, -.05, '#8d9498', { bottom: true }); });
  for (const x of [-.8, .8]) for (const z of [-.5, .45]) { b.geo(new THREE.TorusGeometry(.13, .03, 4, 10), '#232527', { x, y: .16, z }); }
  b.of('cloth', () => { for (let i = 0; i < 6; i++) b.box(.394, .3 + (i % 2) * .03, .02, -.985 + i * .394, .55 - (i % 2) * .03, .63, i % 2 ? '#c4242a' : '#d1302f'); });
  sign('vegcart', 0, 2.24, .71, 2.46, 0, .44); sign('khana', 1.24, 2.24, -.05, 1.4, Math.PI / 2, .44); sign('khana', -1.24, 2.24, -.05, 1.4, -Math.PI / 2, .44); b.box(2.44, .5, 1.36, 0, 2.21, 0, '#8f1a1f', { bottom: true }); b.box(2.5, .04, 1.5, 0, 2.7, 0, '#9aa1a4', { bottom: true });
  // griddle over a flame, noodles, a pan, the ladle; jug, sauce bottles, plates, gas cylinder, a board leaning in front
  b.cyl(.36, .4, .05, -.5, .92, -.1, '#1f1f21', { seg: 16 }); for (let i = 0; i < 26; i++) { const a = hash(i + k) * TAU, r = hash(i * 3) * .25; b.box(.13, .018, .014, -.5 + Math.cos(a) * r, .97 + hash(i * 5) * .05, -.1 + Math.sin(a) * r, ['#d9a23a', '#c98a2a', '#e0b85a', '#5f8a3a', '#c4502a'][i % 5], { ry: a * 3 }); } b.cyl(.17, .24, .13, .02, .91, -.3, '#5f6669', { seg: 14 }); b.cyl(.21, .21, .01, .02, 1.03, -.3, '#b5502a', { seg: 12 }); rod(b, [-.3, 1, 0], [.05, 1.12, .32], .01, '#c9ced1', 4);
  b.cyl(.16, .16, .2, .85, .91, -.2, '#aeb6ba', { seg: 14 }); b.cyl(.165, .165, .22, .85, 1.11, -.2, '#d9b42a', { seg: 14 }); b.cyl(.13, .16, .08, .85, 1.33, -.2, '#aeb6ba', { seg: 14 }); for (let i = 0; i < 4; i++) { b.cyl(.032, .032, .17, .3 + i * .09, .91, .4, ['#b3202a', '#3f7a2f', '#e08a1a', '#2a1c16'][i], { seg: 7 }); b.cyl(.01, .028, .05, .3 + i * .09, 1.08, .4, '#e9e4d8', { seg: 6 }); } for (let i = 0; i < 7; i++) b.cyl(.09, .1, .012, -1, .91 + i * .014, .38, '#eef0ee', { seg: 10 });
  b.cyl(.15, .15, .42, 1, .05, -.62, '#a8322a', { seg: 12 }); b.cyl(.06, .15, .1, 1, .47, -.62, '#a8322a', { seg: 12 }); b.at2(.55, 0, .86, 0, () => { b.box(1.3, .66, .03, 0, .06, 0, '#7d1a1f', { rx: -.14 }); }); b.cyl(.004, .004, .3, 0, 1.92, .1, '#17181a', { seg: 4 }); ball(b, .055, 0, 1.9, .1, '#fff6d8', { glow: 1 });
  if (k % 2) { b.cyl(.24, .25, .8, -1.05, 0, .84, '#2458a8', { seg: 16 }); for (const y of [.2, .5, .74]) b.cyl(.262, .262, .03, -1.05, y, .84, '#1c478c', { seg: 16 }); }
}
/** juice: a counter with a painted front, pyramids of oranges and pomegranates, glasses, the hand press */
function juice(b, sign, k) {
  b.of('wood', () => { b.box(2.4, .05, .9, 0, .9, .2, '#7d5434', { bottom: true }); b.box(2.4, .84, .04, 0, .04, .62, '#7a2030'); for (const x of [-1.15, 1.15]) b.box(.06, .9, .8, x, 0, .2, '#5a3d28'); }); sign('juice', 0, .5, .66, 2.36, 0, .78); for (const x of [-1.2, 1.2]) for (const z of [-.75, .6]) rod(b, [x, 0, z], [x, 2.4, z], .025, '#a98a5a', 5);
  b.of('sheet', () => { for (let i = 0; i < 6; i++) both(b, [[-1.35 + i * .45, 2.32, .92], [-.9 + i * .45, 2.32, .92], [-.9 + i * .45, 2.6, -.95], [-1.35 + i * .45, 2.6, -.95]], i % 2 ? '#e9e4d8' : '#c4391d'); });
  [[-.85, ['#e8851a', '#f09a2a']], [-.42, ['#a8202c', '#b8323a']], [.85, ['#d9c23a', '#c9b030']]].forEach(([x, c], q) => { for (let l = 0; l < 3; l++) for (let i = 0; i < 3 - l; i++) for (let j = 0; j < 3 - l; j++) ball(b, .06, x + (i - (2 - l) / 2) * .118, .99 + l * .09, .25 + (j - (2 - l) / 2) * .118, c[(i + j + l) % 2]); });
  b.box(.2, .42, .2, .1, .95, .1, '#b9c0c3'); b.cyl(.09, .13, .14, .1, 1.37, .1, '#c9ced1', { seg: 12 }); rod(b, [.2, 1.3, .1], [.44, 1.52, .1], .012, '#c9ced1', 5); for (let i = 0; i < 6; i++) b.cyl(.03, .036, .11, .28 + (i % 3) * .085, .95, .42 - (i / 3 | 0) * .09, ['#d9e6e8', '#e8a23a', '#c4303a'][(i + k) % 3], { seg: 8 }); for (let i = 0; i < 9; i++) { const x = -1.05 + i * .26; rod(b, [x, 2.34, .8], [x, 2.06, .8], .004, '#6b5a44', 3); ball(b, .05, x, 2.02, .8, ['#e8851a', '#d9c23a', '#a8202c'][i % 3]); }
  b.of('plastic', () => { for (const [x, z] of [[-1, -.5], [-.35, -.55]]) { b.box(.55, .3, .4, x, 0, z, '#1f7a4a'); for (let i = 0; i < 6; i++) ball(b, .055, x - .18 + (i % 3) * .18, .32, z - .09 + (i / 3 | 0) * .18, '#e8851a'); } b.cyl(.17, .2, .32, 1, 0, -.45, '#2f6fb0', { seg: 12 }); });
}
/** a cart put away for the day under a sheet, tied with rope */
function covered(b, k) {
  const C = ['#8f9088', '#5f7f9a', '#a39a86'][k % 3], N = 9, M = 6, Y = (u, v) => { const e = Math.min(1, Math.min(u, 1 - u) * 5, Math.min(v, 1 - v) * 4); return .16 + e * (1.02 + .3 * Math.sin(u * 5 + k) * Math.sin(v * 3 + 1) + .08 * hash(Math.round(u * 9) * 7 + Math.round(v * 6) + k)); };
  b.of('cloth', () => { for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const P = (a, c) => { const u = a / N, v = c / M; return [(u - .5) * 2.4, Y(u, v), (v - .5) * 1.7]; }; b.quad(P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j), C); } });
  for (const x of [-.55, .5]) { let p; for (let c = 0; c <= M; c++) { const v = c / M, u = x / 2.4 + .5, q = [x, Y(u, v) + .02, (v - .5) * 1.72]; if (p) rod(b, p, q, .012, '#c9b98a', 4); p = q; } } for (const x of [-.9, .9]) for (const z of [-.5, .55]) b.geo(new THREE.TorusGeometry(.2, .035, 4, 10), '#1d1e20', { x, y: .22, z: z * 1.1 }); for (let i = 0; i < 5; i++) b.box(.23, .08, .11, -.9 + hash(i + k) * 1.8, .0, .95 + hash(i * 3) * .1, '#a5492f', { ry: hash(i * 7) * 3 });
}
/** a tin cabin on brick feet: shutter pushed up, packets on strings, jars on the sill, posters on the sides */
function gumti(b, sign, k, awake) {
  const C = [['#3f7f8a', '#2f646d'], ['#8a5a3a', '#6f472d'], ['#5a7a4a', '#46623a'], ['#7a8a96', '#5f6e79'], ['#a89a5a', '#8a7d48']][(k * 7) % 5]; for (const x of [-1, 1]) for (const z of [-.75, .5]) b.box(.24, .26, .24, x, 0, z, '#9a5038');
  b.of('metal', () => { b.box(2.4, .08, 1.7, 0, .26, -.12, '#5a4633', { bottom: true }); b.box(2.4, 2, .04, 0, .34, -.95, C[0]); for (const s of [-1, 1]) b.box(.04, 2, 1.68, s * 1.18, .34, -.12, C[0]); b.box(2.4, .72, .04, 0, .34, .72, C[1]); for (let i = 0; i < 9; i++) b.box(.025, .7, .02, -1.08 + i * .27, .35, .75, C[0]); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) b.box(.02, 1.96, .025, s * 1.21, .35, -.85 + i * .29, C[1]); b.box(2.4, .3, .05, 0, 2.05, .72, C[1]); });
  if (awake) return gumtiOpen(b, sign, k); b.sell(() => gumtiOpen(b, sign, k), () => b.of('metal', () => { // at night: the shutter down, a bar across it and a padlock
    b.box(2.4, .99, .04, 0, 1.06, .72, C[1]); for (let i = 0; i < 9; i++) b.box(.025, .97, .02, -1.08 + i * .27, 1.07, .75, C[0]); b.box(2.5, .03, 1.95, 0, 2.35, -.08, '#8d9498', { bottom: true }); b.box(2.3, .05, .03, 0, 1.25, .77, '#4a4f52'); b.box(.09, .11, .05, .3, 1.16, .8, '#a98a3a'); }));
}
function gumtiOpen(b, sign, k) {
  b.of('sheet', () => { both(b, [[-1.3, 2.3, 1.3], [1.3, 2.3, 1.3], [1.35, 2.46, -1.1], [-1.35, 2.46, -1.1]], '#8d9498'); }); for (const s of [-1, 1]) rod(b, [s * 1.12, 1.08, .74], [s * 1.2, 2.3, 1.22], .015, '#5a4633', 4);
  sign.goods('kirana', 0, 1.08, -.9, 2.3, 1.05, 0); b.box(2.3, .02, .02, 0, 1.96, .55, '#4a4f52'); for (let i = 0; i < 13; i++) for (let j = 0; j < 3 + (i + k) % 3; j++) b.box(.12, .125, .025, -1.05 + i * .175, 1.82 - j * .135, .66 + (j % 2) * .012, ['#c4303a', '#e0b02a', '#2f7a3a', '#2f5fa8', '#d9661a', '#6b2f7a'][(i * 5 + (i % 4) + k) % 6]);
  b.of('wood', () => b.box(2.4, .04, .42, 0, 1.06, .82, '#7d5434', { bottom: true })); for (let i = 0; i < 7; i++) { b.cyl(.065, .065, .16, -.98 + i * .19, 1.1, .85, ['#d9c9a0', '#c4502a', '#e8d9a8', '#7a4a2a', '#d98a9a'][(i + k) % 5], { seg: 9 }); b.cyl(.05, .05, .03, -.98 + i * .19, 1.26, .85, ['#c4303a', '#2f6fb0'][i % 2], { seg: 9 }); } b.box(.3, .2, .22, .75, 1.1, .85, '#b99a6b');
  sign.goods('posters', 1.24, .85, -.1, 1.1, 1.1, Math.PI / 2); b.cyl(.004, .004, .2, .5, 2.1, 0, '#17181a', { seg: 4 }); ball(b, .05, .5, 2.08, 0, '#fff6d8', { glow: 1 });
}
/** fruit on two steps of baskets edged with straw, umbrella above */
function fruit(b, k) {
  b.of('wood', () => { b.box(2.4, .05, .7, 0, .55, .45, '#7d5a35', { bottom: true }); b.box(2.4, .05, .65, 0, .82, -.2, '#7d5a35', { bottom: true }); for (const x of [-1.1, 0, 1.1]) for (const [z, h] of [[.7, .55], [-.45, .82]]) b.box(.07, h, .07, x, 0, z, '#5a4027'); }); b.of('sacks', () => b.box(2.44, .4, .02, 0, .16, .81, '#a8916a'));
  const F = [['#a8202c', '#b8323a'], ['#e8851a', '#f09a2a'], ['#8f9a3a', '#a4ad4a'], ['#b3283a', '#c4504a'], ['#d9a23a', '#c98a2a'], ['#6b2f4a', '#5a2440']]; for (let q = 0; q < 6; q++) { const x = -.8 + (q % 3) * .8, z = q < 3 ? .45 : -.2, y = q < 3 ? .6 : .87, c = F[(q + k) % 6]; b.cyl(.34, .38, .09, x, y, z, '#a98a4e', { seg: 12 }); for (let l = 0; l < 3; l++) { const n = [9, 5, 1][l], r = [.26, .14, 0][l]; for (let i = 0; i < n; i++) { const a = i / n * TAU + l; ball(b, .068, x + Math.cos(a) * r, y + .11 + l * .085, z + Math.sin(a) * r, c[(i + l) % 2]); } if (!l) for (let i = 0; i < 4; i++) ball(b, .068, x + Math.cos(i * 1.57) * .12, y + .11, z + Math.sin(i * 1.57) * .12, c[i % 2]); } }
  b.cyl(.025, .025, 2.5, 0, 0, -.62, '#8f8a80', { seg: 6 }); b.of('cloth', () => { for (let i = 0; i < 8; i++) { const p = a => [Math.cos(a) * 1.35, 2.1, -.3 + Math.sin(a) * 1.15], a = i / 8 * TAU, c = (i + k) % 2 ? '#d9342b' : ['#f0b429', '#2f6fb0', '#e9e4d8'][k % 3], u = [0, 2.56, -.4]; b.tri(p(a + TAU / 8), p(a), u, c); b.tri(p(a), p(a + TAU / 8), u, c); } });
  b.cyl(.13, .15, .03, .95, 1.16, -.45, '#a9afb2', { seg: 10 }); b.of('plastic', () => { for (let i = 0; i < 3; i++) b.box(.55, .28, .38, -1, i * .29, -.72, i % 2 ? '#2a5688' : '#1f7a4a'); });
}
/** covers and chargers on a folding frame */
function mobile(b, sign) {
  b.of('metal', () => { for (const x of [-1.1, 1.1]) for (const z of [-.6, .35]) rod(b, [x, 0, z], [x, 2.1, z], .022, '#5a5f63', 5); for (const y of [.75, 2.08]) for (const z of [-.6, .35]) rod(b, [-1.1, y, z], [1.1, y, z], .018, '#5a5f63', 5); }); b.of('cloth', () => { b.box(2.3, .04, .95, 0, .76, -.1, '#1f3f6a'); b.box(2.3, .66, .02, 0, .12, .38, '#1f3f6a'); }); sign.goods('packets', 0, 1, -.55, 2.1, 1, 0); sign.goods('bags', -1.08, 1, -.12, .85, .95, Math.PI / 2);
  for (let i = 0; i < 40; i++) b.box(.085, .012, .16, -1 + (i % 10) * .22, .8, -.4 + (i / 10 | 0) * .2, ['#1d1e20', '#c4303a', '#2f6fb0', '#e9e4d8', '#7a2f7a', '#2f8a5a'][(hash(i) * 6) | 0]); b.of('sheet', () => both(b, [[-1.3, 2.12, .95], [1.3, 2.12, .95], [1.3, 2.36, -.85], [-1.3, 2.36, -.85]], '#2f6fb0')); b.box(1.2, .03, .05, 0, 2.05, .3, '#fff4d8', { glow: 1, bottom: true });
}
/** awake: at the station and the hospital they sell all night */
export function stallAt(b, sign, k, awake) {
  if (!awake && !/covered|gumti/.test(kindOf(k))) return b.sell(() => stallAt(b, sign, k, true), 2.1, 1.2);
  const f = b.framed; b.framed = true; const t = kindOf(k); if (t === 'cart') cart(b, sign, k); else if (t === 'juice') juice(b, sign, k); else if (t === 'covered') covered(b, k); else if (t === 'gumti') gumti(b, sign, k, awake); else if (t === 'fruit') fruit(b, k); else mobile(b, sign); b.framed = f;
}
/** paint on the pier cap (top at height t) and bills on the two columns, on both sides of the pier */
export function painted(b, sign, t, seed) {
  const f = b.framed; b.framed = true; for (const s of [-1, 1]) { const r = hash(seed + s * 3), z = s * .765, h = s > 0 ? 0 : Math.PI; if (r < .75) sign(r < .3 ? 'paintgh' : r < .5 ? 'hshiv' : r < .62 ? 'pustak' : 'paintgh', s * (r < .3 ? -.6 : 1), t - .86, z, r > .3 && r < .62 ? 3.4 : 7.2, h, .82); }
  for (const x of [-2.7, 2.7]) for (const [a, X, Z] of [[0, x, .645], [Math.PI, x, -.645], [Math.PI / 2, x + .645, 0], [-Math.PI / 2, x - .645, 0]]) if (hash(seed + x + a * 3) < .7) sign.goods('posters', X, 1.85, Z, 1.1, 1.1, a); b.framed = f;
}

const back = k => at(k, 0, 0).h + Math.PI;
export const LIFE = {
  thelapul: () => crew('thelapul', add => { add(-.35, -1.25, 0, { look: man({ shirt: '#5f6b3a' }), move: { k: 'arm', every: 3 } }); add(.7, -1.2, .1, { look: man() }); add(-.6, 1.2, Math.PI, { look: man({ shirt: '#c4242a' }) }); add(.05, 1.3, Math.PI - .2, { look: lady() }); }),
  raspul: () => crew('raspul', add => { add(.1, -.9, 0, { look: man(), move: { k: 'lower', every: 7, o: { h: 1.1 } } }); add(-.6, 1.1, Math.PI, { look: man() }); }),
};
export function spots(spot, eat) {
  eat({ ...at('thelapul', 0, 1.35), r: 1.6, look: back('thelapul') }, 'Plate of veg noodles', 40, 45, 'Straight from the griddle, with red sauce. The bridge hums above you. Health up.');
  eat({ ...at('raspul', .3, 1.35), r: 1.5, look: back('raspul') }, 'Glass of pomegranate juice', 50, 40, 'Pressed while you wait. Health up.');
}
