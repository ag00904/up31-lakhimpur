// A body that has lost its footing. Thirteen points, joined by the lengths of the bones, fall, fold, slide, hit walls and roll over bonnets by
// themselves; nothing here is a recorded animation, so no two falls look the same. people.js bends the figure after these points.
import { pushOut, floorAt } from './world.js';
import { clamp, rand } from './util.js';
export const HEAD = 0, SHL = 1, SHR = 2, ELL = 3, ELR = 4, HAL = 5, HAR = 6, HPL = 7, HPR = 8, KNL = 9, KNR = 10, FTL = 11, FTR = 12, N = 13;
// left is +x, forwards is +z, metres for an adult
const STAND = [[0, 1.6, .03], [.17, 1.4, 0], [-.17, 1.4, 0], [.25, 1.13, -.03], [-.25, 1.13, -.03], [.26, .89, .08], [-.26, .89, .08], [.1, .92, 0], [-.1, .92, 0], [.11, .5, .04], [-.11, .5, .04], [.11, .09, 0], [-.11, .09, 0]];
const RIDE = [[0, 1.5, .1], [.17, 1.3, .02], [-.17, 1.3, .02], [.27, 1.08, .16], [-.27, 1.08, .16], [.26, 1.02, .4], [-.26, 1.02, .4], [.1, .84, -.05], [-.1, .84, -.05], [.2, .74, .36], [-.2, .74, .36], [.18, .34, .28], [-.18, .34, .28]];
const R = [.11, .11, .11, .055, .055, .045, .045, .12, .12, .07, .07, .075, .075], INV = [1.2, .7, .7, 1.8, 1.8, 2.6, 2.6, .6, .6, 1.1, 1.1, 1.9, 1.9];
const BONES = [[SHL, SHR], [HPL, HPR], [SHL, HPL], [SHR, HPR], [SHL, HPR], [SHR, HPL], [HEAD, SHL], [HEAD, SHR], [SHL, ELL], [SHR, ELR], [ELL, HAL], [ELR, HAR], [HPL, KNL], [HPR, KNR], [KNL, FTL], [KNR, FTR]], LEN = BONES.map(([a, b]) => Math.hypot(...STAND[a].map((v, i) => v - STAND[b][i])));
// things that may not come closer than this: a head is not folded into the belly, a heel not into the hip
const APART = [[HEAD, HPL, .6], [HEAD, HPR, .6], [SHL, HAL, .2], [SHR, HAR, .2], [HPL, FTL, .34], [HPR, FTR, .34], [KNL, KNR, .12], [FTL, FTR, .12], [SHL, KNL, .42], [SHR, KNR, .42], [HAL, HPL, .1], [HAR, HPR, .1]];
/** outline of a vehicle seen from the side: distance from the front edge and height there */
const PROF = { eeco: [[0, .86], [.1, 1.05], [.58, 1.18], [1.2, 1.78], [9, 1.82]], tempo: [[0, 1.02], [.3, 1.1], [.6, 1.76], [9, 1.84]], bus3: [[0, 2.7], [9, 2.88]], hatch: [[0, .66], [.14, .86], [.8, .98], [1.42, 1.44], [9, 1.46]], wagonr: [[0, .72], [.12, .95], [.78, 1.08], [1.3, 1.62], [9, 1.66]], van: [[0, .8], [.1, 1.05], [.42, 1.2], [.95, 1.62], [9, 1.68]], sedan: [[0, .64], [.16, .86], [.98, .98], [1.66, 1.46], [9, 1.44]], suv: [[0, .95], [.1, 1.08], [1.12, 1.16], [1.5, 1.8], [9, 1.84]], auto: [[0, .8], [.2, 1.05], [.5, 1.7], [9, 1.72]], erick: [[0, .85], [.2, 1.1], [.45, 1.75], [9, 1.78]], tractor: [[0, 1.2], [1.8, 1.32], [9, 1.4]], bike: [[0, .95], [.5, 1.02], [1.1, .82], [9, .82]], truck: [[0, 2.5], [9, 2.7]] };
Object.assign(PROF, { police: PROF.suv, bullet: PROF.bike, scooter: PROF.bike, bus: PROF.truck, bus2: PROF.truck });
const roof = (pr, f) => { let i = 0; while (i < pr.length - 2 && pr[i + 1][0] < f) i++; const [a, h] = pr[i], [b, k] = pr[i + 1], t = clamp((f - a) / (b - a), 0, 1); return [h + (k - h) * t, (k - h) / (b - a)]; };

