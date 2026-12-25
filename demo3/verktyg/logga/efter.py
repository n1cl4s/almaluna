# Lägger på glöd, skugga och glimtar runt den ritade loggan och sparar src/logga.webp.   python3 verktyg/logga/efter.py /tmp/logga-stor.png
import cv2,numpy as np,sys,os
from PIL import Image
r=cv2.imread(sys.argv[1] if len(sys.argv)>1 else '/tmp/logga-stor.png',-1).astype(np.float32)/255; r=cv2.copyMakeBorder(r,60,60,60,60,cv2.BORDER_CONSTANT,value=(0,0,0,0)); H,W=r.shape[:2]; a=r[...,3]; c=r[...,:3]
g=c.mean(2,keepdims=True); c=np.clip(g+(c-g)*1.14,0,1); c=np.clip((c-.5)*1.06+.5,0,1)
ys,xs=np.where(a>.02); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); X=(np.arange(W)[None,:]-x0)/(x1-x0); t=1/(1+np.exp(-(X-.52)*16)); far=np.array([1.,.62,.10])[None,None]*(1-t[...,None])+np.array([.95,.16,.80])[None,None]*t[...,None]
def sudd(m,s): k=cv2.resize(m,(W//4,H//4),interpolation=cv2.INTER_AREA); return cv2.resize(cv2.GaussianBlur(k,(0,0),s/4),(W,H),interpolation=cv2.INTER_CUBIC).clip(0,1)
sk=np.roll(sudd(a,16),14,0)*.55; gl=np.clip(sudd(a,34)*.62+sudd(a,12)*.35,0,1)
# ordning: glöd, skugga, logga
ua=gl[...,None]*.75; uc=np.repeat(far,H,0)*1.0; sa=sk[...,None]*.6; oa=sa+ua*(1-sa); oc=(np.array([.16,.03,.06])*sa+uc*ua*(1-sa))/np.maximum(oa,1e-4)
A=a[...,None]; ta=A+oa*(1-A); tc=(c*A+oc*oa*(1-A))/np.maximum(ta,1e-4)
def glimt(x,y,R,v=1.):
    global tc,ta; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); dx,dy=(xx-x)/R,(yy-y)/R; d=np.hypot(dx,dy); q=np.exp(-(np.abs(dx)*26*(1+0*d)+np.abs(dy)*3.2))+np.exp(-(np.abs(dy)*26+np.abs(dx)*3.2))+np.exp(-(d*9)**2)*1.2+np.exp(-(d*3.2)**2)*.28; q=np.clip(q*v,0,1)[...,None]; tc=tc*(1-q)+q*np.array([.93,.99,1.]); ta=np.maximum(ta,q)
w,h=x1-x0,y1-y0
for u,v,R,s in ((.052,.19,95,1),(.357,.10,58,.95),(.60,.03,80,1),(.915,.17,100,1),(.735,.70,46,.8),(.205,.74,44,.75)): glimt(x0+u*w,y0+v*h,R*W/2100,s)
ut=np.dstack([tc.clip(0,1),ta.clip(0,1)]); m=70; ut=ut[max(0,y0-m):y1+m+20,max(0,x0-m):x1+m]
ut=cv2.resize((ut*255+.5).astype(np.uint8),(1500,int(1500*ut.shape[0]/ut.shape[1])),interpolation=cv2.INTER_AREA); Image.fromarray(cv2.cvtColor(ut,cv2.COLOR_BGRA2RGBA)).save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/logga.webp'),quality=84,method=6,alpha_quality=80); print(ut.shape)
