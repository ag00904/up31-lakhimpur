// Things to do inside places: spots that offer an action on E, and the people who belong there.
import * as THREE from 'three';
import { W } from './world.js';
import { nearestCar, G, makePed } from './sim.js';
import { ROOMS, SH } from './campus.js';
import { SHEDS, mandiAt, mandiFront, pumps, cot } from './mandi.js';
import { dist, pick, rand, clamp, angDiff, hash } from './util.js';
import * as JG from './jagah.js';
import * as DIN from './din.js';
import * as CHH from './chhat.js';
import * as BS from './basti.js';
import * as PT from './patri.js';
import * as GL from './galiyan.js';
import * as BH from './bhavan.js';
import * as AD from './adda.js';
import * as BZ from './bazar.js';
import * as CH from './chhutti.js';
import * as BA from './bus.js';
import * as SK from './sarkar.js';
import * as SD from './sadak.js';
import * as NA from './ashram.js';
import * as MD from './maidan.js';
import * as VB from './vikas.js';
import * as NL from './nal.js';
import * as PU from './pul.js';
import * as AP from './aspatal.js';
import * as UT from './utsav.js';
import * as DH from './dham.js';
import * as MJ from './masjid.js';
import * as NZ from './namaz.js';
import * as MH from './mahila.js';
import * as KA from './jail.js';
import * as DG from './durga.js';
import * as ML from './mela.js';
import * as PK from './park.js';
import { LABELS } from './ui.js';
import { act, stop, busy } from './acts.js';
import { solidAt, floorAt, packed } from './world.js';
const P = () => G.player, say = t => G.hooks.toast(t), S = () => W.sites, sfx = n => G.hooks.sfx(n);
/** local metres of a site to map metres */
export const L = (k, x, z) => { const s = S()[k], c = Math.cos(s.h), q = Math.sin(s.h); return { x: s.x + x * c + z * q, z: s.z - x * q + z * c, h: s.h }; };
const inside = (k, x0, x1, z0, z1) => { const s = S()[k], p = P(), dx = p.x - s.x, dz = p.z - s.z, x = dx * Math.cos(s.h) - dz * Math.sin(s.h), z = dx * Math.sin(s.h) + dz * Math.cos(s.h); return x > x0 && x < x1 && z > z0 && z < z1; };
let spots = [], game = null, load = null, props = null; export const state = { goods: null, assembly: 0, day: {} };
const spot = (o) => { const q = { r: 2, y: 0, ...o }; spots.push(q); return q; };
export const allSpots = () => spots;
/** set by inside.js: spots of the room you are in, or the door you stand at */
export const extra = { spots: null, job: null };
/** sacks: 1 is the mandi's own small job, 2 belongs to a mission */
export const loaded = () => !!load, setLoad = v => { load = v; P().carry = v ? 1 : 0; P().move = v ? { k: 'carry' } : null; };
const SKIP = { label: 'Stop', run: () => stop() }; export const near = () => { if (G.over || P().car) return null; if (busy()) return ML.riding() ? { ...SKIP, label: 'Get off' } : SKIP; if (game) return game; const bs = BA.near(JG.rideFor); if (bs) return bs; const cr = JG.playing() || DIN.playing(); if (cr) return cr; const j = extra.job?.(); if (j) return j; const w = extra.spots?.(); if (w !== undefined) return w; let b = null, bd = 1e9; for (const s of spots) { const d = dist(s, P()); if (d < s.r + 1 && packed(s.x, s.z)) continue; /* nobody sells from a covered cart */ if (d < s.r && d < bd && Math.abs((P().y || 0) - s.y) < 1.6 && (!s.when || s.when())) { b = s; bd = d; } } if (b && bd > 1.3) { const c = nearestCar(.8); if (c && !c.driver) return null; } return b; };
export const label = s => typeof s.label === 'function' ? s.label() : s.label;
export function run(s) { s.run(); }
export const pay = n => { G.money += n; sfx('cash'); };
export const buy = n => { if (G.money < n) { say(`You need ₹${n}`); return false; } G.money -= n; sfx('cash'); return true; };
export const once = (k, gap) => { const t = state.day[k]; if (t !== undefined && G.t - t < gap) return false; state.day[k] = G.t; return true; };

const heal = n => { G.hp = Math.min(100, G.hp + n); }, room = (h, d) => !solidAt(P().x + Math.sin(h) * d, P().z + Math.cos(h) * d, P().y + .3, .25);
/** bell, folded hands, and the forehead to the floor where there is room for it */
export const pray = (face, say, k) => act(k || (room(face, .75) ? 'pray' : 'bow'), { face, say, at: 4, run() { G.hp = 100; } });
const facing = q => Math.atan2(q.x - P().x, q.z - P().z);

