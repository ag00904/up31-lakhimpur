// The crossings of the bazaar after news photographs of 2026: the fruit sellers under the overbridge at Hiralal Dharamshala (August; the town calls it a no-vending zone),
// the road from Arya Kanya Chauraha to Baksa Market with its paving blocks taken up and thrown in a long heap (November), and the two rows of new street lamps, twenty
// metres apart, that the town ordered for Main Road and the road to Sankata Devi (reports of June and October). The front of Arya Kanya college is drawn as the long yellow
// house with small windows that stands beside that road in the photograph; that it is the college, its gate and its yard are guesses. Local metres, +z towards the street.
import * as THREE from 'three';
import { G } from './sim.js';
import { act } from './acts.js';
import { rod } from './chowks.js';
import { at, crew, walker, man, lady } from './jagah.js';
import { leafyTree } from './trees.js';
import { hash, pick, TAU } from './util.js';
import { sandook, strip } from './guru.js';
import { PLOTS as AT_GGIC, LIFE as GGIC_LIFE, PARKED as GGIC_PARKED } from './ggic.js';
import { PLOTS as AT_BEHJAM, LIFE as BEHJAM_LIFE, PARKED as BEHJAM_PARKED, spots as behjamSpots } from './behjam.js';
import { PLOTS as AT_JAILROAD, LIFE as JAILROAD_LIFE, PARKED as JAILROAD_PARKED, spots as jailroadSpots } from './jailroad.js';
import { FIXED as COLLEGE, LIFE as GICOL_LIFE, PARKED as GICOL_PARKED, spots as gicolSpots } from './gicol.js';
import { PLOTS as AT_DRAINS, LIFE as DRAIN_LIFE, PARKED as DRAIN_PARKED, spots as drainSpots } from './khulenale.js';
import { PLOTS as AT_NEW, LIFE as NEW_LIFE, PARKED as NEW_PARKED, spots as newSpots } from './kachcha.js';
import { FIXED as GHAT, PLOTS as AT_GHAT, LIFE as GHAT_LIFE, PARKED as GHAT_PARKED, spots as ghatSpots } from './ghatroad.js';
import { PLOTS as AT_BHEED, LIFE as BHEED_LIFE, spots as bheedSpots } from './bheed.js';
import { PLOTS as AT_JAKET, LIFE as JAKET_LIFE, spots as jaketSpots } from './jaket.js';
import { FIXED as SHELTER, LIFE as SHELTER_LIFE, spots as shelterSpots } from './basera.js';
import { FIXED as YARD, LIFE as YARD_LIFE, PARKED as YARD_PARKED, spots as yardSpots } from './aangan.js';
import { FIXED as AT_STATION, LIFE as STATION_LIFE, PARKED as STATION_PARKED, spots as stationSpots } from './steshan.js';
import { PLOTS as AT_LRP, FIXED as MALL, LIFE as LRP_LIFE, PARKED as LRP_PARKED, spots as lrpSpots } from './lrproad.js';
const say = t => G.hooks.toast(t);
const ball = (b, r, x, y, z, c, o = {}) => b.geo(new THREE.SphereGeometry(r, 7, 5), c, { x, y, z, smooth: true, ...o });
/** fruit in rows, one row behind and above the other */
const pile = (b, x, y, z, w, d, r, cols, rise = .05, seed = 0) => { const n = Math.max(1, Math.round(w / (r * 2))), m = Math.max(1, Math.round(d / (r * 1.8))); for (let j = 0; j < m; j++) for (let i = 0; i < n - j % 2; i++) ball(b, r, x - w / 2 + r + i * 2 * r + (j % 2) * r, y + r * .8 + j * rise, z + d / 2 - r - j * r * 1.8, cols[(hash(i * 3 + j * 7 + seed) * cols.length) | 0]); };
/** a hand of bananas: curved fingers from one stem */
const hand = (b, x, y, z, ry, c = '#e8c23a') => b.at2(x, y, z, ry, () => { for (let i = 0; i < 7; i++) { const a = -.75 + i * .25; let p = [0, .16, -.02]; for (let k = 1; k <= 3; k++) { const t = k / 3, q = [Math.sin(a) * .17 * t, .16 - .14 * t * t, .02 + .13 * t + (i % 2) * .02]; rod(b, p, q, .023 - k * .003, k === 3 ? '#8f9a3a' : c, 5); p = q; } } b.box(.04, .05, .04, 0, .15, -.03, '#6b5a2a'); });
const crate = (b, x, y, z, w, d, h, c) => { for (const s of [-1, 1]) { b.box(w, h, .03, x, y, z + s * d / 2, c); b.box(.03, h, d, x + s * w / 2, y, z, c); } for (let i = 1; i < 4; i++) b.box(w + .01, .015, d + .02, x, y + h * i / 4, z, '#0f3d2a', { bottom: true }); b.box(w, .02, d, x, y, z, c); };

