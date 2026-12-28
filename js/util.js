import * as THREE from 'three';
import { MAT, GRAIN, GRAIN_N, grain, grainUniforms, guess } from './grain.js';
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const pick = a => a[Math.random() * a.length | 0];
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const _c = new THREE.Color(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _n = new THREE.Matrix3(), _v = new THREE.Vector3();

const RING = {}, HUE = new Map(), hue = c => { _c.set(c); const k = [_c.r, _c.g, _c.b]; if (typeof c === 'string') HUE.set(c, k); return k; };
/** Collects coloured primitives into one flat-shaded mesh. Extra attribute aFx = (paint mask, glow at night). */
export class Batch {
  THREE = THREE;
  constructor() { this.pos = []; this.nor = []; this.col = []; this.fx = []; this.mt = []; this.mat = 1; this.base = new THREE.Matrix4(); }
  tri(a, b, c, col, paint = 0, glow = 0) {
    // the innermost loop of all building: no objects are made here, colours are read once and kept
    const e = this.base.elements, e0 = e[0], e1 = e[1], e2 = e[2], e4 = e[4], e5 = e[5], e6 = e[6], e8 = e[8], e9 = e[9], e10 = e[10], X = e[12], Y = e[13], Z = e[14];
    const ax = e0 * a[0] + e4 * a[1] + e8 * a[2] + X, ay = e1 * a[0] + e5 * a[1] + e9 * a[2] + Y, az = e2 * a[0] + e6 * a[1] + e10 * a[2] + Z, bx = e0 * b[0] + e4 * b[1] + e8 * b[2] + X, by = e1 * b[0] + e5 * b[1] + e9 * b[2] + Y, bz = e2 * b[0] + e6 * b[1] + e10 * b[2] + Z, cx = e0 * c[0] + e4 * c[1] + e8 * c[2] + X, cy = e1 * c[0] + e5 * c[1] + e9 * c[2] + Y, cz = e2 * c[0] + e6 * c[1] + e10 * c[2] + Z;
    const ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; if (e0 * (e5 * e10 - e6 * e9) - e4 * (e1 * e10 - e2 * e9) + e8 * (e1 * e6 - e2 * e5) < 0) l = -l; nx /= l; ny /= l; nz /= l;
    const k = typeof col === 'string' ? HUE.get(col) || hue(col) : hue(col), r = k[0], g = k[1], q = k[2];
    this.pos.push(ax, ay, az, bx, by, bz, cx, cy, cz); this.nor.push(nx, ny, nz, nx, ny, nz, nx, ny, nz); this.col.push(r, g, q, r, g, q, r, g, q); this.fx.push(paint, glow, paint, glow, paint, glow); this.mt.push(this.mat);
  }
  /** everything drawn inside f is made of the named surface: see MAT in grain.js */
  of(name, f) { const k = this.mat, n = this.pos.length; this.mat = MAT[name]; f(); this.mat = k; if ((name === 'sheet' || name === 'cloth') && this.pos.length > n) this.awning(n); return this; }
  /** a bulb hanging on its wire; the ground below it is lit in the evening */
  bulb(x, y, z) { this.sell(() => { this.box(.012, .22, .012, x, y + .12, z, '#17181a'); this.box(.085, .12, .085, x, y, z, '#f4f7ff', { glow: 1, bottom: true }); }); }
  /** goods, umbrellas and bulbs that are only there while people sell; with a size (w, d) a covered cart stands there late at night, with a function in its place what that draws. Whoever builds the meshes sets `split`. */
  sell(f, w = 0, d = 0, h = 1.1) { if (this.selling) return f(); this.selling = true; if (this.split) this.split('day', f); else f(); this.selling = false; if (typeof w === 'function') { if (this.split) this.split('night', w); } else if (w && this.split) (this.carts ||= []).push([this.base.elements[12], this.base.elements[14]]), this.split('night', () => this.covered(w, d, h)); }
  /** a cart under a plastic sheet, tied down for the night */
  covered(w, d, h) {
    const e = this.base.elements, H = k => { const v = Math.sin(e[12] * 12.9 + e[14] * 78.2 + k * 37.7) * 43758.5; return v - Math.floor(v); }, C = ['#2f66a0', '#3f6b4a', '#8d9190', '#2a5c94', '#a9a596', '#25282c'][H(0) * 6 | 0], n = Math.max(4, Math.round(w / .4)), hem = .34, T = v => v < .001 || v > .999 ? 0 : 1 - .16 * Math.abs(v * 2 - 1) ** 3, at = (i, n) => i < 1 ? 0 : i > n - 1 ? 1 : .035 + (i - 1) / (n - 2) * .93; // flat on top, falling steeply at the edges
    for (const x of [-w * .38, w * .38]) for (const z of [-d * .36, d * .36]) this.box(.07, .7, .07, x, 0, z, '#5a4027');
    for (const x of [-w * .3, w * .3]) for (const z of [-d * .42, d * .42]) this.cyl(.29, .29, .05, x, .27, z, '#232527', { seg: 14, rx: Math.PI / 2 });
    const P = (i, j) => { const u = at(i, n), v = at(j, 6), t = T(u) * T(v); return [(u - .5) * w * (1.1 - .05 * t), hem + (h - hem) * t * (.86 + H(i * 3 + j) * .16) + (t ? 0 : H(i + j * 5) * .14), (v - .5) * d * (1.12 - .08 * t)]; };
    this.of('sheet', () => { for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) this.quad(P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j), C); });
    for (const u of [.25, .75]) for (let j = 0; j < 6; j++) { const a = P(Math.round(u * n), j), c = P(Math.round(u * n), j + 1); this.quad([a[0] - .012, a[1] + .015, a[2]], [a[0] + .012, a[1] + .015, a[2]], [c[0] + .012, c[1] + .015, c[2]], [c[0] - .012, c[1] + .015, c[2]], '#d8cfb8'); this.quad([c[0] - .012, c[1] + .015, c[2]], [c[0] + .012, c[1] + .015, c[2]], [a[0] + .012, a[1] + .015, a[2]], [a[0] - .012, a[1] + .015, a[2]], '#d8cfb8'); }
  }
  /** whoever sells under a sheet or an awning hangs up a bulb: one every four metres, except where one hangs already */
  awning(n) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], P = this.pos; for (let i = n; i < P.length; i++) { const k = i % 3; if (P[i] < lo[k]) lo[k] = P[i]; if (P[i] > hi[k]) hi[k] = P[i]; }
    const w = hi[0] - lo[0], d = hi[2] - lo[2], L = Math.max(w, d); if (L < 1.7 || Math.min(w, d) < .8 || lo[1] < 1.75 || hi[1] > 4.2 || hi[1] - lo[1] > 1.3) return;
    const keep = this.base, m = Math.max(1, Math.round(L / 4)), y = lo[1] - .16; this.base = new THREE.Matrix4(); for (let i = 0; i < m; i++) { const t = (i + .5) / m, x = w > d ? lo[0] + w * t : (lo[0] + hi[0]) / 2, z = w > d ? (lo[2] + hi[2]) / 2 : lo[2] + d * t; if (!(this.lamps || []).some(l => Math.hypot(l[0] - x, l[2] - z) < 2.5)) this.bulb(x, y, z); } this.base = keep;
  }
  quad(a, b, c, d, col, p, g) { this.tri(a, b, c, col, p, g); this.tri(a, c, d, col, p, g); }
  /** box centred on x,z standing on y; top can be narrowed by tx,tz and shifted by sz */
  box(w, h, d, x, y, z, col, o = {}) {
    const { paint = 0, glow = 0, tx = 1, tz = 1, sz = 0, bottom = false, ry = 0 } = o; if (glow >= .9 && bottom && Math.max(w, h, d) < 1) this.lamp(x, y, z, Math.max(w, d), col); const a = w / 2, b = d / 2, A = a * tx, B = b * tz;
    const p = [[x - a, y, z - b], [x + a, y, z - b], [x + a, y, z + b], [x - a, y, z + b], [x - A, y + h, z - B + sz], [x + A, y + h, z - B + sz], [x + A, y + h, z + B + sz], [x - A, y + h, z + B + sz]];
    if (ry) { const c = Math.cos(ry), s = Math.sin(ry); for (const q of p) { const u = q[0] - x, v = q[2] - z; q[0] = x + u * c + v * s; q[2] = z - u * s + v * c; } }
    this.quad(p[7], p[6], p[5], p[4], col, paint, glow); this.quad(p[3], p[2], p[6], p[7], col, paint, glow); this.quad(p[1], p[0], p[4], p[5], col, paint, glow);
    this.quad(p[2], p[1], p[5], p[6], col, paint, glow); this.quad(p[0], p[3], p[7], p[4], col, paint, glow); if (bottom) this.quad(p[0], p[1], p[2], p[3], col, paint, glow);
  }
  /** side profile [[z,y],...] counter-clockwise seen from +x, extruded across x; width may depend on height */
  prism(pts, w, col, o = {}) {
    const { paint = 0, glow = 0, x = 0 } = o, W = typeof w === 'function' ? w : () => w;
    const P = pts.map(([z, y]) => new THREE.Vector2(z, y)); if (THREE.ShapeUtils.area(P) < 0) P.reverse();
    const R = P.map(p => [x + W(p.y, p.x) / 2, p.y, p.x]), L = P.map(p => [x - W(p.y, p.x) / 2, p.y, p.x]);
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(P, [])) { this.tri(R[k], R[j], R[i], col, paint, glow); this.tri(L[i], L[j], L[k], col, paint, glow); }
    for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length; this.quad(L[j], L[i], R[i], R[j], col, paint, glow); }
  }
  geo(g, col, o = {}) {
    const { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, sx = s, sy = s, sz = s, paint = 0, glow = 0, smooth = false } = o;
    const q = g.index ? g.toNonIndexed() : g, a = q.attributes.position.array, keep = this.base, was = this.mat, G = g.parameters; if (was === 1 && g.type === 'ConeGeometry' && G.radius * sx > .9 && G.height * sy < G.radius * sx) this.mat = MAT.cloth; // umbrellas
    _m.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
    this.base = keep.clone().multiply(_m); const f = typeof col === 'function' ? col : () => col;
    for (let i = 0; i < a.length; i += 9) this.tri([a[i], a[i + 1], a[i + 2]], [a[i + 3], a[i + 4], a[i + 5]], [a[i + 6], a[i + 7], a[i + 8]], f((a[i + 1] + a[i + 4] + a[i + 7]) / 3), paint, glow);
    if (smooth && q.attributes.normal) { const N = q.attributes.normal.array, k = this.nor.length - a.length; _n.getNormalMatrix(this.base); for (let i = 0; i < a.length; i += 3) { _v.set(N[i], N[i + 1], N[i + 2]).applyMatrix3(_n).normalize(); this.nor[k + i] = _v.x; this.nor[k + i + 1] = _v.y; this.nor[k + i + 2] = _v.z; } }
    if (glow >= .9 && y > 1.5 && (G?.height || G?.radius * 2 * sx) < .5) this.lamp(0, 0, 0, .3, f(0));
    this.base = keep; this.mat = was;
    // a seller's umbrella has a bulb under it in the evening
    if (g.type === 'ConeGeometry' && G.radius * sx > .9 && G.height * sy < G.radius * sx && y > 1.4 && y < 4) { const Y = y - G.height * sy / 2 - .16; this.sell(() => this.box(.09, .13, .09, x + .16, Y, z, '#f4f7ff', { glow: 1, bottom: true })); }
  }
  /** remembers where something shines, so that the night can put light on the ground around it */
  lamp(x, y, z, size, col) { const e = _m2.copy(this.base).elements, q = new THREE.Color(col); (this.lamps ||= []).push([e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14], size, q.r, q.g, q.b, this.selling ? 1 : 0]); }
  cyl(r0, r1, h, x, y, z, col, o) {
    if (o) for (const k in o) if (k !== 'seg' && k !== 'paint') return this.geo(new THREE.CylinderGeometry(r1, r0, h, o.seg || 7), col, { x, y: y + h / 2, z, ...o });
    if (typeof col === 'function') return this.geo(new THREE.CylinderGeometry(r1, r0, h, o?.seg || 7), col, { x, y: y + h / 2, z, ...o });
    const n = o?.seg || 7, p = o?.paint || 0, R = RING[n] ||= Array.from({ length: n + 1 }, (_, i) => [Math.sin(i / n * TAU), Math.cos(i / n * TAU)]), Y = y + h, lo = [x, y, z], hi = [x, Y, z];
    let a = [x, y, z + r0 * R[0][1]], b = [x, Y, z + r1 * R[0][1]]; for (let i = 1; i <= n; i++) { const [s, c] = R[i], d = [x + s * r0, y, z + c * r0], e = [x + s * r1, Y, z + c * r1]; if (r1 > 0) { this.tri(a, e, b, col, p, 0); this.tri(hi, b, e, col, p, 0); } if (r0 > 0) { this.tri(a, d, e, col, p, 0); this.tri(lo, d, a, col, p, 0); } a = d; b = e; }
  }
  /** draw something in a frame moved and turned against the present one */
  at2(x, y, z, ry, f) { const keep = this.base; this.base = keep.clone().multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z)); f(); this.base = keep; }
  at(x, y, z, ry = 0, s = 1) { this.base = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(s, s, s)); return this; }
  /** copy a prebuilt template (typed arrays from pack()) with position/turn/scale; fast path for trees, poles, tanks */
  stamp(t, x, y, z, ry, sx = 1, sy = sx, tint = 1) {
    const c = Math.cos(ry), s = Math.sin(ry), n = t.pos.length;
    for (let i = 0; i < n; i += 3) {
      const X = t.pos[i] * sx, Z = t.pos[i + 2] * sx; this.pos.push(x + X * c + Z * s, y + t.pos[i + 1] * sy, z - X * s + Z * c);
      this.nor.push(t.nor[i] * c + t.nor[i + 2] * s, t.nor[i + 1], -t.nor[i] * s + t.nor[i + 2] * c); this.col.push(t.col[i] * tint, t.col[i + 1] * tint, t.col[i + 2] * tint);
    }
    for (const l of t.lamps || []) { const q = l.slice(); q[0] = x + (l[0] * c + l[2] * s) * sx; q[1] = y + l[1] * sy; q[2] = z + (l[2] * c - l[0] * s) * sx; (this.lamps ||= []).push(q); }
    for (let i = 0; i < t.fx.length; i++) this.fx.push(t.fx[i]); for (let i = 0; i < t.mt.length; i++) this.mt.push(t.mt[i]);
  }
  pack() { return { lamps: this.lamps, pos: new Float32Array(this.pos), nor: new Float32Array(this.nor), col: new Float32Array(this.col), fx: new Float32Array(this.fx), mt: Uint8Array.from(this.mt) }; }
  build() { const it = this.steps(); let q; while (!(q = it.next()).done); return q.value; }
  /** the same in small steps, for whoever has to share the time with a running game */
  *steps() {
    const g = new THREE.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), k));
    f('position', this.pos, 3); yield; f('color', this.col, 3); yield;
    // normals and the two effect values fit in bytes, padded to four for the graphics card
    const n = this.pos.length / 3, nor = new Int8Array(n * 4), fx = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { if (!(i & 16383) && i) yield; for (let k = 0; k < 3; k++) nor[i * 4 + k] = Math.round(this.nor[i * 3 + k] * 127); fx[i * 4] = this.fx[i * 2] * 255; fx[i * 4 + 1] = Math.min(1, this.fx[i * 2 + 1]) * 255; }
    yield* surfaces(this, fx);
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('aFx', new THREE.BufferAttribute(fx, 4, true)); return g;
  }
}

