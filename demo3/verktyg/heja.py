# Gör syskonens hejarop (src/heja.bin). Rösterna är inte inspelade barn: en öppen svensk talröst (Piper sv_SE-nst-medium, tränad av KBLab på NST, CC0) säger ordet,
# och sedan görs halsen kortare, tonen ljusare och melodin till en ramsa. Ett taligenkännande program (Whisper) väljer de försök som tydligt hörs som "heja heja".
# pip install onnxruntime sherpa-onnx pyworld soundfile scipy. Modellerna: github.com/k2-fsa/sherpa-onnx/releases (tts-models, asr-models). Kör: python3 verktyg/heja.py <mapp med modellerna>
import sys, os, re, json, subprocess, numpy as np, onnxruntime as ort, sherpa_onnx as so, soundfile as sf, pyworld as pw
from scipy.signal import butter, sosfilt, resample_poly
R_ = sys.argv[1]; M=R_+'/vits-piper-sv_SE-nst-medium/'; C=json.load(open(M+'sv_SE-nst-medium.onnx.json')); ID=C['phoneme_id_map']; SR=C['audio']['sample_rate']
S=ort.InferenceSession(M+'sv_SE-nst-medium.onnx',providers=['CPUExecutionProvider'])
def tal(ph,noise=.5,lang=1.0,nw=.5):
    ids=[ID['^'][0],ID['_'][0]]
    for p in ph: ids+= [ID[p][0],ID['_'][0]]
    ids.append(ID['$'][0]); x=np.array([ids],dtype=np.int64)
    return S.run(None,{'input':x,'input_lengths':np.array([x.shape[1]],dtype=np.int64),'scales':np.array([noise,lang,nw],dtype=np.float32)})[0].squeeze().astype(np.float64)
def trim(x,g=.02):
    e=np.abs(x)>g*np.abs(x).max(); i=np.where(e)[0]; return x[max(0,i[0]-400):i[-1]+900]
W=R_+'/sherpa-onnx-whisper-small/small-'
R=so.OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',language='sv',task='transcribe',num_threads=2)
def hor(y):
    z=np.concatenate([np.zeros(8000),resample_poly(y/np.abs(y).max()*.6,320,441),np.zeros(8000)]).astype(np.float32); s=R.create_stream(); s.accept_waveform(16000,z); R.decode_stream(s); return s.result.text.strip()
def rop(x,f0m,form,skrik,vib,h=.16):
    x=np.concatenate([np.zeros(int(.12*SR)),x]); f0,t=pw.harvest(x,SR,f0_floor=60,f0_ceil=420,frame_period=5); f0=pw.stonemask(x,f0,t,SR); sp=pw.cheaptrick(x,f0,t,SR); ap=pw.d4c(x,f0,t,SR); n,Bn=sp.shape; k=np.arange(Bn)
    src=np.minimum(k/form,Bn-1); lo=np.floor(src).astype(int); hi=np.minimum(lo+1,Bn-1); w=src-lo; ls=np.log(sp+1e-12); ls=ls[:,lo]*(1-w)+ls[:,hi]*w; ap=ap[:,lo]*(1-w)+ap[:,hi]*w
    hz=k*SR/2/(Bn-1); ls+=skrik*np.interp(hz,[0,700,2200,5000,11025],[-1.2,0,1.1,1.3,.2]); E=np.exp(ls); e=np.convolve(sp.sum(1),np.ones(5)/5,'same'); on1=int(np.argmax(e>.06*e.max())); a=on1+int((n-on1)*.32); b=on1+int((n-on1)*.66); g=a+int(np.argmin(e[a:b])); on2=g+int(np.argmax(e[g:]>.35*e[g+4:g+60].max()))
    v=f0>0; med=np.median(f0[v]); f=np.where(v,f0,med)
    # h: samma munform som vokalen som kommer, men bara luft
    for on in (on1+2,on2+1):
        V=E[min(n-1,on+10)]; L=17
        for j in range(L):
            q=on-L+j
            if q<0: continue
            E[q]=V*h*np.sin(np.pi*(j+1)/(L+4))**1.2*np.interp(hz,[0,500,1500,11025],[.15,.5,1,1.1]); ap[q]=1; v[q]=False
    P=np.arange(n); K=[(on1,2),(on1+(on2-on1)*.3,6),(on1+(on2-on1)*.55,4),(on2-20,-.5),(on2,2),(on2+(n-on2)*.25,8),(on2+(n-on2)*.55,5.5),(n,-2)]
    st=np.interp(P,[q[0] for q in K],[q[1] for q in K])+.35*12*np.log2(f/med); fr=np.where(v,f0m*2**(st/12)*(1+.011*np.sin(2*np.pi*vib*P*.005)),0)
    y=pw.synthesize(fr,E.copy(order='C'),np.clip(ap,0,1).copy(order='C'),SR,5); y=sosfilt(butter(2,180,'high',fs=SR,output='sos'),y); y=np.tanh(y/np.abs(y).max()*1.7); return trim2(y),fr
def trim2(y):
    i=np.where(np.abs(y)>.012*np.abs(y).max())[0]; y=y[max(0,i[0]-60):i[-1]+400].copy(); y[-600:]*=np.linspace(1,0,600); return y
np.random.seed(11); G = {}; HEJA = re.compile(r'^hejj?a+\W+hejj?a+\W*$')
def grans(y): e = np.convolve(y ** 2, np.ones(500) / 500, 'same'); n = len(y); a = int(n * .3); return (a + int(np.argmin(e[a:int(n * .62)]))) / SR  # var det andra ordet börjar
for namn, (f0m, form, l, sk, vib) in {'tvilling1': (385, 1.38, 1.30, .9, 5.6), 'tvilling2': (420, 1.42, 1.24, .95, 6.1), 'lillebror': (460, 1.52, 1.42, 1.0, 4.8)}.items():
    G[namn] = []
    for i in range(30):
        h = [.35, .5, .7][i % 3]; y, _ = rop(trim(tal('hˈɛjːa, hˈɛjːa!', .45, l * (1 + .04 * (i % 3 - 1)), .4)), f0m, form, sk, vib, h)
        if HEJA.match(hor(y).lower()): G[namn].append((y / np.sqrt((y ** 2).mean()) * .2, grans(y)))
# de trior som ropar mest i takt, och som hörs rätt vem som än leder. De två bästa sparas
def ihop(q, led): 
    ut = np.zeros(2 * SR)
    for k, (y, _) in enumerate(q): i = int((.05 + [0, .02, .05][k]) * SR); ut[i:i + len(y)] += y * (1 if k == led else .7)
    return np.tanh(ut * 1.6) / 1.6
T = sorted(((a, b, c) for a in G['tvilling1'] for b in G['tvilling2'] for c in G['lillebror']), key=lambda q: np.ptp([q[0][1], q[1][1] + .02, q[2][1] + .05])); VAL = []
for q in T:
    if len(VAL) < 2 and not any(x is y for v in VAL for x in v for y in q) and all(HEJA.match(hor(ihop(q, l)).lower()) for l in (0, 1)): VAL.append(q)
L = [y for q in VAL for y, _ in q]; ut = np.zeros(int(1.6 * 32000 * 6))
for i, y in enumerate(L):
    y = resample_poly(y, 640, 441); j = int((i * 1.6 + .1) * 32000); ut[j:j + len(y)] += np.clip(y, -.95, .95)
sf.write('/tmp/heja.wav', ut, 32000); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', '/tmp/heja.wav', '-ac', '1', '-b:a', '56k', '-f', 'mp3', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../src/heja.bin')], check=True)