/* ---------- school ---------- */
const QUIZ = [['Which district is Dudhwa National Park in?', ['Lakhimpur Kheri', 'Agra', 'Jhansi', 'Ballia'], 0], ['Which crop is Kheri known for?', ['Tea', 'Sugarcane', 'Coffee', 'Rubber'], 1], ['Whose number plates start with UP 31?', ['Lucknow', 'Sitapur', 'Lakhimpur Kheri', 'Bareilly'], 2], ['What is 17 × 6?', ['92', '96', '102', '112'], 2], ['What is the capital of Uttar Pradesh?', ['Kanpur', 'Lucknow', 'Varanasi', 'Prayagraj'], 1], ['Which planet is called the red planet?', ['Mars', 'Venus', 'Saturn', 'Jupiter'], 0], ['What do plants take in to make food?', ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Helium'], 2], ['Which animal is Dudhwa famous for bringing back?', ['Lion', 'Rhinoceros', 'Cheetah', 'Yak'], 1], ['How many degrees are there in a triangle?', ['90', '180', '270', '360'], 1], ['Which country is just north of Kheri district?', ['Bhutan', 'Bangladesh', 'Nepal', 'Sri Lanka'], 2]];
export function quiz() { const Q = [...QUIZ].sort(() => Math.random() - .5).slice(0, 3); let i = 0, ok = 0; const next = () => { if (i === Q.length) { sfx(ok ? 'good' : 'ding'); if (ok === 3 && once('quiz', 240)) { pay(50); say('Full marks! The teacher gives you a ₹50 prize.'); } else say(`${ok} of 3 right. ${ok === 3 ? 'Full marks again!' : ok === 2 ? 'Good. Sit up straight.' : 'Read the chapter again, beta.'}`); return; } const q = Q[i++]; G.hooks.ask('Class test', `Question ${i} of 3`, q[0], q[1], a => { if (a === null) return; if (a === q[2]) ok++; sfx(a === q[2] ? 'ding' : 'door'); next(); }); }; next(); }
const bell = () => act('gong', { face: L('bosco', 0, 0).h + Math.PI, at: 3.2, run: ring }); function ring() { if (state.assembly > 0) { state.assembly = .01; return say('Assembly over. Back to class.'); } state.assembly = 45; say('Assembly! The students line up in the court.'); }
function hoops() { // stop the needle in the green part, five shots
  const o = L('bosco', 8, -11), stand = L('bosco', 3, -11); let shots = 0, hit = 0, t = 0, v = 0; Object.assign(P(), { x: stand.x, z: stand.z, h: Math.atan2(o.x - stand.x, o.z - stand.z) }); G.cam.yaw = P().h; G.freeze = true; P().move = { k: 'aim' }; let fly = null;
  game = { x: 0, z: 0, label: () => fly ? 'Watch it...' : `Shoot (${shots} of 5 taken)`, run() { if (fly) return; const k = Math.abs(v - 76); fly = { t: 0, good: k < 9, off: v < 67 ? -.8 : .7, from: { x: P().x, y: 2, z: P().z } }; shots++; sfx('whoosh'); P().move = { k: 'shoot', t: 0 }; }, tick(dt) {
    t += dt; const mv = P().move; if (mv?.k === 'shoot' && (mv.t += dt) > 1.3) P().move = { k: 'aim' }; if (!fly) { v = 50 - 50 * Math.cos(t * 2.7); G.meter = [v > 67 && v < 85 ? 'NOW' : 'Power', v]; ball.visible = true; const H = P().hands; if (H) ball.position.set((H[0] + H[3]) / 2, (H[1] + H[4]) / 2 + .04, (H[2] + H[5]) / 2); return; }
    fly.t += dt / 1.05; const q = Math.min(1, fly.t), e = fly.good ? 0 : fly.off, tx = L('bosco', 7.6 + e, -11 + (fly.good ? 0 : .25)); ball.position.set(fly.from.x + (tx.x - fly.from.x) * q, 2 + 1.05 * q + Math.sin(q * Math.PI) * 1.9 - Math.max(0, fly.t - 1) * 9, fly.from.z + (tx.z - fly.from.z) * q); if (fly.t > 1 && !fly.said) { fly.said = 1; if (fly.good) { hit++; sfx('good'); say(pick(['Swish!', 'Basket!', 'Nice shot!'])); } else sfx('door'); }
    if (fly.t > 1.35) { fly = null; t = 0; if (shots >= 5) { game = null; G.freeze = false; G.meter = null; P().move = null; ball.visible = false; say(`${hit} of 5 baskets.${hit >= 4 ? ' The school team wants you!' : ''}`); if (hit >= 4 && once('hoop', 240)) pay(60); } } } };
}
/** stop the moving needle in the green part, n times; done(hits) */
export function timing(word, n, speed, done, pose) { let i = 0, hit = 0, t = 0, v = 0, wait = 0; const gym = word === 'Lift'; G.freeze = true; if (gym) { P().move = { k: 'barhold' }; G.cam.yaw = P().h + Math.PI - .6; } else if (pose) { P().move = { k: pose + 'aim' }; } else P().act = 'work'; game = { x: 0, z: 0, label: () => wait > 0 ? '...' : `${word} (${i} of ${n})`, run() { if (wait > 0) return; const ok = v > 64 && v < 86; if (ok) hit++; if (gym && ok) P().move = { k: 'press', t: 0 }; else if (pose) P().move = { k: pose, t: 0 }; sfx(pose === 'rifle' ? ok ? 'punch' : 'whoosh' : ok ? 'ding' : 'door'); say(ok ? pick(pose === 'rifle' ? ['Phat! It bursts.', 'One down!', 'Right through it!'] : ['Well done!', 'Just right!', 'Good hands!']) : pick(['Bad timing', 'Not quite', 'Slipped'])); i++; wait = gym ? 1.3 : pose ? .9 : .55; }, tick(dt) { const mv = P().move; if (mv?.k === 'press' && (mv.t += dt) >= 1.5) P().move = { k: 'barhold' }; if (pose && mv?.k === pose && (mv.t += dt) >= .85) P().move = { k: pose + 'aim' }; if (wait > 0) { wait -= dt; if (wait <= 0 && i >= n) { game = null; G.freeze = false; G.meter = null; P().move = P().act = null; done(hit); } return; } t += dt; v = 50 - 50 * Math.cos(t * speed); G.meter = [v > 64 && v < 86 ? 'NOW' : 'Wait', v]; } }; }
/* ---------- mandi ---------- */
const GOODS = [['tomatoes', 380], ['onions', 300], ['green peas', 420], ['potatoes', 240]], hour = () => Math.floor(G.clock), rate = (i, o = 0) => Math.round(GOODS[i][1] * (.78 + hash(hour() * 3.1 + i * 7 + o + Math.floor(G.t / 700)) * .5) / 10) * 10;
function auction() { if (state.goods) return say(`Sell your ${state.goods.n} at Khaprail bazaar first`); G.hooks.ask('Adhatiya at the mandi', 'Today\'s rates, 5 crates each', 'Buy cheap here and sell in Khaprail bazaar. The rates change every hour.', GOODS.map((g, i) => `${g[0][0].toUpperCase() + g[0].slice(1)}: ₹${rate(i)}`), a => { if (a === null) return; const c = rate(a); if (buy(c)) { state.goods = { n: GOODS[a][0], i: a, c }; say(`5 crates of ${GOODS[a][0]} loaded. Now sell them at Khaprail bazaar.`); } }); }
/** the grain auction: the caller goes up, you say yes or no; a flour mill buys from you afterwards at a price you do not know */
function bidding(at) {
  if (state.bid > G.t) return say('The next heap is being cleaned. Come back in a while.'); const q = 10, worth = Math.round(2100 + rand(520)); let c = Math.round(2080 + rand(130)), round = 0; const ask = () => G.hooks.ask('Auction, wheat, 10 quintal', `₹${c} a quintal`, round ? 'Somebody at the back went higher. The mill pays between ₹2,100 and ₹2,620 today.' : 'The caller runs the grain through his fingers and names the first price. The mill pays between ₹2,100 and ₹2,620 today.', [`Bid ₹${c + 40}`, 'Leave it'], a => {
    if (a !== 0) { state.bid = G.t + 60; return say('You step back. The heap goes to someone else.'); } c += 40; act('arm', { face: facing(at), at: 1.2, len: 1.6, run() { if (round < 6 && Math.random() < .62 - round * .06) { c += pick([20, 30, 40, 50]); round++; setTimeout(ask, 500); return; } state.bid = G.t + 150; const win = (worth - c) * q / 10; if (win >= 0) { pay(Math.round(win)); say(`Sold to you at ₹${c}. The mill pays ₹${worth}. Your share of the profit is ₹${Math.round(win)}.`); } else { const l = Math.min(G.money, Math.round(-win)); G.money -= l; say(`Sold to you at ₹${c}, but the mill pays only ₹${worth}. You lose ₹${l}.`); } } }); }); ask();
}
function sell() { const g = state.goods, v = Math.round(rate(g.i, 50) * 1.28 / 10) * 10; G.hooks.ask('Sabzi seller, Khaprail bazaar', `Your 5 crates of ${g.n}`, `You paid ₹${g.c}. I will give ₹${v}.`, [`Sell for ₹${v}`, 'Wait for a better rate'], a => { if (a !== 0) return; state.goods = null; pay(v); say(v >= g.c ? `Sold. ₹${v - g.c} profit.` : `Sold at a loss of ₹${g.c - v}.`); }); }
const lift = () => act('lift', { face: facing(pile()), at: 2.5, must: 1, run() { setLoad(1); }, after: { k: 'carry' }, say: 'Carry the sack to the scale by the next shed. Follow the yellow light.' }), drop = () => act('lower', { face: facing(scale()), at: 1.7, run: weigh }), weigh = () => { load = null; P().carry = 0; state.sacks = (state.sacks || 0) + 1; pay(20); say(`Weighed. ₹20. Sacks carried: ${state.sacks}`); };
/** where the current small job wants you to go */
export const target = () => load === 1 ? { ...scale(), c: '#ffd23c', main: true, r: 1.4 } : null;
const M = (i, u, v) => { const [x, z] = mandiAt(i, u, v); return { x, z }; }, scale = () => M(1, -(SHEDS[1].w / 2 + 3), 0);
export const pile = () => M(0, -(SHEDS[0].w / 2 + 2.2), 0);

/* ---------- people who belong to a place; they appear when you are close ---------- */
const boy = () => ({ kind: 0, shirt: '#f1f1ee', pant: '#26304a', skin: pick(['#a8714a', '#8d5a38', '#c08a60']), size: rand(.8, .92), hat: 0, role: 'student' }), girl = () => ({ kind: 2, shirt: '#f1f1ee', pant: '#8fb0d8', skin: pick(['#a8714a', '#8d5a38', '#c08a60']), size: rand(.78, .9), hat: 0, role: 'studentf' }), kid = () => Math.random() < .5 ? boy() : girl();
const CREW = {
  ...JG.LIFE, ...BS.LIFE, ...PT.LIFE, ...GL.LIFE, ...BH.LIFE, ...AD.LIFE, ...BZ.LIFE, ...CH.LIFE, ...SK.LIFE, ...SD.LIFE, ...NA.LIFE, ...VB.LIFE, ...NL.LIFE, ...PU.LIFE, ...AP.LIFE, ...UT.LIFE, ...MD.LIFE, ...DH.LIFE, ...MJ.LIFE, ...NZ.LIFE, ...MH.LIFE, ...KA.LIFE, ...ML.LIFE, ...PK.LIFE,
  bosco() { const o = [], add = (x, z, h, e) => { const p = L('bosco', x, z < -19 ? z + SH : z); o.push({ x: p.x, z: p.z, h: p.h + h, ...e }); }; let n = 0;
    for (const [k, x0, x1] of ROOMS) { const m = (x0 + x1) / 2; if (k === 'class' || k === 'classb') { for (const z of [-28.2, -26.6, -25]) for (const s of [-1, 1]) for (const u of [-.5, .5]) if (k === 'class' && z === -25 && s < 0 ? false : hash(m + z * 3 + s + u) < .8) add(m + s * 1.7 + .5 + u, z + .5, Math.PI, { pose: 1, lift: -.32, look: kid() }); add(m - 1.6, ZT, 0, { look: { kind: 1, shirt: '#0e7c6b', pant: '#e0a100', skin: '#a8714a', size: .98, hat: 0, role: 'teacher' } }); } if (k === 'office') add(m, -30.1, 0, { pose: 1, lift: -.2, look: { kind: 0, shirt: '#e8e4da', pant: '#23262b', skin: '#b57f55', size: 1, hat: 0, role: 'principal' } }); if (k === 'library') add(m + 1, -28.2, 0, { look: girl() }); if (k === 'lab') for (const i of [0, 2, 3]) add(m - 3.5 + i * 1.7, -26.1, Math.PI, { pose: 1, lift: -.3, look: kid() }); }
    for (let i = 0; i < 14; i++) { const a = rand(-18, 14), z = rand(-18, 2); add(a, z, rand(6), { look: kid(), n: n++, script: roam }); } add(4.5, 48, 0, { look: { kind: 0, shirt: '#5a6f8a', pant: '#23262b', skin: '#74472c', size: 1.02, hat: 1, role: 'guard' } }); return o; },
  mandi() { const o = [], T = { role: 'trader' }; const man = () => ({ kind: pick([0, 0, 2]), shirt: pick(['#e8e4da', '#7fb0b8', '#c9742c', '#5b8a4a', '#d9e2e6']), pant: pick(['#4a4038', '#6b6253', '#2b3442']), skin: pick(['#8d5a38', '#74472c', '#a8714a']), size: rand(.96, 1.04), hat: pick([0, 3, 3, 2]) });
    for (const i of [0, 1, 2]) { const s = SHEDS[i]; for (let j = 0; j < 9; j++) { const u = (j % 2 ? 1 : -1) * (j % 3 === 2 ? s.w / 2 + 1.6 : .7), v = (j / 8 - .5) * s.L * .86; o.push({ ...M(i, u, v), h: s.h + (u > 0 ? -1 : 1) * Math.PI / 2 * (j % 3 === 2 ? 1 : -1), look: { ...man(), ...T }, sit: j % 4 === 1 }); } } for (const [i, u, v] of [[1, -(SHEDS[1].w / 2 + 4.4), -.6], [0, -(SHEDS[0].w / 2 + 3.6), .8]]) o.push({ ...M(i, u, v), h: SHEDS[i].h + Math.PI / 2, look: man() });
    const shirt = () => ({ ...man(), hat: pick([0, 0, 3, 2]) }), clerk = () => ({ kind: 0, shirt: pick(['#dfe6ea', '#e8e4da', '#9fb8d0']), pant: '#2b3442', skin: pick(['#8d5a38', '#a8714a']), size: 1, hat: 0 });
    // porters carry sacks from the trolleys into the sheds, one after the other
    for (const [i, u0, v0, u1, v1] of [[4, -9.8, -29, -.6, -24], [4, -9.8, 9, -.4, 12], [5, 9.2, -25, .4, -20], [5, 9.2, 5, .5, 2], [6, 9.2, -9, .3, -4], [2, 9.2, 21, .4, 16], [0, 9, 26, .3, 24]]) for (let j = 0; j < 2; j++) { const A = M(i, u0, v0), B = M(i, u1, v1); o.push({ ...(j ? A : B), h: 0, look: shirt(), A, B, leg: j, wait: j * 2.4 + rand(1), script: porter }); }
    // the auction: a ring of buyers round each heap, the caller in the middle speaks and points
    for (const [i, u, v] of [[0, -4, 3.5], [3, 0, -26.5], [5, 0, 40.5]]) { const n = 8, base = M(i, u, v); for (let j = 0; j < n; j++) { const a = j / n * 6.28, r = 2.5 + (j % 2) * .5, p = M(i, u + Math.cos(a) * r, v + Math.sin(a) * r); if (solidAt(p.x, p.z, .6, .3)) continue; o.push({ ...p, y: .47, h: Math.atan2(base.x - p.x, base.z - p.z), look: shirt(), bid: 1, move: j % 3 === 0 ? { k: 'talk1', every: 4.5 + j, o: j * 1.3 } : j % 3 === 1 ? { k: 'arm', every: 11, o: j } : undefined }); } }
    // purchase centres: a clerk at the table, farmers waiting on sacks, one asleep
    for (const [i, v] of [[4, 0], [5, 0], [6, 0], [3, 0]]) { const s = SHEDS[i], n = Math.round(s.L / 6), g = s.L / n; for (let b = 4; b < n - 1; b += 5) { const z = (b + .5 - n / 2) * g; o.push({ ...M(i, s.w / 2 - 2.45, z - .1), y: .47, h: s.h + Math.PI / 2, pose: 1, lift: -.2, look: clerk(), move: { k: 'read', every: 13, o: b } }, { ...M(i, s.w / 2 - 1.5, z + 1.5), y: .47, h: s.h - 1.2, pose: 1, lift: -.2, look: shirt() }, { ...M(i, 1.6, z - 3.1), y: .47, h: s.h, sit: true, look: shirt() }, { ...M(i, .4, z - 2.2), y: .47, h: s.h + 1, sit: true, look: shirt() }); } }
    for (const [i, u, v] of [[4, 0, 30], [6, 0, 34]]) o.push({ ...M(i, u, v), y: .47, h: SHEDS[i].h, look: shirt(), sit: true });
    // canteen, office, rest house, the guard, someone at a hand pump
    const F = (k, u, v, e = {}) => { const q = mandiFront(k, u, v); o.push({ x: q.x, z: q.z, h: q.h + (e.t || 0), look: shirt(), ...e }); }; F('canteen', 4, .75, { y: .3, look: clerk(), move: { k: 'trim', every: 5 } }); F('canteen', -3.2, 1.9, { y: .3, t: Math.PI, pose: 1, lift: -.25, move: { k: 'tea', every: 14 } }); F('canteen', -.6, .7, { y: .3, pose: 1, lift: -.25, move: { k: 'eat', every: 15, o: 5 } }); F('canteen', -2, 5.2, { t: Math.PI, pose: 1, lift: -.25, move: { k: 'tea', every: 17, o: 8 } }); F('canteen', 1.6, 4, { pose: 1, lift: -.25 }); F('office', -1.7, 1.1, { y: .3, pose: 1, lift: -.2 }); F('office', 5.6, 1.2, { y: .3, look: clerk(), move: { k: 'talk1', every: 6 } }); F('office', 5.5, 2.3, { y: .3, t: Math.PI }); F('guard', .8, 1, { look: { ...clerk(), shirt: '#6f7f5a', hat: 1, role: 'guard' } }); F('rest', 3.4, 2.1, { y: .3, sit: true });
    { const [x, z] = pumps[0]; o.push({ x: x + .2, z: z + 1.9, h: Math.PI, look: shirt(), move: { k: 'drink', every: 12 } }); } return o; },
  // devotees at the big temple: bell, folded hands, forehead to the floor, one after the other
  mandir() { return [...DG.dressing(), ...[[-1.6, 13], [1.9, 15.2], [-3.4, 16.4], [.2, -3.2]].map(([x, z], i) => { const p = L('mandir', x, z); return { ...p, y: z < 3.6 ? .3 : .16, h: p.h + Math.PI, look: i % 2 ? { ...seller(), kind: 1, shirt: pick(['#a3123a', '#c9742c', '#7b2d8b']), pant: '#8a2f4a', role: undefined } : { ...seller(), role: undefined }, move: { k: i === 3 ? 'bow' : 'pray', every: 19 + i * 3, o: i * 6.1 } }; })]; },
  // glasses of tea in hand at Chachi's stall
  chai() { const o = []; for (const [x, z, h, k, s] of [[-2.42, 3.4, 1.57, 'tea', 1], [-2.42, 4.5, 1.5, 'talk1', 1], [2.42, 3.9, -1.57, 'tea', 1], [1.6, 6.2, -2.6, 'tea'], [-.3, 6.4, 2.4, 'talk1']]) { const p = L('chai', x, z); if (s || !solidAt(p.x, p.z, .5, .3)) o.push({ ...p, ...(s ? { y: 0, pose: 1, lift: -.24 } : {}), h: p.h + h, look: { ...seller(), kind: pick([0, 0, 2]), role: undefined }, move: { k, every: k === 'tea' ? 13 : 8, o: rand(12) } }); } return o; },
  // sellers behind their stalls and people resting under the tree
  khaprail() { return W.stalls.filter((_, i) => i % 5 < 3).map(q => ({ x: q.x - Math.sin(q.th) * 1.05, z: q.z - Math.cos(q.th) * 1.05, h: q.th, look: seller(), move: { k: 'sell', every: 11 + hash(q.x) * 14, o: hash(q.z) * 20 } })).concat(W.stalls.filter((_, i) => i % 5 === 1 || i % 7 === 2).map(q => ({ x: q.x + Math.sin(q.th) * 1.25 + Math.cos(q.th) * .55, z: q.z + Math.cos(q.th) * 1.25 - Math.sin(q.th) * .55, h: q.th + Math.PI, look: { ...seller(), role: undefined }, move: { k: q.k % 2 ? 'buy' : 'eat', every: 9.5 + hash(q.x + 2) * 8, o: hash(q.z + 1) * 20 } })).filter(o => !solidAt(o.x, o.z, .5, .3))); },
  imli() { const o = []; for (const a of [-2.2, -1.5, .9, 1.9, 2.6]) { const p = L('imli', Math.sin(a) * 2.95, Math.cos(a) * 2.95); o.push({ x: p.x, z: p.z, h: p.h + a, pose: 1, lift: -.1, look: seller() }); } for (const a of [-2.45, -1.45]) { const p = L('imli', Math.sin(a) * 10.7, Math.cos(a) * 10.7); o.push({ x: p.x, z: p.z, h: p.h + a + Math.PI, look: seller() }); } return o; },
  sabzi() { return [[-2.1, -.4, 0], [6.8, -2.8, 0], [10.4, -.9, 0], [7.4, -6.8, 0], [5.4, .8, 2]].map(([x, z, h]) => { const p = L('sabzi', x, z); return { x: p.x, z: p.z, h: p.h + h, look: seller() }; }); } };
const seller = () => ({ kind: pick([0, 0, 2, 1]), shirt: pick(['#e8e4da', '#7fb0b8', '#c9742c', '#5b8a4a', '#a3123a', '#d9e2e6']), pant: pick(['#4a4038', '#6b6253', '#2b3442', '#8a2f4a']), skin: pick(['#8d5a38', '#74472c', '#a8714a']), size: rand(.94, 1.03), hat: 0, role: 'trader' });
const ZT = -29.9, crews = {};
for (const k of ['veerbaba', 'sai', 'marwari', 'gayatri', 'khatu', 'chitragupt']) CREW[k] ||= () => { const s = S()[k]; if (!s?.front) return []; const [, z0, , d] = s.front, q = s.pray || [0, z0 + d / 2 - .6, 0], p = L(k, q[0] + 1.15, q[1] + .25); return solidAt(p.x, p.z, (q[2] || 0) + .5, .25) ? [] : [{ x: p.x, z: p.z, y: q[2] || 0, h: p.h + Math.PI, look: { ...seller(), role: undefined }, move: { k: 'bow', every: 14, o: rand(14) } }]; };
/** a porter of the mandi: takes a sack at A, carries it up to B, comes back with empty hands */
function porter(p, dt) {
  p.y = floorAt(p.x, p.z, (p.y || 0) + .6) || 0; if (p.wait > 0) { p.wait -= dt; if (p.move?.t !== undefined) p.move.t += dt; if (p.wait <= 0) { p.leg ^= 1; p.move = p.leg ? { k: 'carry' } : null; } return 0; }
  const q = p.leg ? p.B : p.A, dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz); if (d < .3) { p.move = { k: p.leg ? 'lower' : 'lift', t: 0 }; p.wait = 2.4; return 0; }
  const v = p.leg ? 1.05 : 1.4; p.h += angDiff(p.h, Math.atan2(dx, dz)) * Math.min(1, 6 * dt); p.x += dx / d * v * dt; p.z += dz / d * v * dt; if (p.move && p.move.k !== 'carry') p.move = null; return v;
}
function roam(p, dt) { // students at play, or lined up while the assembly lasts
  if (state.assembly > 0) { const g = L('bosco', -10 + p.n % 7 * 1.7, -17 + (p.n / 7 | 0) * 1.6); return walkTo(p, g, dt, 2.6) || (p.h += angDiff(p.h, L('bosco', 0, 0).h + Math.PI) * Math.min(1, 6 * dt), 0); }
  p.w = (p.w ?? rand(4)) - dt; if (!p.to || p.w < 0) { p.to = L('bosco', rand(-24, 17), rand(-28, 2)); p.w = rand(3, 11); p.run = Math.random() < .35; } return walkTo(p, p.to, dt, p.run ? 3.4 : 1.3);
}
function walkTo(p, g, dt, sp) { const dx = g.x - p.x, dz = g.z - p.z, d = Math.hypot(dx, dz); if (d < .2) return 0; p.h += angDiff(p.h, Math.atan2(dx, dz)) * Math.min(1, 8 * dt); const m = Math.min(d, sp * dt); p.x += dx / d * m; p.z += dz / d * m; return sp; }
let ball = null;
export function init(scene) {
  ball = new THREE.Mesh(new THREE.SphereGeometry(.125, 14, 10), new THREE.MeshLambertMaterial({ color: 0xd9641e })); ball.visible = false; ball.castShadow = true; scene.add(ball);
  const c = ROOMS.find(r => r[0] === 'class'); spot({ ...L('bosco', -8.2, -25 + SH), r: 1.9, label: 'Sit the class test', run: quiz }); spot({ ...L('bosco', -3.1, -19 + SH), r: 1.8, label: () => state.assembly > 0 ? 'Ring the bell to end assembly' : 'Ring the school bell', run: bell }); spot({ ...L('bosco', 3, -11), r: 3, label: 'Play basketball', run: hoops }); spot({ ...L('bosco', -17.2, -25.6 + SH), r: 2.2, label: 'Read a book', run() { act('read', { at: 7, run() { say(pick(['You read about the barasingha of Dudhwa.', 'You read a story by Premchand.', 'You read how sugar is made from ganna.'])); heal(15); } }); } }); spot({ ...L('bosco', -26.1, -27.6 + SH), r: 1.8, label: 'Greet the Principal', run() { act('namaste', { partner: 'namaste', at: 1.6, face: L('bosco', 0, 0).h + Math.PI, run() { say(pick(['"Good morning. Shirt tucked in, please."', '"Work hard, be kind. That is all a school asks."', '"Visitors are welcome. Please do not run in the corridor."'])); } }); } }); spot({ ...L('bosco', 17.2, -26 + SH), r: 2, label: 'Use a computer', run() { say(pick(['You type your name in Paint. It looks great.', 'The internet is slow today.', 'You practise typing: 22 words a minute.'])); } });
  spot({ ...M(0, 0, 0), r: 5, y: .47, label: () => state.goods ? `Carrying 5 crates of ${state.goods.n}` : 'Buy vegetables to resell', run: auction }); spot({ ...pile(), r: 2.4, when: () => !load, label: 'Lift a sack, ₹20 each', run: lift }); spot({ ...pile(), r: 2.4, when: () => load === 1, label: 'Put the sack back', run() { act('lower', { face: facing(pile()), at: 1.7, run() { load = null; P().carry = 0; } }); } }); spot({ x: 0, z: 0, ...scale(), r: 2.4, when: () => load === 1, label: 'Put the sack on the scale', run: drop }); spot({ ...M(1, 0, -12), r: 3, y: .47, label: 'Eat fresh bananas, ₹15', run() { if (buy(15)) act('eat', { partner: 'give', at: 5.6, say: 'Sweet and fresh. Health up.', run() { heal(40); } }); } });
  for (const [x, z] of pumps) spot({ x, z, r: 2.6, label: 'Drink from the hand pump', run() { act('drink', { face: facing({ x, z }), at: 4.4, say: 'Cold sweet water. Health up.', run() { heal(15); } }); } });
  spot({ ...mandiFront('rest', -1.2, 2), r: 2.4, y: .3, label: 'Lie down in the farmers\' rest house', run() { const c = cot(), f = mandiFront('rest', 0, 2.3); act('sleep', { put: { x: c.x, z: c.z, y: .8, h: c.h - Math.PI / 2, fall: 1 }, up: { x: f.x, z: f.z, y: .3, fall: 0 }, at: 5, len: 6, say: 'You doze under the fan while the auction goes on. Health up.', run() { heal(50); } }); } });
  spot({ ...mandiFront('office', 0, 1.4), r: 2.6, y: .3, label: 'Read the rate board', run() { act('read', { face: mandiFront('office', 0, 0).h + Math.PI, at: 3, run() { say(`Today: ${GOODS.map((g, i) => `${g[0]} ₹${rate(i)}`).join(', ')}, 5 crates each.`); } }); } });
  for (const [i, u, v] of [[3, 0, -26.5], [5, 0, 40.5]]) spot({ ...M(i, u, v), r: 4.2, y: .47, label: 'Call a bid for the wheat', run: () => bidding(M(i, u, v)) });
  spot({ ...L('mandir', 0, 14), y: .16, r: 5, label: 'Ring the bell and pray', run() { pray(S().mandir.h + Math.PI, 'Jai Mata Di. You feel at peace.'); } });
  spot({ ...L('mandir', 1.5, -4.2), y: .3, r: 1.8, label: 'Pray to Sankata Devi', run() { pray(S().mandir.h + Math.PI, 'Jai Mata Di. You feel at peace.'); } });
  for (const k of W.shrines || []) { const m = LABELS[k], [, z0, , d] = S()[k].front; const q = S()[k].pray || [0, z0 + d / 2 - .6, 0, 'Ring the bell and pray']; spot({ ...L(k, q[0], q[1]), y: q[2], r: k === 'veerbaba' ? 2.7 : S()[k].pray ? 1.7 : 3.2, label: q[3], run() { pray(S()[k].h + Math.PI, `${m || 'The temple'}. You feel at peace.`); } }); }
  // food and small purchases at the stalls of Khaprail Bazar, Sabzi Mandi and the sweet shop below the hotel
  const eat = (o, label, cost, hp, text) => spot({ ...o, label: `${label}, ₹${cost}`, run() { if (G.money < cost) return say(`You need ₹${cost}`); G.money -= cost; act(hp ? 'eat' : 'buy', { face: o.look === undefined ? undefined : o.look, partner: hp ? 'give' : 'sell', at: hp ? 5.6 : 3.2, say: text, run() { heal(hp); } }); } }), WARES = [['Buy a plate of fruit', 20, 35, 'Fresh guava with black salt. Health up.'], ['Buy glass bangles', 40, 0, 'A dozen glass bangles, packed in newspaper.'], ['Eat a samosa', 10, 25, 'Hot samosa with green chutney. Health up.'], ['Buy a cotton gamcha', 60, 0, 'A checked gamcha. Good for the sun.'], ['Buy a red chunri', 50, 0, 'A red chunri with gold thread for Sankata Devi.']];
  DIN.spots(spot, eat, { heal, once }); CH.spots(spot); JG.spots(spot, eat, { buy, heal, facing }); NZ.spots(spot, eat, { heal }); MH.spots(spot, eat, { heal }); KA.spots(spot, eat, { heal }); DG.spots(spot, eat, { heal }); NL.spots(spot, eat, { heal, once }); PU.spots(spot, eat); AP.spots(spot, eat); UT.spots(spot, eat, { heal, once }); PT.spots(spot, eat, { heal, pay, once }); BH.spots(spot, eat, { heal, facing, pay, once, loaded }); NA.spots(spot, eat, { heal, facing, pay, once }); MD.spots(spot, eat, { heal, facing, pay, once }); VB.spots(spot, eat, { heal, facing, pay, once, loaded }); SD.spots(spot, eat, { heal, facing, pay, once }); SK.spots(spot, eat, { heal, facing, pay, once }); BZ.spots(spot, eat, { heal, facing, pay, once, loaded }); AD.spots(spot, eat, { heal, facing, pay, once, loaded }); GL.spots(spot, eat, { heal, facing, pay, once, loaded }); BS.spots(spot, eat, { buy, heal, facing, pay, once, loaded, setLoad }); DH.spots(spot, eat, { heal, facing, pay, once }); MJ.spots(spot, eat, { heal }); ML.spots(spot, eat, { buy, heal, timing, pay, once }); PK.spots(spot, { heal });
  eat({ ...mandiFront('canteen', 1.6, 1.2), r: 2.4, y: .3, look: mandiFront('canteen', 0, 0).h + Math.PI }, 'Eat puri sabzi at the mandi canteen', 40, 60, 'Hot puri, potato curry and a green chilli. Health up.');
  for (const q of W.stalls) { const [t, c, h, m] = WARES[q.k]; eat({ x: q.x + Math.sin(q.th) * 1.2, z: q.z + Math.cos(q.th) * 1.2, r: 2.1, look: q.th + Math.PI }, t, c, h, m); }
  eat({ ...L('ashirwad', -5.9, 2), r: 2.2 }, 'Eat rasmalai', 40, 50, 'Cold rasmalai with pista. Health up.'); eat({ ...L('sabzi', -2.1, 2), r: 2 }, 'Eat aloo tikki', 30, 45, 'Aloo tikki with curd and chutney. Health up.');
  spot({ ...L('imli', 0, 4.1), r: 2.6, label: 'Rest under the tree', run() { act('rest', { at: 6, say: 'You rest in the shade of the old tree. Health up.', run() { heal(30); } }); } });
  const z = S().bazaar.road; spot({ x: z.x, z: z.z, r: 9, when: () => !!state.goods, label: () => `Sell your ${state.goods.n}`, run: sell });
  spot({ ...L('ragghu', -16.6, 21.5), r: 2.4, y: 2.15, label: 'Pray to Hanuman ji', run() { pray(S().ragghu.h + Math.PI, 'Jai Bajrangbali. You feel at peace.'); } });
  spot({ ...L('ragghu', -11.25, -22.6), r: 1.9, y: 2.4, label: 'Offer flowers to Radha Krishna', run() { pray(S().ragghu.h + Math.PI, 'Radhe Radhe. You feel at peace.', 'flowers'); } });
}
const AWAKE = /basera|hosp|aspatal|trauma|emerg|station|steshan|platform|adda|bus|police|kotwali|thana|chowki|jail|nurs/i;
export function tick(dt) {
  DIN.tick(dt); CHH.tick(dt); JG.tick(dt, crews.gic); PT.tick(dt); ML.tick(dt, crews.mela); PK.tick(dt, crews.gandhi); const p = P(); for (const k in CREW) { if (!S()[k]) continue; const d = dist(S()[k], p), R = k === 'mandi' ? 190 : 125; const off = CREW[k].when ? !CREW[k].when() : (G.clock > 22.6 || G.clock < 5.3) && !AWAKE.test(k); /* late at night only the hospital, the station, the buses and the police are awake */ if (d < R && !crews[k] && !G.title && !off) crews[k] = CREW[k]().map(o => makePed(o.x, o.z, o.h, { keep: true, safe: true, crowd: true, ...o })); else if (crews[k] && (d > R + 40 || off && !crews[k].some(q => dist(q, p) < 45))) { for (const q of crews[k]) q.gone = true; crews[k] = null; } }
  G.calm = p.y < -10 ? 'Not in here' : inside('bosco', -40, 33, -111, 48) && Math.abs(p.y) < 20 ? 'Not inside the school' : null; if (state.assembly > 0) state.assembly -= dt; if (game) { if (G.over || p.car) { game = null; G.freeze = false; G.meter = null; ball.visible = false; } else game.tick(dt); }
  if (load && (p.car || G.over || p.down > 0 || p.y < -10)) { load = null; p.carry = 0; p.move = null; say('You dropped the sack'); }
}