/** fills in what every triangle is made of (byte 2) and whether its grain runs up or across (byte 3) */
function* surfaces(b, fx) {
  const P = b.pos, N = b.nor; for (let t = 0, i = 0; t < b.mt.length; t++, i += 9) {
    if (!(t & 4095) && t) yield;
    let m = b.mt[t]; const k = t * 3; if (!m || b.fx[k * 2 + 1] > .5) continue;
    const nx = N[i], ny = N[i + 1], nz = N[i + 2]; let tx = nz, tz = -nx; const l = Math.hypot(tx, tz); if (l < .1) { tx = 1; tz = 0; } else { tx /= l; tz /= l; } const bx = ny * tz, by = nz * tx - nx * tz, bz = -ny * tx;
    let a0 = 1e9, a1 = -1e9, h0 = 1e9, h1 = -1e9; for (let q = i; q < i + 9; q += 3) { const u = P[q] * tx + P[q + 2] * tz, v = P[q] * bx + P[q + 1] * by + P[q + 2] * bz; if (u < a0) a0 = u; if (u > a1) a1 = u; if (v < h0) h0 = v; if (v > h1) h1 = v; }
    const a = a1 - a0, h = h1 - h0; if (m === 1) { m = guess(b.col[i], b.col[i + 1], b.col[i + 2], ny, a, h); if (b.floor === 'room' && Math.abs(ny) < .1 && a > .09 && h > .09 && a < .42 && b.fabric) m = MAT.cloth; else if (b.floor === 'room' && Math.abs(ny) < .1 && m !== MAT.wood && a > .09 && h > .12 && a < .42 && h < .45 && Math.max(b.col[i], b.col[i + 1], b.col[i + 2]) > .12) m = MAT.label; if (b.floor && ny > .9 && P[i + 1] < 1.2 && Math.min(a, h) > 1.4 && (m === MAT.cement || m === MAT.plaster || m === MAT.tile)) m = b.floor === 'yard' && Math.min(a, h) > 6 ? MAT.paver : MAT.tile; } // people lay tiles indoors and pavers in a yard
    const across = m === MAT.wood && a > h * 1.3 ? 255 : 0; for (let q = 0; q < 3; q++) { fx[(k + q) * 4 + 2] = m; fx[(k + q) * 4 + 3] = across; }
  }
}

