// What surfaces are made of. One small set of tileable close-up textures (plaster, cement, wood, painted metal, cloth, brick, tiles,
// marble, grass, soil, asphalt, ribbed sheet, pavers, stone), worked out in code, laid in metres over every plain coloured surface.
import * as THREE from 'three';
import { rng } from './util.js';

const NAMES = ['plaster', 'cement', 'wood', 'metal', 'cloth', 'brick', 'tile', 'marble', 'grass', 'soil', 'asphalt', 'sheet', 'paver', 'stone', 'rubber', 'thatch', 'label', 'sacks', 'oldwall', 'produce'];
/** surface numbers for Batch.mat: 1 = choose from the colour and shape, 0 = perfectly plain */
export const MAT = { auto: 1, plain: 0 }; NAMES.forEach((n, i) => MAT[n] = i + 2);
// metres covered by one repeat, strength of the relief, and the colour that shows in cracks, joints and worn spots
const INFO = {
  plaster: [2.6, .5, '#8d8472'], cement: [2.2, .6, '#6d675c'], wood: [1.1, .8, '#3a2616'], metal: [1.5, .3, '#7a4526'], cloth: [.42, .7, '#ffffff'], brick: [1.28, 1.3, '#a79c8a'], tile: [1.2, .5, '#8b8274'], marble: [2.4, .15, '#8d8f94'],
  grass: [1.7, 1.2, '#7c6a42'], soil: [2.4, 1, '#c9b48c'], asphalt: [1.7, .9, '#b3a78f'], sheet: [.8, 2.4, '#7a4526'], paver: [.9, 1.2, '#6e6456'], stone: [2.4, .8, '#5f5b52'], rubber: [.6, .5, '#555555'], thatch: [.9, 1.4, '#4a3a20'], label: [.5, .1, '#fff3da'], sacks: [2.7, 2.6, '#5c4a30'], oldwall: [6.2, .7, '#4c4a3e'], produce: [1, 2.4, '#2a2a16'] };

