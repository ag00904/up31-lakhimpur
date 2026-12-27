"""Widths of the lanes from the space between the houses. usage: python -I build_widths.py <parquet dir> <data dir>
For every lane: rays to both sides every metre, per 16 m and side the wall that several rays meet (building outlines of the open map), the two distances added.
Where at least 45 % of a lane has houses on both sides within 14 m, its paved width is 62 % of that space, never under 3.4 m nor over the standard 5.2 m."""
import sys, json, math
import numpy as np, shapely, pyarrow.parquet as pq
from shapely.geometry import LineString, Point
from shapely import STRtree
SRC, OUT = sys.argv[1:3]; LON0, LAT0 = 80.778, 27.945; KX, KZ = 111320 * math.cos(math.radians(LAT0)), 110800; MX = 14
geo = lambda r: shapely.transform(shapely.from_wkb(r['geometry']), lambda a: np.c_[(a[:, 0] - LON0) * KX, -(a[:, 1] - LAT0) * KZ])
B = [geo(r) for r in pq.read_table(f'{SRC}/building.parquet').to_pylist()]; T = STRtree(B)
def ray(p, d):
    l = LineString([p, (p[0] + d[0] * MX, p[1] + d[1] * MX)]); return min([MX, *(Point(p).distance(l.intersection(B[i])) for i in T.query(l, 'intersects'))])
def fronts(g):
    n = max(1, round(g.length / 16)); out = []
    for k in range(n):
        D = [[], []]
        for s in np.arange(g.length * k / n + .5, g.length * (k + 1) / n, 1.):
            a, b, c = g.interpolate(s), g.interpolate(min(g.length, s + .5)), g.interpolate(max(0, s - .5)); d = math.hypot(b.x - c.x, b.y - c.y) or 1; u = ((b.x - c.x) / d, (b.y - c.y) / d)
            D[0].append(ray((a.x, a.y), (-u[1], u[0]))); D[1].append(ray((a.x, a.y), (u[1], -u[0])))
        f = [sorted(x)[min(3, len(x) - 1)] for x in D]
        if max(f) < MX - 1: out.append(sum(f))
    return out
m = json.load(open(f'{OUT}/map.json')); N = [(x / 10, z / 10) for x, z in m['nodes']]; res = {}
for i, e in enumerate(m['edges']):
    q = e[4]; g = LineString([N[e[0]], *((q[k] / 10, q[k + 1] / 10) for k in range(0, len(q), 2)), N[e[1]]])
    if e[2] != 1 or g.length < 18: continue
    F = fronts(g)
    if len(F) * 16 >= .45 * g.length:
        w = min(5.2, max(3.4, float(np.median(F)) * .62))
        if w < 5.15: res[i] = round(w * 10)
json.dump(res, open(f'{OUT}/widths.json', 'w'), separators=(',', ':')); print(len(res), 'lanes narrower than the standard')