/** painted walls that carry an age (aFx.x): plaster falls off the brick, rain runs down, damp and algae climb from the ground */
const weather = () => `
      if(vOld.x>.004&&vOld.y>.5&&vGl==${MAT.plaster - 2}){ float old=smoothstep(.15,1.,vOld.x), y=vGm.y; vec3 ag=texture2D(uAge,vGm/vec2(9.5,8.)).rgb, a2=texture2D(uAge,vGm/vec2(2.3,2.9)).rgb;
        float n=ag.r*.72+a2.r*.28+smoothstep(1.6,.1,y)*.12*old, th=mix(1.03,.74,old), k=smoothstep(th,th+.02,n); vec4 bk=texture(uGrain,vec3(vGm*uGi[${MAT.brick - 2}].x,${MAT.brick - 2}.)); diffuseColor.rgb*=1.-.3*smoothstep(th-.03,th,n)*(1.-k); diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.5,.2,.12)*bk.r*2.,vec3(.36,.33,.28),bk.a*.7),k);
        float st=smoothstep(.45,.9,texture2D(uAge,vec2(vGm.x/11.,y/26.)).g*.8+a2.g*.25)*old; diffuseColor.rgb*=mix(vec3(1.),vec3(.45,.45,.42),st*.7);
        float dm=smoothstep(1.5,.1,y+ag.b*1.1-.35)*(.25+old*.75); diffuseColor.rgb*=mix(vec3(1.),vec3(.56,.6,.46),dm*.85); }`;