export function grainTexture(low, aniso) {
  const N = low ? 256 : 512, n = NAMES.length, data = new Uint8Array(N * N * 4 * n), sm = t => t * t * (3 - 2 * t), st = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const T = new Float32Array(N * N), H = new Float32Array(N * N), C = new Float32Array(N * N), px = 512 / N;
  // tileable noise in 0..1, sx by sy cells over the tile; the eight fields are shared by all surfaces, each reading them its own way
  const field = (seed, oct, sx, sy) => { const r = rng(seed), f = new Float32Array(N * N); let amp = 1; for (let o = 0; o < oct; o++, amp *= .55) { const W = sx << o, Hh = sy << o; if (W > N || Hh > N) break; const L = new Float32Array(W * Hh); for (let i = 0; i < L.length; i++) L[i] = r(); const U = new Int32Array(N), V = new Float32Array(N); for (let x = 0; x < N; x++) { const u = x / N * W; U[x] = u | 0; V[x] = sm(u - (u | 0)); }
    for (let y = 0; y < N; y++) { const v = y / N * Hh, b = v | 0, q = sm(v - b), R0 = b * W, R1 = (b + 1) % Hh * W; for (let x = 0; x < N; x++) { const a = U[x], a1 = (a + 1) % W, p = V[x], t = L[R0 + a] + (L[R0 + a1] - L[R0 + a]) * p, w = L[R1 + a] + (L[R1 + a1] - L[R1 + a]) * p; f[y * N + x] += amp * (t + (w - t) * q); } } }
    let lo = 9, hi = -9; for (let i = 0; i < f.length; i++) { if (f[i] < lo) lo = f[i]; if (f[i] > hi) hi = f[i]; } for (let i = 0; i < f.length; i++) f[i] = (f[i] - lo) / (hi - lo); return f; };
  const big = field(1, 5, 4, 4), mid = field(2, 4, 14, 14), fine = field(3, 2, 128, 128), long = field(4, 4, 40, 3), veins = field(5, 5, 3, 3), warp = field(6, 3, 5, 5), clump = field(7, 3, 34, 34), hair = field(8, 2, 180, 9);
  // scattered stones: distance to the nearest of k points per side, with a random number for each
  const cells = (seed, k) => { const r = rng(seed), P = Array.from({ length: k * k }, () => [r(), r(), r()]), d = new Float32Array(N * N), id = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * k, v = y / N * k, a = u | 0, b = v | 0; let m = 9, m2 = 9, w = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const p = P[(b + j + k) % k * k + (a + i + k) % k], X = a + i + p[0] - u, Y = b + j + p[1] - v, D = X * X + Y * Y; if (D < m) { m2 = m; m = D; w = p[2]; } else if (D < m2) m2 = D; } d[y * N + x] = Math.sqrt(m2) - Math.sqrt(m); id[y * N + x] = w; } return [d, id]; };
  const [sd, si] = cells(11, 46), [pd, pi] = cells(12, 20), [vd, vi] = cells(13, 13);
  // t tone around 1, h height, c how much of the second colour; x and y run 0..512
  const crack = (i, w, m) => (1 - st(0, w, Math.abs(veins[i] + (mid[i] - .5) * .05 - .5))) * st(m, m + .06, big[i]); // short, jagged, and only in some places
  const grid = (x, y, w, h, off, g) => { const j = Math.floor(y / h), X = ((x + (j % 2) * off) % w + w) % w, Y = y % h, e = Math.min(X, w - X, Y, h - Y); return [st(g * .5, g + 2 * px, e), Math.floor(((x + (j % 2) * off) % 512) / w) * 7 + j * 13, X, Y]; };
  const rnd = k => { const s = Math.sin(k * 127.1) * 43758.5; return s - Math.floor(s); };
  const F = {
    plaster: i => { const c = crack(i, .005, .7); return [.9 + big[i] * .12 + (mid[i] - .5) * .1 + (fine[i] - .5) * .07 - c * .22 - (pd[i] < .02 && pi[i] > .8 ? .12 : 0), big[i] * .5 + mid[i] * .35 + fine[i] * .1 - c * .3, st(.72, .95, mid[i] * .6 + big[i] * .4) * .3 + c * .5]; },
    cement: i => { const c = crack(i, .006, .66); return [.8 + big[i] * .26 + (mid[i] - .5) * .16 + (fine[i] - .5) * .16 - c * .3, big[i] * .4 + mid[i] * .3 + fine[i] * .22 - c * .5, st(.6, .95, big[i]) * .35 + c * .5]; },
    wood: (i, x, y) => { const p = 128, k = Math.floor(x / p), X = x % p, e = Math.min(X, p - X), g = hair[i], w = Math.sin((x + warp[i] * 90 + long[i] * 60) * .22) * .5 + .5; return [.84 + rnd(k + 3) * .14 + (g - .5) * .26 + w * .1 - (e < 2.5 ? .4 : 0), g * .3 + w * .16 + st(0, 5, e) * .5, st(.62, .95, long[i]) * .35 + (e < 2.5 ? .7 : 0)]; },
    metal: i => { const r = st(.76, .86, big[i] * .6 + mid[i] * .4); return [.95 + (big[i] - .5) * .1 + (fine[i] - .5) * .05 - r * .1, r * .3 + fine[i] * .06 + big[i] * .2, r * .8]; },
    cloth: (i, x, y) => { const u = x / 8 * Math.PI, v = y / 8 * Math.PI, o = (Math.floor(x / 8) + Math.floor(y / 8)) % 2, w = o ? Math.abs(Math.sin(u)) : Math.abs(Math.sin(v)); return [.82 + w * .2 + (big[i] - .5) * .14, w * .3 + warp[i] * 1.2, 0]; },
    brick: (i, x, y) => { const [j, k] = grid(x + (warp[i] - .5) * 4, y, 102.4, 32, 51.2, 3.4), q = rnd(k); return [j * (.74 + q * .4 + (mid[i] - .5) * .24 + (fine[i] - .5) * .12) + (1 - j) * .9, j * .8 + mid[i] * .25 + fine[i] * .1, (1 - j) * .9 + st(.8, 1, big[i]) * .4]; },
    tile: (i, x, y) => { const [j, k] = grid(x, y, 256, 256, 0, 2.2), q = rnd(k + 5); return [j * (.95 + q * .07 + (big[i] - .5) * .09 + (fine[i] - .5) * .05) + (1 - j) * .7, j * .4, (1 - j) * .8 + st(.7, 1, big[i]) * .16]; },
    marble: (i, x, y) => { const v = 1 - st(0, .05, Math.abs(((veins[i] * 3 + warp[i]) % 1) - .5)), [j] = grid(x, y, 256, 256, 0, 1.2); return [.97 + (big[i] - .5) * .08 - v * .05 - (1 - j) * .22, j * .2, v * .4 * big[i] + (1 - j) * .4]; },
    grass: i => { const g = clump[i], b = hair[i] * .5 + long[i] * .2 + fine[i] * .3; return [.5 + g * .44 + b * .5, g * .9 + b * .5, st(.6, .85, big[i]) * .75]; },
    soil: i => { const p = si[i] > .8 ? st(.12, .3, sd[i]) : 0; return [.8 + big[i] * .2 + (mid[i] - .5) * .16 + (fine[i] - .5) * .2 + p * (si[i] > .9 ? .16 : -.18), mid[i] * .4 + fine[i] * .25 + p * .5, st(.5, .9, big[i]) * .4]; },
    asphalt: i => { const c = crack(i, .006, .6), s = st(.05, .32, sd[i]), q = si[i]; return [.72 + s * (.1 + q * .34) + (fine[i] - .5) * .2 + (big[i] - .5) * .1 - c * .34, s * .5 + fine[i] * .3 - c * .5, st(.6, .95, big[i]) * .5 * (1 - s * .4)]; },
    sheet: (i, x) => { const w = Math.sin(x / 512 * Math.PI * 2 * 10) * .5 + .5, r = st(.62, .84, long[i] * .5 + big[i] * .5); return [.78 + w * .26 + (big[i] - .5) * .1, w * .8, r * .8]; },
    paver: (i, x, y) => { const z = Math.abs((x % 128) - 64) / 64 * 14, [j, k] = grid(x, y + z + 512, 128, 64, 64, 4), q = rnd(k + 9); return [j * (.8 + q * .28 + (mid[i] - .5) * .12 + (fine[i] - .5) * .2) + (1 - j) * .55, j * .7 + fine[i] * .15, (1 - j) * .8 + st(.6, .9, big[i]) * .3]; },
    stone: (i, x, y) => { const [j, k] = grid(x + (warp[i] - .5) * 6, y + (warp[i] - .5) * 6, 256, 170.67, 128, 3.2), q = rnd(k + 2); return [j * (.86 + q * .2 + (mid[i] - .5) * .16 + (fine[i] - .5) * .1) + (1 - j) * .5, j * .6 + mid[i] * .3 + big[i] * .2, (1 - j) * .7]; },
    rubber: i => [.95 + (fine[i] - .5) * .14, fine[i] * .2, st(.6, .95, big[i]) * .35],
    label: (i, x, y) => { const X = x % 170.67 / 170.67, Y = y % 128 / 128, k = Math.floor(x / 170.67) * 5 + Math.floor(y / 128), q = rnd(k + 1), band = Y > .52 && Y < .8 && X > .1 && X < .9 ? 1 : 0, o = band && Y > .6 && Y < .73 && rnd(Math.floor(X * 14) + k * 31) > .3 && X > .18 && X < .82 ? 1 : 0, small = Y > .18 && Y < .4 && Math.floor(Y * 34) % 2 && X > .15 && X < .45 + q * .4 ? 1 : 0, spot = Math.hypot(X - .72, (Y - .28) * .8) < .1 ? 1 : 0; return [.95 + (fine[i] - .5) * .05 - o * .5, 0, Math.max(band - o, small * .8, spot)]; }, // printed packets
    sacks: (i, x, y) => { const h = 51.2, j = Math.floor(y / h), o = rnd(j * 3 + 1) * 80, w = 170.67, X = (x + (j % 2) * w / 2 + (warp[i] - .5) * 26 + 512) % w / w * 2 - 1, Y = (y % h) / h * 2 - 1, q = rnd(Math.floor(((x + (j % 2) * w / 2 + (warp[i] - .5) * 26 + 512) % 512) / w) * 7 + j * 13), r = Math.max(0, 1 - Math.pow(Math.abs(X), 9) - Math.pow(Math.abs(Y), 4.5)), e = Math.sqrt(r), wv = (Math.floor(x / 3) + Math.floor(y / 3)) % 2; return [.52 + e * .36 + q * .22 + (wv - .5) * .05 + (big[i] - .5) * .1 - (Y < -.5 ? .12 : 0), e * 1.1 + mid[i] * .16, st(.5, .1, e) * .8]; }, // jute sacks laid like bricks
    oldwall: (i, x, y) => { const run = Math.max(0, long[i] * 1.5 - .62) * st(.25, .8, big[i]), c = crack(i, .004, .62), bare = st(.74, .77, big[i] * .75 + mid[i] * .25); return [.86 + (big[i] - .5) * .26 + (mid[i] - .5) * .12 + (fine[i] - .5) * .08 - run * .5 - c * .2 - bare * .12, mid[i] * .3 + fine[i] * .1 - bare * .5 - c * .3, Math.min(1, run * 1.1 + bare * .55 + c * .4)]; }, // years of rain
    produce: i => { const e = Math.sqrt(st(0, .5, vd[i])); return [.45 + e * .5 + (vi[i] - .5) * .3, e * 1.2, st(.35, .02, e) * .9]; }, // round things in a heap
    thatch: i => [.6 + hair[i] * .5 + long[i] * .3, hair[i] * .8 + long[i] * .4, st(.55, .8, 1 - hair[i]) * .5],
  };
  for (let l = 0; l < n; l++) {
    const f = F[NAMES[l]]; let sum = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, q = f(i, x * px, y * px); T[i] = q[0]; H[i] = q[1]; C[i] = q[2]; sum += q[0]; }
    const k = N * N / sum * 127, z = l * N * N * 4, b = 90 * N / 512; // tone averages to one, so nothing gets darker far away
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, o = z + i * 4, R = y * N + (x + 1) % N, U = (y + 1) % N * N + x; data[o] = Math.min(255, T[i] * k); data[o + 1] = Math.max(0, Math.min(255, 128 + (H[i] - H[R]) * b)); data[o + 2] = Math.max(0, Math.min(255, 128 + (H[i] - H[U]) * b)); data[o + 3] = Math.max(0, Math.min(255, C[i] * 255)); }
  }
  const t = new THREE.DataArrayTexture(data, N, N, n); return Object.assign(t, { format: THREE.RGBAFormat, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: aniso, needsUpdate: true });
}

