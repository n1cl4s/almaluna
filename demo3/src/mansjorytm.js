// Månsjön's own underwater obstacle course. No shared movement or frozen-level changes.
import * as T from 'three';
const {sin,cos,PI,abs,min,max,hypot,atan2,sign}=Math;
const clamp=(v,a,b)=>max(a,min(b,v)), tau=2*PI;
export function mansjorytm(scen,M,tak,cfg){
  let tid=0,partikelTid=0;
  const portar=[],strommar=[],fron=[];
  // Coral gates: two solid, sliding stone growths. The lit edges delimit a permanently open passage.
  const sten=new T.MeshStandardMaterial({color:'#387590',roughness:.72,emissive:'#123d58',emissiveIntensity:.24});
  const kant=new T.MeshStandardMaterial({color:'#9de9ef',roughness:.42,emissive:'#4cb8ce',emissiveIntensity:.58});
  const portGeo=new T.BoxGeometry(1,1,1.44,2,6,2),a=portGeo.attributes.position;
  for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i);a.setXYZ(i,x*(.94+.06*cos(y*18)),y,z*(.88+.12*cos(y*15+x*2)));}
  portGeo.computeVertexNormals();
  const kantGeo=new T.BoxGeometry(1.12,.16,1.52);
  for(const [x,y,gap,amp,period,fas] of cfg.portar){
    const bot=M(x)-.35,top=min(-.10,tak(x)+.15),w=cfg.portBredd,group=new T.Group();
    const lower=new T.Mesh(portGeo,sten),upper=new T.Mesh(portGeo,sten),l=new T.Mesh(kantGeo,kant),u=new T.Mesh(kantGeo,kant);
    group.add(lower,upper,l,u);group.position.set(x,0,0);scen.add(group);
    portar.push({x,y,gap,amp,period,fas,bot,top,w,group,lower,upper,l,u,center:y,block:[]});
  }
  // The flow is communicated by arrows and bubbles, both pointing in the actual current direction.
  const arrowGeo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-.26,.22,0,.20,0,0,-.26,-.22,0],3));
  for(const [x0,x1,y0,y1,ax,ay,wx,wy,period,fas] of cfg.strommar){
    const group=new T.Group(),mat=new T.LineBasicMaterial({color:'#a9eaff',transparent:true,opacity:.58,depthWrite:false});
    const marks=[];
    for(let x=x0+1.25;x<x1-.5;x+=3.0){const line=new T.Line(arrowGeo,mat);group.add(line);marks.push({line,x});}
    scen.add(group);
    strommar.push({x0,x1,y0,y1,ax,ay,wx,wy,period,fas,group,marks,mat,xv:ax,yv:ay});
  }
  // Original luminous seed-pods carried around a submerged blossom. Only the visible seeds hurt, no invisible hitbox on the orbit.
  const seedGeo=new T.IcosahedronGeometry(1,1),seedMat=new T.MeshStandardMaterial({color:'#ff9d67',emissive:'#e64c19',emissiveIntensity:.65,roughness:.38});
  const thornGeo=new T.ConeGeometry(.16,.42,5),thornMat=new T.MeshStandardMaterial({color:'#ffd0a1',emissive:'#a82d12',emissiveIntensity:.38,roughness:.5});
  const coreMat=new T.MeshStandardMaterial({color:'#2d6c80',emissive:'#16475e',emissiveIntensity:.30,roughness:.7});
  for(const [x,y,rx,ry,period,fas,dir] of cfg.fron){
    const g=new T.Group(),core=new T.Mesh(new T.IcosahedronGeometry(.48,1),coreMat);core.position.z=-1.7;g.add(core);
    const pods=[];
    for(let k=0;k<cfg.froAntal;k++){
      const pod=new T.Group(),m=new T.Mesh(seedGeo,seedMat);m.scale.setScalar(cfg.froRadie);pod.add(m);
      for(let j=0;j<5;j++){const a=j*tau/5,d=new T.Vector3(cos(a),sin(a),0),q=new T.Mesh(thornGeo,thornMat);q.position.copy(d).multiplyScalar(cfg.froRadie*.82);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d);pod.add(q);}
      g.add(pod);pods.push({pod,x,y});
    }
    g.position.set(x,y,0);scen.add(g);fron.push({x,y,rx,ry,period,fas,dir,g,pods});
  }
  const uppdatera=()=>{
    for(const p of portar){
      const center=clamp(p.y+p.amp*sin(tid*tau/p.period+p.fas),p.bot+p.gap/2+.24,p.top-p.gap/2-.24);
      const lo=center-p.gap/2,hi=center+p.gap/2;p.center=center;
      p.block=[{x0:p.x-p.w/2,x1:p.x+p.w/2,y0:p.bot,y1:lo},{x0:p.x-p.w/2,x1:p.x+p.w/2,y0:hi,y1:p.top}];
      for(const [m,e,a,b] of [[p.lower,p.l,p.bot,lo],[p.upper,p.u,hi,p.top]]){
        m.position.y=(a+b)/2;m.scale.set(p.w,b-a,1);e.position.y=m===p.lower?b-.08:a+.08;e.scale.x=p.w;
      }
    }
    for(const s of strommar){
      const f=sin(tid*tau/s.period+s.fas);s.xv=s.ax+s.wx*f;s.yv=s.ay+s.wy*f;
      const speed=hypot(s.xv,s.yv);s.mat.opacity=.24+.36*min(1,speed/2.5);
      s.group.visible=speed>.12;
      for(const q of s.marks){q.line.position.set(q.x+.12*sin(tid*2+q.x),(s.y0+s.y1)/2,-.25);q.line.rotation.z=atan2(s.yv,s.xv);q.line.scale.setScalar(.85+.16*min(2.5,speed));}
    }
    for(const f of fron)for(let k=0;k<f.pods.length;k++){
      const q=f.pods[k],a=f.dir*tid*tau/f.period+f.fas+k*tau/f.pods.length;
      const dx=f.rx*cos(a),dy=f.ry*sin(a);q.x=f.x+dx;q.y=f.y+dy;q.pod.position.set(dx,dy,0);q.pod.rotation.z=-a;
    }
  };
  const drag=S=>{
    let ax=0,ay=0;const y=S.y+.75;
    for(const s of strommar){
      if(S.x<=s.x0||S.x>=s.x1||y<=s.y0||y>=s.y1)continue;
      const w=clamp(min(S.x-s.x0,s.x1-S.x)/.8,0,1)*clamp(min(y-s.y0,s.y1-y)/.55,0,1);
      ax+=s.xv*w;ay+=s.yv*w;
    }
    return [ax,ay];
  };
  const krock=S=>{
    const R=cfg.portRadie;
    for(const p of portar){
      if(abs(S.x-p.x)>p.w/2+R)continue;
      for(const b of p.block){
        const cx=S.x,cy=S.y+.75,nx=clamp(cx,b.x0,b.x1),ny=clamp(cy,b.y0,b.y1),dx=cx-nx,dy=cy-ny,d=hypot(dx,dy);
        if(d>=R)continue;
        if(d>.0001){S.x=nx+dx/d*R;S.y=ny+dy/d*R-.75;if(abs(dx)>abs(dy)){if(S.vx*dx<0)S.vx=0;}else if(S.vy*dy<0)S.vy=0;}
        else {
          // A moving edge may enter the character. Push toward the opening or nearest side, never trap inside a slab.
          const side=cx<p.x?-1:1,escapeX=abs(cx-(p.x+side*p.w/2))+R;
          const goalY=b.y1<p.center?b.y1+R:b.y0-R,escapeY=abs(goalY-cy);
          if(escapeY<escapeX){S.y=goalY-.75;S.vy=0;}else{S.x=p.x+side*(p.w/2+R);S.vx=0;}
        }
      }
    }
  };
  const steg=(dt,S,c)=>{
    if(c.spelar&&S.dod<=0)tid+=dt;uppdatera();
    for(const p of portar)p.group.visible=abs(S.x-p.x)<30;
    for(const s of strommar)s.group.visible=s.group.visible&&S.x>s.x0-25&&S.x<s.x1+25;
    for(const f of fron){
      f.g.visible=abs(S.x-f.x)<28;
      if(!f.g.visible||!c.spelar||S.dod>0||!S.simma)continue;
      for(const q of f.pods)if(hypot(S.x-q.x,S.y+.75-q.y)<cfg.froRadie+cfg.froTagg+cfg.portRadie){
        if(c.skada(sign(q.x-S.x)||1)){S.vx=-sign(q.x-S.x||1)*4;S.vy=S.y+.75>q.y?2.8:-2.8;}break;
      }
    }
    if(!c.spelar)return;
    partikelTid+=dt;if(partikelTid<cfg.bubbelTakt)return;partikelTid=0;
    for(const s of strommar)if(S.x>s.x0-18&&S.x<s.x1+18&&hypot(s.xv,s.yv)>.2){
      for(let i=0;i<2;i++)c.P.ny({x:s.x0+Math.random()*(s.x1-s.x0),y:s.y0+.15+Math.random()*(s.y1-s.y0-.3),z:-.35+Math.random()*.5,vx:s.xv*.8,vy:s.yv*.8,dr:.03,s:.08+Math.random()*.07,a:.65,T:.95,f:'#c9f4ff'});
    }
  };
  const nolla=()=>{tid=partikelTid=0;uppdatera();};
  nolla();
  return {portar,strommar,fron,drag,krock,steg,nolla,get tid(){return tid;}};
}
