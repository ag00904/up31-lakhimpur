// Chaurai: how wide the roads are. The open map gives lines without widths, so every type of road first gets a standard width (tools/build_map.py). Here the named roads are set
// right, one by one. how: 'report' a figure from a newspaper report, 'photo' judged from a photograph by what stands on the road, 'type' the national standard for a road of that
// type, 'space' from the measured space between the houses. Sources in COMPONENTS.md, section 6b. Lanes: data/widths.json, made by tools/build_widths.py from the building outlines.
import { hash } from './util.js';
/** Sankata Devi Chauraha to Sadar Chauraha */
export const SARAFA = [[-79, -548], [-63, -534], [-9, -494], [1, -486], [60, -445], [103, -415], [133, -394], [170, -369], [199, -348], [227, -328], [250, -313]];
/** Sadar Chauraha to Arya Kanya Chauraha */
export const MAIN = [[251, -312], [343, -393], [439, -485], [474, -521]];
/** Hospital Road from Sadar Chauraha */
export const HOSP = [[250, -313], [281, -292], [307, -275], [372, -229], [448, -175], [525, -118], [548, -103], [599, -69], [670, -16]];
/** Kachehri Road from Arya Kanya Chauraha to Kalam Dawat Chauraha */
export const KACH = [[481, -528], [523, -496], [556, -501], [598, -509], [637, -516], [675, -523], [769, -539], [829, -551], [872, -559], [951, -575], [1098, -603], [1137, -606]];
/** the main road past the railway station: autos and e-rickshaws wait along it (reports of August 2026) */
export const STATION = [[-79, -548], [-47, -424], [-4, -292], [26, -192]];
/** Garhi Road from Mela Maidan Chauraha to the edge of the map, and its outer part in concrete (reports of December 2025 and February 2026) */
export const GARHI_OUT = [[-597, -1807], [-652, -1852], [-712, -1899], [-760, -1939], [-809, -1977], [-849, -2011], [-894, -2061], [-930, -2103], [-989, -2176]];
export const GARHI = [[5, -1317], [-67, -1362], [-125, -1411], [-200, -1473], [-255, -1522], [-368, -1617], [-473, -1706], [-532, -1755], ...GARHI_OUT];
/** Ghosiyana to the cremation ground, 660 m, concrete since February 2026: 8.5 m with the brick strips (report and photographs) */
export const MUKTI = [[982, -1409], [992, -1424], [1049, -1510], [1066, -1533], [1085, -1560], [1118, -1602], [1167, -1658], [1191, -1686], [1198, -1694], [1243, -1735], [1276, -1763], [1283, -1769], [1300, -1788], [1338, -1841], [1367, -1885], [1384, -1908], [1394, -1921], [1404, -1928], [1405, -1936], [1394, -1968]];
/** Kheri Road from Saujanya Chowk to the canal, and from there to Rajapur Chauraha: four lanes with a divider since spring 2026 (reports of March and May 2026) */
export const KHERI = [[847, 775], [857, 798], [876, 838], [894, 877], [909, 908], [927, 946], [954, 1005], [975, 1047], [998, 1096], [1025, 1155], [1051, 1208], [1076, 1258], [1093, 1287], [1125, 1336], [1143, 1363]];
export const RAJAPUR = [[1149, 1373], [1182, 1419], [1209, 1460], [1234, 1498], [1270, 1554], [1284, 1576], [1294, 1596], [1304, 1622], [1311, 1669], [1313, 1738], [1315, 1800], [1316, 1870], [1319, 1960], [1323, 2063], [1328, 2144], [1331, 2178]];
/** Bus Station Road from Hiralal Dharamshala to Guru Gobind Singh Chowk */
export const BUS = [[78, -136], [79, -126], [122, -96], [172, -61], [207, -37], [229, -21], [286, 23], [338, 61], [374, 90], [405, 110], [443, 136], [470, 154], [546, 206], [599, 244]];
/** from the crossing at Gandhi Vidyalaya to the chowk: divided, with a hedge (photo of July 2026) */
export const VIDYA = [[610, 73], [612, 111], [613.7, 150], [615.7, 182.4], [623.6, 237]];
/** where roadways buses wait: line, side, from and to in metres, distance from one to the next */
export const BUSES = [[BUS, -1, 586, 640, 11], [BUS, 1, 600, 640, 12], [BUS, -1, 392, 420, 11], [BUS, -1, 436, 462, 11], [BUS, 1, 424, 452, 12], [[[626, 278], [645, 340]], 1, 12, 40, 12], [[[626, 278], [645, 340]], -1, 22, 34, 14]];
/** Gola Road from Sankata Devi Chauraha over the railway to Lalpur (photograph of March 2026) */
export const GOLA = [[-77, -547], [-157, -652], [-166, -685], [-185, -741], [-205, -779], [-266, -781], [-283, -774], [-293, -769], [-328, -755], [-340, -750], [-351, -746], [-645, -992], [-700, -1037], [-761, -1088], [-810, -1130], [-860, -1171], [-964, -1256], [-1028, -1308], [-1095, -1363], [-1181, -1432], [-1241, -1482], [-1326, -1549], [-1368, -1583], [-1443, -1645], [-1530, -1715], [-1714, -1856]];
/** places left free between the motorcycles for what the shops put out; s metres along the street, d the side */
export const slot = (s, d) => Math.abs(s % 12 - 6) < 1.15 && hash(Math.floor(s / 12) * 1.9 + d * 3.3) < .6;
/** [name in data/boards.json or own points, carriageway in metres, how, brick footpath at the sides in metres, only so many metres of it, painted lines: 1 centre line, 2 double line on dark tar, 3 dark tar without lines, 4 dusty brown tar, 5 only rows of motorcycles at the edge] */
export const ROADS = [
  ['Mela Road', 10, 'report', 0, 0, 1], ['Nighasan Road', 10, 'report', 0, 0, 1], ['Sitapur Road', 10, 'report', 0, 0, 1], ['Garhi Road', 5, 'report', 2],
  ['Main Road', 7, 'space', 1.8, 0, 3], ['Khaprail Bazar', 6, 'space'], ['Hospital Road', 8, 'photo', 1.8, 0, 4], ['Seth Ghat Road, Arjunpurwa', 7, 'space'], ['Kapoorthala Road', 7, 'type'], ['Mishrana Road', 6.4, 'space'],
  ['Kachehri Road, Willoughby Road', 7, 'space', 1.8, 0, 5], ['Bus Station Road, Guru Gobind Singh Marg', 7, 'type', 1.8, 0, 5], ['Hiralal Dharamshala', 7, 'type'], ['Naurangabad Road, Aira Road', 7, 'report', 1.8, 700], ['Behjam Road', 7, 'type'],
  [GARHI_OUT, 5.5, 'report', 1.5], [MUKTI, 5.5, 'report', 1.5], [KHERI, 7, 'type', 0, 0, 5], [SARAFA, 7, 'photo', 0, 0, 2], [STATION, 10, 'report', 0, 0, 1], [GOLA, 8, 'photo', 0, 0, 1], [[[768, -539], [713, -583], [706, -589], [664, -626], [650, -640], [641, -652], [612, -695]], 7, 'photo'], [[[481, -528], [552, -614], [608, -690], [639, -732], [703, -827]], 7, 'type']];