export const uniforms = { uNight: { value: 0 }, uTime: { value: 0 }, uHour: { value: 0 } }; // uHour: hours since noon
/** Vertex-coloured material where aFx.x takes the instance paint colour and aFx.y glows at night. */
export function fxMaterial(Base = THREE.MeshLambertMaterial, params = {}, close = false) {
  const m = new Base({ vertexColors: true, ...params });
  m.onBeforeCompile = s => {
    s.uniforms.uNight = uniforms.uNight;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aFx; varying float vGlow;')
      .replace('#include <color_vertex>', `vGlow=aFx.y; vColor=color;
      #ifdef USE_INSTANCING_COLOR
        vColor=mix(color, instanceColor*color, aFx.x);
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow; uniform float uNight;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor.rgb*vGlow*(0.25+uNight*2.2);');
    if (close) { grainUniforms(s); s.uniforms.uAge = grain.uAge; // lay the surface texture in metres along the face
      s.vertexShader = s.vertexShader.replace('attribute vec2 aFx;', 'attribute vec4 aFx; varying vec2 vGm; flat varying int vGl; varying vec2 vOld;').replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 gt=vec3(normal.z,0.,-normal.x); float gl=length(gt); gt=gl<.1?vec3(1.,0.,0.):gt/gl; vGm=vec2(dot(position,gt),dot(position,cross(normal,gt))); if(aFx.w>.5) vGm=vGm.yx; vGl=int(aFx.z*255.+.5)-2; vOld=vec2(aFx.x,abs(normal.y)<.1?1.:0.);`);
      s.fragmentShader = s.fragmentShader.replace('varying float vGlow;', 'varying float vGlow; varying vec2 vGm; flat varying int vGl; varying vec2 vOld; uniform sampler2D uAge;' + GRAIN).replace('#include <color_fragment>', '#include <color_fragment>\nif(vGl>=0) diffuseColor.rgb=grainAt(diffuseColor.rgb,vGm,vGl,1.);' + weather()).replace('#include <normal_fragment_maps>', GRAIN_N); }
  };
  return m;
}
export function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }
