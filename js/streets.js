// The railway overbridge and Raniganj gali. Their course, length and position come from the open map; how they look is drawn from what is usual in UP towns.
import * as THREE from 'three';
import { hash } from './util.js';
import { leafyTree } from './trees.js';
const OUT = 5.35, KERB = 4.2, WALK = 5.1; // half widths: outer face, carriageway, foot of the parapet

/** Draw the stretch s0..s1 of the bridge. at(s) gives {x,z,h,y}, open(s) says if there is air under the deck. Coordinates are relative to o. */
export function bridgePiece(b, sign, { at, open, piers, stalls, len }, s0, s1, o) {
  const P = (q, l, y) => [q.x + Math.cos(q.h) * l - o.x, y, q.z - Math.sin(q.h) * l - o.z], step = 2.5, n = Math.round((s1 - s0) / step);
  const strip = (a, c, l0, y0, l1, y1, col, g) => b.quad(P(a, l0, a.y + y0), P(c, l0, c.y + y0), P(c, l1, c.y + y1), P(a, l1, a.y + y1), col, 0, g);
  for (let i = 0; i < n; i++) {
    const s = s0 + i * step, a = at(s), c = at(s + step), k = Math.round(s / step), air = open(s + step / 2); if (Math.max(a.y, c.y) < .02) continue;
    for (const d of [-1, 1]) {
      strip(a, c, d * KERB, 0, d * KERB, .16, k % 2 ? '#e3b52a' : '#26241f'); strip(a, c, d * KERB, .16, d * WALK, .16, '#aaa396');
      strip(a, c, d * WALK, .16, d * WALK, .95, k % 2 ? '#e9e5da' : '#dcd7ca'); strip(a, c, d * WALK, .95, d * OUT, .95, '#c9c3b4'); strip(a, c, d * OUT, .95, d * OUT, -.5, k % 4 ? '#a9a296' : '#958e82');
      if (k % 4 === 0) b.quad(P(a, d * (WALK - .05), a.y + .16), P(a, d * (WALK - .05), a.y + 1.15), P(at(s + .35), d * (WALK - .05), a.y + 1.15), P(at(s + .35), d * (WALK - .05), a.y + .16), '#b8402f');
      if (!air) { // ramp between stone faced walls
        for (let r = 0; r < 4; r++) { const y0 = r / 4, y1 = (r + 1) / 4, f = q => Math.max(0, q.y - .5); b.quad(P(a, d * OUT, f(a) * y0), P(c, d * OUT, f(c) * y0), P(c, d * OUT, f(c) * y1), P(a, d * OUT, f(a) * y1), ['#8f8475', '#9d9181', '#a69a88', '#978b7c'][(k + r * 3) & 3]); }
      } else for (const g of [1.4, 4]) for (const e of [-.25, .25]) strip(a, c, d * g + e, -.5, d * g + e, -1.3, '#8d877c');
    }
    if (air) { strip(a, c, -OUT, -.5, OUT, -.5, '#8a8479'); for (const g of [-4, -1.4, 1.4, 4]) strip(a, c, g - .25, -1.3, g + .25, -1.3, '#7f796f'); if (!open(s - step / 2) || !open(s + step * 1.5)) { const q = open(s - step / 2) ? c : a; b.quad(P(q, -OUT, 0), P(q, OUT, 0), P(q, OUT, q.y - .5), P(q, -OUT, q.y - .5), '#9d9181'); } }
  }
  const put = (q, l, fn) => { const keep = b.base.clone(), p = P(q, l, 0); b.at(p[0], 0, p[2], q.h); fn(); b.base = keep; };
  for (const s of piers) if (s >= s0 && s < s1) { const q = at(s), t = q.y - 1.3; put(q, 0, () => { b.box(9.6, .9, 1.5, 0, t - .9, 0, '#a19a8d', { bottom: true }); for (const x of [-2.7, 2.7]) { b.box(1.25, t - .9, 1.25, x, 0, 0, '#b0a99c'); b.box(1.27, 1.2, 1.27, x, 0, 0, '#c9b23a'); b.box(1.28, .3, 1.28, x, .4, 0, '#2a2823'); } }); if (hash(s) < .6) { const h = q.h, c = Math.cos(h), e = Math.sin(h), p = P(q, -2.7, 0); sign(['3_', '5_', '11_', '1_', '8_'][s % 5 | 0], p[0] + e * .7, 2, p[2] + c * .7, 1.25, h); } }
  // tin kiosks and stalls that fill the space under a town flyover
  for (const { s, l, k } of stalls) if (s >= s0 && s < s1) {
    const q = at(s), T = ['#2f6fa8', '#3f8f6a', '#c4472f', '#d9a227', '#6b8fa0'][k % 5], f = l > 0 ? Math.PI / 2 : -Math.PI / 2, keep = b.base.clone(), p = P(q, l, 0); b.at(p[0], 0, p[2], q.h + f);
    if (k % 3 < 2) { b.box(2.6, 2.2, 1.9, 0, .25, -.2, T, { bottom: true }); b.box(2.2, 1.15, .06, 0, 1, .77, '#2a2320'); b.box(2.1, .3, .1, 0, 1.05, .8, ['#e08a1e', '#c23b5e', '#e9d9a0'][k % 3], { glow: .2 }); b.box(2.9, .08, 1.5, 0, 2.45, 1.2, k % 2 ? '#8fa3ad' : '#c4391d', { bottom: true }); b.box(1.2, .08, .1, 0, 2.3, .85, '#fff4d8', { glow: 1, bottom: true }); for (const x of [-1.2, 1.2]) b.box(.12, .25, 1.6, x, 0, -.2, '#6b5a44'); }
    else { b.box(1.8, .1, 1, 0, .72, 0, '#7d5a35', { bottom: true }); for (let i = 0; i < 4; i++) b.box(.38, .24, .8, -.65 + i * .43, .82, 0, ['#d9531e', '#8fb03a', '#e9c02a', '#b3301f'][(i + k) % 4], { tx: .7, tz: .8 }); for (const x of [-.85, .85]) b.cyl(.03, .03, 2, x, 0, -.4, '#5a4633', { seg: 4 }); b.box(2.2, .06, 1.7, 0, 2, 0, T, { bottom: true }); }
    b.base = keep;
  }
  for (let s = Math.ceil(s0 / 28) * 28; s < s1; s += 28) { const q = at(s), d = s / 28 % 2 ? 1 : -1; if (q.y < .3) continue; const y = q.y; put(q, d * 5.2, () => { b.cyl(.09, .06, 6.6, 0, y, 0, '#8f9699', { seg: 6 }); b.box(1.9, .08, .08, -d * .9, y + 6.5, 0, '#8f9699'); b.box(.7, .1, .28, -d * 1.8, y + 6.42, 0, '#fff0c0', { glow: 1, bottom: true }); }); }
  // name boards where each ramp begins to climb, and painted wall signs along it
  for (const [s, f] of [[24, Math.PI], [len - 24, 0]]) if (s >= s0 && s < s1) { const q = at(s), h = q.h + f, c = Math.cos(h), e = Math.sin(h), p = P(q, 0, 0); put(q, 0, () => { for (const x of [-5.6, 5.6]) b.cyl(.13, .11, 6.4, x, 0, 0, '#6f7476', { seg: 7 }); b.box(11.2, .16, .16, 0, 6.3, 0, '#6f7476'); b.box(6.2, 1.6, .1, 0, 4.9, 0, '#1d4f8c'); b.box(4.5, .3, .1, 0, 4.55, 0, '#e3b52a'); }); sign('overbridge', p[0] + e * .06, 4.95, p[2] + c * .06, 6, h); sign('overbridge', p[0] - e * .06, 4.95, p[2] - c * .06, 6, h + Math.PI); }
  for (let s = Math.ceil(s0 / 17) * 17; s < s1; s += 17) { const q = at(s); if (open(s) || q.y < 2.7) continue; for (const d of [-1, 1]) { const p = P(q, d * (OUT + .02), 0); sign(['1_', '5_', '11_', '3_', '4_', '8_'][(s / 17 + (d > 0 ? 2 : 0)) % 6 | 0], p[0], .75, p[2], 4.6, q.h + d * Math.PI / 2); } }
}