/** o: vx, vy, vz of the whole body; push [x, z, speed] what the head and shoulders got on top; ride: was sitting on a two-wheeler */
export function limp(p, o = {}) {
  const T = o.ride ? RIDE : STAND, k = (p.look?.tall || 1.6 * (p.look?.size || 1)) / 1.6, c = Math.cos(p.h), s = Math.sin(p.h), X = new Float64Array(N * 3), V = new Float64Array(N * 3), g = (p.stride || 0) * .3 * Math.sin(p.phase || 0), P = o.push || [0, 0, 0];
  for (let i = 0; i < N; i++) { let [x, y, z] = T[i]; if (!o.ride) z += (i === FTL ? g : i === FTR ? -g : i === KNL ? g * .5 : i === KNR ? -g * .5 : i === HAL ? -g : i === HAR ? g : 0); x = (x + rand(-.015, .015)) * k; y *= k; z = (z + rand(-.02, .02)) * k; const j = i * 3; X[j] = p.x + x * c + z * s; X[j + 1] = (p.y || 0) + (p.yo || 0) + y; X[j + 2] = p.z - x * s + z * c;
    const up = i === HEAD ? 1.25 : i <= SHR ? 1 : i <= HAR ? .6 : i <= HPR ? .35 : 0; V[j] = (o.vx || 0) + P[0] * P[2] * up; V[j + 1] = o.vy || 0; V[j + 2] = (o.vz || 0) + P[1] * P[2] * up; }
  return p.rag = { X, V, O: new Float64Array(N * 3), k, len: LEN.map(l => l * k), age: 0, calm: 0, still: false, w: 0, up: 0, hit: 0, fy: new Float64Array(N) };
}
const F = [0, 0, 0];
/** which way the chest looks */
export function front(r, o = F) { const X = r.X, a = [0, 1, 2].map(i => X[SHL * 3 + i] + X[HPL * 3 + i] - X[SHR * 3 + i] - X[HPR * 3 + i]), u = [0, 1, 2].map(i => X[SHL * 3 + i] + X[SHR * 3 + i] - X[HPL * 3 + i] - X[HPR * 3 + i]); o[0] = a[1] * u[2] - a[2] * u[1]; o[1] = a[2] * u[0] - a[0] * u[2]; o[2] = a[0] * u[1] - a[1] * u[0]; const l = Math.hypot(...o) || 1; o[0] /= l; o[1] /= l; o[2] /= l; return o; }

