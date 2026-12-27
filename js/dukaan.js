// Names over the shops: real ones hung along their own street, and a few hundred invented local boards for shops nobody has listed.
import { hash, clamp } from './util.js';
import { trade } from './khuli.js';

/* ---------- invented boards ---------- */
const FAMILY = 'गुप्ता वर्मा मिश्रा अवस्थी शुक्ला त्रिवेदी जायसवाल रस्तोगी साहू कश्यप मौर्या यादव श्रीवास्तव दीक्षित बाजपेयी पाण्डेय तिवारी राठौर सिंह अग्रवाल अंसारी सिद्दीकी खान कुशवाहा गौतम सक्सेना लोधी कुरैशी अरोड़ा सैनी'.split(' ');
const LUCK = 'शिवम,बालाजी,माँ संकटा,श्री राम,ओम,लक्ष्मी,गणेश,अन्नपूर्णा,राधे राधे,बजरंग,साईं,दुर्गा,माँ वैष्णो,भोले नाथ,गोमती,शारदा,तराई,जनता,भारत,न्यू भारत,अपना,लकी,स्टार,राज,सागर,आशीर्वाद,संगम,नवीन,सुपर,रॉयल'.split(',');
const ENG = 'Gupta,Verma,Mishra,Awasthi,Shukla,Jaiswal,Rastogi,Sahu,Maurya,Siddiqui,Ansari,Balaji,Shivam,Om Sai,Maa Durga,Shri Ram,New Star,Royal,Bharat,Lucky'.split(',');
// what a shop of each kind calls itself: [family names, lucky names, English] and how common the kind is on an ordinary street
const TRADE = {
  general: [40, ['किराना स्टोर', 'जनरल स्टोर', 'प्रोविजन स्टोर', 'ट्रेडर्स', 'हार्डवेयर एंड पेंट्स', 'बर्तन भंडार', 'सीमेंट सरिया भंडार', 'फर्नीचर हाउस', 'प्लास्टिक सेंटर', 'पूजा सामग्री भंडार', 'खाद बीज भंडार', 'आटा चक्की', 'सेनेटरी स्टोर', 'टेंट हाउस', 'पान भंडार'], ['General Store', 'Kirana Store', 'Traders', 'Hardware', 'Gift Centre']],
  clothes: [18, ['वस्त्रालय', 'साड़ी सेंटर', 'गारमेंट्स', 'क्लॉथ हाउस', 'टेलर्स', 'फुटवियर', 'रेडीमेड सेंटर', 'चूड़ी महल', 'सूट कलेक्शन'], ['Garments', 'Fashion Point', 'Footwear', 'Boutique']],
  food: [18, ['मिष्ठान भंडार', 'चाट कॉर्नर', 'टी स्टॉल', 'स्वीट्स', 'भोजनालय', 'डेयरी', 'जूस कॉर्नर', 'समोसा सेंटर', 'बेकरी'], ['Sweets', 'Bakers', 'Fast Food', 'Cafe']],
  mobile: [16, ['मोबाइल सेंटर', 'इलेक्ट्रॉनिक्स', 'इलेक्ट्रिकल्स', 'जन सेवा केंद्र', 'बैटरी सर्विस', 'कूलर पंखा सेंटर', 'फोटो स्टूडियो'], ['Mobile Shop', 'Electronics', 'Computers', 'Digital Studio']],
  repair: [14, ['ऑटो पार्ट्स', 'साइकिल स्टोर', 'टायर वर्क्स', 'बाइक रिपेयरिंग सेंटर', 'वेल्डिंग वर्क्स', 'मोटर वाइंडिंग'], ['Auto Parts', 'Motors', 'Tyre House']],
  chemist: [9, ['मेडिकल स्टोर', 'मेडिकल एजेंसी', 'औषधि भंडार', 'आयुर्वेदिक स्टोर'], ['Medical Store', 'Medicos', 'Pharmacy']],
  books: [6, ['पुस्तक भंडार', 'बुक डिपो', 'स्टेशनरी मार्ट', 'प्रिंटिंग प्रेस', 'फोटो स्टेट'], ['Book Depot', 'Stationers', 'Cyber Cafe']],
  barber: [9, ['हेयर कटिंग सैलून', 'जेंट्स पार्लर', 'ब्यूटी पार्लर', 'हेयर ड्रेसर'], ['Hair Saloon', 'Beauty Parlour']],
  jewel: [6, ['ज्वैलर्स', 'आभूषण भंडार', 'सर्राफ', 'स्वर्णकार'], ['Jewellers']],
  hotel: [2, ['गेस्ट हाउस', 'होटल'], ['Guest House']], ward: [3, ['क्लीनिक', 'दन्त चिकित्सालय', 'होम्यो हॉल', 'चश्मा घर'], ['Dental Care', 'Clinic']], bank: [1, ['ग्राहक सेवा केंद्र'], ['Mini Bank']], gym: [1, ['जिम', 'व्यायामशाला'], ['Fitness Club']] };
