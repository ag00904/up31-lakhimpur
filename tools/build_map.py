"""Turns Overture Maps extracts (OpenStreetMap + ML footprints) into the compact game map.
usage: python -I build_map.py <parquet dir> <heights.npz> <output dir>
heights.npz: A = (count, height, presence) window of Google Open Buildings 2.5D Temporal 2023 (CC BY 4.0), T = its affine, UTM 44N"""
import sys, json, math, random, collections
import numpy as np, shapely, pyarrow.parquet as pq
from shapely.geometry import LineString, Point, box, Polygon
from shapely import STRtree
from shapely.ops import substring
SRC, HGT, OUT = sys.argv[1:4]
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
# --- estimated building heights, sampled 4.5 m west and 1.5 m north of each footprint, where the two datasets line up best
from rasterio.features import rasterize
from rasterio.warp import transform as warp
from affine import Affine
_z=np.load(HGT); HA,HT=_z['A'],Affine(*_z['T'])
def utm(a):
    x,y=warp('EPSG:4326','EPSG:32644',a[:,0]/KX+LON0,LAT0-a[:,1]/KZ); return np.c_[np.array(x)-4.5,np.array(y)+1.5]
def heights(geoms):
    M=rasterize(((shapely.transform(g,utm),i+1) for i,g in enumerate(geoms)),out_shape=HA.shape[1:],transform=HT,dtype='int32').ravel()
    o=np.argsort(M,kind='stable'); m,h,p=M[o],HA[1].ravel()[o],HA[2].ravel()[o]; ix=np.searchsorted(m,np.arange(1,len(geoms)+2)); out=np.full(len(geoms),np.nan)
    for i in range(len(geoms)):
        a,b=ix[i],ix[i+1]; k=p[a:b]>.35
        if k.sum()>6: out[i]=np.percentile(h[a:b][k],70)
    pt_=shapely.points([g.centroid.coords[0] for g in geoms]); ok=np.where(~np.isnan(out))[0]; t=STRtree(pt_[ok]); miss=np.where(np.isnan(out))[0]
    for i in miss: q=t.query(pt_[i],'dwithin',45); out[i]=np.median(out[ok[q]]) if len(q) else 3.5
    print('heights: measured',len(ok),'filled from neighbours',len(miss)); return out
# --- places: only used as a density signal (where the bazaars are); and what a building is used for; names for the boards come from build_names.py
pl=[P(*shapely.from_wkb(r['geometry']).coords[0]) for r in R('place')]
pt=STRtree([Point(p) for p in pl])
USE=dict(school=1,health=2,pharmacy=3,bank=4,hotel=5,food=6,clothes=7,electric=8,auto=9,grocery=10,coaching=11,lab=12,library=13,beauty=14,hardware=15)
CAT={**dict.fromkeys(['place_of_learning','college_university','education','high_school','campus_building'],'school'),**dict.fromkeys(['hospital','health_care','dental_clinic','pediatric_clinic','specialized_health_care','vision_or_eye_care_clinic','complementary_and_alternative_medicine','physical_medicine_and_rehabilitation'],'health'),
 'pharmacy_and_drug_store':'pharmacy','bank_or_credit_union':'bank','atm':'bank','financial_service':'bank',**dict.fromkeys(['hotel','lodging','private_lodging'],'hotel'),**dict.fromkeys(['restaurant','casual_eatery','cafe','fast_food_restaurant'],'food'),'fashion_and_apparel_store':'clothes','electronics_store':'electric',
 **dict.fromkeys(['auto_dealer','automotive_service','vehicle_dealer'],'auto'),**dict.fromkeys(['food_and_beverage_store','convenience_store','warehouse_club_store','department_store'],'grocery'),**dict.fromkeys(['specialty_school','tutoring_service','educational_service'],'coaching'),'diagnostics_imaging_or_lab_service':'lab','library':'library','personal_or_beauty_service':'beauty','hardware_home_and_garden_store':'hardware'}
_pl=R('place'); _n=collections.Counter((round(a),round(b)) for a,b in pl); uses=[]; worship=[]
for r,p_ in zip(_pl,pl):
    if _n[(round(p_[0]),round(p_[1]))]>3 or not BOX.contains(Point(p_)): continue   # a pile of places on one spot is only a town-level guess
    c=r.get('basic_category'); n=((r.get('names') or {}).get('primary') or '')
    w='gurudwara' if 'urudwara' in n else 'masjid' if 'asjid' in n or c=='muslim_place_of_worship' else 'mandir' if (c=='hindu_place_of_worship' or 'मंदिर' in n or n.endswith('Mandir')) and 'Vidya' not in n else None
    if w and 'Sankata' not in n and all(math.hypot(p_[0]-q[0],p_[1]-q[1])>45 for q in worship): worship.append([round(p_[0],1),round(p_[1],1),w])
    if c in CAT: uses.append((Point(p_),USE[CAT[c]]))