/** The stretch s0..s1 of a highway flyover, after news photos of the one at Rajapur (June 2026): pale blue concrete, wide pier caps with
 *  upright ends, deep girders, a drain pipe, a wind screen on the parapet and black and white barriers along the service roads. */
export function flyoverPiece(b, sign, { at, open, piers, len, gap, half: H }, s0, s1, o) {
  const P = (q, l, y) => [q.x + Math.cos(q.h) * l - o.x, y, q.z - Math.sin(q.h) * l - o.z], step = 2.5, n = Math.round((s1 - s0) / step), C = '#b9c2cc', S = '#98a5b6', D = '#7f8da0', G = '#a9b5c4', W = '#dfe2e2';
  const strip = (a, c, l0, y0, l1, y1, col, g) => b.quad(P(a, l0, a.y + y0), P(c, l0, c.y + y0), P(c, l1, c.y + y1), P(a, l1, a.y + y1), col, 0, g), flat = (a, c, l0, y0, l1, y1, col) => b.quad(P(a, l0, y0), P(c, l0, y0), P(c, l1, y1), P(a, l1, y1), col);
  const put = (q, l, fn) => { const keep = b.base.clone(), p = P(q, l, 0); b.at(p[0], 0, p[2], q.h); fn(); b.base = keep; };
  for (let i = 0; i < n; i++) {
    const s = s0 + i * step, a = at(s), c = at(Math.min(len, s + step)), k = Math.round(s / step), air = open(s + step / 2), up = Math.max(a.y, c.y) > .25;
    if (up) for (const d of [-1, 1]) {
      const i0 = H - .5, i1 = H - .25, out = H + .1; // crash barrier: sloping foot, upright, flat top, then the screen
      strip(a, c, d * i0, 0, d * i1, .3, '#c9cbc8'); strip(a, c, d * i1, .3, d * (i1 + .08), .92, k % 2 ? '#d8dad7' : '#cfd2cf'); strip(a, c, d * (i1 + .08), .92, d * out, .92, W); strip(a, c, d * out, .92, d * out, -.35, W);
      if (air) { b.quad(P(a, d * out, a.y + .92), P(at(s + .09), d * out, a.y + .92), P(at(s + .09), d * out, a.y + 2.2), P(a, d * out, a.y + 2.2), '#23282c'); strip(a, c, d * out, 1.02, d * out, 2.1, k % 5 === 2 ? '#8fb2b8' : '#6f9aa8'); strip(a, c, d * (out + .01), 2.1, d * (out + .01), 2.2, '#23282c'); strip(a, c, d * (out + .16), -.55, d * (out + .16), -.7, '#e4e6e6'); }
      if (!air) for (let r = 0; r < 4; r++) { const f = q => Math.max(0, q.y - .35), y0 = r / 4, y1 = (r + 1) / 4; b.quad(P(a, d * H, f(a) * y0), P(c, d * H, f(c) * y0), P(c, d * H, f(c) * y1), P(a, d * H, f(a) * y1), ['#a6a9a6', '#b2b5b1', '#adb0ad', '#9fa3a1'][(k + r * 2) & 3]); }
      if (!gap(Math.floor(s / 5) * 5 + 2.5)) for (let t = 0; t < 2; t++) { // the painted barrier beside the service road
        const p = at(s + t * step / 2), q = at(s + (t + 1) * step / 2), L = H + .75, y = (k * 2 + t) % 2 ? '#e3dfce' : '#35373a', z = (k * 2 + t) % 2 ? '#3c3e40' : '#d6d2c2';
        flat(p, q, d * (L + .3), 0, d * (L + .26), .24, z); flat(p, q, d * (L + .26), .24, d * (L + .1), .5, y); flat(p, q, d * (L + .1), .5, d * (L + .07), .96, y); flat(p, q, d * (L + .07), .96, d * (L - .1), .96, '#b9b5a8'); flat(p, q, d * (L - .1), .96, d * (L - .28), 0, '#a3a095'); }
    }
    if (up && air) { // slab, five girders with a wide foot
      strip(a, c, -H, -.35, H, -.35, S); for (const g of [-4.9, -2.45, 0, 2.45, 4.9]) { for (const e of [-1, 1]) strip(a, c, g + e * .14, -.35, g + e * .14, -1.35, Math.abs(g) > 4 && e * g > 0 ? C : S); for (const e of [-1, 1]) strip(a, c, g + e * .32, -1.35, g + e * .32, -1.6, Math.abs(g) > 4 && e * g > 0 ? G : D); strip(a, c, g - .32, -1.6, g + .32, -1.6, D); }
      if (!open(s - step / 2) || !open(s + step * 1.5)) { const q = open(s - step / 2) ? c : a; b.quad(P(q, -H, 0), P(q, H, 0), P(q, H, q.y - .35), P(q, -H, q.y - .35), G); }
      if (!gap(s)) { flat(a, c, -H - .4, .045, H + .4, .045, k % 3 ? '#93805e' : '#8a7a58'); if (hash(k * 1.7 + o.x) < .22) { const p = P(at(s), (hash(k * 3.1) - .5) * 9, 0); leafyTree(b, p[0], 0, p[2], .9 + hash(k) * .8, .35 + hash(k * 2) * .35, 1, k, .8); } } }
  }
  for (const s of piers) if (s >= s0 && s < s1) { const q = at(s), t = q.y - 1.6; put(q, 0, () => {
    for (const x of [-2.6, 2.6]) { b.box(1.9, t - 1, 1.5, x, 0, 0, G); b.box(1.92, .5, 1.52, x, 0, 0, '#8d97a3'); }
    // the cap: deep in the middle, thin at the ends, with upright stops
    const w = H + .35, y0 = t - 1.5, y1 = t - .12; for (const z of [-1, 1]) for (const e of [-1, 1]) b.quad([0, y0, z], [e * 3.6, y0, z], [e * w, y1 - .55, z], [0, y1, z], C), b.tri([e * w, y1 - .55, z], [e * w, y1, z], [0, y1, z], C);
    for (const e of [-1, 1]) { b.quad([e * 3.6, y0, -1], [e * 3.6, y0, 1], [e * w, y1 - .55, 1], [e * w, y1 - .55, -1], S); b.quad([e * w, y1 - .55, -1], [e * w, y1 - .55, 1], [e * w, y1, 1], [e * w, y1, -1], C); b.box(.5, 1.15, 2, e * (w - .25), y1, 0, C); } b.quad([-3.6, y0, -1], [3.6, y0, -1], [3.6, y0, 1], [-3.6, y0, 1], S); b.quad([-w, y1, -1], [w, y1, -1], [w, y1, 1], [-w, y1, 1], S);
    for (const g of [-4.9, -2.45, 0, 2.45, 4.9]) b.box(.7, .14, 1.4, g, y1, 0, D);
    const r = hash(s); for (const e of [-1, 1]) if (hash(s * 1.3 + e) < .6) { b.box(.05, .75, .55, e * 3.58, 1.3 + r, -.2, r < .5 ? '#c23b2e' : '#e3bf2a'); b.box(.06, .3, .4, e * 3.58, 1.5 + r, -.2, '#f0ece0'); } if (r < .5) b.box(1.3, .8, .05, 2.6, 1.6, .77, '#d6b52a'); }); }
  for (let s = Math.ceil(s0 / 30) * 30; s < s1; s += 30) { const q = at(s); if (q.y < .3) continue; for (const d of [-1, 1]) put(q, d * (H + .02), () => { const y = q.y; b.cyl(.09, .06, 7.4, 0, y + .5, 0, '#8f999e', { seg: 6 }); b.box(1.9, .07, .07, -d * .9, y + 7.8, 0, '#8f999e'); b.box(.75, .09, .26, -d * 1.9, y + 7.72, 0, '#fff0c0', { glow: 1, bottom: true }); }); }
  // striped noses where the ramps begin
  for (const [s, f] of [[30, Math.PI], [len - 30, 0]]) if (s >= s0 && s < s1) for (const d of [-1, 1]) put(at(s), d * (H + .4), () => { for (let i = 0; i < 4; i++) b.box(.9, .3, .1, 0, .5 + i * .3, Math.cos(f) * .4, i % 2 ? '#f0c22a' : '#1d1e20'); b.cyl(.05, .05, 1.8, 0, 0, 0, '#777', { seg: 5 }); });
}