export const grain = { uGrain: { value: null }, uAge: { value: null }, uGi: { value: NAMES.map(n => new THREE.Vector2(1 / INFO[n][0], INFO[n][1])) }, uGc: { value: NAMES.map(n => new THREE.Color(INFO[n][2])) }, on: false };
/** shader code: grainAt(col, uv in metres, layer) colours a surface, and grainN bends its normal the same way */
export const GRAIN = `
precision highp sampler2DArray; uniform sampler2DArray uGrain; uniform vec2 uGi[${NAMES.length}]; uniform vec3 uGc[${NAMES.length}]; vec3 gN=vec3(0.); vec2 gUv=vec2(0.);
vec3 grainAt(vec3 col, vec2 m, int l, float k){ vec2 u=m*uGi[l].x; vec4 g=texture(uGrain,vec3(u,float(l))); float lum=dot(col,vec3(.3,.6,.1)); gUv=u; gN=vec3((g.gb*255.-128.)/90.*uGi[l].y*k,1.);
  col*=mix(1.,g.r*2.008,k); return mix(col,uGc[l]*uGc[l]*mix(.45,1.,smoothstep(.02,.5,lum)),g.a*k*.62); }
vec3 grainN(vec3 n, vec3 p){ if(gN.z<.5) return n; vec3 a=dFdx(p), b=dFdy(p); vec2 s=dFdx(gUv), t=dFdy(gUv); vec3 q=cross(b,n), r=cross(n,a), T=q*s.x+r*t.x, B=q*s.y+r*t.y; float d=max(dot(T,T),dot(B,B)); return d<=0.?n:normalize(n+(T*gN.x+B*gN.y)*inversesqrt(d)); }`;
export const GRAIN_N = '#include <normal_fragment_maps>\nnormal=grainN(normal,-vViewPosition);';
export const grainUniforms = s => { s.uniforms.uGrain = grain.uGrain; s.uniforms.uGi = grain.uGi; s.uniforms.uGc = grain.uGc; };

