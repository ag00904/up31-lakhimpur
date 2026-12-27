// The ordinary houses along the lanes, with a front that has real depth. Shapes after news photographs of Shiv Colony, Gangotri Nagar and
// Hidayat Nagar (August 2025, July 2026): wide painted iron gates, a dark painted foot, upper floors that lean out over the lane on a coloured
// slab, walls of bare brick between cement pillars, coolers on window frames, ramps over the drain. Which house has what is invented.
// Local metres: the front stands at z = F, x runs along it. `far` holds what is seen from a distance, `near` only what is drawn close by.
import { hash } from './util.js';

const WALL = ['#ece6d8', '#f0e7cf', '#e9dcc0', '#e3e0d6', '#f2ede2', '#dfe6dc', '#cfe0dc', '#e8cfae', '#ecd0c0', '#bcd3df', '#e9d98e', '#c9dcb4', '#7fc3bb', '#d9b48c', '#d8d3c8', '#c7c2b6', '#e6c1b0', '#f4f0e8'];
const DADO = ['#3b3e41', '#2f3134', '#4a4744', '#6b3a30', '#7b4a38', '#5d6468', '#8a7f6f'], EDGE = ['#a8322a', '#8f2f28', '#b8ae9c', '#d9d2c2', '#35607a', '#7a3a2c', '#c9803a', '#4d6b50'];
const GATE = ['#4b3f92', '#8a4a28', '#c4632c', '#2f5f8a', '#2c5a44', '#6e2a24', '#d9dcdc', '#3d4348', '#7a5a34', '#a8b0b3', '#1f6f73', '#8f2a2a'], GLASS = ['#2a3a40', '#243c52', '#1f2a2e', '#3a4a44'], LEAF = ['#6b4a30', '#4f6b58', '#7a3f2c', '#2f5870', '#8a6a42', '#4a4f4c'];
const CEM = '#a8a294', BRICK = '#c98263', IRON = '#33383b', DEEP = '#1d1b19', CLOTH = ['#b5473a', '#e0d8c4', '#3f6f93', '#d9a83a', '#6d8f5a', '#e6e2da', '#7b3a86'], GREEN = ['#4f8a35', '#6da544', '#3f6b2c'];
export const DEPTH = 1.3;

/** houses that get such a front: homes with their face to a lane. Wide footprints are several homes side by side. */
export function pickHomes(W, { nearestRoad, solidAt }) {
  let n = 0; for (const b of W.buildings) { if (b.kind !== 0 && b.kind !== 2 || b.part || b.hid || b.ghar || b.deep || b.wide || b.names || b.use || b.khap || b.w < 3 || b.d < 3.2 || b.fl > 4 || b.i >= 900000) continue;
    const s = Math.sin(b.th), c = Math.cos(b.th), x = b.x + b.d / 2 * s, z = b.z + b.d / 2 * c, r = nearestRoad(x, z, 0, 16, 0); if (!r) continue; const g = r.d - r.e.w / 2; if (g > 13 || (r.x - x) * s + (r.z - z) * c < r.d * .5) continue;
    if (solidAt(x + 1.1 * s, z + 1.1 * c, 0, .2)) continue; b.mk = true; b.deep = b.d > 5 ? DEPTH : .8; b.gapTo = g; n++; }
  W.homes = n;
}