const NH = 10; // state and district roads 7 m, two lanes; the Pilibhit to Basti highway: two lanes with paved shoulders, 7 + 2 x 1.5 m
export function onLine(e, line, segDist, r = 14, far = 0) {
  const a = e.pts[0], z = e.pts[e.pts.length - 1], q = { x: (a.x + z.x) / 2, z: (a.z + z.z) / 2 }, m = e.pts.length > 2 ? e.pts[e.pts.length >> 1] : q; let run = 0; for (let i = 1; i < line.length; i++) { const A = line[i - 1], B = line[i], L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (far && run > far) return false; run += L;
    if (segDist(A, B, q.x, q.z) > r || segDist(A, B, m.x, m.z) > r && e.pts.length < 5) continue; if (Math.abs(Math.cos(Math.atan2(z.x - a.x, z.z - a.z) - Math.atan2(B[0] - A[0], B[1] - A[1]))) > .8) return true; } return false;
}
export function widths(W, streets, lanes, segDist) {
  const fixed = e => e.deck || e.bank || W.galis.has(e) || W.dual.has(e) || W.station.includes(e); W.wideFrom = new Map(); for (const i in lanes) { const e = W.edges[i]; if (e && e.rank === 1 && !fixed(e)) { e.w = lanes[i] / 10; W.wideFrom.set(e, 'space'); } }
  for (const e of W.edges) if (e.rank === 5 && e.w === 13 && !fixed(e)) { e.w = NH; W.wideFrom.set(e, 'type'); }
  for (const e of W.edges) { if (fixed(e) || W.wideFrom.has(e)) continue; const z = e.pts[0].z, w = e.rank === 5 && e.w === 11 ? z > 1100 ? 10 : 7 : e.rank === 4 && e.w === 10 || e.rank === 3 && e.w === 8 ? 7 : 0; if (w) { e.w = w; W.wideFrom.set(e, 'type'); } }
  for (const [name, w, how, foot = 0, far = 0, lined = 0] of ROADS) { const line = typeof name === 'string' ? streets.find(s => s.name === name)?.line : name; if (!line) continue; for (const e of W.edges) { if (e.rank < 1 || fixed(e) || e.rank === 1 && e.len < 14 || !onLine(e, line, segDist, e.rank === 1 ? 8 : 13)) continue; e.w = w; W.wideFrom.set(e, how); if (foot && (!far || onLine(e, line, segDist, 13, far))) e.foot = foot; if (lined) e.lined = lined; } }
}
/** Houses whose front would now stand on the tar lose that strip at the front; the back wall stays where it is. */
export function trimFronts(W, segDist) {
  const L = W.edges.filter(e => !e.deck && (e.rank > 1 || W.wideFrom.has(e) && e.w > 5.2)), K = 40, G = new Map(); let n = 0;
  for (const e of L) for (let i = 1; i < e.pts.length; i++) { const a = e.pts[i - 1], b = e.pts[i], l = Math.hypot(b.x - a.x, b.z - a.z), S = new Set(); for (let q = 0; q <= l; q += 20) for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) S.add(Math.floor((a.x + (b.x - a.x) * q / (l || 1)) / K) + u + ',' + (Math.floor((a.z + (b.z - a.z) * q / (l || 1)) / K) + v)); for (const k of S) (G.get(k) ?? G.set(k, []).get(k)).push([[a.x, a.z], [b.x, b.z], e.w / 2 + .5]); }
  for (const b of W.buildings) { const near = G.get(Math.floor(b.x / K) + ',' + Math.floor(b.z / K)); if (!near) continue; const s = Math.sin(b.th), c = Math.cos(b.th); let cut = 0; for (let t = 0; t <= 2 && cut >= 0; t += .25) { let ok = true; for (const u of [-.5, -.25, 0, .25, .5]) { const x = b.x + u * b.w * c + (b.d / 2 - t) * s, z = b.z - u * b.w * s + (b.d / 2 - t) * c; if (near.some(([p, q, r]) => segDist(p, q, x, z) < r)) { ok = false; break; } } if (ok) { cut = t; break; } if (t === 2) cut = -1; }
    if (cut > 0 && b.d - cut > 2.4) { b.d -= cut; b.x -= s * cut / 2; b.z -= c * cut / 2; n++; } }
  return n;
}
/** In the market streets of the town a house shows its shop to the street. The outlines were given their front by a rule that often chose a side lane, so that a blank side wall stood in the row:
 * these are turned, on the same plot. Which house has a shop is a guess; that nearly all have one is what every photograph of these streets shows. */