/** a likely surface for a flat triangle, from its colour (linear), its normal and its size a by b metres */
export function guess(r, g, b, up, a, h) {
  const hi = Math.max(r, g, b), lo = Math.min(r, g, b), v = Math.sqrt(hi), s = hi ? 1 - Math.sqrt(lo / hi) : 0, thin = Math.min(a, h), long = Math.max(a, h);
  if (thin < .035 || long < .12) return 0;
  const hue = hi === lo ? 0 : hi === r ? ((g - b) / (hi - lo) * 60 + 360) % 360 : hi === g ? (b - r) / (hi - lo) * 60 + 120 : (r - g) / (hi - lo) * 60 + 240, flat = Math.abs(up) > .9;
  if (v < .2) return thin < .3 ? MAT.rubber : MAT.metal;
  if (hue > 62 && hue < 170 && s > .3 && v < .72) return flat && thin > 1 ? MAT.grass : MAT.metal;
  if (s < .16) return thin < .14 ? MAT.metal : flat && thin > 1.2 ? MAT.cement : v > .7 ? MAT.plaster : MAT.cement;
  if (hue > 12 && hue < 46 && s > .3 && v < .66) return MAT.wood;
  if (flat && thin > 1.2) return s < .4 ? MAT.cement : hue < 25 || hue > 340 ? MAT.tile : MAT.cement;
  if (s > .5 && thin < .5) return MAT.metal;
  return MAT.plaster;
}
