// Houses between the shops of a gali. Shapes after photographs of Lakhimpur lanes: sheet steel gates with patterned panels, rounded balconies
// with scroll railings, stained plaster, old brick with plaster left in places, wooden double doors on a high step, grilled verandas.
// Which house stands where, its colours and its owner's name are invented. Local metres, the front stands at z = 0 and looks to +z.
import { hash } from './util.js';
import { crown } from './trees.js';
const WALL = ['#d9cfb8', '#c9c0ad', '#e3c9a4', '#b9cbbb', '#d7b3a4', '#b7c6cf', '#e0d9c6', '#cbb48d', '#c8b7c4'], TRIM = ['#8a4b34', '#7a3f2c', '#5f6a5b', '#a0522d', '#48606e'], DOOR = ['#3f6b52', '#6b3f26', '#2f5870', '#7a5230', '#4a4f4c'], IRON = '#33383b', STEEL = '#8d9496';

/** a window of w x h with frame, louvred leaves or panes, iron grille and a sunshade */
function win(b, x, y, z, w, h, { leaf = '#5a6f5e', trim = '#c9bfa8', shade = true, open = false } = {}) {
  b.box(w + .16, h + .16, .06, x, y - .08, z, trim); b.box(w, h, .05, x, y, z + .02, '#20262a'); const n = w > 1 ? 4 : 2;
  if (open) for (const s of [-1, 1]) b.box(.05, h, w / 2, x + s * w / 2, y, z + w / 4 + .03, leaf); else for (const s of [-1, 1]) { b.box(w / 2 - .04, h * .62, .04, x + s * w / 4, y, z + .05, leaf); for (let i = 1; i < 5; i++) b.box(w / 2 - .12, .02, .03, x + s * w / 4, y + h * .62 * i / 5, z + .075, trim); }
  for (let i = 0; i <= n * 2; i++) b.box(.022, h, .022, x - w / 2 + w * i / (n * 2), y, z + .1, IRON); for (const q of [.02, .5, .97]) b.box(w, .025, .025, x, y + h * q, z + .1, IRON);
  if (shade) { b.box(w + .5, .08, .48, x, y + h + .14, z + .24, '#b5ab98', { bottom: true }); b.box(w + .5, .02, .03, x, y + h + .12, z + .47, '#6f665a'); }
}
/** railing from x0 to x1 (straight) or along an arc; kind 0 plain bars, 1 scrolls, 2 steel pipes */
function rail(b, pts, y, kind, c) {
  for (let i = 0; i < pts.length - 1; i++) { const [xa, za] = pts[i], [xb, zb] = pts[i + 1], L = Math.hypot(xb - xa, zb - za), th = Math.atan2(-(zb - za), xb - xa), mx = (xa + xb) / 2, mz = (za + zb) / 2;
    b.at2(mx, 0, mz, th, () => { for (const q of kind === 2 ? [.25, .5, .75, .98] : [.08, .98]) b.box(L + .02, .035, .035, 0, y + q, 0, c); if (kind === 2) { b.box(.045, 1, .045, -L / 2, y, 0, c); return; }
      const n = Math.max(1, Math.round(L / .13)); for (let k = 0; k < n; k++) b.box(.02, .92, .02, -L / 2 + (k + .5) * L / n, y + .06, 0, c); if (kind === 1) for (let k = 0; k + .2 < L; k += .4) b.geo(new b.THREE.TorusGeometry(.13, .016, 4, 10), c, { x: -L / 2 + k + .2, y: y + .56, z: .02 }); }); }
}
/** sheet steel gate, two leaves with pressed panels and a row of spears */
function gate(b, x, w, h, z, c) {
  for (const s of [-1, 1]) { const X = x + s * w / 4, L = w / 2 - .03; b.box(L, h, .05, X, .06, z, c); for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { const px = X + (i - .5) * L / 2, py = .2 + j * h / 3.1; b.box(L / 2 - .1, h / 3.1 - .12, .03, px, py, z + .03, '#b3b8b8'); b.box(L / 2 - .24, h / 3.1 - .28, .03, px, py + .08, z + .05, c); b.geo(new b.THREE.SphereGeometry(.06, 6, 5), '#c9a94a', { x: px, y: py + h / 6.2 - .06, z: z + .06, sz: .4 }); }
    for (let i = 0; i < 6; i++) b.cyl(.001, .03, .16, X + (i - 2.5) * L / 6, h + .06, z, '#c9a94a', { seg: 4 }); b.box(.16, h + .35, .2, x + s * (w / 2 + .08), 0, z, '#a69c8a'); }
  b.box(.05, .3, .06, x - .05, h * .45, z + .07, '#2c2c2c');
}
/** old wooden double door in a moulded frame, on its step */
function door(b, x, y, z, w, h, c, trim, arch) {
  b.box(w + .4, h + .2, .08, x, y, z, trim); b.box(w, h, .05, x, y, z + .04, c); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) b.box(w / 2 - .16, h / 3 - .16, .03, x + s * w / 4, y + .1 + j * h / 3, z + .07, trim); b.box(.03, h, .02, x, y, z + .085, '#1d1712'); for (const s of [-1, 1]) b.geo(new b.THREE.TorusGeometry(.05, .012, 4, 8), '#b08a3c', { x: x + s * .1, y: y + h * .52, z: z + .11 });
  if (arch) { b.geo(new b.THREE.CylinderGeometry(w / 2 + .2, w / 2 + .2, .08, 16, 1, false, -Math.PI / 2, Math.PI), trim, { x, y: y + h + .1, z, rx: Math.PI / 2 }); b.geo(new b.THREE.CylinderGeometry(w / 2 - .02, w / 2 - .02, .1, 16, 1, false, -Math.PI / 2, Math.PI), '#4b6a6e', { x, y: y + h + .1, z: z + .01, rx: Math.PI / 2 }); for (let i = 1; i < 5; i++) { const a = i / 5 * Math.PI; b.box(.03, w / 2, .03, x + Math.cos(a) * w / 4, y + h + .1 + Math.sin(a) * w / 4 - w / 4, z + .07, trim, { rz: a - Math.PI / 2 }); } }
}
/** homes: {x, z, th, w, k, fl, fh} at the front; o: middle of the model */
export function galiHomes(b, sign, homes, o) {
  for (const { x, z, th, w, k, fl, fh } of homes) {
    b.at(x - o.x, 0, z - o.z, th); const r = i => hash(k * 5.3 + i * 2.7), H = fl * fh, a = w / 2, kind = k % 6, wall = WALL[(k * 4 + (r(1) * 3 | 0)) % WALL.length], trim = TRIM[r(2) * TRIM.length | 0], dc = DOOR[r(3) * DOOR.length | 0], Z = .08, up = kind === 1 || kind === 5 ? 0 : .42, side = r(4) < .5 ? -1 : 1;
    const brick = kind === 2, plaster = (x0, x1, y0, y1, c) => b.quad([x0, y0, Z], [x1, y0, Z], [x1, y1, Z], [x0, y1, Z], c);
    // the wall itself, then what weather does to it: damp foot, runs under the parapet, bare brick where plaster fell
    if (brick) { sign.brick([-a, 0, Z], [a, 0, Z], [a, fh, Z], [-a, fh, Z], '#d9b9a4'); plaster(-a, a, fh, H + .75, wall); } else plaster(-a, a, 0, H + .75, wall);
    for (let i = 0; i < 6; i++) { const X = -a + (i + r(10 + i)) * w / 6, L = .25 + r(20 + i) * .7; b.quad([X - .1, H + .75, Z + .008], [X - .16, H + .75, Z + .008], [X - .05, H + .75 - L, Z + .008], [X, H + .75 - L, Z + .008], '#9c9280'); b.quad([X - .16, H + .75, Z + .008], [X + .12, H + .75, Z + .008], [X + .05, H + .75 - L, Z + .008], [X - .06, H + .75 - L, Z + .008], '#8d8473'); }
    if (!brick && r(5) < .6) for (let i = 0; i < 2; i++) { const X = (r(30 + i) - .5) * (w - 1.4), Y = .1 + r(32 + i) * .5, W = .5 + r(34 + i) * .7, h = .35 + r(36 + i) * .5; sign.brick([X - W / 2, Y, Z + .012], [X + W / 2, Y, Z + .012], [X + W * .36, Y + h, Z + .012], [X - W * .42, Y + h * .85, Z + .012], '#c79a80'); }
    b.box(w, .5, .05, 0, 0, Z + .01, brick ? '#8c7f70' : trim); for (let f = 1; f <= fl; f++) b.box(w + .04, .12, .16, 0, f * fh - .06, Z + .04, '#c3b9a4', { bottom: true }); b.box(w + .1, .1, .28, 0, H + .72, 0, '#b9ae99', { bottom: true });
    b.cyl(.05, .05, H + .5, side * (a - .14), .1, Z + .1, '#7d6f5d', { seg: 6 });
    // steps over the drain up to the door
    if (up) { b.box(w - .3, up, .62, 0, 0, .36, '#a39a89'); b.box(1.5, up * .5, .34, 0, 0, .82, '#978d7c'); b.box(w - .3, .03, .64, 0, up, .36, '#b3aa98'); }
    const y2 = i => i * fh + .85;
    if (kind === 1) { // newer house: steel gate, rounded balconies with scrolls, blue glass
      gate(b, -side * .5, Math.min(3, w - 1.6), 2.25, Z + .1, STEEL); win(b, side * (a - .75), 1.05, Z, .8, 1.15, { leaf: '#5d7f95' });
      for (let f = 1; f < fl; f++) { const y = f * fh, R = Math.min(a - .15, 2.3), P = []; for (let i = 0; i <= 10; i++) { const t = -1 + i / 5; P.push([t * R, Z + 1.05 * Math.sqrt(Math.max(0, 1 - t * t * .92))]); } for (let i = 0; i < 10; i++) { const [xa, za] = P[i], [xb, zb] = P[i + 1]; b.quad([xa, y, Z], [xa, y, za], [xb, y, zb], [xb, y, Z], '#cfc6b4'); b.quad([xa, y - .16, Z], [xb, y - .16, Z], [xb, y - .16, zb], [xa, y - .16, za], '#9d9484'); b.quad([xa, y - .16, za], [xb, y - .16, zb], [xb, y, zb], [xa, y, za], '#ded5c3'); } rail(b, P, y, 1, IRON); b.box(R * 1.5, 2.1, .05, 0, y + .05, Z + .01, '#33505f', { glow: .1 }); for (let i = 0; i < 5; i++) b.box(.05, 2.1, .06, (i - 2) * R * .36, y + .05, Z + .03, '#d8d4c8'); for (let i = 0; i < 3; i++) b.cyl(.13, .1, .24, (i - 1) * .7, y, Z + .8, '#a5522f', { seg: 7 }), b.geo(new b.THREE.IcosahedronGeometry(.2, 0), '#4d6b34', { x: (i - 1) * .7, y: y + .38, z: Z + .8 }); }
    } else if (kind === 3) { // grilled veranda below, plain rooms above
      const g = w - .7; b.box(g, 2.35, .04, 0, up, Z + .01, '#4a4740'); door(b, 0, up, Z + .03, 1, 2.05, dc, wall); for (let i = 0; i <= g / .16; i++) b.box(.022, 2.3, .022, -g / 2 + i * .16, up, Z + .5, '#5d6b62'); for (let j = 0; j < 6; j++) b.box(g, .025, .025, 0, up + .1 + j * .44, Z + .5, '#5d6b62'); for (const s of [-1, 1]) { b.box(.26, fh - up, .5, s * (a - .25), up, Z + .28, wall); } b.box(w, .14, 1.1, 0, up + 2.36, Z + .5, '#c3b9a4', { bottom: true });
    } else if (kind === 5) { // tiled front with steel pipes
      for (let f = 0; f < fl; f++) for (let i = 0; i < w / .6; i++) b.box(.03, fh - .15, .01, -a + i * .6, f * fh, Z + .01, '#b9ada0'); gate(b, 0, Math.min(3.2, w - 1.2), 2.2, Z + .1, ['#6b4a36', '#3b4a52', '#7a7f80'][r(6) * 3 | 0]); for (let f = 1; f < fl; f++) { const y = f * fh; b.box(w - .3, .16, .95, 0, y - .1, Z + .47, '#d9d2c4', { bottom: true }); rail(b, [[-a + .15, Z + .05], [-a + .15, Z + .9], [a - .15, Z + .9], [a - .15, Z + .05]], y + .06, 2, '#c9ced0'); b.box(1.1, 2.1, .05, -side * .8, y + .06, Z + .01, '#5a3a26'); win(b, side * (a - 1.1), y2(f), Z, 1.1, 1.2, { shade: false, leaf: '#4d6673' }); }
    } else { const wide = w > 5; door(b, -side * (wide ? .4 : .5), up, Z, 1.15, 2.05, dc, brick ? '#6b5a48' : trim, kind === 0); win(b, side * (a - .95), up + .75, Z, .95, 1.15, { leaf: dc }); if (wide) win(b, -side * (a - .8), up + .75, Z, .8, 1.1, { leaf: dc }); }
    if (kind === 0 || kind === 2 || kind === 3 || kind === 4) for (let f = 1; f < fl; f++) { const y = f * fh, n = w > 5 ? 3 : 2;
      if (kind === 0) { b.box(w - .5, .12, .95, 0, y - .04, Z + .47, '#7a5638', { bottom: true }); for (let i = 0; i <= n; i++) { const X = -a + .35 + i * (w - .7) / n; b.box(.1, .5, .1, X, y - .55, Z + .05, '#6b4a30'); b.box(.1, .1, .75, X, y - .16, Z + .4, '#6b4a30'); b.box(.09, 2.3, .09, X, y + .08, Z + .88, '#6b4a30'); } rail(b, [[-a + .3, Z + .88], [a - .3, Z + .88]], y + .06, 0, '#5d4630'); b.box(w - .3, .07, 1.2, 0, y + 2.4, Z + .55, '#8c8f8c', { bottom: true }); }
      for (let i = 0; i < n; i++) win(b, (i + .5 - n / 2) * (w - .6) / n, y2(f), Z, .85, 1.25, { leaf: dc, shade: kind !== 0, open: r(40 + i + f * 3) < .35 });
      if (kind === 3) { b.box(w - .3, .1, .8, 0, y - .02, Z + .4, '#c3b9a4', { bottom: true }); rail(b, [[-a + .2, Z + .76], [a - .2, Z + .76]], y + .06, 0, '#5d6b62'); if (r(50) < .7) for (let i = 0; i < 5; i++) b.box(.5, .75, .02, -a + .8 + i * .62, y + .3, Z + .8, ['#b5473a', '#e0d8c4', '#3f6f93', '#d9a83a', '#6d8f5a'][(i + k) % 5]); } }
    // parapet with holes, dish, tank, pots of tulsi, meter, name plate, a cot or bicycle by the wall
    for (let i = 0; i < w / .5 - 1; i++) b.box(.2, .26, .02, -a + .4 + i * .5, H + .28, Z + .006, '#6e6657'); if (r(60) < .5) { b.box(.42, .55, .42, side * (a - .6), up, .5, '#c98a6a'); b.geo(new b.THREE.IcosahedronGeometry(.24, 0), '#4f7a3a', { x: side * (a - .6), y: up + .72, z: .5 }); }
    b.box(.3, .42, .13, -side * (a - .35), 1.75, Z + .06, '#59646b'); b.box(.02, H - 2.2, .02, -side * (a - .35), 2.17, Z + .03, '#1c1c1e'); b.box(.55, .28, .03, -side * .4 + side * 1.05, up + 1.62, Z + .02, ['#ece4d2', '#2d2d2d', '#7a3b2c'][r(61) * 3 | 0]);
    if (r(62) < .4) for (const s of [-1, 1]) b.quad([s * .3 - .05, up + 2.2, Z + .12], [s * .3 + .05, up + 2.2, Z + .12], [s * .3 + .03, up + 1.95, Z + .13], [s * .3 - .03, up + 1.95, Z + .13], '#d98a2a');
  }
}
/** banyan on a round brick seat: a trunk of many stems, hanging roots, a wide dark crown, red threads and small framed gods at the foot */
export function banyan(b) {
  const B = '#7b6a55'; b.cyl(1.75, 1.85, .5, 0, 0, 0, '#a5513c', { seg: 16 }); b.cyl(1.85, 1.85, .08, 0, .5, 0, '#cfc4ae', { seg: 16 });
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, R = i ? .42 : 0; b.cyl(.2, .34, 3.4 + hash(i) * .8, Math.cos(a) * R, .5, Math.sin(a) * R, i % 2 ? B : '#6a5a47', { seg: 6, rx: Math.sin(a) * .06, rz: -Math.cos(a) * .06 }); }
  for (let i = 0; i < 7; i++) { const a = i * .9 + .3, L = 3.2; b.cyl(.1, .2, L, Math.cos(a) * 1.5, 3.9, Math.sin(a) * 1.5, B, { seg: 5, rz: -Math.cos(a) * .85, rx: Math.sin(a) * .85 }); crown(b, Math.cos(a) * 2.9, 5.9 + hash(i * 3) * .9, Math.sin(a) * 2.9, 2.3, .62, 0, i, .8, 22); }
  crown(b, 0, 7.4, 0, 2.9, .65, 0, 9, .86, 30); for (let i = 0; i < 16; i++) { const a = hash(i * 1.7) * 6.283, R = 1 + hash(i * 2.9) * 2.1, L = 1 + hash(i * 4.1) * 2.4; b.cyl(.015, .03, L, Math.cos(a) * R, 4.9 - L, Math.sin(a) * R, '#8a7a63', { seg: 4 }); }
  for (const y of [1.3, 1.45, 1.62]) b.geo(new b.THREE.TorusGeometry(.72, .025, 4, 18), '#b3241c', { x: 0, y, z: 0, rx: Math.PI / 2 }); for (let i = 0; i < 3; i++) b.box(.32, .42, .04, -.45 + i * .42, .6, .95, ['#c9a23a', '#a8322a', '#3a6a93'][i], { rx: -.15 });
}