const CLOTH = ['#c2185b', '#e0a100', '#0e7c6b', '#7b2d8b', '#e4572e', '#1f5fa8', '#d9d2c0', '#b3201b', '#3f8f3f', '#e88aa0'];
/** Goods, awnings, sheets, wires and lights of the market lane. shops: {x,z,th,w,use,k} at the shop front; line(s) gives a point on the lane. */
export function galiDress(b, sign, shops, line, len, o) {
  for (const { x, z, th, w, use, k } of shops) {
    b.at(x - o.x, 0, z - o.z, th); const r = i => hash(k * 7.7 + i * 3.1), c = i => CLOTH[(r(i) * 10) | 0];
    b.box(w * .96, .16, .5, 0, 0, .22, '#a59c8c'); b.box(w * .7, .08, .1, 0, 2.5, .1, '#fff4d8', { glow: 1, bottom: true });
    if (use === 7 || use === 17) { for (let i = 0; i < 6; i++) { const X = (i - 2.5) * w * .15; b.box(w * .11, 1.25 + r(i) * .5, .05, X, 2.45 - 1.25 - r(i) * .5, .3 + (i % 2) * .16, c(i)); b.box(w * .115, .1, .06, X, 1.35, .33 + (i % 2) * .16, c(i + 3)); } b.box(w * .8, .5, .42, 0, .16, .32, '#6b4a30'); for (let i = 0; i < 7; i++) b.box(w * .1, .16, .34, (i - 3) * w * .11, .66, .32, c(i + 9)); }
    else if (use === 16) { b.box(w * .86, .85, .36, 0, .16, .26, '#5b2a24'); b.box(w * .82, .3, .3, 0, 1.01, .28, '#ffd98a', { glow: .55 }); b.box(w * .9, .12, .3, 0, 2.36, .2, '#d9a227', { bottom: true }); for (const s of [-1, 1]) b.box(.16, 2.2, .2, s * w * .46, .16, .14, '#d9a227'); }
    else if (use === 15) { for (let i = 0; i < 5; i++) b.cyl(.17, .13, .32 + r(i) * .3, (i - 2) * w * .17, .16, .36, ['#aeb4b6', '#7f868a', '#3f7ba6', '#c4472f'][i % 4], { seg: 8 }); for (let i = 0; i < 4; i++) b.geo(new THREE.TorusGeometry(.22, .05, 4, 9), i % 2 ? '#2c2a28' : '#3f8f3f', { x: (i - 1.5) * w * .2, y: 2, z: .3 }); for (let i = 0; i < 5; i++) b.box(.05, 2.3, .05, w * .4 + i * .05, .16, .3, '#8a8f92'); }
    else { b.box(w * .84, .62, .55, 0, .16, .3, '#7d5a35'); for (let i = 0; i < 5; i++) b.cyl(.2, .24, .3, (i - 2) * w * .165, .78, .3, ['#d9a441', '#b3301f', '#c9b48a', '#7d8f3a', '#e9d9a0'][(i + k) % 5], { seg: 8 }); for (let i = 0; i < 7; i++) b.box(.16, .5 + r(i) * .3, .03, (i - 3) * w * .12, 1.75, .34, c(i)); }
    if (r(20) < .75) { const L = 1.05 + r(21) * .35, T = ['#2f6fa8', '#d9a227', '#c4472f', '#4a7f58', '#b9b2a2'][r(22) * 5 | 0], a = w * .49; b.quad([-a, 2.32, L], [a, 2.38, L], [a, 2.98, .03], [-a, 2.98, .03], T); b.quad([-a, 2.14, L], [a, 2.2, L], [a, 2.38, L], [-a, 2.32, L], '#e9e1cf'); for (const s of [-1, 1]) b.cyl(.025, .025, 2.32, s * a, 0, L, '#6b5a44', { seg: 4 }); }
  }
  b.at(-o.x, 0, -o.z); const P = (q, l, y) => [q.x + Math.cos(q.h) * l, y, q.z - Math.sin(q.h) * l];
  for (let s = 9, i = 0; s < len - 8; s += 7.5, i++) { // wires with festoon bulbs from house to house, cloth sheets for shade in between
    const q = line(s), e = line(s + 3.2), y = 4.7 + (i % 3) * .4; let L = null; for (let j = 0; j <= 8; j++) { const t = j / 8, p = P({ ...q, x: q.x + (e.x - q.x) * t, z: q.z + (e.z - q.z) * t }, (t - .5) * 5.4 * (i % 2 ? 1 : -1), y - Math.sin(t * Math.PI) * .5); if (L) b.quad(L, p, [p[0], p[1] + .025, p[2]], [L[0], L[1] + .025, L[2]], '#1d1a18'); L = p; if (j && j < 8) b.box(.1, .12, .1, p[0], p[1] - .12, p[2], ['#ffd34d', '#ff7a4a', '#7ae08a', '#7ab8ff'][j % 4], { glow: 1.6 }); }
    if (i % 3 === 1) { const a = line(s + 1.4), c = line(s + 4.6), T = ['#d8a03a', '#4f87a8', '#c9c2b0'][i / 3 % 3 | 0]; b.quad(P(a, -2.5, 4.3), P(a, 0, 3.98), P(c, 0, 3.98), P(c, -2.5, 4.3), T); b.quad(P(a, 0, 3.98), P(a, 2.5, 4.4), P(c, 2.5, 4.4), P(c, 0, 3.98), T); }
  }
  for (const [s, f] of [[7, Math.PI], [len - 7, 0]]) { const q = line(s), h = q.h + f; for (const l of [-2.55, 2.55]) { const p = P(q, l, 0); b.at(p[0] - o.x, 0, p[2] - o.z, h); b.box(.5, 4.3, .5, 0, 0, 0, '#d9683a'); b.box(.6, .3, .6, 0, 4.3, 0, '#f3e2b8'); b.box(.6, .5, .6, 0, 0, 0, '#7a3324'); } b.at(q.x - o.x, 0, q.z - o.z, h); b.box(5.6, 1.35, .3, 0, 4.3, 0, '#b3201b', { bottom: true }); b.box(5.8, .14, .42, 0, 5.65, 0, '#f3e2b8'); for (let i = 0; i < 13; i++) b.box(.22, .22, .1, -2.4 + i * .4, 4.12 - Math.sin(i / 12 * Math.PI) * .22, .16, i % 2 ? '#f39c12' : '#ffd23c'); for (const g of [0, Math.PI]) sign('raniganj', q.x - o.x + Math.sin(h + g) * .12, 4.33, q.z - o.z + Math.cos(h + g) * .12, 5.1, h + g); }
}
