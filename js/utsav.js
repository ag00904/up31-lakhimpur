// The festival market on Kheri Road by Guru Gobind Singh Chowk, after news photographs of Diwali 2026: a white table on the end of the divider heaped with clay lamps, stacks of
// flower-shaped lamps, painted pots and colours; a tent hung with tassels, garlands and paper lanterns; small Lakshmi and Ganesh figures on steps covered with white cloth.
// The table is where the photograph shows it; the tent and the steps stood near Vikas Bhawan on the same road, their spot here is a guess. Local metres, +z towards the buyers.
import * as THREE from 'three';
import { G } from './sim.js';
import { act } from './acts.js';
import { rod } from './chowks.js';
import { at, crew, man, lady } from './jagah.js';
import { hash, TAU } from './util.js';
const say = t => G.hooks.toast(t);
const ball = (b, r, x, y, z, c, o = {}) => b.geo(new THREE.SphereGeometry(r, o.w || 6, o.h || 5), c, { x, y, z, smooth: true, ...o });
const both = (b, q, c) => { b.quad(...q, c); b.quad(...q.slice().reverse(), c); };
const CLAY = ['#b5683a', '#c07444', '#a85e34', '#bb6e3e'];
const diya = (b, x, y, z, r, i) => { const o = { seg: 8, rx: (hash(i * 3) - .5) * 1.1, rz: (hash(i * 7) - .5) * 1.1 }; b.cyl(r * .5, r, r * .62, x, y, z, CLAY[i % 4], o); b.cyl(r * .8, r * .8, r * .06, x, y + r * .6, z, '#7d4526', o); };
/** a clay lamp with scalloped edge, laid flat; a pile of them makes a tower */
const phool = (b, x, y, z, r, c, ry) => b.at2(x, y, z, ry, () => { b.cyl(r * .8, r, .022, 0, 0, 0, c, { seg: 9 }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; b.cyl(r * .2, r * .24, .026, Math.cos(a) * r, 0, Math.sin(a) * r, c, { seg: 5 }); } });
const basket = (b, x, y, z, w, d, c) => b.of('plastic', () => { b.box(w, .02, d, x, y, z, c); for (const s of [-1, 1]) { b.box(w, .16, .02, x, y, z + s * d / 2, c); b.box(.02, .16, d, x + s * w / 2, y, z, c); } for (let i = 1; i < 6; i++) for (const s of [-1, 1]) b.box(.012, .1, .024, x - w / 2 + i * w / 6, y + .03, z + s * d / 2, '#1a2a24'); });