/** wall from x0 to x1 and y0 to y1 at depth z, with openings [x0, x1, y0, y1, depth of the reveal] that do not share a column */
function wall(b, x0, x1, y0, y1, z, holes, col, age, mat = 'plaster') {
  b.of(mat, () => { const q = (a, c, d, e) => c - a > .01 && e - d > .01 && b.quad([a, d, z], [c, d, z], [c, e, z], [a, e, z], col, age); let x = x0;
    for (const [a, c, d, e, r = .16] of [...holes].sort((p, q) => p[0] - q[0])) { q(x, a, y0, y1); q(a, c, y0, d); q(a, c, e, y1); x = c; const k = z - r; b.quad([a, d, z], [a, d, k], [a, e, k], [a, e, z], col); b.quad([c, d, k], [c, d, z], [c, e, z], [c, e, k], col); b.quad([a, e, k], [c, e, k], [c, e, z], [a, e, z], col); b.quad([a, d, z], [c, d, z], [c, d, k], [a, d, k], CEM); }
    q(x, x1, y0, y1); });
}
/** a window in its opening. style 0 sliding glass, 1 wooden shutters, 2 open hole of an unfinished house, 3 blue glass with a white frame */
function window_(far, near, x, y, w, h, z, style, H, o = {}) {
  const k = z - .15, lit = H(71) < .5 ? .75 : 0, X0 = x - w / 2, X1 = x + w / 2; const g = style === 1 && !o.open ? o.leaf : style === 2 ? DEEP : GLASS[style === 3 ? 1 : H(72) * 4 | 0];
  far.of('plain', () => far.quad([X0, y, k], [X1, y, k], [X1, y + h, k], [X0, y + h, k], g, 0, style === 1 && !o.open || style === 2 ? 0 : lit)); if (near.none || style === 2) return;
  const f = style === 1 ? o.leaf : style === 3 ? '#e6e8e6' : ['#8d9496', '#6b4a30', '#d8d8d2'][H(73) * 3 | 0], bar = (a, c, d, e, q, C) => near.quad([a, d, q], [c, d, q], [c, e, q], [a, e, q], C), t = .055;
  bar(X0, X1, y, y + t, k + .03, f); bar(X0, X1, y + h - t, y + h, k + .03, f); bar(X0, X0 + t, y, y + h, k + .03, f); bar(X1 - t, X1, y, y + h, k + .03, f); bar(x - t / 2, x + t / 2, y, y + h, k + .035, f);
  if (style === 1 && !o.open) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const Y = y + .12 + (h - .2) * i / 6; bar(x + s * w / 4 - w / 4 + .1, x + s * w / 4 + w / 4 - .1, Y, Y + .035, k + .02, '#2a211a'); }
  else if (H(74) < .55) bar(X0 + t, X0 + t + w * (.2 + H(75) * .25), y + t, y + h - t, k + .012, CLOTH[H(76) * 7 | 0]); // a curtain half drawn
  const G = o.iron || IRON, zz = z - .03, n = Math.max(3, Math.round(w / .16)); if (H(77) < .8) { if (H(78) < .6) { for (let i = 1; i < n; i++) { const X = X0 + w * i / n; bar(X - .008, X + .008, y, y + h, zz, G); } for (const q of [.2, .5, .8]) bar(X0, X1, y + h * q - .011, y + h * q + .011, zz + .003, G); } else for (let j = 1, m = Math.round(h / .19); j < m; j++) { const Y = y + h * j / m; bar(X0, X1, Y - .009, Y + .009, zz, G); if (j < 4) bar(X0 + w * j / 4 - .012, X0 + w * j / 4 + .012, y, y + h, zz + .003, G); } }
  near.box(w + .16, .06, .1, x, y - .06, z + .03, CEM, { bottom: true });
}
/** sunshade slab */
const chhajja = (b, x0, x1, y, z, out, col) => { b.box(x1 - x0, .09, out, (x0 + x1) / 2, y, z + out / 2, col, { bottom: true }); };
/** one leaf of an iron gate, x from a to c, in six patterns seen on the lanes */
export function leafOf(b, a, c, y, h, z, kind, col, col2) {
  const w = c - a, m = (a + c) / 2, bar = (x0, x1, y0, y1, q, C) => b.quad([x0, y0, q], [x1, y0, q], [x1, y1, q], [x0, y1, q], C), box = (W, Hh, x, Y, C, D = .04) => b.box(W, Hh, D, x, Y, z + .02, C, { bottom: true });
  if (kind !== 4) { box(.07, h, a + .035, y, col, .06); box(.07, h, c - .035, y, col, .06); box(w, .07, m, y, col, .06); box(w, .07, m, y + h - .07, col, .06); }
  if (kind === 0) { for (let i = 0, n = Math.round(h * .5 / .085); i < n; i++) { const Y = y + h * .45 + i * .085; b.quad([a + .07, Y, z + .045], [c - .07, Y, z + .045], [c - .07, Y + .07, z + .012], [a + .07, Y + .07, z + .012], col); } bar(a + .12, c - .12, y + h * .3, y + h * .41, z + .012, '#cfcfd6'); for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) { const X = a + .16 + (w - .32) * (i + .5) / 9, Y = y + h * .32 + j * h * .045; bar(X - .02, X + .02, Y, Y + .035, z + .016, '#4a4670'); } for (let i = 1; i < 6; i++) box(.045, h * .24, a + w * i / 6, y + .07, col); }
  else if (kind === 1) { const g = (R, X, Y, sy = 1.7) => b.geo(new b.THREE.TorusGeometry(R, .02, 4, 18), col2, { x: X, y: Y, z: z + .035, sy }); g(w * .36, m, y + h * .52); for (const s of [-1, 1]) { const Y = y + h * .52, D = h * .29; for (const [ya, yb] of [[Y - D, y + .1], [Y + D, y + h - .1]]) { const p = [m + s * w * .12, ya], q = [m + s * w * .4, yb]; b.quad([p[0] - .02, p[1], z + .03], [p[0] + .02, p[1], z + .03], [q[0] + .02, q[1], z + .03], [q[0] - .02, q[1], z + .03], col2); b.quad([q[0] - .02, q[1], z + .03], [q[0] + .02, q[1], z + .03], [p[0] + .02, p[1], z + .03], [p[0] - .02, p[1], z + .03], col2); } } bar(m - .02, m + .02, y + .07, y + h - .07, z + .03, col2); }
  else if (kind === 2) for (let i = 0, n = Math.round(h / .17); i < n; i++) { const Y = y + .08 + (h - .16) * i / n; box(w - .14, (h - .16) / n - .035, m, Y, i % 3 === 1 ? col2 : col); }
  else if (kind === 3) { for (let X = a + .1; X < c - .08; X += .1) b.quad([X, y + .07, z + .012], [X + .05, y + .07, z + .035], [X + .05, y + h - .07, z + .035], [X, y + h - .07, z + .012], col); for (const s of [-1, 1]) b.quad([m - s * (w / 2 - .06), y + .08, z + .05], [m - s * (w / 2 - .14), y + .08, z + .05], [m + s * (w / 2 - .06), y + h - .08, z + .05], [m + s * (w / 2 - .14), y + h - .08, z + .05], col2); }
  else if (kind === 4) { box(.05, h, a + .025, y, col); box(.05, h, c - .025, y, col); for (let j = 0; j <= 7; j++) bar(a, c, y + (h - .03) * j / 7, y + (h - .03) * j / 7 + .03, z + .02, col); for (let i = 1, n = Math.round(w / .15); i < n; i++) bar(a + w * i / n - .009, a + w * i / n + .009, y, y + h, z + .024, col); bar(a, c, y, y + h * .34, z + .01, col); }
  else { for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { const X = a + w * (i * 2 + 1) / 4, Y = y + .14 + j * (h - .2) / 3; box(w / 2 - .16, (h - .2) / 3 - .1, X, Y, col2, .025); box(w / 2 - .3, (h - .2) / 3 - .26, X, Y + .08, col, .05); } for (let i = 0; i < 6; i++) { const X = a + w * (i + .5) / 6; b.tri([X - .035, y + h, z + .02], [X + .035, y + h, z + .02], [X, y + h + .16, z + .02], '#c9a94a'); } }
}
/** railing between two points at floor height y. 0 bars, 1 steel pipes, 2 pierced brick wall, 3 low wall with a rail */
function railing(far, near, xa, za, xb, zb, y, kind, c, wallCol) {
  const L = Math.hypot(xb - xa, zb - za), th = Math.atan2(-(zb - za), xb - xa), mx = (xa + xb) / 2, mz = (za + zb) / 2; if (L < .1) return;
  if (kind > 1) far.at2(mx, 0, mz, th, () => far.box(L, kind === 2 ? .85 : .5, .09, 0, y, 0, wallCol)); else far.at2(mx, 0, mz, th, () => { far.box(L, .05, .05, 0, y + .95, 0, c, { bottom: true }); far.box(L, .04, .04, 0, y + .5, 0, c); });
  if (near.none) return; near.at2(mx, 0, mz, th, () => { if (kind === 0) { near.box(L, .04, .04, 0, y + .06, 0, c); for (let i = 0, n = Math.max(1, Math.round(L / .14)); i <= n; i++) near.quad([-L / 2 + L * i / n - .01, y, .02], [-L / 2 + L * i / n + .01, y, .02], [-L / 2 + L * i / n + .01, y + .95, .02], [-L / 2 + L * i / n - .01, y + .95, .02], c); }
    else if (kind === 1) { for (const q of [.27, .73]) near.box(L, .035, .035, 0, y + q, 0, c); for (let i = 0, n = Math.max(1, Math.round(L / 1.1)); i <= n; i++) near.box(.05, 1, .05, -L / 2 + .03 + (L - .06) * i / n, y, 0, c); }
    else if (kind === 2) { near.box(L + .06, .07, .16, 0, y + .85, 0, CEM, { bottom: true }); for (let i = 0, n = Math.max(1, Math.round(L / .24)); i < n; i++) for (let j = 0; j < 3; j++) { const X = -L / 2 + L * (i + .5 + (j % 2) * .5 - .25) / n, Y = y + .14 + j * .23; if (Math.abs(X) > L / 2 - .1) continue; near.quad([X - .055, Y, .052], [X + .055, Y, .052], [X + .055, Y + .13, .052], [X - .055, Y + .13, .052], '#4a443b'); } }
    else { near.box(L, .04, .04, 0, y + .95, 0, c); for (let i = 0, n = Math.max(1, Math.round(L / .6)); i <= n; i++) near.box(.03, .46, .03, -L / 2 + .02 + (L - .04) * i / n, y + .5, 0, c); } });
}

