// The look of wet ground: a second, mirrored view of the street is drawn to a picture, and roads, pavements and standing water take it up by the angle you
// look along them. Only the shader parts live here, so that every material can use them; the weather itself is in barsaat.js.
import * as THREE from 'three';
export const LEVEL = .1; // height of the mirror: the roads lie at .06 to .13 m
export const wet = { uWet: { value: 0 }, uRain: { value: 0 }, uMir: { value: 0 }, uRef: { value: null }, uRefM: { value: new THREE.Matrix4() }, uClk: { value: 0 } };
const HEAD = 'varying vec3 vWt; uniform float uWet, uRain, uMir, uClk; uniform sampler2D uRef; uniform mat4 uRefM;\n';
const BODY = `
float wH(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*4375.85); }
vec2 wRing(vec2 p){ vec2 c=floor(p), f=fract(p)-.5, o=vec2(0.); float h=wH(c), t=fract(uClk*1.6+h*7.); vec2 q=f-(vec2(wH(c+3.1),wH(c+7.7))-.5)*.5; float d=length(q); return normalize(q+1e-4)*sin((d-t*.45)*42.)*smoothstep(.09,.0,abs(d-t*.45))*(1.-t); } // drops that fall into it
vec2 wWave(vec2 p){ return vec2(sin(p.x*2.3+p.y*1.1+uClk*1.1)+.6*sin(p.x*-1.3+p.y*3.7-uClk*1.7),sin(p.y*2.9-p.x*.8+uClk*1.3)+.6*sin(p.x*3.1+p.y*1.9+uClk*.9)); }
vec3 wMir(vec2 bend, float blur, vec3 none){ if(uMir<.5) return none; vec4 q=uRefM*vec4(vWt.x,${LEVEL},vWt.z,1.); vec2 u=q.xy/q.w+bend; vec3 c=texture2D(uRef,u).rgb; if(blur>0.){ c+=texture2D(uRef,u+vec2(.002,.012)*blur).rgb+texture2D(uRef,u+vec2(-.002,.026)*blur).rgb+texture2D(uRef,u+vec2(.001,.045)*blur).rgb; c*=.25; } return c; }
`;
const FOGC = `vec3(.55,.58,.6);
#ifdef USE_FOG
 none=fogColor;
#endif
`;
/** make a material shine when it is wet. up: the shader expression that says how flat the surface lies (1 = ground) */
export function wetten(m, up = '1.', deep = 1) {
  const old = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m); m.onBeforeCompile = (s, r) => { old?.call(m, s, r); Object.assign(s.uniforms, wet); vertex(s);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD + BODY).replace('#include <opaque_fragment>', `if(uWet>.004){ float wu=${up}; if(wu>.01){ vec2 g=vWt.xz; float n=sin(g.x*.31+sin(g.y*.23)*1.7)*sin(g.y*.27-sin(g.x*.19)*1.3)+.45*sin(g.x*1.27+g.y*.7)*sin(g.y*1.41-g.x*.33); float pud=smoothstep(1.1-uWet*.72,1.34-uWet*.72,n+.2)*step(vWt.y,.4);
      vec3 V=normalize(cameraPosition-vWt); float fr=pow(1.-clamp(V.y,0.,1.),3.2); vec3 none=${FOGC} outgoingLight*=1.-wu*uWet*(.3+.18*pud)*${deep.toFixed(2)};
      vec2 b=uRain>.03&&V.y>.05?wRing(g*2.3)*.012*uRain*pud:vec2(0.); vec3 rf=vWt.y<.4?wMir(b,1.-pud,none):none; outgoingLight=mix(outgoingLight,rf,wu*uWet*mix(.07+.34*fr,.14+.7*fr,pud)); } }
      #include <opaque_fragment>`); }; m.customProgramCacheKey = () => (key ? key() : '') + 'wet' + up + deep; return m;
}
const vertex = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWt=(modelMatrix*vec4(transformed,1.)).xyz;'); };
/** brown water that stands in the street; aR runs from 0 in the middle to 1 at the rim, uLev says how far it reaches */
export function floodMaterial(uLev) {
  const m = new THREE.MeshLambertMaterial({ color: '#7d6a4c', transparent: true, depthWrite: false }); m.onBeforeCompile = s => { Object.assign(s.uniforms, wet, { uLev }); vertex(s); s.vertexShader = s.vertexShader.replace('varying vec3 vWt;', 'varying vec3 vWt; attribute float aR; varying float vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=aR;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD + 'varying float vR; uniform float uLev;' + BODY).replace('#include <opaque_fragment>', `vec2 g=vWt.xz; vec3 V=normalize(cameraPosition-vWt); float fr=pow(1.-clamp(V.y,0.,1.),2.4); vec3 none=${FOGC} vec2 b=wWave(g)*.0032+wWave(g*2.7)*.0014; if(uRain>.03) b+=wRing(g*2.)*.014*uRain+wRing(g*3.1+4.)*.01*uRain; float n=.1*sin(g.x*1.7+g.y*.6)*sin(g.y*1.9-g.x*.5); float dp=smoothstep(0.,.32,uLev-vR+n); outgoingLight=mix(outgoingLight,wMir(b,0.,none),.12+.56*fr); diffuseColor.a=dp*(.74+.22*fr);
      #include <opaque_fragment>`); }; return m;
}
/** drain water on the lanes: black, still, a film of grease and dust on it. In dry weather it mirrors only the sky */
let drain;
export function paniMesh(L) {
  if (!drain) { drain = new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 }); drain.onBeforeCompile = s => { Object.assign(s.uniforms, wet); vertex(s); s.vertexShader = s.vertexShader.replace('varying vec3 vWt;', 'varying vec3 vWt; attribute float aR; varying float vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=aR;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD + 'varying float vR;' + BODY + `float wN(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(wH(i),wH(i+vec2(1.,0.)),f.x),mix(wH(i+vec2(0.,1.)),wH(i+1.),f.x),f.y); }`).replace('#include <opaque_fragment>', `vec2 g=vWt.xz; float n=wN(g*1.9)*.5+wN(g*5.3)*.3+wN(g*13.)*.2, k=1.-vR+(n-.5)*.62; float w=smoothstep(.3,.34,k), st=smoothstep(.06,.28,k); vec3 lit=outgoingLight, V=normalize(cameraPosition-vWt); float fr=pow(1.-clamp(V.y,0.,1.),4.2); vec3 none=${FOGC} vec2 b=wWave(g)*.0012; if(uRain>.03) b+=wRing(g*2.3)*.012*uRain;
      vec3 sky=wMir(b,0.,none*(.74+.16*V.y)); float film=smoothstep(.56,.74,wN(g*2.7+9.)*.6+wN(g*9.)*.4), deep=smoothstep(.34,.62,k); vec3 wa=lit*mix(vec3(.07,.062,.05),vec3(.016,.018,.02),deep); wa=mix(wa,lit*vec3(.1,.098,.075),film*.55); wa=mix(wa,sky,(.035+.82*fr)*(1.-film*.45)); outgoingLight=mix(lit*vec3(.06,.05,.04),wa,w); diffuseColor.a=mix(st*.6,.97,w);
      #include <opaque_fragment>`); }; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(L.pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('aR', new THREE.Float32BufferAttribute(L.rad, 1)); const m = new THREE.Mesh(g, drain); m.receiveShadow = true; m.renderOrder = 2; return m;
}
/** the Ul and the ponds: olive brown water with slow ripples, the sky at a flat angle, darker where trees stand in it, sun on the waves */
export const toSun = new THREE.Vector3(.4, .6, .3);
export function riverMaterial() {
  const m = new THREE.MeshLambertMaterial({ color: '#ffffff' }); m.onBeforeCompile = s => { Object.assign(s.uniforms, wet, { uSun: { value: toSun } }); vertex(s);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD + 'uniform vec3 uSun;' + BODY + `float rN(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(wH(i),wH(i+vec2(1.,0.)),f.x),mix(wH(i+vec2(0.,1.)),wH(i+1.),f.x),f.y); }`).replace('#include <opaque_fragment>', `vec2 g=vWt.xz; vec3 T=cameraPosition-vWt; float d=length(T); vec3 V=T/d; vec2 q=g+vec2(rN(g*.21),rN(g*.21+9.))*3.2+vec2(rN(g*.9+3.),rN(g*.9+5.))*1.1; vec2 b=(wWave(q*1.3)*.5+wWave(q.yx*3.1+2.)*.34)*.05/(1.+d*.03)+(wWave(g*6.3+uClk*.4)+wWave(g.yx*9.7-uClk*.3))*.0065/(1.+d*.12); b+=(vec2(rN(g*.7+uClk*.2),rN(g*.7+7.-uClk*.17))-.5)*.05;
      vec3 N=normalize(vec3(b.x,1.,b.y)); float fr=pow(1.-clamp(dot(V,N),0.,1.),4.4); vec3 none=${FOGC} vec3 lit=outgoingLight; float mud=rN(g*.09)*.6+rN(g*.31)*.4; vec3 wa=lit*mix(vec3(.045,.052,.028),vec3(.078,.074,.042),mud); float tr=smoothstep(.42,.66,rN(vec2(g.x*.11,g.y*.11)+b*6.)); vec3 sky=none*mix(vec3(.4,.43,.43),vec3(.12,.15,.1),tr);
      wa=mix(wa,sky,.05+.78*fr); wa*=1.+clamp((b.x+b.y)*9.,-.3,.45); vec3 H=normalize(V+normalize(uSun)); float gl=pow(max(dot(N,H),0.),420.); wa+=lit*gl*1.6; outgoingLight=wa;
      #include <opaque_fragment>`); }; return m;
}
/** the wet edge of a bank: L is a closed line of points, dark mud that fades to both sides */
export function wetBank(lines) {
  const pos = [], col = [], idx = []; for (const L of lines) { let ar = 0; for (let i = 0; i < L.length; i++) { const a = L[i], c = L[(i + 1) % L.length]; ar += a[0] * c[1] - c[0] * a[1]; } const o = Math.sign(ar) || 1, n = L.length, base = pos.length / 3;
    for (let i = 0; i <= n; i++) { const p = L[i % n], a = L[(i + n - 1) % n], c = L[(i + 1) % n], tx = c[0] - a[0], tz = c[1] - a[1], l = Math.hypot(tx, tz) || 1, nx = tz / l * o, nz = -tx / l * o; for (const [d, al] of [[2.4, 0], [.5, .42], [-.3, .66], [-1.7, 0]]) { pos.push(p[0] + nx * d, .034, p[1] + nz * d); col.push(.2, .165, .11, al); } if (i < n) for (let k = 0; k < 3; k++) { const q = base + i * 4 + k; o > 0 ? idx.push(q, q + 4, q + 1, q + 1, q + 4, q + 5) : idx.push(q, q + 1, q + 4, q + 1, q + 5, q + 4); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 })); m.receiveShadow = true; m.renderOrder = 1; return m;
}
/* ---------- the mirrored view ---------- */
const S = { rt: null, cam: null }, plane = new THREE.Plane(), v4 = new THREE.Vector4(), q4 = new THREE.Vector4(), v3 = new THREE.Vector3(), t3 = new THREE.Vector3(), rot = new THREE.Matrix4();
/** draws the street upside down as seen by cam; hide(true) puts away what is not needed in it */
export function mirror(R, scene, cam, hide) {
  const px = R.getDrawingBufferSize(new THREE.Vector2()), w = Math.min(960, px.x >> 1), h = Math.round(w * px.y / px.x); if (!S.rt) { S.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType }); S.cam = new THREE.PerspectiveCamera(); S.cam.userData.mirror = true; wet.uRef.value = S.rt.texture; } else if (S.rt.width !== w || S.rt.height !== h) S.rt.setSize(w, h);
  const c = S.cam; cam.updateMatrixWorld(); v3.setFromMatrixPosition(cam.matrixWorld); if (v3.y < LEVEL + .05) return; rot.extractRotation(cam.matrixWorld); t3.set(0, 0, -1).applyMatrix4(rot).add(v3); c.position.set(v3.x, 2 * LEVEL - v3.y, v3.z); c.up.set(0, 1, 0).applyMatrix4(rot); c.up.y *= -1; c.up.negate(); c.lookAt(t3.x, 2 * LEVEL - t3.y, t3.z); c.far = cam.far; c.updateMatrixWorld(); c.projectionMatrix.copy(cam.projectionMatrix);
  wet.uRefM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
  plane.setFromNormalAndCoplanarPoint(t3.set(0, 1, 0), v3.set(0, LEVEL + .06, 0)).applyMatrix4(c.matrixWorldInverse); v4.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); const p = c.projectionMatrix.elements; q4.set((Math.sign(v4.x) + p[8]) / p[0], (Math.sign(v4.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]); v4.multiplyScalar(2 / v4.dot(q4)); p[2] = v4.x; p[6] = v4.y; p[10] = v4.z + 1; p[14] = v4.w; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); // nothing below the water
  const m = wet.uMir.value, au = R.shadowMap.autoUpdate, nu = R.shadowMap.needsUpdate; wet.uMir.value = 0; R.shadowMap.autoUpdate = R.shadowMap.needsUpdate = false; hide(true); const tex = wet.uRef.value; wet.uRef.value = null; R.setRenderTarget(S.rt); R.clear(); R.render(scene, c); R.setRenderTarget(null); wet.uRef.value = tex; hide(false); R.shadowMap.autoUpdate = au; R.shadowMap.needsUpdate = nu; wet.uMir.value = m || 1;
}
