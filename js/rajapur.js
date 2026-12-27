// Kheri Road from Saujanya Chowk to Rajapur Chauraha after two press photographs and several reports. Between the canal and Rajapur the road was widened from 7 to 14 m with a divider, 930 m, from February 2025
// to spring 2026. Photograph of March 2026: dark new tar, a sloping concrete divider, a pale concrete apron from the shops to a strip of loose bricks at the tar, brown iron poles with three arms like a trident.
// Photograph of July 2025: houses with their fronts broken off, stacks of new bricks, a bamboo ladder. That some of it still stands about, and where each thing stands, is a guess.
import { hash } from './util.js';
import { rod } from './chowks.js';
import { steps } from './sarafa.js';
import { melaRoad, spotter } from './melaroad.js';
import { stallAt, kindOf } from './pul.js';
/** a tapering iron pole whose arms bend up like a trident */
function trident(b, sign, k) {
  const C = ['#6b4a3c', '#7a5444', '#5d4a42'][k % 3], H = 9; b.of('metal', () => { b.cyl(.13, .13, 3.2, 0, 0, 0, C, { seg: 8 }); b.cyl(.1, .1, 3, 0, 3.2, 0, C, { seg: 8 }); b.cyl(.075, .07, H - 6.2, 0, 6.2, 0, C, { seg: 8 }); for (const [y, w] of [[H - 1.5, .95], [H - .5, .7]]) { for (const s of [-1, 1]) { rod(b, [0, y - .35, 0], [s * w, y, 0], .035, C, 5); rod(b, [s * w, y, 0], [s * w, y + .35, 0], .03, C, 5); b.cyl(.05, .06, .16, s * w, y + .35, 0, '#d9d4c6', { seg: 6 }); } } b.cyl(.05, .06, .16, 0, H, 0, '#d9d4c6', { seg: 6 }); });
  b.cyl(.2, .2, .35, 0, 0, 0, '#a49a8a', { seg: 8 }); if (k % 3 === 0) { b.box(.42, .55, .24, 0, 1.5, .24, '#7f8a8d'); rod(b, [.1, 2.05, .2], [.06, 6.4, .1], .018, '#151515', 4); }
}
/** pale concrete from the shops to the road, in slabs, with broken bricks along the tar */
function apron(b, A, B, m) {
  const L = (q, o, y) => { const [x, z] = q.pt(o); return [x - m.x, y, z - m.z]; }, face = (q, c) => b.quad(...(A.d > 0 ? q : q.reverse()), c), far = Math.min(A.w, B.w) - .05, k = A.s * 1.7 + A.d, c = ['#cbbfa9', '#c3b7a2', '#d0c5b0', '#bfb39f'][hash(k) * 4 | 0];
  b.of('soil', () => face([L(A, -.08, .1), L(B, -.08, .1), L(B, .5, .1), L(A, .5, .1)], '#a48f6d')); b.of('cement', () => { face([L(A, .42, .13), L(B, .42, .13), L(B, far, .15), L(A, far, .15)], c); face([L(A, .42, .06), L(B, .42, .06), L(B, .42, .13), L(A, .42, .13)], '#8d8678'); });
  for (let i = 0; i < 5; i++) if (hash(i * 3 + k) < .6) { const t = hash(i * 7 + k), p = L(A, .1 + hash(i + k) * .28, 0), q = L(B, .1 + hash(i + k) * .28, 0); b.box(.21, .07, .1, p[0] + (q[0] - p[0]) * t, .08, p[2] + (q[2] - p[2]) * t, ['#a4543c', '#8f4a37', '#b56a4e'][i % 3], { ry: hash(i * 5 + k) * 3 }); }
}
/** new bricks in a stack, a ladder of bamboo, sand */
function building(b, k) {
  b.framed = true; const C = ['#b0573c', '#a24e36', '#bb6447', '#984730']; for (let y = 0; y < 9; y++) for (let i = 0; i < 7; i++) if (y < 7 || hash(i * 3 + y + k) < .5) b.box(.23, .078, .5, -.85 + i * .24, y * .08, (y % 2) * .02, C[(i * 3 + y * 5 + k) % 4]);
  rod(b, [1, 0, .5], [1.25, 3.1, -.35], .035, '#b59a5e', 6); rod(b, [1.42, 0, .5], [1.6, 3.1, -.35], .035, '#b59a5e', 6); for (let i = 1; i < 9; i++) { const t = i / 9.5; rod(b, [1 + .25 * t, 3.1 * t, .5 - .85 * t], [1.42 + .18 * t, 3.1 * t, .5 - .85 * t], .02, '#a58a50', 5); }
  b.of('soil', () => b.cyl(.75, .1, .45, -1.9, 0, .1, '#c2ab80', { seg: 11 }));
}
export function rajapurRoad(kit) {
  const { line, near, place, solidAt, nearestRoad, addSolid, avoid } = kit, R = melaRoad({ ...kit, line, kind: 6, trees: .16, poles: trident, apron }), K = melaRoad({ ...kit, line: near, kind: 5, trees: .5 }), out = { cars: [...R.cars, ...K.cars], count: [R.count, K.count], stacks: [] };
  const P = steps(line, 1), spot = spotter({ nearestRoad, solidAt, avoid }, P, e => e.lined === 6); let last = -99; for (let s = 24; s < P.length - 20; s += 3) { if (s - last < 95) continue; const d = hash(s * 1.9) < .5 ? 1 : -1; for (const o of [3, 2.4, 3.8]) { const p = spot(s, d, o, 1.1); if (!p || out.cars.some(c => Math.hypot(c.x - p.x, c.z - p.z) < 4) || [-2, 2].some(u => solidAt(p.x + Math.cos(p.h) * u, p.z - Math.sin(p.h) * u, .3, .5))) continue; last = s; out.stacks.push([p.x | 0, p.z | 0]); addSolid(p.x, p.z, 1.8, .7, p.h, .8); place({ x: p.x, z: p.z, h: p.h, r: 4 }, b => building(b, s)); break; } }
  return out;
}
/** a shed of blue corrugated sheet between two piers, with a strip of roof in front */
function bluesheet(b) {
  b.framed = true; b.of('metal', () => { b.box(5.6, 2.9, .06, 0, 0, -.9, '#5f83a8'); for (let i = 0; i < 28; i++) b.box(.07, 2.9, .03, -2.7 + i * .2, 0, -.86, i % 2 ? '#7599bd' : '#547799'); for (const s of [-1, 1]) b.box(.06, 2.9, 1.8, s * 2.8, 0, 0, '#5a7ea3'); b.box(5.9, .06, 2.6, 0, 2.9, .2, '#6f8397', { bottom: true }); });
  b.of('wood', () => b.box(5.2, .06, .5, 0, .85, .75, '#7d5434', { bottom: true })); for (let i = 0; i < 4; i++) b.box(.5, .8, .5, -1.9 + i * 1.25, 0, -.4, ['#a8332c', '#2f6fb0', '#c9b98a', '#3f7a4c'][i]);
}
/** What stands on the tar under the flyover: carts at the piers, a tin shed, benches. Only its middle strip is used, so that vehicles can cross. */
export function under(place, addSolid, at, piers, len) {
  const cars = Object.assign([], { keep: [] }), pt = (s, l, h = 0) => { const q = at(s); return { x: q.x + Math.cos(q.h) * l, z: q.z - Math.sin(q.h) * l, h: q.h + h, r: 4 }; }, P = piers.filter(s => s > 0 && s < len + 4);
  P.forEach((s, i) => { for (const [d, l, side, k] of [[4.2, 3.4, 1, i * 2], [-4.2, -3.2, -1, i * 2 + 4], [8, 3.2, 1, i * 3 + 1]]) { if (s + d > len - 3 || s + d < 16 || P.some(q => Math.abs(q - s - d) < 2.4)) continue; const p = pt(s + d, l, side * Math.PI / 2); addSolid(p.x, p.z, 2.7, 2, p.h, 2.4); place(p, (b, sign) => stallAt(b, sign, k)); if (!/covered|gumti/.test(kindOf(k))) cars.keep.push({ x: p.x - Math.sin(p.h) * 1.35, z: p.z - Math.cos(p.h) * 1.35, h: p.h, cook: kindOf(k) === 'cart' }); } });
  if (P.length > 1) { const p = pt((P[0] + P[1]) / 2 + 1, -2.6, -Math.PI / 2); addSolid(p.x, p.z, 5.8, 1.9, p.h, 2.9); place(p, bluesheet); }
  for (const [t, s, l, turn] of [['erick', 30, 1.2, 0], ['erick', 52, .4, 0], ['auto', 56.5, .6, 0], ['auto', 61, .2, Math.PI], ['bike', 48, -.6, 1.2], ['scooter', 47, .5, 1.3]]) { const q = pt(s, l, turn); if (P.some(k => Math.abs(k - s) < 2.4 && Math.abs(l) > 1.2)) continue; cars.push({ t, x: q.x, z: q.z, h: q.h, k: 'rajapur' }); }
  return cars;
}
