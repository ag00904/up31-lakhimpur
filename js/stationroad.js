// The main road past the railway station. Reports of August 2026: e-rickshaws stand on the road all the way up to the station and load there, autos stand outside it, the town has no stand for
// them at all, and those at Dharamshala crossing are parked slantwise. No photograph of this road was found: how many stand where, and the stalls between them, are a guess.
import { hash } from './util.js';
import { stallAt } from './pul.js';
import { spotter } from './melaroad.js';
import { onLane } from './steshan.js';
import { steps } from './sarafa.js';
export function stationRoad({ place, nearestRoad, solidAt, addSolid, line, avoid }) {
  const P = steps(line, 1), spot = spotter({ nearestRoad, solidAt, avoid }, P, e => e.rank > 2), cars = [], stalls = []; let k = 0;
  for (const d of [-1, 1]) for (let s = 12; s < P.length - 8; s++) {
    // three to six in a row, half on the sand, then a gap
    const row = Math.floor(s / 26), n = 3 + Math.floor(hash(row * 3.7 + d) * 4), at = s % 26, r = hash(s * 1.9 + d);
    if (at < n * 3.4 && Math.abs(at % 3.4 - 1) < .5 && hash(row * 5.1 + d) < .72) { const p = spot(s, d, 1, .7); if (!p || onLane(p) || [-1.3, 1.3].some(u => solidAt(p.x + Math.cos(p.h) * u, p.z - Math.sin(p.h) * u, 0, .55)) || cars.some(c => Math.hypot(c.x - p.x, c.z - p.z) < 3.1)) continue; cars.push({ t: r < .67 ? 'erick' : 'auto', x: p.x, z: p.z, h: P[s].h + (d > 0 ? 0 : Math.PI) - (.2 + r * .3), k: 'station' }); }
    else if (at === 23) { for (const o of [2.4, 3.2, 4.2]) { const p = spot(s, d, o, 1); if (!p || onLane(p) || [-1.3, 1.3].some(u => solidAt(p.x + Math.cos(p.h) * u, p.z - Math.sin(p.h) * u, 0, .8)) || cars.some(c => Math.hypot(c.x - p.x, c.z - p.z) < 3.2)) continue; const i = k++; stalls.push(p); addSolid(p.x, p.z, 2.6, 1.8, p.h, 2.4); place({ x: p.x, z: p.z, h: p.h + Math.PI * 2, r: 3 }, (b, sign) => stallAt(b, sign, i)); break; } }
  }
  return { cars, stalls };
}
