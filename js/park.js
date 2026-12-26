// Gandhi Park in Company Bagh: swings that swing, a yoga group on the grass, walkers and people on the benches. Who comes here and when is a guess.
import * as THREE from 'three';
import { act } from './acts.js';
import { G } from './sim.js';
import { W, roomMesh } from './world.js';
import { at, crew, man, lady, walker, sit } from './jagah.js';
import { board, carry } from './mela.js';
import { hash, pick } from './util.js';
const K = 'gandhi', TOP = 2.68, LEN = 2.16, SEATS = [[19.2, 0], [20.8, 1], [24.2, 2], [25.8, 3]], say = t => G.hooks.toast(t); let parts = null, t = 0, mine = 0, on = 0;
const swing = i => i === 1 ? Math.sin(mine * 2.1) * Math.min(.72, .12 + mine * .05) * on : [1, 0, .8, 1][i] * .5 * Math.sin(t * 2.1 + i * 1.3);
const seat = i => { const a = swing(i), q = at(K, SEATS[i][0], 6 + Math.sin(a) * LEN); return { x: q.x, y: TOP - Math.cos(a) * LEN - .42, z: q.z, h: q.h, pit: -a }; };
function build() { const top = new THREE.Group(), g = roomMesh(b => { b.box(.62, .05, .24, 0, -LEN, 0, '#c4263a', { bottom: true }); for (const q of [-.28, .28]) b.box(.02, LEN, .02, q, -LEN, 0, '#9aa2a6'); }, true).geometry, m0 = roomMesh(() => { }, true).material;
  parts = { top, S: SEATS.map(([x]) => { const m = new THREE.Mesh(g, m0), q = at(K, x, 6); m.position.set(q.x, TOP, q.z); m.rotation.order = 'YXZ'; m.rotation.y = q.h; m.castShadow = true; m.frustumCulled = false; top.add(m); return m; }) }; W.scene.add(top); }
export function tick(dt, L) {
  const s = W.sites[K], p = G.player; if (!s) return; const far = Math.hypot(p.x - s.x, p.z - s.z); if (far > 160) { if (parts) parts.top.visible = false; return; } if (!parts) build(); parts.top.visible = true;
  t += dt; if (on) { mine += dt; if (!G.act) on = 0; } parts.S.forEach((m, i) => { m.rotation.x = -swing(i); }); carry(L);
}
const child = o => man({ size: .66, shirt: pick(['#e8b72a', '#c4281e', '#2f86c4', '#4aa04a']), ...o });
export const LIFE = { gandhi: () => crew(K, add => {
  for (const i of [0, 3]) add(0, 0, 0, { seat: [seat, i], script: () => 0, pose: 1, mode: 1, look: child() }); add(20.6, 8.6, Math.PI, { look: lady() }); add(-22, 10.4, .4, { look: child() }); add(-20.6, 9, -1, { look: child() });
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) if (r || i !== 1) add(-22 + i * 2.4, -7.6 - r * 2.6, 0, { look: i % 2 ? lady() : man({ kind: 2 }), move: { k: 'yoga', every: 15, o: hash(i + r * 4) * .8 } }); add(-18.4, -4.6, Math.PI, { look: man({ kind: 2, shirt: '#f4f1e8', pant: '#f4f1e8' }), move: { k: 'yoga', every: 15 } });
  for (const [x, z, X, Z] of [[-30, -1.6, 30, -1.4], [30, -2.6, -30, -2.4], [.8, 14, .6, 4.6]]) add(x, z, 0, { ...walker(K, x, z, X, Z), look: hash(x) < .5 ? man() : lady() }); add(9, 8, 2, { look: man({ hat: 3 }), move: { k: 'dig' } }); for (const i of [0, 2, 3]) { const a = i / 6 * Math.PI * 2 + .52; add(Math.sin(a) * 5.35, -2 + Math.cos(a) * 5.35, a + Math.PI, sit({ look: i ? man() : lady() })); }
}) };
export function spots(spot, { heal }) {
  spot({ ...at(K, SEATS[1][0], 7.2), r: 1.7, label: 'Sit on the swing', run() { board('swing', () => seat(1), 20, [SEATS[1][0], 7.6], 'Higher each time. The children are jealous.', K); mine = 0; on = 1; } });
  spot({ ...at(K, -19.6, -7.6), r: 1.8, label: 'Join the yoga group', run() { act('yoga', { face: at(K, 0, 0).h, at: 13, len: 15, run() { heal(50); G.player.fit = G.t + 120; say('Breathe out. You feel light and run faster for two minutes.'); } }); } });
  { const a = 1 / 6 * Math.PI * 2 + .52, x = Math.sin(a) * 5.3, z = -2 + Math.cos(a) * 5.3; spot({ ...at(K, Math.sin(a) * 4.5, -2 + Math.cos(a) * 4.5), r: 1.4, label: 'Sit on the bench', run() { const s = at(K, x, z), u = at(K, Math.sin(a) * 4.4, -2 + Math.cos(a) * 4.4); act('sit', { put: { x: s.x, z: s.z, h: s.h + a + Math.PI, lift: -.24, mode: 1 }, up: { x: u.x, z: u.z, lift: 0 }, len: 8, at: 7, run() { heal(30); say('Flowers, pigeons, and two old men who disagree about everything.'); } }); } }); }
}