print('worship',collections.Counter(w[2] for w in worship),'uses',len(uses))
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
def parts(g):
    '''L- and U-shaped outlines become two or three boxes in the frame of the bounding rectangle'''
    o=shapely.minimum_rotated_rectangle(g)
    if g.area>45 and o.geom_type=='Polygon' and g.area/o.area<.86:
        q=np.array(o.exterior.coords)[:4]; a=q[1]-q[0]; b=q[3]-q[0]; w,d=np.hypot(*a),np.hypot(*b); nx,nz=max(3,round(w/1.2)),max(3,round(d/1.2)); ua,ub=a/nx,b/nz
        if nx<70 and nz<70:
            I,J=np.meshgrid(np.arange(nx),np.arange(nz)); cc=q[0]+(I.ravel()[:,None]+.5)*ua+(J.ravel()[:,None]+.5)*ub; m=shapely.contains_xy(g,cc[:,0],cc[:,1]).reshape(nz,nx); tot=m.sum(); out=[]
            for _ in range(3):
                best=(0,); hh=np.zeros(nx,int)
                for j in range(nz):
                    hh=np.where(m[j],hh+1,0)
                    for i in range(nx):
                        mn=10**6
                        for k in range(i,nx):
                            mn=min(mn,hh[k])
                            if not mn: break
                            if mn*(k-i+1)>best[0]: best=(mn*(k-i+1),i,k+1,j-mn+1,j+1)
                if best[0]<tot*.12: break
                _,i0,i1,j0,j1=best; m[j0:j1,i0:i1]=False; e=lambda i,j:q[0]+i*ua+j*ub; out.append(Polygon([e(i0,j0),e(i1,j0),e(i1,j1),e(i0,j1)]))
            if len(out)>1 and sum(p.area for p in out)>.78*g.area: return out
    return [g]
src=[]
for r in R('building'):
    g=geo(r)
    if BOX.contains(g.centroid): src.append(g)
hts=heights(src); st=STRtree(src); useof={}
for p_,u in uses:
    k=st.query_nearest(p_,max_distance=22)
    if len(k): useof.setdefault(int(k[0]),u)
print('buildings with a known use',len(useof),collections.Counter(useof.values()))
pieces=[(p,gi,pi) for gi,g in enumerate(src) for pi,p in enumerate(parts(g))]; print('outlines split into parts',sum(1 for p in pieces if p[2]==1))
first={}
for g,gi,pi in pieces:
    c=g.centroid; whole=src[gi]; ht=float(hts[gi])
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
    dens=len(pt.query(Point(cx,cz),'dwithin',70)); rk=int(rank[i]); area=max(w*d,whole.area if pi or len(src)==0 else w*d); use=useof.get(gi,0); rnd.seed(gi*7+3)
    main=dist<9
    shop=main and rnd.random()<(.06+.17*rk+.05*min(dens,9)-(0 if rk>1 else .12))
    if area>650 or (use==1 and area>90): kind=3
    elif use and main: kind=1
    elif shop: kind=1
    else: kind=2 if rnd.random()<.24 else 0       # 2 = bare brick
    if w*d<60: ht=min(ht,14)
    fl=max(1,round((ht-.4)/3.2)); fh=min(4.2 if kind==3 else 3.6,max(3.1 if kind==1 else 2.9,ht/fl)); k0=first.setdefault(gi,len(B))
    B.append([round(cx*10),round(cz*10),round(w*10),round(d*10),round(math.degrees(rot)%360*10),int(fl),kind,round(fh*10),use,len(B)-k0])
    while B[-1][-1]==0 and len(B[-1])>8: B[-1].pop()
print('storeys',sorted(collections.Counter(b[5] for b in B).items()))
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
 towers=towers,worship=worship,landmarks={k:[round(a,1) for a in v] for k,v in LM.items()})
dump=lambda o:json.dumps(o,separators=(',',':'))
with open(f'{OUT}/map.json','w') as f: f.write('{'+',\n'.join(dump(k)+':'+('[\n'+',\n'.join(map(dump,v))+'\n]' if isinstance(v,list) and v and isinstance(v[0],list) else dump(v)) for k,v in mp.items())+'}')
for n,v in(('buildings',B),('trees',T)):
    with open(f'{OUT}/{n}.json','w') as f: f.write('[\n'+',\n'.join(map(dump,v))+'\n]')
print('edges',len(edges),'fields',len(F),'trees',len(T),'towers',len(towers),'water',len(wpoly),'rails',[(len(r),round(LineString(r).length)) for r in rails]); print(mp['landmarks'],mp['bounds'])
