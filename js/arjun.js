// Seth Ghat Road between Mela Maidan Chauraha and Imli Chauraha. From a report of March 2026 on the open drains of the town, which names an open and deep drain beside a culvert "from Mela Road towards Seth Ghat", and
// one of its photographs (all carry the same caption, so that it shows this culvert is likely, not certain): parapets of dark old brick with a stepped end, a concrete deck with a cracked joint in the tar, the bank
// eaten away in front of the wall and full of litter, a strip of grey pavers, a tuft of grass, a white water tank, young trees; further on cars along the edge and round and square boards on thin poles.
// Where on the road the culvert lies, and where each tree, car and pole stands, is a guess. Local metres, z = 0 at the edge of the road, the road lies towards +z.
import { hash } from './util.js';
import { rod } from './chowks.js';
import { leafyTree } from './trees.js';
import { steps } from './sarafa.js';
import { spotter } from './melaroad.js';
import { rubbish } from './basti.js';
const BR = ['#5b4a42', '#66534a', '#514139', '#6d5a4e'], GAP = .3, WAY = 7, FAR = WAY + 2 * GAP, LEAF = ['#4f7d2c', '#5f8a34', '#3f6a26', '#8a9a58'];
/** a wall of old brick, course by course a little uneven, with a worn coping */
function old(b, x0, x1, z, h, t = .4, c = 0, cap = '#8b8074') { const n = Math.max(1, Math.round((x1 - x0) / 1.1)), w = (x1 - x0) / n; b.of('brick', () => { for (let i = 0; i < n; i++) b.box(w + .004, h - .1, t + hash(i * 3 + x0) * .03, x0 + (i + .5) * w, 0, z, BR[(i + c) % 4]); }); b.of('cement', () => { for (let i = 0; i < n; i++) if (hash(i * 5.3 + x0 + z) > .14) b.box(w - .012, .1, t + .08, x0 + (i + .5) * w, h - .1, z, i % 2 ? cap : '#7d7268'); }); }
/** both sides, the end and the headwall of a drain that runs away from the road; s is -1 on the near side and 1 beyond the road */
function channel(b, [x0, x1, z, L, deep, wet], s) {
  const a = z - L / 2, e = z + L / 2, road = s < 0 ? e : a, back = s < 0 ? a : e, n = Math.round(L / 1.1), g = L / n;
  b.of('brick', () => { for (const [x, q] of [[x0, 1], [x1, -1]]) for (let i = 0; i < n; i++) b.box(.28, deep + .1 + hash(i * 3.1 + x) * .16, g + .004, x - q * .14, -deep, a + (i + .5) * g, BR[(i + (q > 0 ? 1 : 0)) % 4]); b.box(x1 - x0 + .5, deep + .02, .3, (x0 + x1) / 2, -deep, back + s * .15, BR[2]); b.box(x1 - x0 + .5, deep + .02, .3, (x0 + x1) / 2, -deep, road - s * .13, BR[0]); });
  b.box((x1 - x0) * .62, deep * .62, .02, (x0 + x1) / 2, -deep, road + s * .03, '#0b0b09'); // the opening under the deck
  for (const [x, q] of [[x0, 1], [x1, -1]]) for (let i = 0; i < L * 9; i++) { const Z = a + hash(i * 1.7 + x) * L, y = hash(i * 2.3) < .55 ? .06 : wet + .1 + hash(i) * .5, h = .16 + hash(i * 3.9) * .34, o = hash(i * 7.1) * .3 - .1; for (let k = 0; k < 3; k++) b.tri([x + q * .02, y, Z - .05], [x + q * .02, y, Z + .05], [x + q * (.1 + hash(i + k) * .22), y + h * (k ? .6 : 1), Z + (k - 1) * .12 + o * .3], LEAF[(i + k) % 4]); }
  for (let i = 0; i < 46; i++) { const x = x0 + .15 + hash(i * 4.3) * (x1 - x0 - .3), Z = a + .2 + hash(i * 2.9) * (L - .4), r = .05 + hash(i * 5.7) * .1; b.quad([x - r, wet + .012, Z], [x, wet + .02, Z - r], [x + r, wet + .012, Z], [x, wet + .02, Z + r], ['#dfe3e0', '#5f8a34', '#c9b48a', '#3f78b0', '#6d7f3a', '#e8e4d8'][i % 6]); }
}
/** soil from the drain to the houses */
const bank = (b, x0, x1, z0, z1) => b.of('soil', () => b.box(x1 - x0, .05, Math.abs(z1 - z0), (x0 + x1) / 2, 0, (z0 + z1) / 2, '#8a7656'));
export function pulia(b) {
  b.framed = true; const [D, H, E] = pulia.ditch, X0 = -1.9, X1 = 3.7;
  channel(b, D, -1); channel(b, E, 1);
  // the hole in the bank: a slope of loose earth and litter from the edge of the tar down to the drain
  b.of('soil', () => { const n = 6, y = (i, j) => { const u = i / n, v = j / 4; return .02 - 1.05 * Math.pow(u, 1.25) * (.55 + .45 * v) + (hash(i * 7 + j * 3) - .5) * .1 * (i % n ? 1 : 0); }, p = (i, j) => [H[0] + (H[1] - H[0]) * i / n, y(i, j), H[2] + H[3] / 2 - j / 4 * H[3]]; for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) b.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), ['#7d6a4e', '#8b7657', '#746145'][(i * 2 + j) % 3]); b.box(H[1] - H[0], 1, .1, (H[0] + H[1]) / 2, -1, H[2] - H[3] / 2 - .05, '#6f5c42'); });
  b.of('asphalt', () => { for (let i = 0; i < 9; i++) b.box(.34, .1 + hash(i) * .05, .22 + hash(i * 3) * .22, H[0] + .1 + i * .31, -.05, H[2] + H[3] / 2 + .04, i % 2 ? '#3b3a3a' : '#464443', { ry: (hash(i * 5) - .5) * .5 }); });
  rubbish(b, -2.3, -1.2, 2, 1.1, 60, .4, 5, -.55); rubbish(b, .1, -7.4, 2.2, .8, 50, .3, 8, -.95);
  // concrete deck with a crack at both ends, the parapets
  b.of('cement', () => b.box(X1 - X0, .1, WAY - .1, (X0 + X1) / 2, .012, GAP + WAY / 2, '#a49d92')); for (const x of [X0, X1]) for (let i = 0; i < 12; i++) b.box(.05 + hash(i + x) * .05, .008, WAY / 12 + .02, x + (hash(i * 3 + x) - .5) * .12, .108, GAP + (i + .5) * WAY / 12, '#2c2927', { ry: (hash(i * 7 + x) - .5) * .4 });
  old(b, X0 + .7, X1 + .4, -.08, 1.05); old(b, X0, X0 + .7, -.08, .62, .4, 2); old(b, X0 + .7, X0 + 1.25, -.08, 1.24, .46, 1); old(b, X0 - 1.4, X1 + 3.6, FAR + .1, .86, .38, 1, '#9b8f80'); old(b, X1 + 3.6, X1 + 4.1, FAR + .1, 1.06, .46, 3);
  bank(b, -4.6, D[0], -9.6, H[2] - H[3] / 2); bank(b, D[1], 5.2, -9.6, -.3); bank(b, -4.6, E[0], FAR + .35, FAR + 9.6); bank(b, E[1], 5.2, FAR + .35, FAR + 9.6); bank(b, -4.6, H[0], H[2] - H[3] / 2, -1.3);
  // a strip of grey pavers up to the hole, and the round tuft of grass at its end
  b.of('paver', () => { for (let i = 0; i < 5; i++) b.box(1.02, .07, 1.25, H[0] - .55 - i * 1.03, .03 + hash(i) * .012, -.64, ['#9b9890', '#a5a198', '#918e87'][i % 3], { rz: (hash(i * 3) - .5) * .02 }); });
  for (let i = 0; i < 260; i++) { const a = hash(i * 1.9) * 6.3, r = Math.sqrt(hash(i * 3.3)), x = H[0] - .2 + Math.cos(a) * r * .75, z = -1.65 + Math.sin(a) * r * .5, h = .14 + (1 - r * r) * .26; b.tri([x - .025, .04, z], [x + .025, .04, z], [x + (hash(i) - .5) * .18, .06 + h, z + (hash(i * 5) - .5) * .16], ['#8a9464', '#77854f', '#99a070'][i % 3]); }
  // the white tank beside the wall, on two slabs
  b.box(1.1, .12, 1.1, 3.3, .04, -1.35, '#8f897d'); for (let i = 0; i < 6; i++) { b.cyl(.5, .5, .15, 3.3, .16 + i * .19, -1.35, '#eceeee', { seg: 18 }); b.cyl(.47, .47, .04, 3.3, .31 + i * .19, -1.35, '#d3d8da', { seg: 18 }); } b.cyl(.5, .2, .14, 3.3, 1.3, -1.35, '#eceeee', { seg: 18 }); b.cyl(.22, .22, .07, 3.3, 1.44, -1.35, '#dfe3e4', { seg: 12 }); b.box(.16, .2, .012, 3.3, .8, -.84, '#e0c12f');
  // young trees out of the bank, one large one behind
  leafyTree(b, -2.1, -.3, -3.6, 2.3, 1.15, 1, 3, .9); leafyTree(b, 2.6, 0, -4.3, 2.8, 1.5, 0, 5, .8); leafyTree(b, 4.2, 0, FAR + 4.6, 3.9, 2.6, 1, 9, .74); for (const [x, z] of [[-2.6, -5.2], [3.4, -6.4], [-2.4, FAR + 3], [2.7, FAR + 6.6]]) for (let k = 0; k < 26; k++) { const a = hash(k + x) * 6.3, r = hash(k * 3 + z) * .7, h = .35 + hash(k * 5) * .5; b.tri([x + Math.cos(a) * r - .07, .04, z + Math.sin(a) * r], [x + Math.cos(a) * r + .07, .04, z + Math.sin(a) * r], [x + Math.cos(a) * (r + .2), h, z + Math.sin(a) * (r + .2)], LEAF[k % 4]); }
}
pulia.ditch = [[-1.4, 1.7, -4.75, 8.9, 1.45, -1], [-4.3, -1.4, -1.2, 2.2, .75, -1], [-1.4, 1.7, FAR + 4.75, 8.9, 1.45, -1]];
pulia.solids = [[1.1, -.08, 6, .46, 1.05], [2, FAR + .1, 10.6, .46, .86], [3.3, -1.35, 1, 1, 1.5], [-2.1, -3.6, .3, .3, 3], [2.6, -4.3, .3, .3, 3], [4.2, FAR + 4.6, .5, .5, 4]]; pulia.clear = [[.3, -4.8, 9.8, 10], [.3, FAR + 4.8, 9.8, 10]]; pulia.r = 14; pulia.bare = true; // no paved strip over the hole in the bank
/** [key, draw, a point beside the road that also gives the side, distance from the tar] */
export const PLOTS = [['pulia', pulia, 42.7, -1262.6, GAP]];

