// The road from Ghosiyana to the cremation ground Mukti Dham, and the transformers that stand at the edge of the roads. After reports and photographs of February 2026 (660 m rebuilt in concrete, 3.5 m
// before, 8.5 m now with the interlocking bricks on both sides; brick walls at the bridge, an older concrete bridge on piers next to it, a zebra crossing, an arch with a yellow board, trucks and building
// stuff at the roadside, a table board of a medical store) and of September 2026 (transformer between two iron posts with green cables and white fuse boards, a spare one on a trailer; the report names
// Ghosiyana Road, Shahpura Kothi and the crossing in Hidayat Nagar). Where on the road each thing stands is a guess. Local metres; on plots +z towards the street, on the road itself +z along it.
import { act } from './acts.js';
import { rod } from './chowks.js';
import { crown, leafyTree } from './trees.js';
import { scrap } from './khulenale.js';
import { stone } from './kachcha.js';
import { at, crew, man, lady, sit, walker } from './jagah.js';
import { hash, pick, TAU } from './util.js';
import { G } from './sim.js';
import { inWater } from './world.js';
const GREEN = '#1f9a86', IRON = '#54382e', BR = '#9c4a34';
const cable = (b, p, q, sag, r, c, n = 7) => { let a = p; for (let i = 1; i <= n; i++) { const t = i / n, e = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - Math.sin(t * Math.PI) * sag, p[2] + (q[2] - p[2]) * t]; rod(b, a, e, r, c, 4); a = e; } };
/** the transformer itself with its cooling ribs, foot at y */
function tank(b, x, y, z, c = '#6f767a') { b.of('metal', () => { b.box(1.05, 1.05, .6, x, y, z, c); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) b.box(.035, .85, .16, x - .46 + i * .115, y + .08, z + s * .38, c); b.box(1.15, .06, .7, x, y + 1.05, z, c); b.geo(new b.THREE.CylinderGeometry(.16, .16, .7, 10), c, { x: x + .1, y: y + 1.45, z: z - .1, rz: Math.PI / 2 }); }); for (const u of [-.32, 0, .32]) for (let j = 0; j < 3; j++) b.cyl(.06, .045, .06, x + u, y + 1.11 + j * .07, z + .18, '#5b2f26', { seg: 7 }); }
/** white board with rows of fuses */
const fuses = (b, x, y, z, ry = 0) => b.at2(x, y, z, ry, () => { b.box(.5, 1.05, .05, 0, 0, 0, '#d8dcda'); for (let i = 0; i < 12; i++) b.box(.09, .16, .05, -.15 + i % 3 * .15, .1 + (i / 3 | 0) * .24, .045, i % 4 ? '#f2f3ef' : '#a9aeb0'); });
export function hpole(b) {
  b.framed = true; b.of('soil', () => b.box(4.2, .05, 2.6, 0, 0, 0, '#75684f')); for (const s of [-1, 1]) { rod(b, [s * .95, 0, -.1], [s * .93, 7.8, -.1], .085, IRON, 7); b.box(.4, .3, .4, s * .95, 0, -.1, '#9b9486'); }
  for (const [y, w] of [[7.7, 2.7], [6.7, 2.2], [5.3, 2.1], [1.05, 2.1]]) for (const s of [-1, 1]) b.box(w, .1, .05, 0, y, -.1 + s * .11, IRON); for (const u of [-1.2, 0, 1.2]) { b.cyl(.05, .07, .22, u, 7.8, -.1, '#7a4030', { seg: 7 }); cable(b, [u, 8, -.1], [u * .3, 2.6, -.05], -.1, .012, '#26282a', 6); } for (const u of [-.8, 0, .8]) { b.cyl(.035, .035, .5, u, 6.1, .06, '#e6e2d8', { seg: 6 }); b.box(.05, .1, .14, u, 6.55, .06, '#8d9498'); }
  tank(b, 0, 1.15, -.1); b.box(1.5, .06, .8, 0, 1.09, -.1, IRON); fuses(b, .72, .35, .42, .1); fuses(b, 1.2, .3, .38, -.1); b.box(.6, .8, .4, -.98, 2.9, .12, '#2f3234'); b.box(.1, .5, .3, .95, 5.4, .1, '#6d7478');
  for (let i = 0; i < 6; i++) { const u = -.86 + hash(i * 3) * .16, w = .02 + hash(i * 5) * .08, y = 7.4 - hash(i) * 1.6; let q = [u, y, w]; for (let j = 1; j < 6; j++) { const n = [u + (hash(i * 7 + j) - .5) * .12, y + (2.5 - y) * j / 5, w + (hash(i + j * 5) - .5) * .08]; rod(b, q, n, .024, GREEN, 4); q = n; } cable(b, q, [-.32 + i * .13, 2.3, .1], .5 + hash(i) * .7, .024, GREEN, 8); } for (let k = 0; k < 4; k++) { let p = null; for (let i = 0; i <= 12; i++) { const t = i / 12 * TAU, q = [-.6 + k * .3 + Math.cos(t) * (.36 + k * .05), 1.2 + Math.sin(t) * .52, .52 + k * .03]; if (p) rod(b, p, q, .022, GREEN, 4); p = q; } }
  // a cage that somebody made of angle iron and wire, and what grows in it
  for (const x of [-1.75, 0, 1.75]) b.box(.05, 1.35, .05, x, 0, .95, '#b98a2f'); for (const x of [-1.75, 1.75]) b.box(.05, 1.35, .05, x, 0, -.95, '#b98a2f'); for (const y of [.12, .72, 1.3]) { b.box(3.5, .035, .035, 0, y, .95, '#b98a2f'); for (const x of [-1.75, 1.75]) b.box(.035, .035, 1.9, x, y, 0, '#b98a2f'); } for (let i = 0; i < 24; i++) { rod(b, [-1.7 + i * .145, .12, .95], [-1.7 + i * .145, 1.3, .95], .005, '#8a7a4a', 3); if (i < 9) rod(b, [-1.72, .16 + i * .13, .95], [1.72, .16 + i * .13, .95], .005, '#8a7a4a', 3); }
  for (let i = 0; i < 34; i++) { const x = (hash(i * 1.7) - .5) * 4, z = (hash(i * 2.9) - .5) * 2.3, h = .25 + hash(i * 5) * .5; for (const e of [0, 1.6]) b.tri([x - .09 * Math.cos(e), .04, z - .09 * Math.sin(e)], [x + .09 * Math.cos(e), .04, z + .09 * Math.sin(e)], [x + hash(i) * .2, h, z], ['#4f7a35', '#3f6a2c', '#6a8a40'][i % 3]); } crown(b, 1.2, .35, -.5, .5, .5, 1, 5, .7, 9); for (let i = 0; i < 12; i++) scrap(b, (hash(i * 3) - .5) * 4, .06, .3 + hash(i * 7), i + 900);
}
hpole.solids = [[0, 0, 3.6, 2, 2.4], [-.95, -.1, .2, .2, 8], [.95, -.1, .2, .2, 8]]; hpole.r = 4; hpole.bare = true;
/** a spare transformer in a cage on a trailer, brought when the fixed one has burnt */
export function trolley(b) {
  b.framed = true; const R = '#5e2a24'; b.of('metal', () => { for (const s of [-1, 1]) { b.box(.1, .14, 3.3, s * .8, .78, 0, R); for (const z of [-1.55, 0, 1.55]) b.box(.07, 2.3, .07, s * .82, .9, z, R); for (const y of [1.6, 3.15]) b.box(.06, .07, 3.2, s * .82, y, 0, R); } for (const z of [-1.55, 1.55]) for (const y of [.86, 2, 3.15]) b.box(1.7, .07, .07, 0, y, z, R); b.box(1.7, .06, 3.2, 0, .9, 0, '#6d3a30'); b.box(1.8, .05, 3.4, 0, 3.22, 0, '#5a4038'); b.box(.08, .08, 1.4, 0, .75, 2.3, R); });
  for (const s of [-1, 1]) for (const z of [-.5, .5]) { b.geo(new b.THREE.CylinderGeometry(.4, .4, .2, 14), '#1d1d1f', { x: s * .95, y: .4, z, rz: Math.PI / 2 }); b.geo(new b.THREE.CylinderGeometry(.18, .18, .22, 9), '#8d9498', { x: s * .95, y: .4, z, rz: Math.PI / 2 }); } b.box(.1, .75, .1, 0, 0, 2.9, R);
  b.at2(0, 0, 0, Math.PI / 2, () => tank(b, 0, .96, 0, '#4f565a')); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) rod(b, [s * .84, .98, -1.5 + i * .75], [s * .84, 3.1, -1.5 + i * .75], .012, R, 4); for (let i = 0; i < 5; i++) cable(b, [.2 + i * .1, 2.1, .3], [1.5 + i * .2, .06, 1.2 + i * .1], -.2, .024, GREEN, 7); b.box(.3, .2, .02, -.86, 1.9, .8, '#e8c62e', { ry: Math.PI / 2 });
}
trolley.solids = [[0, .4, 2, 3.8, 3.2]]; trolley.r = 4; trolley.bare = true;
/** the arch over the beginning of the concrete, zebra crossing before it; +z runs to the river */
export function ghatdwar(b, sign) {
  b.framed = true; for (const s of [-1, 1]) { for (const z of [-.3, .3]) b.of('metal', () => b.cyl(.07, .07, 6.6, s * 4.85, 0, z, '#7d8488', { seg: 7 })); for (let i = 0; i < 9; i++) rod(b, [s * 4.85, .3 + i * .7, i % 2 ? .3 : -.3], [s * 4.85, 1 + i * .7, i % 2 ? -.3 : .3], .025, '#7d8488', 4); b.of('cement', () => b.box(.8, .35, 1.1, s * 4.85, 0, 0, '#aaa294')); }
  b.box(9.9, 1.35, .14, 0, 5.1, 0, '#e3b31f', { bottom: true }); for (const [z, h] of [[.08, 0], [-.08, Math.PI]]) sign.goods('ghat', 0, 5.13, z, 9.7, 1.28, h, { cut: [.72, .995] }); b.of('metal', () => { for (const y of [5.02, 6.5]) for (const z of [-.3, .3]) b.box(9.8, .07, .07, 0, y, z, '#7d8488', { bottom: true }); });
  for (let i = 0; i < 5; i++) { const x = -2.1 + i * 1.05; b.quad([x - .27, .078, -4], [x + .27, .078, -4], [x + .27, .078, -7], [x - .27, .078, -7], '#d9d5c8'); } for (const s of [-1, 1]) for (let j = 0; j < 10; j++) if (hash(j + s) > .12) b.quad([s * 2.6 - .06, .078, 12 - j * 3], [s * 2.6 + .06, .078, 12 - j * 3], [s * 2.6 + .06, .078, 9.2 - j * 3], [s * 2.6 - .06, .078, 9.2 - j * 3], '#e2ded2');
  // board of a medical store on legs, a small tree, sand, bricks and rubble of the works at the side
  b.at2(5.3, 0, -5.2, Math.PI - .35, () => { for (const s of [-1, 1]) { b.box(.05, 1.7, .05, s * .55, 0, 0, '#2b2d30'); rod(b, [s * .55, 1.3, 0], [s * .55, 0, -.6], .02, '#2b2d30', 4); } b.box(1.14, 1.2, .04, 0, .45, .02, '#2a56b8'); sign.goods('ghat', 0, .47, .05, 1.1, 1.16, 0, { cut: [0, .34], part: [0, .36] }); }); leafyTree(b, 6.4, 0, -2.2, 2.6, 1.3, 1, 4, .8); b.of('brick', () => { for (let i = 0; i < 40; i++) b.box(.23, .1, .11, 6 + (i % 5) * .24, (i / 10 | 0) * .1, 3 + (i / 5 | 0) % 2 * .12, [BR, '#a9563c', '#8f4230'][i % 3], { ry: hash(i) * .1 }); }); for (let i = 0; i < 70; i++) { const s = i % 3 ? 1 : -1; stone(b, s * (5 + hash(i * 1.3) * 1.8), .02, -9 + hash(i * 2.7) * 19, .05 + hash(i * 3.9) * .13, i, ['#a59c8c', '#8d8576', '#b0a797']); }
  b.of('soil', () => b.geo(new b.THREE.SphereGeometry(1, 12, 6, 0, TAU, 0, Math.PI / 2), '#c2a878', { x: -6.6, y: 0, z: 5, sx: 1.7, sy: .7, sz: 1.3 }));
}
ghatdwar.solids = [[-4.85, 0, .7, 1, 6], [4.85, 0, .7, 1, 6], [5.3, -5.2, 1.1, .5, 1.6], [6.5, 3.1, 1.3, .5, .5], [6.4, -2.2, .4, .4, 3], [-6.6, 5, 2.4, 1.8, .6]]; ghatdwar.clear = [[-6.2, 0, 3, 12], [6.2, 0, 3, 14]]; ghatdwar.reach = 130;
/** the bridge: brick walls along the concrete, the earth bank, and the older bridge on piers beside it */
export function ulpul(b, sign) {
  b.framed = true; const L = 27; for (const s of [-1, 1]) { const x = s * 4.5; b.of('brick', () => b.box(.32, .72, L, x, 0, 0, BR)); b.of('cement', () => { b.box(.42, .09, L + .1, x, .72, 0, '#c4bbaa'); for (const z of [-L / 2, L / 2]) b.box(.62, 1.05, .62, x, 0, z, '#b9b0a0'); }); b.of('brick', () => { for (const z of [-L / 2, L / 2]) b.box(.56, .9, .56, x, .02, z, '#a9543c'); }); b.of('cement', () => b.box(.7, .1, L, s * 4.9, 0, 0, '#aaa294')); }
  // cracks between the slabs, dust along the walls
  for (let i = 0; i < 7; i++) b.box(5.4, .006, .035, 0, .073, -12 + i * 4, '#6f6a60'); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) b.of('soil', () => b.box(.3 + hash(i + s) * .3, .012, 2.6, s * 4.1, .06, -12 + i * 3, '#a8987a'));
  // the older bridge: a worn slab on round-nosed piers with a low rail, earth ramps to it
  const X = 15.5, C = '#8d877b'; b.of('cement', () => { b.box(5.2, .5, 19, X, 1.15, 0, C, { bottom: true }); for (const s of [-1, 1]) { b.box(.25, .2, 19, X + s * 2.5, 1.65, 0, '#9b9588'); for (let i = 0; i < 9; i++) b.box(.2, .7, .2, X + s * 2.5, 1.65, -8.8 + i * 2.2, '#9b9588'); for (const y of [1.98, 2.3]) b.box(.1, .1, 19, X + s * 2.5, y, 0, '#a59e90'); } for (const z of [-5.4, 0, 5.4]) { b.box(4.6, 1.15, .7, X, 0, z, '#7a7468'); for (const s of [-1, 1]) b.cyl(.35, .35, 1.15, X + s * 2.3, 0, z, '#7a7468', { seg: 9 }); } });
  b.of('soil', () => { for (const s of [-1, 1]) { const z0 = s * 9.4, z1 = s * 17.5, q = [[X - 2.6, 1.62, z0], [X + 2.6, 1.62, z0], [X + 2.8, .02, z1], [X - 2.8, .02, z1]]; s > 0 ? b.quad(q[3], q[2], q[1], q[0], '#a18f70') : b.quad(...q, '#a18f70'); for (const e of [-1, 1]) { const A = [X + e * 2.6, 1.62, z0], B = [X + e * 2.8, .02, z1], D = [X + e * 3.9, .02, z0]; e * s > 0 ? b.tri(A, B, D, '#8f7f62') : b.tri(A, D, B, '#8f7f62'); } } });
  // the bank between the two: bare earth, stones, weeds, bags caught in them
  const wetAt = (x, z) => { const p = at('ulpul', x, z); return inWater(p.x, p.z); }, G2 = ['#5f7a35', '#6f7f42', '#4f7a35'];
  for (let i = 0; i < 150; i++) { const x = (i % 5 ? 1 : -1) * (5.4 + hash(i * 1.7) * 7), z = (hash(i * 2.3) - .5) * 28; if (Math.abs(x - 15.5) < 4 || wetAt(x, z)) continue; if (i % 2) stone(b, x, .02, z, .05 + hash(i * 3.1) * .14, i, ['#a59c8c', '#c9c1b0', '#8d8576']); else scrap(b, x, .03, z, i + 500); }
  for (let i = 0; i < 420; i++) { const x = (i % 4 ? 1 : -1) * (5.2 + hash(i * 1.3) * 8), z = (hash(i * 2.9) - .5) * 30; if (Math.abs(x - 15.5) < 3.4 || wetAt(x, z) && hash(i) < .8) continue; const h = .18 + hash(i * 7) * .42; for (const e of [0, 1.6]) b.tri([x - .06 * Math.cos(e), .02, z - .06 * Math.sin(e)], [x + .06 * Math.cos(e), .02, z + .06 * Math.sin(e)], [x + (hash(i) - .5) * .3, h, z + .1], G2[i % 3]); }
  // water hyacinth that has collected between the bridges
  for (let i = 0; i < 90; i++) { const k = i % 5, x = [7, 9.6, 11.2, -7, -9][k] + (hash(i * 2.1) - .5) * 2.4, z = [-2, 3.4, -4.5, 1.5, -3][k] + (hash(i * 1.1) - .5) * 2.2; if (wetAt(x, z)) crown(b, x, .07, z, .17 + hash(i) * .1, .12, 1, i, .75, 5); }
}
ulpul.solids = [[-4.5, 0, .4, 27.6, .85], [4.5, 0, .4, 27.6, .85], [15.5, 0, 5.4, 34, 2.4]]; ulpul.clear = [[9, 0, 20, 30], [-6.5, 0, 4, 28]]; ulpul.reach = 130;
/** the stone of the opening on its orange cloth, and the man who weighs wood for the pyres */
export function patthar(b, sign) {
  b.framed = true; b.of('cloth', () => { b.box(1.5, .95, .5, 0, 0, 0, '#e8641c'); for (let i = 0; i < 7; i++) b.box(.05, .95, .03, -.68 + i * .22, 0, .26, '#c94f12'); }); b.box(1.36, .95, .08, 0, .98, 0, '#17181a'); sign.goods('ghat', 0, 1, .05, 1.3, .9, 0, { cut: [.36, .7] }); for (let i = 0; i < 34; i++) { const t = i / 33, x = -.74 + t * 1.48, y = .92 - Math.sin(t * Math.PI) * .42; b.geo(new b.THREE.SphereGeometry(.05, 6, 4), i % 3 ? '#f0a21c' : '#e8641c', { x, y, z: .3 }); } for (const s of [-1, 1]) for (let i = 0; i < 10; i++) b.geo(new b.THREE.SphereGeometry(.045, 6, 4), i % 3 ? '#f0a21c' : '#e8641c', { x: s * .74, y: .95 + i * .1, z: .08 });
  b.at2(4.6, 0, .2, 0, () => { b.of('wood', () => { for (let i = 0; i < 46; i++) { const r = i < 16 ? 0 : i < 30 ? 1 : i < 40 ? 2 : 3, n = [16, 14, 10, 6][r], j = i - [0, 16, 30, 40][r]; b.geo(new b.THREE.CylinderGeometry(.08 + hash(i) * .05, .09 + hash(i) * .05, 1.7 + hash(i * 3) * .4, 6), ['#6d4d33', '#7d5a3a', '#5a3f2a'][i % 3], { x: (j - n / 2) * .2, y: .1 + r * .19, z: -.9 + hash(i * 5) * .15, rx: Math.PI / 2 }); } });
    b.of('metal', () => { b.box(.06, 1.7, .06, 1, 0, .7, '#5a6064'); b.box(1.3, .05, .05, 1, 1.65, .7, '#5a6064'); for (const s of [-1, 1]) { for (const e of [-.2, .2]) rod(b, [1 + s * .62, 1.65, .7], [1 + s * .62 + e, .55, .7], .008, '#5a6064', 3); b.box(.5, .03, .42, 1 + s * .62, .53, .7, '#7d8488'); } }); b.box(.3, .22, .22, 1.62, .56, .7, '#3a3c3e'); });
}
patthar.solids = [[0, 0, 1.5, .5, 1.9], [4.6, -.8, 3.3, 1.9, .9], [5.6, .9, 1.7, .5, 1.7]]; patthar.clear = [[2.6, 0, 8, 3.2]]; patthar.r = 7; patthar.bare = true;

