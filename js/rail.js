// The platforms of Lakhimpur station, the footbridge you can walk over, the train and the people who get on and off.
// After news photographs of 2025 and 2026: steel roof frames reaching almost to the coaches, small black display boards under the roof, the old
// cream coaches with maroon skirt, striped ends and barred windows, a crowd at the doors with sacks on their heads. Platform 2 has new granite (paper of
// September 2025). Guesses: the length of the platforms, the shelter on platform 2 and where the stairs of the bridge come down.
import * as THREE from 'three';
import { rod } from './chowks.js';
import { G } from './sim.js';
import { at, man, lady, any } from './jagah.js';
import { floorAt } from './world.js';

const P1 = [-15.3, -6.9], P2 = [-29.4, -25.7], Z1 = -8.6, Z2 = -27.6, X = 38, D = 6.3, N = 14, F = .85, STEEL = '#dfe2df';
/** a slab with the red and white edge and the yellow line */
const slab = (b, L, [z0, z1], edge, col) => { const d = z1 - z0, s = edge === z0 ? 1 : -1; b.box(L, F, d, 0, 0, (z0 + z1) / 2, col); for (let i = 0; i < L / 2; i++) b.box(2, .5, .06, -L / 2 + 1 + i * 2, .33, edge - s * .01, i % 2 ? '#f1eee6' : '#b8402f'); b.box(L, .02, .36, 0, F, edge + s * .85, '#f0c93a'); };
/** one steel frame under the platform roof, across the platform */
const frame = (b, x, zc, half, y) => { b.cyl(.13, .13, y - F, x, F, zc, STEEL); for (const s of [-1, 1]) { const T = i => [x, y - .08, zc + s * half * i / 4], U = i => [x, y - .95 + i * .19, zc + s * half * i / 4]; rod(b, T(0), T(4), .045, STEEL, 5); rod(b, U(0), U(4), .045, STEEL, 5); for (let i = 0; i < 4; i++) rod(b, i % 2 ? T(i) : U(i), i % 2 ? U(i + 1) : T(i + 1), .028, STEEL, 4); } };
export function platforms(b, sign) {
  slab(b, 116, P1, P1[0], '#b7aea0'); slab(b, 88, P2, P2[1], '#a5a3a0');
  b.of('cement', () => { for (const s of [-1, 1]) { b.quad(...(s > 0 ? [[58, F, P1[1]], [64, 0, P1[1]], [64, 0, P1[0]], [58, F, P1[0]]] : [[-64, 0, P1[1]], [-58, F, P1[1]], [-58, F, P1[0]], [-64, 0, P1[0]]]), '#a9a49a'); } b.quad([-49, 0, P2[1]], [-44, F, P2[1]], [-44, F, P2[0]], [-49, 0, P2[0]], '#a9a49a'); });
  // roof of platform 1
  for (let i = 0; i < 24; i++) b.box(2.5, .12, 8.8, -28.75 + i * 2.5, 5, -10.4, i % 4 === 3 ? '#e9eef0' : '#3f7ba6', { bottom: true }); for (let x = -27; x <= 27; x += 6) frame(b, x, -10.4, 4.2, 5); for (const z of [-14.4, -12.4, -8.4, -6.4]) b.box(60, .09, .07, 0, 4.9, z, '#cfd4d4', { bottom: true });
  for (const x of [-18, -6, 12, 24]) { for (const u of [-.6, .6]) b.cyl(.015, .015, .75, x + u, 4.15, -12.9, '#555', { seg: 4 }); b.box(1.7, .5, .16, x, 3.65, -12.9, '#141414', { bottom: true }); for (const s of [0, 1]) sign('dabba', x, 3.72, -12.9 + (s ? -.09 : .09), 1.6, s * Math.PI, .36); }
  for (const x of [-24, 0, 21]) { b.cyl(.02, .02, .5, x, 4.4, -10.4, '#ddd', { seg: 5 }); for (let k = 0; k < 3; k++) b.at2(x + .4, 4.4, -10.4, k * 2.094, () => b.box(1.1, .015, .14, .6, 0, 0, '#d8d2c2', { bottom: true })); }
  sign('pf1', -10, 3.6, -6.84, 2, Math.PI, .5); for (const x of [-15, 3, 21]) { b.box(2.2, .4, .5, x, F, -8, '#c5432f'); b.box(2.2, .6, .1, x, 1.1, -7.8, '#c5432f'); }
  const board = (x, z) => { for (const q of [-1.7, 1.7]) b.cyl(.08, .08, 2.6, x + q, F, z, '#444'); sign('station', x, 2.1, z + .08, 4.4); sign('station', x, 2.1, z - .08, 4.4, Math.PI); }; board(-44, -9); board(49, -9); board(-24, -28.6);
  // platform 2: shelter, seats, lamps and the railing towards the road
  for (let i = 0; i < 8; i++) b.box(2.5, .1, 3.5, -8.75 + i * 2.5, 3.9, -27.6, i % 4 === 3 ? '#e9eef0' : '#3f7ba6', { bottom: true }); for (const x of [-8, 0, 8]) frame(b, x, -27.9, 1.4, 3.9); sign('pf2', 4, 2.9, -28.9, 2, 0, .5); for (const u of [3.2, 4.8]) b.cyl(.04, .04, 2.6, u, F, -28.96, '#555', { seg: 5 });
  for (const x of [-14, -4, 12]) { b.box(2.2, .4, .5, x, F, -28.7, '#6f7478'); b.box(2.2, .6, .1, x, 1.1, -28.95, '#6f7478'); } for (const x of [-38, -18, 20, 41]) { b.cyl(.07, .05, 5, x, F, -29.1, '#c9ced2', { seg: 6 }); b.box(.16, .08, 1, x, 5.8, -28.7, '#c9ced2'); b.box(.2, .05, .6, x, 5.75, -28.4, '#fff0c0', { glow: 1, bottom: true }); }
  for (const y of [1.25, 1.85]) b.box(88, .05, .05, 0, y, P2[0] + .1, '#2b2f33', { bottom: true }); for (let i = 0; i <= 44; i++) b.box(.05, 1.05, .05, -44 + i * 2, F, P2[0] + .1, '#2b2f33');
  b.box(1.3, 1.2, .5, 16, F, -28.9, '#c9cdcf'); for (const u of [-.35, 0, .35]) b.box(.05, .05, .16, 16 + u, 1.65, -28.6, '#7d8386');
  // footbridge
  const g = '#8c9296', roof = i => i % 3 === 2 ? '#e9eef0' : '#3f7ba6', L = Z1 - Z2 + 2.4, m = (Z1 + Z2) / 2; b.of('cement', () => b.box(2.4, .3, L, X, D, m, '#a9a69d', { bottom: true })); for (const s of [-1, 1]) { const l = s > 0 ? L : L - 4.8; for (const y of [.75, 1.3]) b.box(.07, .08, l, X + s * 1.15, D + y, m, g, { bottom: true }); for (let i = 0; i <= 8; i++) b.box(.08, 2.6, .08, X + s * 1.15, D + .3, m - L / 2 + .1 + i * (L - .2) / 8, g); } for (let i = 0; i < 6; i++) b.box(3, .1, L / 6, X, D + 2.9, m - L / 2 + (i + .5) * L / 6, roof(i), { bottom: true });
  for (const z of [Z1, Z2]) { b.box(2.4, .08, .07, X, D + 1.3, z + (z === Z1 ? 1.15 : -1.15), g); for (const s of [-1, 1]) for (const q of [-1, 1]) b.cyl(.13, .13, D - F, X + s, F, z + q * .9, g, { seg: 6 });
    b.of('cement', () => { for (let i = 0; i < N; i++) b.box(.76, .18, 2.2, X - 1.56 - i * .72, D + .12 - (i + 1) * (D - F) / (N + 1), z, '#a9a69d', { bottom: true }); });
    for (const q of [-1.08, 1.08]) { rod(b, [X - 1.2, D + .1, z + q], [X - 1.2 - N * .72, F, z + q], .08, g, 5); for (const u of [.75, 1.25]) rod(b, [X - 1.2, D + u, z + q], [X - 1.2 - N * .72, F + u - .1, z + q], .04, g, 5); for (let i = 1; i < N; i += 4) { const y = D - (i + 1) * (D - F) / (N + 1); b.box(.07, 2.9, .07, X - 1.6 - i * .72, y, z + q, g); } }
    for (let i = 0; i < 5; i++) { const x0 = X - 1.2 - i * 2.02, x1 = x0 - 2.02, y = t => D + 2.95 - (D - F) * (X - 1.2 - t) / (N * .72); b.quad([x1, y(x1), z + 1.4], [x0, y(x0), z + 1.4], [x0, y(x0), z - 1.4], [x1, y(x1), z - 1.4], roof(i)); b.quad([x1, y(x1), z - 1.4], [x0, y(x0), z - 1.4], [x0, y(x0), z + 1.4], [x1, y(x1), z + 1.4], '#6d7f8a'); } }
}
const mid = z => (z[0] + z[1]) / 2, dep = z => z[1] - z[0], XS = X - 1.2 - N * .36, LS = N * .72, LB = Z1 - Z2 + 2.4, ZM = (Z1 + Z2) / 2;
export const solids = [[0, mid(P1), 115, dep(P1), F], [.3, mid(P2), 87.4, dep(P2), F], [0, P2[0] + .1, 88, .12, 1.9, F], [X - 1.15, ZM, .1, LB - 4.6, 7.9, D], [X + 1.15, ZM, .1, LB, 7.9, D], [X, Z1 + 1.15, 2.4, .1, 7.9, D], [X, Z2 - 1.15, 2.4, .1, 7.9, D],
  ...[Z1, Z2].flatMap(z => [-1.08, 1.08].flatMap(q => [0, 1, 2, 3, 4, 5].map(i => { const y = F + (D - F) * i / 6; return [X - 1.2 - LS + (i + .5) * LS / 6, z + q, LS / 6, .1, y + 2, i ? y - .1 : 0]; }))), ...[Z1, Z2].flatMap(z => [[X, z, 2.2, 2, 5.4]]), ...[-15, 3, 21].map(x => [x, -7.95, 2.2, .6, 1.7]), ...[-14, -4, 12].map(x => [x, -28.8, 2.2, .6, 1.7]), [16, -28.9, 1.3, .5, 2.1], ...[-27, -21, -15, -9, -3, 3, 9, 15, 21, 27].map(x => [x, -10.4, .3, .3, 5]), ...[-8, 0, 8].map(x => [x, -27.9, .3, .3, 4]), ...[[-44, -9], [49, -9], [-24, -28.6]].map(([x, z]) => [x, z, 3.8, .2, 3.4])];
