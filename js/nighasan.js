// Nighasan Road after one press photograph and several reports. Photograph of June 2025: red-brown iron poles beside grey concrete ones, bare brick and weathered houses, a small tree at the edge, heaps of earth and
// broken concrete from the new culverts, motorcycles in a dense stream, a home guard in khaki with a red cap waving them through. Reports of June 2025 and June 2026: 7 m widened to 10 m, two culverts rebuilt at
// the same time and finished since. What the engineering works, the marble shops and the feed depot put outside their doors is a guess from their trade, and so is where the culverts lie.
import { hash } from './util.js';
import { rod } from './chowks.js';
import { steps } from './sarafa.js';
import { spotter } from './melaroad.js';
/** new iron gates and window grilles leaning in a row outside an engineering works, red with primer */
function gates(b) {
  b.framed = true; b.of('metal', () => { rod(b, [-2.2, 0, -.5], [-2.2, 2, -.5], .035, '#4a4744', 6); rod(b, [2.2, 0, -.5], [2.2, 2, -.5], .035, '#4a4744', 6); rod(b, [-2.2, 1.9, -.5], [2.2, 1.9, -.5], .035, '#4a4744', 6);
    for (let g = 0; g < 4; g++) { const x = -1.65 + g * 1.08, w = .95, H = g % 3 === 1 ? 1.3 : 2.05, c = ['#8d3b2c', '#9a4433', '#5d6266', '#86382b'][g], p = (u, y) => [x + u * w / 2, .06 + y, .28 - y * .36]; for (const u of [-1, 1]) rod(b, p(u, 0), p(u, H), .028, c, 5); for (const y of [0, H * .5, H]) rod(b, p(-1, y), p(1, y), .024, c, 5); for (let i = 1; i < 7; i++) { const u = -1 + i / 3.5; rod(b, p(u, 0), p(u, H), .011, c, 4); } if (g % 2) for (const u of [-.5, .5]) for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, e = a + Math.PI / 4; rod(b, p(u + Math.cos(a) * .3, H * .75 + Math.sin(a) * .16), p(u + Math.cos(e) * .3, H * .75 + Math.sin(e) * .16), .012, c, 4); } } });
  for (let i = 0; i < 9; i++) rod(b, [-2.4, .05 + (i / 3 | 0) * .06, .75 + i % 3 * .08], [2.3 - hash(i) * .5, .05 + (i / 3 | 0) * .06, .75 + i % 3 * .08], .028, i % 2 ? '#6f4a38' : '#7c7f82', 5);
  b.box(.42, .4, .3, 2.7, 0, .3, '#c9762b'); b.box(.3, .06, .2, 2.7, .4, .3, '#2b2d30'); rod(b, [2.55, .3, .44], [1.7, .03, 1.15], .014, '#1a1a1c', 4);
}
/** slabs of marble and granite standing on edge against a wooden rack */
function slabs(b, k) {
  b.framed = true; for (const x of [-1.5, 0, 1.5]) { b.box(.1, 1.35, .1, x, 0, -.45, '#7a5638'); rod(b, [x, 1.25, -.45], [x, .05, .55], .04, '#7a5638', 5); }
  const C = ['#e9e6df', '#cfc3ad', '#4b4a4c', '#dccfb8', '#7d4f43', '#b9c2c0', '#35383b', '#efece6'], V = ['#b9b4aa', '#a8977a', '#77757a', '#b79a72', '#a5776a', '#93a09d', '#5f646a', '#c4beb2'];
  for (const [n, X] of [[5, -.85], [5, .85]]) for (let i = 0; i < n; i++) { const q = (i * 3 + k + (X > 0 ? 2 : 0)) % 8, w = 1.35 + hash(i + k + X) * .3, H = 1.5 - i * .13 + hash(i * 3 + k) * .08, z = -.3 + i * .09, x = X + (hash(i * 5 + k + X) - .5) * .22; b.box(w, H, .03, x, .05, z, C[q], { rx: -.2 });
    for (let j = 0; j < 4; j++) { const y = H * (.15 + hash(j + i * 7 + k) * .7), u = (hash(j * 3 + i) - .5) * w * .7, o = z + .021 - y * .2; rod(b, [x + u - .12, .05 + y - .1, o + .02], [x + u + .14, .05 + y + .08, o - .016], .006, V[q], 3); } }
  for (let i = 0; i < 5; i++) b.box(.62, .035, .62, 2.25, i * .037, .1, C[(i * 3 + k) % 8], { ry: hash(i) * .1 });
}
/** sacks of cattle feed in a stack, one open in front */
function sacks(b, k) {
  b.framed = true; const C = ['#e8e0c8', '#d9cfae', '#e6e4da', '#cdbf95']; b.of('cloth', () => { for (let y = 0; y < 5; y++) for (let i = 0; i < 4 - (y > 3 ? 1 : 0); i++) { const x = -1.2 + i * .8 + (y % 2) * .12, c = C[(i + y * 2 + k) % 4]; b.box(.74, .2, .5, x, y * .21, 0, c, { ry: (hash(i * 3 + y) - .5) * .12 }); b.box(.5, .1, .012, x, y * .21 + .05, .252, i % 2 ? '#3f8a4c' : '#b5402f'); b.box(.05, .2, .08, x - .37, y * .21, .1, '#b59a63'); } });
  b.of('cloth', () => b.cyl(.3, .26, .5, .9, 0, .75, C[0], { seg: 10 })); b.cyl(.25, .25, .02, .9, .5, .75, '#a8894e', { seg: 10 });
}
/** the low wall at the end of a new culvert, and what is left of the digging beside it */
function parapet(b, k, heap) {
  b.framed = true; b.of('cement', () => { b.box(4.2, .55, .28, 0, 0, 0, '#b4aea2'); b.box(4.36, .08, .4, 0, .55, 0, '#c4beb1'); for (const x of [-2, 2]) b.box(.4, .72, .42, x, 0, 0, '#bdb7aa'); }); for (let i = 0; i < 6; i++) b.box(.36, .2, .012, -1.5 + i * .6, .2, .146, i % 2 ? '#1c1c1e' : '#e2b52c');
  if (heap) for (let i = 0; i < 26; i++) { const a = hash(i * 1.9 + k) * 6.3, r = Math.sqrt(hash(i * 3.7 + k)) * 1.1, s = .16 + hash(i * 5.1) * .3; b.box(s * 1.4, s * .7, s, 3.4 + Math.cos(a) * r * .8, Math.max(0, .5 - r * .45) * hash(i), -.4 + Math.sin(a) * r * .55, ['#a99a80', '#b3a68e', '#8f8776', '#9a5a44'][i % 4], { ry: a, rx: hash(i) - .5 }); }
}
export function nighasanRoad({ place, nearestRoad, solidAt, addSolid, line, avoid, names }) {
  const P = steps(line, 1), spot = spotter({ nearestRoad, solidAt, avoid: [] }, P, e => e.lined === 1), out = { yards: 0, culverts: 0, cars: [], spots: [] };
  for (const [name, draw, w, d, h] of [['Kotakpura Engineering Works', gates, 5, 1.2, 1.9], ['Shree Shyam Marbles and Tiles', slabs, 3.6, 1.1, 1.4], ['Shree Krishna Granites & Tiles', slabs, 3.6, 1.1, 1.4], ['Lakhimpur Feed Depot', sacks, 3.2, 1, 1.1]]) {
    const q = names.find(o => o.name === name); if (!q) continue; const f = [Math.sin(q.h), Math.cos(q.h)]; find: for (const u of [0, 2.2, -2.2, 3.4, -3.4, 4.8, -4.8]) for (let v = .7; v < 4; v += .3) { const x = q.x + f[0] * v + f[1] * u, z = q.z + f[1] * v - f[0] * u, n = nearestRoad(x, z, 0, 16, 0); if (!n || n.d < n.e.w / 2 + d / 2 + .3) continue; if ([-.5, -.25, 0, .25, .5].some(t => [-.4, .5].some(r => solidAt(x + f[1] * w * t + f[0] * d * r, z - f[0] * w * t + f[1] * d * r, .3, .1)))) continue; const k = Math.round(q.x); out.yards++; out.spots.push({ x, z, h: q.h, name }); addSolid(x, z, w, d, q.h, h); place({ x, z, h: q.h, r: 4 }, b => draw(b, k)); break find; } }
  for (const s0 of [142, 486]) for (const d of [-1, 1]) for (let s = s0; s < s0 + 24; s++) { const p = spot(s, d, .75, .25); if (!p || [-2.1, 2.1].some(u => solidAt(p.x + Math.cos(p.h) * u, p.z - Math.sin(p.h) * u, .3, .3) || nearestRoad(p.x + Math.cos(p.h) * u, p.z - Math.sin(p.h) * u, 0, 9, 0)?.e.rank < 2)) continue; out.culverts++; out.spots.push({ ...p, name: 'culvert' }); addSolid(p.x, p.z, 4.4, .4, p.h, .7); const room = !solidAt(p.x + Math.cos(p.h) * 3.4, p.z - Math.sin(p.h) * 3.4, .2, .9); place({ x: p.x, z: p.z, h: p.h, r: 5 }, b => parapet(b, s, room && d > 0)); break; }
  return out;
}
