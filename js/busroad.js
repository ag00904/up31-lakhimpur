// Bus Station Road and the road from Gandhi Vidyalaya to Guru Gobind Singh Chowk, after press photographs of July to September 2026: a low divider painted yellow and black with a hedge on it and black twin
// lamps, a brick wall with big trees behind it and flex banners on poles above it, white cars and taxis standing along the wall, e-rickshaws in a crowd, roadways buses waiting at the roadside by the
// chowk, folding barriers in red and blue at the nose of the divider, green direction signs. Reports: three or four buses at a time wait there, others in front of the depot while it is rebuilt.
// Where each vehicle and banner stands, and what the banners say, is a guess.
import { hash } from './util.js';
import { rod } from './chowks.js';
import { crown, leafyTree } from './trees.js';
import { steps } from './sarafa.js';
import { spotter } from './melaroad.js';
import { VIDYA, BUSES } from './chaurai.js';
const Y = '#dfa526', K = '#1d1e20', W = 1.1;
/** a length of the divider; it runs along z */
export function hedge(b, len) {
  b.framed = true; const n = Math.max(1, Math.round(len / 1.15)), s = len / n;
  for (let i = 0; i < n; i++) for (const d of [-1, 1]) b.box(.2, .46, s, d * (W / 2 - .1), 0, -len / 2 + (i + .5) * s, i % 2 ? Y : K);
  for (const e of [-1, 1]) b.box(W, .46, .22, 0, 0, e * (len / 2 - .05), e > 0 ? Y : K); b.of('soil', () => b.box(W - .4, .36, len, 0, 0, 0, '#6f5b41'));
  for (let z = -len / 2 + .7, i = 0; z < len / 2 - .5; z += .82, i++) if (hash(i * 3.1 + len) > .1) crown(b, (hash(i) - .5) * .12, .74 + hash(i * 5) * .14, z, .46 + hash(i * 7) * .16, .95, 1, i, .72 + hash(i * 9) * .25, 9);
  for (let z = -len / 2 + 3; z < len / 2 - 1; z += 24) { b.cyl(.1, .07, 6.2, 0, .4, z, '#17181a', { seg: 7 }); b.cyl(.12, .12, .12, 0, 2.7, z, Y, { seg: 7 }); for (const u of [-1, 1]) { rod(b, [0, 6.3, z], [u * .6, 6.75, z], .035, '#17181a'); rod(b, [u * .6, 6.75, z], [u * 1.15, 6.55, z], .035, '#17181a'); b.cyl(.34, .06, .3, u * 1.15, 6.25, z, '#17181a', { seg: 9 }); b.box(.3, .08, .3, u * 1.15, 6.18, z, '#fff0c0', { glow: 1, bottom: true }); } }
}
hedge.wide = W;
/** the wall of the school with trees behind and banners above; +z is the street */
export function schoolwall(b, sign, len, k, bare = false) {
  b.framed = true; const n = Math.max(1, Math.round(len / 3.1)), s = len / n; b.of('brick', () => { b.box(len, 1.8, .24, 0, 0, 0, '#96523d'); for (let i = 0; i <= n; i++) b.box(.4, 2.05, .4, -len / 2 + i * s, 0, 0, '#8a4a37'); }); b.of('cement', () => { b.box(len, .1, .36, 0, 1.8, 0, '#a59c8b'); b.box(len, .5, .27, 0, 0, 0, '#cfc8b8'); });
  for (let x = -len / 2 + 2.5, i = 0; x < len / 2 - 1; x += 6.2, i++) leafyTree(b, x, 0, -2.6 - hash(i + k) * 1.4, 4 + hash(i * 3 + k), 3 + hash(i * 5 + k) * .9, 0, i + k * 3, .7 + hash(i * 7 + k) * .2);
  for (let x = -len / 2 + 3.4, i = 0; !bare && x < len / 2 - 2.6; x += 6.4 + hash(i + k) * 2, i++) { if (hash(i * 2.7 + k) > .84) continue; const w = 4 + hash(i * 3.3 + k) * 1, h = w * .4, y = 2.3 + hash(i * 1.7 + k) * .35; for (const u of [-1, 1]) { const pole = hash(i + u) < .5; rod(b, [x + u * w * .46, 0, .3], [x + u * w * .46 + (pole ? u * .06 : 0), y + h + (pole ? .8 : .1), .3], pole ? .045 : .06, pole ? '#c3a164' : '#6b4438', 6); } b.box(w + .1, h + .08, .03, x, y - .04, .37, '#8c887d', { bottom: true }); sign('fx' + (i + k) % 5, x, y, .42, w, 0, h); }
}
/** a folding barrier on wheels: slats below blue, above red, with yellow marks */
export function barrier(b, w = 2.4) {
  b.framed = true; for (const u of [-w / 2, 0, w / 2]) { b.box(.1, .75, .1, u, .1, 0, '#27336b'); b.box(.1, .72, .1, u, .85, 0, '#a32a2c'); for (const y of [.75, 1.35]) b.box(.11, .16, .11, u, y, 0, '#e8b62c'); b.box(.1, .1, .8, u, .1, 0, '#27336b'); for (const z of [-.34, .34]) b.cyl(.05, .05, .05, u, .02, z, '#17181a', { seg: 7 }); }
  const n = Math.round(w / .17); for (let i = 1; i < n; i++) { const u = -w / 2 + i * w / n; b.box(.09, .5, .025, u, .32, i % 2 ? .03 : -.03, '#2b3a78'); b.box(.09, .52, .025, u, .82, i % 2 ? .03 : -.03, '#9c2b2d'); }
}
/** green direction signs on a grey pole */
export function signpost(b, sign) {
  b.framed = true; b.cyl(.06, .05, 4.3, 0, 0, 0, '#8d949a', { seg: 7 }); b.box(.5, .2, .5, 0, 0, 0, '#a49a8a');
  for (const [i, y, u] of [[0, 3.75, 1], [1, 3.3, 1], [2, 2.85, -1]]) { const w = 1.6, x = u * w * .4; b.box(w, .38, .04, x, y, .07, '#1d6b52', { bottom: true }); for (const s of [1, -1]) b.tri([x + u * w / 2, y, .07 + s * .02], [x + u * (w / 2 + .22), y + .19, .07], [x + u * w / 2, y + .38, .07 + s * .02], '#1d6b52'), b.tri([x + u * w / 2, y + .38, .07 + s * .02], [x + u * (w / 2 + .22), y + .19, .07], [x + u * w / 2, y, .07 + s * .02], '#1d6b52'); for (const s of [0, Math.PI]) sign('dir' + i, x, y + .01, s ? .035 : .105, w - .06, s, .36); }
}
/** what stands along the roads: waiting buses, rows of e-rickshaws, taxis and cars at the wall. Comes back as standing vehicles */
export function busRoad({ place, nearestRoad, solidAt, addSolid, line, avoid, noses }) {
  const cars = [], LEN = { bus: 8.6, bus2: 8.6, erick: 2.78, auto: 2.65, hatch: 3.43, wagonr: 3.66, sedan: 4, suv: 4 };
  const clear = (x, z, h, t) => { const L = LEN[t] / 2; for (let u = -L; u <= L; u += .6) if (solidAt(x + Math.sin(h) * u, z + Math.cos(h) * u, 0, t[1] === 'u' && t[0] === 'b' ? 1.05 : .7)) return false; return !cars.some(c => Math.hypot(c.x - x, c.z - z) < (LEN[c.t] + LEN[t]) / 2 + .7); };
  const side = (p, t) => { for (const u of [-LEN[t] / 2 - 1, 0, LEN[t] / 2 + 1]) for (const v of [2.2, 4]) { const x = p.x + Math.cos(p.h) * u - Math.sin(p.h) * v, z = p.z - Math.sin(p.h) * u - Math.cos(p.h) * v, n = nearestRoad(x, z, 0, 12, 0); if (n && n.d < n.e.w / 2 + .2) return true; } return false; }; // the mouth of a side street stays free
  const put = (t, p, h) => p && !side(p, t) && clear(p.x, p.z, h, t) && cars.push({ t, x: p.x, z: p.z, h, k: 'busroad' });
  // buses wait on the left side of their way, nose to tail with room to pull out
  for (const [L, d, from, to, step] of BUSES) { const P = steps(L, 1), spot = spotter({ nearestRoad, solidAt, avoid: [] }, P, e => e.rank > 1); for (let s = from, i = 0; s < Math.min(to, P.length - 1); i++) { const t = hash(s * 1.7) < .62 ? 'bus' : 'bus2', h = P[s].h + (d > 0 ? 0 : Math.PI) + (hash(s) - .5) * .05; let ok = 0; for (const o of [.35, .1, -.3]) { const p = spot(s, d, o, -1); if (put(t, p, h)) { ok = 1; break; } } s += ok ? step : 2; } }
  // Gandhi Vidyalaya: cars and taxis along the wall, e-rickshaws and autos in a row on the other side
  { const P = steps(VIDYA, 1), spot = spotter({ nearestRoad, solidAt, avoid }, P, e => e.rank > 1); for (let s = 4; s < P.length - 4; s++) { const r = hash(s * 2.3); for (const o of [1.1, .7]) put(['sedan', 'hatch', 'wagonr', 'sedan', 'suv', 'hatch'][r * 6 | 0], spot(s, 1, o, -1), P[s].h + (hash(s * 5) - .5) * .06); if (s % 23 < 14) for (const o of [1.2, .8]) put(r < .8 ? 'erick' : 'auto', spot(s, -1, o, -1), P[s].h + Math.PI + .25 + r * .3); } }
  // and in twos and threes along the rest of the way
  { const P = steps(line, 1), spot = spotter({ nearestRoad, solidAt, avoid }, P, e => e.rank > 1); for (const d of [-1, 1]) for (let s = 16; s < P.length - 12; s++) { const row = Math.floor(s / 47); if (s % 47 > 9 || hash(row * 4.1 + d) > .6) continue; put(hash(s * 1.9) < .75 ? 'erick' : 'auto', spot(s, d, .5, -1), P[s].h + (d > 0 ? 0 : Math.PI) - .22); } }
  // opposite the Nagar Palika nothing stands on the open map: a wall with trees closes the row there, a guess
  { const P = steps(line, 1); for (let s = 139; s < 169; s += 5) { const q = P[s], n = nearestRoad(q.x, q.z, 1, 6, 0); if (!n) continue; const D = n.e.w / 2 + 2.7, x = n.x + Math.cos(q.h) * D, z = n.z - Math.sin(q.h) * D, h = q.h - Math.PI / 2; if (solidAt(x, z, 0, 1.6) || nearestRoad(x, z, 0, 9, 0).e !== n.e) continue; addSolid(x, z, 5, .4, h, 2); place({ x, z, h, r: 4 }, (b, sign) => schoolwall(b, sign, 5, s, true)); } }
  // barriers and signs at the ends of the divider
  for (const [i, q] of noses.entries()) { const f = [Math.sin(q.h), Math.cos(q.h)], at = (u, v) => ({ x: q.x + f[0] * v + Math.cos(q.h) * u, z: q.z + f[1] * v - Math.sin(q.h) * u, h: q.h, r: 3 }), A = at(0, 1), B = at(0, -.6); if (Math.cos(q.h) > 0) { addSolid(A.x, A.z, 1.7, .5, A.h, 1.5); place(A, b => barrier(b, 1.7)); } place(B, (b, sign) => signpost(b, sign)); }
  return { cars };
}
