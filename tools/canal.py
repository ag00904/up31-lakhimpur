"""Finds the city canal in data/map.json and writes it back as map['canal'].

The open map has no canal, but it has the two roads on its banks (Nahar Patri): a pair that runs side by side for 5.7 km through the whole city.
Newspaper reports of January, May and August 2026 describe what lies between them: a lined canal 5 to 6 feet deep with a road on each side,
about 5.5 m wide, 4.6 km from the Don Bosco canal bridge to Gola Road, which is the length measured here.
The banks are moved apart where the open map draws them closer than two roads and a canal need.
usage: python3 tools/canal.py   (once, on a map without 'canal'); then bake data/core.json again
"""
import json, math, os
F = os.path.join(os.path.dirname(__file__), '..', 'data', 'map.json'); M = json.load(open(F)); N, EDGES = M['nodes'], M['edges']
assert 'canal' not in M, 'the canal is already in the map'
P = lambda n: (N[n][0] / 10, N[n][1] / 10)
def pts(i): e = EDGES[i]; m = e[4]; return [P(e[0])] + [(m[k] / 10, m[k + 1] / 10) for k in range(0, len(m), 2)] + [P(e[1])]
adj = {}
for i, e in enumerate(EDGES):
    for n in {e[0], e[1]}: adj.setdefault(n, []).append(i)
def walk(cur, i):
    es, nodes = [], [cur]
    while i is not None:
        es.append(i); e = EDGES[i]; p = pts(i); p = p if e[0] == cur else p[::-1]; cur = e[1] if e[0] == cur else e[0]; nodes.append(cur)
        d = math.atan2(p[-1][1] - p[-2][1], p[-1][0] - p[-2][0]); i, best = None, .9
        for k in adj[cur]:
            f = EDGES[k]
            if k in es or f[2] != 3 or f[0] == f[1]: continue
            q = pts(k); q = q if f[0] == cur else q[::-1]; a = abs((math.atan2(q[1][1] - q[0][1], q[1][0] - q[0][0]) - d + math.pi) % (2 * math.pi) - math.pi)
            if a < best: best, i = a, k
    return nodes, es
def chain(seed):
    e = EDGES[seed]; a, b = walk(e[0], seed), walk(e[1], seed); es = b[1][::-1][:-1] + a[1]; cur, line = b[0][-1], []
    for i in es: p = pts(i); p = p if EDGES[i][0] == cur else p[::-1]; cur = EDGES[i][1] if EDGES[i][0] == cur else EDGES[i][0]; line += p[1:] if line else p
    return es, line
def foot(p, L):
    best = (1e9,); s = 0
    for a, b in zip(L, L[1:]):
        dx, dz = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dz)
        if l < 1e-6: continue
        t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l / l)); q = (a[0] + dx * t, a[1] + dz * t); d = math.dist(p, q)
        if d < best[0]: best = (d, q, s + l * t, (dx / l, dz / l))
        s += l
    return best
def seed(x, z): return min((i for i, e in enumerate(EDGES) if e[2] == 3), key=lambda i: foot((x, z), pts(i))[0]) # the big road at this place
(le, L), (re, R) = chain(seed(700, 1196)), chain(seed(696, 1220)); assert not set(le) & set(re)
mid, gap = [], []; step = 8.; carry = 0.
for a, b in zip(L, L[1:]):
    l = math.dist(a, b); s = carry
    while s < l: p = (a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l); f = foot(p, R); mid.append(((p[0] + f[1][0]) / 2, (p[1] + f[1][1]) / 2)); gap.append(f[0]); s += step
    carry = s - l
def smooth(v, r): return [tuple(sum(q[j] for q in v[max(0, i - r):i + r + 1]) / len(v[max(0, i - r):i + r + 1]) for j in range(len(v[0]))) for i in range(len(v))]
gap = [max(11.6, g[0]) for g in smooth([(g,) for g in gap], 5)]; gap = [g[0] for g in smooth([(g,) for g in gap], 4)]; mid = [mid[0]] + smooth(mid, 2)[1:-1] + [mid[-1]]
total = sum(math.dist(a, b) for a, b in zip(mid, mid[1:]))
def bank(p, side): # the same place on the moved bank road
    d, q, s, (ux, uz) = foot(p, mid); k = min(len(gap) - 1, max(0, round(s / total * (len(mid) - 1)))); return round((q[0] + uz * side * gap[k] / 2) * 10), round((q[1] - ux * side * gap[k] / 2) * 10)
far = 0
for es, line in ((le, L), (re, R)):
    c = foot(line[len(line) // 2], mid); m = line[len(line) // 2]; side = 1 if (m[0] - c[1][0]) * c[3][1] - (m[1] - c[1][1]) * c[3][0] > 0 else -1; seen = set()
    for i in es:
        e = EDGES[i]; e[3] = 55; q = e[4]
        for k in range(0, len(q), 2): q[k], q[k + 1] = bank((q[k] / 10, q[k + 1] / 10), side)
        for n in e[:2]:
            if n not in seen: seen.add(n); o = P(n); N[n][0], N[n][1] = bank(o, side); far = max(far, math.dist(o, P(n)))
    print('side', side, len(es), 'edges')
bl = {n for i in le for n in EDGES[i][:2]}; br = {n for i in re for n in EDGES[i][:2]}
cross = [i for i, e in enumerate(EDGES) if (e[0] in bl and e[1] in br) or (e[1] in bl and e[0] in br)]
M['canal'] = {'line': [[round(x, 1), round(z, 1), round(g, 1)] for (x, z), g in zip(mid, gap)], 'left': le, 'right': re, 'bridges': cross}
json.dump(M, open(F, 'w'), separators=(',', ':'), ensure_ascii=False); print('canal', round(total), 'm,', len(cross), 'bridges, moved at most', round(far, 1), 'm')