export const floors = [[0, mid(P1), 116, dep(P1), F, F], [0, mid(P2), 88, dep(P2), F, F], [61, mid(P1), 6, dep(P1), 0, F, 1], [-61, mid(P1), 6, dep(P1), F, 0, 1], [-46.5, mid(P2), 5, dep(P2), F, 0, 1], [XS, Z1, LS + .1, 2.2, D + .3, F, 1], [XS, Z2, LS + .1, 2.2, D + .3, F, 1], [X, ZM, 2.5, LB, D + .3, D + .3]];
export const clear = [[0, mid(P1), 130, 9], [-2, -27.6, 98, 4.4]];

/* ---------- the train ---------- */
/** an old cream coach with maroon skirt; the engine is red with a cream band */
export function trainArt(b, loco) {
  const box = (...a) => b.box(...a); if (loco) {
    const R = '#a8231c', C = '#efdcae'; box(2.7, .5, 15.4, 0, .75, 0, '#23252a'); box(2.9, .5, 15.4, 0, 1.15, 0, C); box(2, 1.9, 9.6, 0, 1.65, -2.2, R); box(2.9, 2.35, 3.2, 0, 1.65, 4.6, R); box(2.3, 1.7, 1.4, 0, 1.65, 6.9, R); box(2.9, 2.35, .9, 0, 1.65, -7.2, R); box(3, .16, 3.8, 0, 4, 4.6, '#5a5f63'); box(1.7, .12, 9.4, 0, 3.55, -2.2, '#5a5f63'); box(2.94, .22, 3.24, 0, 2.3, 4.6, C); box(2.04, .22, 9.6, 0, 2.3, -2.2, C); box(2.34, .22, 1.42, 0, 2.3, 6.9, C);
    for (const s of [-1, 1]) { box(1, .75, .06, s * .75, 3, 6.21, '#1d2b33', { glow: .3 }); box(.06, .75, 1, s * 1.46, 3, 5.2, '#1d2b33', { glow: .3 }); box(.06, 2.1, .8, s * 1.46, 1.65, 3.7, '#7f1a15'); for (let i = 0; i < 9; i++) box(.05, 1.1, .7, s * 1.02, 2.1, -6.2 + i * .98, i % 3 === 1 ? '#3a1512' : '#8d1d18'); for (let i = 0; i < 9; i++) box(.04, 1, .04, s * 1.4, 1.65, -6.6 + i * 1.2, '#d9d4c6'); box(.04, .05, 9.8, s * 1.4, 2.62, -1.9, '#d9d4c6'); for (const z of [7.75, -7.75]) b.geo(new THREE.CylinderGeometry(.2, .2, .3, 10).rotateX(Math.PI / 2), '#3a3d40', { x: s * .85, y: 1.1, z }); box(.6, .1, .3, s * .8, 1.75, 7.62, '#f2e8c8', { glow: 1 }); }
    box(.6, .45, .12, 0, 2.9, 7.6, '#fff3cf', { glow: 2 }); box(2.6, .5, .1, 0, .35, 7.7, '#e8c13a'); for (let i = 0; i < 5; i++) box(.22, .5, .11, -1.04 + i * .52, .35, 7.71, '#17181a', { rz: .5 }); for (const z of [-4, -1, 1.6]) b.cyl(.5, .5, .1, 0, 3.67, z, '#3b3f42', { seg: 10 });
  } else {
    const C = '#d6ab78', M = '#7c2630', W = '#2b3f48'; box(2.9, .85, 15.5, 0, 1, 0, M); box(2.9, 1.75, 15.5, 0, 1.85, 0, C); box(2.7, .28, 15.45, 0, 3.6, 0, '#c9bda6'); box(2.2, .2, 15.4, 0, 3.86, 0, '#a9a293'); box(2.93, .07, 15.52, 0, 1.83, 0, '#e8d8b8'); box(2.3, .4, 5, 0, .55, 0, '#2a2a2a'); for (const z of [-7.95, 7.95]) box(1.4, 2.2, .4, 0, 1.1, z, '#26282b'); for (let i = 0; i < 6; i++) b.cyl(.22, .22, .12, i % 2 ? .5 : -.5, 4.05, -6 + i * 2.4, '#8d877a', { seg: 7 });
    for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) { const z = -4.5 + i * 1.5; box(.05, .82, 1.12, s * 1.44, 2.25, z, '#8d6e4c'); box(.05, .7, 1, s * 1.45, 2.31, z, W, { glow: .25 }); for (let k = 0; k < 4; k++) box(.03, .03, 1, s * 1.485, 2.4 + k * .16, z, '#cfd2d0'); }
      for (const e of [-1, 1]) { box(.06, 2.1, .85, s * 1.44, 1.15, e * 6.7, '#1a1c20'); for (const q of [-.5, .5]) box(.05, 1.7, .04, s * 1.5, 1.35, e * 6.7 + q, '#d9c23a'); for (let k = 0; k < 3; k++) box(.3, .05, .8, s * 1.35, .45 + k * .26, e * 6.7, '#3a3d40'); for (let k = 0; k < 6; k++) box(.03, 1.1, .07, s * 1.455, 2.2, e * (5.9 + (k - 2.5) * .11), k % 2 ? C : '#2f4f7a', { rx: .4 }); } }
  }
  for (const z of [-6.2, -4.4, 4.4, 6.2]) for (const s of [-.82, .82]) b.geo(new THREE.CylinderGeometry(.46, .46, .14, 12).rotateZ(Math.PI / 2), '#4b4b4b', { x: s, y: .5, z }); for (const z of [-5.3, 5.3]) for (const s of [-1, 1]) b.box(.16, .35, 2.5, s * 1.05, .45, z, '#26282b');
}
export const trainOpen = () => G.halt > 0;

