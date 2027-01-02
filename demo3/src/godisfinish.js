// Level-local mechanics for the final candy-world pass. No changes to player physics.
import * as T from 'three';
const {abs,min,max,round,exp}=Math, clamp=(v,a=0,b=1)=>max(a,min(b,v));
const enabled=()=>new URLSearchParams(location.search).get('godisfinish')!=='previous';
const mat=(f,em=0)=>new T.MeshStandardMaterial({color:f,roughness:.72,emissive:f,emissiveIntensity:em});
const mesh=(g,m,p)=>{const o=new T.Mesh(g,m);p.add(o);return o;};
// One of each pair of trays is load-activated, the other stays on the original cycle.
export function belastadPlat(h){
  if(!enabled())return;
  h.smart=true;h.botten=h.y0+1.6;h.topp=h.y1-.8;h.aktiv=false;h.vant=0;h.p.cy=h.p.y0=h.botten;h.p.cx=h.x;
  const o=mesh(new T.BoxGeometry(1.0,.085,.075),mat('#ffac46',.3),h.g);o.position.set(0,-.055,.83);h.indikator=o;
}
export function nollaPlat(h){if(!h.smart)return;h.aktiv=false;h.vant=0;h.p.cy=h.p.y0=h.botten;h.p.vy=0;h.g.position.set(h.x,h.botten,0);}
export function stegPlat(h,dt,P,q){
  if(!h.smart)return false;
  const old=h.p.cy, occupied=q.spelar&&P.mark&&P.p===h.p&&!P.styr;
  if(occupied){h.vant=min(.42,h.vant+dt);if(h.vant>=.42)h.aktiv=true;}
  else {h.vant=0;h.aktiv=false;}
  const target=h.aktiv?h.topp:occupied?old:h.botten, limit=(h.aktiv?2.65:2.1)*dt;
  const y=old+clamp(target-old,-limit,limit);h.p.cy=h.p.y0=y;h.p.vy=max(0,y-old);h.p.x0=h.x-1.6;h.p.x1=h.x+1.6;h.p.cx=h.x;h.g.position.set(h.x,y,0);h.g.scale.setScalar(1);h.g.visible=abs(h.x-q.kx)<26;
  h.indikator.material.color.set(h.aktiv?'#68e495':'#ffac46');h.indikator.material.emissive.copy(h.indikator.material.color);h.indikator.material.emissiveIntensity=occupied?.75:.2;
  return true;
}
// Rhythm challenge alternates running, pausing and jumping, without changing combos.
// A physical pedal lights on the beat; opening the existing finale never depends on it.
export function taktpedaler(scen,beatSeconds){
  const list=[];if(enabled())for(const [x,f,mode,label] of [[61.7,'#ffb747','run','SPRING I TAKT'],[130.4,'#ff72bc','hold','STANNA PÅ SLAGET'],[211.5,'#72dba4','jump','HOPPA I TAKT'],[386.4,'#64d6ef','run','SPRING I TAKT'],[420.1,'#ffad38','hold','STANNA PÅ SLAGET']]){
    const g=new T.Group();g.name='orkester-taktpedal';g.position.set(x,0,-.22);scen.add(g);
    const pad=mesh(new T.BoxGeometry(2.4,.08,1.8),mat('#b46b37'),g);pad.position.y=.045;
    const pedal=mesh(new T.BoxGeometry(1.95,.07,1.45),mat(f,.2),g);pedal.position.y=.105;
    const post=mesh(new T.CylinderGeometry(.065,.065,1.2,10),mat('#f9d6a5'),g);post.position.set(0,.6,-1.05);
    const lamp=mesh(new T.SphereGeometry(.24,16,12),mat(f,.35),g);lamp.position.set(0,1.3,-1.05);
    // Small beat marker belongs to the physical pedal, not the HUD.
    {const cv=document.createElement('canvas');cv.width=320;cv.height=64;const c=cv.getContext('2d');c.fillStyle='#65343a';c.fillRect(0,0,320,64);c.fillStyle='#fff4c9';c.font='bold 28px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(label,160,32);const m=new T.MeshBasicMaterial({map:new T.CanvasTexture(cv)});m.map.colorSpace=T.SRGBColorSpace;const o=mesh(new T.PlaneGeometry(2.1,.52),m,g);o.position.set(0,1.88,-1.05);}
    list.push({x,f,g,pedal,lamp,mode,hit:false,holdStart:null});
  }
  let bonus=false;return {list,reset(){bonus=false;for(const p of list){p.hit=false;p.holdStart=null;}},step(beat,P,q,onHit){
    const phase=abs(beat-round(beat));for(const p of list){p.g.visible=abs(p.x-q.kx)<28;const press=abs(beat-(P.sedanTryck||0)/beatSeconds-round(beat-(P.sedanTryck||0)/beatSeconds));const ready=phase<.26;
      p.lamp.material.emissiveIntensity=p.hit?1.1:ready?1.2:.12;p.pedal.material.emissiveIntensity=p.hit?.55:ready?.7:.06;p.pedal.position.y=p.hit?.065:.105;
      const valid=q.spelar&&P.dod<=0&&!P.styr&&!P.fangad&&abs(P.x-p.x)<1.22&&P.y<1.55&&P.y>-.2;
      if(valid&&P.mark&&abs(P.vx)<.8)p.holdStart??=beat;else p.holdStart=null;
      const hit=p.mode==='run'?ready&&P.mark&&P.vx>3&&abs(P.x-p.x)<.53:p.mode==='hold'?ready&&p.holdStart!==null&&beat-p.holdStart>=.55:P.sedanTryck<=.075&&!P.spam&&press<.26;
      if(!p.hit&&valid&&hit){p.hit=true;q.poang(150);onHit?.(p);}
    }
    if(!bonus&&list.length&&list.every(p=>p.hit)){bonus=true;q.poang(450);q.ljud.heja?.();}
  }};
}
// Cooling shade: trade speed for size. Each station gives at most .48 radius
// per attempt; no automatic refill and nothing changes on the giant descent.
export function kylstationer(scen,yta){
  const list=[];if(enabled())for(const [a,b] of [[23,29],[86.2,90.4],[132.5,135.0],[190.5,193]]){
    const x=(a+b)/2,y=yta(x),g=new T.Group();g.name='glass-kylstation';g.position.set(x,y+.05,-2.05);scen.add(g);
    const silver=mat('#a3e6ee'),blue=mat('#439ecc',.15),white=mat('#fff4da');
    for(const s of [-1,1]){const p=mesh(new T.CylinderGeometry(.095,.12,3.8,12),silver,g);p.position.set(s*(b-a)/2,1.9,0);}
    const canopy=mesh(new T.BoxGeometry(b-a+.3,.2,1.45),blue,g);canopy.position.set(0,3.8,.4);
    for(let i=0;i<5;i++){const o=mesh(new T.BoxGeometry((b-a)/5-.03,.22,.12),i%2?white:silver,g);o.position.set((i-2)*(b-a)/5,3.78,1.17);}
    const lamp=mesh(new T.BoxGeometry(.8,.19,.12),mat('#7ef8ff',.4),g);lamp.position.set(0,3.4,1.0);
    if(!list.length){const cv=document.createElement('canvas');cv.width=256;cv.height=64;const c=cv.getContext('2d');c.fillStyle='#316b89';c.fillRect(0,0,256,64);c.fillStyle='#fff6d8';c.font='bold 30px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('BROMSA FÖR KYLA',128,32);const m=new T.MeshBasicMaterial({map:new T.CanvasTexture(cv)});m.map.colorSpace=T.SRGBColorSpace;const sign=mesh(new T.PlaneGeometry(2.7,.67),m,g);sign.position.set(0,4.2,1.1);}
    list.push({a,b,g,lamp,used:0});
  }
  return {list,reset(){for(const k of list){k.used=0;k.lamp.material.emissiveIntensity=.35;}},step(dt,B,uppe,q){for(const k of list){const working=q.spelar&&B&&!B.jatte&&uppe&&B.x>=k.a&&B.x<=k.b&&B.v<4.8&&B.R<1.45&&k.used<.48;k.lamp.material.emissiveIntensity=working?1.8:.35;if(!working)continue;const gain=min(.48-k.used,1.45-B.R,.58*dt);B.R+=gain;k.used+=gain;}}};
}
// Approaching the closed shop makes small colored cabinet lights come alive.
// No new collision, no clue to the location of the story's surprise trapdoor.
export function butikslyktor(scen){
  const list=[];if(enabled())for(const [x,f] of [[16.8,'#ffb45c'],[21.2,'#ef76cd'],[25.5,'#75d9f6']]){
    const g=new T.Group();g.position.set(x,1.4,-1.48);scen.add(g);
    const base=mesh(new T.BoxGeometry(.42,.12,.3),mat('#51455f'),g);base.position.y=-.23;
    const lamp=mesh(new T.SphereGeometry(.18,16,12),mat(f,0),g);list.push({x,g,lamp,energy:0});
  }
  return {list,reset(){for(const l of list)l.energy=0;},step(dt,P){for(const l of list){const a=clamp(1-abs(P.x-l.x)/4)*clamp((29-P.x)/3);l.energy+=(a-l.energy)*(1-exp(-6*dt));l.lamp.material.emissiveIntensity=l.energy*1.35;}}};
}
