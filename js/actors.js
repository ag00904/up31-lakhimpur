import { Plates } from './number.js';
import { trainArt } from './rail.js';
import * as THREE from 'three';
import { Batch, fxMaterial, uniforms, TAU, hash } from './util.js';
import { tempo, eeco, busNiji } from './tempo.js';
import { Shine, gaadiMaterial, WHEELS, car, auto, erick, erick2, splendor, bullet, activa, tractor, truck, bus, bus2 } from './gaadi.js';
/* ================= people: one instanced mesh per body type, limbs bent in the vertex shader ================= */
const SKIN = 0, SHIRT = 1, PANT = 2, FIX = 3;
function body(kind) {
  const P = [], N = [], C = [], A = []; // A = part, slot, hat
  const add = (g, x, y, z, part, slot, col = '#fff', hat = 0, sx = 1, sy = 1, sz = 1) => {
    g = g.toNonIndexed(); g.scale(sx, sy, sz); g.translate(x, y, z); g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, c = new THREE.Color(col);
    for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(c.r, c.g, c.b); A.push(part, slot, hat); }
  };
  const cap = (r, l, s = 6) => new THREE.CapsuleGeometry(r, l, 2, s), cyl = (a, b, h, s = 7) => new THREE.CylinderGeometry(a, b, h, s);
  add(new THREE.SphereGeometry(.135, 8, 7), 0, 1.6, .01, 0, SKIN, '#fff', 0, .92, 1.12, 1); add(cyl(.055, .065, .12, 6), 0, 1.43, 0, 0, SKIN);
  add(new THREE.SphereGeometry(.146, 8, 5, 0, TAU, 0, 1.75), 0, 1.625, -.018, 0, FIX, '#17120f', 0, .95, 1.1, 1.02); add(new THREE.BoxGeometry(.03, .04, .04), 0, 1.585, .14, 0, SKIN); for (const s of [-1, 1]) add(new THREE.BoxGeometry(.028, .02, .01), s * .05, 1.625, .128, 0, FIX, '#0d0b0a');
  if (kind !== 1) add(new THREE.BoxGeometry(.075, .018, .012), 0, 1.545, .131, 0, FIX, '#17120f');
  add(cyl(.2, .165, .5, 8), 0, 1.15, 0, 0, SHIRT, '#fff', 0, 1, 1, .62); add(cap(.062, .3), 0, 1.385, 0, 0, SHIRT); P.length; // torso, collar
  if (kind === 0) { add(cyl(.17, .165, .2, 8), 0, .9, 0, 0, PANT, '#fff', 0, 1, 1, .68); add(new THREE.BoxGeometry(.33, .035, .23), 0, .985, 0, 0, FIX, '#2a1d14'); }
  if (kind === 1) { add(cyl(.17, .3, .86, 9), 0, .53, 0, 0, PANT, '#fff', 0, 1, 1, .8); add(new THREE.BoxGeometry(.1, .72, .02), -.08, 1.14, .13, 0, PANT, '#fff'); add(new THREE.BoxGeometry(.13, .74, .02), -.1, 1.08, -.14, 0, PANT, '#fff'); add(new THREE.SphereGeometry(.07, 6, 5), 0, 1.58, -.17, 0, FIX, '#17120f'); }
  if (kind === 2) add(cyl(.17, .235, .55, 8), 0, .76, 0, 0, SHIRT, '#fff', 0, 1, 1, .7);
  for (const s of [-1, 1]) {
    const L = s < 0 ? 1 : 2, R = s < 0 ? 3 : 4, leg = kind === 1 ? SKIN : PANT;
    add(cap(.082, .3), s * .095, .7, 0, L, leg); add(cap(.064, .3), s * .095, .28, 0, L + 4, leg); add(new THREE.BoxGeometry(.1, .075, .25), s * .095, .04, .05, L + 4, FIX, kind === 1 ? '#8a4a2a' : '#2b211b');
    add(cap(.062, .23), s * .222, 1.235, 0, R, SHIRT); add(cap(.05, .2), s * .222, .985, 0, R + 4, kind === 2 ? SHIRT : SKIN); add(new THREE.BoxGeometry(.06, .1, .08), s * .222, .82, .01, R + 4, SKIN);
  }
  add(cyl(.155, .15, .1, 9), 0, 1.745, -.01, 0, SHIRT, '#c9b48c', 1); add(new THREE.BoxGeometry(.2, .02, .13), 0, 1.7, .15, 0, FIX, '#2a2018', 1); // peaked cap
  const tur = new THREE.SphereGeometry(.19, 8, 5, 0, TAU, 0, 1.7); add(tur, 0, 1.63, -.02, 0, PANT, '#fff', 2, 1, 1.05, 1.05); // pagri
  add(cyl(.13, .17, .07, 8), 0, 1.42, 0, 0, PANT, '#fff', 3); add(new THREE.BoxGeometry(.09, .5, .02), .09, 1.2, .135, 0, PANT, '#fff', 3); // gamcha
  const g = new THREE.InstancedBufferGeometry(), f = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); f('position', P, 3); f('normal', N, 3); f('color', C, 3); f('aPart', A, 3); return g;
}
const BEND = `
attribute vec3 aPart; attribute vec4 iPose; attribute vec4 iShirt; attribute vec3 iPant; attribute vec3 iSkin;
mat3 rX(float a){ float c=cos(a),s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
mat3 rZ(float a){ float c=cos(a),s=sin(a); return mat3(c,s,0., -s,c,0., 0.,0.,1.); }
void bend(inout vec3 p, inout vec3 n){
  // iPose: x phase, y stride, z mode (0 walk, 1 seated, 2 guard, 3 on bike, 4 hands up, 5 sit on floor), w punch 0..1
  float part=aPart.x, m=iPose.z; if(aPart.z>.5 && abs(aPart.z-iShirt.w)>.5) { p=vec3(0.,1.6,0.); return; }
  if(part<.5){ if(m<.5){ float l=iPose.y*.13; p=rX(l)*(p-vec3(0.,.9,0.))+vec3(0.,.9,0.);} return; }
  bool leg=part<2.5||(part>4.5&&part<6.5); float sd=(mod(part,2.)<.5)?1.:-1.; bool low=part>4.5; float sw=sin(iPose.x)*sd, up=0., lo=0., out_=0.;
  if(leg){ up=-sw*iPose.y*.95; lo=max(0.,cos(iPose.x)*sd)*iPose.y*1.25+.04*iPose.y; if(m>.5&&m<1.5){up=-1.45;lo=1.4;} if(m>2.5&&m<3.5){up=-1.05;lo=1.45;out_=sd*.22;} if(m>4.5){up=-1.5;lo=.1;} }
  else { up=sw*iPose.y*.85; lo=-.18-iPose.y*.75; out_=sd*.07; if(m>.5&&m<1.5){up=-.85;lo=-.5;} if(m>2.5&&m<3.5){up=-.95;lo=-.25;} if(m>1.5&&m<2.5){up=-.7;lo=-1.7;} if(m>3.5&&m<4.5){up=-2.9;lo=-.3;} if(iPose.w>.01&&sd>0.){ float k=sin(iPose.w*3.1416); up=mix(up,-1.6,k); lo=mix(-1.9,0.,k);} }
  vec3 hip=leg?vec3(sd*.095,.9,0.):vec3(sd*.222,1.39,0.); vec3 kn=leg?vec3(sd*.095,.49,0.):vec3(sd*.222,1.1,0.);
  if(low){ p=rX(lo)*(p-kn)+kn; n=rX(lo)*n; } mat3 R=rZ(out_)*rX(up); p=R*(p-hip)+hip; n=R*n; }
`;
const patch = (m, depth) => { m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + BEND); if (depth) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position; vec3 nn=vec3(0.,1.,0.); bend(transformed,nn);'); else s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normal; vec3 bentP=position; bend(bentP,objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed=bentP;').replace('#include <color_vertex>', 'vColor=color; if(aPart.y<.5) vColor*=iSkin; else if(aPart.y<1.5) vColor*=iShirt.rgb; else if(aPart.y<2.5) vColor*=iPant;'); }; return m; };
const col = c => { const k = new THREE.Color(c); return [k.r, k.g, k.b]; };
export const SKINS = ['#a8714a', '#8d5a38', '#c08a60', '#74472c', '#b57f55'], SHIRTS = ['#e8e4da', '#3a6ea5', '#b8402f', '#d9a227', '#5b8a4a', '#6d4a7c', '#2d3a4a', '#d98a9a', '#7fb0b8', '#c9742c', '#f3efe2', '#48626b'], SAREES = ['#c2185b', '#e4572e', '#0e7c6b', '#7b2d8b', '#e0a100', '#1f5fa8', '#b3201b', '#3f8f3f'], PANTS = ['#2b3442', '#4a4038', '#6b6253', '#23262b', '#8a7b5f', '#37506b'];
export class People {
  constructor(scene, cap) {
    this.sets = [0, 1, 2].map(k => {
      const g = body(k), n = cap, me = new THREE.InstancedMesh(g, patch(new THREE.MeshLambertMaterial({ vertexColors: true }), false), n); me.customDepthMaterial = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), true); me.frustumCulled = false; me.castShadow = true; me.count = 0;
      const at = {}; for (const [name, s] of [['iPose', 4], ['iShirt', 4], ['iPant', 3], ['iSkin', 3]]) { at[name] = new THREE.InstancedBufferAttribute(new Float32Array(n * s), s); at[name].setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, at[name]); } scene.add(me); return { me, at, n: 0, cap: n };
    }); this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(0, 0, 0, 'YXZ'); this.v = new THREE.Vector3(); this.s = new THREE.Vector3();
  }
  begin() { for (const s of this.sets) s.n = 0; }
  /** p: x,y,z,h, look {kind,shirt,pant,skin,hat,size}, phase, stride, mode, punch, fall 0..1, lean */
  draw(p) {
    const s = this.sets[p.look.kind]; if (s.n >= s.cap) return; const i = s.n++, l = p.look, f = p.fall || 0, z = l.size || 1;
    if (!l.rs) { l.rs = col(l.shirt); l.rp = col(l.pant); l.rk = col(l.skin); } this.e.set(-f * 1.5, p.h, p.lean || 0); const back = f * .9;
    s.me.setMatrixAt(i, this.m.compose(this.v.set(p.x + Math.sin(p.h) * back, (p.y || 0) + (p.lift || 0) + f * .14 + .05, p.z + Math.cos(p.h) * back), this.q.setFromEuler(this.e), this.s.set(z, z, z)));
    const a = s.at; a.iPose.setXYZW(i, p.phase || 0, p.stride || 0, p.mode || 0, p.punch || 0); a.iShirt.setXYZW(i, ...l.rs, l.hat || 0); a.iPant.setXYZ(i, ...l.rp); a.iSkin.setXYZ(i, ...l.rk);
  }
  end() { for (const s of this.sets) { s.me.count = s.n; s.me.instanceMatrix.needsUpdate = true; for (const k in s.at) s.at[k].needsUpdate = true; } }
}