/* ---------- people ---------- */
const S = (x, z) => at('station', x, z), HID = -5;
/** walk along a list of points; gives the speed while going, 0 when the last one is reached */
const go = (p, dt, L, v = 1.25) => { const q = L[p.leg]; if (!q) return 0; const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz); p.y = q.y ?? (floorAt(p.x, p.z, (p.y || 0) + .5) || 0); if (d < .25) { p.leg++; return v; } p.h = Math.atan2(dx, dz); p.x += dx / d * v * dt; p.z += dz / d * v * dt; return v; };
/** the nearest open door of the standing train on the platform side */
const door = p => { let o = null, m = 1e9; const c0 = S(p.sx, -11); for (const c of G.train || []) if (c.i) for (const e of [-6.7, 6.7]) for (const s of [-1, 1]) { const x = c.x + Math.sin(c.h) * e + Math.cos(c.h) * s * 1.2, z = c.z + Math.cos(c.h) * e - Math.sin(c.h) * s * 1.2, d = Math.hypot(x - c0.x, z - c0.z); if (d < m) { m = d; o = { x, z, s: S(0, 0) }; } } return m < 14 ? o : null; };
const hide = p => { p.y = HID; p.st = 'idle'; };
/** comes from the forecourt, waits on the platform, gets on, and later comes again */
const boards = (i, sx) => ({ sx, leg: 0, mode2: i % 5 ? 'wait' : 'come', script(p, dt) {
  const u = (i % 5 - 2) * .5;
  if (p.mode2 === 'come') { const L = p.L ||= [S(u, 9), S(u, .5), S(u, -7.2), S(sx, -11.8), S(sx, -13.4 - (i % 3) * .3)]; const v = go(p, dt, L); if (!v) { p.mode2 = 'wait'; p.h = S(0, 0).h + Math.PI; } return v; }
  if (p.mode2 === 'wait') { p.y = F; if (G.halt > 6 && G.halt < 29 - i % 4) { const d = door(p); if (d) { p.L = [d]; p.leg = 0; p.mode2 = 'board'; } } return 0; }
  if (p.mode2 === 'board') { if (!(G.halt > 1)) { p.L = [S(sx, -13.4)]; p.leg = 0; p.mode2 = 'come'; return 0; } const v = go(p, dt, p.L, 1.1); if (!v) { hide(p); p.wait = 12 + i * 3.7; p.mode2 = 'away'; } return v; }
  p.y = HID; if (G.halt > 0) return 0; if ((p.wait -= dt) > 0) return 0; const a = S(u * 2, 28); p.x = a.x; p.z = a.z; p.y = 0; p.L = null; p.leg = 0; p.mode2 = 'come'; return 0;
} });
/** steps down from the train and walks out to Station Road */
const alights = (i, sx) => ({ sx, y: HID, leg: 0, mode2: 'in', script(p, dt) {
  const u = (i % 5 - 2) * .45; if (p.mode2 === 'in') { p.y = HID; if (G.halt > 4 && G.halt < 28.5 - i * .9) { const d = door(p); if (d) { p.x = d.x; p.z = d.z; p.y = F; const o = S(0, 0), c = Math.cos(o.h), q = Math.sin(o.h), lx = (d.x - o.x) * c - (d.z - o.z) * q; p.L = [S(lx, -13.2), S(u + (lx > 0 ? 1 : -1), -8.6), S(u, -7), S(u, .5), S(u * 1.6, 12), S(u * 2, 30)]; p.leg = 0; p.mode2 = 'out'; } } return 0; }
  const v = go(p, dt, p.L, 1.3); if (!v) { hide(p); p.mode2 = G.halt > 0 ? 'out' : 'in'; } return v;
} });
/** goes over the bridge to platform 2 and back */
const cross = i => { const L = () => [S(16, -9.4), S(26, Z1), S(X, Z1), S(X, Z2), S(26, Z2), S(4 - i * 6, -26.9)]; return { leg: 0, script(p, dt) { p.L ||= L(); if (p.wait > 0) { p.wait -= dt; return 0; } const v = go(p, dt, p.L, 1.05); if (!v) { p.L = [...p.L].reverse(); p.leg = 0; p.wait = 8 + i * 5; } return v; } }; };
export function riders(add) {
  [-30, -23, -17, -11, -6, 7, 13, 18, 26, 31].forEach((x, i) => add(x, -13.4 - (i % 3) * .3, Math.PI, { y: F, ...boards(i, x), load: i % 3 === 1 ? 'bag' : undefined }));
  [-27, -14, -3, 9, 16, 24, 29].forEach((x, i) => add(0, 0, 0, { ...alights(i, x), load: i % 3 === 0 ? 'bag' : undefined }));
  for (const i of [0, 1]) add(16, -9.4, 0, { y: F, ...cross(i), look: i ? lady() : man() }); for (const x of [-14.5, -13.6, -3.7, 12.4]) add(x, -28.55, 0, { y: F, pose: 1, lift: -.24, look: any() }); add(-20, -27, .3, { y: F, act: 'phone' });
}
/** stand at a door while the train waits */
export const nearDoor = p => { if (!(G.halt > 0)) return false; for (const c of G.train || []) if (c.i) for (const e of [-6.7, 6.7]) if (Math.hypot(c.x + Math.sin(c.h) * e - p.x, c.z + Math.cos(c.h) * e - p.z) < 3) return true; return false; };