/* ---------- the fruit sellers under the bridge ---------- */
export function phal(b, sign) {
  b.framed = true; const GR = '#1f7a4a', OR = ['#e8851a', '#f09a2a', '#e07a12'], AP = ['#a8202c', '#b8323a', '#8f1a28'], PO = ['#b3283a', '#c4504a', '#a83248'], PA = ['#e0962a', '#d98a1e', '#c9a03a']; b.of('soil', () => b.box(13.6, .03, 4, 0, .02, 0, '#8a7f70'));
  // three stalls: steps of boards and crates covered with fruit
  for (const [X, k] of [[-4.4, 0], [0, 1], [4.4, 2]]) b.at2(X, 0, 0, 0, () => b.sell(() => {
    b.of('wood', () => { b.box(3.7, .05, .62, 0, .48, .72, '#7d5a35', { bottom: true }); b.box(3.7, .05, .55, 0, .72, .16, '#7d5a35', { bottom: true }); b.box(3.7, .05, .5, 0, .96, -.36, '#7d5a35', { bottom: true }); for (const x of [-1.7, 0, 1.7]) for (const [z, h] of [[.9, .48], [.16, .72], [-.5, .96]]) b.box(.07, h, .07, x, 0, z, '#5a4027'); }); b.of('cloth', () => b.box(3.74, .4, .02, 0, .08, 1.02, ['#3a6b8a', '#8a4a3a', '#4f6b3a'][k]));
    const row = (z, y, d, list) => list.forEach((f, i) => { const w = 3.5 / list.length, x = -1.75 + (i + .5) * w; if (f === 'k') { for (let j = 0; j < 3; j++) hand(b, x - w * .28 + j * w * .28, y, z + (j % 2) * .1, (hash(i * 3 + j + X) - .5) * .8, j % 3 ? '#e8c23a' : '#d9b83a'); return; } if (f === 'g') { for (let j = 0; j < 46; j++) ball(b, .026, x + (hash(j + X) - .5) * w * .8, y + .05 + hash(j * 3) * .09, z + (hash(j * 7) - .5) * d * .7, ['#5a2a4a', '#6b3558', '#9dbb4a'][(i + k) % 3], {}); return; } pile(b, x, y, z, w * .94, d, f === 'p' ? .1 : .052, f === 'o' ? OR : f === 'a' ? AP : f === 'r' ? PO : f === 'w' ? ['#e9ece0', '#dfe6d2'] : PA, .035, i + X); });
    row(.72, .53, .54, [['a', 'k', 'r'], ['k', 'o', 'a', 'w'], ['p', 'k', 'g']][k]); row(.16, .77, .46, [['o', 'r', 'k', 'g'], ['r', 'k', 'w'], ['o', 'a', 'k']][k]); row(-.36, 1.01, .42, [['k', 'a', 'o'], ['o', 'k', 'r', 'k'], ['a', 'o', 'g', 'r']][k]);
    b.cyl(.012, .012, .5, 1.1, 1.05, .1, '#4a4f52', { seg: 5 }); b.box(.5, .02, .02, 1.1, 1.52, .1, '#8d9498'); for (const s of [-1, 1]) b.cyl(.13, .15, .035, 1.1 + s * .24, 1.2, .1, '#a9afb2', { seg: 10 });
    const C = ['#2f6fb0', '#d9d2c0', '#e0b02a'][k]; for (const x of [-1.8, 1.8]) rod(b, [x, 0, -1], [x, 2.7, -1], .028, '#a98a5a', 5); b.of('sheet', () => { b.quad([-1.95, 2.42, .8], [1.95, 2.36, .8], [1.95, 2.72, -1.1], [-1.95, 2.72, -1.1], C); b.quad([1.95, 2.35, .8], [-1.95, 2.41, .8], [-1.95, 2.71, -1.1], [1.95, 2.71, -1.1], C); }); for (const x of [-1.85, 1.85]) rod(b, [x, 0, 1.06], [x, 2.42, .78], .025, '#a98a5a', 5); b.cyl(.004, .004, .3, 0, 2.2, 0, '#17181a', { seg: 4 }); ball(b, .05, 0, 2.17, 0, '#fff6d8', { glow: 1 }); }, 3.8, 1.9, 1.25));
  // the papayas in straw on green crates, crates and boxes round about, orange flag and the tricolour
  for (const x of [6.5, 7.15]) crate(b, x, 0, 1.2, .6, .42, .3, GR), crate(b, x, .3, 1.2, .6, .42, .3, GR); for (let i = 0; i < 60; i++) { const a = hash(i) * TAU; rod(b, [6.82 + Math.cos(a) * .5, .66, 1.2 + Math.sin(a) * .25], [6.82 + Math.cos(a) * .8, .5 + hash(i * 3) * .1, 1.2 + Math.sin(a) * .42], .008, '#c9b98a', 3); } for (let i = 0; i < 8; i++) ball(b, .105, 6.42 + (i % 4) * .26, .74 + (i > 3 ? .16 : 0), 1.3 - (i > 3 ? .16 : 0), PA[i % 3], { sy: 1.45, sx: .95, rz: .2 });
  for (let i = 0; i < 6; i++) crate(b, -6.7 + (i % 2) * .1, .3 * (i % 3), .7 - (i / 3 | 0) * .5, .6, .42, .3, i % 3 ? GR : '#2a5688'); for (let i = 0; i < 5; i++) b.of('label', () => b.box(.5, .3, .36, -2.2 + (i % 2) * .1, (i % 3) * .3, 1.6 - (i / 3 | 0) * .5, '#b99a6b', { ry: (hash(i) - .5) * .3 }));
  rod(b, [7.5, 0, .9], [7.55, 3.3, .9], .03, '#b08a4a', 5); b.of('cloth', () => { let p = [7.55, 3.25, .9], q = [7.55, 2.1, .9]; for (let i = 1; i <= 5; i++) { const t = i / 5, P = [7.55 + t * .75, 3.25 - t * .95, .9 + Math.sin(i * 1.4) * .08], Q = [7.55 + t * .62, 2.1 - t * .3, .9 + Math.sin(i * 1.4 + .5) * .08]; b.quad(q, Q, P, p, '#e8701a'); b.quad(Q, q, p, P, '#e8701a'); p = P; q = Q; } }); rod(b, [-2.2, 1.6, -1], [-2.2, 3.1, -1], .014, '#d9d9d6', 4); for (const [y, c] of [[2.86, '#e8801c'], [2.72, '#f4f4f0'], [2.58, '#2f7a3a']]) b.quad([-2.2, y, -1], [-1.75, y - .03, -.94], [-1.75, y + .11, -.94], [-2.2, y + .14, -1], c);
  // boards of the shops behind, hung one over the other from the edge of the bridge
  const board = (key, x, y, w, h, z = -2.1, ry = 0) => { b.at2(x, 0, z, ry, () => { b.box(w + .1, h + .1, .06, 0, y - .05, -.05, '#3a3f42'); for (const s of [-1, 1]) rod(b, [s * w * .4, y + h, -.05], [s * w * .4, 5.6, -.05], .018, '#4a4f52', 4); }); sign(key, x + Math.sin(ry) * .01, y, z + .01, w, ry, h); }; board('hshiv', -5.2, 4, 2.9, 1.05); board('novend', -2.2, 4.05, 2.1, 1.2); board('pustak', .6, 4, 2.9, .95); board('vidyarthi', 4.6, 3.75, 4.2, 1.1); board('mobshop', -.4, 2.95, 3.1, .8, -2.2); board('hshiv', -5.2, 3.05, 2.4, .7, -2.2);
  for (const x of [-6.6, 6.9]) rod(b, [x, 0, -2.2], [x, 5.6, -2.2], .05, '#4a4f52', 6); for (const y of [2.8, 5.3]) rod(b, [-6.6, y, -2.2], [6.9, y, -2.2], .03, '#4a4f52', 5);
}
phal.solids = [[-4.4, .2, 3.8, 1.8, 1.3], [0, .2, 3.8, 1.8, 1.3], [4.4, .2, 3.8, 1.8, 1.3], [6.8, 1.2, 1.4, .6, .9], [-6.7, .45, .8, 1, .9], [-2.2, 1.45, .6, .8, .9]]; phal.clear = [[0, .2, 14.6, 3.6]]; phal.r = 9;

/* ---------- the college front on the dug-up road ---------- */
export function aryak(b, sign) {
  const C = '#dcb95f', D2 = '#c9a24c', BR = '#6b3a2a', W = 27, H = 3.5, Z = -.6, DP = 5.6; b.framed = true; const parts = [[-W / 2, -1.9], [1.9, W / 2]]; b.of('cement', () => b.box(W, .1, 15, 0, 0, -7.4, '#a39c8c'));
  for (const [x0, x1] of parts) { const w = x1 - x0, m = (x0 + x1) / 2; b.of('oldwall', () => b.box(w, H * 2 + .5, DP, m, 0, Z - DP / 2, C)); b.of('plaster', () => { b.box(w + .04, .75, .1, m, 0, Z + .03, '#8a5a3c'); b.box(w, .14, .5, m, H - .1, Z + .1, D2, { bottom: true }); b.box(w + .1, .16, DP + .3, m, H * 2 + .5, Z - DP / 2, '#b9a06a'); }); }
  b.of('oldwall', () => b.box(3.9, H + .5, DP, 0, H, Z - DP / 2, C, { bottom: true })); b.of('plaster', () => { b.box(4.8, 1.5, .4, 0, H - .35, Z + .22, '#efe6cc', { bottom: true }); for (const s of [-1, 1]) b.box(.55, H + 1.2, .7, s * 2.15, 0, Z + .3, '#b3553a'); }); sign('arya', 0, H - .25, Z + .45, 4.5, 0, 1.25);
  for (let f = 0; f < 2; f++) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const x = s * (3.4 + i * 2.1), y = f * H + 1.35; if (x > W / 2 - .7 || x < -W / 2 + .7) continue; b.box(.95, 1.15, .06, x, y, Z + .02, '#2d241d'); for (const u of [-.24, .24]) b.box(.42, 1.1, .05, x + u, y + .02, Z + .05, hash(i * 3 + f + s) < .3 ? '#33404a' : BR); for (let k = 0; k < 4; k++) b.box(.02, 1.15, .02, x - .3 + k * .2, y, Z + .09, '#8d8270'); b.box(1.25, .07, .42, x, y + 1.27, Z + .2, D2, { bottom: true }); if (f && i % 2) b.box(.9, .05, .02, x, y - .12, Z + .06, '#8f7a44'); }
  for (let i = 0; i < 26; i++) { const x = (hash(i * 3) - .5) * (W - 1), h = .4 + hash(i) * 1.6; if (Math.abs(x) < 2.6) continue; b.quad([x, H * 2 + .5 - h, Z + .012], [x + .05, H * 2 + .5 - h, Z + .012], [x + .2, H * 2 + .5, Z + .012], [x - .05, H * 2 + .5, Z + .012], '#8f7a44'); }
  for (const [x, w, h, c] of [[-9, 1.1, .8, '#f4f1e8'], [-7.7, .8, 1.1, '#e8c22c'], [5.2, 1.4, .9, '#f4f1e8'], [6.9, .7, 1, '#d95a8a'], [10.6, 1, .75, '#7fb0d8']]) { b.box(w, h, .015, x, 1, Z + .05, c); for (let k = 0; k < 5; k++) b.box(w * (.5 + hash(k + x) * .35), .03, .005, x, 1 + h - .14 - k * h / 7, Z + .06, '#5a2a2a'); }
  // the garden strips before it, with the red board of the street (photograph of December 2026)
  b.at2(9.9, 0, .1, 0, () => strip(b, sign, 3, true, .86, true)); b.at2(-10.2, 0, .1, 0, () => strip(b, sign, 5, false, .86, false));
  // the iron gate stands open; a yard with a tree, a flagstaff, a verandah of class rooms
  for (const s of [-1, 1]) b.at2(s * 1.8, 0, Z - .3, s * 1.45, () => { b.box(1.7, 2.2, .04, -s * .85, .1, 0, '#7a2a26'); for (let i = 0; i < 6; i++) b.box(.04, .5, .04, -s * (.15 + i * .29), 2.3, 0, '#5a1f1c'); });
  b.of('soil', () => b.box(W - .6, .02, 6.4, 0, .1, -9.4, '#b39a70')); b.of('plaster', () => { for (const s of [-1, 1]) b.box(.25, 2.6, 8.7, s * (W / 2 - .12), 0, -10.5, C); b.box(W, 3.6, .25, 0, 0, -14.9, '#efe6cc'); b.box(W, .2, 2.3, 0, 3.4, -13.8, D2, { bottom: true }); for (let i = 0; i <= 8; i++) b.box(.32, 3.4, .32, -W / 2 + .3 + i * (W - .6) / 8, 0, -12.8, '#f1e6c4'); }); for (let i = 0; i < 8; i++) { const x = -11.6 + i * 3.32; if (i % 2) b.box(1.1, 2.2, .05, x, .1, -14.74, BR); else { b.box(1.3, 1.1, .05, x, 1.1, -14.74, '#33404a', { glow: .2 }); for (let k = 0; k < 5; k++) b.box(.02, 1.1, .03, x - .5 + k * .25, 1.1, -14.7, '#d9d2c0'); } } b.box(W - .8, .7, .03, 0, .1, -14.75, '#8a5a3c');
  leafyTree(b, -7.6, 0, -9.4, 5, 3.6, 0, 7, .85); b.of('brick', () => { for (let i = 0; i < 12; i++) b.at2(-7.6, 0, -9.4, i / 12 * TAU, () => b.box(.62, .45, .22, 0, 0, 1.1, '#a5573f')); }); b.cyl(.05, .035, 6, 6.6, 0, -9.6, '#d9d9d6', { seg: 6 }); b.box(1.6, .3, 1.6, 6.6, 0, -9.6, '#efe6cc'); for (const [x, z] of [[1.8, -11.4], [-2.6, -11.4]]) { b.box(1.8, .06, .4, x, .46, z, '#c9c2b0', { bottom: true }); for (const s of [-.7, .7]) b.box(.12, .46, .36, x + s, 0, z, '#b3ab98'); }
}
aryak.solids = [[9.9, .1, 5.6, .86, .9], [-10.2, .1, 5.6, .86, .9], [10.8, .02, .4, .4, 4], [-7.7, -3.4, 11.6, 5.6, 7.5], [7.7, -3.4, 11.6, 5.6, 7.5], [-2.15, -.3, .6, .7, 5], [2.15, -.3, .6, .7, 5], [-13.4, -10.5, .3, 8.7, 2.6], [13.4, -10.5, .3, 8.7, 2.6], [0, -14.9, 27, .3, 3.6], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [-13.2 + i * 3.3, -12.8, .35, .35, 3.4]), [-7.6, -9.4, 2.4, 2.4, .5], [-7.6, -9.4, .5, .5, 5], [6.6, -9.6, 1.6, 1.6, .3], [1.8, -11.4, 1.8, .4, .5], [-2.6, -11.4, 1.8, .4, .5]]; aryak.clear = [[0, -7.4, 27.6, 15.4]]; aryak.r = 20;

