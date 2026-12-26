"""Put the three flyovers of the Pilibhit-Basti highway into data/map.json.

The open map has only the old road and the roundabouts at ground level. News photos show the flyover above and a one-way wide service
road on each side of it, so the old line becomes the deck, and two new roads are laid beside it. Side streets join the service road on
their own side; under the middle of the deck the two service roads meet. It also adds the wide water at Seth Ghat. Run once on the map as it came from the open data.
"""
import json, math, sys
F = sys.argv[1] if len(sys.argv) > 1 else 'data/map.json'
M = json.load(open(F))
if 'decks' in M: sys.exit('already there')
N = [[a / 10, b / 10] for a, b in M['nodes']]; E = [list(e) for e in M['edges']]; dead = set(); decks = []
HALF, OFF, SERVICE, WIDE, REACH = 6, 10.6, 7, 11, 350
at = lambda x, z: min(range(len(N)), key=lambda i: math.hypot(N[i][0] - x, N[i][1] - z))
def node(x, z): N.append([x, z]); return len(N) - 1
def pts(e): return [N[e[0]]] + [[e[4][i] / 10, e[4][i + 1] / 10] for i in range(0, len(e[4]), 2)] + [N[e[1]]]
def edge(u, v, rank, P, wide): E.append([u, v, rank, round(wide * 10), [round(c * 10, 1) for p in P for c in p], wide]); return len(E) - 1

def flyover(name, chain, ring, centre):
    """chain: points of the old road on it, west to east, with None for the crossing. ring: radius of the roundabout to dissolve."""
    c = node(*centre); around = {i for i, p in enumerate(N) if i != c and ring and math.hypot(p[0] - centre[0], p[1] - centre[1]) < ring}
    if not ring: around = {at(*centre) if at(*centre) != c else min((i for i in range(len(N)) if i != c), key=lambda i: math.dist(N[i], centre))}
    around |= {c}
    ids = [c if p is None else at(*p) for p in chain]; line = []  # (x, z, node)
    for k, i in enumerate(ids):
        if k:
            a, b = ids[k - 1], i; A = around if a == c else {a}; B = around if b == c else {b}
            hit = [j for j, e in enumerate(E) if j not in dead and e[2] == 5 and (e[0] in A and e[1] in B or e[1] in A and e[0] in B) and not (e[0] in around and e[1] in around)]
            assert hit, (name, N[a], N[b]); j = hit[0]; q = pts(E[j])[1:-1]; q = q if E[j][0] in A else q[::-1]; line += [(x, z, None) for x, z in q]; dead.update(hit)
        line.append((*N[i], i))
    for j, e in enumerate(E):
        if e[0] in around and e[1] in around: dead.add(j)
    cum = [0]
    for a, b in zip(line, line[1:]): cum.append(cum[-1] + math.dist(a[:2], b[:2]))
    mid = cum[[p[2] for p in line].index(c)]; s0, s1 = mid - REACH, mid + REACH; assert s0 > 0 and s1 < cum[-1], (name, s0, s1, cum[-1])
    def pos(s):
        k = next(k for k in range(1, len(cum)) if cum[k] >= s or k == len(cum) - 1); a, b = line[k - 1], line[k]; t = (s - cum[k - 1]) / ((cum[k] - cum[k - 1]) or 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
    def head(s): a, b = pos(max(0, s - 6)), pos(min(cum[-1], s + 6)); l = math.dist(a, b); return (b[0] - a[0]) / l, (b[1] - a[1]) / l
    def off(s, side): # to the right of the way for +1
        p, h = pos(s), head(s); d = min(s - s0, s1 - s); t = max(0, min(1, d / 42)); o = OFF * t * t * (3 - 2 * t) * side; return [p[0] - h[1] * o, p[1] + h[0] * o]
    def rel(p): # arc length and signed side distance
        best = None
        for k in range(1, len(line)):
            a, b = line[k - 1], line[k]; dx, dz = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dz) or 1; t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l / l)); d = math.dist(p, (a[0] + dx * t, a[1] + dz * t)); side = 1 if dx * (p[1] - a[1]) - dz * (p[0] - a[0]) > 0 else -1
            if best is None or d < best[1]: best = (cum[k - 1] + l * t, d, side)
        return best
    # the old road beyond both ends stays
    ends = [node(*pos(s0)), node(*pos(s1))]; old = E[[j for j in dead][0]]
    for a, b, s in ((None, ends[0], s0), (ends[1], None, s1)):
        ks = [k for k in range(len(line)) if (cum[k] < s0 - 1 if a is None else cum[k] > s1 + 1)]; run = [(cum[k], line[k]) for k in ks]
        if a is not None: run = [(s1, (*N[a], a))] + run
        else: run = run + [(s0, (*N[b], b))]
        start = 0
        for k in range(1, len(run)):
            if run[k][1][2] is not None: edge(run[start][1][2], run[k][1][2], 5, [p[1][:2] for p in run[start + 1:k]], 13); start = k
    # side streets join the service road on their side
    joints = {-1: [], 1: []}; on = {p[2]: cum[k] for k, p in enumerate(line) if p[2] is not None and s0 - 1 <= cum[k] <= s1 + 1}
    for i in around: on[i] = mid
    made = {}
    # at the crossing itself the service road is met where the side road's own straight line reaches it
    for side in (-1, 1):
        far = []
        for j, e in enumerate(E):
            if j in dead: continue
            for q in (0, 1):
                if e[q] in around: P = pts(e); P = P if q == 0 else P[::-1]; f = next((p for p in P[1:] if rel(p)[1] > OFF), P[-1]); far += [f] if rel(f)[2] == side else []
        if not far: continue
        f = [sum(p[k] for p in far) / len(far) for k in (0, 1)]; t = OFF / rel(f)[1]; p = [N[c][k] + (f[k] - N[c][k]) * t for k in (0, 1)]; s = rel(p)[0]
        if abs(s - mid) < 12: made[side, mid] = node(*off(s, side)); joints[side].append((s, made[side, mid]))
    for j, e in enumerate(E):
        if j in dead: continue
        for q in (0, 1):
            if e[q] not in on: continue
            P = pts(e); P = P if q == 0 else P[::-1]; far = next((p for p in P[1:] if rel(p)[1] > OFF), P[-1]); r = rel(far); side = r[2]; s = max(s0 + 12, min(s1 - 12, on[e[q]] if on[e[q]] != mid else mid))
            if (side, s) not in made: made[side, s] = node(*off(s, side)); joints[side].append((s, made[side, s]))
            inner = P[1:-1]
            while inner and rel(inner[0])[1] < OFF + 1: inner.pop(0)
            if q: inner = inner[::-1]
            e[q] = made[side, s]; e[4] = [round(c * 10, 1) for p in inner for c in p]
    lanes = []
    for side in (-1, 1):
        if (side, mid) not in made: made[side, mid] = node(*off(mid, side)); joints[side].append((mid, made[side, mid]))
        J = [(s0, ends[0])] + sorted(joints[side]) + [(s1, ends[1])]
        for (a, u), (b, v) in zip(J, J[1:]):
            S = sorted({s for s in [*(s0 + 7 * k for k in range(1, 7)), *(s1 - 7 * k for k in range(1, 7)), *(c for c in cum)] if a + 3 < s < b - 3}); lanes.append(edge(u, v, 3, [off(s, side) for s in S], SERVICE))
    under = edge(made[-1, mid], made[1, mid], 3, [], 13)
    deck = edge(*ends, 5, [p[:2] for k, p in enumerate(line) if s0 + 4 < cum[k] < s1 - 4], WIDE); decks.append(dict(name=name, edge=deck, lanes=lanes, under=under, half=HALF, top=6.9))
    print(name, 'length', round(s1 - s0), 'side roads', {k: len(v) for k, v in joints.items()}, 'ends', [[round(c) for c in N[i]] for i in ends])

