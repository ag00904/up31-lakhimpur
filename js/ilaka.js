// Names of the mohallas with the middle of each, worked out from the addresses of shops, schools and offices in open place data (Overture Maps, 2026).
// [name, x, z, reach in metres]. The borders between them are not known: a spot belongs to the nearest name within reach.
export const ILAKA = [
  ['Mishrana', 480, -570, 170], ['Imli Chauraha', 710, -835, 90], ['Civil Lines', 790, -925, 190], ['Kapoorthala', 1130, -905, 230], ['Hidayat Nagar', 1420, -800, 260], ['Naurangabad', 1540, -390, 330], ['Naurangabad', 1880, -200, 300],
  ['Khaprail Bazar', 190, -330, 190], ['Sankata Devi', -60, -550, 170], ['Arjunpurwa', 540, -1000, 200], ['Gotaiyabagh', -440, -690, 220], ['Udaypur Mahewa', -1080, -690, 320], ['Shastri Nagar', -211, -850, 200], ['Hathipur', 68, -1053, 210], ['Barkherwa', -330, 820, 200],
  ['Idgah', -185, -150, 200], ['Arvind Nagar', -850, 129, 280], ['Rajgarh', -210, 480, 260], ['Ram Nagar', -978, 412, 230], ['Basant Vihar', -1142, 620, 200], ['Maharaj Nagar', 740, 640, 190], ['Bahadur Nagar', 560, 340, 200], ['Nai Basti', 330, 90, 190],
  ['Police Line', 930, 420, 190], ['Kashi Nagar', 962, 930, 180], ['Awas Vikas', 915, 1120, 180], ['Patel Nagar, Sundarpuram', 250, 1035, 300], ['Sikatiha', 1280, 520, 230], ['Nirmal Nagar', 585, -1692, 280], ['Shanti Nagar', 78, -1740, 260], ['Rajapur', 1760, 1900, 420],
];
export function ilaka(x, z) { let r = '', m = 1; for (const [n, X, Z, R] of ILAKA) { const d = Math.hypot(X - x, Z - z) / R; if (d < m) { m = d; r = n; } } return r; }
