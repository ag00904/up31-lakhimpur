import * as THREE from 'three';
import { TAU, hash } from './util.js';
import { People as Simple } from './actors.js';
import { MOVES, poseAt } from './motion.js';
/* ================= people: skinned, instanced avatars from the Microsoft Rocketbox library (MIT) =================
   people/people.json   bones, clips, bind positions, mean colours      (made offline from the FBX files)
   people/anim.bin      one quaternion per bone per frame, as a turn away from the bind pose in model space, so any clip fits any avatar
   people/<id>.bin      vertices (24 bytes) and three levels of detail; <id>.webp colour, _n normals, _m tint mask: shirt, trousers or saree, skin */
const B = Object.fromEntries(['Pelvis', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LClav', 'LUp', 'LFore', 'LHand', 'RClav', 'RUp', 'RFore', 'RHand', 'LThigh', 'LCalf', 'LFoot', 'LToe', 'RThigh', 'RCalf', 'RFoot', 'RToe'].map((n, i) => [n, i]));
const PAR = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20], NB = 22, W = NB * 3, ROWS = 128;
const LIMB = { up: [B.LUp, B.RUp], fore: [B.LFore, B.RFore], thigh: [B.LThigh, B.RThigh], calf: [B.LCalf, B.RCalf] };
// limb directions for poses without a clip: outwards, up, forwards
const POSE = {
  bike: { thigh: [.3, -.42, .86], calf: [.02, -.92, -.38], up: [.2, -.7, .68], fore: [-.02, -.45, .89], bend: .16 },
  guard: { up: [.22, -.8, .55], fore: [-.42, .72, .55], bend: .1 },
  hands: { up: [.72, .62, .12], fore: [-.08, .98, .12] },
  floor: { thigh: [.72, .12, .68], calf: [-.9, -.12, .1], up: [.3, -.9, .3], fore: [.15, -.55, .82], bend: .06 },
  drive: { up: [.1, -.72, .68], fore: [-.12, .02, .99] },
  carry: { up: [.45, .55, .1], fore: [-.62, .72, -.2] }, punch: { up: [-.12, -.05, .99], fore: [-.2, .06, .98] },
};
const M0 = p => p.move && p.move.k !== 'carry';
const CLOTH = ['#b3201b', '#e8e2d2', '#d96a1c', '#d9a227', '#8f2f3a', '#e8e2d2', '#3f6b4a'];
const SKINNING = `
attribute vec4 aBone, aWeight; attribute float aHat, iRow; attribute vec3 iShirt, iPant, iSkin; attribute vec4 iHat; uniform highp sampler2D tBones; varying vec3 vShirt, vPant, vSkin;
mat4 boneAt(float b){ int x=int(b+.5)*3,y=int(iRow+.5); vec4 r0=texelFetch(tBones,ivec2(x,y),0),r1=texelFetch(tBones,ivec2(x+1,y),0),r2=texelFetch(tBones,ivec2(x+2,y),0); return mat4(r0.x,r1.x,r2.x,0.,r0.y,r1.y,r2.y,0.,r0.z,r1.z,r2.z,0.,r0.w,r1.w,r2.w,1.); }
`, MATS = 'mat4 sk=boneAt(aBone.x)*aWeight.x; if(aWeight.y>0.) sk+=boneAt(aBone.y)*aWeight.y; if(aWeight.z>0.) sk+=boneAt(aBone.z)*aWeight.z; if(aWeight.w>0.) sk+=boneAt(aBone.w)*aWeight.w; bool gone=aHat>.5&&abs(aHat-iHat.w)>.5;\n', PLACE = 'vec3 transformed=gone?vec3(0.,1.2,0.):(sk*vec4(position,1.)).xyz;';
const TINT = `#include <map_fragment>
{ vec3 k=texture2D(tMask,vMapUv).rgb; float l=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
  if(vShirt.r>=0.) diffuseColor.rgb=mix(diffuseColor.rgb,vShirt*clamp(l/uMean.x,.12,1.7),k.r); if(vPant.r>=0.) diffuseColor.rgb=mix(diffuseColor.rgb,vPant*clamp(l/uMean.y,.12,1.7),k.g); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vSkin,k.b); }`;
const lum = c => c[0] * .2126 + c[1] * .7152 + c[2] * .0722, lin = c => { const k = new THREE.Color(c); return [k.r, k.g, k.b]; };
/** which avatar wears this look */
function cast(l) {
  const r = hash(l.size * 997 + parseInt(l.shirt.slice(1), 16) % 997 + l.kind * 31), of = a => a[Math.floor(r * a.length)];
  if (l.av) return l.av; if (l.hat === 1) return 'pol'; if (l.role === 'student') return 'boy'; if (l.role === 'studentf') return r < .8 ? 'gir' : 'grl'; if (l.role === 'principal' || l.role === 'teacher' && !l.kind) return 'biz';
  if (l.kind === 1) return l.role ? 'sar' : of(['sar', 'sar', 'sa2', 'sar', 'sa2', 'sar', 'kur', 'kur', 'kur', 'abu']); if (l.hat === 2 || l.hat === 3) return l.kind === 2 ? of(['doc', 'm15']) : of(['m08', 'm14', 'biz']); return l.kind === 2 ? of(['doc', 'doc', 'm15']) : of(['m08', 'm14', 'm10', 'biz', 'm17', 'm08']);
}
const FEM = new Set(['sar', 'sa2', 'kur', 'abu', 'grl', 'gir']), KID = new Set(['boy', 'grl', 'gir']);
export class People {
  constructor(scene, cap, aniso = 4) {
    this.scene = scene; this.cap = cap; this.aniso = aniso; this.simple = new Simple(scene, cap); this.av = {}; this.t = 0; this.dt = 0; this.state = new WeakMap(); this.pal = new Float32Array(W * ROWS * 4); this.tex = new THREE.DataTexture(this.pal, W, ROWS, THREE.RGBAFormat, THREE.FloatType); this.tex.needsUpdate = true;
    this.q = new Float32Array(NB * 4); this.root = new Float32Array(3); this.pos = new Float32Array(NB * 3); this.m = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.e = new THREE.Euler(0, 0, 0, 'YXZ'); this.v = new THREE.Vector3(); this.s = new THREE.Vector3(); this.eye = new THREE.Vector3(); this.a = new THREE.Vector3(); this.b = new THREE.Vector3();
  }
  async load() {
    const [d, a] = await Promise.all([fetch('people/people.json').then(r => r.json()), fetch('people/anim.bin').then(r => r.arrayBuffer())]); this.clips = d.clips; const q = new Int16Array(a); this.anim = new Float32Array(q.length); for (let i = 0; i < q.length; i++) this.anim[i] = q[i] / 32767;
    for (const k in d.av) await this.avatar(k, d.av[k]).catch(e => console.warn('avatar', k, e.message));
  }
  async avatar(k, d) {
    const pic = (n, srgb) => new THREE.TextureLoader().loadAsync(`people/${n}.webp`).then(t => { t.flipY = false; t.anisotropy = this.aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; });
    const [buf, map, nor, mask] = await Promise.all([fetch(`people/${k}.bin`).then(r => r.arrayBuffer()), pic(k, true), pic(k + '_n'), pic(k + '_m')]), n = d.v, st = 24;
    const ib = (T, by) => new THREE.InterleavedBuffer(new T(buf, 0, n * st / by), st / by), i16 = ib(Int16Array, 2), u16 = ib(Uint16Array, 2), i8 = ib(Int8Array, 1), u8 = ib(Uint8Array, 1), at = (b, s, o, norm) => new THREE.InterleavedBufferAttribute(b, s, o, norm);
    const pos = at(i16, 3, 0, true), shared = { position: pos, normal: at(i8, 3, 8, true), aHat: at(u8, 1, 11, false), uv: at(u16, 2, 6, true), aBone: at(u8, 4, 16, false), aWeight: at(u8, 4, 20, true) };
    const uni = { tBones: { value: this.tex }, tMask: { value: mask }, uMean: { value: new THREE.Vector2(lum(d.mean.shirt), lum(d.mean.pant)) } }, K = (32767 / 16000).toFixed(6);
    const patch = (m, depth) => { m.onBeforeCompile = s => { Object.assign(s.uniforms, uni); let v = s.vertexShader.replace('#include <common>', '#include <common>\n' + SKINNING); const place = PLACE.replace('vec4(position,1.)', `vec4(position*${K},1.)`);
      if (depth) v = v.replace('#include <begin_vertex>', MATS + place); else { v = v.replace('#include <beginnormal_vertex>', MATS + 'vec3 objectNormal=mat3(sk)*normal; vShirt=iShirt; vPant=aHat>.5?iHat.rgb:iPant; vSkin=iSkin;').replace('#include <begin_vertex>', place); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tMask; uniform vec2 uMean; varying vec3 vShirt, vPant, vSkin;').replace('#include <map_fragment>', TINT); } s.vertexShader = v; }; m.customProgramCacheKey = () => depth ? 'pd' : 'pc'; return m; };
    const side = d.alpha ? THREE.DoubleSide : THREE.FrontSide, alphaTest = d.alpha ? .45 : 0, near = patch(new THREE.MeshStandardMaterial({ map, normalMap: nor, roughness: .82, metalness: 0, side, alphaTest })), far = patch(new THREE.MeshLambertMaterial({ map, side, alphaTest })), dep = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side }), true);
    let off = n * st; const lods = d.lod.map((c, i) => {
      const g = new THREE.InstancedBufferGeometry(); for (const a in shared) g.setAttribute(a, shared[a]); g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, off, c), 1)); off += c * 2; const cap = [10, 40, this.cap][i], ia = {};
      for (const [a, s] of [['iRow', 1], ['iShirt', 3], ['iPant', 3], ['iSkin', 3], ['iHat', 4]]) { ia[a] = new THREE.InstancedBufferAttribute(new Float32Array(cap * s), s).setUsage(THREE.DynamicDrawUsage); g.setAttribute(a, ia[a]); }
      const me = new THREE.InstancedMesh(g, i ? far : near, cap); me.customDepthMaterial = dep; me.frustumCulled = false; me.castShadow = i < 2; me.receiveShadow = i === 0; me.count = 0; me.visible = false; this.scene.add(me); return { me, ia, n: 0, cap };
    }), ms = d.mean.skin, bind = new Float32Array(d.bind.flat());
    this.av[k] = { k, lods, bind, leg: bind[1] / .895, ms, fem: FEM.has(k), kid: KID.has(k), tall: bind[16] };
  }
  begin(dt = .016, eye, player) { this.simple.begin(); this.dt = Math.min(dt, .1); this.t += this.dt; if (eye) this.eye.copy(eye); this.pl = player; this.row = 0; for (const k in this.av) for (const l of this.av[k].lods) l.n = 0; }
  /** add w parts of a clip at time u (in turns of the clip) */
  mix(name, u, w, pong) {
    if (w <= .001) return; const c = this.clips[name], A = this.anim, q = this.q, n = c.n; if (pong) { u = u % 2; if (u < 0) u += 2; if (u > 1) u = 2 - u; u *= (n - 1) / n; } else u -= Math.floor(u); const f = u * n, i = Math.floor(f) % n, j = (i + 1) % n, t = f - Math.floor(f), a = (c.at + i) * NB * 4, b = (c.at + j) * NB * 4;
    for (let k = 0; k < NB * 4; k += 4) { const x = A[a + k], y = A[a + k + 1], z = A[a + k + 2], r = A[a + k + 3], X = A[b + k], Y = A[b + k + 1], Z = A[b + k + 2], R = A[b + k + 3], s = x * X + y * Y + z * Z + r * R < 0 ? -t : t, o = 1 - t, m = x * o + X * s, g = y * o + Y * s, h = z * o + Z * s, l = r * o + R * s, e = q[k] * m + q[k + 1] * g + q[k + 2] * h + q[k + 3] * l < 0 ? -w : w; q[k] += m * e; q[k + 1] += g * e; q[k + 2] += h * e; q[k + 3] += l * e; }
    const ra = c.root[i], rb = c.root[j]; for (let k = 0; k < 3; k++) this.root[k] += (ra[k] * (1 - t) + rb[k] * t) * w;
  }
  /** pull bone b towards rotation x,y,z,w */
  pull(b, x, y, z, r, w) { const q = this.q, k = b * 4, s = q[k] * x + q[k + 1] * y + q[k + 2] * z + q[k + 3] * r < 0 ? -w : w, o = 1 - w, X = q[k] * o + x * s, Y = q[k + 1] * o + y * s, Z = q[k + 2] * o + z * s, R = q[k + 3] * o + r * s, l = 1 / Math.hypot(X, Y, Z, R); q[k] = X * l; q[k + 1] = Y * l; q[k + 2] = Z * l; q[k + 3] = R * l; }
  /** turn bones b.. by a rotation in model space */
  turn(bones, x, y, z, r) { const q = this.q; for (const b of bones) { const k = b * 4, X = q[k], Y = q[k + 1], Z = q[k + 2], R = q[k + 3]; q[k] = r * X + x * R + y * Z - z * Y; q[k + 1] = r * Y - x * Z + y * R + z * X; q[k + 2] = r * Z + x * Y - y * X + z * R; q[k + 3] = r * R - x * X - y * Y - z * Z; } }
  pose(A, name, w, only = -1) {
    if (w <= .001) return; const P = POSE[name], bi = A.bind; if (P.bend) { const c = Math.cos(P.bend * w / 2), s = Math.sin(P.bend * w / 2); this.turn([B.Spine1, B.Spine2, B.Neck, B.LClav, B.RClav], s, 0, 0, c); }
    for (const part in LIMB) { const d = P[part]; if (!d) continue; for (let i = 0; i < 2; i++) { if (only >= 0 && i !== only) continue; const b = LIMB[part][i], c = b + 1, sd = i ? -1 : 1; this.a.set(bi[c * 3] - bi[b * 3], bi[c * 3 + 1] - bi[b * 3 + 1], bi[c * 3 + 2] - bi[b * 3 + 2]).normalize(); this.b.set(d[0] * sd, d[1], d[2]).normalize(); this.Q.setFromUnitVectors(this.a, this.b); this.pull(b, this.Q.x, this.Q.y, this.Q.z, this.Q.w, w); if (part === 'fore') this.pull(b + 1, this.Q.x, this.Q.y, this.Q.z, this.Q.w, w); if (part === 'calf') { const f = name === 'floor' ? this.Q : { x: 0, y: 0, z: 0, w: 1 }; this.pull(b + 1, f.x, f.y, f.z, f.w, w); this.pull(b + 2, f.x, f.y, f.z, f.w, w); } } }
  }
  /** turn that carries direction u and a second one v (made square to u) onto U and V */
  frame(u, v, U, V, out) { const k = this.K ||= { a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(), m: new THREE.Matrix4(), n: new THREE.Matrix4() }; k.a.copy(u).normalize(); k.b.copy(v).addScaledVector(k.a, -k.a.dot(v)).normalize(); k.c.crossVectors(k.a, k.b); k.m.makeBasis(k.a, k.b, k.c).transpose(); k.a.copy(U).normalize(); k.b.copy(V).addScaledVector(k.a, -k.a.dot(V)).normalize(); k.c.crossVectors(k.a, k.b); k.n.makeBasis(k.a, k.b, k.c).multiply(k.m); return out.setFromRotationMatrix(k.n); }
  /** spine, neck and legs of a move; returns how far the pelvis has to come down so that feet, knees or seat touch the ground */
  body(A, M) {
    const bi = A.bind, T = [[0, .22], [1, .5], [2, .75], [3, 1], [6, 1], [10, 1], [4, 1], [5, 1]]; for (const [b, f] of T) { const a = (M.b * f + (b === 4 ? M.n * .4 : b === 5 ? M.n : 0)) / 2, y = M.y * (b === 0 ? 0 : b === 5 ? 1.5 : b === 4 ? 1.2 : f) / 2; if (a) this.turn([b], Math.sin(a), 0, 0, Math.cos(a)); if (y) this.turn([b], 0, Math.sin(y), 0, Math.cos(y)); }
    const lt = Math.hypot(bi[45] - bi[42], bi[46] - bi[43]), lc = bi[46] - bi[49]; let py = 0; if (M.kn < .001 && M.cr < .001 && M.x < .001) return 0; let low = 0;
    for (let i = 0; i < 2; i++) { const sd = i ? -1 : 1, b = i ? 18 : 14, k = Math.max(0, Math.min(1, M.kn * 1.7 - (i ? 0 : .7))), c = M.cr, x = M.x, lo = M.low, w = Math.min(1, M.kn * 3 + c * 3 + x * 3);
      this.a.set(.06 + .08 * lo * k + .12 * c + .6 * x, -1 + k * lo * .8 + c * .72 + x * 1.08, .05 + k * lo * .97 + c * .92 + x * .72).normalize(); this.b.set(.02 - .8 * x - .04 * c, -1 + k * .97 + c * .3 + x * .8, -.02 - k - c * .75 + x * .15 * (i ? 1 : .4)).normalize(); const ty = this.a.y * lt, cy = this.b.y * lc, foot = -(ty + cy) + bi[49], knee = -ty + .075 * A.leg, seat = .135 * A.leg; low += Math.max(foot * (1 - x) + seat * x, x > .5 ? seat : knee) * .5;
      for (const [j, d] of [[b, this.a], [b + 1, this.b]]) { this.eye2 ||= new THREE.Vector3(); this.eye2.set(bi[j * 3 + 3] - bi[j * 3], bi[j * 3 + 4] - bi[j * 3 + 1], bi[j * 3 + 5] - bi[j * 3 + 2]).normalize(); d.x *= sd; this.Q.setFromUnitVectors(this.eye2, d); this.pull(j, this.Q.x, this.Q.y, this.Q.z, this.Q.w, w); }
      const fa = (k * 1.5 + c * .25 + x * .5) / 2, fz = x * sd * .5; for (const j of [b + 2, b + 3]) this.pull(j, Math.sin(fa), 0, Math.sin(fz) * .5, Math.cos(fa), w); } return low - bi[1]; }
  /** put a hand where the move wants it: called when the shoulder's place is known */
  reach(A, M, i) {
    const r = M.A[i]; if (r.w < .01) return; const sd = i ? 1 : -1, bi = A.bind, b = i ? 11 : 7, pos = this.pos, q = this.q, s = A.leg, R = this.R ||= Array.from({ length: 12 }, () => new THREE.Vector3()), [tg, fi, pa, u, v, sh, el, t2, f0, p0, d1, d2] = R, Z = this.Z ||= new THREE.Quaternion(); tg.set(0, 0, 0); fi.set(0, 0, 0); pa.set(0, 0, 0);
    for (const [K, w] of [[r.a, 1 - r.t], [r.b, r.t]]) { if (w < .001) continue; const bn = K[0]; u.set(K[1] * sd, K[2], K[3]).multiplyScalar(s); if (bn >= 0) { Z.set(q[bn * 4], q[bn * 4 + 1], q[bn * 4 + 2], q[bn * 4 + 3]); u.applyQuaternion(Z); u.x += pos[bn * 3]; u.y += pos[bn * 3 + 1]; u.z += pos[bn * 3 + 2]; } tg.addScaledVector(u, w); for (const [o, V] of [[4, fi], [7, pa]]) { u.set(K[o] * sd, K[o + 1], K[o + 2]).normalize(); if (bn >= 0) u.applyQuaternion(Z); V.addScaledVector(u, w); } }
    const L = (a, c) => Math.hypot(bi[c * 3] - bi[a * 3], bi[c * 3 + 1] - bi[a * 3 + 1], bi[c * 3 + 2] - bi[a * 3 + 2]), l1 = L(b, b + 1), l2 = L(b + 1, b + 2); sh.set(pos[b * 3], pos[b * 3 + 1], pos[b * 3 + 2]); d1.copy(tg).sub(sh); let D = d1.length(); d1.divideScalar(D || 1); D = Math.min(D, (l1 + l2) * .995); D = Math.max(D, Math.abs(l1 - l2) * 1.05); const c = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), h = Math.sqrt(Math.max(0, 1 - c * c));
    el.set(-.75 * sd * -1, -1, -.25); el.x = sd * -.62; el.addScaledVector(d1, -el.dot(d1)).normalize(); el.multiplyScalar(h * l1).addScaledVector(d1, c * l1); t2.copy(d1).multiplyScalar(D).sub(el).normalize(); el.normalize();
    const seg = (j, d) => { u.set(bi[j * 3 + 3] - bi[j * 3], bi[j * 3 + 4] - bi[j * 3 + 1], bi[j * 3 + 5] - bi[j * 3 + 2]).normalize(); return Z.setFromUnitVectors(u, d); }; seg(b, el); this.pull(b, Z.x, Z.y, Z.z, Z.w, r.w);
    f0.set(bi[b * 3 + 6] - bi[b * 3 + 3], bi[b * 3 + 7] - bi[b * 3 + 4], bi[b * 3 + 8] - bi[b * 3 + 5]).normalize(); p0.set(.7 * sd, -.7, 0); this.frame(f0, p0, fi, pa, Z); const hx = Z.x, hy = Z.y, hz = Z.z, hw = Z.w; this.Y ||= new THREE.Quaternion(); this.frame(f0, p0, t2, pa, this.Y); seg(b + 1, t2); Z.slerp(this.Y, .6); this.pull(b + 1, Z.x, Z.y, Z.z, Z.w, r.w); this.pull(b + 2, hx, hy, hz, hw, r.w);
  }
  /** p: x,y,z,h, look {kind,shirt,pant,skin,hat,size,role}, stride, mode (0 on foot, 1 seated, 2 guard, 3 on a bike, 4 hands up, 5 on the floor, 6 driving), punch, fall 0..1, lean, act */
  draw(p) {
    const l = p.look, A = this.av[l.cast ||= cast(l)]; if (!A || this.row >= ROWS) return this.simple.draw(p.mode === 6 ? { ...p, mode: 1 } : p);
    const D = Math.hypot(p.x - this.eye.x, (p.y || 0) + 1 - this.eye.y, p.z - this.eye.z); let lv = D < 13 ? 0 : D < 42 ? 1 : 2; if (lv === 0 && A.lods[0].n >= A.lods[0].cap) lv = 1; const L = A.lods[lv]; if (L.n >= L.cap) return;
    const key = p.st !== undefined || p.vy !== undefined ? p : l, dt = this.dt, mode = p.mode || 0; let S = this.state.get(key); if (!S) { S = { x: p.x, z: p.z, v: 0, ph: Math.random(), off: Math.random() * 60, g: 0, sit: 0, bike: 0, hand: 0, fl: 0, look: 0, act: 0, mv: 0, car: 0, drv: 0 }; for (const [k, m] of [['g', 2], ['bike', 3], ['hand', 4], ['fl', 5]]) S[k] = mode === m ? 1 : 0; S.sit = mode === 1 || mode === 6 ? 1 : 0; this.state.set(key, S); }
    const mvd = Math.hypot(p.x - S.x, p.z - S.z), back = mvd > 1e-4 && (p.x - S.x) * Math.sin(p.h) + (p.z - S.z) * Math.cos(p.h) < 0 ? -1 : 1; S.x = p.x; S.z = p.z; const sp = dt > .001 && mvd < 1.2 ? mvd / dt : 0, e = (r) => 1 - Math.exp(-dt * r); S.v += (sp - S.v) * e(12); if ((p.stride || 0) < .03) S.v *= 1 - e(10); for (const [k, on] of [['g', mode === 2], ['sit', mode === 1 || mode === 6], ['bike', mode === 3], ['hand', mode === 4], ['fl', mode === 5], ['car', p.carry], ['drv', mode === 6]]) S[k] += ((on ? 1 : 0) - S[k]) * e(9);
    const q = this.q, rt = this.root, F = A.fem, v = S.v, foot = Math.max(0, 1 - S.sit - S.bike - S.fl), mv = Math.min(1, v / .55) * foot, run = Math.max(0, Math.min(1, (v - 1.9) / 1.4)), C = this.clips, walk = F ? 'walkf' : 'walk'; q.fill(0); rt.fill(0);
    const cyc = (C[walk].dist * (1 - run) + C.run.dist * run) * A.leg * (l.size || 1) * Math.max(.7, Math.min(1.5, Math.pow(Math.max(v, .3) / (1.15 * (1 - run) + 2.9 * run), .45))); S.ph += back * Math.min(mvd, .8) / cyc; const T = this.t + S.off, still = (1 - mv) * foot;
    this.mix(walk, S.ph, mv * (1 - run)); this.mix('run', S.ph + .02, mv * run); if (still > .001) { S.act += ((p.act ? 1 : 0) - S.act) * e(4); if (p.act) S.an = p.act; const a = S.an, c = a === 'talk' && F ? 'talkf' : a, idle = F ? 'idlef' : 'idle', w = a ? S.act : 0; this.mix(idle, T / C[idle].dur, still * (1 - w)); if (a) this.mix(c, T / C[c].dur, still * w, true); } if (foot < .999) this.mix('sit', T / 8, 1 - foot, true);
    for (let k = 0; k < NB * 4; k += 4) { const n = 1 / (Math.hypot(q[k], q[k + 1], q[k + 2], q[k + 3]) || 1); q[k] *= n; q[k + 1] *= n; q[k + 2] *= n; q[k + 3] *= n; }
    if (lv < 2 || foot < .5) { this.pose(A, 'bike', S.bike); this.pose(A, 'floor', S.fl); this.pose(A, 'guard', S.g); this.pose(A, 'hands', S.hand); this.pose(A, 'carry', S.car, 1); this.pose(A, 'drive', S.drv); } if (p.punch > .01) this.pose(A, 'punch', Math.sin(p.punch * Math.PI), 1);
    // glance at the player when near and idle
    if (p === this.pl && !p.fall && !M0(p)) { let a = this.look ? this.look - p.h : 0; a -= Math.round(a / TAU) * TAU; if (Math.abs(a) > 2.2) a = 0; a = Math.max(-1, Math.min(1, a)); S.look += (a - S.look) * e(5); if (Math.abs(S.look) > .01) { this.turn([B.Neck], 0, Math.sin(S.look * .2), 0, Math.cos(S.look * .2)); this.turn([B.Head], 0, Math.sin(S.look * .4), 0, Math.cos(S.look * .4)); } } else if (lv === 0 && this.pl && !p.fall) { const dx = this.pl.x - p.x, dz = this.pl.z - p.z, d = Math.hypot(dx, dz); let a = 0; if (d < 6 && d > .3) { a = Math.atan2(dx, dz) - p.h; a -= Math.round(a / TAU) * TAU; if (Math.abs(a) > 1.5) a = 0; a = Math.max(-1, Math.min(1, a)); } S.look += (a - S.look) * e(4); if (Math.abs(S.look) > .01) { this.turn([B.Neck], 0, Math.sin(S.look * .2), 0, Math.cos(S.look * .2)); this.turn([B.Head], 0, Math.sin(S.look * .42), 0, Math.cos(S.look * .42)); } }
    let M = null, sink = 0; if (p.move && lv < 2) { const mv = p.move, K = MOVES[mv.k]; let t = mv.t ?? this.t + (mv.o || 0); if (mv.every) t %= mv.every; if (t <= K.k || K.loop) M = poseAt(mv.k, t, this.M ||= {}, mv.w ?? 1); } if (M) { sink = this.body(A, M) * (1 - (p.fall || 0)); p.sink = sink * (l.size || 1); } else if (p.sink) p.sink = 0;
    // place the bones and write them out
    const row = this.row++, o = row * W * 4, pal = this.pal, pos = this.pos, bi = A.bind; for (let b = 0; b < NB; b++) {
      if (M && (b === 7 || b === 11)) { const u = o + PAR[b] * 12, pa = PAR[b]; for (let i = 0; i < 3; i++) pos[b * 3 + i] = pos[pa * 3 + i] + pal[u + i * 4] * (bi[b * 3] - bi[pa * 3]) + pal[u + i * 4 + 1] * (bi[b * 3 + 1] - bi[pa * 3 + 1]) + pal[u + i * 4 + 2] * (bi[b * 3 + 2] - bi[pa * 3 + 2]); this.reach(A, M, b === 7 ? 0 : 1); }
      const k = b * 4, x = q[k], y = q[k + 1], z = q[k + 2], r = q[k + 3], x2 = x + x, y2 = y + y, z2 = z + z, xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2, wx = r * x2, wy = r * y2, wz = r * z2, a = o + b * 12, bx = bi[b * 3], by = bi[b * 3 + 1], bz = bi[b * 3 + 2];
      if (b) { const pa = PAR[b], u = o + pa * 12, X = bx - bi[pa * 3], Y = by - bi[pa * 3 + 1], Z = bz - bi[pa * 3 + 2]; for (let i = 0; i < 3; i++) pos[b * 3 + i] = pos[pa * 3 + i] + pal[u + i * 4] * X + pal[u + i * 4 + 1] * Y + pal[u + i * 4 + 2] * Z; } else { pos[0] = bx + rt[0] * foot * A.leg; pos[1] = by + rt[1] * foot * A.leg * (sink ? 0 : 1) + sink; pos[2] = bz + rt[2] * foot * A.leg; }
      pal[a] = 1 - yy - zz; pal[a + 1] = xy - wz; pal[a + 2] = xz + wy; pal[a + 4] = xy + wz; pal[a + 5] = 1 - xx - zz; pal[a + 6] = yz - wx; pal[a + 8] = xz - wy; pal[a + 9] = yz + wx; pal[a + 10] = 1 - xx - yy; for (let i = 0; i < 3; i++) { const j = a + i * 4; pal[j + 3] = pos[b * 3 + i] - pal[j] * bx - pal[j + 1] * by - pal[j + 2] * bz; }
    }
    const f = p.fall || 0, z = (l.size || 1) * (A.kid ? 1.2 : 1), i = L.n++; if (!l.lin) { const keep = l.keep; l.lin = { s: keep ? [-1, 0, 0] : lin(l.shirt), p: keep ? [-1, 0, 0] : lin(l.pant), h: lin(CLOTH[Math.floor(hash(l.size * 71 + 3) * CLOTH.length)]), k: lin(l.skin).map((c, i) => Math.max(.3, Math.min(1.5, c / A.ms[i] * 1.12))) }; }
    if (M) { const c = Math.cos(p.h), n = Math.sin(p.h), H = p.hands ||= [0, 0, 0, 0, 0, 0], y0 = (p.y || 0) + (p.lift || 0) - S.fl * .74 * z + (p.gy ?? .05) + .008; for (let i = 0; i < 2; i++) { const b = i ? 13 : 9, a = o + b * 12, sd = i ? -1 : 1, X = pos[b * 3] + (pal[a] * .66 * sd + pal[a + 1] * -.68 + pal[a + 2] * .37) * .085 * z, Y = pos[b * 3 + 1] + (pal[a + 4] * .66 * sd + pal[a + 5] * -.68 + pal[a + 6] * .37) * .085 * z, Z = pos[b * 3 + 2] + (pal[a + 8] * .66 * sd + pal[a + 9] * -.68 + pal[a + 10] * .37) * .085 * z; H[i * 3] = p.x + (X * c + Z * n) * z; H[i * 3 + 1] = y0 + Y * z; H[i * 3 + 2] = p.z + (Z * c - X * n) * z; } p.held = [M.g, M.h]; p.pour = Math.max(0, -M.n) * 2.6; } else if (p.held) p.held = null;
    const fd = p.fdir || 1; this.e.set(-f * 1.56 * fd + (f || p.mode ? 0 : p.tip || 0) + (p.pit || 0), p.h, p.lean || 0); const bk = f * .9 * fd; L.me.setMatrixAt(i, this.m.compose(this.v.set(p.x + Math.sin(p.h) * bk, (p.y || 0) + (p.lift || 0) - S.fl * .74 * z + (p.yo || 0) + f * .1 + (p.gy ?? .05) + .008, p.z + Math.cos(p.h) * bk), this.Q.setFromEuler(this.e), this.s.set(z, z, z))); const c = l.lin, a = L.ia; a.iRow.setX(i, row); a.iShirt.setXYZ(i, ...c.s); a.iPant.setXYZ(i, ...c.p); a.iSkin.setXYZ(i, ...c.k); a.iHat.setXYZW(i, ...c.h, l.hat || 0);
  }
  end() { this.simple.end(); this.tex.needsUpdate = this.row > 0; for (const k in this.av) for (const l of this.av[k].lods) { l.me.count = l.n; l.me.visible = l.n > 0; if (l.n) { l.me.instanceMatrix.needsUpdate = true; for (const a in l.ia) l.ia[a].needsUpdate = true; } } }
}