/* ---------- the paving blocks taken up from the road, in one long heap at its edge ---------- */
const HEAP = 26, hp = x => (.42 + .16 * Math.sin(x * 1.1) + .1 * Math.sin(x * 2.7 + 1)) * Math.min(1, (HEAP / 2 - Math.abs(x)) / 1.4);
export function rodi(b, sign) {
  const C = ['#9c8d80', '#8d7f73', '#a99a8b', '#7f7267', '#b3a596', '#96705c']; b.of('soil', () => { for (let i = 0; i < 40; i++) { const x0 = -HEAP / 2 + i * HEAP / 40, x1 = x0 + HEAP / 40; for (const s of [-1, 1]) { const a = [x0, .03, s * .8], c = [x1, .03, s * .8], d = [x1, .03 + hp(x1) * .8, 0], e = [x0, .03 + hp(x0) * .8, 0]; s > 0 ? b.quad(a, c, d, e, '#8a7a66') : b.quad(c, a, e, d, '#8a7a66'); } } });
  b.of('cement', () => { for (let i = 0; i < 760; i++) { const x = (hash(i) - .5) * (HEAP - .5), u = (hash(i * 3) - .5) * 1.75, y = Math.max(.02, hp(x) * (1 - Math.abs(u) / .85) * .85 - .02); b.box(.2, .08, .11, x, y, u, C[i % 6], { rx: (hash(i * 5) - .5) * 1.5, ry: hash(i * 7) * 3.1, rz: (hash(i * 11) - .5) * 1.5, bottom: true }); } });
}
rodi.solids = [[0, 0, HEAP - 1.6, 1.1, .42]]; rodi.clear = []; rodi.r = 14;

