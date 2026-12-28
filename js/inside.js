// Going in and out of rooms, and what can be done in them.
import { W, roomMesh, shopAt } from './world.js';
import { G, PLAYER_LOOK, makePed, nearestCar } from './sim.js';
import { ROOM, Y, buildRoom } from './rooms.js';
import { signText, BY_SIGN, BY_USE } from './textures.js';
import { act } from './acts.js';
import { L, pay, buy, once, quiz, timing, extra } from './doing.js';
import { dist, pick, hash } from './util.js';
const P = () => G.player, say = t => G.hooks.toast(t), ask = (...a) => G.hooks.ask(...a), sfx = n => G.hooks.sfx(n), heal = n => { G.hp = Math.min(100, G.hp + n); };
const me = { bank: 0, gold: 0, paid: 0, look: null }, KEY = 'up31.me', keep = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch { } };
const wear = l => { P().look = { ...P().look, cast: undefined, lin: undefined, hat: 0, ...l }; };
/** over whatever is worn: [kind, colour], kept in the browser; null takes it off */
export const coat = c => { me.coat = c; const l = P().look, plain = { m17: 'm08', m10: 'm08' }[l.av]; P().look = { ...l, lin: undefined, coat: c, av: c ? plain || l.av : me.look?.av || (l.kind ? l.av : PLAYER_LOOK.av) }; keep(); };
const DOORS = [['hospital', 0, 2.6, 'ward', 'District hospital'], ['tulsi', .6, 3.4, 'ward', 'Tulsi Hospital'], ['kotwali', 0, 2.2, 'thana', 'Kotwali'], ['police', -13.4, -13.4, 'thana', 'Police line office'], ['church', 2.45, 7.2, 'nave', 'Christ Church'], ['church', -2.45, 7.2, 'nave', 'Christ Church'], ['gurudwara', 0, 2.6, 'darbar', 'Gurudwara Shri Guru Tegh Bahadur Sahib'], ['court', 0, 3.6, 'adalat', 'Civil Court'], ['hall', 0, 5.2, 'sabha', 'Memorial Hall'], ['hiralal', 0, 0.3, 'hotel', 'Hiralal Dharamshala'], ['mainbank', 0, 0.7, 'bank', 'Bank'], ['citycenter', 4.2, 7.8, 'mart', 'City Center'], ['citycenter', -4.2, 7.8, 'cafe', 'City Center food court'], ['melamart', -3.2, 13.8, 'mart', 'V-Mart, Mela Road'], ['melamart', 5.4, 13.8, 'klass', 'Coaching class, upstairs']];
let scene = null, doors = [], cur = null, crew = [], tray = false, given = 0, shop = null, shopT = 0; const built = {};
export function init(sc) {
  scene = sc; G.hooks.coat = coat; doors = DOORS.map(([k, x, z, kind, name]) => { const q = L(k, x, z); return { x: q.x, z: q.z, th: q.h, kind, name, r: 2 }; });
  try { Object.assign(me, JSON.parse(localStorage.getItem(KEY)) || {}); } catch { } if (me.look) wear(me.look); if (me.coat) coat(me.coat); extra.spots = near;
}
/** the landmark door or shop front within reach */
function door() {
  const p = P(); if (Math.abs(p.y) > 1) return null; for (const d of doors) if (dist(d, p) < d.r) return d; if (G.t < shopT && G.t > shopT - 1) return shop;
  shopT = G.t + .2; const s = shopAt(p); shop = s && { x: s.x + Math.sin(s.th) * .7, z: s.z + Math.cos(s.th) * .7, th: s.th, kind: s.real ? s.real[3] || 'general' : BY_USE[s.use] || BY_SIGN[s.n % 40] || 'general', name: (s.real ? s.real[2].replace('|', ' ') : signText[s.n]).replace(/ {2,}/g, ' ') }; return shop;
}
const local = p => { const r = W.room, dx = p.x - r.x, dz = p.z - r.z; return [dx * r.c - dz * r.s, dx * r.s + dz * r.c]; }, world = (x, z) => { const r = W.room; return { x: r.x + x * r.c + z * r.s, z: r.z - x * r.s + z * r.c }; };
/** name of the room you are in, and a place in it, for missions */
export const roomName = () => cur && cur.name, roomAt = (u, v) => cur && W.room && { ...world(u, v), y: Y };
/** undefined lets the outdoor spots decide */
function near() {
  if (!cur) { const d = door(); if (d && d.name !== G.wantDoor && nearestCar(4)?.fell && !nearestCar(4).driver) return undefined; if (d && d === shop && d.name !== G.wantDoor && nearestCar(d.name === gone.name && G.t - gone.t < 15 ? 3.4 : 1.9)) return undefined; return d ? { label: `Enter ${d.name}`, run: () => enter(d) } : undefined; }
  const R = ROOM[cur.kind], [u, v] = local(P()); if (v > R.d / 2 - 1.3 && Math.abs(u) < 1.2) return { label: 'Go out', run: leave };
  let b = null, bd = 1.7; for (const [x, z, id] of R.spots) { const d = Math.hypot(u - x, v - z), A = DO[id.replace(/\d/, '')], i = +id.slice(-1); if (d < bd && (!A.when || A.when(i))) { bd = d; b = { label: typeof A.label === 'function' ? A.label() : A.label, run: () => A.run(i) }; } } return b;
}
const swap = fn => { sfx('door'); G.freeze = true; G.hooks.fade(() => { G.freeze = false; fn(); G.cam.pitch = .16; G.cam.snap = true; }); };
export function enter(d) {
  if (G.stars) return d.kind === 'thana' && G.stars < 3 ? chalan() : say('Nobody will let you in with the police behind you');
  swap(() => {
    const R = ROOM[d.kind], [g, boxes] = built[d.kind] ||= buildRoom(d.kind, roomMesh), c = Math.cos(d.th), s = Math.sin(d.th), z = -R.d / 2 - .6;
    W.room = { x: d.x + z * s, z: d.z + z * c, y: Y, c, s, boxes }; if (!g.parent) scene.add(g); g.visible = true; g.position.set(W.room.x, Y, W.room.z); g.rotation.y = d.th; cur = d; tray = false; given = 0;
    Object.assign(P(), world(0, R.d / 2 - .8), { y: Y, vy: 0, h: d.th + Math.PI }); G.cam.yaw = P().h;
    crew = R.crew.map(([x, z, h, look, o = {}], i) => { const w = world(x, z); return makePed(w.x, w.z, d.th + h, { y: Y, keep: true, safe: true, act: !o.mode && !i ? 'talk' : null, look: { ...look, size: look.size + (hash(d.x * .37 + d.z * .91 + i) - .5) * .05 }, pose: o.mode, lift: o.lift }); }); say(d.name);
  });
}
function out() { built[cur.kind][0].visible = false; for (const q of crew) q.gone = true; crew = []; W.room = null; const d = cur; cur = null; return d; }
/** the shop just left: for some seconds a vehicle at its door goes before the door */
let gone = { t: -99 };
export const leave = () => swap(() => { if (!cur) return; const d = out(); gone = { name: d.name, t: G.t }; Object.assign(P(), { x: d.x, z: d.z, y: 0, vy: 0, h: d.th }); G.cam.yaw = d.th; G.warp = true; });
export function tick() { if (cur && P().y > Y + 10) out(); } // carried off by a jump on the map or an ambulance
/* ---------- what can be done ---------- */
const menu = (who, text, items) => ask(cur.name, who, text, items.map(i => i[2] ? `${i[0]}, ₹${i[2]}` : i[0]), a => { if (a === null) return; const i = items[a]; if (!i[2]) return i[1](); if (G.money < i[2]) return say(`You need ₹${i[2]}`); G.money -= i[2]; act(i[3] || 'buy', { face: cur.th + Math.PI, partner: i[3] && i[3] !== 'buy' ? 'give' : 'sell', at: i[3] === 'drink' ? 4.6 : i[3] ? 5.6 : 3.4, run: i[1] }); });
const goldRate = () => { const k = Math.floor(G.t / 300); return Math.round((690 + 90 * Math.sin(k * 1.9) + 50 * hash(k)) / 5) * 5; };
function chalan() { const fee = G.stars * 100; ask('Kotwali', 'Settle it with the police', `Pay the ₹${fee} chalan and they will stop looking for you.`, [`Pay ₹${fee}`, 'Not now'], a => { if (a === 0 && buy(fee)) { G.hooks.clearStars(); say('Chalan paid. You are free to go.'); } }); }
const OUTFIT = [['Hoodie and jeans', 180, { kind: 0, av: 'm17', pant: '#2f4a6d' }], ['Shirt and trousers', 200, { kind: 0, av: 'biz', pant: '#2b3442' }], ['Kurta pyjama', 250, { kind: 2, av: 'doc', pant: '#f3efe2' }], ['Track jacket', 220, { kind: 0, av: 'm10', pant: '#23262b' }]], DYE = [['White', '#f1f1ee'], ['Blue', '#2f6fa8'], ['Maroon', '#7a1c2c'], ['Saffron', '#e4722e']];
const work = (label, word, n, speed, each, text) => ({ label, run: () => timing(word, n, speed, h => { pay(h * each); say(`${text(h)} You earn ₹${h * each}.`); }) });
const front = () => cur.th + Math.PI;
const DO = {
  matha: { label: 'Matha teko', run: () => act('pray', { face: front(), at: 9, run() { heal(40); if (once('matha', 300)) G.hooks.clearStars(); say('You bow to the Guru Granth Sahib. The granthi gives you karah prasad.'); } }) },
  kirtan: { label: 'Sit and listen to kirtan', run: () => act('rest', { face: front(), at: 9, run() { heal(35); say('Harmonium and tabla fill the hall. You feel calm.'); } }) },
  langar: { label: 'Take a thali for langar', run: () => act('eat', { face: cur.th, at: 7, run() { heal(100); say('Dal, roti, kheer. Everyone eats together, and it is free. Health full.'); } }) },
  sewa: { label: 'Serve roti in the line', run: () => act('give', { face: cur.th + Math.PI / 2, at: 2, run() { if (once('sewa', 120)) heal(20); say('"Waheguru." Hands come up for the roti, both together.'); } }) },
  peshi: { label: () => G.stars ? `Stand before the judge (${G.stars} star${G.stars > 1 ? 's' : ''})` : 'Stand before the judge', run: () => act('talk1', { face: front(), at: 2.4, run() { if (!G.stars) return say('"No case against you. Next!"'); const fee = G.stars * 80; ask('Judge', 'How do you plead?', `The fine is ₹${fee} if you admit it. If you argue, the judge may let you off or double it.`, [`Admit and pay ₹${fee}`, 'Argue the case', 'Step back'], a => { if (a === 2 || a === null) return; const n = a === 1 ? Math.random() < .45 ? 0 : fee * 2 : fee; if (n && !buy(n)) return; G.hooks.clearStars(); say(n ? `₹${n} paid. The file is closed.` : '"Not enough evidence. You may go."'); }); } }) },
  hearing: { label: 'Listen to the hearing', run: () => act('talk1', { face: front(), at: 3, say: pick(['"This land case began in 1987. Next date: March."', '"My lord, the goat was never on his field."', '"Silence, or I will clear the court."']) }) },
  plaque: { label: 'Read the plaque', run: () => act('read', { face: cur.th - Math.PI / 2, at: 6, say: 'The hall dates from the 1920s and today carries the name of Naseeruddin, the freedom fighter from Kheri.' }) },
  speech: { label: 'Applaud the speech', run: () => act('talk1', { face: front(), at: 2, say: 'The hall claps along. The next speaker wants only two minutes, and takes twenty.' }) },
  listen: { label: 'Take a chair', run() { const s = world(2, .4), u = world(1.2, .6); act('sit', { put: { x: s.x, z: s.z, h: front(), lift: -.24, mode: 1 }, up: { ...u, lift: 0 }, len: 6, at: 5, run() { heal(20); say('Poems, garlands and one very long vote of thanks.'); } }); } },
  shop: { label: 'Buy something', run: () => menu('Shopkeeper', 'Kya chahiye, bhaiya?', [['Biscuits', () => { heal(15); say('Crunchy. A little better.'); }, 10, 'eat'], ['Cold drink', () => { heal(25); say('Thanda thanda. Health up.'); }, 20, 'drink'], ['Banana chips', () => { heal(20); say('Salty and fresh.'); }, 15, 'eat'], ['Just looking', () => say('"Take your time."')]]) },
  eat: { label: 'Order food', run: () => menu('Halwai', 'Everything is hot and fresh.', [['Samosa plate', () => { heal(30); say('Two samosas with green chutney.'); }, 20, 'eat'], ['Lassi', () => { heal(40); say('Thick malai lassi. Health up.'); }, 40, 'drink'], ['Full thali', () => { heal(100); say('Dal, sabzi, roti, rice. Completely full.'); }, 80, 'eat'], ['Laddus', () => { heal(50); P().fit = G.t + 60; say('Sugar rush! You run faster for a minute.'); }, 60, 'eat']]) },
  cook: work('Fry samosas, earn money', 'Lift them out', 5, 2.4, 12, h => `${h} good batches.`),
  medicine: { label: 'Buy medicine', run: () => menu('Chemist', 'What do you need?', [['ORS and rest', () => { heal(50); say('You feel better.'); }, 25, 'drink'], ['First aid kit', () => { heal(100); say('All patched up.'); }, 50]]) },
  clothes: { label: 'Buy new clothes', run: () => ask(cur.name, 'New clothes', 'Pick a style. You put it on right away.', OUTFIT.map(o => `${o[0]}, ₹${o[1]}`), a => { if (a === null) return; const o = OUTFIT[a]; setTimeout(() => ask(cur.name, o[0], 'Which colour?', DYE.map(d => d[0]), c => { if (c === null || !buy(o[1])) return; me.look = { ...o[2], shirt: DYE[c][1] }; wear(me.look); if (me.coat) coat(me.coat); keep(); say('Ekdum hero lag rahe ho!'); }), 60); }) },
  repairphone: work('Repair phones, earn money', 'Solder the joint', 4, 3, 15, h => `${h} of 4 phones work again.`),
  puncture: work('Fix punctures, earn money', 'Press the patch', 4, 2.6, 14, h => `${h} good patches.`),
  type: work('Typing job, earn money', 'Press Enter', 5, 3.4, 10, h => `${h} forms typed without a mistake.`),
  bank: { label: () => `Bank account: ₹${me.bank}`, run: () => ask(cur.name, 'Savings account', `You have ₹${me.bank} in the bank and ₹${Math.round(G.money)} in your pocket. Money in the bank is safe if you are hurt or arrested.`, ['Put in ₹200', 'Put in everything', 'Take out ₹200', 'Take out everything'], a => { if (a === null) return; const m = Math.max(0, Math.floor(G.money)), n = a === 0 ? Math.min(200, m) : a === 1 ? m : -(a === 2 ? Math.min(200, me.bank) : me.bank); me.bank += n; G.money -= n; keep(); G.hooks.save(); if (n) sfx('cash'); say(n > 0 ? `₹${n} put in` : n < 0 ? `₹${-n} taken out` : 'Nothing to move'); }) },
  sleep: { label: 'Take a room and sleep, ₹150', run() { if (!buy(150)) return; const b = world(-2.2, -2.55); act('sleep', { put: { x: b.x, z: b.z, y: Y + .62, h: cur.th, fall: 1 }, up: { ...world(-.9, -1.2), y: Y, fall: 0 }, len: 3.2, at: 99, end: () => swap(() => { G.clock = 6.5; G.hp = 100; G.hooks.save(); say('Good morning. It is half past six and you are rested.'); }) }); } },
  haircut: { label: 'Haircut and champi, ₹40', run() { if (!buy(40)) return; const s = world(-1.5, -1.6), q = crew[0], at = world(-.86, -1.6), was = q && { x: q.x, z: q.z, h: q.h }; if (q) Object.assign(q, at, { h: cur.th - Math.PI / 2 }); act('sit', { put: { x: s.x, z: s.z, h: cur.th - Math.PI / 2, lift: -.42, mode: 1 }, up: { ...world(-.5, -.9), lift: 0 }, face: cur.th - Math.PI / 2, who: q, partner: 'trim', stay: 1, len: 8, at: 7, run() { heal(60); say(pick(['A sharp cut and a head massage. Ahh.', 'The barber has opinions on cricket. Nice cut though.'])); }, end() { if (q) Object.assign(q, was); } }); } },
  gym: { label: 'Work out', run: () => timing('Lift', 6, 2.8, h => { heal(h * 6); if (h >= 4) { P().fit = G.t + 300; say(`${h} clean lifts! You run faster for five minutes.`); } else say(`${h} clean lifts. Try again.`); }) },
  quiz: { label: 'Sit the coaching test', run: quiz },
  gold: { label: () => me.gold ? `Buy or sell silver (you own ${me.gold} coins)` : 'Buy silver', run() { const r = goldRate(), v = r * me.gold; ask(cur.name, 'Sunar', `Today one silver coin is ₹${r}. The price moves with time.${me.gold ? ` You own ${me.gold}, bought for ₹${me.paid}.` : ''}`, me.gold ? [`Buy one for ₹${r}`, `Sell all for ₹${v}`, 'Only looking'] : [`Buy one for ₹${r}`, 'Only looking'], a => { if (a === 0 && buy(r)) { me.gold++; me.paid += r; say('One silver coin, in a small red box.'); } else if (a === 1 && me.gold) { say(v >= me.paid ? `Sold. ₹${v - me.paid} profit.` : `Sold at a loss of ₹${me.paid - v}.`); pay(v); me.gold = me.paid = 0; } keep(); G.hooks.save(); }); } },
  doctor: { label: 'See the doctor, ₹30', run() { if (G.hp >= 99) return say('"You are perfectly healthy. Next!"'); if (buy(30)) act('arm', { partner: 'examine', at: 5.5, say: 'Checked, bandaged and sent home. Health full.', run() { G.hp = 100; } }); } },
  tray: { when: () => !tray && given < 7, label: 'Take medicines to the patients, ₹25 each', run() { tray = true; sfx('door'); say('Give the medicine to a patient by the bed.'); } },
  give: { when: i => tray && !(given & 1 << i), label: 'Give the medicine', run(i) { act('give', { at: 1.4, run() { tray = false; given |= 1 << i; pay(25); say(given === 7 ? 'All three patients are looked after. The sister thanks you.' : 'The patient smiles. Get the next one from the back table.'); } }); } },
  blood: { label: 'Donate blood', run() { if (!once('blood', 900)) return say('You have given blood recently. Rest first.'); act('arm', { partner: 'examine', at: 6, say: 'You gave one unit and may have saved a life. They hand you juice and a certificate.', run() { G.hp = Math.max(30, G.hp - 25); sfx('good'); } }); } },
  thana: { label: 'Talk to the officer', run() { act('talk1', { face: cur.th + Math.PI, at: 2.4, run() { say(pick(['"No case against you. Drive carefully."', '"Wear a helmet. That is an order."', '"Lost something? Fill this form in three copies."'])); } }); } },
  lockup: { label: 'Look into the lock-up', run() { say(pick(['"Bhaiya, tell them it was not my goat!"', '"I only borrowed the tractor."'])); } },
  trolley: { label: 'Fill a basket', run: () => menu('Shop floor', 'Everything has a price tag. No bargaining here.', [['Bucket and mug', () => say('Blue bucket, red mug. The house needs them.'), 120], ['Rice, 5 kg', () => { heal(20); say('Five kilos of Kheri rice.'); }, 240], ['Woollen blanket', () => { heal(30); say('Warm for the December fog.'); }, 350], ['Put everything back', () => say('You leave the basket by the door.')]]) },
  till: work('Work at the till, earn money', 'Scan', 6, 3.2, 12, h => `${h} of 6 baskets scanned without calling the manager.`),
  snack: { label: 'Order at the counter', run: () => menu('Counter boy', 'Token number 31. What will it be?', [['Veg momos', () => { heal(35); say('Eight momos with red chutney that bites back.'); }, 50, 'eat'], ['Paneer pizza', () => { heal(70); say('More onion than paneer, but hot.'); }, 120, 'eat'], ['Cold coffee', () => { heal(35); say('Cold coffee with a scoop on top.'); }, 60, 'drink'], ['Chowmein', () => { heal(45); say('A full plate of chowmein, extra vinegar.'); }, 60, 'eat']]) },
  selfie: { label: 'Rest at a table', run() { const s = world(-2.4, 1.02), u = world(-1.4, 1.4); act('sit', { put: { x: s.x, z: s.z, h: front(), lift: -.24, mode: 1 }, up: { ...u, lift: 0 }, len: 7, at: 6, run() { heal(20); say(pick(['The next table is planning a wedding, loudly.', 'Two students share one cold coffee for an hour.', 'The music is ten years old and everyone knows it.'])); } }); } },
  lesson: { label: 'Sit in the class', run() { const s = world(-1.3, 1.62), u = world(0, 1.6); act('sit', { put: { x: s.x, z: s.z, h: front(), lift: -.24, mode: 1 }, up: { ...u, lift: 0 }, len: 9, at: 8, run() { heal(10); say(pick(['Speed is distance over time. A bus from Gola to Lakhimpur explains it all.', 'Water boils at 100 degrees. Somebody at the back is asleep.', 'The Sharda and the Ghaghra both cross Kheri district. That will be in the test.'])); } }); } },
  candle: { label: 'Light a candle', run() { act('candle', { face: cur.th + Math.PI, at: 5, say: 'It is quiet and cool. You feel at peace.', run() { heal(100); } }); } },
};