export function turnFronts(W, streets, segDist) {
  let n = 0, m = 0; for (const st of streets) { const L = st.line; if (!L || !(st.bazar || /^(Main|Mela|Hospital|Station|Sankata|Kachehri|Bus Station|Hiralal|Kheri|Nighasan|Seth Ghat|Sitapur|Naurangabad|Gola Road, Lalpur)/.test(st.name))) continue; const x0 = Math.min(...L.map(q => q[0])) - 40, x1 = Math.max(...L.map(q => q[0])) + 40, z0 = Math.min(...L.map(q => q[1])) - 40, z1 = Math.max(...L.map(q => q[1])) + 40;
    for (const b of W.buildings) { if (b.part || b.turned || b.x < x0 || b.x > x1 || b.z < z0 || b.z > z1 || Math.hypot(b.x, b.z) > 1500) continue; let q = null; for (let i = 1; i < L.length; i++) { const [ax, az] = L[i - 1], ux = L[i][0] - ax, uz = L[i][1] - az, l2 = ux * ux + uz * uz || 1, t = Math.max(0, Math.min(1, ((b.x - ax) * ux + (b.z - az) * uz) / l2)), dx = ax + ux * t - b.x, dz = az + uz * t - b.z, d = Math.hypot(dx, dz); if (!q || d < q.d) q = { d, x: dx / d, z: dz / d }; }
      const s = Math.sin(b.th), c = Math.cos(b.th), f = q.x * s + q.z * c, l = q.x * c - q.z * s, side = Math.abs(l) > Math.abs(f); if (q.d - (side ? b.w : b.d) / 2 > 8.5) continue; b.turned = true;
      if (side) { if (b.d > 26) continue; [b.w, b.d] = [b.d, b.w]; b.th += l > 0 ? Math.PI / 2 : -Math.PI / 2; n++; } else if (f < 0) { b.th += Math.PI; n++; } if (b.kind !== 1 && b.kind !== 3 && !b.use && b.w < 24 && hash(b.i * 6.1) < (st.bazar ? .92 : .72)) { b.kind = 1; m++; } } }
  return [n, m];
}
