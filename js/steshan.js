// The lane beside the foot of the overbridge, in front of the railway station. From one news photograph of October 2026: grey zigzag pavers right up to the tar, whose edge has broken away in a long hole full of stones and
// wrappers; rusty iron posts between the lane and the ramp; tall thin street lamps; blue waste containers of the municipality on small wheels, side by side along a low cream wall with a stained foot; e-rickshaws coming
// through, somebody's lost sandal. Hoardings on iron frames stand above all this in the picture. Guesses: on which side of the ramp this lane runs, how long it is, where the wall opens towards the station, the stalls.
// Local metres: +x north, +z east to the ramp, z = 0 the wall.
import { G } from './sim.js';
import { act } from './acts.js';
import { hash, pick } from './util.js';
import { rod } from './chowks.js';
import { stallAt } from './pul.js';
import { at, crew, man, lady, sit, walker } from './jagah.js';
const say = t => G.hooks.toast(t), X0 = -33, X1 = 41, D = 5.5, WALL = [[X0, .4], [12.8, 22]], BINS = [-7.4, -10, -12.7, -19.6], HOLE = [[26, 7.5, 1.15], [34.6, 5, .8], [12, 4.2, .6]], STALL = [[15.4, 5], [18.8, 2]];
/** an iron container on four small wheels: ribs, two lids, dents, rust from below, and what does not fit any more */
function bin(b, x, z, k) {
  const C = ['#2b6ea6', '#27659a', '#3578ad'][k % 3], w = 2.3, d = 1.25, h = 1.15, y = .3; b.at2(x, 0, z, (hash(k * 3) - .5) * .12, () => {
    b.of('metal', () => { const f = [[-w / 2 + .12, y, d / 2 - .16], [w / 2 - .12, y, d / 2 - .16], [w / 2, y + h, d / 2], [-w / 2, y + h, d / 2]], m = q => q.map(([a, c, e]) => [-a, c, -e]); b.quad(...f, C); b.quad(...m(f), C); for (const s of [-1, 1]) { const q = [[s * (w / 2 - .12), y, d / 2 - .16], [s * (w / 2 - .12), y, -d / 2 + .16], [s * w / 2, y + h, -d / 2], [s * w / 2, y + h, d / 2]]; b.quad(...(s > 0 ? q : q.reverse()), C); } b.box(w - .24, .03, d - .32, 0, y, 0, '#1d2a35', { bottom: true });
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const u = -.9 + i * .36; rod(b, [u, y + .04, s * (d / 2 - .13)], [u * 1.08, y + h, s * (d / 2 + .02)], .025, '#215a8c', 4); } for (const s of [-1, 1]) { b.box(w + .08, .06, .06, 0, y + h, s * d / 2, '#1f5583'); b.box(.06, .06, d, s * w / 2, y + h, 0, '#1f5583'); } if (k % 2) b.box(w * .5, .03, d + .04, -w / 4, y + h + .06, 0, C, { rx: k === 1 ? .1 : 0 }); });
    for (let i = 0; i < 11; i++) { const u = -w / 2 + .2 + i * .19, t = .1 + hash(i * 3 + k) * .22; b.quad([u, y + .01, d / 2 - .135], [u + .15, y + .01, d / 2 - .135], [u + .11, y + t, d / 2 - .115 + t * .06], [u + .04, y + t * .9, d / 2 - .115 + t * .06], ['#6d4128', '#7f4d2c', '#5a3622'][i % 3]); }
    for (const u of [-.8, .8]) for (const s of [-.35, .35]) b.cyl(.12, .12, .07, u - .035, .12, s, '#26282a', { seg: 10, rz: Math.PI / 2 });
    b.of('plastic', () => { for (let i = 0; i < 16; i++) b.box(.16 + hash(i + k) * .3, .1 + hash(i * 3) * .16, .16 + hash(i * 7) * .2, (hash(i * 5 + k) - .5) * 1.8, y + h - .14 + hash(i * 11 + k) * .1, (hash(i * 9 + k) - .5) * .85, ['#d8d4c8', '#7a8f5a', '#c94b3a', '#3a3c3e', '#e0c46a', '#8a6a4a', '#5f86a8'][i % 7], { ry: i, rz: hash(i) - .5 }); });
  });
  for (let i = 0; i < 9; i++) b.box(.07 + hash(i + k) * .12, .02, .06 + hash(i * 3 + k) * .1, x + (hash(i * 5 + k) - .5) * 3, .055, z + .5 + hash(i * 7 + k) * .9, ['#e6e1d3', '#c9403a', '#3f6fa0', '#d9b84a', '#5a5c5e'][i % 5], { ry: i * 2 });
}
/** two boards on one iron frame behind the wall, seen from the bridge and from the road */
function frame(b, sign, x, z, key, c, k) {
  for (const s of [-2.7, 0, 2.7]) { rod(b, [x + s, 0, z], [x + s, 7.4, z], .06, '#5f4636', 6); rod(b, [x + s, 0, z - 1.5], [x + s, 4.6, z - .05], .035, '#5f4636', 4); } for (const y of [3.4, 5.3, 7.3]) rod(b, [x - 2.9, y, z], [x + 2.9, y, z], .035, '#5f4636', 4);
  b.box(6, 2.9, .07, x, 4.2, z + .08, c, { bottom: true }); b.box(6.06, .08, .1, x, 4.16, z + .08, '#3c3e40', { bottom: true }); sign(key, x, 5.65, z + .13, 5.7, 0, 2.5); void k;
}
export function steshan(b, sign) {
  b.framed = true;
  // pavers: rows that have sunk a little here and there
  b.of('paver', () => { for (let i = 0; i < (X1 - X0) / 1.85; i++) for (let j = 0; j < 3; j++) { const x = X0 + .925 + i * 1.85, z = .95 + j * 1.86, q = hash(i * 3.1 + j * 7.7); b.box(1.86, .05, 1.87, x, q < .12 ? -.022 : 0, z, ['#7f7c74', '#86837b', '#79766e', '#8b887f'][Math.floor(hash(i + j * 13) * 4)]); } });
  b.of('soil', () => b.box(X1 - X0, .03, 1, (X0 + X1) / 2, 0, D + .55, '#857760'));
  // where the tar broke off: a hole with dark sides, stones of the road bed, wrappers, a puddle
  for (const [x, L, w] of HOLE) { const n = Math.round(L / .45); b.of('soil', () => { for (let i = 0; i < n; i++) { const f = Math.sin((i + .5) / n * Math.PI), W = w * (.45 + .55 * f) * (.75 + hash(i + x) * .5); b.box(.47, .012, W, x - L / 2 + i * .45 + .22, .046, D - .05 - W * .1 + hash(i * 3 + x) * .12, i % 3 ? '#4d4335' : '#584c3c'); } }); b.box(L * .22, .006, w * .42, x + L * .12, .06, D - .1, '#33342e', { ry: .15 });
    b.of('stone', () => { for (let i = 0; i < L * 14; i++) { const s = .03 + hash(i * 3 + x) ** 2 * .1; b.box(s * 1.4, s * .7, s, x + (hash(i * 7 + x) - .5) * L, .045, D - .1 + (hash(i * 11 + x) - .5) * w * 1.25, ['#8f8878', '#7a5a48', '#a29a88', '#6e675a'][i % 4], { ry: i * 1.7 }); } }); for (let i = 0; i < L * 3; i++) b.box(.09, .012, .05, x + (hash(i * 13 + x) - .5) * L, .07, D - .1 + (hash(i * 17 + x) - .5) * w, ['#d8322a', '#e9e6da', '#3a62a8', '#d94f8a', '#e2b32e'][i % 5], { ry: i * 2.3 }); }
  // rusty posts with two rails along the ramp, every fourth painted orange again, some bent
  b.of('metal', () => { let p; for (let x = 8; x <= X1 - 2; x += 1.55) { const i = Math.round((x - 8) / 1.55), l = hash(i * 5) < .25 ? .22 : (hash(i) - .5) * .06, q = [x + l, 1.45, D + .95]; if (i % 9 === 7) { p = null; continue; } b.box(.09, 1.5, .09, x + l / 2, 0, D + .95, i % 4 ? '#4d382c' : '#c8642a', { rz: -l / 1.5 }); if (p) for (const y of [.6, 1.25]) rod(b, [p[0] - .02, y, D + .95], [x + l * y / 1.45, y, D + .95], .022, '#5a4031', 4); p = q; } });
  // cream wall: stained at the foot, black under the coping, bills
  for (const [a, e] of WALL) { b.of('plaster', () => b.box(e - a, 1.75, .24, (a + e) / 2, 0, -.12, '#dcd2b4')); b.box(e - a + .1, .09, .36, (a + e) / 2, 1.75, -.12, '#b9ae92'); for (const s of [1, -1]) { const z = -.12 + s * .125; for (let x = a + .1; x < e - .3; x += .31) { const t = .1 + hash(x * 5.3) ** 2 * .7, w = .03 + hash(x * 9) * .07, u = x + hash(x * 4) * .2, lo = [[x, 0, z], [x + .315, 0, z], [x + .315, .1 + .1 * hash((x + .31) * 6), z], [x, .1 + .1 * hash(x * 6), z]], up = [[u + w * .4, 1.75 - t, z], [u + w * .6, 1.75 - t, z], [u + w, 1.75, z], [u, 1.75, z]]; for (const [Q, c] of [[lo, ['#9c8f6e', '#877b5e', '#a89a76'][Math.floor(hash(x) * 3)]], [up, ['#8f8668', '#6f6850', '#a59b7c'][Math.floor(hash(x * 2) * 3)]]]) b.quad(...(s > 0 ? Q : Q.reverse()), c); } } }
  for (const x of [.4, 12.8, 22]) { b.of('plaster', () => b.box(.5, 2.1, .5, x, 0, -.12, '#dcd2b4')); b.box(.64, .1, .64, x, 2.1, -.12, '#a8473a'); }
  sign('swachh', -4, .95, .02, 2.2); for (let i = 0; i < 7; i++) b.box(.32, .44, .008, -17 + i * .38 - (i > 3 ? 9 : 0), .8 + hash(i) * .35, .006, ['#e6d23a', '#e9e4d8', '#d8745a', '#a9c4cf'][i % 4], { rz: (hash(i * 3) - .5) * .12 });
  BINS.forEach((x, i) => bin(b, x, 1, i)); frame(b, sign, -26, -1.6, 'erickad', '#e8d23a', 0); frame(b, sign, -17.5, -1.6, 'sareest', '#7a2050', 1);
  // tall thin lamps
  for (const x of [-23, 2, 24.5]) { b.cyl(.09, .05, 8.6, x, 0, x > 3 ? .5 : .55, '#3a3d40', { seg: 7 }); rod(b, [x, 8.5, .55], [x, 9.1, 1.6], .035, '#3a3d40', 5); b.box(.2, .08, .55, x, 9.05, 1.85, '#cfd3d4', { bottom: true, glow: .3 }); b.of('cement', () => b.box(.5, .35, .5, x, 0, .5, '#9b9484')); }
  b.of('cement', () => { b.box(3.6, .42, .5, 8.8, .04, .95, '#a89f8c'); b.box(3.7, .06, .6, 8.8, .44, .95, '#bdb49c'); });
  // a sandal in the middle of the lane, water that came from the containers, sweepings
  b.box(.1, .025, .26, 20.6, .05, 3.2, '#7a2a30', { ry: .9 }); b.box(.12, .02, .03, 20.62, .075, 3.16, '#2a2426', { ry: .9 }); for (const [x, z, w, d] of [[-9, 2.9, 3.2, .8], [-6.4, 3.4, 1.4, .5]]) b.box(w, .004, d, x, .052, z, '#5a584f', { ry: .1 }); b.of('soil', () => { for (let i = 0; i < 9; i++) b.box(.4 + hash(i) * .5, .05 + hash(i * 3) * .06, .3 + hash(i * 5) * .3, 6 + hash(i * 7) * 1.4, .03, 4.6 + hash(i * 9) * .6, '#7d7059', { ry: i }); });
  for (const [x, k] of STALL) b.at2(x, .04, 1.5, 0, () => stallAt(b, sign, k, true));
}
steshan.solids = [...WALL.map(([a, e]) => [(a + e) / 2, -.12, e - a, .3, 1.8]), ...BINS.map(x => [x, 1, 2.35, 1.3, 1.5]), [8.8, .95, 3.6, .5, .48], ...STALL.map(([x]) => [x, 1.4, 2.6, 1.7, 2.4]), ...[-23, 2, 24.5].map(x => [x, .5, .4, .4, 8]), ...[-26, -17.5].flatMap(x => [-2.7, 0, 2.7].map(s => [x + s, -1.6, .2, .2, 7])), [22.2, D + .95, 28.4, .16, 1.4]];
steshan.floors = [[(X0 + X1) / 2, 2.8, X1 - X0, D, .05, .05]]; steshan.clear = [[(X0 + X1) / 2, 2.6, X1 - X0 + 1, 7.4]]; steshan.reach = 110;
export const FIXED = [['steshan', steshan, -4.9, -251, 1.861, 6]];
/** is this place on the lane? The stalls and queues of the main road keep off it */
export const onLane = p => { const [, , x, z, h] = FIXED[0], u = p.x - x, v = p.z - z, a = u * Math.cos(h) - v * Math.sin(h), c = u * Math.sin(h) + v * Math.cos(h); return a > X0 - 1 && a < X1 + 1 && c > -2 && c < D + 1.6; };
export const PARKED = [...[31, 33.1, 35.2].map((x, i) => ['erick', 'steshan', x, 1.9, .5 + i * .07]), ...[0, 1, 2, 3, 4, 5, 6].map(i => [['bike', 'scooter', 'bike', 'bike', 'bullet', 'scooter', 'bike'][i], 'steshan', -31.6 + i * 1.05, 1.3, .08 + (i % 3) * .08])];
export const LIFE = { steshan: () => crew('steshan', add => {
  for (const [x, i] of [[15.3, 0], [18.8, 1]]) add(x, .5, 0, { look: man({ hat: 0, shirt: ['#8a5a4a', '#b59d7b'][i] }), move: { k: 'give', every: 8, o: i * 3 } }); add(15.7, 3, Math.PI, { look: lady(), move: { k: 'examine', every: 10 } }); add(18.4, 3.1, Math.PI, { look: man(), move: { k: 'give', every: 12 } });
  add(-14.9, 1.7, -1.2, { look: man({ kind: 0, hat: 0, shirt: '#e8742a' }), move: { k: 'dig' } }); add(-5.6, 2, -2.2, { look: lady({ shirt: '#e8742a' }), move: { k: 'lift', every: 9 } });
  add(9, .95, .1, sit({ look: lady() })); add(10.1, .95, -.1, sit({ look: man({ kind: 2 }) })); add(29.2, 2.2, 1.8, { look: man({ kind: 0, shirt: '#8f8a7a' }), move: { k: 'talk1', every: 8 } }); add(28.3, 2.7, 1.9, { look: man() });
  add(0, 0, 0, { ...walker('steshan', 38, 3.6, 7, -3), look: man({ kind: 0, shirt: '#1d1e20', pant: '#1d1e20' }) }); add(0, 0, 0, { ...walker('steshan', 5, -4, 36, 4.3), look: lady() }); add(0, 0, 0, { ...walker('steshan', -30, 3.4, 30, 3.8), look: man({ kind: 0, shirt: '#6a4a34' }) }); }) };
