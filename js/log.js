// Log: what ordinary people in the street are up to. Everyone who walks has errands: a shop front, the other side of the road, somebody they know, a rickshaw.
// Short varied actions rather than long ones, since nobody watches a passer-by for more than a few seconds. Tempers differ, and people remember for a while what you did.
import { G, makePed, fwd } from './sim.js';
import { W, nearestRoad, solidAt, pushOut, along } from './world.js';
import { keeperAt } from './khuli.js';
import { hash, clamp, dist, angDiff, rand, pick } from './util.js';
const sfx = (n, at, v = 1) => { const d = dist(at, G.player); if (d < 60) G.hooks.sfx(n, v * (1 - d / 65)); };
const P = () => G.player, turn = (p, h, dt, k = 7) => { p.h += angDiff(p.h, h) * Math.min(1, k * dt); }, to = (p, o) => Math.atan2(o.x - p.x, o.z - p.z);
/** share of the usual crowd that is out at this hour */
export const flow = h => h < 5 ? .2 : h < 7 ? .55 : h < 10 ? 1 : h < 16 ? .85 : h < 20.5 ? 1.25 : h < 22.5 ? .6 : .25;

/* ---------- who they are ---------- */
export const KID = (i = Math.random()) => ({ kind: i < .5 ? 0 : 1, av: i < .5 ? 'boy' : i < .8 ? 'grl' : 'gir', shirt: pick(['#e8e4da', '#7fb0b8', '#d95a8a', '#5b8a4a', '#8a2f3a', '#2f74b8', '#e0a63a']), pant: pick(['#2b3442', '#33405a', '#4a4038']), skin: pick(['#a8714a', '#8d5a38', '#c08a60']), size: rand(.72, .92), hat: 0 });
const woman = l => l.kind === 1;
/** temper, pace, and what somebody has in their hands */
export function person(p) {
  const r = Math.random(), old = p.look.kind === 2 && Math.random() < .3; p.temper = r < .3 ? 'cross' : r < .55 ? 'timid' : r < .75 ? 'curious' : 'calm'; p.next1 = G.t + rand(2, 22); p.spd = old ? rand(.7, .9) : Math.random() < .15 ? rand(1.7, 2.1) : rand(1.05, 1.5);
  const c = Math.random(); p.base = old && c < .6 ? 'lathi' : c < .3 ? 'thaila' : c < .4 ? 'panni' : c < .46 && p.look.kind ? 'potli' : c < .54 ? 'phonewalk' : null; p.move = p.base ? { k: p.base, o: Math.random() } : null; return p;
}
/** friends, a couple, a mother and her child: they keep beside the one who leads */
export function company(p) {
  const r = Math.random(), add = (look, off, spd) => { const q = makePed(p.x + Math.random() * .5, p.z + .6, p.h, { look, y: p.y, st: 'with', lead: p, off, spd }); q.temper = pick(['calm', 'timid', 'curious']); q.base = Math.random() < .25 && !look.av ? pick(['thaila', 'panni']) : null; q.move = q.base ? { k: q.base } : null; (p.with ||= []).push(q); return q; };
  const like = k => { for (let i = 0; i < 12; i++) { const q = makePed(0, 0, 0); G.peds.pop(); if (k(q.look)) return q.look; } return p.look; };
  if (r < .4) { add(like(l => woman(l) === woman(p.look)), .66, p.spd); if (Math.random() < .25) { add(like(l => woman(l) === woman(p.look)), 1.3, p.spd); } } else if (r < .7) { add(KID(), .5, p.spd); p.spd = Math.min(p.spd, 1.1); if (Math.random() < .35) add(like(l => woman(l) !== woman(p.look)), -.66, p.spd); } else add(like(l => woman(l) !== woman(p.look)), .7, p.spd);
  return p.with.length;
}

