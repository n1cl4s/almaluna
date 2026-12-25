# Ritar loggan på startbilden: lutande seriebokstäver, mörkblå Alma, lila Luna, prickar i skuggan och svart kant.
# python3 verktyg/logga/logga.py   (kräver numpy, opencv-python-headless, shapely, fonttools och pillow). Sparar src/logga.webp
import os, numpy as np, cv2
from PIL import Image
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from shapely.geometry import Polygon
from shapely.ops import unary_union
from shapely import affinity as af
HAR=os.path.dirname(os.path.abspath(__file__)); SS=2; W,H=2100,760   # ritas dubbelt så stort och krymps
# bokstav, storlek, höjning, färg. Störst ytterst, så att ordet får fart
ORD=[('A',1.42,0,'b'),('L',1.26,0,'b'),('M',1.18,0,'b'),('A',1.14,0,'b'),('&',.86,.12,'v'),('L',1.14,0,'l'),('U',1.18,0,'l'),('N',1.26,0,'l'),('A',1.42,0,'l')]
FARG={'b':('#1b46e6','#0d2499','#7db4ff'),'l':('#8c2bf2','#55109f','#d9a4ff'),'v':('#ffffff','#cfc8ff','#ffffff')}   # grund, prickar, ljus kant
S,LUFT,LUT=360,.085,-3.5
rgb=lambda h: np.array([int(h[i:i+2],16)/255 for i in (1,3,5)],np.float32)
T=TTFont(os.path.join(HAR,'typsnitt.ttf')); G,C,U=T.getGlyphSet(),T.getBestCmap(),T['head'].unitsPerEm
def form(c):
    p=DecomposingRecordingPen(G); G[C[ord(c)]].draw(p); R=[]; cur=[]
    for op,a in p.value:
        if op=='moveTo': cur=[a[0]]
        elif op=='lineTo': cur.append(a[0])
        elif op=='qCurveTo':
            P=list(a); p0=cur[-1]
            for k in range(len(P)-1):
                c1=P[k]; e=P[k+1] if k==len(P)-2 else ((P[k][0]+P[k+1][0])/2,(P[k][1]+P[k+1][1])/2)
                for q in range(1,13): u=q/12; cur.append(tuple((1-u)**2*p0[z]+2*u*(1-u)*c1[z]+u*u*e[z] for z in (0,1)))
                p0=e
        elif op=='curveTo':
            p0=cur[-1]; c1,c2,e=a
            for q in range(1,17): u=q/16; cur.append(tuple((1-u)**3*p0[z]+3*u*(1-u)**2*c1[z]+3*u*u*(1-u)*c2[z]+u**3*e[z] for z in (0,1)))
        elif op in ('closePath','endPath'): R.append(cur)
    yta=lambda r: sum(r[i][0]*r[(i+1)%len(r)][1]-r[(i+1)%len(r)][0]*r[i][1] for i in range(len(r)))/2
    R=[r for r in R if len(r)>2]; d=1 if yta(max(R,key=lambda r:abs(yta(r))))>0 else -1; hal=[Polygon(r).buffer(0) for r in R if yta(r)*d<0]; g=unary_union([Polygon(r).buffer(0) for r in R if yta(r)*d>0])
    return af.scale(g.difference(unary_union(hal)) if hal else g,1/U,1/U,origin=(0,0))
delar=lambda g: g.geoms if hasattr(g,'geoms') else [g]
def mask(g):
    m=np.zeros((H*SS,W*SS),np.uint8); P=[np.round(np.array(r.coords)*SS*16).astype(np.int32) for q in delar(g) if not q.is_empty and q.geom_type=='Polygon' for r in [q.exterior,*q.interiors]]
    if P: cv2.fillPoly(m,P,255,cv2.LINE_AA,4)
    return m.astype(np.float32)/255
farg=np.zeros((H*SS,W*SS,3),np.float32); tack=np.zeros((H*SS,W*SS),np.float32)
def pa(m,f,st=1):
    global farg,tack; k=m*st; na=k+tack*(1-k); farg=((f*k[...,None]+farg*(tack*(1-k))[...,None])/np.maximum(na,1e-5)[...,None]).astype(np.float32); tack=na
# bokstäverna ställs lika tätt intill varandra på riktigt, inte efter sina rutor: annars gapar det mellan N och A
P=[]; R=[]; forra=None
for c,s,dy,k in ORD:
    g=af.scale(form(c),s,s,origin=(0,0)); g=af.translate(g,-g.bounds[0],-(g.bounds[1]+g.bounds[3])/2+dy*.35)
    if forra is not None:
        lo,hi=forra.bounds[0],forra.bounds[2]+1
        for _ in range(24): mitt=(lo+hi)/2; lo,hi=(lo,mitt) if af.translate(g,mitt,0).distance(forra)>=LUFT else (mitt,hi)
        g=af.translate(g,hi,0)
    forra=g; P.append((g,k))
B=P[-1][0].bounds[2]
R=[(af.rotate(af.translate(af.scale(g,S,-S,origin=(0,0)),W/2-B*S/2,H/2),LUT,origin=(W/2,H/2)),k) for g,k in P]
kant=unary_union([Polygon(q.exterior,[h for h in q.interiors if Polygon(h).area>500]) for q in delar(unary_union([g for g,_ in R]).buffer(17,join_style='mitre',mitre_limit=2))])
for i in range(0,24,2): pa(mask(af.translate(kant,i*.8,i)),rgb('#05040b'))
yy,xx=np.mgrid[0:H*SS,0:W*SS].astype(np.float32)/SS; prick=((xx+yy)%18-9)**2+((xx-yy)%18-9)**2
for g,k in R:
    a,b=g.bounds[1],g.bounds[3]; f,m2,lj=FARG[k]; m=mask(g); pa(mask(g.buffer(7,join_style='mitre',mitre_limit=2)),rgb('#05040b')); pa(m,rgb(f))
    pa(m*(prick<np.clip((np.clip((yy-a)/(b-a),0,1)-.38)*18,0,13.2)**2),rgb(m2)); pa(mask(g.difference(af.translate(g,8,9)).buffer(-1.2)),rgb(lj),.95)
# ett svagt ljust dis bakom, så att den svarta kanten syns mot kvällshimlen
lit=cv2.resize(tack,(W//4,H//4),interpolation=cv2.INTER_AREA); gl=cv2.resize(cv2.GaussianBlur(lit,(0,0),7),(W*SS,H*SS),interpolation=cv2.INTER_LINEAR)*.58; k=gl*(1-tack); na=tack+k; farg=(farg*tack[...,None]+rgb('#e4dcff')*k[...,None])/np.maximum(na,1e-5)[...,None]
o=np.dstack([farg*na[...,None],na]); o=cv2.resize(o,(W,H),interpolation=cv2.INTER_AREA); o[...,:3]/=np.maximum(o[...,3:],1e-5); o=(o.clip(0,1)*255+.5).astype(np.uint8); ys,xs=np.where(o[...,3]>5); o=o[ys.min():ys.max()+1,xs.min():xs.max()+1]
i=Image.fromarray(o,'RGBA'); i=i.resize((1600,round(1600*i.height/i.width)),Image.LANCZOS); i.save(os.path.join(HAR,'../../src/logga.webp'),quality=88,method=6,alpha_quality=88); print(i.size)