/** one frame. cars: vehicles nearby. Returns how hard the body struck something this frame, in m/s */
export function fall(p, dt, cars = []) {
  const r = p.rag, { X, V, O, k } = r; r.age += dt; r.w = Math.min(1, r.w + dt * 9); if (r.still || dt <= 0) return 0; const n = clamp(Math.ceil(dt / .009), 1, 6), h = dt / n; let knock = 0, top = 0;
  for (let i = 0; i < N; i++) r.fy[i] = floorAt(X[i * 3], X[i * 3 + 2], X[i * 3 + 1] + .15);
  for (let q = 0; q < n; q++) {
    // muscles: arms and legs do not swing like ropes, they follow the trunk, less and less
    const tone = 1 - Math.exp(-h * 5 * Math.max(.25, 1 - r.age * .5)), m = [0, 1, 2].map(i => (V[SHL * 3 + i] + V[SHR * 3 + i] + V[HPL * 3 + i] + V[HPR * 3 + i]) / 4);
    for (let i = 0; i < N; i++) { const j = i * 3; if (i !== SHL && i !== SHR && i !== HPL && i !== HPR) for (let a = 0; a < 3; a++) V[j + a] += (m[a] - V[j + a]) * tone * .6; V[j + 1] -= 10.5 * h; for (let a = 0; a < 3; a++) { O[j + a] = X[j + a]; X[j + a] += V[j + a] * h; } }
    for (let it = 0; it < 8; it++) {
      for (let e = 0; e < BONES.length; e++) link(X, BONES[e][0], BONES[e][1], r.len[e], 1);
      for (const [a, b, l] of APART) link(X, a, b, l * k, 1, true);
      front(r); for (const [a, b, c, sg] of [[HPL, KNL, FTL, 1], [HPR, KNR, FTR, 1], [SHL, ELL, HAL, -1], [SHR, ELR, HAR, -1]]) { // knees bend to the front, elbows to the back
        const A = a * 3, B = b * 3, C = c * 3, d = sg * ((X[B] - (X[A] + X[C]) / 2) * F[0] + (X[B + 1] - (X[A + 1] + X[C + 1]) / 2) * F[1] + (X[B + 2] - (X[A + 2] + X[C + 2]) / 2) * F[2]); if (d < 0) for (let i = 0; i < 3; i++) { const u = F[i] * d * sg * .4; X[B + i] -= u; X[A + i] += u * .5; X[C + i] += u * .5; } if (sg > 0) { const t = (X[B] - X[A]) * F[0] + (X[B + 1] - X[A + 1]) * F[1] + (X[B + 2] - X[A + 2]) * F[2] + .14 * k; if (t < 0) for (let i = 0; i < 3; i++) { X[B + i] -= F[i] * t * .5; X[A + i] += F[i] * t * .5; } } }
      for (let i = 0; i < N; i++) { const y = r.fy[i] + R[i] * k; if (X[i * 3 + 1] < y) X[i * 3 + 1] = y; }
    }
    for (let i = 0; i < N * 3; i++) V[i] = (X[i] - O[i]) / h;
    for (let i = 0; i < N; i++) { const j = i * 3, rad = R[i] * k;
      const w = { x: X[j], z: X[j + 2] }, hit = pushOut(w, rad, X[j + 1] - .05); if (hit) { X[j] = w.x; X[j + 2] = w.z; const vn = V[j] * hit.nx + V[j + 2] * hit.nz; if (vn < 0) { knock = Math.max(knock, -vn); V[j] -= hit.nx * vn * 1.15; V[j + 2] -= hit.nz * vn * 1.15; V[j] *= .9; V[j + 2] *= .9; } }
      for (const v of cars) metal(r, i, j, rad, v, -(1 - (q + 1) / n) * dt);
      if (X[j + 1] <= r.fy[i] + rad + .004) { const vy = (O[j + 1] - X[j + 1]) / h; if (vy > 1.6) knock = Math.max(knock, vy); if (V[j + 1] < 0) V[j + 1] *= -.12; const s = Math.hypot(V[j], V[j + 2]), f = s > 0 ? Math.max(0, s - (7.5 * h + Math.max(0, vy) * .3)) / s : 0; V[j] *= f; V[j + 2] *= f; }
      const s = Math.hypot(V[j], V[j + 1], V[j + 2]); if (s > 26) for (let a = 0; a < 3; a++) V[j + a] *= 26 / s; if (q === n - 1) top = Math.max(top, s); }
  }
  r.calm = top < .55 ? r.calm + dt : 0; if (r.calm > .3 || r.age > 6 && top < 2) { r.still = true; V.fill(0); } return knock;
}
function link(X, a, b, l, k, min) { const A = a * 3, B = b * 3, x = X[B] - X[A], y = X[B + 1] - X[A + 1], z = X[B + 2] - X[A + 2], d = Math.hypot(x, y, z) || 1e-6; if (min && d >= l) return; const w = INV[a] + INV[b], f = (d - l) / d / w * k, p = f * INV[a], q = f * INV[b]; X[A] += x * p; X[A + 1] += y * p; X[A + 2] += z * p; X[B] -= x * q; X[B + 1] -= y * q; X[B + 2] -= z * q; }
/** a point of the body against the outside of a vehicle: bumper, bonnet, windscreen, roof, sides */
function metal(r, i, j, rad, v, back) {
  const { X, V } = r, vx = X[j] - v.x - v.vx * back, vz = X[j + 2] - v.z - v.vz * back, fx = Math.sin(v.h), fz = Math.cos(v.h), a = vx * fx + vz * fz, b = vx * fz - vz * fx, L = v.T.len / 2, H = v.T.wid / 2; if (Math.abs(a) > L + rad || Math.abs(b) > H + rad) return; const y = X[j + 1] - (v.y || 0); if (y < .3 && r.age > .45) { r.under = v; return; } // lying flat, it goes underneath
  const [h, g] = roof(PROF[v.type] || PROF.sedan, L - a); if (y > h + rad) return; const c = 1 / Math.hypot(1, g), up = (h + rad - y) * c, fr = L + rad - Math.abs(a), sd = H + rad - Math.abs(b); let nx, ny, nz, d;
  if (up < fr && up < sd) { const o = b / H * .3; nx = fx * g * c + fz * o; nz = fz * g * c - fx * o; ny = c; d = up; } else if (fr < sd) { const s = Math.sign(a) || 1; nx = fx * s; nz = fz * s; ny = 0; d = fr; } else { const s = Math.sign(b) || 1; nx = fz * s; nz = -fx * s; ny = 0; d = sd; }
  X[j] += nx * d; X[j + 1] += ny * d; X[j + 2] += nz * d; const rx = V[j] - v.vx, ry = V[j + 1], rz = V[j + 2] - v.vz, vn = rx * nx + ry * ny + rz * nz; if (vn < 0) { r.hit = Math.max(r.hit, -vn); const e = 1.04 * vn; V[j] -= nx * e; V[j + 1] = Math.min(Math.max(V[j + 1], 3.6), V[j + 1] - ny * e * .75); V[j + 2] -= nz * e; const t = .018; V[j] -= (rx - nx * vn) * t; V[j + 2] -= (rz - nz * vn) * t; }
}
export const middle = r => { const X = r.X; return [(X[HPL * 3] + X[HPR * 3]) / 2, (X[HPL * 3 + 1] + X[HPR * 3 + 1]) / 2, (X[HPL * 3 + 2] + X[HPR * 3 + 2]) / 2]; };
/** lying still: which way round the getting up has to start */
export function settle(p) { const X = p.rag.X, f = front(p.rag), x = X[0] - (X[HPL * 3] + X[HPR * 3]) / 2, z = X[2] - (X[HPL * 3 + 2] + X[HPR * 3 + 2]) / 2, face = f[1] < -.05; p.fdir = face ? -1 : 1; p.h = Math.atan2(face ? x : -x, face ? z : -z); }