flyover('Rajapur', [(817, 2109), (986, 2142), (995, 2144), (1205, 2184), None, (1461, 2234), (1579, 2255), (1634, 2259), (1703, 2257)], 0, (1331.9, 2208.5))
flyover('LRP', [(-936, 739), (-819, 853), (-767, 902), (-721, 946), (-573.6, 1087.7), (-544.7, 1114.5), None, (-483.9, 1167.3), (-449, 1201), (-403, 1246), (-358, 1289), (-290, 1355), (-258, 1387), (-235, 1409)], 21, (-513, 1139))
flyover('Chhauchh', [(-1801, -94), (-1786, -80), (-1672, 27), (-1653, 46), (-1626, 72), (-1587, 111), (-1568, 129), None, (-1335, 353), (-1315, 372), (-1305, 381), (-1290, 396), (-1210, 473)], 12, (-1470, 221))
keep = [j for j in range(len(E)) if j not in dead]; new = {j: k for k, j in enumerate(keep)}
for d in decks: d['edge'] = new[d['edge']]; d['lanes'] = [new[j] for j in d['lanes']]; d['under'] = new[d['under']]
M['nodes'] = [[round(a * 10), round(b * 10)] for a, b in N]; M['edges'] = [E[j] for j in keep]; M['decks'] = decks
# At Seth Ghat the Ul is held back and stands wide in front of the steps (news photos of the Chhath puja, November 2026)
sx, sz, h = 890.4, -2080.3, 2.696; C, S = math.cos(h), math.sin(h)
M['water'].append([[round(sx + x * C + z * S, 1), round(sz - x * S + z * C, 1)] for x, z in [(-26, 12.6), (-13, 11.7), (13, 11.7), (26, 12.6), (32, 22), (24, 36), (0, 41), (-22, 37), (-33, 24)]])
json.dump(M, open(F, 'w'), separators=(',', ':'), ensure_ascii=False)
