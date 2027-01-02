// Sockervadd's local wind-sailing mechanic. The normal jump, assisted combo,
// safety net and wheel physics are untouched. Hold jump in a running fan's
// visible airflow to catch a gust; release whenever you want to descend.
import * as T from 'three';
const {sin,cos,PI,max,min,abs,floor}=Math;
const clamp=(x,a,b)=>max(a,min(b,x));
const STATIONER=[
  // x, reach, phase, colour, storm
  [49.8,7.8,0,'#ffb84c',false], [87.5,8,1,'#fb66b5',false],
  [122.8,8.5,2,'#62dded',false], [169.8,8.5,3,'#d58cff',false],
  [297.3,8.6,0,'#ffd164',true], [333.6,8.4,2,'#60d9ef',true], [362.4,8.7,1,'#ff68b1',true]
];
const VIND=Object.freeze({tidAlma:.82,tidLuna:1.04,lyft:32,vy:7.6,almaFart:2.1,lunaFart:1.35,maxFart:9.6,poang:120});
export function vaddvind(scen,enabled=true){
  const stations=[];
  if(enabled)for(const [x,w,fas,farg,storm] of STATIONER){
    const g=new T.Group();g.name='sockervadd-vindmaskin';g.position.set(x-w*.45,-.95,-.8);scen.add(g);
    const mat=(color,roughness=.65)=>new T.MeshStandardMaterial({color,roughness});
    const cream=mat('#fff2cd'), dark=mat('#ac497b'), color=mat(farg);
    const mesh=(geo,m,parent=g)=>{const o=new T.Mesh(geo,m);o.castShadow=false;parent.add(o);return o;};
    const base=mesh(new T.CylinderGeometry(.87,1.08,.44,20),dark);base.position.y=-.22;
    const casing=mesh(new T.CylinderGeometry(.94,.73,.32,24),cream);casing.position.y=.12;
    const rotor=new T.Group();rotor.position.y=.31;g.add(rotor);
    for(let i=0;i<5;i++){const blade=mesh(new T.SphereGeometry(1,12,8),color,rotor),a=i*2*PI/5;blade.position.set(.49*cos(a),0,.49*sin(a));blade.scale.set(.55,.085,.20);blade.rotation.y=-a+.35;}
    const hub=mesh(new T.SphereGeometry(.23,12,8),dark,rotor);hub.scale.y=.48;
    // Real fabric strips in the moving airstream, not a floating UI arrow/ring.
    const stream=[];for(let i=0;i<5;i++){
      const geo=new T.PlaneGeometry(.31,3.8,1,16),o=mesh(geo,new T.MeshStandardMaterial({color:i%2?farg:'#fff5da',side:T.DoubleSide,roughness:1,transparent:true,opacity:.52,depthWrite:false}));
      o.position.set(-.75+i*.38,.44,-.18-(i%2)*.24);o.frustumCulled=false;stream.push(o);
    }
    if(stations.length===0){const cv=document.createElement('canvas');cv.width=256;cv.height=64;const c=cv.getContext('2d');c.fillStyle='#a32b69';c.fillRect(0,0,256,64);c.fillStyle='#fff5d8';c.font='bold 30px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('HÅLL HOPP',128,32); const m=new T.MeshBasicMaterial({map:new T.CanvasTexture(cv)});m.map.colorSpace=T.SRGBColorSpace;const sign=mesh(new T.PlaneGeometry(1.95,.49),m);sign.position.set(0,-.34,.88);}
    stations.push({x,w,fas,storm,g,rotor,stream,active:false,spent:false,used:0,ride:false,scored:false,spin:0});
  }
  const reset=(full=true)=>{for(const s of stations){s.used=0;s.ride=s.spent=false;if(full)s.scored=false;}};
  const step=(dt,beat,P,q)=>{
    for(const s of stations){
      const phase=((beat+s.fas)%8+8)%8;
      // The first fan is always running to teach the interaction. Later fans
      // have a two-beat rest; the final storm fans run in alternating bursts.
      s.active=s===stations[0]||phase<(s.storm?5.8:6.4);
      s.g.visible=abs(s.x-q.kx)<34;
      if(s.g.visible){
        s.spin+=dt*(s.active?7:1.1);s.rotor.rotation.y=s.spin;
        s.stream.forEach((o,i)=>{const a=o.geometry.attributes.position, h=s.active?1:.22;for(let k=0;k<a.count;k++){const v=1-floor(k/2)/16;const side=k%2?.155:-.155;a.setXYZ(k,side+v*v*(s.active?s.w*.84:0.14)+sin(v*9-beat*2+i)*v*.14,v*5.2*h,cos(v*7-beat*2+i)*v*.16);}a.needsUpdate=true;o.geometry.computeVertexNormals();});
      }
      const inside=P.x>s.x-s.w*.45&&P.x<s.x+s.w*.55&&P.y>.45&&P.y<7.2;
      if(!inside){s.used=0;s.ride=s.spent=false;continue;}
      if(!q.spelar||P.mark||P.styr||P.fangad||P.hang||P.kontakt||P.dod>0||P.dyk||P.sikte?.perfekt){if(s.ride)s.spent=true;s.ride=false;continue;}
      if(!P.hall||!s.active){if(s.ride)s.spent=true;s.ride=false;continue;}
      if(!s.ride&&!s.spent&&P.vy<1.6&&P.vx>1.3){
        s.ride=true;P.vy=max(P.vy,VIND.vy);P.vx+=min(max(0,VIND.maxFart-P.vx),P.vem==='alma'?VIND.almaFart:VIND.lunaFart);q.ljud.lyft?.();
      }
      if(!s.ride)continue;
      s.used+=dt;const duration=P.vem==='luna'?VIND.tidLuna:VIND.tidAlma;
      if(s.used>=duration||P.y>6.8){s.ride=false;s.spent=true;continue;}
      // Keep descent controllable, never force horizontal direction/steering.
      P.vy+=min(max(0,VIND.vy-P.vy),VIND.lyft*dt);
      if(s.used>=.28&&!s.scored){s.scored=true;q.poang(VIND.poang);q.ljud.studston?.(P.kedja);}
    }
  };
  return {stations,reset,step};
}
