import * as THREE from 'three';
import { canvas, rng } from './util.js';
const S = 256;
const speck = (g, w, h, r, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = r() < .5 ? `rgba(0,0,0,${a * r()})` : `rgba(255,255,255,${a * r()})`; const s = 1 + r() * 5; g.fillRect(r() * w, r() * h, s, s); } };
const stain = (g, r, n = 5) => { for (let i = 0; i < n; i++) { const x = r() * S, w = 6 + r() * 22, l = 40 + r() * 120, q = g.createLinearGradient(0, 0, 0, l); q.addColorStop(0, 'rgba(60,50,40,.22)'); q.addColorStop(1, 'rgba(60,50,40,0)'); g.fillStyle = q; g.fillRect(x, 0, w, l); } };
/** a soft uneven patch of damp or dust */
const blot = (g, r, c, x, y, a, b, t) => { const e = c.replace(/,[^,]*\)$/, ',0)'); g.save(); g.translate(x, y); g.rotate(t || 0); for (let i = 0; i < 5; i++) { const R = Math.max(a, b) * (.45 + r() * .5), X = (r() - .5) * a * 1.3, Y = (r() - .5) * b * 1.3, q = g.createRadialGradient(X, Y, 0, X, Y, R); q.addColorStop(0, c); q.addColorStop(1, e); g.fillStyle = q; g.fillRect(X - R, Y - R, 2 * R, 2 * R); } g.restore(); };
// One facade cell = one bay wide, one floor high. [colour painter, glow painter]
const cells = [
  // 0 plain window with chajja and grille
  [(g, r) => { g.fillStyle = '#efece4'; g.fillRect(0, 0, S, S); stain(g, r); speck(g, S, S, r, 260, .07); g.fillStyle = '#cfcabd'; g.fillRect(0, 0, S, 9); g.fillStyle = '#8d877b'; g.fillRect(70, 66, 116, 10); g.fillStyle = '#5b4a3a'; g.fillRect(78, 76, 100, 104); g.fillStyle = '#2a3034'; g.fillRect(85, 83, 86, 90); g.fillStyle = '#5b4a3a'; g.fillRect(125, 83, 6, 90); g.strokeStyle = '#8f8a80'; g.lineWidth = 2; for (let y = 96; y < 172; y += 13) { g.beginPath(); g.moveTo(85, y); g.lineTo(171, y); g.stroke(); } g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(70, 76, 116, 8); g.fillStyle = '#bdb6a6'; g.fillRect(72, 180, 112, 7); }, g => { g.fillRect(85, 83, 40, 90); g.fillRect(131, 83, 40, 90); }],
  // 1 balcony with railing and door
  [(g, r) => { g.fillStyle = '#ece7da'; g.fillRect(0, 0, S, S); stain(g, r); speck(g, S, S, r, 200, .06); g.fillStyle = '#6c5138'; g.fillRect(52, 70, 62, 150); g.fillStyle = '#3b2c20'; g.fillRect(58, 78, 50, 60); g.fillStyle = '#2b3136'; g.fillRect(146, 88, 66, 74); g.strokeStyle = '#6c5138'; g.lineWidth = 6; g.strokeRect(146, 88, 66, 74); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 0, S, 34); g.fillStyle = '#d9d2c2'; g.fillRect(0, 172, S, 8); g.fillRect(0, 238, S, 18); g.fillStyle = '#4c5a5c'; for (let x = 6; x < S; x += 16) g.fillRect(x, 180, 4, 58); }, g => { g.fillRect(58, 78, 50, 60); g.fillRect(149, 91, 60, 68); }],
  // 2 twin small windows with jaali band
  [(g, r) => { g.fillStyle = '#f0eee8'; g.fillRect(0, 0, S, S); stain(g, r, 7); speck(g, S, S, r, 240, .07); for (const x of [44, 150]) { g.fillStyle = '#3f6b63'; g.fillRect(x - 6, 84, 74, 92); g.fillStyle = '#26302f'; g.fillRect(x, 90, 62, 80); g.fillStyle = '#3f6b63'; g.fillRect(x + 28, 90, 6, 80); g.fillStyle = '#a8a195'; g.fillRect(x - 12, 74, 86, 8); } g.fillStyle = 'rgba(70,60,50,.55)'; for (let x = 20; x < 240; x += 18) for (let y = 24; y < 48; y += 12) g.fillRect(x, y, 10, 7); g.fillStyle = '#cbc5b7'; g.fillRect(0, 246, S, 10); }, g => { g.fillRect(44, 90, 62, 80); g.fillRect(150, 90, 62, 80); }],
  // 3 closed shutters
  [(g, r) => { g.fillStyle = '#b7ab98'; g.fillRect(0, 0, S, S); const c = ['#3f6f86', '#8a8f91', '#8b5a3c', '#4e7a56'][r() * 4 | 0]; g.fillStyle = c; g.fillRect(14, 58, 228, 190); for (let y = 58; y < 248; y += 9) { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(14, y, 228, 3); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(14, y + 4, 228, 2); } speck(g, S, S, r, 300, .1); g.fillStyle = '#222'; g.fillRect(120, 226, 18, 8); g.fillStyle = '#8b8274'; g.fillRect(0, 248, S, 8); }, () => { }],
  // 4 open shop: dark interior, shelves of goods
  [(g, r) => { g.fillStyle = '#a99c88'; g.fillRect(0, 0, S, S); g.fillStyle = '#33291f'; g.fillRect(12, 54, 232, 196); for (let y = 76; y < 190; y += 28) { let x = 18; while (x < 232) { const w = 7 + r() * 15; g.fillStyle = `hsl(${r() * 360},${50 + r() * 35}%,${40 + r() * 25}%)`; const h = 12 + r() * 9; g.fillRect(x, y + 22 - h, w, h); x += w + 1.5; } g.fillStyle = '#7d6446'; g.fillRect(14, y + 22, 228, 4); } g.fillStyle = '#c4b79f'; g.fillRect(22, 194, 150, 54); g.fillStyle = 'rgba(160,220,230,.5)'; g.fillRect(28, 200, 138, 26); g.fillStyle = '#fff3c4'; g.fillRect(64, 60, 130, 6); g.fillStyle = '#8b8274'; g.fillRect(0, 248, S, 8); }, g => { g.globalAlpha = .75; g.fillRect(12, 54, 232, 140); g.globalAlpha = 1; g.fillRect(64, 60, 130, 6); }],
  // 5 institutional verandah
  [(g, r) => { g.fillStyle = '#f1e2c0'; g.fillRect(0, 0, S, S); g.fillStyle = '#463b30'; g.beginPath(); g.moveTo(34, 236); g.lineTo(34, 116); g.arc(128, 116, 94, Math.PI, 0); g.lineTo(222, 236); g.fill(); g.fillStyle = '#6d5a45'; g.fillRect(98, 120, 60, 116); g.fillStyle = '#a4452f'; g.fillRect(0, 0, S, 12); g.fillRect(0, 236, S, 20); g.fillRect(0, 108, 34, 8); g.fillRect(222, 108, 34, 8); speck(g, S, S, r, 260, .07); }, g => { g.globalAlpha = .4; g.fillRect(44, 70, 168, 166); }],
  // 6 roof
  [(g, r) => { g.fillStyle = '#a8a093'; g.fillRect(0, 0, S, S); for (let i = 0; i < 26; i++) { blot(g, r, `rgba(${r() < .5 ? '60,55,48' : '205,196,178'},${.1 + r() * .16})`, r() * S, r() * S, 10 + r() * 40, 8 + r() * 24, r() * 3); } speck(g, S, S, r, 700, .12); }, () => { }],
  // 7 exposed brick
  [(g, r) => { g.fillStyle = '#b9a58e'; g.fillRect(0, 0, S, S); for (let y = 0, k = 0; y < S; y += 6.4, k++) for (let x = -8; x < S; x += 16) { g.fillStyle = `hsl(${12 + r() * 10},${30 + r() * 14}%,${36 + r() * 14}%)`; g.fillRect(x + (k % 2) * 8 + .6, y + .6, 14.9, 5.3); } g.fillStyle = '#9b958a'; g.fillRect(0, 0, S, 14); g.fillRect(0, 0, 16, S); g.fillStyle = '#211c18'; g.fillRect(96, 88, 72, 84); g.fillStyle = '#9b958a'; g.fillRect(88, 76, 88, 12); speck(g, S, S, r, 200, .1); }, g => { g.fillRect(96, 88, 72, 84); }],
  // 8 house front door: iron gate, step, tube light, tiled surround
  [(g, r) => { g.fillStyle = '#e9e4d8'; g.fillRect(0, 0, S, S); stain(g, r); g.fillStyle = '#b98f6a'; g.fillRect(56, 56, 144, 192); for (let y = 56; y < 248; y += 16) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(56, y, 144, 2); } g.fillStyle = '#8d877b'; g.fillRect(44, 42, 168, 14); const c = ['#5a3a22', '#2f4a55', '#4a4d4f'][r() * 3 | 0]; g.fillStyle = c; g.fillRect(74, 72, 108, 170); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 3; for (const x of [80, 132]) for (const y of [80, 162]) g.strokeRect(x, y, 44, 72); g.fillStyle = '#17130f'; g.fillRect(127, 72, 3, 170); g.fillStyle = '#d9b54a'; g.fillRect(134, 152, 5, 14); g.fillStyle = '#c9c2b4'; g.fillRect(50, 242, 156, 14); g.fillStyle = '#fffbe8'; g.fillRect(100, 30, 56, 6); speck(g, S, S, r, 220, .07); }, g => g.fillRect(100, 30, 56, 6)],
  // 9 blank brick party wall with concrete frame
  [(g, r) => { g.fillStyle = '#b3a08a'; g.fillRect(0, 0, S, S); for (let y = 0, k = 0; y < S; y += 6.4, k++) for (let x = -8; x < S; x += 16) { g.fillStyle = `hsl(${12 + r() * 10},${30 + r() * 14}%,${36 + r() * 14}%)`; g.fillRect(x + (k % 2) * 8 + .6, y + .6, 14.9, 5.3); } g.fillStyle = '#9b958a'; g.fillRect(0, 0, S, 16); g.fillRect(0, 0, 18, S); for (let i = 0; i < 4; i++) { blot(g, r, `rgba(${i % 2 ? '70,52,44' : '178,150,128'},${.1 + r() * .14})`, 30 + r() * 200, 30 + r() * 200, 20 + r() * 50, 14 + r() * 40, r() * 3); } stain(g, r, 4); }, () => { }],
  // 10 blank cement plaster with damp and patches
  [(g, r) => { g.fillStyle = '#e6e1d6'; g.fillRect(0, 0, S, S); for (let i = 0; i < 9; i++) { blot(g, r, `rgba(${r() < .5 ? '120,110,95' : '250,246,236'},${.08 + r() * .12})`, r() * S, r() * S, 20 + r() * 50, 14 + r() * 34, r() * 3); } stain(g, r, 9); g.fillStyle = 'rgba(80,70,58,.28)'; g.fillRect(0, 0, S, 5); speck(g, S, S, r, 420, .08); }, () => { }],
  // 11 market frontage: blue glass between panels
  [(g, r) => { g.fillStyle = '#d9dcdd'; g.fillRect(0, 0, S, S); g.fillStyle = '#2f5670'; g.fillRect(14, 44, 228, 176); for (let x = 14; x < 242; x += 57) for (let y = 44; y < 220; y += 88) { const q = g.createLinearGradient(x, y, x + 57, y + 88); q.addColorStop(0, `rgba(150,196,214,${.25 + r() * .4})`); q.addColorStop(1, 'rgba(20,44,60,.35)'); g.fillStyle = q; g.fillRect(x + 2, y + 2, 53, 84); } g.fillStyle = '#b9483a'; g.fillRect(0, 0, S, 26); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, 26, S, 4); g.fillRect(0, 226, S, 3); }, g => { g.globalAlpha = .7; g.fillRect(14, 44, 228, 176); }],
];
/** hairline cracks, grain and dirt over a painted wall cell, at full sharpness */
function weather(g, S, r, i) {
  const K = S / 256; g.setTransform(1, 0, 0, 1, 0, 0); g.lineWidth = K * .5;
  for (let n = 0; n < 5; n++) { let x = r() * S, y = r() * S * .8; g.strokeStyle = `rgba(50,42,34,${.12 + r() * .2})`; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) g.lineTo(x += (r() - .5) * 14 * K, y += r() * 9 * K); g.stroke(); }
  const q = g.createLinearGradient(0, S * .78, 0, S); q.addColorStop(0, 'rgba(84,62,42,0)'); q.addColorStop(1, 'rgba(84,62,42,.16)'); g.fillStyle = q; g.fillRect(0, 0, S, S);
  const d = g.getImageData(0, 0, S, S), a = d.data; for (let p = 0; p < a.length; p += 4) { const v = (r() - .5) * (i === 4 || i === 11 ? 7 : 15); a[p] += v; a[p + 1] += v; a[p + 2] += v; } g.putImageData(d, 0, 0);
}
export function facadeArray(aniso, low) {
  const S = low ? 256 : 512, K = S / 256, data = new Uint8Array(S * S * 4 * cells.length), r = rng(7);
  cells.forEach(([draw, glow], i) => {
    const a = canvas(S, S, g => { g.scale(K, K); draw(g, r); weather(g, S, r, i); }).getContext('2d').getImageData(0, 0, S, S).data;
    const b = canvas(S, S, g => { g.scale(K, K); g.fillStyle = '#fff'; glow(g); }).getContext('2d').getImageData(0, 0, S, S).data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const p = (y * S + x) * 4, q = ((S - 1 - y) * S + x) * 4 + i * S * S * 4; data[q] = a[p]; data[q + 1] = a[p + 1]; data[q + 2] = a[p + 2]; data[q + 3] = 255 - b[p + 3] * .9; }
  });
  const t = new THREE.DataArrayTexture(data, S, S, cells.length);
  Object.assign(t, { format: THREE.RGBAFormat, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, colorSpace: THREE.SRGBColorSpace, anisotropy: aniso, needsUpdate: true });
  return t;
}
// Invented shop names; the last ten rows are for public landmarks.
const SHOPS = ['चाचा चाय कॉर्नर', 'तराई मिष्ठान भंडार', 'राजा हेयर कटिंग', '31 MOBILE HUB', 'गन्ना जूस सेंटर', 'नवाबी बिरयानी', 'FANCY साड़ी केंद्र', 'बिजली इलेक्ट्रॉनिक्स', 'लल्लन टायर वर्क्स', 'DUDHWA TRAVELS', 'जनता किराना स्टोर', 'शाही पान दरबार', 'KHERI BOOK DEPOT', 'आराम मेडिकल स्टोर', 'पहलवान लस्सी', 'डिजिटल फोटो स्टूडियो', 'मस्त चाट हाउस', 'SHARDA CYCLE STORE', 'सोना चाँदी ज्वैलर्स', 'गरम समोसा सेंटर', 'टाइगर जिम', 'PAPPAN MOTORS', 'आधुनिक टेलर्स', 'मामा डेयरी', 'कृषि बीज भंडार', 'COOL कंप्यूटर क्लासेस', 'बैंड बाजा बारात', 'रंगीला पेंट हाउस', 'घर संसार बर्तन', 'SMART चश्मा घर', 'देसी जूता महल', 'बाबू ढाबा', 'ENGLISH SPEAKING कोर्स', 'पतंग वाला', 'राजधानी टेंट हाउस', 'BIKE सर्विस सेंटर', 'मौसी का अचार', 'रोशनी लाइट्स', 'सब्ज़ी मंडी', 'FRIENDS CYBER CAFE'];
export const LANDMARK_SIGNS = { station: ['लखीमपुर  LAKHIMPUR', '#f7c81e', '#111'], hospital: ['ज़िला पुरुष चिकित्सालय', '#e4dcc4', '#2b2622'], stationwall: ['लखीमपुर  LAKHIMPUR', '#e6d8b4', '#3a2f28'], stationroof: ['लखीमपुर', '#4a1a1c', '#ff5a48'], bus: ['बस स्टेशन|उ.प्र. परिवहन निगम, लखीमपुर डिपो', '#17603f', '#f1f6ee'], buslong: ['उत्तर प्रदेश राज्य सड़क परिवहन निगम|बस स्टेशन - लखीमपुर', '#17603f', '#f1f6ee'], booth: ['पुलिस सहायता', '#17305e', '#ffffff'], gandhi: ['गांधी उद्यान', '#1e5b34', '#ffffff'], kotwali: ['सत्यमेव जयते', '#17305e', '#ffffff'], hall: ['मेमोरियल हॉल  1924', '#24303a', '#f3ead6'], police: ['पुलिस  POLICE', '#17305e', '#ffffff'], policeline: ['रिज़र्व पुलिस लाइन्स खीरी', '#d8301f', '#ffffff'], dialysis: ['डायलिसिस यूनिट', '#efc21f', '#b3201b'], emergency: ['आपातकालीन  EMERGENCY', '#c4241c', '#ffffff'], tulsi: ['तुलसी मेमोरियल हॉस्पिटल', '#3a3f45', '#ffffff'], tulsib: ['तुलसी  24x7', '#e9f3f1', '#128a86'], opd: ['OPD  ICU  पैथोलॉजी', '#1f78b8', '#ffffff'], ragghu: ['रग्घू मंदिर', '#b3201b', '#ffe07a'], overbridge: ['ओवरब्रिज  OVERBRIDGE', '#1d4f8c', '#ffffff'], bosco: ['DON BOSCO COLLEGE', '#e9eef2', '#27415e'], boscoc: ['डॉन बोस्को चर्च', '#e9eef2', '#27415e'], boscowing: ['ST. DON BOSCO COLLEGE', '#96232a', '#ffffff'], mandigate: ['नवीन मण्डी स्थल|लखीमपुर - खीरी', '#17603f', '#f1f6ee'], m0: ['गुप्ता सब्ज़ी भण्डार', '#e8e0c8', '#b3201b'], m1: ['किसान ट्रेडर्स', '#f2c21d', '#b3201b'], m2: ['वर्मा आलू प्याज़', '#f3efe2', '#1f5fa8'], m3: ['श्री बालाजी आढ़त', '#e0742c', '#fff6d8'], m4: ['राजपूत एण्ड सन्स', '#f2c21d', '#1d3f7a'], m5: ['अवध फ्रूट कम्पनी', '#e8e0c8', '#17603f'], raniganj: ['रानीगंज गली', '#b3201b', '#ffe9b0'], court: ['CIVIL COURTS', '#cfc9bd', '#2b2622'], mandir: ['संकटा देवी मंदिर', '#c4391d', '#ffe07a'], garage: ['पप्पन मोटर्स  RESPRAY', '#0e6b62', '#ffd34d'], gic: ['जी.आई.सी. मैदान', '#1e5b34', '#ffffff'], chai: ['शांति चाची की चाय', '#b3201b', '#ffe9b0'], pump: ['पेट्रोल पंप  PETROL', '#ef7d1a', '#ffffff'], mill: ['गन्ना काँटा  SUGAR MILL', '#2f6d3a', '#fff3c4'], ggsa: ["गुरु गोबिन्द सिंह", "#d95f22", "#ffffff", 1], ggsb: ["चौक", "#d95f22", "#ffffff", 1], citycenter: ["City Center", "#3a4650", "#ffffff", 1], mart: ["शॉपिंग मॉल  MALL", "#c4241c", "#ffffff"], ccfood: ["रेस्टोरेंट  RESTAURANT", "#1c1a18", "#e8c46a", 1], cctrends: ["फ़ैशन बाज़ार", "#1c1a18", "#e76a3a", 1], kheriroad: ["खीरी रोड →", "#0d6a4c", "#ffffff", 1], kalekt: ["कलेक्ट्रेट →", "#0d6a4c", "#ffffff", 1], sjname: ["सौजन्या चौक", "#0d6a4c", "#ffffff", 1], vikasroad: ["← विकास भवन", "#0d6a4c", "#ffffff", 1], ggsroad: ["← गुरु गोविन्द सिंह चौक", "#0d6a4c", "#ffffff", 1], gicgate: ["राजकीय इण्टर कॉलेज|लखीमपुर - खीरी", "#1d3f7a", "#ffffff"], bhui: ["भुईफोरवानाथ सरकार", "#f3e6bd", "#b3201b", 1], bhuidoor: ["भुईफोरवानाथ सरकार", "#e8b530", "#b3201b", 1], shlok1: ["ॐ नमः शिवाय|हर हर महादेव", "#f1e6e2", "#a32032"], shlok2: ["जय भोलेनाथ|भुईफोरवानाथ मंदिर", "#f1e6e2", "#a32032"] };
const PAL = [['#b3201b', '#ffe9b0'], ['#f3b61f', '#7a1410'], ['#0f5e7d', '#ffffff'], ['#1e5b34', '#ffe07a'], ['#ffffff', '#b3201b'], ['#e4572e', '#ffffff'], ['#fff3c4', '#17305e'], ['#6b2060', '#ffd34d'], ['#0e6b62', '#ffffff'], ['#17305e', '#f3b61f']];
// Signs by real use of the building (codes from tools/build_map.py). Numbers point into SHOPS, words become new generic boards.
const USES = { 1: ['विद्यालय  SCHOOL', 'इंटर कॉलेज', 'PUBLIC SCHOOL'], 2: ['क्लीनिक  CLINIC', 'नर्सिंग होम', 'अस्पताल  HOSPITAL'], 3: ['मेडिकल स्टोर  CHEMIST', 13], 4: ['बैंक  BANK', 'ए टी एम  ATM'], 5: ['होटल  HOTEL', 'GUEST HOUSE'], 6: [0, 1, 4, 5, 14, 16, 19, 31], 7: [6, 22, 30], 8: [3, 7, 37], 9: [8, 35, 17], 10: [10, 23, 38], 11: ['कोचिंग सेंटर  COACHING', 25, 32], 12: ['पैथोलॉजी लैब  LAB'], 13: ['पुस्तकालय  LIBRARY', 12], 14: ['ब्यूटी पार्लर', 2], 15: ['हार्डवेयर स्टोर', 27, 28], 16: ['ज्वैलर्स  JEWELLERS', 18, 'सर्राफा भंडार'], 17: ['साड़ी सेंटर', 'चूड़ी केंद्र  BANGLES', 'कपड़ा भंडार', 6], mandir: ['मंदिर'], masjid: ['मस्जिद'], gurudwara: ['गुरुद्वारा साहिब'] };
export const useSigns = {}; export const signText = [];
/** the kind of room behind each shop board (row in SHOPS), and behind each real use of a building */
export const BY_SIGN = 'food food barber mobile food food clothes mobile repair hotel general general books chemist food mobile food repair jewel food gym repair clothes general general books general general general general clothes food books general general repair general mobile general books'.split(' ');
export const BY_USE = { 2: 'ward', 3: 'chemist', 4: 'bank', 5: 'hotel', 6: 'food', 7: 'clothes', 8: 'mobile', 9: 'repair', 10: 'general', 11: 'books', 12: 'chemist', 13: 'books', 14: 'barber', 15: 'general', 16: 'jewel', 17: 'clothes' };
export const SIGN_COLS = 4, SIGN_ROWS = 40, SHOP_COUNT = SHOPS.length, landmarkIndex = {};
export function signAtlas(aniso) {
  const W = 512, H = 128, r = rng(5), list = SHOPS.map((t, i) => [t, ...PAL[(i * 7 + (i / 10 | 0)) % PAL.length]]);
  while (list.length < 48) list.push(list[list.length - SHOPS.length]);
  for (const k in LANDMARK_SIGNS) { landmarkIndex[k] = list.length; list.push(LANDMARK_SIGNS[k]); }
  for (const k in USES) useSigns[k] = USES[k].map((t, i) => typeof t === 'number' ? t : list.push([t, ...(k === 'mandir' ? ['#e8801c', '#fff6d8'] : k === 'masjid' ? ['#1e6b45', '#ffffff'] : k === 'gurudwara' ? ['#1d3f7a', '#ffd34d'] : k === '2' ? ['#ffffff', '#b3201b'] : k === '3' ? ['#1e7a4a', '#ffffff'] : k === '4' ? ['#17305e', '#ffffff'] : PAL[(+k * 3 + i) % PAL.length])]) - 1);
  list.forEach((l, j) => { signText[j] = l[0]; });
  const c = canvas(W * SIGN_COLS, H * SIGN_ROWS, g => {
    g.fillStyle = '#777'; g.fillRect(0, 0, 9999, 9999); g.textAlign = 'center'; g.textBaseline = 'middle';
    list.forEach(([t, bg, fg, plain], i) => {
      const x = i % SIGN_COLS * W, y = (i / SIGN_COLS | 0) * H; g.fillStyle = bg; g.fillRect(x, y, W, H); if (!plain) { g.strokeStyle = fg; g.lineWidth = 5; g.strokeRect(x + 9, y + 9, W - 18, H - 18); }
      if (t.includes('|')) { g.fillStyle = fg; t.split('|').forEach((q, j) => { let s = 58; do g.font = `700 ${s}px Khand, "Noto Sans Devanagari", sans-serif`; while (g.measureText(q).width > W - 40 && (s -= 3) > 20); g.fillText(q, x + W / 2, y + H * (j ? .73 : .31)); }); return; } let s = 68; do g.font = `700 ${s}px Khand, "Noto Sans Devanagari", "Kohinoor Devanagari", sans-serif`; while (g.measureText(t).width > W - 50 && (s -= 3) > 20);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillText(t, x + W / 2 + 3, y + H / 2 + 7); g.fillStyle = fg; g.fillText(t, x + W / 2, y + H / 2 + 4);
      for (let k = 0; k < 30; k++) { g.fillStyle = `rgba(70,50,30,${r() * .12})`; g.fillRect(x + r() * W, y + r() * H, 3 + r() * 40, 2 + r() * 5); }
    });
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t;
}
/** the boards with real business names: rows of [x, z, text, room kind], drawn on one sheet */
export const NAME_COLS = 12;
const KIND_PAL = { ward: [['#ffffff', '#b3201b'], ['#1d6fa5', '#ffffff']], chemist: [['#1e7a4a', '#ffffff'], ['#ffffff', '#1e7a4a']], bank: [['#17305e', '#ffffff'], ['#ffffff', '#17305e']], jewel: [['#5a1220', '#ffd98a'], ['#1c1a17', '#e9c46a']], hotel: [['#6b2060', '#ffd34d'], ['#1c2b3a', '#ffffff']], '': [['#fbf7ec', '#17305e'], ['#1d3f7a', '#ffffff'], ['#fff3c4', '#7a1410']] };
export function nameAtlas(list, aniso, low) {
  const W = low ? 168 : 336, H = low ? 38 : 76, rows = Math.max(1, Math.ceil(list.length / NAME_COLS)), k = W / 336;
  const c = canvas(W * NAME_COLS, H * rows, g => {
    g.textAlign = 'center'; g.textBaseline = 'middle'; const r = rng(11);
    list.forEach(([, , t, kind], i) => {
      const P = KIND_PAL[kind] || PAL, [bg, fg] = P[(i * 7 + (i / 10 | 0)) % P.length], L = t.split('|'); g.setTransform(k, 0, 0, k, i % NAME_COLS * W, (i / NAME_COLS | 0) * H); g.fillStyle = bg; g.fillRect(0, 0, 336, 76); g.strokeStyle = fg; g.lineWidth = 2.5; g.strokeRect(5, 5, 326, 66); g.fillStyle = fg;
      L.forEach((q, j) => { let s = L.length > 1 ? (j ? 28 : 34) : 44; do g.font = `700 ${s}px Khand, "Noto Sans Devanagari", "Kohinoor Devanagari", sans-serif`; while (g.measureText(q).width > 308 && (s -= 2) > 12); g.fillText(q, 168, L.length > 1 ? (j ? 56 : 25) : 41); });
      for (let n = 0; n < 8; n++) { g.fillStyle = `rgba(70,50,30,${r() * .1})`; g.fillRect(r() * 300, r() * 72, 3 + r() * 30, 1 + r() * 3); }
    });
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t;
}
export function roadTexture(aniso) { // left half plain, right half with painted lines; 8 m long
  const c = canvas(512, 512, (g, W, H) => {
    const r = rng(9); g.fillStyle = '#bdb8b0'; g.fillRect(0, 0, W, H); speck(g, W, H, r, 9000, .07);
    for (let i = 0; i < 26; i++) { blot(g, r, `rgba(${r() < .6 ? '90,86,80' : '215,205,190'},.16)`, r() * W, r() * H, 8 + r() * 30, 10 + r() * 50, r()); }
    for (const x of [0, 256]) for (const e of [[0, 1], [256, -1]]) { const q = g.createLinearGradient(x + e[0], 0, x + e[0] + e[1] * 34, 0); q.addColorStop(0, 'rgba(196,168,126,.75)'); q.addColorStop(1, 'rgba(196,168,126,0)'); g.fillStyle = q; g.fillRect(x, 0, 256, H); }
    g.fillStyle = 'rgba(255,255,255,.82)'; g.fillRect(256 + 124, 40, 8, 230); g.fillRect(256 + 24, 0, 5, H); g.fillRect(256 + 227, 0, 5, H); speck(g, W, H, r, 1500, .08);
  });
  const t = new THREE.CanvasTexture(c); t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t;
}
export function noiseTexture() {
  const c = canvas(256, 256, g => { const r = rng(3); g.fillStyle = '#d2d2d2'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 90; i++) { g.fillStyle = r() < .5 ? 'rgba(112,104,92,.13)' : 'rgba(255,250,238,.13)'; const x = r() * 256, y = r() * 256, a = 8 + r() * 34; for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) { g.beginPath(); g.ellipse(x + dx, y + dy, a, a * .6, 1, 0, 7); g.fill(); } } speck(g, 256, 256, r, 4200, .16); });
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
export function cropTexture() { // three crops across: cane, mustard, wheat
  const c = canvas(384, 128, g => { const r = rng(4);[['#38551f', ['#7da23a', '#a6bd58', '#4f7527', '#c2b768']], ['#4a6a22', ['#7c9a34', '#f0cc1c', '#f7dc3e', '#5d7f2b']], ['#4f7a2a', ['#7fae3e', '#9cc455', '#5f8c33', '#b4c76a']]].forEach(([b, cs], k) => { g.save(); g.beginPath(); g.rect(k * 128, 0, 128, 128); g.clip(); g.fillStyle = b; g.fillRect(k * 128, 0, 128, 128); for (let i = 0; i < 620; i++) { g.strokeStyle = cs[r() * 4 | 0]; g.lineWidth = 1 + r() * 2.2; const x = k * 128 + r() * 128, y = r() * 150; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 13, y - 14 - r() * 26); g.stroke(); } g.restore(); }); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function glowTexture() { const c = canvas(64, 64, g => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.4, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }); return new THREE.CanvasTexture(c); }