/* ---------- street lamps in two rows: black post with a ring, two arms with lanterns ---------- */
export function lampPost(b, x, z, th) {
  b.at2(x, 0, z, th, () => { const K = '#1b1d1f', Y = '#c9a03a'; b.box(.42, .3, .42, 0, 0, 0, '#8f8a7c'); b.cyl(.13, .08, .7, 0, .3, 0, K, { seg: 8 }); b.cyl(.065, .045, 5, 0, 1, 0, K, { seg: 8 }); for (const y of [1, 4.3, 4.62]) b.cyl(.1, .1, .1, 0, y, 0, y > 4 ? Y : K, { seg: 8 });
    for (const s of [-1, 1]) { let p = [0, 5.15, 0]; for (let i = 1; i <= 7; i++) { const a = Math.PI * (1 - i / 7), q = [s * (.42 + Math.cos(a) * .42), 5.35 + Math.sin(a) * .5, 0]; rod(b, p, q, .02, K, 4); p = q; } rod(b, [0, 4.75, 0], [s * .34, 5.2, 0], .013, Y, 4); b.cyl(.035, .035, .16, s * .84, 5.22, 0, Y, { seg: 6 }); b.cyl(.17, .06, .14, s * .84, 5.08, 0, K, { seg: 10 }); b.cyl(.33, .19, .16, s * .84, 4.92, 0, K, { seg: 10 }); b.cyl(.13, .17, .09, s * .84, 4.84, 0, '#fff0c8', { seg: 8, glow: 1 }); } b.cyl(.05, .005, .3, 0, 6, 0, Y, { seg: 6 }); });
}
/** the tall mast over a crossing: a ring of floodlights at fourteen metres */
export function himast(b) {
  b.of('cement', () => b.cyl(.8, .74, .5, 0, 0, 0, '#b5ad9e', { seg: 12 })); b.of('metal', () => { b.cyl(.19, .1, 13.6, 0, .5, 0, '#8f979b', { seg: 9 }); b.cyl(.46, .46, .08, 0, 13.9, 0, '#7a8286', { seg: 12 }); }); b.box(.34, .6, .2, 0, 1, .2, '#7d8588');
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; rod(b, [0, 13.8, 0], [Math.cos(a) * .85, 13.95, Math.sin(a) * .85], .03, '#7a8286', 4); b.box(.42, .12, .3, Math.cos(a) * .95, 13.82, Math.sin(a) * .95, '#f1f4ff', { bottom: true, glow: 1, ry: -a }); }
}
himast.solids = [[0, 0, 1.4, 1.4, 14]]; himast.clear = []; himast.r = 4;
/** the two roads as points of the open map */
export const LAMPED = [[[251, -312], [343, -393], [439, -485], [481, -528]], [[-77, -547], [-63, -534], [-10, -495], [2, -487], [61, -446], [104, -416], [130, -397], [134, -395], [166, -372], [171, -369], [200, -348], [228, -329], [251, -312]]];
export const PLOTS = [['aryak', aryak, 447, -551, .7], ['sandook', sandook, 224, -697, 1.3], ...AT_GGIC, ...AT_BEHJAM, ...AT_LRP, ...AT_JAILROAD, ...AT_DRAINS, ...AT_NEW, ...AT_GHAT, ...AT_BHEED, ...AT_JAKET];
export const FIXED = [['phal', phal, 70.5, -131.8, 1.5, 9], ['rodi', rodi, 444.2, -566, 2.39, 14], ...MALL, ...COLLEGE, ...AT_STATION, ...YARD, ...GHAT, ...SHELTER];