const KINDS = Object.keys(TRADE), SUM = KINDS.reduce((a, k) => a + TRADE[k][0], 0);
/** `count` different boards, shared out among the kinds: [text, kind] */
export function localBoards(count) {
  const out = [], seen = new Set(); for (const [q, k] of KINDS.entries()) { const [w, hi, en] = TRADE[k], n = Math.max(3, Math.round(count * w / SUM)), at = (L, h) => L[hash(h) * L.length | 0];
    for (let i = 0, t = 0; i < n && t < n * 9; t++) { const h = q * 91.7 + t * 3.31, e = hash(h) < .24, first = e ? at(ENG, h + 1) : hash(h + 2) < .56 ? (hash(h + 5) < .16 ? 'न्यू ' : '') + at(FAMILY, h + 3) : at(LUCK, h + 3), last = (e ? en : hi)[e ? hash(h + 4) * en.length | 0 : t % hi.length], s = first + ' ' + last; if (seen.has(s)) continue; seen.add(s); out.push([s, k]); i++; } }
  return out.slice(0, count);
}
/** Puts an invented board over every shop still without a name, so that the same one never comes back within sight: always the board of that kind whose last use is farthest away. */
export function hangLocal(shops, boards, first) {
  const by = {}; boards.forEach(([, k], i) => (by[k] ||= []).push({ n: first + i, at: [] }));
  for (const s of shops) { let kind = s.kind; if (!kind) { let r = hash(s.b.i * 4.7 + s.a * 9.1) * SUM; kind = KINDS.find(k => (r -= TRADE[k][0]) < 0) || 'general'; }
    const L = by[kind] || by.general, o = hash(s.b.i * 1.3 + s.a * 2.9) * L.length | 0; let best = null, bd = -1; for (let i = 0; i < L.length && bd < 1e6; i++) { const c = L[(i + o) % L.length]; let d = 1e6; for (const [x, z] of c.at) d = Math.min(d, (x - s.x) ** 2 + (z - s.z) ** 2); if (d > bd) { bd = d; best = c; } }
    best.at.push([s.x, s.z]); (s.b.loc ||= {})[s.a] = best.n; }
}