/** thin pole with the boards of a shop round the corner */
function boards(b, sign, k) {
  b.framed = true; const c = k % 2 ? '#8c9296' : '#5d3b31', H = 3.7 + hash(k) * .5; b.of('metal', () => { rod(b, [0, 0, 0], [0, H, 0], .035, c, 6); rod(b, [0, H - .15, 0], [.62, H - .15, 0], .018, c, 4); }); b.of('cement', () => b.box(.34, .12, .34, 0, 0, 0, '#a39d90')); const t = k % 3;
  if (t === 0) for (const s of [0, 1]) b.at2(.36, 0, 0, s * Math.PI, () => { const y = H - .62, C = [[.42, '#e07a24'], [.36, '#f0ece0']]; C.forEach(([r, q], j) => { for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, e = a + Math.PI / 6, z = .02 + j * .004; b.tri([0, y, z], [Math.cos(a) * r, y + Math.sin(a) * r, z], [Math.cos(e) * r, y + Math.sin(e) * r, z], q); } }); b.box(.5, .1, .006, 0, y - .02, .03, '#2a4f9a'); b.box(.36, .05, .006, 0, y - .14, .03, '#2a4f9a'); b.box(.2, .12, .006, 0, y + .13, .03, '#b3262b'); });
  else if (t === 1) for (const s of [0, 1]) b.at2(.36, 0, 0, s * Math.PI, () => { const y = H - .72, r = .5; b.quad([0, y - r, .02], [r, y, .02], [0, y + r, .02], [-r, y, .02], '#edc32b'); b.box(.5, .1, .006, 0, y - .05, .024, '#7d1f1a'); b.box(.34, .06, .006, 0, y + .12, .024, '#7d1f1a'); });
  else for (const s of [-1, 1]) b.at2(.42, 0, 0, s > 0 ? 0 : Math.PI, () => { b.box(.78, .55, .02, 0, H - .75, .012, '#d9d5ca'); sign(k % 4 ? 'admission' : 'chaikon', 0, H - .56, .026, .74, 0, .2); b.box(.7, .1, .006, 0, H - .7, .026, '#a3221f'); });
}
export function arjunRoad({ place, nearestRoad, solidAt, addSolid, line, avoid }) {
  const P = steps(line, 1), out = { cars: [], count: { trees: 0, poles: 0, cars: 0 }, spots: [] }, spot = spotter({ nearestRoad, solidAt, avoid }, P, e => e.rank > 1 && !e.lined), busy = [], put = [];
  const free = (p, r) => !busy.some(q => Math.hypot(q.x - p.x, q.z - p.z) < q.r + r), take = (p, r, t) => { busy.push({ x: p.x, z: p.z, r }); out.spots.push({ ...p, t }); };
  for (const d of [-1, 1]) {
    for (let s = 14; s < P.length - 14; s += 11) for (let j = 0; j < 6; j++) { const k = s + j, p = hash(s * 2.7 + d) < .62 && spot(k, d, 1.15, .75); if (!p || !free(p, 2.4) || [-2, 2].some(u => solidAt(p.x + Math.cos(p.h) * u, p.z - Math.sin(p.h) * u, 0, .7) || nearestRoad(p.x + Math.cos(p.h) * u, p.z - Math.sin(p.h) * u, 0, 9, 0)?.e.rank < 2)) continue; const r = hash(k * 4.7 + d); out.count.cars++; take(p, 2.3, 'car'); out.cars.push({ t: ['wagonr', 'hatch', 'erick', 'sedan', 'hatch', 'auto', 'suv'][r * 7 | 0], x: p.x, z: p.z, h: P[k].h + (d > 0 ? 0 : Math.PI), k: 'arjun' }); break; }
    for (let s = 10; s < P.length - 10; s += 14) for (let j = 0; j < 12; j += 2) { let done = false; for (const o of [1.5, 1.1, 2.1, 2.9, .8]) { const p = hash(s * 1.3 + d * 3) < .7 && spot(s + j, d, o, .4); if (!p || !free(p, .9)) continue; const room = [2, 1.4, .8].find(r => !solidAt(p.x, p.z, 4.4, r)); if (!room) continue; const k = s + j; out.count.trees++; take(p, .6, 'tree'); addSolid(p.x, p.z, .5, .5, 0, 4); put.push([{ x: p.x, z: p.z, h: 0, s: k }, b => leafyTree(b, 0, 0, 0, 3.7 + hash(k) * 1, (room > 1.8 ? 2.8 : room > 1 ? 2.1 : 1.6) + hash(k * 1.3) * .5, hash(k * 5) < .45 ? 1 : 0, k + d, .66 + hash(k * 7) * .2)]); done = true; break; } if (done) break; }
    for (let s = 22 + (d > 0 ? 24 : 0); s < P.length - 12; s += 47) for (let j = 0; j < 14; j++) { const p = spot(s + j, d, .55, .12); if (!p || !free(p, .3)) continue; const k = s + j; out.count.poles++; take(p, .2, 'pole'); addSolid(p.x, p.z, .16, .16, 0, 3.5); put.push([{ x: p.x, z: p.z, h: p.h + Math.PI / 2, s: k }, (b, sign) => boards(b, sign, Math.round(s / 23))]); break; }
  }
  // sixty metres of the road are one drawing
  const M = new Map(); for (const q of put) { const i = Math.floor(q[0].s / 60); (M.get(i) ?? M.set(i, []).get(i)).push(q); }
  for (const L of M.values()) { const o = { x: L[0][0].x, z: L[0][0].z, h: 0, r: 40 }; place(o, (b, sign) => { b.framed = true; for (const [p, draw] of L) b.at2(p.x - o.x, 0, p.z - o.z, p.h, () => draw(b, sign)); }); }
  return out;
}