export const LIFE = {
  ...GGIC_LIFE, ...BEHJAM_LIFE, ...LRP_LIFE, ...JAILROAD_LIFE, ...GICOL_LIFE, ...STATION_LIFE, ...YARD_LIFE, ...GHAT_LIFE, ...SHELTER_LIFE, ...BHEED_LIFE, ...JAKET_LIFE, ...DRAIN_LIFE, ...NEW_LIFE,
  sandook: () => crew('sandook', add => { add(1.6, -1.25, 0, { look: man({ kind: 0, shirt: '#7a8a9a' }), move: { k: 'trim', every: 4 } }); add(3.6, -2.6, 0, { look: man({ hat: 0, shirt: '#e2ddd0' }), move: { k: 'talk1', every: 9 } }); add(3.3, -.2, Math.PI, { look: lady(), move: { k: 'examine', every: 10 } }); add(4.4, 0, Math.PI, { look: man() }); }),
  phal: () => crew('phal', add => { for (const [x, i] of [[-4.4, 0], [.6, 1], [4.2, 2]]) add(x, -1.15, 0, { look: man({ hat: 0, shirt: ['#b59d7b', '#5f7f92', '#8a5a4a'][i] }), move: { k: i === 1 ? 'talk1' : 'give', every: 9, o: i * 2 } }); add(-4.9, 1.9, Math.PI, { look: lady(), move: { k: 'examine', every: 10 } }); add(.3, 1.8, Math.PI, { look: man(), move: { k: 'give', every: 12 } }); add(4.9, 1.9, Math.PI, { look: lady() }); }),
  rodi: () => crew('rodi', add => { add(6, 1.6, 1.2, { look: man({ kind: 0, hat: 0, shirt: '#4a2f38' }), move: { k: 'dig' } }); add(9.2, 1.3, -1.4, { look: man({ kind: 0, shirt: '#b3504a' }) }); add(9.9, 1.5, -1.6, { look: man({ kind: 0, shirt: '#4a6f8a' }) }); add(-4, 1.5, 2.8, { look: man({ kind: 0, hat: 3 }), move: { k: 'lift', every: 8 } }); }),
  aryak: () => crew('aryak', add => { const girl = i => lady({ shirt: i % 2 ? '#c98a3a' : '#d9c9a4', pant: '#b3702a', size: .94, role: 'studentf' }); for (const [x, z, h, i] of [[1.8, -10.8, 3.1, 0], [2.6, -9.8, -2.2, 1], [-3, -10.4, 2.8, 2], [4.2, -11.6, -1.2, 3], [-.6, .7, .6, 4], [.4, 1, -1.8, 5]]) add(x, z, h, { look: girl(i), move: i % 2 ? { k: 'talk1', every: 7, o: i } : undefined }); add(1, -6.6, 0, { ...walker('aryak', .6, 1, .5, -9.6), look: girl(1) }); add(1.4, .2, .3, { look: man({ shirt: '#8f7a4a', pant: '#8f7a4a', kind: 0 }) }); }),
};
export const PARKED = [['scooter', 'aryak', 4.4, .3, 1.3], ['bike', 'aryak', -4.8, .2, 1.8], ...GGIC_PARKED, ...BEHJAM_PARKED, ...LRP_PARKED, ...JAILROAD_PARKED, ...GICOL_PARKED, ...STATION_PARKED, ...YARD_PARKED, ...GHAT_PARKED, ...DRAIN_PARKED, ...NEW_PARKED];
export function spots(spot, eat, { heal, facing, pay, once, loaded }) {
  jaketSpots(spot, eat, { pay });  shelterSpots(spot, eat, { heal, once }); drainSpots(spot, eat, { pay, once, loaded }); newSpots(spot, eat, { pay, once, loaded }); stationSpots(spot, eat, { heal, pay, once, loaded }); yardSpots(spot, eat, { heal, pay, once, loaded }); ghatSpots(spot, eat, { pay, once, loaded }); bheedSpots(spot, eat); gicolSpots(spot, eat, { heal, pay, once, loaded }); jailroadSpots(spot, eat, { heal, pay, once, loaded }); behjamSpots(spot, eat, { heal, pay, once, loaded }); lrpSpots(spot, eat, { heal, pay, once, loaded });
  const back = k => at(k, 0, 0).h + Math.PI; eat({ ...at('phal', -3.6, 1.9), r: 1.6, look: back('phal') }, 'Eat two bananas', 10, 18, 'Two for ten, straight from the hand. Health up.'); eat({ ...at('phal', 5.9, 2), r: 1.5, look: back('phal') }, 'Eat sliced papaya', 20, 32, 'Papaya with black salt on a leaf. Health up.');
  spot({ ...at('phal', .4, 1.9), r: 1.5, label: 'Bargain for a kilo of oranges, ₹60', run() { if (G.money < 60) return say('You need ₹60'); act('buy', { face: back('phal'), partner: 'sell', at: 3.2, run() { G.money -= 60; heal(40); say(pick(['"Seventy." "Fifty." "Sixty, and I add one." Health up.', '"The municipality van came at ten. We came back at eleven." Health up.'])); } }); } });
  spot({ ...at('sandook', 5.5, -.2), r: 1.8, label: 'Look at the tin trunks', run() { act('examine', { face: back('sandook'), at: 3, len: 4.6, say: pick(['Blue with yellow roses, green with a white border. Every wedding in the district leaves with one of these.', '"Twenty-two gauge, not that thin rubbish. You can stand on it. Please do not stand on it."', 'You lift a lid. It smells of new paint and naphthalene.']) }); } });
  spot({ ...at('lakdi', -.9, .3), r: 1.8, label: 'Carry planks for the carpenter, ₹40', when: () => !loaded(), run() { act('lift', { face: back('lakdi'), at: 2.4, run() { if (!once('lakdi', 80)) return say('"Enough for now. The glue has to dry."'); pay(40); say('Shisham is heavier than it looks. The carpenter counts out ₹40 with sawdust on it.'); } }); } });
  spot({ ...at('ggic', -10.2, .1), r: 1.9, label: 'Read the notice at the college gate', run() { act('examine', { face: back('ggic'), at: 3, len: 4.4, say: pick(['Half-yearly examination from the tenth. No mobile phones. Two plaits, blue ribbon.', 'Visitors sign the register. The register is with the peon. The peon is at tea.']) }); } });
  spot({ ...at('rodi', -5.4, 1.5), r: 1.9, label: 'Stack paving blocks, ₹40', when: () => !loaded(), run() { act('lift', { face: back('rodi'), at: 2.4, run() { if (!once('rodi', 80)) return say('"The gas pipe people are coming first. Again."'); pay(40); say('Eighty blocks in a square. Tomorrow they lay concrete, they say. ₹40.'); } }); } });
  spot({ ...at('aryak', -5, .5), r: 1.8, label: 'Read the bills on the college wall', run() { act('examine', { face: back('aryak'), at: 3, len: 4.6, say: pick(['Admissions, tuition, a lost brown calf, and a Ram Katha from two till six.', 'Sewing classes, computer classes, spoken English in ninety days.']) }); } });
}