/* ---------- shop fronts near the player ---------- */
let near = [], nearT = -9;
function fronts() { if (G.t - nearT > 2 || G.t < nearT) { nearT = G.t; near = []; const Q = P(); for (const c of W.chunks.values()) if (c.fronts) for (const f of c.fronts) if (Math.abs(f.x - Q.x) < 95 && Math.abs(f.z - Q.z) < 95) near.push(f); } return near; }
const stand = f => { if (f.bad === undefined) { f.sx = f.x + Math.sin(f.h) * .85; f.sz = f.z + Math.cos(f.h) * .85; f.bad = !!solidAt(f.sx, f.sz, .5, .28); } return !f.bad; };
export const shops = () => fronts();
export const market = () => fronts().length;
/** somebody already busy at a shop, for filling a street */
export function customer(rnd) { const L = fronts(); if (!L.length) return null; for (let k = 0; k < 6; k++) { const f = pick(L), d = dist({ x: f.x, z: f.z }, P()); if (d < (rnd ? 5 : 16) || d > 78 || !stand(f) || G.peds.some(q => Math.abs(q.x - f.sx) < .9 && Math.abs(q.z - f.sz) < .9)) continue; const n = nearestRoad(f.sx, f.sz, 0, 14, 0); if (!n) continue; const side = Math.sign((f.sx - n.x) * Math.cos(n.h) - (f.sz - n.z) * Math.sin(n.h)) || 1; return { f, n, side }; } return null; }
/** Hospital Road: the families of the sick outside the pharmacies, on their feet in twos and threes or sitting on the kerb. How many are put there; 0 when no place was found */
export function waiting(rnd, inView) {
  const L = fronts(); for (let k = 0; k < 6 && L.length; k++) { const f = pick(L), d = dist(f, P()); if (d < (rnd ? 4 : 30) || d > 60) continue; const sx = Math.cos(f.h), sz = -Math.sin(f.h), out = rand(1.5, 2.6), u = rand(-1.6, 1.6), x = f.x + Math.sin(f.h) * out + sx * u, z = f.z + Math.cos(f.h) * out + sz * u, m = nearestRoad(x, z, 1, 16, 0);
    if (!m || m.e.lined !== 4 || m.d < m.e.w / 2 + .3 || solidAt(x, z, .5, .3) || G.peds.some(q => Math.abs(q.x - x) < 1.3 && Math.abs(q.z - z) < 1.3) || !rnd && dist({ x, z }, P()) < 38 && inView({ x, z })) continue;
    const r = Math.random(), a = makePed(x, z, f.h + rand(-.6, .6), { y: 0 }); a.temper = 'calm'; if (r < .3) { a.sit = true; } else if (r < .45) { a.act = 'phone'; } else loiter(a); let n = 1;
    for (const s of [-1, 1]) { const X = x + sx * s * .85, Z = z + sz * s * .85; if (Math.random() < .35 || solidAt(X, Z, .5, .25)) continue; const q = makePed(X, Z, a.sit ? f.h + rand(-.3, .3) : to({ x: X, z: Z }, a), { y: 0 }); q.temper = 'calm'; if (a.sit) q.sit = Math.random() < .7; else if (n === 1 && a.act !== 'phone') { a.act = q.act = 'talk'; a.move = null; a.h = to(a, q); } else loiter(q); n++; }
    return n; } return 0;
}
export const shopping = (p, f) => { p.st = 'life'; p.er = { k: 'shop', f, x: f.sx, z: f.sz, s: 0, t: 0, n: rand(5, 13) }; };

