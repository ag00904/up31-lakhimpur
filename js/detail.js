// What makes a plain house front look lived in, drawn only close to the player: sunshades over the windows that the
// facade texture shows, floor bands, coping, rain pipes, air conditioners, washing. Which house has what is invented.
import { hash } from './util.js';

export const LOD = 125; // metres
const frac = v => v - Math.floor(v), PIPE = ['#c9ccce', '#7d8489', '#4a3f38'], CLOTH = ['#c4391d', '#e8b530', '#2d86b8', '#f2efe6', '#7b3a86', '#2f7d4f', '#e76a8a'];
/** the painted cell on the upper floors of a front, same rule as the shader in world.js: 0 window, 1 balcony door, 2 pair of windows, 11 glass, -1 bare */
export function cellOf(b) { if (b.kind === 2) return 7; if (b.kind === 3) return 5; const s = hash(b.i); if (b.kind === 1 && b.fl > 2 && frac(s * 91) < .45) return 11; const q = frac(s * 37); return q < .42 ? 0 : q < .72 ? 1 : 2; }
export function dress(p, b, bal) {
  if (b.part || b.w < 2.4) return; p.at(b.x, 0, b.z, b.th); const z = b.d / 2, H = k => hash(b.i * 1.13 + k * 7.9), cell = cellOf(b), n = Math.max(1, Math.floor(b.w / 3.3 + .5)), bw = b.w / n, top = b.h - .75, light = H(1) < .5 ? '#d8d2c4' : '#bdb5a6';
  const slab = (x, y, w, out = .5) => { p.quad([x - w / 2, y, z + out], [x + w / 2, y, z + out], [x + w / 2, y + .08, z + out], [x - w / 2, y + .08, z + out], light); p.quad([x - w / 2, y + .08, z + out], [x + w / 2, y + .08, z + out], [x + w / 2, y + .14, z], [x - w / 2, y + .14, z], light); p.quad([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y, z + out], [x - w / 2, y, z + out], '#8f8878'); };
  p.box(b.w + .1, .12, .3, 0, b.h - .1, z - .05, '#a9a294', { bottom: true }); // coping of the parapet
  if (b.kind === 2) { for (let f = 1; f < b.fl; f++) p.box(b.w + .04, .28, .1, 0, f * b.fh - .14, z, '#9b958a', { bottom: true }); return; }
  for (let f = b.kind === 1 ? 1 : 0; f < Math.min(b.fl, 5); f++) { const y = f * b.fh; if (f && !(bal && f < 5)) p.box(b.w + .06, .12, .09, 0, y - .06, z + .02, light, { bottom: true });
    for (let i = 0; i < n; i++) { const x = (i + .5 - n / 2) * bw, door = !f && b.kind !== 1 && i === Math.floor(n / 2); if (door) { slab(x, b.fh * .835, bw * .7, .7); p.box(bw * .66, .16, .55, x, 0, z + .28, '#a39b8c'); continue; } const c = !f && cell === 1 ? 0 : cell; if (b.kind === 3) continue;
      if (c === 0) { slab(x, y + b.fh * .742, bw * .5); if (H(i + f * 9) < .3) { const w = bw * .2, a = y + b.fh * .3, t = y + b.fh * .72, o = z + .22; for (let k = 0; k <= 5; k++) { const X = x - w + 2 * w * k / 5; p.quad([X - .012, a, o], [X + .012, a, o], [X + .012, t, o], [X - .012, t, o], '#3a4248'); } for (const Y of [a, (a + t) / 2, t]) { p.quad([x - w, Y, o], [x + w, Y, o], [x + w, Y + .03, o], [x - w, Y + .03, o], '#3a4248'); for (const s of [-1, 1]) p.quad([x + s * w, Y, z], [x + s * w, Y, o], [x + s * w, Y + .03, o], [x + s * w, Y + .03, z], '#3a4248'); } } }
      else if (c === 2) for (const u of [-.207, .207]) slab(x + u * bw, y + b.fh * .71, bw * .36, .38);
      if (f && c !== 11 && H(i * 3 + f * 17 + 5) < .13) { const X = x + bw * .36, Y = y + b.fh * .3; p.box(.78, .54, .3, X, Y, z + .19, '#e4e4df', { bottom: true }); for (let k = 0; k < 8; k++) { const a = k * .785, e = a + .785; p.tri([X - .12, Y + .27, z + .35], [X - .12 + Math.cos(a) * .2, Y + .27 + Math.sin(a) * .2, z + .35], [X - .12 + Math.cos(e) * .2, Y + .27 + Math.sin(e) * .2, z + .35], k % 2 ? '#3b4146' : '#50575c'); } } } }
  // rain pipe down one corner, a second thin one with a bend
  { const s = H(2) < .5 ? -1 : 1, x = s * (b.w / 2 - .16), c = PIPE[H(3) * 3 | 0]; p.box(.1, top, .1, x, 0, z + .07, c); if (H(4) < .5) p.box(.05, top * .7, .05, x - s * .2, top * .3, z + .04, '#d9dcdd'); }
  if (b.kind === 0) { p.box(b.w + .04, .4, .06, 0, 0, z + .02, ['#8b5a44', '#7d7468', '#6d3f36'][H(6) * 3 | 0]); if (H(7) < .4) { p.box(.34, .5, .14, -b.w / 2 + .5, 1.3, z + .08, '#5d656b'); p.box(.03, 1.4, .03, -b.w / 2 + .5, 1.8, z + .04, '#1c1c1e'); } }
  // washing on the roof edge or on the balcony
  if (H(8) < .24 && b.w > 3.6) { const y = bal && b.fl > 1 ? b.fh + .75 : b.h + .05, o = bal && b.fl > 1 ? z + .98 : z + .12, m = 2 + (H(9) * 4 | 0); for (let i = 0; i < m; i++) { const x = (i + .5 - m / 2) * .78, w = .3 + H(i + 20) * .1, l = .55 + H(i + 30) * .75, c = CLOTH[H(i + 40) * 7 | 0]; p.quad([x - w, y - l, o + .06], [x + w, y - l + .06, o + .03], [x + w, y, o], [x - w, y, o], c); } }
}