/* ---------- the long table on the end of the divider; x runs across the road, z along it ---------- */
function table(b) {
  const W = 1.3, L = 5.4, H = .62; b.of('cloth', () => { b.box(W, H, L, 0, .02, 0, '#f1eee8'); for (let i = 0; i < 22; i++) for (const s of [-1, 1]) b.box(.02, H - .06, .05, s * (W / 2 + .004), .03, -L / 2 + .15 + i * .24, '#d9d4cc'); }); rod(b, [0, 0, 1.2], [.03, 3.2, 1.2], .018, '#7a5a48', 6);
  // the heap of plain lamps with stacks beside it
  b.cyl(.56, .1, .3, 0, H + .02, 1.25, '#8a4c2a', { seg: 14, sz: 1.42 }); for (let i = 0; i < 330; i++) { const a = i * 2.39996, q = Math.sqrt((i + .5) / 330), x = Math.cos(a) * q * .58, z = 1.25 + Math.sin(a) * q * .83; diya(b, x, H + .02 + (1 - q) * .36 + hash(i * 5) * .02, z, .05, i); } for (const [x, z, n, c] of [[.32, 2.28, 8, '#b5683a'], [.52, 2.42, 6, '#c07444'], [-.2, 2.2, 11, '#b3aa90']]) for (let i = 0; i < n; i++) b.cyl(.085 - i * .003, .1 - i * .004, .03, x, H + .02 + i * .034, z, c, { seg: 12 });
  for (let i = 0; i < 34; i++) phool(b, .18 + (hash(i) - .5) * .5, H + .06 + hash(i * 3) * .16, .3 + (hash(i * 5) - .5) * .5, .075, '#b8651f', i); b.of('cloth', () => b.box(.62, .22, .6, -.24, H + .02, -.05, '#f4f1ea')); for (let i = 0; i < 12; i++) for (let j = 0; j < 5; j++) phool(b, -.24 + Math.cos(j * 1.256 + i * .3) * .13, H + .25 + i * .027, -.05 + Math.sin(j * 1.256 + i * .3) * .13, .085, ['#c4722a', '#b8651f'][i % 2], i + j); basket(b, -.24, H + .02, -.62, .6, .4, '#e0661a');
  // painted pots, small green and pink toys, bottles of colour in bags, crates with newspaper at the side
  const PC = ['#e0b01a', '#c9ced1', '#e85a3a', '#d81fa0', '#e8c21a', '#f0743a', '#b8d02a']; for (let i = 0; i < 24; i++) { const x = .08 + (i % 4) * .15, z = -.55 - (i / 4 | 0) * .17, y = H + .08 + (i % 3 === 0 ? .1 : 0), c = PC[(i * 5) % 7]; ball(b, .07, x, y, z, c, { w: 10, h: 7 }); b.cyl(.045, .05, .035, x, y + .05, z, PC[(i * 3 + 2) % 7], { seg: 9 }); b.cyl(.035, .035, .004, x, y + .086, z, '#4a2a20', { seg: 8 }); }
  for (let i = 0; i < 80; i++) { const x = -.55 + hash(i) * 1.1, z = -1.65 - hash(i * 3) * .95, c = ['#3fbf4a', '#e8408a', '#f0a03a', '#3f7fd0', '#e8e02a', '#e85a3a'][i % 6]; b.cyl(.03, .02, .09, x, H + .02, z, c, { seg: 6 }); ball(b, .028, x, H + .13, z, ['#f0d0a0', '#e8408a', '#3fbf4a'][i % 3]); }
  for (let i = 0; i < 26; i++) { const x = -.55 + (i % 9) * .075, z = 2.05 + (i / 9 | 0) * .12 + .3 * (i % 2 ? .1 : 0), c = ['#d81f5a', '#2f6fb0', '#e8c21a', '#3f9a4a', '#e8701a', '#8a2f8a'][(i * 7) % 6]; if (x > .1) continue; b.cyl(.026, .026, .11, x, H + .02, z + .2, c, { seg: 7 }); b.cyl(.006, .02, .035, x, H + .13, z + .2, '#f0ece4', { seg: 6 }); }
  basket(b, -.95, .02, .55, .5, .7, '#2458a8'); basket(b, -.95, .02, 1.4, .5, .7, '#b3202a'); basket(b, -.95, .19, 1.4, .5, .7, '#b3202a'); for (let i = 0; i < 14; i++) b.of('label', () => b.box(.2, .012, .28, -.95 + (hash(i) - .5) * .26, .2 + hash(i * 3) * .17 + (i > 6 ? .1 : 0), (i > 6 ? 1.4 : .55) + (hash(i * 5) - .5) * .4, '#dcd8cc', { ry: hash(i * 7) * 3, rx: (hash(i) - .5) * .6 }));
}
/* ---------- the tent with decorations ---------- */
const tassel = (b, x, y, z, c, l = .16) => { b.cyl(.004, .004, .1, x, y, z, '#c9a02a', { seg: 3 }); ball(b, .018, x, y, z, '#e0b02a', { w: 5, h: 4 }); b.cyl(.03, .008, l, x, y - l - .01, z, c, { seg: 6 }); };
const garland = (b, x, y0, y1, z, cs) => { const n = Math.round((y1 - y0) / .062); for (let i = 0; i < n; i++) ball(b, .042, x, y1 - i * .062, z, cs[(i / (cs.length > 2 ? 3 : 2) | 0) % cs.length], { w: 5, h: 4, sy: .8 }); };
const chakra = (b, x, y, z, r, c, i) => { b.cyl(r, r, .02, x, y, z, c, { seg: 14, rx: Math.PI / 2 }); b.cyl(r * .72, r * .72, .024, x, y, z, '#f0d9a0', { seg: 12, rx: Math.PI / 2 }); b.cyl(r * .4, r * .4, .03, x, y, z, ['#2f7a4a', '#b3202a', '#2f4f9a'][i % 3], { seg: 8, rx: Math.PI / 2 }); for (let k = 0; k < 5; k++) tassel(b, x - r * .7 + k * r * .35, y - r * .85 - Math.abs(k - 2) * -.02, z, ['#e0b02a', '#c4303a', '#3f9a4a', '#e8701a'][(k + i) % 4], .13); rod(b, [x, y + r, z], [x, 2.75, z], .003, '#d9d4c8', 3); };
const lantern = (b, x, y, z, r, c, drum) => { if (drum) b.cyl(r, r, r * 1.5, x, y - r * .75, z, c, { seg: 12 }); else ball(b, r, x, y, z, c, { w: 14, h: 9, sy: .9, glow: .25 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; rod(b, [x + Math.cos(a) * r * .8, y - r * .75, z + Math.sin(a) * r * .8], [x + Math.cos(a) * r * .8, y - r * .75 - .24, z + Math.sin(a) * r * .8], .012, '#e8c23a', 3); } rod(b, [x, y + r * .7, z], [x, 2.75, z], .004, '#d9d4c8', 3); };
/** a small painted figure on a seat, crown and halo, no features */
const murti = (b, x, y, z, i, s = 1) => { const c = ['#c4303a', '#e0661a', '#d81f7a', '#2f8a5a'][i % 4]; b.cyl(.07 * s, .06 * s, .035 * s, x, y, z, ['#e8a0b0', '#e0b02a'][i % 2], { seg: 8 }); b.cyl(.058 * s, .03 * s, .09 * s, x, y + .035 * s, z, c, { seg: 7 }); ball(b, .026 * s, x, y + .148 * s, z, i % 2 ? '#e8b08a' : '#e89a7a'); b.cyl(.024 * s, .006 * s, .045 * s, x, y + .165 * s, z, '#e0b02a', { seg: 6 }); b.cyl(.06 * s, .06 * s, .008, x, y + .14 * s, z - .03 * s, '#e8c23a', { seg: 12, rx: Math.PI / 2 }); };
function tent(b, sign) {
  b.framed = true; const W = 4.6, F = 1.5, B = -1.1, w = W / 2; for (const x of [-w, 0, w]) for (const [z, h] of [[F, 2.75], [B, 2.35]]) if (x || z === B) rod(b, [x, 0, z], [x, h, z], .035, '#a98a5a', 6); for (const z of [F, -.1, B]) rod(b, [-w - .1, z === F ? 2.75 : z === B ? 2.35 : 2.95, z], [w + .1, z === F ? 2.75 : z === B ? 2.35 : 2.95, z], .032, '#a98a5a', 6);
  b.of('cloth', () => { const Y = [[F + .25, 2.68], [-.1, 2.98], [B - .05, 2.36]]; for (let i = 0; i < 2; i++) both(b, [[-w - .1, Y[i][1], Y[i][0]], [w + .1, Y[i][1], Y[i][0]], [w + .1, Y[i + 1][1], Y[i + 1][0]], [-w - .1, Y[i + 1][1], Y[i + 1][0]]], i ? '#e6dcc4' : '#e0c03a'); both(b, [[-w, 0, B], [w, 0, B], [w, 2.36, B], [-w, 2.36, B]], '#efe9dc'); for (const s of [-1, 1]) both(b, [[s * w, 0, B], [s * w, 0, .2], [s * w, 2.9, -.1], [s * w, 2.36, B]], s > 0 ? '#7fc23a' : '#efe9dc'); for (let i = 0; i < 12; i++) both(b, [[-w + i * W / 12, 2.7, F + .26], [-w + (i + 1) * W / 12, 2.7, F + .26], [-w + (i + .5) * W / 12, 2.46, F + .27], [-w + (i + .5) * W / 12, 2.46, F + .27]], ['#c4242a', '#e0b02a'][i % 2]); });
  sign('utsav', 0, 2.78, F + .3, 2.6, 0, .46); b.box(2.7, .5, .04, 0, 2.76, F + .25, '#7d1a1f');
  // red torans across the back, yellow and orange garlands, pink and white strings, tassels and discs from the roof
  for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) { const x = -1.35 + i * .3, y = 2 - r * .2; b.box(.29, .05, .015, x, y, B + .05, '#b3202a'); b.cyl(.05, .05, .012, x, y - .06, B + .055, i % 2 ? '#e0b02a' : '#c4303a', { seg: 8, rx: Math.PI / 2 }); } for (let i = 0; i < 9; i++) garland(b, .95 + i * .15, .75, 2.2, B + .1, [['#e8c21a', '#e8701a'], ['#e8c21a', '#f0d84a'], ['#e8701a', '#c4303a']][i % 3]); for (let i = 0; i < 6; i++) garland(b, w - .06, .9 + (i % 2) * .2, 2.55, -.95 + i * .2, [['#d86ab0', '#f0c0dc'], ['#f4f1ea', '#d9ced8'], ['#3f9a4a', '#5fb85a']][i % 3]);
  for (let i = 0; i < 11; i++) chakra(b, -2 + i * .4 + (hash(i) - .5) * .1, 2.12 + hash(i * 3) * .2, .1 + (hash(i * 7) - .5) * 1.5, .1 + hash(i * 5) * .05, ['#c4303a', '#e0661a', '#8a1f5a', '#e0b02a'][i % 4], i); for (let i = 0; i < 26; i++) { const x = -2.15 + hash(i) * 4.3, z = -1.2 + hash(i * 3) * 2.4, y = 2.05 + hash(i * 5) * .4; rod(b, [x, y, z], [x, 2.75, z], .003, '#d9d4c8', 3); tassel(b, x, y, z, ['#e0b02a', '#c4303a', '#f4f1ea', '#3f9a4a', '#d81f7a'][i % 5], .2); }
  lantern(b, 1.55, 2.2, F + .05, .23, '#2f9fd0'); lantern(b, 2.1, 2.25, F + .1, .25, '#e8c8a0'); lantern(b, 1.95, 1.7, F + .05, .16, '#c4203a', 1); lantern(b, -2.15, 2.2, F + .05, .2, '#e8408a'); garland(b, w + .02, .6, 2.6, F - .02, ['#e8c21a', '#e8408a', '#c4303a']); garland(b, -w - .02, .6, 2.6, F - .02, ['#e8c21a', '#e8701a']); ball(b, .07, -.7, 2.3, .4, '#fffbe8', { glow: 1, w: 10, h: 8 }); b.cyl(.03, .03, .1, -.7, 2.35, .4, '#e9e4d8', { seg: 7 });
  // steps with small figures on the left, the counter with baskets in front, a wooden bench at the right
  b.of('cloth', () => { for (let i = 0; i < 4; i++) b.box(1.5, .5 + i * .28, .34, -1.5, 0, .55 - i * .34, i % 2 ? '#e9d9a8' : '#efe2b8'); b.box(2.3, .72, .75, .75, 0, .95, '#e9c23a'); b.box(2.34, .03, .8, .75, .72, .95, '#f0e6d0'); }); for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { if ((i + r) % 5 === 4) { b.box(.2, .14, .05, -2.1 + i * .152, .52 + r * .28, .58 - r * .34, '#2f8a4a'); continue; } murti(b, -2.14 + i * .16, .505 + r * .28, .56 - r * .34, i + r, .9); }
  [[-.1, .9, '#b3202a'], [.45, 1.05, '#2f9a6a'], [1, .9, '#3f9fc0'], [1.55, 1, '#2f9a5a']].forEach(([x, z, c], q) => { basket(b, x, .75, z, .44, .36, c); for (let i = 0; i < 26; i++) { const X = x + (hash(i + q * 9) - .5) * .36, Z = z + (hash(i * 3 + q) - .5) * .28; if (q === 2) ball(b, .016, X, .8 + hash(i * 5) * .04, Z, i % 2 ? '#d9d4c0' : '#26241f', { w: 4, h: 3 }); else b.cyl(.026, .026, .014, X, .79 + hash(i * 5) * .05, Z, ['#e0b02a', '#c4303a', '#e8701a', '#d81f7a'][i % 4], { seg: 6, rx: hash(i) }); } });
  b.of('wood', () => { b.box(.9, .04, .36, 2.95, .46, 1, '#4a2f20'); for (const s of [-1, 1]) for (const t of [-1, 1]) b.box(.045, .46, .045, 2.95 + s * .4, 0, 1 + t * .14, '#3a2418'); });
}
/* ---------- figures of Lakshmi and Ganesh in rows on long white steps ---------- */
function steps(b) {
  const N = 6; b.of('cloth', () => { for (let i = 0; i < N; i++) b.box(5, .42 + i * .3, .36, 0, 0, .9 - i * .36, i % 2 ? '#e6e9ee' : '#eef0f4'); both(b, [[-2.6, 0, -1.3], [2.6, 0, -1.3], [2.6, 2.7, -1.3], [-2.6, 2.7, -1.3]], '#5a7fb0'); both(b, [[-2.7, 2.62, .5], [2.7, 2.62, .5], [2.7, 2.78, -1.35], [-2.7, 2.78, -1.35]], '#8fb0d0'); }); for (const x of [-2.6, 2.6]) for (const z of [-1.3, .5]) rod(b, [x, 0, z], [x, 2.72, z], .03, '#a98a5a', 6);
  for (let r = 0; r < N; r++) for (let i = 0; i < 24; i++) { const x = -2.38 + i * .207, y = .425 + r * .3, z = .9 - r * .36; if (r < 2 && i % 2) continue; if (r < 2) { b.box(.3, .2, .02, x + .1, y, z - .1, '#e8dfc8'); b.box(.34, .02, .16, x + .1, y, z, '#f0c8c0'); murti(b, x + .03, y + .02, z, i, .85); murti(b, x + .17, y + .02, z, i + 1, .85); } else murti(b, x, y, z, i * 3 + r, 1.15 + (r % 2) * .15); }
  for (let i = 0; i < 9; i++) garland(b, -2.5 + i * .625, 2.25, 2.62, .5, [['#e8c21a', '#e8701a'], ['#c4303a', '#e8c21a']][i % 2]);
}
table.solids = [[0, 0, 1.3, 5.4, 1], [-.95, 1, .5, 1.6, .4]]; table.clear = [[-.2, 0, 2, 5.8]]; table.r = 4;
tent.solids = [[-1.5, 0, 1.5, 1.5, 1.4], [.75, .95, 2.3, .75, .9], [0, -1.1, 4.6, .15, 2.4], [2.3, -.45, .12, 1.3, 2.6], [-2.3, -.45, .12, 1.3, 2.6], [2.95, 1, .9, .36, .5]]; tent.clear = [[.2, 0, 6, 3.6]]; tent.r = 5;
steps.solids = [[0, -.1, 5, 2.4, 2.4]]; steps.clear = [[0, 0, 5.6, 3]]; steps.r = 5;