/** a spot on a road with shops, so that the crowd is where the shops are; and at a crossing most people keep to the street with the shops */
export function shopRoad(warp) { const L = fronts(); for (let k = 0; k < 5; k++) { const f = pick(L), d = dist(f, P()); if (d < (warp ? 5 : 18) || d > 75) continue; const n = nearestRoad(f.x + Math.sin(f.h) * 2, f.z + Math.cos(f.h) * 2, 0, 14, 0); if (n && !n.e.deck) return n; } return null; }
export function onward(p, L) { if (L.length > 1) { const M = L.filter(e => e !== p.e), w = Math.max(...M.map(e => e.w)); if (Math.random() < .65) return pick(M.filter(e => e.w >= w - .5)); return pick(M); } return L[0]; }
/** go round whoever stands in the way, the player included: metres to step aside, to the right of the road's direction */
export function around(p, a, dt) {
  if ((p.avT = (p.avT || 0) - dt) <= 0) { p.avT = .2 + Math.random() * .1; p.av1 = 0; const sx = Math.cos(a.h), sz = -Math.sin(a.h), fx = Math.sin(a.h) * p.dir, fz = Math.cos(a.h) * p.dir; let best = 3.4; const see = (o, r) => { if (o === p || Math.abs((o.y || 0) - p.y) > 1) return; const dx = o.x - p.x, dz = o.z - p.z, f = dx * fx + dz * fz, l = dx * sx + dz * sz + (p.av || 0); if (f < .1 || f > best || Math.abs(l) > r) return; best = f; const g = Math.abs(l) < .08 ? -p.side : -Math.sign(l); p.av1 = g * Math.min(1.1, r + .1 - Math.abs(l)); p.av2 = -g * (r + .1 + Math.abs(l)); if (Math.random() < .3) look(p, o); }; if (!P().car) see(P(), .98); for (const o of G.near || []) if (o.lead !== p && (o.st !== 'walk' || o.dir !== p.dir || o.e !== p.e || o.spd < p.spd - .25)) see(o, .62); if (p.av1 && solidAt(p.x + sx * p.av1 + fx, p.z + sz * p.av1 + fz, p.y + .5, .25)) p.av1 = p.av2; }
  p.av ??= 0; return p.av += clamp(p.av1 - p.av, -1.1 * dt, 1.1 * dt);
}
/** turn the head towards something for a moment */
const look = (p, o, s = 1.4) => { p.eye = o; p.eyeT = G.t + s; };
/** in the bazaar people walk in the road itself and draw to the side when something comes */
export function lane(p, dt) { if (p.in0 === undefined) p.in0 = Math.random() < .55 ? rand(.3, .85) : 1; if ((p.laneT = (p.laneT || 0) - dt) <= 0) { p.laneT = .35; p.in1 = 1; if (p.in0 < 1 && !p.e.walk && !p.e.deck && p.e.w < 11 && fronts().length > 10) { let come = false; for (const v of G.vehicles) { const s = Math.hypot(v.vx, v.vz), dx = p.x - v.x, dz = p.z - v.z; if (s > 1 && Math.abs(dx) < 22 && Math.abs(dz) < 22 && dx * v.vx + dz * v.vz > -s * 2 && Math.hypot(dx, dz) < 6 + s * 1.6) { come = true; look(p, v); break; } } if (!come) p.in1 = p.in0; } } const g = (p.in1 - (p.in ??= 1)); return p.in += clamp(g, -.12 * dt, .45 * dt); }

