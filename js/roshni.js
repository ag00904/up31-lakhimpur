// Roshni: how much lamplight falls on somebody at night. Street lamps, bulbs at the stalls, tube lights of open shops and the winter fires light the people beside them; without this they stood in the dark before a bright shop.
import { CH, W, selling } from './world.js';
import { shops } from './log.js';
import { fires } from './mausam.js';
import { G } from './sim.js';
let list = [], cells = [], T = -9;
/** 0 dark to 1 right under the lamp; looked up three times a second for each person */
export function lit(p) {
  if (p.ltT > G.t && p.ltT < G.t + 1) return p.lt; if (G.t - T > .7 || G.t < T) { T = G.t; list = G.clock < 22 && G.clock > 5 ? shops().filter(f => f.room) : []; cells = [...W.chunks.values()].filter(c => c.group && c.lamps); }
  let a = 0; const y = p.y || 0; for (const c of cells) if (Math.abs(c.x - p.x) < CH / 2 + 4 && Math.abs(c.z - p.z) < CH / 2 + 4) for (const l of c.lamps) { if (Math.abs(l[0] - p.x) > 12 || Math.abs(l[2] - p.z) > 12 || l[7] && !selling(0)) continue; const dy = l[1] - y; if (dy < .5 || dy > 9) continue; const d = Math.hypot(l[0] - p.x, l[2] - p.z), r = 3 + dy * 1.1; if (d < r) a = Math.max(a, (1 - d / r) * 1.15); }
  for (const f of list) { const dx = p.x - f.x, dz = p.z - f.z, s = Math.sin(f.h), k = Math.cos(f.h), out = dx * s + dz * k, side = Math.abs(dx * k - dz * s) - f.room.w / 2; if (out < -3 || out > 4.5 || side > 1.5) continue; a = Math.max(a, (out < 0 ? 1 : 1 - out / 4.5) * (side > 0 ? 1 - side / 1.5 : 1)); }
  for (const f of fires()) { const d = Math.hypot(f.x - p.x, f.z - p.z); if (d < 4) a = Math.max(a, 1 - d / 4); }
  p.ltT = G.t + .28 + Math.random() * .1; return p.lt = Math.min(1, a);
}
