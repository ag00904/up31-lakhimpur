// The clay Durga of Sankata Devi temple while she is being dressed for Navratri, after news photographs of March and October 2026: maroon skirt with gold borders, arms at both sides in gold bangles,
// long black locks, a garland, a tall crown, a black band over the eyes that stays until the festival opens, the yellow lion with its open mouth, small figures of the other gods in a row,
// orange wall with brown grilles between white pillars. The place inside the temple yard is a guess.
import * as THREE from 'three';
import { rod } from './chowks.js';
import { murti } from './dham.js';
import { lathe } from './mandirs.js';
import { at, crew, man } from './jagah.js';
import { act } from './acts.js';
const G0 = '#e0b23a', M = '#6a1a2a', M2 = '#7d2436', SK = '#f0b98a', BL = '#141214';
const ball = (b, r, x, y, z, c, o = {}) => b.geo(new THREE.SphereGeometry(r, 14, 10), c, { x, y, z, smooth: true, ...o });

export function durga(b, X, Y, Z) {
  b.at2(X, Y, Z, 0, () => {
    // wall behind: orange, white pillars, brown grilles
    b.of('plaster', () => { b.box(6.8, 1, .16, -1.2, 0, -1.35, '#e2702a'); b.box(6.8, .5, .2, -1.2, 2.9, -1.35, '#e8872e'); for (const x of [-4.5, -2.3, -.1, 2.1]) b.box(.32, 2.9, .24, x, 0, -1.33, '#e6e4ee'); }); for (const x of [-3.4, -1.2, 1]) { b.box(1.86, 1.9, .04, x, 1, -1.42, '#3a2c26'); b.of('metal', () => { for (let i = 0; i <= 12; i++) b.box(.02, 1.9, .02, x - .9 + i * .15, 1, -1.36, '#8a5a3a'); for (let k = 0; k <= 12; k++) b.box(1.8, .02, .02, x, 1 + k * .155, -1.35, '#8a5a3a'); }); }
    b.of('wood', () => { b.box(2.6, .22, 1.7, 0, 0, 0, '#3f6a4a'); b.box(3.6, .1, .7, -2.9, 0, .3, '#2f5a3f'); });
    // skirt in folds, gold bands, blouse, garland
    lathe(b, 0, .22, 0, [[.98, 0], [.96, .1], [.72, .6], [.45, 1.05], [.27, 1.32], [.24, 1.42]], 26, M); for (const [r, y, h] of [[1, .24, .07], [.93, .42, .05], [.75, .78, .04], [.5, 1.18, .035]]) b.geo(new THREE.CylinderGeometry(r - .03, r, h, 28, 1, true), G0, { x: 0, y, z: 0, smooth: true }); for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; for (const [r, y] of [[.85, .62], [.62, 1]]) ball(b, .035, Math.sin(a) * r, y, Math.cos(a) * r, i % 2 ? '#c4304a' : G0); }
    lathe(b, 0, 1.6, 0, [[.25, 0], [.23, .1], [.27, .3], [.3, .46], [.24, .58], [.1, .66], [.08, .74]], 18, M2); lathe(b, 0, 1.58, 0, [[.265, 0], [.27, .06]], 18, G0);
    for (let i = 0; i <= 26; i++) { const t = i / 26 * Math.PI, d = Math.sin(t); ball(b, .05, Math.cos(t) * .23 * (1 - .15 * d), 2.18 - d * .82, .12 + d * .24, i % 5 === 2 ? '#e06a9a' : '#f0d23a'); } for (const y of [2.12, 2.02]) b.geo(new THREE.TorusGeometry(.13 + (2.12 - y), .016, 6, 20).rotateX(1.2), G0, { x: 0, y, z: .1, smooth: true });
    // head: face, black band, hair in long locks, crown with a halo of points
    b.cyl(.07, .075, .16, 0, 2.24, 0, SK, { seg: 12 }); ball(b, .165, 0, 2.52, .02, SK, { sy: 1.2 }); ball(b, .175, 0, 2.56, -.05, BL, { sy: 1.15 }); b.geo(new THREE.CylinderGeometry(.178, .178, .075, 20, 1, true), BL, { x: 0, y: 2.545, z: .02 }); ball(b, .032, 0, 2.41, .17, '#b8242e', { sy: .4, sz: .5 }); b.geo(new THREE.ConeGeometry(.022, .07, 8), SK, { x: 0, y: 2.48, z: .19, rx: -.3 }); ball(b, .02, 0, 2.63, .175, '#c4201c', { sy: 1.6, sz: .4 });
    for (const s of [-1, 1]) { let o = [s * .15, 2.5, -.04]; for (let i = 1; i <= 9; i++) { const q = [s * (.17 + Math.sin(i * .9) * .035 + i * .012), 2.5 - i * .125, -.02 + Math.min(i, 4) * .035]; rod(b, o, q, .05 - i * .002, BL, 8); ball(b, .052 - i * .002, ...q, BL); o = q; } ball(b, .035, s * .17, 2.44, .03, G0); }
    lathe(b, 0, 2.66, 0, [[.17, 0], [.2, .03], [.18, .08], [.19, .16], [.15, .28], [.09, .38], [.03, .46], [0, .56]], 18, G0); for (const y of [2.7, 2.8]) for (let i = 0; i < 9; i++) { const a = (i - 4) * .32; ball(b, .02, Math.sin(a) * .195, y, Math.cos(a) * .195, i % 2 ? '#c4204a' : '#2f8a5a'); } for (let i = -4; i <= 4; i++) b.geo(new THREE.ConeGeometry(.045, .2, 4), i % 2 ? '#c4304a' : G0, { x: Math.sin(i * .28) * .27, y: 2.8 + Math.cos(i * .28) * .2, z: -.03, rz: -i * .28 });
    // arms: blessing hand in front, four more at each side
    for (const s of [-1, 1]) for (const [e, h, f] of [[[.34, 1.72, .16], [.26, 1.98, .34], 1], [[.5, 1.8, 0], [.72, 1.9, .16], 0], [[.52, 2.02, -.04], [.8, 2.2, .06], 0], [[.46, 2.22, -.08], [.74, 2.5, 0], 0], [[.38, 2.38, -.1], [.56, 2.74, -.02], 0]]) { const E = [s * e[0], e[1], e[2]], H = [s * h[0], h[1], h[2]], P = t => E.map((v, i) => v + (H[i] - v) * t); rod(b, [s * .25, 2.1, -.02], E, .062, M2, 9); ball(b, .06, ...E, M2); rod(b, E, H, .05, SK, 9); ball(b, .055, ...H, SK, { sy: f ? 1.5 : 1.15 }); rod(b, P(.42), P(.82), .058, G0, 10); rod(b, P(.56), P(.64), .062, '#c4203a', 10); }
    rod(b, [.74, 1.1, .3], [.7, 3.2, .1], .02, G0, 7); b.geo(new THREE.ConeGeometry(.05, .26, 6), G0, { x: .7, y: 3.33, z: .09 }); for (const s of [-1, 1]) b.geo(new THREE.ConeGeometry(.032, .2, 5), G0, { x: .7 + s * .1, y: 3.26, z: .09, rz: -s * .3 });
    // lion
    const L = '#e2b02c'; b.geo(new THREE.SphereGeometry(.36, 16, 12), L, { x: -.62, y: .72, z: -.1, sx: 1.5, sy: .85, smooth: true }); ball(b, .34, -.98, 1.02, .34, '#e9dfc4', { sz: .8 }); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; ball(b, .11, -.98 + Math.cos(a) * .3, 1.02 + Math.sin(a) * .32, .4, i % 2 ? '#e4d8ba' : '#d8c8a2', { sz: .8 }); }
    ball(b, .25, -.98, 1.08, .56, L); ball(b, .16, -.98, 1.02, .74, L, { sy: .75 }); ball(b, .13, -.98, .9, .76, '#b01e1e', { sy: .7 }); ball(b, .13, -.98, .83, .72, L, { sy: .5 }); for (const s of [-1, 1]) { ball(b, .075, -.98 + s * .19, 1.3, .5, L); b.geo(new THREE.ConeGeometry(.018, .09, 6), '#f6f2e6', { x: -.98 + s * .075, y: .92, z: .86, rx: Math.PI }); b.geo(new THREE.ConeGeometry(.014, .06, 6), '#f6f2e6', { x: -.98 + s * .06, y: .86, z: .85 }); rod(b, [-.98 + s * .16, .75, .3], [-.98 + s * .19, .26, .5], .085, L, 9); ball(b, .1, -.98 + s * .19, .27, .55, L, { sy: .6, sz: 1.3 }); } b.geo(new THREE.CylinderGeometry(.262, .262, .075, 20, 1, true), BL, { x: -.98, y: 1.12, z: .56 }); ball(b, .035, -.98, 1.08, .89, '#2a1a14');
    // the small ones waiting in a row
    [['#e8b02c', '#d9602c', -4.15], ['#7a4ab0', '#e4b0c0', -3.4], ['#d9402c', '#e88a2c', -2.65], ['#e0702a', '#d9a22a', -1.95]].forEach(([c, t, x]) => { murti(b, x, .1, .3, .56, { cloth: c, top: t, legs: 'sari', garland: '#e8508a' }); b.geo(new THREE.CylinderGeometry(.074, .074, .03, 14, 1, true), BL, { x, y: 1.01, z: .307 }); });
    b.of('cloth', () => b.box(.9, .05, .5, 1.7, .02, .5, '#c4302c')); for (let i = 0; i < 6; i++) ball(b, .05, 1.4 + i * .12, .11, .45 + (i % 2) * .12, i % 2 ? '#f0d23a' : '#e06a9a');
  });
}
const X = -3.6, Z = -3.7;
export const place = [X, .3, Z], solids = [[X, Z, 2.6, 1.8, 3], [X - 2.9, Z + .2, 3.4, .8, 1.3], [X - 1.2, Z - 1.35, 6.8, .3, 3.4]];
export const dressing = () => crew('mandir', add => { add(X - 1.7, Z + .95, Math.PI * .7, { y: .3, look: man({ kind: 0, shirt: '#6fb0dc', pant: '#33383c' }), move: { k: 'trim', every: 5 } }); add(X + 1.55, Z + .7, -Math.PI * .72, { y: .3, look: man({ kind: 0, shirt: '#7a1f34', pant: '#33383c' }), move: { k: 'trim', every: 6, o: 2 } }); });
export function spots(spot, eat, { heal }) { const p = at('mandir', X + .2, Z + 1.7); spot({ ...p, y: .3, r: 1.5, label: 'Look at the goddess being dressed', run() { act('namaste', { face: at('mandir', 0, 0).h + Math.PI, at: 1.6, say: '"Her eyes stay covered till midnight, bhaiya. Then the band comes off and the drums start." Health up.', run() { heal(10); } }); } }); }