export const FIXED = [['diyamez', table, 627.3, 281.6, -2.85, 4], ['sajawat', tent, 636.7, 288, -1.28, 5], ['murti', steps, 641.3, 300.4, -1.28, 5]];
export const LIFE = {
  diyamez: () => crew('diyamez', add => { add(-.1, 3.1, Math.PI, { look: man() }); add(-.92, -.6, Math.PI / 2, { look: lady(), move: { k: 'buy', every: 8 } }); add(-.92, -1.3, Math.PI / 2 + .3, { look: lady() }); add(.92, 1.3, -Math.PI / 2, { look: lady(), move: { k: 'arm', every: 5 } }); }),
  sajawat: () => crew('sajawat', add => { add(.5, 0, 0, { look: man({ shirt: '#a9b0a0' }), move: { k: 'arm', every: 6 } }); add(1.6, 1.8, Math.PI, { look: lady() }); add(-.8, 1.8, Math.PI - .5, { look: lady() }); }),
  murti: () => crew('murti', add => { add(-1.4, 1.7, Math.PI - .2, { look: man({ shirt: '#eceff0' }) }); add(-.7, 1.75, Math.PI, { look: man({ shirt: '#26282b' }), move: { k: 'examine', every: 9 } }); add(2.2, 1.6, -.4, { look: man() }); }),
};
const back = k => at(k, 0, 0).h + Math.PI;
export function spots(spot, eat, { heal, once }) {
  const buy = (k, x, z, face, label, cost, text) => spot({ ...at(k, x, z), r: 1.6, label: `${label}, ₹${cost}`, run() { if (G.money < cost) return say(`You need ₹${cost}`); G.money -= cost; act('buy', { face, partner: 'sell', at: 3.2, run() { if (once(k + 'buy', 200)) heal(10); say(text); } }); } });
  buy('diyamez', 1.35, 1.9, at('diyamez', 0, 0).h - Math.PI / 2, 'A dozen clay lamps', 10, 'Twelve lamps, wrapped in newspaper so that they do not break.');
  buy('sajawat', .2, 1.9, back('sajawat'), 'Garland for the door', 40, 'Orange and yellow, with small bells. For the front door.');
  buy('murti', .4, 1.75, back('murti'), 'Lakshmi and Ganesh for home', 50, 'You choose a small pair. It goes into a box with straw.');
}
