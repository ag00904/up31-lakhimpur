// Shuru: the beginning, the keys and the settings. The first minutes teach one thing at a time, at the moment it is needed, and wait until it has been done. Every key can be changed, and what
// is chosen is remembered in this browser. After the basic list of the Game Accessibility Guidelines: interactive tutorial, sensitivity, remapping, separate volumes, game speed, readable text.
import { G } from './sim.js';
import { J as MS_J, nextStop } from './missions.js';
import * as AU from './audio.js';
import { clamp, dist } from './util.js';
const $ = id => document.getElementById(id), KEY = 'up31-set', touch = matchMedia('(pointer: coarse)').matches;
export const SET = { look: 1, invert: false, fx: 1, radio: 1, big: false, still: false, dry: false, pace: 1, fov: 62, tap: false, keys: {}, seen: {} };
try { const q = JSON.parse(localStorage.getItem(KEY)); if (q) for (const k in SET) if (typeof q[k] === typeof SET[k]) SET[k] = q[k]; } catch { }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(SET)); } catch { } };
/* ---------- keys ---------- */
const ACTIONS = [['KeyW', 'Walk forward, or gas'], ['KeyS', 'Walk back, or brake and reverse'], ['KeyA', 'Left'], ['KeyD', 'Right'], ['ShiftLeft', 'Run'], ['Space', 'Jump or climb a wall; handbrake when driving'], ['KeyE', 'Get in or out, talk, take part'], ['KeyF', 'Punch'], ['KeyQ', 'Look left'], ['KeyC', 'Look right'], ['KeyH', 'Horn'], ['KeyT', 'Taxi meter on or off'], ['KeyR', 'Radio'], ['KeyM', 'Map, keys and settings'], ['KeyU', 'Back to the road when stuck'], ['KeyX', 'Skip the lessons']];
const NAMES = { Space: 'Space', ShiftLeft: 'Shift', ShiftRight: 'Right Shift', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', ControlLeft: 'Ctrl', AltLeft: 'Option', MetaLeft: 'Cmd', Enter: 'Enter', Tab: 'Tab', Backquote: '`', Minus: '-', Equal: '=', Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Backslash: '\\' };
const bound = id => SET.keys[id] || id; export const keyName = id => { const c = bound(id); return NAMES[c] || c.replace(/^(Key|Digit)/, ''); };
/** what a pressed key means: its own code, or the action the player has put on it */
export function meaning(code) { for (const [id] of ACTIONS) if (bound(id) === code) return id; return SET.keys[code] ? '' : code; }
let waiting = null;
function rebind(id, code) { const old = bound(id), other = ACTIONS.find(a => a[0] !== id && bound(a[0]) === code)?.[0]; if (other) SET.keys[other] = old; SET.keys[id] = code; for (const k in SET.keys) if (SET.keys[k] === k) delete SET.keys[k]; keep(); }
/** true while the keys screen is open and has used the key itself */
export function sheetKey(e) {
  if ($('sheet').hidden) return false; if (waiting) { e.preventDefault(); const id = waiting; waiting = null; if (e.code !== 'Escape' && !/^(Meta|F\d)/.test(e.code)) rebind(id, e.code); fill(); $('keyL').querySelector(`[data-k=${id}]`)?.focus(); return true; }
  if (e.code === 'Escape' || meaning(e.code) === 'KeyM') { e.preventDefault(); close(); } return true;
}
function fill() {
  $('keyL').replaceChildren(...ACTIONS.map(([id, t]) => { const r = document.createElement('div'), l = document.createElement('span'), b = document.createElement('button'); l.textContent = t; b.textContent = waiting === id ? 'Press a key' : keyName(id); b.dataset.k = id; b.className = waiting === id ? 'cap wait' : 'cap'; b.setAttribute('aria-label', `${t}: ${keyName(id)}. Change this key`); b.onclick = () => { waiting = id; fill(); $('keyL').querySelector(`[data-k=${id}]`)?.focus(); }; r.append(l, b); return r; }));
  $('actK').textContent = keyName('KeyE'); for (const e of document.querySelectorAll('[data-key]')) e.textContent = keyName(e.dataset.key);
}
let back = null; export function open() { back = document.activeElement; waiting = null; fill(); $('sheet').hidden = false; $('bSheet').focus({ preventScroll: true }); }
function close() { waiting = null; $('sheet').hidden = true; back?.focus?.({ preventScroll: true }); }
function apply() { document.body.classList.toggle('bigtext', SET.big); AU.setVolume(SET.fx, SET.radio); G.pace = SET.pace; G.still = SET.still; for (const [id, k, f] of FIELDS) { const e = $(id); if (e.type === 'checkbox') e.checked = SET[k]; else { e.value = SET[k]; $(id + 'V').textContent = f(SET[k]); } } }
const pc = v => Math.round(v * 100) + '%', FIELDS = [['sLook', 'look', pc], ['sFx', 'fx', pc], ['sRadio', 'radio', pc], ['sPace', 'pace', pc], ['sFov', 'fov', v => v + '°'], ['sInv', 'invert'], ['sTap', 'tap'], ['sBig', 'big'], ['sStill', 'still'], ['sDry', 'dry']];
export function init() {
  for (const [id, k] of FIELDS) $(id).oninput = e => { SET[k] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value; keep(); apply(); }; $('bSheet').onclick = close; $('bKeys').onclick = $('bKeys2').onclick = open; $('bPlain').onclick = () => { SET.keys = {}; waiting = null; keep(); fill(); }; $('bLearn').onclick = () => { SET.seen = {}; step = null; keep(); close(); $('bLearn').textContent = 'The lessons will come again'; }; $('lSkip').onclick = skip; apply(); fill();
}
/* ---------- lessons ---------- */
let step = null, shown = 0, base = null, done = 0, lookSum = 0, lastYaw = 0, walked = 0, ran = 0, drove = 0, lx = 0, lz = 0, gap = 0;
const near = (r, f) => G.peds.some(p => dist(p, G.player) < r && f(p));
/** [id, when it may come, title, keys, one sentence, how far it is done 0..1, seconds after which it goes away by itself] */
const LESSONS = [
  ['look', P => !P.car, 'Look around', ['Trackpad', 'KeyQ', 'KeyC'], 'Slide one finger, no click needed.', () => lookSum / 1.3],
  ['walk', P => !P.car, 'Walk', ['KeyW', 'KeyA', 'KeyS', 'KeyD'], 'You walk where you look.', () => walked / 7],
  ['run', P => !P.car, 'Run', ['ShiftLeft', '+', 'KeyW'], 'Hold both.', () => ran / 9],
  ['go', P => !P.car && !MS_J.done && !MS_J.cur, 'Go to the yellow light', [], 'Shanti Chachi has work for you at her tea stall. The arrow points to her; the round map shows a yellow dot.', () => MS_J.cur || !$('dialog').hidden ? 1 : 0],
  ['enter', P => !P.car && G.vehicles.some(v => dist(v, P) < 5 && !v.dead), 'Get in', ['KeyE'], 'It works on nearly everything with wheels, and with people and shops too.', P => P.car ? 1 : 0, 25],
  ['drive', P => P.car, 'Drive', ['KeyW', 'KeyA', 'KeyD', 'KeyS'], 'Traffic keeps to the left. S brakes, and goes backwards when you stand still.', () => drove / 45],
  ['hand', P => P.car && drove > 150 && Math.abs(P.car.f) > 6, 'Handbrake', ['Space'], 'A short press in a bend swings the back round.', () => G.input.hand ? 1 : 0, 14],
  ['horn', P => P.car && Math.abs(P.car.f) < 7 && (near(8, p => p.st === 'walk') || G.cows.some(c => c.r > .5 && Math.hypot(c.x - P.x, c.z - P.z) < 9)), 'Horn', ['KeyH'], 'People and cows step aside.', () => G.horned ? 1 : 0, 10],
  ['police', () => G.stars > 0, 'The police are after you', [], 'Get out of their sight and stay away until the stars stop blinking.', () => G.stars ? 0 : 1, 16],
  ['punch', P => !P.car && near(7, p => p.angry && p.st !== 'down'), 'Hit back', ['KeyF'], 'Keep pressing for a second and a third blow.', P => P.punchT > 0 ? 1 : 0, 12],
  ['map', () => MS_J.done > 0 && !MS_J.cur, 'Map', ['KeyM'], 'Choose any place in town and drive there, or jump there at once. Keys and settings are there too.', () => G.menu ? 1 : 0, 18],
];
const TOUCH = { look: 'Slide your right thumb over the picture.', walk: 'Slide your left thumb.', run: 'Hold Run while you walk.', enter: 'Tap Enter. It works on nearly everything with wheels.', drive: 'Hold Gas and steer with your left thumb. Keep to the left.', hand: 'Hold Drift for a moment in a bend.', horn: 'Tap Horn and people step aside.', punch: 'Tap Punch, and again.', map: 'Tap Map to choose any place in town.' };
function put(l) {
  step = l; shown = 0; done = 0; $('lT').textContent = l[2]; $('lS').textContent = touch && TOUCH[l[0]] || l[4]; $('lK').replaceChildren(...(touch ? [] : l[3]).map(k => { const e = document.createElement(k === '+' ? 'span' : 'kbd'); e.textContent = /^(Key|Shift|Space)/.test(k) ? keyName(k) : k; return e; })); if (l[0] === 'go') { const w = document.createElement('div'); w.id = 'lWay'; w.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 20 20 12 16 4 20Z" fill="currentColor"/></svg><span></span>'; $('lK').replaceChildren(w); }
  $('lK').hidden = l[0] !== 'go' && (touch || !l[3].length); $('lB').style.width = '0'; $('lesson').className = 'on';
}
function finish(ok) { SET.seen[step[0]] = 1; keep(); $('lesson').className = ok ? 'ok' : ''; if (ok) { $('lB').style.width = '100%'; G.hooks.sfx('tick', .6); } step = null; gap = ok ? 1.1 : .5; }
function skip() { for (const l of LESSONS) SET.seen[l[0]] = 1; step = null; keep(); $('lesson').className = ''; }
export const skipLessons = skip, learning = () => !!step;
export function tick(dt) {
  const P = G.player; if (G.title || G.intro || G.over) { lx = P.x; lz = P.z; lastYaw = G.cam.yaw; if (!step) return; }
  const d = Math.hypot(P.x - lx, P.z - lz), y = Math.abs(G.cam.yaw - lastYaw); lx = P.x; lz = P.z; lastYaw = G.cam.yaw; if (step?.[0] === 'look' && y < 1.5) lookSum += y; if (d < 3) { if (P.car) drove += d; else if (step?.[0] === 'walk') walked += d; else if (step?.[0] === 'run' && P.sp > 3) ran += d; }
  if (!step) { if ((gap -= dt) > 0) return; $('lesson').className = ''; const l = LESSONS.find(l => !SET.seen[l[0]] && l[1](P)); if (l && $('dialog').hidden && !G.paused) { G.horned = false; if (l[0] === 'drive') drove = 0; put(l); } return; }
  if (step[0] === 'go') { const c = nextStop(), w = $('lWay'); if (c && w) { const a = Math.atan2(c.x - P.x, c.z - P.z) - G.cam.yaw; w.firstChild.style.transform = `rotate(${-a}rad)`; w.lastChild.textContent = `${Math.round(dist(c, P))} metres`; } }
  shown += dt; const v = clamp(step[5](P), 0, 1); if (v !== done) { done = v; $('lB').style.width = v * 100 + '%'; } if (v >= 1 && shown > .6) return finish(true); if (step[6] && shown > step[6]) return finish(false); if (!step[1](P) && shown > 2 && v < 1) { $('lesson').className = ''; step = null; gap = 1; }
}
