"""Turns Overture Maps extracts (OpenStreetMap + ML footprints) into the compact game map.
usage: python -I build_map.py <parquet dir> <output dir>"""
import sys, json, math, random, collections
import numpy as np, shapely, pyarrow.parquet as pq
from shapely.geometry import LineString, Point, box, Polygon
from shapely import STRtree
from shapely.ops import substring
SRC, OUT = sys.argv[1:3]
LON0, LAT0 = 80.778, 27.945
KX, KZ = 111320*math.cos(math.radians(LAT0)), 110800
W,S,E,N = 80.752,27.922,80.800,27.965
P = lambda lon,lat: ((lon-LON0)*KX, -(lat-LAT0)*KZ)
X0,Z1 = P(W,S); X1,Z0 = P(E,N)
BOX = box(X0,Z0,X1,Z1)
R = lambda t: pq.read_table(f'{SRC}/{t}.parquet').to_pylist()
geo = lambda r: shapely.transform(shapely.from_wkb(r['geometry']), lambda a: np.c_[(a[:,0]-LON0)*KX, -(a[:,1]-LAT0)*KZ])
rnd = random.Random(31)
WIDTH = dict(trunk=13,primary=11,secondary=10,tertiary=8,unclassified=6.4,residential=5.2,living_street=5,service=5,unknown=4.6,track=4)
RANK = dict(trunk=5,primary=5,secondary=4,tertiary=3,unclassified=2)
# --- roads -> graph
nodes={}; nxy=[]; edges=[]
def node(p):
    k=(round(p[0]),round(p[1]))
    if k not in nodes: nodes[k]=len(nxy); nxy.append((round(p[0],1),round(p[1],1)))
    return nodes[k]
rails=[]
for r in R('segment'):
    g=geo(r)
    if r['subtype']=='rail':
        c=g.intersection(BOX)
        for q in getattr(c,'geoms',[c]):
            if q.geom_type=='LineString': rails.append([[round(a,1) for a in p] for p in q.simplify(.4).coords])
        continue
    if r['class'] in ('path','footway','steps') or not g.intersects(BOX): continue
    ats=sorted({0.,1.}|{c['at'] for c in (r['connectors'] or [])})
    for a,b in zip(ats,ats[1:]):
        q=substring(g,a,b,normalized=True)
        if q.length<1.2 or not BOX.contains(q): continue
        q=q.simplify(.5); co=list(q.coords)
        u,v=node(co[0]),node(co[-1])
        if u==v and q.length<20: continue
        edges.append((u,v,RANK.get(r['class'],1 if r['class']!='track' else 0),WIDTH.get(r['class'],5),co[1:-1]))
# largest component only, so every street can be driven to
adj=collections.defaultdict(list)
for i,e in enumerate(edges): adj[e[0]].append(e[1]); adj[e[1]].append(e[0])
seen=set(); best=set()
for s in range(len(nxy)):
    if s in seen: continue
    st=[s]; comp={s}
    while st:
        for m in adj[st.pop()]:
            if m not in comp: comp.add(m); st.append(m)
    seen|=comp
    if len(comp)>len(best): best=comp
print('nodes',len(nxy),'main component',len(best))
edges=[e for e in edges if e[0] in best]
ren={}; nn=[]
def rn(i):
    if i not in ren: ren[i]=len(nn); nn.append(nxy[i])
    return ren[i]
edges=[(rn(u),rn(v),k,w,m) for u,v,k,w,m in edges]
lines=[LineString([nn[u],*m,nn[v]]) for u,v,k,w,m in edges]
hw=np.array([e[3]/2 for e in edges]); rank=np.array([e[2] for e in edges])
tree=STRtree(lines)
railg=[LineString(r) for r in rails]
# --- places: only used as a density signal (where the bazaars are); no business names are exported
pl=[P(*shapely.from_wkb(r['geometry']).coords[0]) for r in R('place')]
pt=STRtree([Point(p) for p in pl])
water=[(geo(r),r['class']) for r in R('water') if r['class'] in('lake','pond','stream','canal','river')]
wpoly=[]
for g,c in water:
    if g.geom_type in('LineString','MultiLineString'): g=g.buffer({'stream':5,'canal':7}.get(c,14))
    g=g.intersection(BOX)
    for q in getattr(g,'geoms',[g]):
        if q.geom_type=='Polygon' and q.area>50: wpoly.append(q.simplify(1))
