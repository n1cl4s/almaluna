// Månsjön's emissive scenery uses a bounded world-space light field. No
// new render pass, scene lights, or character materials; closest 8 emitters only.
import * as T from 'three';
export const MAX_MANLJUS=8;
export function manljus(scen) {
  const sources=[], p=new T.Vector3(), s=new T.Vector3(), candidates=[];
  const add=(o,r,f)=>{
    const c=new T.Color(f).convertLinearToSRGB(), mx=Math.max(c.r,c.g,c.b);
    // Red/orange continues to mean danger, not friendly scenery.
    if(!mx || (c.r>c.g*1.65 && c.b<c.g*1.2)) return;
    c.multiplyScalar(1/mx);
    sources.push({o,r:Math.min(11,Math.max(2.5,r*2.7)),c,x:new T.Vector3(),strength:0,score:0});
  };
  return {add, bort(o){const i=sources.findIndex(a=>a.o===o);if(i>=0)sources.splice(i,1);},
    skriv(cam,focus,positions,colors,root=scen) {
      candidates.length=0;
      for(const a of sources) {
        let o=a.o, top=o, syns=o.visible;
        while(top.parent && top.parent!==root){top=top.parent;syns &&=top.visible;}
        if(!syns || top.parent!==root || Math.abs(top.position.x-cam.position.x)>30+a.r)continue;
        o.getWorldPosition(p);p.applyMatrix4(cam.matrixWorldInverse);
        if(p.z>-.4 || Math.abs(p.x)>20+a.r || Math.abs(p.y)>13+a.r)continue;
        o.getWorldScale(s);const k=Math.max(Math.abs(s.x),Math.abs(s.y));
        if(k<.025)continue;
        const d=Math.hypot(p.x,p.y,(p.z+focus)*.55), edge=1-T.MathUtils.smoothstep(d,16,24);
        if(edge<=0)continue;
        a.x.copy(p);a.strength=(.36+.64*Math.sqrt(Math.min(1,k)))*edge;
        a.score=d/Math.sqrt(a.r*a.strength);candidates.push(a);
      }
      candidates.sort((a,b)=>a.score-b.score);
      for(let i=0;i<MAX_MANLJUS;i++){
        const a=candidates[i];if(!a){positions[i].set(0,0,-1,0);colors[i].set(0,0,0,0);continue;}
        positions[i].set(a.x.x,a.x.y,a.x.z,a.r);colors[i].set(a.c.r,a.c.g,a.c.b,a.strength);
      }
    }};
}
