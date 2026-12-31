// Read-only landing guidance and a small pool of ground-space impact effects.
// The timing window belongs to Spelare; the feedback never moves the player.
import * as T from 'three';
import { tyngd } from './studsvag.js';
const {abs,min,max}=Math, clamp=(n,a=0,b=1)=>max(a,min(b,n));
const eligible=s=>s && s.dod<=0 && !s.simma && !s.vatten && !s.hang && !s.vagn && !s.skate && !s.styrd && !s.fangad && !s.faller && !s.kanon && !s.dyk && !(s.flyT>0);
const bouncy=p=>p?.studs>0;
const valid=p=>p && typeof p.yAt==='function' && Number.isFinite(p.x0) && Number.isFinite(p.x1) && p.x1>=p.x0;

// At most 0.6 s of descending trajectory, using the same gravity parameters
// and trapezoidal position integration as Spelare. Near a bounce we prefer
// a real predicted collision to a stale authored target.
export function descendingContact(s,b,dt=1/60) {
  if(s.vy>=-.2 || s.glid || s.kontakt) return null;
  const STEP=1/120, horizon=.60, kg=s.komboGrav||s.g;
  const toward=s.vx*horizon, xmin=min(s.x,s.x+toward)-2.4,xmax=max(s.x,s.x+toward)+2.4;
  const candidates=b.plattor.filter(p=>valid(p)&&p.x1>=xmin&&p.x0<=xmax);
  if(!candidates.length) return null;
  let y=s.y,vy=s.vy,x=s.x;
  for(let t=STEP;t<=horizon+1e-6;t+=STEP){
    const gravity=tyngd(vy,s.hall||!!s.sikte?.perfekt,kg);
    const nv=max(vy-(s.luftTyngd?.(gravity,vy)??gravity)*STEP,-kg.max);
    const ny=y+(vy+nv)*STEP*.5,nx=x+s.vx*STEP;
    let hit=null,h=-Infinity,contactX=0;
    for(const p of candidates){
      const offset=clamp((p.vx||0)/max(dt,.004),-5,5)*t;
      const px=nx-offset, extra=bouncy(p)?.45:.14;
      if(px<p.x0-extra||px>p.x1+extra)continue;
      const yy=p.yAt(clamp(px,p.x0,p.x1))+clamp((p.vy||0)/max(dt,.004),-3,3)*t;
      if(y>=yy-.04&&ny<=yy&&yy>h){hit=p;h=yy;contactX=px;}
    }
    const ground=b.mark(nx);
    if(ny<=ground&&(!hit||ground>=h))return {p:null,x:nx,y:ground,t};
    if(hit)return {p:hit,x:clamp(contactX,hit.x0,hit.x1),y:h,t};
    y=ny;vy=nv;x=nx;
  }
  return null;
}

function planned(s) {
  const g=s.sikte,n=g?.n;
  if(!n||n.typ==='mal'||n.typ==='kana'||n.h?.borta||!Number.isFinite(g.kvar)||g.kvar<0||g.kvar>1.8)return null;
  if(n.h){const x=n.h.x,y=n.h.y;return Number.isFinite(x+y)?{p:null,x,y,t:g.kvar,half:.57,bounce:true}:null;}
  const p=n.p;
  if(!p||typeof p.yAt!=='function')return null;
  const x=p.cx??n.x,y=p.yAt(x);
  if(!Number.isFinite(x+y)||abs(x-s.x)>16)return null;
  const half=valid(p)?clamp((p.x1-p.x0)*.43,.42,1.05):.65;
  return {p,x,y,t:g.kvar,half,bounce:bouncy(p)};
}

export function timingCue(s,b,playing,dt=1/60) {
  if(!playing||!b.rytm||!eligible(s)||s.mark||s.glid||s.kontakt)return null;
  const plan=planned(s), hit=descendingContact(s,b,dt);
  // A real closer ground/solid collision must not promise a different bounce.
  let target=plan, confirmed=false;
  if(hit){
    if(hit.p && bouncy(hit.p)){
      const p=hit.p;
      target={p,x:hit.x,y:p.yAt(hit.x),t:hit.t,half:clamp((p.x1-p.x0)*.43,.42,1.05),bounce:true};confirmed=true;
    }else if(hit.p && plan?.p===hit.p){
      target={...plan,x:hit.x,y:hit.p.yAt(hit.x),t:hit.t};confirmed=true;
    }else if(!plan?.bounce||!plan?.p){target=null;}
    else if(hit.t<=plan.t+.07){target=null;}
  }
  if(!target||target.t<0||target.t>.9||abs(target.x-s.x)>12)return null;
  // Enemy targets are special: the authored sight is the only contact forecast.
  if(!target.p&&target.bounce&&s.vy<0)confirmed=abs(s.x+s.vx*target.t-target.x)<.8 && s.y>=target.y-.25;
  if(!confirmed && s.vy<0 && target.t<=.24)return null;
  // Don't advertise green if we can't actually reach the object, or if
  // a held/too-early input is locked out as spam.
  const ready=!!(confirmed && target.bounce && !s.spam && s.vy<0 && target.t<=s.fonster);
  const buffered=!!(ready && s.buf>0 && s.buffert-s.buf+target.t<=s.fonster+.008);
  return {...target,ready,buffered,progress:clamp(1-target.t/.72)};
}

const PRIORITY={land:1,bounce:2,good:3,perfect:4,finish:5};
const COLORS={approach:'#a1d1e4',ready:'#a4ffdc',buffered:'#fff0b0',land:'#d7dbea',bounce:'#c0e8ff',good:'#d8fff1',perfect:'#ffe39a',finish:'#fff0c2'};
const material=()=>new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,fog:false,toneMapped:false});

