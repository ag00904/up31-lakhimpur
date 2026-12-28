// Awaaz: what the street sounds like. Everything is made here from oscillators and noise, no recordings. Engines of the vehicles around you, their horns (two-wheelers, e-rickshaws, cars and the
// pressure horns of lorries and buses, about which the paper wrote again in December 2026), the murmur of a market, sparrows and crows by day and crickets at night, temple bells at the hours of the
// aarti, radios, hammers and frying pans in the shops, a fire that crackles, and your own steps. No call to prayer and no hymns are imitated: only bells.
import { G } from './sim.js';
import { W, nearestRoad } from './world.js';
import { shops } from './log.js';
import { fires } from './mausam.js';
import { clamp, hash, dist } from './util.js';
let A = null, bus, damp, buf, slots = [], voices = [], cricket, fry, rumble, radio, stepD = 0, foot = 1, next = {}, lastT = 0, bells = null; export const count = {};
const WORSHIP = /^(mandir|ragghu|sankatmochan|bhuiya|hanuman|hanumat|jangali|mudia|durga|sai|marwari|koopnath|shivgali|krishna|deveshwar|gopeshwar|gayatri2?|shyam|janki|shivala2|sheetla|manka|balaji|veerbaba|iskcon)$/;
const R = Math.random, pick = L => L[R() * L.length | 0];
const gainOf = (v = 0) => { const g = A.createGain(); g.gain.value = v; return g; }, filt = (t, f, q = .7) => { const b = A.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = q; return b; }, pan = () => A.createStereoPanner ? A.createStereoPanner() : gainOf(1);
const osc = (t, f) => { const o = A.createOscillator(); o.type = t; o.frequency.value = f; o.start(); return o; }, hiss = () => { const n = A.createBufferSource(); n.buffer = buf; n.loop = true; n.start(0, R()); return n; };
export function start(ctx, out, noise) {
  A = ctx; buf = noise; bus = gainOf(1); damp = filt('lowpass', 9000, .3); bus.connect(damp).connect(out);
  slots = Array.from({ length: 4 }, () => { const o = osc('sawtooth', 60), o2 = osc('square', 30), n = hiss(), f = filt('lowpass', 300), nf = filt('bandpass', 900, .6), ng = gainOf(.0), g = gainOf(0), p = pan(), h = gainOf(.5); o.connect(f); o2.connect(h).connect(f); n.connect(nf).connect(ng).connect(g); f.connect(g).connect(p).connect(bus); return { o, o2, f, ng, g, p, v: null }; });
  voices = Array.from({ length: 5 }, (_, i) => { const o = osc('sawtooth', 110 + i * 34), g = gainOf(0), f1 = filt('bandpass', 500, 5), f2 = filt('bandpass', 1500, 7), k = gainOf(.6), p = pan(); o.connect(f1).connect(g); o.connect(f2).connect(k).connect(g); g.connect(p).connect(bus); if (p.pan) p.pan.value = i / 2 - 1; return { o, g, f1, f2, base: 105 + i * 31, t: 0 }; });
  { const o = osc('sine', 4350), o2 = osc('sine', 4720), m = gainOf(.5), l = osc('square', 27), lg = gainOf(.5), slow = osc('sine', .43), sg = gainOf(.35), g = gainOf(0), w = gainOf(.65); l.connect(lg).connect(m.gain); slow.connect(sg).connect(w.gain); o.connect(m); o2.connect(m); m.connect(w).connect(g).connect(bus); cricket = g; }
  const loop = (t, f, q) => { const g = gainOf(0), p = pan(); hiss().connect(filt(t, f, q)).connect(g).connect(p).connect(bus); return { g: g.gain, p }; }; { const g = gainOf(0), n = hiss(), b = filt('highpass', 3200, .5), p = pan(); n.connect(b).connect(g).connect(p).connect(bus); fry = { g: g.gain, p }; } { const g = gainOf(0), n = hiss(), b = filt('lowpass', 140, .6); n.connect(b).connect(g).connect(bus); rumble = g.gain; }
  { const g = gainOf(0), b = filt('bandpass', 1500, 1.1), p = pan(); g.connect(b).connect(p).connect(bus); radio = { in: g, g: g.gain, p, t: 0, n: 4 }; }
}
const set = (p, v, k = .08) => p.setTargetAtTime(v, A.currentTime, k);
/** loudness and side of something at x, z */
function place(x, z, near = 5, far = 70) { const P = G.player, dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz), y = G.cam.yaw, side = -(dx * Math.cos(y) - dz * Math.sin(y)) / (d + 3); return { d, v: d > far ? 0 : (near / (near + d)) ** 1.4 * (1 - d / far), s: clamp(side, -.85, .85) }; }
/** a short sound at a place: f gets the node to play into and the time */
function at(x, z, f, near, far, name) { const q = place(x, z, near, far); if (q.v < .004) return; const g = gainOf(q.v), p = pan(); if (p.pan) p.pan.value = q.s; g.connect(p).connect(bus); f(g, A.currentTime + .01, q.v); count[name] = (count[name] || 0) + 1; setTimeout(() => { g.disconnect(); p.disconnect(); }, 4000); }
const tone = (dst, t, type, f0, f1, d, v, a = .008) => { const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + Math.max(a, d * .75)); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(dst); o.start(t); o.stop(t + d + .02); };
const ring = (dst, t, f, d, v) => { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(dst); o.start(t); o.stop(t + d + .02); };
const burst = (dst, t, type, f, q, d, v) => { const n = A.createBufferSource(), b = filt(type, f, q), g = A.createGain(); n.buffer = buf; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); n.connect(b).connect(g).connect(dst); n.start(t, R() * .6); n.stop(t + d + .02); };
/* ---------- horns ---------- */
const horn = v => (dst, t) => {
  const T = v.T, k = hash(v.id || 1), two = (f, r, d, vol, type = 'square') => { const lp = filt('bandpass', f * 3.2, .8); lp.connect(dst); tone(lp, t, type, f, f * .995, d, vol); tone(lp, t, type, f * r, f * r * .995, d, vol); };
  if (T.wid > 2 && v.type !== 'tractor') { const lp = filt('bandpass', 1300, .6); lp.connect(dst); if (k < .5) { [0, 4, 7, 12, 7, 4].forEach((n, i) => tone(lp, t + i * .11, 'sawtooth', 392 * 2 ** (n / 12), 392 * 2 ** (n / 12), .12, .5)); } else for (const f of [233, 294, 370]) tone(lp, t, 'sawtooth', f, f * .985, .75, .42, .03); } // the pressure horn
  else if (v.type === 'erick') { const f = 900 + k * 260, n = 2 + (R() * 3 | 0); for (let i = 0; i < n; i++) { const lp = filt('bandpass', f * 1.6, 1.2); lp.connect(dst); tone(lp, t + i * .15, 'square', f, f * 1.01, .09, .32); } }
  else if (T.bike || T.taxi) { const f = 390 + k * 170, n = R() < .55 ? 2 : 1; for (let i = 0; i < n; i++) { const lp = filt('bandpass', f * 4, .9); lp.connect(dst); tone(lp, t + i * .19, 'square', f, f, i || n === 1 ? .22 : .1, .42); } }
  else two(370 + k * 70, 1.26, .2 + R() * .45, .34);
};
/* ---------- the rest ---------- */
const chirp = (dst, t) => { const n = 2 + R() * 5 | 0; for (let i = 0; i < n; i++) { const f = 3300 + R() * 1700; tone(dst, t + i * (.09 + R() * .06), 'sine', f, f * (R() < .5 ? .72 : 1.25), .05, .16, .006); } };
const caw = (dst, t) => { for (let i = 0; i < 2 + R() * 2; i++) { const b = filt('bandpass', 1350, 1.6), T = t + i * .42; b.connect(dst); tone(b, T, 'sawtooth', 560, 430, .27, .5, .03); burst(b, T, 'bandpass', 1500, 1, .24, .3); } };
const bell = (dst, t) => { const f = 900 + R() * 500; for (const [m, d, v] of [[1, 2.4, .3], [2.02, 1.5, .16], [2.97, .9, .1], [4.1, .5, .06]]) ring(dst, t, f * m, d, v); };
const clink = (dst, t) => { for (let i = 0, n = 2 + R() * 4 | 0; i < n; i++) { const f = 1900 + R() * 300; ring(dst, t + i * .31, f, .16, .2); ring(dst, t + i * .31, f * 1.51, .1, .12); burst(dst, t + i * .31, 'bandpass', 2600, 2, .03, .3); } };
const due = (k, dt, mean) => { next[k] = (next[k] ?? R() * mean) - dt; if (next[k] > 0) return false; next[k] = mean * (.35 + R() * 1.3); return true; };
const RAGA = [0, 2, 4, 7, 9, 12, 14, 16, 19];
export function tick(live) {
  if (!A) return; const now = A.currentTime, dt = Math.min(.2, now - lastT || .016); lastT = now; const P = G.player, on = live && !G.title && P; set(bus.gain, on ? W.room ? .3 : 1 : 0, .2); set(damp.frequency, W.room ? 700 : 9000 - 4500 * (W.fogK || 0), .3); if (!on) return;
  const c = G.clock, day = c > 5.6 && c < 18.6, busy = c > 8 && c < 21 ? 1 : c > 6 && c < 23 ? .5 : .15;
  // engines: the four loudest around you
  const L = G.vehicles.filter(v => v !== P.car && v.driver && !v.dead && Math.abs(v.x - P.x) < 48 && Math.abs(v.z - P.z) < 48).map(v => [dist(v, P) - (Math.hypot(v.vx, v.vz) > 1 ? 6 : 0) - (slots.some(s => s.v === v) ? 5 : 0), v]).sort((a, b) => a[0] - b[0]).slice(0, slots.length).map(a => a[1]);
  for (const s of slots) if (s.v && !L.includes(s.v)) { s.v = null; set(s.g.gain, 0, .12); } for (const v of L) if (!slots.some(s => s.v === v)) { const s = slots.find(s => !s.v); if (s) s.v = v; }
  for (const s of slots) { const v = s.v; if (!v) continue; const T = v.T, q = place(v.x, v.z, 4.5, 50), sp = Math.hypot(v.vx, v.vz), e = T.electric, b = e ? 170 : T.wid > 2 ? 34 : v.type === 'tractor' ? 25 : v.type === 'tempo' ? 31 : v.type === 'bullet' ? 38 : v.type === 'auto' ? 52 : T.bike ? 64 : 47, near = q.d > .5 ? ((v.x - P.x) * v.vx + (v.z - P.z) * v.vz) / q.d : 0, dop = 343 / (343 + near), r = (sp * .75) % 6 / 6, f = b * (1 + (sp > .6 ? .35 + r * .9 + sp * .03 : 0)) * dop * (e ? 1 + sp * .09 : 1); set(s.o.frequency, f, .06); set(s.o2.frequency, f * .5, .06); set(s.f.frequency, e ? 900 : 190 + sp * 28 + r * 160, .1); set(s.ng.gain, clamp(sp / 14, 0, 1) * (T.wid > 2 ? .8 : .45), .1); set(s.g.gain, q.v * (e ? sp > .5 ? .035 : 0 : T.wid > 2 || v.type === 'tractor' ? .5 : v.type === 'bullet' ? .42 : T.bike ? .24 : v.type === 'auto' ? .34 : .2), .07); if (s.p.pan) set(s.p.pan, q.s, .08); }
  // horns: when somebody is held up, and otherwise because everybody does
  for (const v of G.vehicles) if (v.horn > 0) { if (v.driver !== 'player' && now > (v.hornT || 0) && dist(v, P) < 75) { v.hornT = now + 1.6 + R() * 2.5; at(v.x, v.z, horn(v), 7, 80, 'horn'); } v.horn = 0; }
  if (due('horn', dt, 3.4 / busy)) { const M = G.vehicles.filter(v => v.driver && v !== P.car && Math.hypot(v.vx, v.vz) > 1.5 && dist(v, P) < 70); if (M.length) { const v = pick(M); at(v.x, v.z, horn(v), 7, 80, 'horn'); } }
  // people talking: five voices without words, as loud as there are people near
  let n = 0; for (const p of G.near || []) { const d = dist(p, P); if (d < 22) n += 1 - d / 24; } const crowd = clamp(n / 13, 0, 1); for (const v of voices) { if ((v.t -= dt) > 0) continue; v.t = .09 + R() * .16; const talk = R() < .25 + crowd * .5; set(v.g.gain, talk ? crowd * (.012 + R() * .034) : 0, .035); set(v.o.frequency, v.base * (.85 + R() * .45), .05); set(v.f1.frequency, pick([320, 480, 640, 760]), .03); set(v.f2.frequency, pick([950, 1300, 1750, 2150]), .03); }
  // birds and crickets
  const out = 1 - clamp((W.fogK || 0) * .5, 0, 1); if (day && due('chirp', dt, c < 9 || c > 16.5 ? 1.3 : 3.2)) { const a = R() * 7, d = 8 + R() * 20; at(P.x + Math.sin(a) * d, P.z + Math.cos(a) * d, chirp, 9, 60, 'chirp'); } if (day && due('caw', dt, 15)) { const a = R() * 7, d = 15 + R() * 30; at(P.x + Math.sin(a) * d, P.z + Math.cos(a) * d, caw, 7, 80, 'caw'); } set(cricket.gain, day ? 0 : .011 * (1 - crowd * .7) * out, .6); set(rumble, .035 + .06 * busy, .5);
  // temple bells at the hours of the aarti
  if (c > 5.5 && c < 8.2 || c > 18.3 && c < 20.3) { bells ||= Object.entries(W.sites).filter(([k]) => WORSHIP.test(k)).map(([, s]) => s).filter(s => s && s.x !== undefined); for (const [i, s] of bells.entries()) if (dist(s, P) < 130 && due('bell' + i, dt, 2.2)) at(s.x, s.z, bell, 16, 130, 'bell'); }
  // shops
  let fr = null, rp = null, rd = null, fd = 26, pd = 34, dd = 26; if (busy > .4) for (const f of shops()) { const k = f.room?.type; if (!k) continue; const d = dist(f, P), h = hash(f.x * 1.3 + f.z * 2.1); if ((k === 'sweets' || k === 'tea') && d < fd) { fd = d; fr = f; } if ((k === 'repair' || k === 'cycle') && d < pd) { pd = d; rp = f; } if ((k === 'tea' || k === 'barber' || k === 'electric' || h < .1) && h < .6 && d < dd) { dd = d; rd = f; } }
  if (fr) { const q = place(fr.x, fr.z, 3, 28); set(fry.g, q.v * (.035 + R() * .03), .06); if (fry.p.pan) set(fry.p.pan, q.s); } else set(fry.g, 0, .3); if (rp && busy === 1 && due('clink', dt, 4.5)) at(rp.x, rp.z, clink, 5, 40, 'clink');
  if (rd) { const q = place(rd.x, rd.z, 3.5, 28); set(radio.g, q.v * .55, .2); if (radio.p.pan) set(radio.p.pan, q.s); if (radio.t < now) radio.t = now + .05; while (radio.t < now + .25) { const t = radio.t, h = hash(rd.x); radio.n = clamp(radio.n + (R() * 5 | 0) - 2, 0, 8); const f = 330 * (1 + h * .3) * 2 ** (RAGA[radio.n] / 12); if (R() < .72) { tone(radio.in, t, 'sawtooth', f * .98, f, .2 + R() * .25, .16, .03); tone(radio.in, t, 'sine', f * 2, f * 2, .2, .08, .03); } radio.b = (radio.b || 0) + 1; if (radio.b % 2) burst(radio.in, t, 'bandpass', radio.b % 4 === 1 ? 420 : 1300, 2, .07, .5); radio.t += .22; } } else set(radio.g, 0, .3);
  for (const f of fires()) if (dist(f, P) < 14 && due('fire', dt, .16)) at(f.x, f.z, (dst, t) => burst(dst, t, 'highpass', 1800 + R() * 2500, .8, .012 + R() * .03, .5), 3, 16, 'fire');
  // your own steps
  if (!P.car && !W.room && (P.gnd ?? true) && !G.act) { const sp = P.sp || 0; stepD += sp * dt; const len = sp > 3 ? 1.15 : .74; if (sp > .4 && stepD > len) { stepD = 0; foot = -foot; const r = nearestRoad(P.x, P.z, 0, 12, 0), tar = r && r.d < r.e.w / 2, v = .05 + sp * .018, t = now + .005; count.step = (count.step || 0) + 1; burst(bus, t, 'lowpass', tar ? 420 : 300, .8, .07, v * 1.6); burst(bus, t + .012, 'bandpass', tar ? 2100 : 3400, .8, tar ? .03 : .075, v * (tar ? .35 : .6)); } }
}
