// The winter market in front of Company Bagh on Kachehri Road, after a news photograph of 12 December 2026: a row of stalls under blue and black sheets held by slanting bamboo poles, quilted jackets
// in rows on bamboo rails, women's woollens in pink and grey between them, folded clothes in clear bags on tables towards the road, white bulbs burning by day. The report names prices from 1,100
// to 4,000 rupees. On which side of the road the row stands, its length and who sells there is a guess.
import { act } from './acts.js';
import { rod } from './chowks.js';
import { at, crew, man, lady } from './jagah.js';
import { hash, pick } from './util.js';
import { anorak, ANORAK } from './khuli.js';
import { G } from './sim.js';
const BAM = ['#c79a5a', '#b98a4c', '#d0a868'], WOOL = ['#c9607f', '#8f97a8', '#cfc7a8', '#d9a3b4', '#7a5a6e', '#b8483f', '#9db4b0'], FOLD = ['#5d6672', '#3b4350', '#6e5a52', '#4a5560', '#7a2f36', '#8a8d8f', '#2f3a52'];
/** a woollen top or shawl, flat, with rows of pattern */
const wool = (b, x, y, z, k) => { const c = WOOL[k % 7], d = WOOL[(k * 3 + 2) % 7], w = .17; b.quad([x - w, y - .6, z], [x + w, y - .6, z], [x + w * .9, y, z - .03], [x - w * .9, y, z - .03], c); for (const e of [-1, 1]) { const P = [[x + e * w * .9, y - .02, z - .03], [x + e * w * 1.9, y - .5, z - .02], [x + e * w * 1.4, y - .52, z - .01], [x + e * w * .95, y - .2, z - .01]]; e > 0 ? b.quad(P[3], P[2], P[1], P[0], c) : b.quad(P[0], P[1], P[2], P[3], c); } for (let i = 0; i < 4; i++) b.quad([x - w * .93, y - .54 + i * .13, z + .004], [x + w * .93, y - .54 + i * .13, z + .004], [x + w * .92, y - .5 + i * .13, z + .002], [x - w * .92, y - .5 + i * .13, z + .002], d); };
export function jaket(b) {
  b.framed = true; const R = k => hash(k * 2.31 + .7), W = 6.2, rail = (y, z, i) => rod(b, [-W, y, z], [W, y + .04, z], .028, BAM[i % 3], 5);
  for (let i = 0; i < 7; i++) { const x = -W + i * W / 3; rod(b, [x, 0, -.95], [x, 3.35, -1], .038, BAM[i % 3], 6); } rail(3, -.86, 0); rail(2.12, -.82, 1); rail(1.24, -.78, 2);
  // the sheets: three, not of one height, tied down to slanting poles
  for (let s = 0; s < 3; s++) { const x0 = -W - .15 + s * 4.2, col = s === 1 ? '#23262b' : '#1f6fc0', dk = s === 1 ? '#1a1c20' : '#1a5da3', f = (a, t) => [x0 + a * .72, 3.36 + (s % 2) * .16 - t * .13 - Math.sin(t / 4 * Math.PI) * .12 * (1 + Math.sin(a * 1.7 + s)) + (R(a * 5 + t + s * 31) - .5) * .05, -1.15 + t * .66];
    for (let a = 0; a < 6; a++) for (let t = 0; t < 4; t++) { const P = [f(a, t), f(a, t + 1), f(a + 1, t + 1), f(a + 1, t)]; b.quad(...P, (a + t) % 2 ? col : dk); b.quad(P[3], P[2], P[1], P[0], s === 1 ? '#34383f' : '#3f97ee', undefined, .12); }
    for (const a of [0, 6]) { const p = f(a, 4); rod(b, [p[0] + (a ? -.5 : .4), 0, 1.75 + R(s + a) * .15], [p[0], p[1] + .1, p[2]], .035, BAM[(s + a) % 3], 6); rod(b, p, [p[0] + (a ? .3 : -.3), .05, 2.1], .006, '#e4ddc8', 3); }
    b.box(.13, .16, .13, x0 + 2.1, 2.72, .1, '#fdfdf4', { glow: 1, bottom: true }); b.lamp(x0 + 2.1, 2.72, .1, .4, '#f4f2ff'); rod(b, [x0 + 2.1, 2.88, .1], [x0 + 2.1, 3.2, .1], .006, '#222', 3); }
  b.of('cloth', () => {
    for (let r = 0; r < 3; r++) for (let i = 0; i < 21; i++) { const x = -5.95 + i * .595 + (R(i + r * 40) - .5) * .06, y = [2.97, 2.09, 1.21][r], z = [-.8, -.76, -.72][r]; if (r < 2 && i > 8 && i < 13 && r) { wool(b, x - .12, y, z + .03, i * 3 + r); wool(b, x + .2, y - .04, z + .05, i * 5 + r + 1); continue; } anorak(b, x, y, z, ANORAK[(i * 7 + r * 5 + (R(i * 3 + r) * 4 | 0)) % ANORAK.length], (R(i * 9 + r) - .5) * .22, r === 2 ? .92 : 1, R(i + r * 9)); }
    for (let u = 0; u < 3; u++) for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) for (let k = 0, m = 2 + R(i + j * 7 + u * 13) * 3 | 0; k < m; k++) b.box(.46, .075, .36, -5.55 + u * 4.15 + i * .56, .72 + k * .078, .62 + j * .42, k === m - 1 ? '#aeb6bd' : FOLD[(i * 3 + k + j * 2 + u) % 7], { ry: (R(i + k * 3 + j) - .5) * .25 }); });
  b.of('wood', () => { for (let u = 0; u < 3; u++) { const x = -4.43 + u * 4.15; b.box(2.95, .06, .95, x, .66, .83, '#8a6a42'); for (const e of [-1.35, 1.35]) for (const z of [.45, 1.2]) b.box(.07, .66, .07, x + e, 0, z, '#6d5233'); } });
  for (let u = 0; u < 3; u++) b.quad([-5.9 + u * 4.15, .08, 1.31], [-2.96 + u * 4.15, .08, 1.31], [-2.96 + u * 4.15, .68, 1.31], [-5.9 + u * 4.15, .68, 1.31], ['#3a5a8a', '#7a2f36', '#4a6a4a'][u]);
}
jaket.solids = [[0, -.85, 12.6, .4, 2.9], ...[0, 1, 2].map(u => [-4.43 + u * 4.15, .83, 3, .98, 1.1])]; jaket.r = 9; jaket.clear = [[0, .2, 13.6, 3.6]];
export const PLOTS = [['jaket', jaket, 698.4, -533.4, 1.6]];
export const LIFE = {
  jaket: () => crew('jaket', add => {
    add(-4.6, -.1, .3, { look: man({ kind: 0, shirt: '#22304a' }), move: { k: 'talk1', every: 6 } }); add(.6, -.05, 0, { look: man({ kind: 0, shirt: '#6a5238' }), move: { k: 'examine', every: 7 } }); add(4.6, -.1, -.3, { look: man({ kind: 0 }) });
    add(-3.7, 1.9, Math.PI, { look: man({ kind: 0, shirt: '#9aa3ab' }), move: { k: 'talk1', every: 9 } }); add(-3, 1.85, Math.PI + .3, { look: man({ kind: 0 }) }); add(.2, 1.9, Math.PI, { look: lady(), move: { k: 'examine', every: 8 } }); add(.95, 1.95, Math.PI - .3, { look: { ...man({ kind: 0, shirt: '#e0a52a' }), size: .68 } }); add(5.2, 1.95, Math.PI, { look: lady(), move: { k: 'talk1', every: 8 } });
  }) };