export function flowfeedback(scene){
  // Two inward chevrons and a thin ellipse near the surface. The cue changes
  // shape as well as color, so it remains useful on a small phone display.
  const cue=new T.Group();cue.visible=false;scene.add(cue);
  const arrowGeo=new T.BufferGeometry();
  arrowGeo.setAttribute('position',new T.Float32BufferAttribute([-.24,.16,0, .04,0,0, -.24,-.16,0, -.17,.16,0, .12,0,0, -.17,-.16,0],3));
  arrowGeo.setIndex([0,3,4,0,4,1,1,4,5,1,5,2]);
  const arrowMat=material(), ellipseMat=material(), tickMat=material();
  const left=new T.Mesh(arrowGeo,arrowMat),right=new T.Mesh(arrowGeo,arrowMat);
  right.rotation.z=Math.PI;cue.add(left,right);
  const ellipse=new T.Mesh(new T.RingGeometry(.91,1,48),ellipseMat);
  ellipse.scale.set(1,.15,1);ellipse.position.y=-.065;cue.add(ellipse);
  const lock=new T.Mesh(new T.RingGeometry(.57,1,4).rotateZ(Math.PI/4),tickMat);
  lock.position.y=.12;lock.scale.setScalar(.105);cue.add(lock);
  for(const o of [left,right,ellipse,lock]){o.renderOrder=6;o.frustumCulled=false;}
  // Contact ripples lie on the environment instead of lighting the characters.
  // Fixed capacity: no new geometry, material or mesh per bounce.
  const pool=Array.from({length:6},()=>{
    const group=new T.Group(),m=material(),inner=material();
    const geo=new T.RingGeometry(.90,1,44).rotateX(-Math.PI/2);
    const a=new T.Mesh(geo,m),b=new T.Mesh(geo,inner);a.renderOrder=b.renderOrder=5;
    a.scale.z=b.scale.z=.52;b.position.y=.018;
    group.add(a,b);group.visible=false;scene.add(group);
    return {group,a,b,m,inner,age:99,kind:'land',strength:0};
  });
  let active=null,index=0,clock=0,anchor=null;
  const reset=()=>{cue.visible=false;active=anchor=null;clock=0;for(const q of pool){q.group.visible=false;q.age=99;}};
  const contact=(s,playing)=>{
    if(!playing||!eligible(s))return;
    anchor={x:s.x,y:s.y,z:(s.z||0)+.10,vx:abs(s.vx),time:clock,pulse:null};
  };
  function impact(s,kind,playing,strength=0.5,surfaceColor){
    if(!playing||!eligible(s)||!anchor||clock-anchor.time>.27||abs(s.x-anchor.x)>2.0||abs(s.y-anchor.y)>3.2)return false;
    if(kind==='land'&&strength<.23)return false;
    let q=anchor.pulse;
    if(q&&q.age<.42){
      if(PRIORITY[kind]<=PRIORITY[q.kind])return true;
    }else{
      q=pool[index++%pool.length];q.age=0;anchor.pulse=q;
      q.group.position.set(anchor.x,anchor.y+.065,anchor.z);
      q.group.visible=true;
    }
    q.kind=kind;q.strength=clamp(strength,.25,1);q.speed=clamp(anchor.vx/8);
    q.m.color.set(kind==='land'&&surfaceColor?surfaceColor:COLORS[kind]);
    q.inner.color.set(PRIORITY[kind]>=PRIORITY.perfect?'#fff5cd':COLORS[kind]);
    return true;
  }
  function step(dt,s,b,playing){
    clock+=dt;if(!playing||s.dod>0)anchor=null;active=timingCue(s,b,playing,dt);cue.visible=!!active;
    if(active){
      const q=active,p=q.progress,tone=q.buffered?'buffered':q.ready?'ready':'approach';
      cue.position.set(q.x,q.y+.20,.64+(s.z||0));
      const w=q.half*(1+.60*(1-p))+.12*(1-p);
      left.position.set(-w,0,0);right.position.set(w,0,0);
      const scale=q.ready?1.06:.83+.12*p;
      left.scale.setScalar(scale);right.scale.setScalar(scale);
      arrowMat.color.set(COLORS[tone]);arrowMat.opacity=(.18+.65*p)*(q.ready?1:.80);
      ellipse.scale.set(q.half*(.78+.20*(1-p)),.13,1);
      ellipseMat.color.set(COLORS[tone]);ellipseMat.opacity=q.ready?.84:.19+.32*p;
      lock.visible=q.ready;tickMat.opacity=q.buffered?.95:.82;tickMat.color.set(COLORS[tone]);
    }
    for(const q of pool){
      q.age+=dt;const duration=q.kind==='finish'?.48:q.kind==='perfect'?.42:.28;
      if(!playing||s.dod>0){q.group.visible=false;q.age=99;continue;}
      if(q.age>=duration){q.group.visible=false;continue;}
      const u=clamp(q.age/duration),e=1-(1-u)*(1-u),radius=(.28+e*(.55+.45*q.strength+(q.kind==='finish'?.22:0)));
      q.group.visible=true;
      q.a.scale.set(radius*(1+.28*q.speed),1,radius*.53);q.b.scale.set(radius*.62*(1+.28*q.speed),1,radius*.36);
      q.m.opacity=(1-u)*(q.kind==='land'?.32:.67)*q.strength;
      q.b.visible=PRIORITY[q.kind]>=PRIORITY.perfect;q.inner.opacity=(1-u)*.55*q.strength;
    }
  }
  return {contact,impact,step,reset,get state(){return {cue:active,pulses:pool.filter(q=>q.group.visible).map(q=>({kind:q.kind,age:q.age,x:q.group.position.x,y:q.group.position.y}))};}};
}