LM={'station':(80.7772637,27.9471314),'mandir':(80.778,27.9497),'hospital':(80.7845,27.946),'gic':(80.7854,27.9424),
 'policeline':(80.7883,27.9462),'policeground':(80.7894,27.946),'court':(80.7903,27.9484),'church':(80.7895,27.9531),'bazaar':(80.7809,27.9484),
 'lake':(80.783,27.9348),'substation':(80.76085,27.94805),'polytechnic':(80.7989,27.9377)}
for r in R('infrastructure'):
    if r['class'] in('water_tower','helipad') : LM.setdefault(r['class']+str(sum(k.startswith(r['class']) for k in LM)),geo(r).centroid.coords[0])
LM={k:(P(*v) if 80<v[0]<81 else v) for k,v in LM.items()}
gic=[geo(r) for r in R('land') if (r.get('names')or{}).get('primary')=='GIC field'][0]
pg=[geo(r) for r in R('land_use') if (r.get('names')or{}).get('primary')=='police ground'][0]
clear=[q.buffer(1) for q in wpoly]+[gic,pg]+[Point(LM[k]).buffer(rad) for k,rad in dict(mandir=17,church=14,hospital=0).items() if rad]
ct=STRtree(clear); rt=STRtree(railg)
# --- buildings -> oriented boxes with the front turned to the street
B=[]; stat=collections.Counter()
for r in R('building'):
    g=geo(r)
    c=g.centroid
    if not BOX.contains(c): continue
    if g.area<14: stat['tiny']+=1; continue
    if len(ct.query(g,'intersects')) or rt.query(g,'dwithin',5).size: stat['cleared']+=1; continue
    o=shapely.minimum_rotated_rectangle(g)
    if o.geom_type!='Polygon': continue
    q=np.array(o.exterior.coords)[:4]; e1,e2=q[1]-q[0],q[2]-q[1]; w,d=np.hypot(*e1),np.hypot(*e2)
    f=min(1,math.sqrt(g.area/(w*d))*1.03); w*=f; d*=f
    cx,cz=o.centroid.coords[0]; th=math.atan2(e1[1],e1[0])
    def mk(cx,cz,w,d):
        ux,uz=math.cos(th),math.sin(th)
        return Polygon([(cx+a*w/2*ux-b*d/2*uz, cz+a*w/2*uz+b*d/2*ux) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))])
    ok=False
    for _ in range(9):
        p=mk(cx,cz,w,d); bad=None
        for i in tree.query(p,'dwithin',7.5):
            gap=lines[i].distance(p)-hw[i]-.5
            if gap<0 and (bad is None or gap<bad[0]): bad=(gap,i)
        if bad is None: ok=True; break
        l=lines[bad[1]]; c0=Point(cx,cz); n=l.interpolate(l.project(c0)); dx,dz=cx-n.x,cz-n.y; L=math.hypot(dx,dz)
        if L<.5: break
        s=min(1.6,-bad[0]*.7+.1); cx+=dx/L*s; cz+=dz/L*s; w*=.94; d*=.94
    if not ok or min(w,d)<2.4: stat['on road']+=1; continue
    # front side
    i=tree.query_nearest(p); i=int(i[0]) if len(i) else None
    dist=lines[i].distance(p); n=lines[i].interpolate(lines[i].project(Point(cx,cz))); a=math.atan2(n.y-cz,n.x-cx)
    k=round((a-th-math.pi/2)/(math.pi/2)); 
    if k%2: w,d=d,w
    rot=th+k*math.pi/2   # local +z (front) direction is rot+90deg
    dens=len(pt.query(Point(cx,cz),'dwithin',70)); rk=int(rank[i]); area=w*d
    main=dist<9
    shop=main and rnd.random()<(.06+.17*rk+.05*min(dens,9)-(0 if rk>1 else .12))
    if area>650: kind=3
    elif shop: kind=1
    else: kind=2 if rnd.random()<.24 else 0       # 2 = bare brick
    fl=1+(rnd.random()<.42)+(rnd.random()<.1)
    if shop: fl=1+(rnd.random()<.75)+(rnd.random()<.25+.05*min(dens,8))+(rnd.random()<.03*min(dens,8))
    if kind==3: fl=1+(rnd.random()<.6)+(rnd.random()<.3)
    if area<26: fl=min(fl,1+(shop and rnd.random()<.5))
    B.append([round(cx*10),round(cz*10),round(w*10),round(d*10),round(math.degrees(rot)%360*10),int(fl),kind])
