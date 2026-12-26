// Makes the hand-built places solid wherever something is drawn at the height of a body. The boxes listed with each model only cover the
// big shapes; this looks at the finished model, finds every upright face between knee and chest that nothing guards yet, and adds thin boxes there.
const STEP = .3, CELL = .34;
/** b: the finished batch of a model placed at s {x,z,h}. levels: floor heights inside it. Returns the number of boxes added. */
export function solidify(b, s, levels, { floorAt, solidAt, addSolid, rampAt }) {
  const P = b.pos, c = Math.cos(s.h), q = Math.sin(s.h), cells = new Map(), done = new Map();
  for (let i = 0; i < P.length; i += 9) {
    const y0 = Math.min(P[i + 1], P[i + 4], P[i + 7]), y1 = Math.max(P[i + 1], P[i + 4], P[i + 7]); if (y1 - y0 < .12 && y1 < .5) continue; const ny = b.nor[i + 1]; if (Math.abs(ny) > .75) continue; const nx = b.nor[i], nz = b.nor[i + 2];
    for (const f of levels) { if (f + 1.25 < y0 || f + .5 > y1) continue;
      for (const Y of [f + .55, f + .9, f + 1.2]) { if (Y <= y0 || Y >= y1) continue; const cut = []; for (let k = 0; k < 3; k++) { const a = i + k * 3, e = i + (k + 1) % 3 * 3, ya = P[a + 1], ye = P[e + 1]; if ((ya < Y) !== (ye < Y)) { const t = (Y - ya) / (ye - ya); cut.push(P[a] + (P[e] - P[a]) * t, P[a + 2] + (P[e + 2] - P[a + 2]) * t); } } if (cut.length < 4) continue;
        const L = Math.hypot(cut[2] - cut[0], cut[3] - cut[1]), n = Math.max(1, Math.ceil(L / STEP)); for (let k = 0; k <= n; k++) { const x = cut[0] + (cut[2] - cut[0]) * k / n, z = cut[1] + (cut[3] - cut[1]) * k / n, u = Math.round(x / CELL), v = Math.round(z / CELL), key = (u + 512) * 1024 + v + 512, seen = key * 16 + levels.indexOf(f); if (done.has(seen)) continue;
          // the floor on the side one would come from
          let ok = false, step = -9; for (const d of [.4, -.4, .15, -.15]) { const X = s.x + (x + nx * d) * c + (z + nz * d) * q, Z = s.z - (x + nx * d) * q + (z + nz * d) * c; const R = rampAt?.(X, Z) ?? -9; step = Math.max(step, floorAt(X, Z, f + .02), R > f + .1 ? R + .3 : -9); if (Math.abs(floorAt(X, Z, f + .02) - f) < .3 && !solidAt(X, Z, f + .1, .05)) ok = true; } if (!ok || step > y1 - .45) continue; // stairs and low steps stay open
          done.set(seen, 1); const X = s.x + x * c + z * q, Z = s.z - x * q + z * c; if (solidAt(X, Z, f + .1, .22)) continue; const Q = rampAt?.(X, Z); if (Q != null && Q > f - 1.4 && [[.3, 0], [-.3, 0], [0, .3], [0, -.3]].every(([i, j]) => rampAt(X + i, Z + j) != null)) continue; /* nothing in the middle of a stair */ const g = cells.get(key); if (g) { g.a = Math.min(g.a, f); g.b = Math.max(g.b, y1); } else cells.set(key, { u, v, a: f, b: y1 }); } } }
  }
  // neighbours in a row become one box
  let n = 0; const used = new Set(), at = (u, v) => { const k = (u + 512) * 1024 + v + 512, g = cells.get(k); return g && !used.has(k) ? g : null; };
  for (const g of cells.values()) { const k0 = (g.u + 512) * 1024 + g.v + 512; if (used.has(k0)) continue; const run = (du, dv) => { const r = [g]; for (const s of [1, -1]) for (let i = 1; ; i++) { const e = at(g.u + du * i * s, g.v + dv * i * s); if (!e || Math.abs(e.b - g.b) > .5 || Math.abs(e.a - g.a) > .3) break; r.push(e); } return r; }; const A = run(1, 0), B = run(0, 1), R = A.length >= B.length ? A : B;
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9, top = 0, low = 1e9; for (const e of R) { used.add((e.u + 512) * 1024 + e.v + 512); u0 = Math.min(u0, e.u); u1 = Math.max(u1, e.u); v0 = Math.min(v0, e.v); v1 = Math.max(v1, e.v); top = Math.max(top, e.b); low = Math.min(low, e.a); }
    const x = (u0 + u1) / 2 * CELL, z = (v0 + v1) / 2 * CELL; addSolid(s.x + x * c + z * q, s.z - x * q + z * c, (u1 - u0) * CELL + .2, (v1 - v0) * CELL + .2, s.h, top - .36, low - .3); n++; }
  return n;
}
