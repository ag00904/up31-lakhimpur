// Leafy crowns: cards with painted leaves around a dark core. Fewer triangles than the round blobs they replace.
import * as THREE from 'three';
import { canvas, rng, hash } from './util.js';

/** four painted clumps on one sheet: mango, neem, eucalyptus, bush in flower */
function leafTexture() {
  const S = 256, c = canvas(S * 2, S * 2, g => {
    const r = rng(21), K = [[['#4c6b28', '#5f8233', '#7a9a45', '#3a5420'], 15, 5, 330], [['#56792e', '#6f9440', '#8fb158', '#41602a'], 9, 3.4, 640], [['#64804a', '#7f9a62', '#99b07a', '#4c6438'], 17, 2.8, 430], [['#3f6b2a', '#548a37', '#6fa24a', '#c23a5a'], 9, 5, 420]];
    K.forEach(([cols, len, wid, n], k) => { const cx = (k % 2 + .5) * S, cy = ((k >> 1) + .5) * S; g.save(); g.beginPath(); g.rect(cx - S / 2, cy - S / 2, S, S); g.clip();
      g.strokeStyle = '#4b3b2a'; for (let i = 0; i < 9; i++) { const a = r() * 7; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 88, cy + Math.sin(a) * 88); g.stroke(); }
      for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, d = Math.pow(r(), .62) * (96 + 20 * Math.sin(a * 5 + k)), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, t = i / n; g.save(); g.translate(x, y); g.rotate(k === 2 ? Math.PI / 2 + (r() - .5) : r() * 7); g.fillStyle = cols[Math.min(3, (t < .3 ? 3 : r() * 3 | 0))]; if (k === 3 && t > .9) g.fillStyle = '#d8547a'; else if (k === 3 && g.fillStyle === '#c23a5a') g.fillStyle = '#2f5420'; g.beginPath(); g.ellipse(0, 0, len * (.7 + r() * .6), wid * (.8 + r() * .5), 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,210,.12)'; g.fillRect(-len * .8, -.5, len * 1.6, 1); g.restore(); } g.restore(); });
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
let mat = null;
export const leafMaterial = () => mat ||= new THREE.MeshLambertMaterial({ map: leafTexture(), alphaTest: .42, side: THREE.DoubleSide, vertexColors: true });
const newLeaf = () => ({ pos: [], nor: [], uv: [], col: [], idx: [] }), v = new THREE.Vector3(), n = new THREE.Vector3();
/** add a crown to batch b: kind 0 mango, 1 neem, 2 eucalyptus, 3 flowering bush; tone darkens or lightens */
export function crown(b, x, y, z, r, sy = .8, kind = 0, seed = 0, tone = 1, cards = 26) {
  if (b.none) return;
  const L = b.leaf ||= newLeaf(), u0 = kind % 2 / 2, v0 = 1 - ((kind >> 1) + 1) / 2;
  for (let i = 0; i < cards; i++) {
    const h = k => hash(seed * 3.7 + i * 1.31 + k * 17.7), a = i * 2.39996 + seed, dy = 1 - 2 * (i + .5) / cards, q = Math.sqrt(1 - dy * dy), d = .5 + .34 * h(1), dx = Math.cos(a) * q, dz = Math.sin(a) * q, s = r * (.5 + .2 * h(2)), cx = x + dx * r * d, cy = y + dy * r * sy * d, cz = z + dz * r * d;
    // the card faces outwards, tipped at random
    const N = new THREE.Vector3(dx + (h(3) - .5) * 1.1, dy + (h(4) - .3) * .9, dz + (h(5) - .5) * 1.1).normalize(), U = new THREE.Vector3(N.z, 0, -N.x).normalize().multiplyScalar(s), V = new THREE.Vector3().crossVectors(N, U), B = L.pos.length / 3, lit = tone * (.62 + .3 * (dy * .5 + .5) + .16 * h(6));
    n.set(dx * .8, dy * .7 + .55, dz * .8).normalize().transformDirection(b.base);
    for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(cx + U.x * e + V.x * f, cy + U.y * e + V.y * f, cz + U.z * e + V.z * f).applyMatrix4(b.base); L.pos.push(v.x, v.y, v.z); L.nor.push(n.x, n.y, n.z); L.uv.push(u0 + (e + 1) / 4, v0 + (f + 1) / 4); L.col.push(lit, lit, lit * .95); } L.idx.push(B, B + 1, B + 2, B, B + 2, B + 3);
  }
  if (kind === 2) b.geo(new THREE.IcosahedronGeometry(r * .4, 0), '#566b42', { x, y, z, sy }); else b.geo(new THREE.IcosahedronGeometry(r * .56, 0), '#2f4420', { x, y, z, sy });
}
/** a whole tree: trunk, a few limbs, crown */
export function leafyTree(b, x, y, z, h, r, kind = 0, seed = 0, tone = 1) {
  if (b.none) return; const bark = kind === 2 ? '#cfc6b2' : '#5e4c3c'; b.cyl(.1 + r * .085, .06 + r * .05, h, x, y, z, bark, { seg: 6 });
  if (kind === 2) { crown(b, x, y + h + .6, z, r * .85, 1.7, 2, seed, tone, 24); crown(b, x + .5, y + h - 1.9, z + .3, r * .7, 1.2, 2, seed + 3, tone * .93, 14); return; }
  for (let i = 0; i < 3; i++) { const a = seed + i * 2.1, c = Math.cos(a), s = Math.sin(a), y0 = y + h * .7, w = .03 + r * .03, X = x + c * r * .5, Z = z + s * r * .5, Y = y + h + r * .3; b.quad([x - s * w, y0, z + c * w], [x + s * w, y0, z - c * w], [X + s * w * .5, Y, Z - c * w * .5], [X - s * w * .5, Y, Z + c * w * .5], bark); }
  crown(b, x, y + h + r * .32, z, r, .74, kind, seed, tone, Math.round(18 + r * 4));
}
export function leafMesh(L) { const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', L.pos, 3], ['normal', L.nor, 3], ['uv', L.uv, 2], ['color', L.col, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); g.setIndex(L.idx); const m = new THREE.Mesh(g, leafMaterial()); m.castShadow = m.receiveShadow = true; return m; }