const say = t => G.hooks.toast(t);
const coat = c => G.hooks.coat(c), coated = () => G.player.look.coat;
const STOCK = [['Quilted jacket, black', 1500, [1, '#1b1c20']], ['Quilted jacket, green', 1400, [1, '#2b3328']], ['Quilted jacket, maroon', 1400, [1, '#6a1a26']], ['Half jacket, navy blue', 1100, [2, '#1a2032']]];
export function spots(spot, eat, { pay }) {
  const face = () => at('jaket', 0, 0).h + Math.PI;
  spot({ ...at('jaket', -2.4, 1.95), r: 1.7, label: () => coated() ? 'Winter jackets: change yours' : 'Buy a winter jacket', run() {
    G.hooks.ask('Winter market, Company Bagh', 'The jacket seller', '"Four thousand in the showroom, brother. Here, look at the stitching!" You pay on the spot and wear it from now on.', [...STOCK.map(q => `${q[0]}, ₹${q[1]}`), coated() ? 'Take mine off' : 'Only try one on'], a => {
      if (a === null) return; if (a === STOCK.length) { if (coated()) { coat(null); return say('You fold the jacket over your arm. The cold is there at once.'); } return act('examine', { face: face(), at: 3, len: 4.6, run() { say(pick(['It is warm, light, and one size too big. "It will fit after the washing."', 'You zip it to the chin. The label is sewn on a little crooked.', '"Keep it on, feel it!" You feel it. In Lakhimpur in December that is a good argument.'])); } }); }
      const [name, price, c] = STOCK[a]; if (G.money < price) return say(`You need ₹${price}. "Come back, I will keep it for you."`); act('buy', { face: face(), partner: 'sell', at: 3.4, run() { if (G.money < price) return; pay(-price); coat(c); say(`${name}, zipped to the chin. "Wear it well, brother!"`); } });
    }); } });
}