print('buildings',len(B),stat,'kinds',collections.Counter(b[6] for b in B))
# overlap cleanup is not needed: neighbours share walls in the real town
polys=STRtree([Point(b[0]/10,b[1]/10).buffer(math.hypot(b[2],b[3])/20,4) for b in B])
def free(g,road=2): return not len(polys.query(g,'intersects')) and not len(ct.query(g,'intersects')) and not rt.query(g,'dwithin',6).size and all(lines[i].distance(g)>hw[i]+road for i in tree.query(g,'dwithin',12))
# --- sugarcane, mustard and wheat plots on the open land
F=[]; ft=[]
for gx in np.arange(X0+20,X1-20,46):
    for gz in np.arange(Z0+20,Z1-20,34):
        w,d=rnd.uniform(30,43),rnd.uniform(20,31); p=box(gx-w/2,gz-d/2,gx+w/2,gz+d/2)
        if len(polys.query(Point(gx,gz),'dwithin',32))<=1 and free(p): F.append([round(gx),round(gz),round(w),round(d),rnd.choices([0,1,2],[6,2,3])[0]])
T=[]
for _ in range(16000):
    x,z=rnd.uniform(X0,X1),rnd.uniform(Z0,Z1); g=Point(x,z).buffer(1.6,3)
    if free(g,.8): T.append([round(x*10),round(z*10),rnd.choices([0,1,2],[6,3,1])[0]])
    if len(T)>=6000: break
towers=[[round(a) for a in geo(r).centroid.coords[0]] for r in R('infrastructure') if r['class']=='power_tower' and BOX.contains(geo(r).centroid)]
towers=[t for t in towers if all(lines[i].distance(Point(t))>hw[i]+4.5 for i in tree.query(Point(t),'dwithin',12))]
mp=dict(bounds=[round(v) for v in(X0,Z0,X1,Z1)],nodes=[[round(a*10) for a in n] for n in nn],
 edges=[[u,v,k,round(w*10),[round(c*10) for p in m for c in p]] for u,v,k,w,m in edges],rails=rails,
 water=[[[round(a,1) for a in p] for p in q.exterior.coords] for q in wpoly],fields=F,
 gic=[[round(a,1) for a in p] for p in gic.exterior.coords],ground=[[round(a,1) for a in p] for p in pg.exterior.coords],
 towers=towers,landmarks={k:[round(a,1) for a in v] for k,v in LM.items()})
dump=lambda o:json.dumps(o,separators=(',',':'))
with open(f'{OUT}/map.json','w') as f: f.write('{'+',\n'.join(dump(k)+':'+('[\n'+',\n'.join(map(dump,v))+'\n]' if isinstance(v,list) and v and isinstance(v[0],list) else dump(v)) for k,v in mp.items())+'}')
for n,v in(('buildings',B),('trees',T)):
    with open(f'{OUT}/{n}.json','w') as f: f.write('[\n'+',\n'.join(map(dump,v))+'\n]')
print('edges',len(edges),'fields',len(F),'trees',len(T),'towers',len(towers),'water',len(wpoly),'rails',[(len(r),round(LineString(r).length)) for r in rails]); print(mp['landmarks'],mp['bounds'])