export const FIXED = [['ghatdwar', ghatdwar, 1035, -1488.2, 2.549, 8], ['ulpul', ulpul, 1400.3, -1949, -2.847, 20]];
export const PLOTS = [['patthar', patthar, 1392.5, -1905, 1.9], ['hpole1', hpole, 1106, -1580, 2], ['trolley', trolley, 1124, -613, 2], ['hpole2', hpole, 1132, -615, 2], ['hpole3', hpole, 1505, -962, .8]];
export const PARKED = [['bike', 'ulpul', 3.6, -7, .3], ['bike', 'ulpul', 3.6, -5.8, .25], ['bullet', 'ulpul', 3.6, -4.6, .35], ['sedan', 'ulpul', -3.4, 4.5, Math.PI], ['truck', 'ghatdwar', 7.6, 9.5, Math.PI], ['bike', 'patthar', -2.6, .3, .5]];
export const LIFE = {
  patthar: () => crew('patthar', add => { add(6, -.1, 0, { look: man({ kind: 0 }), move: { k: 'lower', every: 9 } }); for (const [x, z, h] of [[-1.7, 1.6, .5], [-.9, 2.1, 2.6], [.2, 2.2, Math.PI]]) add(x, z, h, { look: man({ kind: 2, shirt: '#efece4', pant: '#efece4' }), move: { k: x < -1 ? 'talk1' : 'examine', every: 12, o: x } }); }),
  ulpul: () => crew('ulpul', add => { add(4.4, 8, -1.57, { ...sit({ look: man() }), lift: .1 }); add(-4.1, -8.5, 1.4, { look: man(), move: { k: 'talk1', every: 8 } }); add(-3.6, -7.7, -2.2, { look: man() }); add(3.5, -14, 0, { ...walker('ulpul', 3.5, -14, 3.6, 12), look: lady() }); }),
  ghatdwar: () => crew('ghatdwar', add => { add(6.6, 5.2, -.6, { look: man({ kind: 0 }), move: { k: 'lift', every: 8 } }); add(4, 12, 0, { ...walker('ghatdwar', 4, 12, 3.9, -10), look: man() }); }),
};
const say = t => G.hooks.toast(t), back = k => at(k, 0, 0).h + Math.PI;
export function spots(spot, eat, { pay, once, loaded }) {
  spot({ ...at('patthar', 0, 1.2), r: 1.6, label: 'Read the stone of the new road', run() { act('examine', { face: back('patthar'), at: 3, len: 4.4, say: pick(['Six hundred and sixty metres of concrete to the last stop of everybody. It used to be potholes.', 'Opened in February 2026. The marigolds are changed more often than the lamps.']) }); } });
  spot({ ...at('patthar', 4.6, 1.5), r: 1.6, label: 'Stack logs for the wood seller, ₹40', when: () => !loaded(), run() { act('lift', { face: back('patthar'), at: 2.4, run() { if (!once('patthar', 80)) return say('"Enough. Sit for a while, son."'); pay(40); say('Mango wood, dry and heavy. Nobody here talks loudly. ₹40.'); } }); } });
  spot({ ...at('ulpul', 3.5, 5), r: 1.8, label: 'Look at the river from the bridge', run() { act('examine', { face: at('ulpul', 0, 0).h + Math.PI / 2, at: 3, len: 5, say: pick(['The Ul, brown and slow. The old bridge next to you has seen worse roads than this one.', 'Smoke behind the trees, buffaloes in the water, somebody\'s temple bell.']) }); } });
}
