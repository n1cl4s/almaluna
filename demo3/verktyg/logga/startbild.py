# Gör startbilden bred nog för en telefon: kanterna speglas utåt och glider mjukt in i oskärpa och mörker.   python3 verktyg/logga/startbild.py ren-bild.png
import cv2,numpy as np,sys,os
from PIL import Image
b=cv2.imread(sys.argv[1]).astype(np.float32); H,W=b.shape[:2]; E=int(H*2.31/2-W/2)
v=np.hstack([b[:,:E][:,::-1],b,b[:,-E:][:,::-1]]); N=v.shape[1]; x=np.arange(N); ut=np.maximum(E+90-x,x-(N-E-90)).clip(0)/(E+90)   # 0 inne i bilden, 1 längst ut
lag=v
for s,a,l in ((7,0,.22),(20,.12,.30),(48,.30,.35),(95,.55,.40)): B=cv2.GaussianBlur(v,(0,0),s); k=np.clip((ut-a)/l,0,1); k=(k*k*(3-2*k))[None,:,None]; lag=lag*(1-k)+B*k
lag=lag*(1-.72*np.clip(ut,0,1)**1.5)[None,:,None]; y=np.arange(H)/H; lag*=(1-.30*np.clip((y-.80)/.2,0,1))[:,None,None]
o=cv2.resize(lag.clip(0,255).astype(np.uint8),(2772,1200),interpolation=cv2.INTER_AREA); Image.fromarray(o[...,::-1]).save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/start.webp'),quality=82,method=6)