/* ---------- real names along their street ---------- */
/** the shop fronts that look on to a street, in order along it */
export function alongLine(line, shops) {
  const cum = [0]; for (let i = 1; i < line.length; i++) cum.push(cum[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const F = []; for (const f of shops) { let q = null; for (let i = 1; i < line.length; i++) { const [ax, az] = line[i - 1], ux = line[i][0] - ax, uz = line[i][1] - az, l = Math.hypot(ux, uz) || 1, t = clamp(((f.x - ax) * ux + (f.z - az) * uz) / l / l, 0, 1), px = ax + ux * t - f.x, pz = az + uz * t - f.z, d = Math.hypot(px, pz); if (!q || d < q.d) q = { d, px, pz, s: cum[i - 1] + l * t }; } if (q.d < 24 && (q.px * Math.sin(f.b.th) + q.pz * Math.cos(f.b.th)) / q.d > .6) F.push({ ...f, s: q.s }); }
  return F.sort((a, b) => a.s - b.s);
}
/** `shops` are free fronts [{ b, a, x, z }], `list` the numbers of the names. They are spread over the whole street, shops before houses; the order is not known, so it is mixed. Returns the ones that found no place. */
export function hangAlong(line, list, shops, hang) {
  const F = alongLine(line, shops); let own = F.filter(f => f.b.kind === 1); if (own.length < list.length) { const more = F.filter(f => f.b.kind !== 1), n = Math.min(more.length, list.length - own.length); own = [...own, ...Array.from({ length: n }, (_, i) => more[(i + .5) * more.length / n | 0])].sort((a, b) => a.s - b.s); }
  const mixed = [...list].sort((a, b) => hash(a * 7.13) - hash(b * 7.13)), n = Math.min(mixed.length, own.length); for (let i = 0; i < n; i++) hang(mixed[i], own[(i + .5) * own.length / n | 0]); return mixed.slice(n);
}

/* ---------- the drawing ---------- */
// small print under the name, by kind of shop
const PRINT = { bartan: ['स्टील  पीतल  तांबा के बर्तन', 'शादी के बर्तन उचित दाम पर'], hardware: ['पेंट  पाइप  ताले  औजार', 'सभी सामान उचित दाम पर'], puja: ['हवन एवं पूजन सामग्री', 'माला  चुनरी  अगरबत्ती'], furniture: ['कुर्सी  मेज  पलंग  अलमारी'], shoes: ['जूते  चप्पल  सैंडल', 'जेंट्स  लेडीज  किड्स'], bangles: ['चूड़ी  कंगन  बिंदी  मेहंदी'], tea: ['चाय  समोसा  चाट', 'ताज़ा एवं गरम'], electric: ['पंखा  कूलर  मिक्सी  प्रेस', 'बिक्री एवं मरम्मत'], cycle: ['साइकिल एवं स्पेयर पार्ट्स'] };
const SMALL = { general: ['थोक व फुटकर विक्रेता', 'हमारे यहाँ सभी सामान उपलब्ध है'], clothes: ['साड़ी  सूट  लहंगा  शर्टिंग', 'फैन्सी कपड़ों के विक्रेता', 'जेंट्स  लेडीज  किड्स'], food: ['शुद्ध एवं ताज़ा', 'शादी पार्टी के ऑर्डर लिए जाते हैं', 'चाय  नाश्ता  मिठाई'], mobile: ['सेल  सर्विस  रिचार्ज', 'पंखा  कूलर  मिक्सी  प्रेस', 'सभी कम्पनी के सामान'], repair: ['सभी गाड़ियों का काम होता है', 'स्पेयर पार्ट्स  टायर  ट्यूब'], chemist: ['अंग्रेजी व आयुर्वेदिक दवाएं', 'दवाएं उचित मूल्य पर'], books: ['कॉपी  किताब  स्टेशनरी', 'फोटो कॉपी  लेमिनेशन'], barber: ['फेशियल  मसाज  डाई', 'पहले आप की सेवा'], jewel: ['सोने चाँदी के आभूषण', 'हॉलमार्क ज्वैलरी'], hotel: ['ए.सी.  नॉन ए.सी. कमरे'], ward: ['समय  10 से 2   5 से 8'], bank: ['जमा  निकासी  खाता'], gym: ['सुबह 5 से रात 10'] };
// white sheets with a coloured name are the commonest in the town's photographs, then plain coloured sheets; dark ones with English letters are the smarter shops
const INK = ['#8f1d3a', '#c01f26', '#17408a', '#0f6b46', '#a8301c', '#3a2a7a', '#b0106a'], BAND = ['#17408a', '#8f1d3a', '#0f6b46', '#c8202c', '#d9801a', '#23303c'];
const PLAIN = [['#17408a', '#ffffff'], ['#8a1f2c', '#ffffff'], ['#c8202c', '#ffe14a'], ['#0f6b46', '#ffffff'], ['#f0b81e', '#a3171c'], ['#1c6f9c', '#ffffff'], ['#d9581a', '#ffffff'], ['#5b2a78', '#ffd34d'], ['#ffd94a', '#17408a'], ['#2b2f36', '#f4d58a']];
const FACE = { hi: '"Khand", "Noto Sans Devanagari", "Kohinoor Devanagari", sans-serif', slab: 'Georgia, "Times New Roman", serif', wide: '"Arial Black", "Helvetica Neue", Arial, sans-serif', hand: '"Mukta", "Noto Sans Devanagari", sans-serif' };
const GLYPH = {
  chemist: g => { g.fillRect(-5, -16, 10, 32); g.fillRect(-16, -5, 32, 10); }, ward: g => { g.fillRect(-5, -16, 10, 32); g.fillRect(-16, -5, 32, 10); },
  mobile: g => { g.fillRect(-9, -17, 18, 34); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#9fd0ea'; g.fillRect(-7, -13, 14, 24); },
  jewel: g => { g.lineWidth = 5; g.beginPath(); g.arc(0, 5, 11, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-6, -8); g.lineTo(6, -8); g.lineTo(0, -17); g.fill(); },
  food: g => { g.beginPath(); g.arc(0, 0, 14, 0, Math.PI); g.fill(); g.fillRect(-17, -3, 34, 4); g.lineWidth = 2; for (const x of [-6, 0, 6]) { g.beginPath(); g.moveTo(x, -7); g.quadraticCurveTo(x + 5, -11, x, -16); g.stroke(); } },
  repair: g => { g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 12, 0, 7); g.stroke(); g.lineWidth = 2; for (let a = 0; a < 6; a++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 12, Math.sin(a) * 12); g.stroke(); } },
  clothes: g => { g.beginPath(); for (const [x, y] of [[-7, -14], [-19, -6], [-13, 3], [-9, 0], [-9, 16], [9, 16], [9, 0], [13, 3], [19, -6], [7, -14], [0, -9]]) g.lineTo(x, y); g.fill(); },
  books: g => { g.fillRect(-17, -11, 15, 22); g.fillRect(2, -11, 15, 22); }, barber: g => { g.lineWidth = 3; g.beginPath(); g.arc(-7, 11, 5, 0, 7); g.moveTo(12, 11); g.arc(7, 11, 5, 0, 7); g.moveTo(-4, 7); g.lineTo(9, -16); g.moveTo(4, 7); g.lineTo(-9, -16); g.stroke(); },
  general: g => { g.beginPath(); g.moveTo(-14, -6); g.lineTo(14, -6); g.lineTo(10, 15); g.lineTo(-10, 15); g.fill(); g.lineWidth = 3; g.beginPath(); g.arc(0, -6, 9, Math.PI, 0); g.stroke(); } };
/** one board, 336 by 76. `place` is the small line with the street. */
export function drawBoard(g, text, kind, seed, place) {
  const h = i => hash(seed * 1.37 + i * 5.1), L = text.split('|'), latin = !/[\u0900-\u097f]/.test(text), pick = (A, i) => A[h(i) * A.length | 0], smart = latin && ['clothes', 'jewel', 'food', 'hotel', 'barber', 'gym', ''].includes(kind), t = h(1), W = 336, H = 76;
  const type = smart && t < .3 ? 'dark' : kind === 'ward' || kind === 'bank' ? (t < .6 ? 'white' : 'plain') : t < .44 ? 'white' : t < .72 ? 'plain' : t < .87 ? 'block' : 'two', small = PRINT[trade(kind, text)] || SMALL[kind], tag = small && (h(2) < .8 ? /किराना|Kirana/.test(text) ? 'उचित दाम  सही तौल' : pick(small, 3) : ''), face = latin ? smart && h(4) < .5 ? FACE.slab : h(4) < .7 ? FACE.wide : FACE.hi : FACE.hi, fat = face === FACE.slab ? 700 : 700;
  if (h(11) > .55 || L.length > 1) place = ''; let bg = '#f5f2ea', ink = pick(INK, 5), band = pick(BAND, 6), x0 = 0; if (type === 'plain') [bg, ink] = pick(PLAIN, 5); if (type === 'dark') { bg = pick(['#1c1a1a', '#2a1620', '#10222e'], 5); ink = pick(['#f2e6c8', '#ffffff', '#e8bd62'], 6); }
  if (kind === 'chemist' && h(7) < .7) { ink = type === 'white' ? pick(['#0f6b46', '#c01f26'], 5) : ink; band = '#0f6b46'; } g.fillStyle = bg; g.fillRect(0, 0, W, H);
  if (type === 'two') { const [a, b, c] = pick([['#ffdf3a', '#f0791c', '#a3171c'], ['#fdf6d8', '#9fd0ea', '#17408a'], ['#e0302c', '#8a1420', '#ffe14a'], ['#d7efc4', '#3d9a5a', '#0c3f2a'], ['#fbe3ee', '#e0689c', '#6a1040']], 5), q = g.createLinearGradient(0, 0, h(6) < .5 ? W : 0, H); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, W, H); ink = c; }
  const under = tag && type !== 'dark' && L.length < 2; if (type === 'block') { x0 = 54; g.fillStyle = band; g.fillRect(0, 0, x0, H); if (GLYPH[kind]) { g.save(); g.translate(27, 37); g.fillStyle = g.strokeStyle = '#fff'; GLYPH[kind](g); g.restore(); } }
  if (under && type !== 'plain') { g.fillStyle = band; g.fillRect(x0, 59, W - x0, 17); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; const cx = (x0 + W) / 2, room = W - x0 - 22, set = (q, s, y, col, f = face, w = fat) => { do g.font = `${w} ${s}px ${f}`; while (g.measureText(q).width > room && (s -= 1.5) > 8); g.fillStyle = col; if (type === 'two' && s > 16) { g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = ink === '#ffe14a' ? '#5a0c10' : '#fffbe8'; g.strokeText(q, cx, y); } g.fillText(q, cx, y); }, up = latin && face !== FACE.slab && h(8) < .6 ? text.toUpperCase().split('|') : L;
  if (up.length > 1) { set(up[0], latin ? 28 : 36, 25, ink); set(up[1], latin ? 19 : 25, 57, type === 'white' ? band : ink); }
  else { const top = place && type !== 'dark', y = top ? (under ? 38 : 44) : under ? 32 : 40; set(up[0], latin ? 36 : top && under ? 38 : 47, y, ink); if (place && type !== 'dark') { g.font = `600 9.5px ${FACE.hand}`; g.fillStyle = type === 'white' || type === 'block' ? '#4a4a55' : ink; g.fillText(place, cx, 10); } if (under) set(tag, 12.5, 68, type === 'plain' ? ink : '#fff', FACE.hand, 600); if (type === 'dark') { g.fillStyle = ink; g.globalAlpha = .7; g.fillRect(cx - 40, 63, 80, 1.5); g.globalAlpha = 1; } }
  if (type === 'plain' && h(9) < .5) { g.strokeStyle = ink; g.lineWidth = 2; g.strokeRect(4, 4, W - 8, H - 8); }
  // sun, dust and rust from the frame
  const old = h(10); g.fillStyle = `rgba(214,200,170,${old * .22})`; g.fillRect(0, 0, W, H); const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, 'rgba(70,52,34,.2)'); q.addColorStop(.25, 'rgba(70,52,34,0)'); q.addColorStop(.85, 'rgba(70,52,34,0)'); q.addColorStop(1, `rgba(70,52,34,${.1 + old * .25})`); g.fillStyle = q; g.fillRect(0, 0, W, H); for (let n = 0; n < 9; n++) { g.fillStyle = `rgba(80,56,34,${h(20 + n) * .14})`; g.fillRect(h(30 + n) * W, 0, 1 + h(40 + n) * 3, h(50 + n) * H); }
}