/** the front of one building; b as it stands on the map, before the body steps back */
export function facade(far, near, b, age) {
  far.at(b.x, 0, b.z, b.th); near.at(b.x, 0, b.z, b.th); const F = b.d / 2, B = F - b.deep, top = b.fl * b.fh, k = b.w > 8.6 ? Math.round(b.w / 6.2) : 1, u = b.w / k, HH = b.h;
  for (let a = 0; a < k; a++) unit(far, near, b, age, -b.w / 2 + a * u, -b.w / 2 + (a + 1) * u, F, B, top, a, k);
  // the two outer cheeks and the strip of roof between the body and the front
  const raw = b.kind === 2; for (const s of [-1, 1]) { const x = s * b.w / 2, h = top + .72, c = raw ? BRICK : WALL[hash(b.i * 1.7 + (s > 0 ? k - 1 : 0) * 31) * WALL.length | 0]; far.of(raw || hash(b.i * 3.3 + s) < .5 ? 'brick' : 'plaster', () => far.quad([x, 0, s > 0 ? F : B], [x, 0, s > 0 ? B : F], [x, h, s > 0 ? B : F], [x, h, s > 0 ? F : B], raw || hash(b.i * 3.3 + s) < .5 ? BRICK : c, .5)); }
  far.of('cement', () => far.quad([-b.w / 2, top, F], [b.w / 2, top, F], [b.w / 2, top, B], [-b.w / 2, top, B], '#b5ae9f'));
}
function unit(far, near, b, age0, x0, x1, F, B, top, a, k) {
  const id = b.i * 1.7 + a * 31, H = q => hash(id * 1.13 + q * 7.9), w = x1 - x0, m = (x0 + x1) / 2, fh = b.fh, raw = b.kind === 2, age = Math.min(1, Math.max(.02, age0 + (H(1) - .5) * .5)), side = H(2) < .5 ? -1 : 1, S = x => m + side * x;
  const rawUp = raw || b.fl > 1 && H(3) < .2, col = WALL[hash(id) * WALL.length | 0], col2 = H(4) < .3 ? WALL[H(5) * WALL.length | 0] : col, edge = raw ? '#9b958a' : EDGE[H(6) * EDGE.length | 0], neat = !raw && age < .38, dado = raw || H(7) > .78 ? null : DADO[H(8) * DADO.length | 0], dh = .45 + H(9) * .5, reach = Math.min(1.35, Math.max(.35, (b.gapTo ?? 1.3) - .12)), pl = H(10) < .26 && reach > .9 && b.fh > 2.9 ? .5 + H(11) * .22 : .12 + (H(10) < .55 ? .3 : .08 * H(11));
  const gw0 = Math.min(3.3, w - .9), type = raw ? (H(12) < .7 ? 'gate' : 'door') : w < 3.5 ? (H(12) < .6 ? 'door' : 'gate') : H(12) < .5 ? 'gate' : H(12) < .73 ? 'door' : H(12) < .87 ? 'veranda' : 'shutter';
  const iron = ['#33383b', '#5f2a24', '#4d6b78', '#e4e4de', '#2f5a48'][H(13) * 5 | 0], leaf = LEAF[H(14) * 6 | 0], ws = raw ? (H(15) < .5 ? 2 : 1) : neat ? 3 : H(15) < .5 ? 1 : 0, wm = c => c ? 'brick' : 'plaster', gc = GATE[H(16) * GATE.length | 0], gk = raw && H(17) < .5 ? 3 : H(17) * 6 | 0, gc2 = gk === 2 ? (gc === '#c4632c' ? '#2c6a4c' : '#c4632c') : gk === 1 ? '#efe6cf' : gk === 3 ? '#8d9496' : '#b3b8b8';
  const holes = []; let wx = null, dx = null, dw = 1.05;
  // ---- ground floor: one big opening, and windows where there is still room
  if (type === 'gate') { dw = Math.max(1.7, Math.min(gw0, 2.3 + H(18) * 1)); dx = S((w > dw + 1.9 ? 1 : 0) * -(w / 2 - dw / 2 - .32)); const r = w - dw - .7; if (r > 1.15) wx = [S(w / 2 - r / 2 - .2), Math.min(1.35, r - .3)]; }
  else if (type === 'door') { dx = S(w > 3.6 ? -(w / 2 - 1.05) : 0); if (w > 3.6) { const r = w - 1.9; wx = [S(w / 2 - r / 2 - .1), Math.min(1.5, r - .6)]; } }
  else if (type === 'veranda') { dw = w - .64; dx = m; } else { dw = Math.min(w - .7, 3.1); dx = S(w > dw + 1.9 ? -(w / 2 - dw / 2 - .32) : 0); const r = w - dw - .7; if (r > 1.15) wx = [S(w / 2 - r / 2 - .2), Math.min(1.35, r - .3)]; }
  const y0 = type === 'shutter' ? .1 : pl, dh2 = Math.min(fh - .55 - y0 * .6, type === 'gate' ? 2.2 + H(19) * .3 : type === 'veranda' ? 2.35 : type === 'shutter' ? 2.4 : 2.05), deep = type === 'veranda' || type === 'gate' && gk === 4 || type === 'gate' && H(20) < .16, open = type === 'gate' && gk !== 4 && deep; holes.push([dx - dw / 2, dx + dw / 2, y0, y0 + dh2, deep ? F - B - .03 : .14]);
  if (wx) holes.push([wx[0] - wx[1] / 2, wx[0] + wx[1] / 2, y0 + .9, y0 + .9 + 1.15, .16]);
  wall(far, x0, x1, 0, fh, F, holes, raw ? BRICK : col, raw ? 0 : age, wm(raw));
  const ox0 = dx - dw / 2, ox1 = dx + dw / 2, zb = deep ? B + .035 : F - .13;
  far.of(deep ? 'plaster' : type === 'door' ? 'wood' : 'metal', () => far.quad([ox0, y0, zb], [ox1, y0, zb], [ox1, y0 + dh2, zb], [ox0, y0 + dh2, zb], deep ? (type === 'veranda' ? '#8f8878' : '#3a352f') : type === 'door' ? leaf : type === 'shutter' ? '#8f979a' : gc));
  if (deep) { far.of('plain', () => far.box(.95, 1.98, .04, dx + side * dw * .12, y0, zb + .02, type === 'veranda' ? leaf : DEEP)); if (type === 'veranda') { far.box(w > 5.4 ? .26 : .01, dh2, .26, S(.2), y0, F - .13, col); far.of('plain', () => { if (dw > 3) far.quad([dx - side * dw * .34 - .5, y0 + .85, zb + .02], [dx - side * dw * .34 + .5, y0 + .85, zb + .02], [dx - side * dw * .34 + .5, y0 + 1.95, zb + .02], [dx - side * dw * .34 - .5, y0 + 1.95, zb + .02], GLASS[0], 0, .7); }); } }
  if (open) for (const s of [-1, 1]) far.at2(dx + s * dw / 2, 0, F - .05, s * -1.25, () => far.of('metal', () => far.box(dw / 2 - .04, dh2 - .12, .04, -s * dw / 4, y0 + .04, 0, gc)));
  if (dado) for (const [p, q] of [[x0, ox0], [ox1, x1]]) if (q - p > .05) far.of('cement', () => far.box(q - p, dh, .05, (p + q) / 2, 0, F + .005, dado));
  if (wx) window_(far, near, wx[0], y0 + .9, wx[1], 1.15, F, ws === 3 ? 0 : ws, q => H(q + 100), { leaf, iron, open: H(21) < .3 });
  if (wx) chhajja(far, wx[0] - wx[1] / 2 - .2, wx[0] + wx[1] / 2 + .2, y0 + 2.14, F, .45, raw ? CEM : edge === '#a8322a' || edge === '#8f2f28' ? edge : '#c3b9a4');
  // ---- upper floors
  const up = b.fl < 2 ? 0 : raw ? (H(30) < .3 ? 2 : 0) : H(30) < .42 ? 1 : H(30) < .72 ? 2 : H(30) < .86 ? 3 : 0, jut = Math.min(up === 2 ? .75 : .95, reach + .1), rk = rawUp ? 2 : neat ? 1 : [0, 0, 2, 3][H(31) * 4 | 0], rc = neat ? '#c9d0d3' : iron, uc = rawUp ? BRICK : col2, Z = up === 2 ? F + jut : F;
  for (let f = 1; f < b.fl; f++) { const y = f * fh, W2 = w - .02, n = w > 4.8 ? 2 : 1, hs = [], door = up === 1 || up === 3;
    if (up === 3) hs.push([x0 + .3, x1 - .3, y + .02, y + 2.45, F - B - .03]); else for (let i = 0; i < n; i++) { const X = x0 + w * (i + .5) / n, dr = door && i === (side > 0 ? 0 : n - 1); hs.push(dr ? [X - .48, X + .48, y + .05, y + 2.1, .16, 1] : [X - Math.min(.7, w / n / 2 - .35), X + Math.min(.7, w / n / 2 - .35), y + .9, y + 2.1, .16]); }
    wall(far, x0, x1, y, y + fh, Z, hs, uc, rawUp ? 0 : age, wm(rawUp));
    if (up === 2) { for (const s of [-1, 1]) { const X = s < 0 ? x0 : x1; far.of(wm(rawUp), () => far.quad([X, y, s > 0 ? Z : F], [X, y, s > 0 ? F : Z], [X, y + fh, s > 0 ? F : Z], [X, y + fh, s > 0 ? Z : F], uc, rawUp ? 0 : age)); } if (f === 1) far.of('cement', () => far.box(W2, .2, jut + .08, m, y - .2, F + jut / 2 + .04, edge, { bottom: true })); }
    else if (up === 1) far.of('cement', () => far.box(W2, .16, jut, m, y - .13, F + jut / 2, edge, { bottom: true })); else far.box(W2, .14, .1, m, y - .1, F + .04, edge, { bottom: true });
    if (up === 1) { railing(far, near, x0 + .06, F + jut - .06, x1 - .06, F + jut - .06, y + .03, rk, rc, uc); for (const X of [x0 + .06, x1 - .06]) railing(far, near, X, F, X, F + jut - .06, y + .03, rk, rc, uc); if (jut > .6) far.box(W2, .1, jut + .05, m, y + fh - .32 + (f < b.fl - 1 ? .02 : 0), F + jut / 2, f < b.fl - 1 ? edge : '#c3b9a4', { bottom: true }); }
    if (up === 3) { const r = hs[0]; far.of('plaster', () => far.quad([r[0], r[2], B + .035], [r[1], r[2], B + .035], [r[1], r[3], B + .035], [r[0], r[3], B + .035], uc)); far.of('plain', () => { far.box(.9, 2, .04, m - side * w * .2, y + .03, B + .05, leaf); if (w > 3.8) far.quad([m + side * w * .2 - .55, y + .9, B + .06], [m + side * w * .2 + .55, y + .9, B + .06], [m + side * w * .2 + .55, y + 2, B + .06], [m + side * w * .2 - .55, y + 2, B + .06], GLASS[1], 0, .7); }); railing(far, near, r[0], F - .08, r[1], F - .08, y + .03, rk === 2 ? 0 : rk, rc, uc); }
    else hs.forEach((r, i) => { const X = (r[0] + r[1]) / 2, ww = r[1] - r[0]; if (r[5]) { far.of('wood', () => far.quad([r[0], r[2], F - .15], [r[1], r[2], F - .15], [r[1], r[3], F - .15], [r[0], r[3], F - .15], leaf)); panels(near, X, r[2], ww, r[3] - r[2], F - .15, leaf); return; } window_(far, near, X, r[2], ww, r[3] - r[2], Z, ws, q => H(q + 140 + f * 30 + i * 9), { leaf, iron, open: H(22 + f + i) < .3 }); if (up !== 1 || jut <= .6) chhajja(far, r[0] - .18, r[1] + .18, r[3] + .1, Z, .42, rawUp ? CEM : edge); });
    if (rawUp) for (const X of [x0 + .13, x1 - .13]) far.of('cement', () => far.box(.26, fh, .06, X, y, Z + .01, CEM)); }
  if (raw) { for (const X of [x0 + .13, x1 - .13]) far.of('cement', () => far.box(.26, fh, .06, X, 0, F + .01, CEM)); far.of('cement', () => far.box(w, .16, .05, m, y0 + dh2 + .03, F + .01, CEM)); }
  // ---- roof edge
  const T = b.fl > 1 && up === 2 ? Z : F, rt = raw || rawUp ? (H(40) < .55 ? 4 : 0) : neat ? 1 : [0, 0, 2, 3][H(40) * 4 | 0];
  far.of('cement', () => far.box(w, .18, T - F + .24, m, top - .1, (T + F) / 2 + .1, rawUp ? '#9b958a' : edge, { bottom: true })); if (T > F) far.of('cement', () => far.quad([x0, top + .05, T], [x1, top + .05, T], [x1, top + .05, F], [x0, top + .05, F], '#b5ae9f'));
  if (rt === 4) { for (const X of [x0 + .2, x1 - .2]) { far.box(.25, .9 + H(41) * .5, .25, X, top, T - .16, CEM); for (const q of [-.07, .07]) far.quad([X + q - .012, top + .8, T - .1], [X + q + .012, top + .8, T - .1], [X + q + .05, top + 2.1, T - .1], [X + q + .03, top + 2.1, T - .1], '#6b3a24'); } } else if (rt === 1) railing(far, near, x0 + .05, T - .08, x1 - .05, T - .08, top + .06, 1, rc, uc); else if (rt === 0) { far.of(wm(rawUp), () => far.box(w - .01, .72, .14, m, top, T - .07, uc, { paint: rawUp ? 0 : age })); far.box(w + .04, .07, .24, m, top + .72, T - .07, rawUp ? CEM : edge, { bottom: true }); } else railing(far, near, x0 + .02, T - .08, x1 - .02, T - .08, top + .05, rt === 2 ? 2 : 3, rc, uc);
  if (rt !== 4) for (const X of T > F ? [x0 + .06, x1 - .06] : []) far.of(wm(rawUp), () => far.box(.12, .6, T - F, X, top + .04, (T + F) / 2, uc));
  if (near.none) return;

  // ==== close by only
  const n1 = near, door1 = (x, y, ww, h, z) => { panels(n1, x, y, ww, h, z, leaf); for (const s of [-1, 1]) n1.box(.08, h + .06, .1, x + s * (ww / 2 - .01), y, z + .05, raw ? '#6b5a48' : '#5a4030'); n1.box(ww + .14, .08, .1, x, y + h - .04, z + .05, raw ? '#6b5a48' : '#5a4030'); };
  n1.of('metal', () => { if (type === 'gate' && !open) { const mid = dw > 2.6 && H(23) < .4 ? dx + dw * .16 : dx, z = deep ? F - .1 : F - .11; leafOf(n1, ox0 + .02, mid - .012, y0 + .03, dh2 - .06, z, gk, gc, gc2); leafOf(n1, mid + .012, ox1 - .02, y0 + .03, dh2 - .06, z, gk, gc, gc2); n1.box(.2, .05, .05, mid, y0 + dh2 * .44, z + .07, '#2a2a2a'); n1.box(.07, .1, .04, mid, y0 + dh2 * .44 - .1, z + .09, '#b08a3c'); if (gk === 4 && H(24) < .6) n1.of('cloth', () => n1.quad([ox0 + .05, y0 + .7, F - .3], [ox0 + dw * .45, y0 + .7, F - .34], [ox0 + dw * .45, y0 + dh2 - .05, F - .34], [ox0 + .05, y0 + dh2 - .05, F - .3], CLOTH[H(25) * 7 | 0])); }
    if (open) for (const s of [-1, 1]) n1.at2(dx + s * dw / 2, 0, F - .05, s * -1.25, () => leafOf(n1, s > 0 ? -dw / 2 + .04 : 0, s > 0 ? 0 : dw / 2 - .04, y0 + .04, dh2 - .12, .02, gk, gc, gc2));
    if (type === 'veranda') { const z = F - .06, n = Math.round(dw / .15); for (let i = 0; i <= n; i++) { const X = ox0 + dw * i / n; n1.quad([X - .01, y0, z], [X + .01, y0, z], [X + .01, y0 + dh2, z], [X - .01, y0 + dh2, z], iron); } for (const q of [.02, .33, .66, .97]) n1.box(dw, .03, .03, dx, y0 + dh2 * q, z, iron); if (H(24) < .5) n1.of('cloth', () => n1.quad([ox0 + dw * .55, y0 + .6, F - .18], [ox1 - .1, y0 + .6, F - .2], [ox1 - .1, y0 + dh2, F - .2], [ox0 + dw * .55, y0 + dh2, F - .18], CLOTH[H(25) * 7 | 0])); }
    if (type === 'shutter') { for (let i = 0, n = Math.round(dh2 / .11); i < n; i++) { const y = y0 + i * .11; n1.quad([ox0, y, F - .09], [ox1, y, F - .09], [ox1, y + .09, F - .115], [ox0, y + .09, F - .115], i % 9 === 4 ? '#b0b6b8' : '#9aa2a5'); } n1.box(dw + .1, .3, .3, dx, y0 + dh2 - .02, F + .02, '#6f777a', { bottom: true }); } });
  if (type === 'door') door1(dx, y0, dw, dh2, F - .13); if (deep) panels(n1, dx + side * dw * .12, y0, .95, 1.98, zb + .042, type === 'veranda' ? leaf : '#4a3626');
  if (type === 'door' || type === 'veranda') chhajja(n1, dx - Math.min(dw / 2, .9) - .25, dx + Math.min(dw / 2, .9) + .25, y0 + dh2 + .1, F, .55, raw ? CEM : edge);
  // ramp or steps from the threshold down to the lane, across the drain
  n1.of('cement', () => { if (type === 'gate') { const r = reach, g = dw * .46, t = .03 + H(26) * .05; n1.quad([dx - g, t, F + r], [dx + g, t, F + r], [dx + g, y0, F], [dx - g, y0, F], '#aaa496'); for (const s of [-1, 1]) n1.tri(s < 0 ? [dx - g, 0, F] : [dx + g, 0, F + r], s < 0 ? [dx - g, t, F + r] : [dx + g, y0, F], s < 0 ? [dx - g, y0, F] : [dx + g, 0, F], '#8f897b'); for (let i = 1; i < 5; i++) n1.box(g * 1.9, .02, .035, dx, y0 + (t - y0) * i / 5 - .004, F + r * i / 5, '#8d8778'); }
    else if (type !== 'shutter') { const g = Math.min(1.5, dw + .3), n = y0 > .46 ? 3 : y0 > .3 ? 2 : 1; for (let i = 0; i < n; i++) n1.box(g, y0 * (i + 1) / (n + 1) + .02, Math.min(reach, .32) * (n - i), dx, 0, F + Math.min(reach, .32) * (n - i) / 2, i % 2 ? '#a9a395' : raw ? '#b87255' : '#9d9788'); } else n1.box(w - .3, .1, Math.min(reach, .7), m, 0, F + Math.min(reach, .7) / 2, '#a39d8f'); });
  // frame of tiles or coloured plaster round the gate, name plate, lamp, meter, pipes
  if (!raw && H(27) < .45 && type !== 'veranda') { const c = ['#7a3b30', '#c9b48c', '#3f5f6b', '#8f8a80', edge][H(28) * 5 | 0]; n1.of('tile', () => { for (const s of [-1, 1]) n1.box(.24, dh2 + .24, .04, dx + s * (dw / 2 + .12), y0, F + .02, c); n1.box(dw, .24, .04, dx, y0 + dh2, F + .02, c, { bottom: true }); }); }
  const px = Math.max(x0 + .35, Math.min(x1 - .35, dx + side * (dw / 2 + .36))); if (type !== 'veranda' && H(29) < .6) n1.box(.42, .24, .03, px, 1.62, F + .02, ['#ece4d2', '#2d2d2d', '#7a3b2c', '#24427a'][H(32) * 4 | 0]);
  if (H(33) < .7) { const X = S(-(w / 2 - .22)), Y = Math.max(1.55, y0 + .1); if (Math.abs(X - dx) > dw / 2 + .15 || Y > y0 + dh2) { n1.box(.26, .38, .13, X, Y, F + .07, '#59646b'); n1.box(.02, Math.max(.1, top - Y - .5), .02, X, Y + .38, F + .03, '#1c1c1e'); } }
  { const X = S(w / 2 - .1), c = ['#c9ccce', '#7d8489', '#4a3f38', '#d9dcdd'][H(34) * 4 | 0]; n1.cyl(.05, .05, up === 2 ? fh - .2 : top, X, 0, F + .07, c, { seg: 6 }); if (H(35) < .5) n1.cyl(.045, .045, .3, X - side * .3, .28, F + .12, '#2b2d30', { seg: 7, rx: Math.PI / 2 }); }
  if (H(36) < .5) n1.box(.1, .16, .1, dx - side * Math.min(.3, dw / 4), y0 + dh2 + .12, F + .06, '#f2ead0', { glow: 1 });
  // a cooler in a frame on the window wall, sometimes an air conditioner above
  if (wx && H(37) < .3) { const X = wx[0], Y = y0 + .92, Q = F + .02; n1.box(.72, .72, .55, X, Y, Q + .28, ['#a8662e', '#c9d2d6', '#8a5a30'][H(38) * 3 | 0], { bottom: true }); for (let i = 0; i < 7; i++) n1.quad([X - .3 + i * .1 - .035, Y + .07, Q + .562], [X - .3 + i * .1 + .035, Y + .07, Q + .562], [X - .3 + i * .1 + .035, Y + .65, Q + .562], [X - .3 + i * .1 - .035, Y + .65, Q + .562], '#5a3a1c'); for (const s of [-.3, .3]) n1.box(.04, .04, .7, X + s, Y - .05, Q + .3, '#3a3f44', { bottom: true }); }
  if (neat && b.fl > 1 && H(39) < .5) n1.box(.8, .55, .3, S(w / 2 - .7), fh + .25, Z + .16, '#e4e4df', { bottom: true });
  // cable: a sag along the front, a coil by the corner
  { let P = null; const y = Math.min(top - .3, 3.05), C = '#1b1b1c', q = Z + .05; for (let i = 0; i <= 6; i++) { const X = x0 + w * i / 6, Y = y - Math.sin(i / 6 * Math.PI) * (.12 + H(42) * .2); if (P) n1.quad([P[0], P[1] - .012, q], [X, Y - .012, q], [X, Y + .012, q], [P[0], P[1] + .012, q], C); P = [X, Y]; } if (H(43) < .2) n1.geo(new n1.THREE.TorusGeometry(.2, .03, 4, 12), C, { x: S(w / 2 - .4), y: 2.5, z: F + .08, sy: 1.25 }); }
  // things against the wall: bricks, rubble, pots, a plank seat, a drum, weeds
  const fx = S(w / 2 - .6), clearOf = X => Math.abs(X - dx) > dw / 2 + .45; if (clearOf(fx) && reach > .5) { const t = H(44); n1.at2(fx, 0, F + .32, (H(45) - .5) * .3, () => {
    if (t < (raw ? .5 : .16)) n1.of('brick', () => { n1.box(.95, .28 + H(46) * .35, .5, 0, 0, 0, '#b96a4c'); n1.box(.5, .12, .24, .1, .28 + H(46) * .35, .05, '#c4765a'); for (let i = 0; i < 6; i++) n1.box(.22, .07, .11, (H(47 + i) - .5) * 1.5, 0, .3 + H(53 + i) * .25, i % 2 ? '#b96a4c' : '#a85c42', { ry: H(59 + i) * 3 }); });
    else if (t < .42) for (let i = 0; i < 3; i++) { const X = -.35 + i * .35; n1.cyl(.1, .14, .24, X, 0, 0, i % 2 ? '#b5593a' : '#d8d4c8', { seg: 7 }); for (let q = 0; q < 6; q++) { const c = q * 1.05 + i; n1.tri([X - Math.sin(c) * .05, .23, Math.cos(c) * .05], [X + Math.sin(c) * .05, .23, -Math.cos(c) * .05], [X + Math.cos(c) * .22, .55 + (q % 3) * .13, Math.sin(c) * .22], GREEN[q % 3]); } }
    else if (t < .56) { n1.box(1.25, .07, .42, 0, .42, 0, '#8a6a45', { bottom: true }); for (const s of [-.5, .5]) n1.box(.08, .42, .36, s, 0, 0, '#6b4f34'); } else if (t < .68) { n1.cyl(.27, .27, .85, 0, 0, 0, ['#2f5f9a', '#2f3134', '#c9c4b4'][H(65) * 3 | 0], { seg: 10 }); n1.cyl(.13, .1, .24, .42, 0, .05, '#d23f3a', { seg: 8 }); } }); }
  const wild = raw || H(79) < .4 ? 16 : 5; for (let i = 0; i < wild; i++) { const X = x0 + H(180 + i) * w; if (Math.abs(X - dx) < dw / 2 + .1) continue; const s = .1 + H(200 + i) * (wild > 5 ? .24 : .16); for (const q of [-.7, 0, .7]) n1.tri([X + q * s - .04, 0, F + .09 + i % 4 * .09], [X + q * s + .04, 0, F + .12 + i % 4 * .09], [X + q * s * 2, s * 1.5, F + .16 + i % 4 * .1], GREEN[i % 3]); }
  // washing on the balcony, plants on the roof edge
  if (up === 1 && H(90) < .4) for (let i = 0, q = 2 + (H(91) * 4 | 0); i < q; i++) { const X = x0 + .6 + i * .62; if (X > x1 - .4) break; const l = .55 + H(92 + i) * .5; n1.of('cloth', () => n1.quad([X - .24, fh + 1.02 - l, F + jut + .02], [X + .24, fh + 1.06 - l, F + jut + .02], [X + .24, fh + 1.02, F + jut], [X - .24, fh + 1.02, F + jut], CLOTH[H(98 + i) * 7 | 0])); }
  if (rt === 0 && H(93) < .3) for (let i = 0; i < 4; i++) { const X = x0 + w * (i + .5) / 4, Y = top + .79; n1.cyl(.08, .11, .2, X, Y, T - .07, '#b5593a', { seg: 6 }); for (let q = 0; q < 4; q++) { const c = q * 1.6 + i; n1.tri([X - .05, Y + .18, T - .07], [X + .05, Y + .18, T - .07], [X + Math.cos(c) * .18, Y + .5, T - .07 + Math.sin(c) * .18], GREEN[q % 3]); } }
}
/** a panelled wooden or iron door leaf pair */
function panels(b, x, y, w, h, z, c) { for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { const X = x + s * w / 4, Y = y + .08 + j * (h - .1) / 3; b.box(w / 2 - .12, (h - .1) / 3 - .1, .025, X, Y, z + .012, c); } b.quad([x - .008, y, z + .03], [x + .008, y, z + .03], [x + .008, y + h, z + .03], [x - .008, y + h, z + .03], '#1d1712'); b.box(.1, .025, .03, x, y + h * .5, z + .035, '#b08a3c'); }
/** the small room on the roof where the stairs come up, with its door and a sunshade over it */
export function stairRoom(far, near, b, [x, z]) {
  const w = Math.min(3, b.w * .5), d = Math.min(2.8, b.d * .4), y = b.h - .75, raw = hash(b.i * 9.1) < .35, c = raw ? BRICK : WALL[hash(b.i * 1.7) * WALL.length | 0]; far.at(x, y, z, b.th); near.at(x, y, z, b.th);
  far.of(raw ? 'brick' : 'plaster', () => far.box(w, 2.25, d, 0, 0, 0, c)); far.box(w + .5, .12, d + .5, 0, 2.25, 0, '#b0a999', { bottom: true }); far.of('metal', () => far.box(.8, 1.85, .05, w * .12, 0, d / 2 + .01, LEAF[hash(b.i * 4.7) * 6 | 0]));
  near.box(.5, .4, .04, -w * .3, 1.3, d / 2 + .01, DEEP); for (let i = 0; i < 4; i++) near.box(.02, .4, .02, -w * .3 - .18 + i * .12, 1.3, d / 2 + .04, IRON);
}
