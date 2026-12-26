// A 25 second speed test from the pause menu: how many frames a second this computer draws in the heaviest places. Nothing is sent anywhere.
import { W } from './world.js';
import { G } from './sim.js';
import * as IN from './inside.js';
const wait = s => new Promise(r => setTimeout(r, s * 1000));
let busy = false;
/** places are [name, x, z] or [name, room kind]; go(x, z) moves the player, info() tells sharpness and view distance */
export async function speedTest({ go, info, frames, title }) {
  if (busy) return null; busy = true; const P = G.player, back = { x: P.x, z: P.z }, main = W.streets.find(s => s.name === 'Main Road').line[6], m = W.sites.mandi.road, s = W.sites.station.road, out = [];
  try {
    for (const [name, x, z] of [['Main Road', ...main], ['Railway station', s.x, s.z], ['Rajapur Mandi', m.x, m.z], ['Inside a hospital', 'ward']]) {
      if (z === undefined) IN.enter({ x: P.x, z: P.z, th: 0, kind: x, name }); else go(x, z);
      title(name); await wait(2.2); const a = frames.length = 0; frames.on = true; const t0 = performance.now(), yaw = G.cam.yaw;
      while (performance.now() - t0 < 3500) { G.cam.yaw = yaw + (performance.now() - t0) / 3500 * Math.PI * 2; G.cam.idle = 0; if (G.paused) return null; await new Promise(requestAnimationFrame); }
      frames.on = false; const f = frames.slice(1).sort((p, q) => p - q), sum = f.reduce((p, q) => p + q, a); out.push({ name, fps: Math.round(1000 * f.length / sum), low: Math.round(1000 / f[Math.floor(f.length * .98)]) });
    }
    return { rows: out, ...info() };
  } finally { frames.on = false; if (W.room) { IN.leave(); await wait(.9); } go(back.x, back.z); busy = false; }
}
