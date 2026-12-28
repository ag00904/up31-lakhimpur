// Numbers on the plates of the vehicles: UP 31 is Lakhimpur Kheri. White plates for private vehicles, yellow for hire, green with yellow letters for battery rickshaws; two lines on two-wheelers.
// The letters I and O are never given out in India, because they look like 1 and 0. Every number here has one of them, so none of them belongs to anybody.
import * as THREE from 'three';
import { rng, uniforms } from './util.js';
const W = 2048, H = 1024, KIND = { white: [0, 48, 0], yellow: [6, 24, 0], white2: [9, 64, 1], green2: [13, 48, 1] }, INK = { white: ['#efece2', '#15161a'], yellow: ['#f0c12a', '#15161a'], green: ['#1f8a55', '#f6e36a'] }; // first row, how many, narrow
const LET = 'ABCDEFGHJKLMNPQRSTUVWXYZ', FAR = [['UP 32', .13], ['UP 27', .06], ['UP 34', .05], ['UP 30', .03]]; // some come from Lucknow, Shahjahanpur, Sitapur and Hardoi next door
function number(r, local) { let q = local ? 1 : r(), d = 'UP 31'; for (const [k, p] of FAR) { if (q < p) { d = k; break; } q -= p; } const a = LET[r() * 24 | 0], o = r() < .5 ? 'I' : 'O'; return [d, r() < .5 ? a + o : o + a, String(1 + (r() * 9998 | 0)).padStart(4, '0')]; }
function atlas() {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = rng(3131); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [k, [row, n, two]] of Object.entries(KIND)) { const [bg, ink] = INK[k.replace('2', '')], w = two ? 128 : 256, m = W / w; for (let i = 0; i < n; i++) {
    const x = i % m * w, y = (row + (i / m | 0)) * 64, [d, s, no] = number(r, k === 'green2'), hs = r() < .72; g.fillStyle = bg; g.fillRect(x, y, w, 64); g.strokeStyle = ink; g.lineWidth = 2; g.strokeRect(x + 3, y + 3, w - 6, 58);
    g.fillStyle = ink; if (two) { g.font = '700 29px "Arial Narrow", Arial, sans-serif'; g.fillText(`${d.replace(' ', '')} ${s}`, x + 68, y + 19, 104); g.font = '700 32px Arial, sans-serif'; g.fillText(no, x + 68, y + 46, 100); } else { g.font = '700 42px Arial, sans-serif'; g.fillText(`${d} ${s} ${no}`, x + 134, y + 34, 212); }
    if (hs && k !== 'green2') { g.fillStyle = '#9fb4c8'; g.fillRect(x + 7, y + 8, two ? 8 : 12, 12); g.fillStyle = '#2f5fa8'; g.font = '700 9px Arial, sans-serif'; g.fillText('IND', x + (two ? 13 : 15), y + 50, two ? 13 : 16); } // hologram and IND of the new security plates
    if (r() < .45) { g.globalAlpha = .16 + r() * .2; g.fillStyle = '#6b5636'; for (let j = 0; j < 9; j++) { const q = 4 + r() * 16; g.beginPath(); g.ellipse(x + r() * w, y + 64 - r() * 18, Math.min(q, 18), q * .4, 0, 0, 7); g.save(); g.clip(); g.fillRect(x, y, w, 64); g.restore(); } g.globalAlpha = 1; } } } // dust from the road
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
let tex = null; const picture = () => tex ||= atlas(), NIGHT = s => { s.uniforms.uNight = uniforms.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * uNight * .06;'); };
/** plates that stand still: the rows of two-wheelers along the shops. quad(o, kind, x, z, th) adds the rear plate of one to a flat mesh */
let still = null; export const stillPlates = () => { if (!still) { still = new THREE.MeshLambertMaterial({ map: picture() }); still.onBeforeCompile = NIGHT; } return still; };
export function quad(o, kind, x, z, th) {
  const [y, back] = kind === 'moto' ? [.53, .945] : [.4, .85], [row, n] = KIND.white2, i = (Math.abs(Math.round(x * 31 + z * 17)) * 7) % n, u = i % 16 / 16, v = 1 - (row + (i >> 4) + 1) / 16, c = Math.cos(th), s = Math.sin(th), b0 = o.pos.length / 3;
  for (const [a, e] of [[1, 0], [-1, 0], [-1, 1], [1, 1]]) { const X = a * .1, Y = y - .05 + e * .1; o.pos.push(x + X * c - back * s, Y, z - X * s - back * c); o.nor.push(-s, 0, -c); o.uv.push(u + (a < 0 ? 1 / 16 : 0), v + e / 16); o.col.push(1, 1, 1); } o.idx.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3);
}
export class Plates {
  constructor(scene, cap = 520) {
    const m = new THREE.MeshLambertMaterial({ map: picture() }), g = new THREE.PlaneGeometry(1, 1); this.cell = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aCell', this.cell);
    m.onBeforeCompile = s => { s.uniforms.uNight = uniforms.uNight; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aCell;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = aCell.xy + uv * aCell.zw;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * uNight * .2;'); }; // the plate lamp
    this.cap = cap; this.n = 0; this.me = new THREE.InstancedMesh(g, m, cap); this.me.frustumCulled = false; this.me.count = 0; scene.add(this.me); this.l = new THREE.Matrix4(); this.m = new THREE.Matrix4(); this.q = [new THREE.Quaternion(), new THREE.Quaternion(0, 1, 0, 0)]; this.p = new THREE.Vector3(); this.s = new THREE.Vector3();
  }
  draw(M, L, id) {
    for (const p of L || []) { if (this.n >= this.cap) return; const [row, n, two] = KIND[p.kind + (p.two ? '2' : '')] || KIND.white, i = (id * 7 + 3) % n, w = two ? 128 : 256, k = W / w, N = this.n++;
      this.l.compose(this.p.set(p.x, p.y, p.z + (p.back ? -.0135 : .0135)), this.q[p.back ? 1 : 0], this.s.set(p.w, p.h, 1)); this.me.setMatrixAt(N, this.m.multiplyMatrices(M, this.l)); this.cell.setXYZW(N, i % k * w / W, 1 - ((row + (i / k | 0)) * 64 + 64) / H, w / W, 64 / H); }
  }
  end() { this.me.count = this.n; this.me.visible = this.n > 0; this.me.instanceMatrix.needsUpdate = true; this.cell.needsUpdate = true; }
}
