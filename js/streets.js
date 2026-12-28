// The railway overbridge. Its course, length and position come from the open map; how it looks is drawn from what is usual in UP towns.
import * as THREE from 'three';
import { hash } from './util.js';
import { leafyTree } from './trees.js';
import { stallAt, painted } from './pul.js';
const OUT = 5.35, KERB = 4.2, WALK = 5.1; // half widths: outer face, carriageway, foot of the parapet

/** Draw the stretch s0..s1 of the bridge. at(s) gives {x,z,h,y}, open(s) says if there is air under the deck. Coordinates are relative to o. */
export function bridgePiece(b, sign, { at, open, piers, stalls, len, ground }, s0, s1, o) {
  const P = (q, l, y) => [q.x + Math.cos(q.h) * l - o.x, y, q.z - Math.sin(q.h) * l - o.z], step = 2.5, n = Math.round((s1 - s0) / step);
  const strip = (a, c, l0, y0, l1, y1, col, g) => b.quad(P(a, l0, a.y + y0), P(c, l0, c.y + y0), P(c, l1, c.y + y1), P(a, l1, a.y + y1), col, 0, g);
  for (let i = 0; i < n; i++) {
    const s = s0 + i * step, a = at(s), c = at(s + step), k = Math.round(s / step), air = open(s + step / 2); if (Math.max(a.y, c.y) < .02) continue;
    for (const d of [-1, 1]) {
      strip(a, c, d * KERB, 0, d * KERB, .16, k % 2 ? '#8f897c' : '#857f73'); strip(a, c, d * KERB, .16, d * WALK, .16, '#aaa396');
      for (let j = 0; j < 6; j++) { const u = at(s + j * step / 6), v = at(s + (j + 1) * step / 6), t = hash(k * 7 + j * 3 + d); strip(u, v, d * (WALK - .16), .16, d * (WALK - .02), .55, j % 2 ? t < .3 ? '#cfcabd' : '#dcd8cc' : '#2b2a28'); strip(u, v, d * (WALK - .02), .55, d * WALK, .95, j % 2 ? '#d9d5c9' : t < .25 ? '#45423e' : '#302f2d'); } // black and white barrier with a pipe rail on short posts, after a foggy morning photo of this bridge (December 2025) strip(a, c, d * WALK, .95, d * OUT, .95, '#c9c3b4'); strip(a, c, d * OUT, .95, d * OUT, -.5, k % 4 ? '#a9a296' : '#958e82');
      for (const y of [1.2, 1.27]) strip(a, c, d * (WALK + .1), y, d * (WALK + .1) + (y < 1.25 ? 0 : .07), y + (y < 1.25 ? .07 : 0), '#8b9094'); for (const o of [0, 1.25]) { const u = at(s + o), v = at(s + o + .12); strip(u, v, d * (WALK + .06), .95, d * (WALK + .06), 1.24, '#26282a'); b.quad(P(u, d * (WALK + .06), u.y + .95), P(u, d * (WALK + .16), u.y + .95), P(u, d * (WALK + .16), u.y + 1.24), P(u, d * (WALK + .06), u.y + 1.24), '#26282a'); }
      if (!air) { // ramp between stone faced walls
        for (let r = 0; r < 4; r++) { const y0 = r / 4, y1 = (r + 1) / 4, f = q => Math.max(0, q.y - .5); b.quad(P(a, d * OUT, f(a) * y0), P(c, d * OUT, f(c) * y0), P(c, d * OUT, f(c) * y1), P(a, d * OUT, f(a) * y1), ['#8f8475', '#9d9181', '#a69a88', '#978b7c'][(k + r * 3) & 3]); }
      } else for (const g of [1.4, 4]) for (const e of [-.25, .25]) strip(a, c, d * g + e, -.5, d * g + e, -1.3, '#8d877c');
    }
    if (air) { strip(a, c, -OUT, -.5, OUT, -.5, '#8a8479'); for (const g of [-4, -1.4, 1.4, 4]) strip(a, c, g - .25, -1.3, g + .25, -1.3, '#7f796f'); if (!open(s - step / 2) || !open(s + step * 1.5)) { const q = open(s - step / 2) ? c : a; b.quad(P(q, -OUT, 0), P(q, OUT, 0), P(q, OUT, q.y - .5), P(q, -OUT, q.y - .5), '#9d9181'); } }
  }
  const put = (q, l, fn) => { const keep = b.base.clone(), p = P(q, l, 0); b.at(p[0], 0, p[2], q.h); fn(); b.base = keep; };
  for (const s of piers) if (s >= s0 && s < s1) { const q = at(s), t = q.y - 1.3; put(q, 0, () => { b.box(9.6, .9, 1.5, 0, t - .9, 0, '#a19a8d', { bottom: true }); for (const x of [-2.7, 2.7]) { b.box(1.25, t - .9, 1.25, x, 0, 0, '#b0a99c'); b.box(1.27, 1.2, 1.27, x, 0, 0, '#c9b23a'); b.box(1.28, .3, 1.28, x, .4, 0, '#2a2823'); } painted(b, sign, t, s); }); if (hash(s) < .6) { const h = q.h, c = Math.cos(h), e = Math.sin(h), p = P(q, -2.7, 0); sign(['3_', '5_', '11_', '1_', '8_'][s % 5 | 0], p[0] + e * .7, 2, p[2] + c * .7, 1.25, h); } }
  // trodden earth, dark with oil and water, and the stalls that fill the space under the bridge
  for (let i = 0; i < n; i++) { const s = s0 + i * step, a = at(s), c = at(s + step), k = Math.round(s / step); if (open(s + step / 2) && ground(s + step / 2)) b.of('soil', () => { for (let j = 0; j < 4; j++) { const l = -5 + j * 2.5; b.quad(P(a, l, .035), P(c, l, .035), P(c, l + 2.5, .035), P(a, l + 2.5, .035), ['#7e7465', '#7b7162', '#817768', '#7a7061'][(hash(k * 3 + j) * 4) | 0]); } }); }
  for (const { s, l, k } of stalls) if (s >= s0 && s < s1) {
    const q = at(s), f = l > 0 ? Math.PI / 2 : -Math.PI / 2, keep = b.base.clone(), p = P(q, l, 0); b.at(p[0], 0, p[2], q.h + f);
    stallAt(b, sign, k);
    b.base = keep;
  }
  for (let s = Math.ceil(s0 / 28) * 28; s < s1; s += 28) { const q = at(s), d = s / 28 % 2 ? 1 : -1; if (q.y < .3) continue; const y = q.y; put(q, d * 5.2, () => { b.cyl(.09, .06, 6.6, 0, y, 0, '#8f9699', { seg: 6 }); b.box(1.9, .08, .08, -d * .9, y + 6.5, 0, '#8f9699'); b.box(.7, .1, .28, -d * 1.8, y + 6.42, 0, '#fff0c0', { glow: 1, bottom: true }); }); }
  // name boards where each ramp begins to climb, and painted wall signs along it
  for (const [s, f] of [[24, Math.PI], [len - 24, 0]]) if (s >= s0 && s < s1) { const q = at(s), h = q.h + f, c = Math.cos(h), e = Math.sin(h), p = P(q, 0, 0); put(q, 0, () => { for (const x of [-5.6, 5.6]) b.cyl(.13, .11, 6.4, x, 0, 0, '#6f7476', { seg: 7 }); b.box(11.2, .16, .16, 0, 6.3, 0, '#6f7476'); b.box(6.2, 1.6, .1, 0, 4.9, 0, '#1d4f8c'); b.box(4.5, .3, .1, 0, 4.55, 0, '#e3b52a'); }); sign('overbridge', p[0] + e * .06, 4.95, p[2] + c * .06, 6, h); sign('overbridge', p[0] - e * .06, 4.95, p[2] - c * .06, 6, h + Math.PI); }
  for (let s = Math.ceil(s0 / 17) * 17; s < s1; s += 17) { const q = at(s); if (open(s) || q.y < 2.7) continue; for (const d of [-1, 1]) { const p = P(q, d * (OUT + .02), 0); sign(['1_', '5_', '11_', '3_', '4_', '8_'][(s / 17 + (d > 0 ? 2 : 0)) % 6 | 0], p[0], .75, p[2], 4.6, q.h + d * Math.PI / 2); } }
}

