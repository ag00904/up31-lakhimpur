// Garhi Road after two press photographs and several reports: 800 m of new tar from Mela Maidan (November 2026), then 850 m of concrete, 5.5 m wide with brick strips of 1.5 m and 37 street lights, from the
// SSB camp towards Midaniya (built in the winter of 2025). The photograph of December 2025 shows long grey or bare brick plot walls with creepers, white steel gates with a cross brace, weeds and rubble
// before them. The Kendriya Vidyalaya gives its own position and address: inside the camp of the 3rd battalion of the SSB on this road. Which gap has a wall, and the vehicles, are guesses.
import { hash } from './util.js';
import { rod } from './chowks.js';
import { crown, leafyTree } from './trees.js';
import { steps } from './sarafa.js';
import { GARHI, GARHI_OUT } from './chaurai.js';
/** a plot wall of length len with creepers, weeds and now and then a gate; +z is the street */
function plotwall(b, len, k) {
  b.framed = true; const raw = hash(k * 1.7) < .5, gate = len > 7 && hash(k * 2.9) < .7, g = gate ? 3.2 : 0, gx = (hash(k * 5.3) - .5) * (len - g - 2), H = 2.1 + hash(k * 3.1) * .7, c = ['#8c8980', '#7f7d75', '#98948a'][k % 3];
  for (const [a, e] of gate ? [[-len / 2, gx - g / 2], [gx + g / 2, len / 2]] : [[-len / 2, len / 2]]) { const w = e - a, x = (a + e) / 2; if (w < .3) continue; b.of(raw ? 'brick' : 'oldwall', () => b.box(w, H, .24, x, 0, 0, raw ? '#9c5842' : c)); b.of('cement', () => b.box(w + .04, .09, .32, x, H, 0, '#8f8a7e')); for (const p of [a + .15, e - .15]) b.of('cement', () => b.box(.34, H + .25, .34, p, 0, 0, '#96918a')); }
  if (gate) { for (const s of [-1, 1]) { const x = gx + s * g / 4, w = g / 2 - .1; b.of('sheet', () => b.box(w, H - .15, .05, x, .1, 0, '#d9dcd9')); for (const y of [.12, H * .5, H - .12]) b.box(w, .06, .04, x, y, .04, '#a9664f'); for (const u of [-1, 1]) { b.box(.06, H - .15, .04, x + u * w / 2, .1, .04, '#a9664f'); for (const [y0, y1] of [[.12, H * .5], [H * .5, H - .1]]) rod(b, [x - u * w / 2, y0, .06], [x + u * w / 2, y1, .06], .022, '#a9664f', 4); } } }
  for (let i = 0; i < len / 3; i++) if (hash(i * 3.3 + k) < .5) { const x = (hash(i * 5 + k) - .5) * (len - 1); if (gate && Math.abs(x - gx) < 2.2) continue; crown(b, x, H - .1, .1, .55 + hash(i + k) * .4, .8, 1, i + k, .7, 10); }
  for (let i = 0; i < len * 3; i++) { const x = (hash(i * 1.7 + k) - .5) * len, z = .35 + hash(i * 2.3 + k) * .8; if (gate && Math.abs(x - gx) < 1.8) continue; if (i % 5 === 0) { b.box(.16, .1, .12, x, .04, z, ['#9c5842', '#a39d90', '#b06a50'][i % 3], { ry: i }); continue; } const h = .2 + hash(i * 7) * .4, q = ['#5f7a35', '#6f7f42', '#86853f'][i % 3]; for (const s of [-1, 1]) b.tri([x - s * .06, .04, z], [x + s * .06, .04, z], [x + (hash(i) - .5) * .3, h, z + .05], q); }
  if (len > 6) leafyTree(b, (hash(k * 9) - .5) * (len - 3), 0, -2.4, 3.2 + hash(k), 1.9 + hash(k * 4), hash(k * 6) < .5 ? 1 : 0, k, .8);
}
function lamp(b) { b.framed = true; b.box(.4, .15, .4, 0, 0, 0, '#a49a8a'); b.cyl(.075, .05, 6.4, 0, 0, 0, '#a9b0b4', { seg: 7 }); rod(b, [0, 6.3, 0], [0, 6.7, 1.3], .03, '#a9b0b4', 5); b.box(.24, .08, .56, 0, 6.66, 1.45, '#dfe3e4'); b.box(.18, .03, .46, 0, 6.63, 1.45, '#fff3d2', { glow: 1, bottom: true }); }
export function garhiRoad({ place, nearestRoad, solidAt, addSolid, avoid }) {
  const P = steps(GARHI, 1), out = { walls: 0, lamps: 0, cars: [] }, W0 = P.length - 1, pt = (s, d, o) => { const q = P[s], n = nearestRoad(q.x, q.z, 3, 8, 0); return n && { x: n.x + Math.cos(q.h) * d * (n.e.w / 2 + o), z: n.z - Math.sin(q.h) * d * (n.e.w / 2 + o), h: q.h - d * Math.PI / 2, e: n.e }; };
  const bare = (s, d) => { if (d > 0 && s > 60 && s < 335) return null; /* the open fair ground */ const p = pt(s, d, 3.1); if (!p || avoid.some(a => Math.hypot(a.x - p.x, a.z - p.z) < 9)) return null; for (let o = 1.9; o < 10; o += .7) { const q = pt(s, d, o), m = nearestRoad(q.x, q.z, 0, 14, 0); if (solidAt(q.x, q.z, 1, .2) || m && m.e.id !== p.e.id && m.d < m.e.w / 2 + 1.2) return null; } return p; };
  // lamps first: every 23 m along the concrete part, one side after the other
  const from = P.findIndex(q => Math.hypot(q.x - GARHI_OUT[0][0], q.z - GARHI_OUT[0][1]) < 2); for (let s = from + 6, i = 0; s < W0; s += 23, i++) { const p = pt(s, i % 2 ? 1 : -1, 1.75); if (!p || solidAt(p.x, p.z, 0, .25) || nearestRoad(p.x, p.z, 0, 14, 0).d < 3.2) continue; out.lamps++; addSolid(p.x, p.z, .25, .25, 0, 6); place({ x: p.x, z: p.z, h: p.h, r: 3 }, lamp); }
  const runs = []; for (const d of [-1, 1]) { let run = []; const flush = () => { while (run.length > 5) { const n = Math.min(run.length, 9 + (hash(run[0].x) * 6 | 0)); runs.push(run.slice(0, n)); run = run.slice(n - 1); } run = []; }; for (let s = 8; s < W0; s++) { const p = bare(s, d); p ? run.push(p) : flush(); } flush(); }
  for (const [k, r] of runs.entries()) { const a = r[0], c = r[r.length - 1], L = Math.hypot(c.x - a.x, c.z - a.z), x = (a.x + c.x) / 2, z = (a.z + c.z) / 2, h = a.h; out.walls++; addSolid(x, z, L, .4, Math.atan2(-(c.z - a.z), c.x - a.x) + (Math.cos(Math.atan2(-(c.z - a.z), c.x - a.x) - h) < 0 ? Math.PI : 0), 2.4); place({ x, z, h: Math.atan2(-(c.z - a.z), c.x - a.x) + (Math.cos(Math.atan2(-(c.z - a.z), c.x - a.x) - h) < 0 ? Math.PI : 0), r: L / 2 + 1 }, b => plotwall(b, L, k)); }
  // waiting for the school to let out
  for (const [s, d, t] of [[1092, 1, 'erick'], [1096, 1, 'erick'], [1141, 1, 'auto'], [1146, 1, 'erick'], [1108, -1, 'hatch'], [1118, -1, 'erick'], [1122, -1, 'wagonr'], [262, 1, 'erick'], [266, 1, 'erick'], [274, 1, 'auto']]) { const p = s < W0 && pt(s, d, .75); if (p && !solidAt(p.x, p.z, 0, .75) && !out.cars.some(c => Math.hypot(c.x - p.x, c.z - p.z) < 3.6)) out.cars.push({ t, x: p.x, z: p.z, h: P[s].h + (d > 0 ? 0 : Math.PI), k: 'garhi' }); }
  return out;
}