/* ---------- shopkeepers ---------- */
const KEEP = new Map(), HAIR = ['#efe9da', '#7fa0b8', '#c9b48c', '#8a3a3a', '#4a6a5a', '#d8c9a4', '#5a5f7a']; let keepT = 0;
/** the shops nearest to the player have somebody behind the counter; the same shop always has the same person */
function keepers(dt) {
  if ((keepT -= dt) > 0 && !G.warp) { for (const [f, p] of KEEP) if (dist(p, P()) < 14) { const c = p.cust; p.act = c && c.er?.k === 'shop' && c.er.f === f ? 'talk' : null; } return; } keepT = .8;
  const Q = P(), late = G.clock > 22 || G.clock < 6, most = G.lowEnd ? 3 : 7, L = late || W.room ? [] : fronts().filter(f => f.room && dist(f, Q) < 34).sort((a, b) => dist(a, Q) - dist(b, Q)).slice(0, most);
  for (const [f, p] of KEEP) if (p.gone || !G.peds.includes(p) || !L.includes(f) && (dist(f, Q) > 44 || late || KEEP.size > most + 3)) { p.gone = true; KEEP.delete(f); }
  for (const f of L) { if (KEEP.has(f)) continue; const [u, v] = keeperAt(f.room), c = Math.cos(f.h), s = Math.sin(f.h), h = f.room.n, sari = hash(h + 2) < (['barber', 'repair', 'cycle', 'hardware'].includes(f.room.type) ? 0 : .16), p = makePed(f.x + u * c + v * s, f.z - u * s + v * c, f.h, { y: .2, keep: true, safe: true }); for (let i = 0; i < 12 && (p.look.kind === 1) !== sari; i++) { const q = makePed(0, 0, 0); G.peds.pop(); p.look = q.look; } if (p.look.kind !== 1 && !p.look.av) p.look = { ...p.look, shirt: HAIR[hash(h) * 7 | 0] }; KEEP.set(f, p); }
  for (const [f, p] of KEEP) p.cust = G.peds.find(q => q.er?.k === 'shop' && q.er.f === f);
}
/* ---------- errands ---------- */
const DO = ['examine', 'talk1', 'buy', 'point', 'examine'];
const IDLE = [['read', 11], ['phonewalk', 0], ['tea', 13], ['eat', 12], ['film', 0], [null, 0], [null, 0], ['wait', 0]];
/** something to do for those who only stand about */
export function loiter(p) { const [k, every] = pick(IDLE); p.temper = pick(['cross', 'timid', 'curious', 'calm']); if (k) p.move = { k, every: every || undefined, o: rand(0, 9) }; return p; }
function end(p) { const e = p.er; p.er = null; p.move = p.base ? { k: p.base, o: Math.random() } : null; p.act = null; p.next1 = G.t + rand(9, 30); if (!p.e) { const n = nearestRoad(p.x, p.z, 0, 60, p.y); if (!n) { p.st = 'idle'; return; } Object.assign(p, { e: n.e, s: n.s, side: Math.sign((p.x - n.x) * Math.cos(n.h) - (p.z - n.z) * Math.sin(n.h)) || 1, dir: Math.random() < .5 ? 1 : -1 }); } p.st = p.e ? 'walk' : 'idle'; return e; }
/** walk to a point; true when there. Gives up when something is in the way */
function go(p, x, z, sp, dt) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), e = p.er; if (d < .18) return true; turn(p, Math.atan2(dx, dz), dt, 8); const m = Math.min(d, sp * dt), x0 = p.x, z0 = p.z; p.x += dx / d * m; p.z += dz / d * m; pushOut(p, .28, p.y); const got = Math.hypot(p.x - x0, p.z - z0); e.stuck = (e.stuck || 0) + (got < m * .4 ? dt : -dt * .5); if (e.stuck > 1.2) e.lost = true; p.v1 = sp; return false; }
const say = (p, L) => { if (dist(p, P()) < 9 && G.t > (G.sayT || 0)) { G.sayT = G.t + 7; G.hooks.toast(pick(L)); } };
const SCOLD = ['"Andhe ho kya? Dekh ke chalao!"', '"Gaadi hai ya hawai jahaz?"', '"Sadak tumhare baap ki hai kya?"', '"Aaram se bhai, bachche hain yahan!"'], FEAR = ['"Wahi hai! Door raho!"', '"Bhaago, phir aa gaya!"'], HELLO = ['"Namaste bhaiya!"', '"Ram Ram!"', '"Aur, sab badhiya?"', '"Adaab, janab!"'];
const RUN = {
  shop(p, e, dt) { // up to the counter, look, ask, pay, and off again with a bag
    if (!e.s) { if (go(p, e.x, e.z, p.spd, dt)) { e.s = 1; e.t = 0; } if (e.lost) return end(p), 0; return p.v1; } e.t += dt; turn(p, e.f.h + Math.PI, dt); if (!e.m || e.t > e.m) { if (e.m && e.t > e.n) { if (e.paid && !p.base && Math.random() < .8) p.base = pick(['panni', 'panni', 'thaila']); end(p); return 0; } let k = pick(DO); if (e.paid && k === 'buy') k = 'talk1'; if (k === 'buy') e.paid = true; p.move = { k, t: undefined, o: 0 }; p.move.t = 0; e.m = e.t + ({ buy: 5.4, talk1: 4, point: 2.4 }[k] || rand(3, 5)); } p.move && (p.move.t = (p.move.t || 0) + dt); return 0; },
  cross(p, e, dt) { // wait at the edge, look both ways, hold up a palm and walk
    if (!e.s) { turn(p, to(p, e), dt); if (!p.move || p.move.k !== 'lookroad') p.move = { k: 'lookroad', t: 0 }; p.move.t = (p.move.t || 0) + dt; e.t += dt; const busy = G.vehicles.some(v => { const s = Math.hypot(v.vx, v.vz); if (s < 1.5) return false; const mx = (p.x + e.x) / 2, mz = (p.z + e.z) / 2, d = Math.hypot(v.x - mx, v.z - mz); return d < 5 + s * 2.2 && (mx - v.x) * v.vx + (mz - v.z) * v.vz > 0; }); if (e.t > 1.8 && (!busy || e.t > 5 + (p.temper === 'timid' ? 4 : 0) && !P().car)) { e.s = 1; p.move = Math.random() < .55 || busy ? { k: 'palm' } : p.base ? { k: p.base } : null; } if (e.t > 16) end(p); return 0; }
    if (go(p, e.x, e.z, Math.max(1.5, p.spd * 1.2) * (e.hurry ? 1.9 : 1), dt)) { p.side = -p.side; end(p); return 0; } if (e.lost) { end(p); return 0; } return p.v1; },
  meet(p, e, dt) { // folded hands, a chat, a wave
    const q = e.q; e.t += dt; if (!q || q.gone || q.st !== 'life' || q.er?.q !== p) return end(p), 0; const d = dist(p, q); if (d > 1.15 && e.t < 3) { p.v1 = 0; go(p, q.x, q.z, .8, dt); return .8; } turn(p, to(p, q), dt); if (e.t < 2.9) { if (p.move?.k !== 'namaste') p.move = { k: 'namaste', t: 0 }; p.move.t = (p.move.t || 0) + dt; } else if (e.t < e.n) { p.move = null; p.act = 'talk'; } else if (e.t < e.n + 1.4) { p.act = null; if (p.move?.k !== 'wave') p.move = { k: 'wave', t: 0 }; p.move.t = (p.move.t || 0) + dt; } else end(p); return 0; },
  stop(p, e, dt) { // a call, a shoelace, a wiped forehead
    e.t += dt; if (!p.move || p.move.k !== e.m) p.move = e.m ? { k: e.m, t: 0 } : null; if (p.move) p.move.t = (p.move.t || 0) + dt; if (e.face !== undefined) turn(p, e.face, dt); if (e.t > e.n) end(p); return 0; },
  hail(p, e, dt) { // arm out for an auto or an e-rickshaw, and climb in when one stops
    e.t += dt; const v = e.v; if (v) { if (v.dead || v.pax || v.driver !== 'npc' || e.t > 24) { v.stopT = 0; end(p); return 0; } if (Math.abs(v.f) > .5) { turn(p, to(p, v), dt); v.stopT = Math.max(v.stopT || 0, 2.5); return 0; } v.stopT = Math.max(v.stopT || 0, 1); p.move = null; const [fx, fz] = fwd(v.h), a = Math.sign((p.x - v.x) * fz - (p.z - v.z) * fx) || 1, w = v.T.wid / 2 + .42, x = v.x + fz * a * w - fx * .5, z = v.z - fx * a * w - fz * .5; if (dist(p, { x, z }) < .6) { if (v.stand && v.T.seats && (v.co?.length || 0) < 2) (v.co ||= []).push(p.look); /* the driver waits until the benches fill */ else v.pax = p.look; v.stopT = .9; p.gone = true; return 0; } go(p, x, z, 1.9, dt); if (e.lost) { v.stopT = 0; end(p); } return 1.9; }
    if (p.move?.k !== 'hail') p.move = { k: 'hail', o: 0 }; let b = null, bd = 26; for (const q of G.vehicles) if (q.T.taxi && q.driver === 'npc' && !q.pax && !(q.stopT > 0)) { const d = dist(q, p), [fx, fz] = fwd(q.h); if (d < bd && (p.x - q.x) * fx + (p.z - q.z) * fz > 1) { bd = d; b = q; } } if (b) { turn(p, to(p, b), dt); if (bd < 5 + b.f * 1.1) { e.v = b; b.stopT = 3; } } else turn(p, e.face, dt); if (e.t > 15) end(p); return 0; },
  scold(p, e, dt) { e.t += dt; const o = P().car || P(); turn(p, to(p, o), dt, 9); if (!p.move || p.move.k !== e.m) { p.move = { k: e.m, t: 0 }; if (e.m === 'scold') { sfx('shout', p, .5); say(p, SCOLD); } } p.move.t = (p.move.t || 0) + dt; if (e.t > e.n) end(p); return 0; },
};
export function step(p, dt) { const e = p.er; if (!e || !RUN[e.k]) { end(p); return 0; } p.v1 = 0; if (p.with) p.with = p.with.filter(q => !q.gone); return RUN[e.k](p, e, dt) || 0; }
/** beside the one who leads; on their own when that one is gone */
export function beside(p, dt) {
  const q = p.lead; if (!q || q.gone || q.st === 'down' || q.st === 'flee' || dist(p, q) > 14) { p.lead = null; p.e = null; if (q?.st === 'flee') { p.st = 'flee'; p.t = q.t; p.h = q.h + rand(-.3, .3); return 0; } p.er = {}; end(p); return 0; }
  const busy = q.st === 'life', h = q.h, away = q.e?.walk ? 1 : -(q.side || 1) * (q.dir || 1), o = p.off * (busy ? 1.15 : 1) * away, x = q.x + Math.cos(h) * o - Math.sin(h) * .12, z = q.z - Math.sin(h) * o - Math.cos(h) * .12, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz);
  if (d < (busy ? .35 : .06)) { turn(p, busy && q.er?.k === 'meet' && q.er.q ? to(p, q.er.q) : h, dt); return q.st === 'walk' ? q.spd : 0; } const sp = clamp(d * 2.6, .35, (q.st === 'walk' ? q.spd : 1.4) * 1.7); turn(p, d > .5 ? Math.atan2(dx, dz) : h, dt); const m = Math.min(d, sp * dt); p.x += dx / d * m; p.z += dz / d * m; pushOut(p, .26, p.y); return sp;
}
const free = (p, x, z) => { for (let i = 1; i < 8; i++) if (solidAt(p.x + (x - p.x) * i / 8, p.z + (z - p.z) * i / 8, p.y + .5, .3)) return false; return true; };
const start = (p, er) => { p.st = 'life'; p.er = { t: 0, s: 0, ...er }; };
/** in the middle of a crossing nobody stops to chat, tie a shoe or wave for a rickshaw */
const amid = p => { const e = p.e; if (!e || e.walk) return false; const n = p.s < e.len / 2 ? e.u : e.v; return Math.min(p.s, e.len - p.s) < 9 && W.adj[n].length > 2; };
/** what comes to mind while walking */
function idea(p) {
  if (amid(p)) { p.next1 = G.t + 2; return; }
  const e = p.e, r = Math.random(), a = along(e, p.s); p.next1 = G.t + rand(4, 12); if (e.deck || p.y > .3) return;
  if (r < .5) { const L = fronts().filter(f => Math.abs(f.x - p.x) < 9 && Math.abs(f.z - p.z) < 9 && dist(f, p) < 8 && Math.cos(angDiff(to(p, f), f.h + Math.PI)) > -.1 && stand(f) && free(p, f.sx, f.sz)); if (L.length) { const f = pick(L); if (!G.peds.some(q => q !== p && Math.abs(q.x - f.sx) < .7 && Math.abs(q.z - f.sz) < .7)) return shopping(p, f); } }
  if (r < .72 && !e.walk && e.w > 4.5 && e.w < 16) { const o = (e.w / 2 + .3) * -p.side, x = a.x + Math.cos(a.h) * o, z = a.z - Math.sin(a.h) * o; if (free(p, x, z)) return start(p, { k: 'cross', x, z }); }
  const road = a.h + (p.side > 0 ? -1 : 1) * Math.PI / 2; if (r < .8 && !p.with && !e.walk && e.w > 5 && !p.look.av) return start(p, { k: 'hail', face: road + .6 * p.dir });
  if (r > .9 && !p.with) { const m = pick(['tie', 'wipe', 'film', 'phonewalk']); return start(p, { k: 'stop', m, n: { tie: 3.4, wipe: 2.4 }[m] || rand(4, 8), face: m === 'film' ? road : undefined }); }
}
let slowT = 0;
export function tick(dt) { keepers(dt);
  const Q = P(), car = Q.car, sp = car ? Math.hypot(car.vx, car.vz) : 0; slowT -= dt; const now = slowT <= 0; if (now) slowT = .3;
  for (const p of G.near || []) {
    if (p.role || p.keep || p.crowd || p.script || p.gone || p.st === 'down' || p.stag > 0) continue; const d = dist(p, Q);
    if (p.st === 'walk' && p.next1 && G.t > p.next1) idea(p);
    if (!now || Math.abs((p.y || 0) - Q.y) > 1.5) continue;
    if (d < 13 && (sp > 11 || !car && Q.sp > 5.5) && !(p.eyeT > G.t) && Math.random() < .6) look(p, car || Q, rand(.8, 2)); else if (!(p.eyeT > G.t) && Math.random() < .035) { const o = pick(G.near); if (o !== p && dist(o, p) < 9) look(p, o, rand(.8, 2.2)); } // heads turn: to somebody running, a fast car, or just each other
    if (p.saw && G.t - p.saw < 150 && d < 6.5 && !car && ['walk', 'idle', 'life', 'with'].includes(p.st)) { p.saw = 0; if (p.temper === 'timid' || p.look.av) { p.er = null; p.act = null; p.st = 'flee'; p.t = rand(3, 5); p.h = to(Q, p); say(p, FEAR); } else if (p.temper === 'curious') start(p, { k: 'scold', m: 'film', n: 6 }); else if (p.temper === 'cross') start(p, { k: 'scold', m: 'scold', n: 3 }); continue; }
    if (car && sp > 13 && d < 5.5 && p.st === 'walk' && p.temper === 'cross' && G.t > (G.fistT || 0) && Math.random() < .35) { G.fistT = G.t + 6; start(p, { k: 'scold', m: 'scold', n: 2.6 }); continue; }
    if (!car && d < 1.15 && !p.sit && G.t > (p.metT || 0) && Q.sp < 1) { p.nearT = (p.nearT || 0) + .3; if (p.nearT > 1.8 && ['idle', 'life', 'walk'].includes(p.st) && p.er?.k !== 'cross') { p.nearT = 0; p.metT = G.t + 45; if (p.st === 'idle') p.e = null; if (p.temper === 'cross') { start(p, { k: 'scold', m: 'shoo', n: 2.4 }); say(p, ['"Kya hai? Kuch chahiye?"', '"Thoda door, bhai."']); } else if (p.temper === 'timid') { p.st = 'dodge'; p.back = 'walk'; p.t = .3; p.h = to(Q, p); p.dx = Math.sin(p.h) * .4; p.dz = Math.cos(p.h) * .4; if (!p.e) p.back = 'idle'; } else { start(p, { k: 'scold', m: 'namaste', n: 2.7 }); say(p, HELLO); } } } else p.nearT = 0;
    if (p.st === 'walk' && !p.with && G.t > (p.metQ || 0) && d < 45 && !amid(p)) for (const q of G.near) { if (q === p || q.st !== 'walk' || q.with || q.e !== p.e || q.side !== p.side || q.dir === p.dir || q.look.av || p.look.av || G.t < (q.metQ || 0)) continue; const k = dist(p, q); if (k > 3.2 || k < .8) continue; p.metQ = q.metQ = G.t + 60; if (Math.random() < .4) { const n = rand(6, 13); start(p, { k: 'meet', q, n }); start(q, { k: 'meet', q: p, n }); } break; }
  }
  if (now && Math.random() < .04) for (const v of G.vehicles) if (v.T.taxi && v.driver === 'npc' && (v.pax || v.co?.length) && v.f > 2 && !(v.stopT > 0) && v.y < .3 && dist(v, Q) < 60) { v.pax ||= v.co.pop(); v.stopT = 4; v.drop = true; break; }
  for (const v of G.vehicles) if (v.drop && Math.abs(v.f) < .4) { v.drop = false; if (v.pax && v.e) { const [fx, fz] = fwd(v.h), w = v.T.wid / 2 + .5, x = v.x - fz * w, z = v.z + fx * w; if (!solidAt(x, z, .5, .3)) { const p = person(makePed(x, z, v.h - Math.PI / 2, { look: v.pax, y: v.y })); v.pax = null; Object.assign(p, { st: 'walk', e: v.e, s: v.s, dir: v.dir, side: v.dir, next1: G.t + 5 }); } } }
}
/** somebody who had to jump aside for the player */
export function after(p) { if (p.role || p.keep || p.crowd || p.look.av || Math.random() > (p.temper === 'cross' ? .9 : .15)) return; if (p.st === 'life') p.er = null; if (p.st === 'idle') p.e = null; if (p.st === 'with') return; start(p, { k: 'scold', m: 'scold', n: 2.8 }); }
export const seen = at => { for (const p of G.peds) if (!p.role && dist(p, at) < 34) p.saw = G.t; };
export const hurry = () => { const Q = P(); for (const p of G.near || []) if (p.er?.k === 'cross' && dist(p, Q) < 16) p.er.hurry = true; };