/** The stretch s0..s1 of a highway flyover, after news photos of the one at Rajapur (June 2026): pale blue concrete, wide pier caps with
 *  upright ends, deep girders, a drain pipe, a wind screen on the parapet and black and white barriers along the service roads. */
export function flyoverPiece(b, sign, { at, open, piers, len, gap, half: H, dead }, s0, s1, o) {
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
      if (gap(s) && gap(s + 14) && gap(s - 27)) b.of('cement', () => flat(a, c, -H - .4, .052, H + .4, .052, k % 4 ? '#55555a' : '#4f4f54')); if (!gap(s)) { b.of('soil', () => flat(a, c, -H - .4, .045, H + .4, .045, k % 3 ? '#93805e' : '#8a7a58')); if (hash(k * 1.7 + o.x) < .22) { const p = P(at(s), (hash(k * 3.1) - .5) * 9, 0); leafyTree(b, p[0], 0, p[2], .9 + hash(k) * .8, .35 + hash(k * 2) * .35, 1, k, .8); } } }
  }
  for (const s of piers) if (s >= s0 && s < s1) { const q = at(s), t = q.y - 1.6; put(q, 0, () => {
    for (const x of [-2.6, 2.6]) { b.box(1.9, t - 1, 1.5, x, 0, 0, G); b.box(1.92, .5, 1.52, x, 0, 0, '#8d97a3'); }
    // the cap: deep in the middle, thin at the ends, with upright stops
    const w = H + .35, y0 = t - 1.5, y1 = t - .12; for (const z of [-1, 1]) for (const e of [-1, 1]) b.quad([0, y0, z], [e * 3.6, y0, z], [e * w, y1 - .55, z], [0, y1, z], C), b.tri([e * w, y1 - .55, z], [e * w, y1, z], [0, y1, z], C);
    for (const e of [-1, 1]) { b.quad([e * 3.6, y0, -1], [e * 3.6, y0, 1], [e * w, y1 - .55, 1], [e * w, y1 - .55, -1], S); b.quad([e * w, y1 - .55, -1], [e * w, y1 - .55, 1], [e * w, y1, 1], [e * w, y1, -1], C); b.box(.5, 1.15, 2, e * (w - .25), y1, 0, C); } b.quad([-3.6, y0, -1], [3.6, y0, -1], [3.6, y0, 1], [-3.6, y0, 1], S); b.quad([-w, y1, -1], [w, y1, -1], [w, y1, 1], [-w, y1, 1], S);
    for (const g of [-4.9, -2.45, 0, 2.45, 4.9]) b.box(.7, .14, 1.4, g, y1, 0, D);
    const r = hash(s); for (const e of [-1, 1]) if (hash(s * 1.3 + e) < .6) { b.box(.05, .75, .55, e * 3.58, 1.3 + r, -.2, r < .5 ? '#c23b2e' : '#e3bf2a'); b.box(.06, .3, .4, e * 3.58, 1.5 + r, -.2, '#f0ece0'); } if (r < .5) b.box(1.3, .8, .05, 2.6, 1.6, .77, '#d6b52a'); }); }
  for (let s = Math.ceil(s0 / 30) * 30; s < s1; s += 30) { const q = at(s); if (q.y < .3) continue; for (const d of [-1, 1]) put(q, d * (H + .02), () => { const y = q.y; b.cyl(.09, .06, 7.4, 0, y + .5, 0, '#8f999e', { seg: 6 }); b.box(1.9, .07, .07, -d * .9, y + 7.8, 0, '#8f999e'); b.box(.75, .09, .26, -d * 1.9, y + 7.72, 0, dead(s, d) ? '#a9adac' : '#fff0c0', { glow: dead(s, d) ? 0 : 1, bottom: true }); }); }
  // striped noses where the ramps begin
  for (const [s, f] of [[30, Math.PI], [len - 30, 0]]) if (s >= s0 && s < s1) for (const d of [-1, 1]) put(at(s), d * (H + .4), () => { for (let i = 0; i < 4; i++) b.box(.9, .3, .1, 0, .5 + i * .3, Math.cos(f) * .4, i % 2 ? '#f0c22a' : '#1d1e20'); b.cyl(.05, .05, 1.8, 0, 0, 0, '#777', { seg: 5 }); });
}
