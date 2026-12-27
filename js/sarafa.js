// The road from Sankata Devi Chauraha to Sadar Chauraha after press photographs: dark tar with a double centre line, edge lines and a zebra crossing, blue sheets stretched from the shops over
// the edge of the road and carts under umbrellas (June 2026); at Sankata Devi the only traffic signal of the town, black lamps on a yellow arm, switched off (August 2025: out of order twice in
// three months). Where the crossings, sheets and carts stand along the road is a guess, only the kinds and the crossing with the signal are known.
import { hash } from './util.js';
import { rod } from './chowks.js';
import { stall } from './mainroad.js';
import { SARAFA, MAIN, HOSP, KACH, BUS, slot } from './chaurai.js';
const PAINT = ['#aaa69a', '#9c988c', '#b3afa3', '#8b877b'];
/** points every d metres: { x, z, h, s } */
export function steps(L, d) { const o = []; let run = 0, next = 0; for (let i = 1; i < L.length; i++) { const [ax, az] = L[i - 1], [bx, bz] = L[i], l = Math.hypot(bx - ax, bz - az), h = Math.atan2(bx - ax, bz - az); for (; next < run + l; next += d) { const t = (next - run) / l; o.push({ x: ax + (bx - ax) * t, z: az + (bz - az) * t, h, s: next }); } run += l; } o.len = run; return o; }
export function sarafa({ place, nearestRoad, solidAt, addSolid }) {
  const snap = q => { const f = nearestRoad(q.x, q.z, 1, 6, 0), n = f && f.e.lined === 2 && f.d < 1.6 ? f : { x: q.x, z: q.z, h: q.h, e: { w: 7 } }; const h = Math.cos(n.h - q.h) < 0 ? n.h + Math.PI : n.h; return { x: n.x, z: n.z, h, w: n.e.w, s: q.s }; }, P = steps(SARAFA, 2).map(snap), end = P.length * 2, off = (q, l, f = 0) => [q.x + Math.cos(q.h) * l + Math.sin(q.h) * f, q.z - Math.sin(q.h) * l + Math.cos(q.h) * f];
  // is there another road under this spot? then the line breaks off
  const own = (x, z) => { const n = nearestRoad(x, z, 1, 6, 0); return n && n.e.lined === 2; }, zebra = [26, 74, 214, end - 30];
  for (let i = 0; i < P.length; i += 30) { const g = P.slice(i, i + 31), c = g[g.length >> 1]; if (!c) continue; place({ x: c.x, z: c.z, h: 0, r: 40 }, b => {
    const strip = (p, q, l0, l1, col, y = .112) => { const a = off(p, l0), e = off(q, l0), f = off(q, l1), d = off(p, l1); b.quad([a[0] - c.x, y, a[1] - c.z], [e[0] - c.x, y, e[1] - c.z], [f[0] - c.x, y, f[1] - c.z], [d[0] - c.x, y, d[1] - c.z], col); };
    for (let k = 1; k < g.length; k++) { const p = g[k - 1], q = g[k]; if (!p || !q || p.s < 13 || q.s > end - 15 || Math.hypot(q.x - p.x, q.z - p.z) > 4 || zebra.some(z => Math.abs(z - p.s - 1) < 2.6)) continue; const r = hash(p.s * 1.7), col = PAINT[r * 4 | 0], w = p.w / 2 - .45;
      if (r > .06) strip(p, q, -.2, -.1, col); if (hash(p.s * 2.9) > .1) strip(p, q, .1, .2, col); for (const s of [-1, 1]) if (hash(p.s * 3.1 + s) > .16 && own(...off(p, s * (w + .3)))) strip(p, q, Math.min(s * w, s * (w + .11)), Math.max(s * w, s * (w + .11)), PAINT[hash(p.s + s) * 4 | 0]); }
    for (const z of zebra) { const p = g.find(p => p && Math.abs(p.s - z) < 1); if (!p || p === g[g.length - 1]) continue; const n = Math.floor((p.w - .8) / 1.1); for (let j = 0; j < n; j++) { const l = -p.w / 2 + .5 + j * 1.1, A = off(p, l, -1.5), B = off(p, l, 1.5), C = off(p, l + .55, 1.5), D = off(p, l + .55, -1.5); b.quad(...[A, B, C, D].map(a => [a[0] - c.x, .113, a[1] - c.z]), PAINT[(hash(j + z) * 3) | 0]); } }
  }); }
  // sheets over the edge of the road and carts beneath umbrellas
  const SHEET = ['#2467b8', '#2a70c4', '#1f5ca6', '#d9b52a', '#2f73b9', '#6a3f8f'], put = []; for (let s = 20, k = 0; s < end - 20; s += 13, k++) for (const d of [-1, 1]) { const r = hash(k * 7.7 + d); if (r > .5) continue; const p = P[s >> 1]; if (!p) continue; const cart = r < .2, o = p.w / 2 + (cart ? .75 : 1.25), [x, z] = off(p, d * o), n = nearestRoad(x, z, 0, 12, 0); if (!n || n.d < n.e.w / 2 + .3 || [-1.4, 0, 1.4].some(u => { const [X, Z] = off(p, d * (o + .2), u); return solidAt(X, Z, 0, cart ? .45 : .2); })) continue; put.push({ x, z, h: p.h - d * Math.PI / 2, cart, k, r }); if (cart) addSolid(x, z, 1.9, 1, p.h - d * Math.PI / 2, 1); }
  for (const q of put) place({ x: q.x, z: q.z, h: q.h, r: 4 }, (b, sign) => { b.framed = true; if (q.cart) return stall(b, sign, [0, 2, 1][q.k % 3]);
    const C = SHEET[(q.r * 97) % 6 | 0], X = 2.2, y = hash(q.k) * .25; for (const s of [-1, 1]) rod(b, [s * X, 0, 1.05], [s * (X - .05), 2.45 + y, .95], .03, '#a98a5a', 5); rod(b, [-X, 2.45 + y, .95], [X, 2.42 + y, .95], .025, '#a98a5a', 5);
    b.of('sheet', () => { const n = 4; for (let i = 0; i < n; i++) { const a = -X - .1 + (2 * X + .2) * i / n, e = a + (2 * X + .2) / n, m = u => Math.sin((u + X) / (2 * X) * Math.PI), z1 = 1.15, z0 = -1.2, hi = 3.05 + y, lo = 2.44 + y, M = u => hi * .5 + lo * .5 - .16 * m(u) - .05; for (const [A, B] of [[a, e]]) { const R = [[[A, lo, z1], [B, lo, z1], [B, M(B), 0], [A, M(A), 0]], [[A, M(A), 0], [B, M(B), 0], [B, hi, z0], [A, hi, z0]]]; for (const [p0, p1, p2, p3] of R) { b.quad(p0, p1, p2, p3, C); b.quad(p1, p0, p3, p2, C); } b.quad([A, lo - .2, z1 + .02], [B, lo - .2, z1 + .02], [B, lo, z1], [A, lo, z1], C); } } }); });
  return put.length;
}
/** the signal: a yellow post with an arm over the road, four black lamps in a row, four more on the post */
export function signalAt({ place, nearestRoad, solidAt, addSolid }, cx, cz) {
  const o = []; for (let i = 0; i < 48 && o.length < 2; i++) for (const r of [8, 9.5, 11, 12.5]) { const a = i * 2.4, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r, n = nearestRoad(x, z, 1, 14, 0), g = n && n.d - n.e.w / 2; if (!n || g < .4 || g > 1.6 || solidAt(x, z, 0, .35) || o.some(q => Math.hypot(q.x - x, q.z - z) < 12)) continue; o.push({ x, z, h: Math.atan2(n.x - x, n.z - z) }); break; }
  for (const q of o) { addSolid(q.x, q.z, .4, .4, 0, 6); place({ x: q.x, z: q.z, h: q.h, r: 5 }, b => { const Y = '#e3a81c', K = '#17181a'; b.framed = true; b.box(.5, .25, .5, 0, 0, 0, '#8f8a7c'); b.cyl(.11, .09, 6.1, 0, 0, 0, Y, { seg: 8 }); rod(b, [0, 5.95, 0], [0, 6.15, 4.3], .06, Y, 6); rod(b, [0, 5.1, 0], [0, 6, 1.1], .035, Y, 5);
    b.box(.2, .42, 1.7, 0, 5.9, 4.6, K, { bottom: true }); b.box(.2, 1.7, .42, 0, 2.5, .3, K, { bottom: true }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { b.box(.03, .3, .3, s * .11, 5.96, 3.96 + i * .41, '#2c2e31'); b.box(.03, .3, .3, s * .11, 2.6 + i * .4, .3, '#2c2e31'); b.box(.14, .03, .32, s * .16, 6.27, 3.96 + i * .41, K); } }); }
  return o;
}
/** flex boards on bare side walls that show above or between the shops, as at Arya Kanya Chauraha (December 2026). What they advertise is invented, and so is every place */
export function hoardings({ place, solidAt }, buildings) {
  const near = (x, z) => [SARAFA, MAIN, HOSP, KACH, BUS].some(L => { for (let i = 1; i < L.length; i++) { const [ax, az] = L[i - 1], dx = L[i][0] - ax, dz = L[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); if (Math.hypot(ax + dx * t - x, az + dz * t - z) < 15) return true; } return false; });
  const put = []; for (const b of buildings) { if (b.use || !(b.h > 5.5) || !near(b.x, b.z)) continue; const c = Math.cos(b.th), q = Math.sin(b.th), W = Math.min(3.6, b.d - 1.2), H = W * .56, v = b.d / 2 - W / 2 - .5, y = Math.min(3.4, b.h - H - .5); if (W < 2 || y < 2) continue;
    for (const s of [-1, 1]) { const at = (u, w) => [b.x + u * c + w * q, b.z - u * q + w * c], X = s * b.w / 2; if (hash(b.x * 1.3 + s) > .94 || [1, 3, 5].some(o => [-W / 2, 0, W / 2].some(k => solidAt(...at(X + s * o, v + k), y + .3, .1)))) continue; const [x, z] = at(X, v); if (put.some(p => Math.hypot(p.x - x, p.z - z) < 9)) continue; put.push({ x, z, h: b.th + s * Math.PI / 2, W, H, y }); } }
  put.forEach((p, i) => place({ x: p.x, z: p.z, h: p.h, r: 3 }, (b, sign) => { b.framed = true; b.box(p.W, p.H, .07, 0, p.y, .1, '#5d5347', { bottom: true }); sign('hb' + i % 6, 0, p.y + .06, .15, p.W - .1, 0, p.H - .12); for (const s of [-1, 1]) b.box(.05, p.H + .3, .05, s * p.W * .4, p.y - .15, .04, '#7d8286', { bottom: true }); }));
  return put.length;
}
/** what shopkeepers put out on the footpath: cartons in heaps, red chairs one in the other, stools, a blue drum, buckets (photographs of November 2026). The kinds are seen, the places are a guess */
export function outside({ place, nearestRoad, solidAt, addSolid }) {
  const put = []; for (const L of [SARAFA, MAIN, HOSP, KACH, BUS]) { const P = steps(L, 1); for (let i = 18; i < P.length - 14; i += 12) for (const d of [-1, 1]) { if (!slot(i, d)) continue; const q = P[i], n = nearestRoad(q.x, q.z, 1, 6, 0); if (!n) continue;
    for (const o of [1.7, 1.3, 2.2, 2.7, 1, 3.2]) { const D = d * (n.e.w / 2 + o), x = n.x + Math.cos(q.h) * D, z = n.z - Math.sin(q.h) * D, m = nearestRoad(x, z, 0, 14, 0); if (!m || m.d < m.e.w / 2 + .7 || solidAt(x, z, 0, .5) || ![1.5, 3, 4.5].some(e => solidAt(x + Math.cos(q.h) * d * e, z - Math.sin(q.h) * d * e, 1, .1))) continue; const h = q.h - d * Math.PI / 2, k = Math.floor(hash(i * 5.3 + d) * (L === KACH || L === BUS ? 6 : 4)); put.push([x, z, h, k]); addSolid(x, z, k ? 1.1 : 1.5, .8, h, k ? .9 : 1.5); place({ x, z, h, r: 2 }, (b, sign) => thing(b, k, i, sign)); break; } } }
  return put;
}
const PRINT = ['#c9b08a', '#c23a4e', '#d9dcd8', '#d98a2a', '#b8986c', '#3f7f5a'];
function thing(b, k, s, sign) {
  b.framed = true; const R = i => hash(s * 3.7 + i), stack = (x, z, n, c) => { for (const [u, v] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) b.box(.035, .42, .035, x + u, 0, z + v, c); for (let i = 0; i < n; i++) b.box(.46, .035, .44, x, .4 + i * .07, z, c); b.box(.44, .46, .04, x, .44 + n * .07, z - .22, c, { tx: .85 }); for (const u of [-.23, .23]) b.box(.04, .035, .4, x + u, .62 + n * .07, z, c); },
    stool = (x, z, n, c) => { for (let i = 0; i < n; i++) b.box(.32, .06, .32, x, .42 + i * .07, z, i % 2 ? '#e2b52a' : c); b.box(.36, .42, .36, x, 0, z, c, { tx: .8, tz: .8 }); };
  if (k === 0) { for (let i = 0; i < 4; i++) for (let y = 0, n = 2 + (R(i) * 2.6 | 0); y < n; y++) { const c = PRINT[R(i * 9 + y) * 6 | 0], x = -.56 + i * .37, z = (R(i + y * 3) - .5) * .08; b.box(.35, .31, .42, x, y * .32, z, '#cbb48c'); b.box(.24, .17, .012, x, y * .32 + .07, z + .216, c); } return; }
  if (k > 3) { /* a board on iron legs that narrows the way (report of June 2026) */ for (const u of [-.52, .52]) { b.box(.04, 1.75, .04, u, 0, 0, '#4a4e52'); b.box(.04, .04, .6, u, 0, 0, '#4a4e52'); } b.box(1.1, .72, .04, 0, .95, 0, '#5d5347', { bottom: true }); sign('hb' + Math.floor(R(2) * 6), 0, .97, .03, 1.06, 0, .68); return; }
  if (k === 1) { stack(-.28, 0, 4 + (R(1) * 5 | 0), '#c4281f'); stool(.32, .1, 2, '#c4281f'); return; }
  if (k === 2) { b.cyl(.27, .27, .82, -.25, 0, 0, '#1f62a8', { seg: 14 }); for (const y of [.25, .55]) b.cyl(.285, .285, .04, -.25, y, 0, '#1a5490', { seg: 14 }); b.cyl(.24, .24, .01, -.25, .815, 0, '#17303f', { seg: 14 }); stool(.32, .05, 3, '#2a55b0'); return; }
  for (let i = 0; i < 3; i++) { const x = -.36 + i * .36, c = ['#2d8f5a', '#c4281f', '#2a6fc0', '#e2b52a'][R(i) * 4 | 0]; for (let y = 0; y < 3 + R(i + 5) * 3; y++) b.cyl(.13, .165, .12, x, y * .1, 0, c, { seg: 11 }); } b.box(.5, .3, .34, .1, 0, -.32, '#a3392f'); 
}