/* ================= vehicles ================= */
const GL = '#1b2a33', HL = '#fff6da', P = { paint: 1 };
const mk = f => { const b = new Batch(); f(b); return b.build(); };
const gd = f => () => { const b = new Shine(); f(b); const g = b.build(); g.userData.plates = b.plates || []; return g; };
/* Sizes, weights and top speeds follow the makers' figures; speeds are in m/s. acc: pull from standstill, brake: hardest stop, grip: hold against
   sliding, turn: largest steering angle, soft: how much the body leans and dips, wk: kind of wheel */
export const TYPES = {
  hatch: { name: 'Maruti Alto 800', len: 3.43, wid: 1.49, max: 34, acc: 5.3, brake: 9.4, grip: 9.2, turn: .6, base: 2.36, mass: .75, hp: 100, soft: 1.1, wk: 'car', seat: [-.35, .22, .1], wheels: [[.64, 1.13, .27, .16], [.64, -1.2, .27, .16]], paints: ['#efeee8', '#b3221f', '#8f979c', '#2f5f9a', '#c9c2b0', '#4c5257'], geo: gd(car.alto) },
  wagonr: { name: 'Maruti WagonR', len: 3.66, wid: 1.62, max: 38, acc: 5.5, brake: 9.4, grip: 8.7, turn: .6, base: 2.43, mass: .85, hp: 110, soft: 1.3, wk: 'car', seat: [-.36, .3, .1], wheels: [[.7, 1.18, .29, .17], [.7, -1.25, .29, .17]], paints: ['#f1f0ea', '#a9afb3', '#7c3b2e', '#53626e', '#c7bfae'], geo: gd(car.wagonr) },
  van: { name: 'Maruti Omni school van', len: 3.37, wid: 1.41, max: 30, acc: 4.3, brake: 8.2, grip: 7.6, turn: .62, base: 1.84, mass: .8, hp: 100, soft: 1.5, wk: 'car', seat: [-.32, .34, .72], wheels: [[.6, .98, .27, .15], [.6, -.86, .27, .15]], paints: ['#f0b81a', '#f0b81a', '#eab01c', '#efeee8'], geo: gd(car.omni) },
  sedan: { name: 'Maruti Dzire', len: 4, wid: 1.735, max: 45, acc: 6.2, brake: 10.1, grip: 9.7, turn: .58, base: 2.45, mass: .95, hp: 120, soft: 1, wk: 'car', seat: [-.38, .2, .1], wheels: [[.75, 1.23, .3, .18], [.75, -1.22, .3, .18]], paints: ['#f3f2ec', '#b3b8bb', '#2a2d33', '#6b1f22', '#274b78', '#8b8275'], geo: gd(car.dzire) },
  suv: { name: 'Mahindra Bolero', len: 4, wid: 1.745, max: 36, acc: 4.5, brake: 8.7, grip: 7.6, turn: .56, base: 2.68, mass: 1.65, hp: 170, soft: 1.7, wk: 'car', seat: [-.4, .5, .15], wheels: [[.76, 1.2, .36, .2], [.76, -1.33, .36, .2]], paints: ['#f3f1e8', '#f3f1e8', '#8d8f8e', '#5b1a1c', '#c9c0a8'], geo: gd(b => car.bolero(b)) },
  police: { name: 'Police Bolero', len: 4, wid: 1.745, max: 38, acc: 6.0, brake: 9.7, grip: 8.7, turn: .58, base: 2.68, mass: 1.75, hp: 200, soft: 1.4, wk: 'car', seat: [-.4, .5, .15], wheels: [[.76, 1.2, .36, .2], [.76, -1.33, .36, .2]], paints: ['#f5f5f2'], geo: gd(b => car.bolero(b, true)) },
  auto: { name: 'Bajaj RE auto', len: 2.65, wid: 1.3, max: 17, acc: 3.1, brake: 6.9, grip: 5.8, turn: .78, base: 2, mass: .5, hp: 140, soft: 1.6, wk: 'car', taxi: 1, seat: [0, -.12, .22], pax: [.24, -.2, -.82], open: 1, wheels: [[0, 1.02, .2, .1], [.55, -.82, .2, .1]], paints: ['#1f7f45', '#1f7f45', '#23894c'], geo: gd(auto) },
  erick: { name: 'E-rickshaw', len: 2.9, wid: 1.05, max: 7.6, acc: 2.5, brake: 5.3, grip: 5.3, turn: .78, base: 2.1, mass: .45, hp: 70, soft: 1.5, wk: 'toto', taxi: 1, electric: 1, seat: [0, -.14, .2], pax: [.22, -.1, -1.08], seats: [[-.23, -.1, -1.08], [.21, -.1, -.2, Math.PI], [-.24, -.1, -.2, Math.PI], [-.02, -.04, -.98], [0, -.04, -.3, Math.PI]], open: 1, wheels: [[0, 1.08, .24, .1], [.45, -.86, .24, .12]], paints: ['#b01f22', '#b01f22', '#b01f22', '#4f9a2c', '#1d6b3a', '#1f5fb0', '#e9e6da'], geo: gd(erick), geo2: gd(erick2) },
  bike: { name: 'Hero Splendor', len: 2, wid: .6, max: 25, acc: 3.9, brake: 8, grip: 10.3, turn: .62, base: 1.24, mass: .22, hp: 60, bike: 1, wk: 'bike', seat: [0, .04, -.22], pax: [0, .06, -.6], open: 1, wheels: [[0, .63, .3, .075], [0, -.62, .3, .085]], paints: ['#15171b', '#15171b', '#1d2f55', '#7c1717', '#4a4f55'], geo: gd(splendor) },
  bullet: { name: 'Royal Enfield Bullet', len: 2.14, wid: .7, max: 33, acc: 4.7, brake: 8, grip: 9.9, turn: .56, base: 1.36, mass: .32, hp: 80, bike: 1, wk: 'spoke', seat: [0, .05, -.24], pax: [0, .1, -.6], open: 1, wheels: [[0, .69, .32, .1], [0, -.66, .32, .115]], paints: ['#101113', '#4a1014', '#243326'], geo: gd(bullet) },
  scooter: { name: 'Honda Activa', len: 1.8, wid: .62, max: 23, acc: 3.3, brake: 7.6, grip: 9.9, turn: .66, base: 1.18, mass: .2, hp: 60, bike: 1, wk: 'car', seat: [0, -.03, -.26], pax: [0, 0, -.62], open: 1, wheels: [[0, .62, .24, .09], [0, -.56, .24, .1]], paints: ['#e9e6dc', '#8b1e2b', '#4f5a63', '#1f3f73', '#b7bcbf'], geo: gd(activa) },
  tractor: { name: 'Mahindra 475 tractor', len: 3.3, wid: 1.8, max: 9, acc: 2.4, brake: 5.8, grip: 5.8, turn: .74, base: 1.9, mass: 2, hp: 260, soft: .6, wk: 'farm', seat: [0, .26, -.7], open: 1, wheels: [[.62, 1.18, .38, .2], [.72, -.72, .72, .36]], paints: ['#b91f1c', '#b91f1c', '#1f55a0'], geo: gd(tractor) },
  truck: { name: 'Tata cane truck', len: 7.5, wid: 2.4, max: 20, acc: 1.7, brake: 6.2, grip: 5.3, turn: .56, base: 4.3, mass: 6, hp: 400, soft: 1.2, wk: 'big', seat: [-.6, 1.05, 2.75], wheels: [[.98, 2.72, .5, .28], [.92, -1.5, .5, .5], [.92, -2.62, .5, .5]], paints: ['#c4391d', '#c98a1c', '#1f55a0', '#d9d2c0'], geo: gd(truck) },
  bus: { name: 'UP Roadways bus', len: 8.6, wid: 2.4, max: 22, acc: 1.9, brake: 6.4, grip: 5.3, turn: .56, base: 4.7, mass: 6, hp: 400, soft: 1.3, wk: 'big', seat: [-.7, 1, 3.4], wheels: [[1, 2.65, .5, .28], [.94, -2.3, .5, .5]], paints: ['#e06a24', '#e06a24', '#dd6320'], geo: gd(bus) },
  bus2: { name: 'UP Roadways bus', len: 8.6, wid: 2.4, max: 22, acc: 1.9, brake: 6.4, grip: 5.3, turn: .56, base: 4.7, mass: 6, hp: 400, soft: 1.3, wk: 'big', seat: [-.7, 1, 3.4], wheels: [[1, 2.65, .5, .28], [.94, -2.3, .5, .5]], paints: ['#a81f2a', '#a81f2a', '#9d1c28'], geo: gd(bus2) },
  bus3: { name: 'Private bus', len: 8.2, wid: 2.27, max: 23, acc: 2, brake: 6.4, grip: 5.3, turn: .56, base: 4.4, mass: 5.4, hp: 380, soft: 1.3, wk: 'big', seat: [-.65, .9, 3.1], wheels: [[.95, 2.5, .46, .26], [.9, -2.2, .46, .46]], paints: ['#f1f1ec', '#f1f1ec', '#e6e7e3'], geo: gd(busNiji) },
  tempo: { name: 'Big tempo', len: 3.3, wid: 1.52, max: 14, acc: 2.4, brake: 6.4, grip: 5.6, turn: .72, base: 2.25, mass: .8, hp: 160, soft: 1.6, wk: 'car', taxi: 1, seat: [0, -.16, .28], pax: [.34, -.18, -1.24], seats: [[-.34, -.18, -1.24], [.32, -.18, -.4, Math.PI], [-.3, -.18, -.4, Math.PI], [0, -.18, -1.24], [0, -.18, -.4, Math.PI]], open: 1, wheels: [[0, 1.25, .27, .12], [.62, -1, .27, .14]], paints: ['#e5a51c', '#dd9d18', '#e8ac24'], geo: gd(tempo) },
  eeco: { name: 'Maruti Eeco', len: 3.68, wid: 1.48, max: 34, acc: 4.6, brake: 8.6, grip: 7.8, turn: .6, base: 2.35, mass: .95, hp: 110, soft: 1.5, wk: 'car', seat: [-.34, .34, .5], wheels: [[.63, 1.17, .28, .16], [.63, -1.18, .28, .16]], paints: ['#f1f1ec', '#f1f1ec', '#dfe0dd'], geo: gd(eeco) },
};
export class Vehicles {
  constructor(scene, cap = 14) {
    this.mat = gaadiMaterial(); this.sets = {}; this.cap = cap;
    for (const [k, make] of Object.entries(TYPES).flatMap(([k, T]) => T.geo2 ? [[k, T.geo], [k + '#2', T.geo2]] : [[k, T.geo]])) { const g = make(), dn = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aDent', dn); g.setAttribute('aHalf', new THREE.InstancedBufferAttribute(new Float32Array(cap * 2).map((_, i) => { const T = TYPES[k.split('#')[0]]; return i % 2 ? T.wid / 2 : T.bike ? 0 : T.len / 2; }), 2)); const me = new THREE.InstancedMesh(g, this.mat, cap); me.dn = dn; me.setColorAt(0, new THREE.Color('#fff')); me.frustumCulled = false; me.castShadow = true; me.count = 0; me.visible = false; scene.add(me); this.sets[k] = me; }
    this.plates = new Plates(scene); this.wheels = {}; for (const k in WHEELS) { const b = new Shine(); WHEELS[k](b); const w = this.wheels[k] = new THREE.InstancedMesh(b.build(.6), this.mat, 420); w.geometry.setAttribute('aDent', new THREE.InstancedBufferAttribute(new Float32Array(800), 4)); w.geometry.setAttribute('aHalf', new THREE.InstancedBufferAttribute(new Float32Array(400), 2)); w.setColorAt(0, new THREE.Color('#fff')); w.frustumCulled = false; w.castShadow = true; w.count = 0; scene.add(w); }
    // the dark patch where a vehicle keeps the light off the road, without it everything seems to hover
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c2 = cv.getContext('2d'), im = c2.createImageData(64, 64); for (let i = 0; i < 4096; i++) { const f = t => { const u = Math.max(0, (Math.abs(t - 31.5) / 31.5 - .62) / .38); return 1 - u * u * (3 - 2 * u); }; im.data[i * 4 + 3] = 205 * f(i % 64) * f(i >> 6); } c2.putImageData(im, 0, 0);
    this.under = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), color: 0x0b0a09, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 160); this.under.frustumCulled = false; this.under.renderOrder = 1; this.under.count = 0; scene.add(this.under);
    this.o = new THREE.Object3D(); this.o.rotation.order = 'YXZ'; this.w = new THREE.Object3D(); this.w.rotation.order = 'YXZ'; this.g = new THREE.Object3D(); this.g.rotation.order = 'YXZ'; this.m = new THREE.Matrix4();
  }
  begin() { this.n = {}; this.wn = {}; this.u = 0; this.plates.n = 0; }
  draw(v) {
    const T = TYPES[v.type], key = T.geo2 && v.id % 5 < 2 ? v.type + '#2' : v.type, s = this.sets[key], i = this.n[key] || 0; if (i >= this.cap) return; this.n[key] = i + 1; const o = this.o; o.position.set(v.x, (v.gy ?? .06) + (v.y || 0) + (v.fell ? Math.abs(Math.sin(v.roll || 0)) * .2 : 0), v.z); o.rotation.set((v.pitch || 0) + (v.tilt || 0), v.h, v.roll || 0); o.updateMatrix(); s.setMatrixAt(i, o.matrix); s.setColorAt(i, v.color); this.plates.draw(o.matrix, s.geometry.userData.plates, v.id); { const D = v.dent; D ? s.dn.setXYZW(i, D[0], D[1], D[2], D[3]) : s.dn.setXYZW(i, 0, 0, 0, 0); }
    let ax = o.matrix; if (!T.bike) { const g = this.g; g.position.copy(o.position); g.rotation.set(v.tilt || 0, v.h, 0); g.updateMatrix(); ax = g.matrix; } // the body moves on its springs, the wheels stay on the road
    if (this.u < 160) { const g = this.g; g.position.copy(o.position); g.position.y += .025; g.rotation.set(v.tilt || 0, v.h, 0); g.scale.set(T.wid * (T.bike ? .75 : 1.2), 1, T.len * (T.bike ? .95 : 1.12)); g.updateMatrix(); this.under.setMatrixAt(this.u++, g.matrix); g.scale.setScalar(1); g.updateMatrix(); }
    for (let k = 0; k < T.wheels.length; k++) { const [x, z, r, w = .17] = T.wheels[k]; for (const sd of x ? [-1, 1] : [1]) { const W = this.wheels[T.wk], N = this.wn[T.wk] || 0; if (N >= 420) break; const q = this.w; q.position.set(x * sd, r, z); q.rotation.set((v.spin || 0) / r, z > 0 ? (v.steer || 0) : 0, 0); q.scale.set(w, r, r); q.updateMatrix(); this.wn[T.wk] = N + 1; W.setMatrixAt(N, this.m.multiplyMatrices(ax, q.matrix)); } }
  }
  end() { this.plates.end(); this.under.count = this.u; this.under.instanceMatrix.needsUpdate = true; for (const k in this.sets) { const s = this.sets[k]; s.count = this.n[k] || 0; s.visible = s.count > 0; if (s.visible) { s.instanceMatrix.needsUpdate = true; s.instanceColor.needsUpdate = true; s.dn.needsUpdate = true; } } for (const k in this.wheels) { const w = this.wheels[k]; w.count = this.wn[k] || 0; w.visible = w.count > 0; w.instanceMatrix.needsUpdate = true; } }
}
/* ================= train ================= */
export const trainGeo = loco => mk(b => trainArt(b, loco));