export function spots(spot, eat, { heal, pay, once, loaded }) {
  const h = () => at('steshan', 0, 0).h, back = () => h() + Math.PI;
  spot({ ...at('steshan', -14.6, 2.3), r: 1.6, label: 'Help the sweepers fill the container, ₹30', when: () => !loaded(), run() { act('dig', { face: back(), at: 3, run() { if (!once('steshanbin', 90)) return say('"It is full. The lorry comes tomorrow, they say."'); pay(30); say(pick(['Marigolds, cups, half a sandal. ₹30 and a new respect for the orange shirts.', 'You find one good sandal. The other one lies out on the pavers. ₹30.'])); } }); } });
  eat({ ...at('steshan', 18.8, 3), r: 1.6, look: back() }, 'Eat fruit from the stall', 20, 30, 'Guava with black salt, cut in four. Health up.');
  const seat = [7.6, .95]; spot({ ...at('steshan', 7.4, 1.9), r: 1.5, label: 'Sit down with the people waiting for the train', run() { const p = at('steshan', ...seat), u = at('steshan', 7.4, 1.9); act('sit', { put: { x: p.x, z: p.z, y: 0, h: h(), lift: -.24, mode: 1 }, up: { x: u.x, z: u.z, lift: 0 }, len: 10, at: 7, run() { if (once('steshansit', 200)) heal(10); say(pick(['"Two hours late." "Only two? That is early."', 'Nobody asks where you are going. They tell you where they are going.'])); } }); } });
}
