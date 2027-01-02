// Tests the integrated lake geometry and movement, not an imitation of the requested game.
import assert from 'node:assert/strict';
import {build} from 'esbuild';
const nop=()=>{}, gradient={addColorStop:nop};
const ctx=new Proxy({}, {get:(o,k)=>k in o?o[k]:k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:k==='measureText'?()=>({width:100}):nop});
globalThis.window=globalThis;globalThis.addEventListener=nop;globalThis.matchMedia=()=>({matches:false,addEventListener:nop});
globalThis.document={createElement:()=>({getContext:()=>ctx}),createElementNS:()=>({}),getElementById:()=>null};globalThis.localStorage={getItem:()=>null};globalThis.sessionStorage={getItem:()=>null};globalThis.location={search:'?film=latt',hash:'#mansjo'};
const bundle=await build({stdin:{contents:"export * as T from 'three';export {mansjo,SVAR} from './mansjo.js';export {mansjois} from './mansjois.js';",resolveDir:new URL('../src/',import.meta.url).pathname},bundle:true,format:'esm',platform:'node',write:false,loader:{'.bin':'binary'}});
const {T,mansjo,SVAR,mansjois}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
const B=mansjo(new T.Scene()),R=B.RYTM,C=SVAR.rytm;
assert.equal(R.portar.length,5);assert.equal(R.strommar.length,6);assert.equal(R.fron.length,5);
assert.equal(B.YTFLAK.length,14);assert.equal(B.fickor.length,24);assert.equal(B.KN.length,3);
assert.equal(mansjois(new T.Scene()).RYTM,undefined,'frozen lake unchanged');
const S={x:75,y:-4,vx:0,vy:0,dir:1,vek:[0,0],dod:0,buf:0,mark:false,vem:'alma',simma:true,kurs:0,snurr:0};
let hits=0;
const c={spelar:true,P:new Proxy({},{get:()=>nop}),skada:()=>{hits++;return true;}};
const far={...S,x:0};
R.nolla();const init=R.portar.map(p=>p.center);R.steg(1,far,c);assert.ok(R.portar.some((p,i)=>Math.abs(p.center-init[i])>.15));
for(const p of R.portar){
  assert.ok(p.top<=0 && p.gap>2*C.portRadie);
  assert.ok(Math.abs((p.block[1].y0-p.block[0].y1)-p.gap)<1e-8);
  assert.ok(Math.abs(p.lower.position.y+p.lower.scale.y/2-p.block[0].y1)<1e-8);
  // A character entering a solid part is displaced outside it, but the passage is open.
  const s={x:p.x-p.w/2-.20,y:(p.bot+p.block[0].y1)/2-.75,vx:5,vy:0};
  R.krock(s);assert.ok(s.x<=p.x-p.w/2-C.portRadie+1e-7);
  const a={x:p.x,y:p.center-.75,vx:5,vy:0};R.krock(a);assert.equal(a.x,p.x);assert.equal(a.y,p.center-.75);
}
// Run the actual swim control through every gate at multiple clock phases.
// Ignore existing enemy hits here so the passability of the moving geometry is isolated.
const times=[];
for(const p of R.portar)for(const phase of [0,.9,2.1,3.8]){
  R.nolla();R.steg(phase,far,c);
  Object.assign(S,{x:p.x-2.3,y:p.center-.75,vx:0,vy:0,vek:[1,0],buf:0,dod:0,simma:true,snurr:0,vilar:0,kurs:0});
  let frames=0;
  while(S.x<p.x+2.3&&frames<300){
    const dy=Math.max(-.9,Math.min(.9,(p.center-.75-S.y)*1.5)),len=Math.hypot(1,dy);
    S.vek=[1/len,dy/len];R.steg(1/60,far,c);B.simstyr(S,1/60,1);frames++;
  }
  assert.ok(S.x>=p.x+2.3,`gate ${p.x} not traversable at phase ${phase}`);times.push([p.x,phase,+(frames/60).toFixed(2)]);
}
// The two routes between the 120 m and 151 m air pockets are both viable.
// Time is measured using the real swim physics, including their changing currents.
const airRuns=[];
for(const lane of ['upper','lower'])for(const phase of [0,1.25,2.5,3.75]){
  R.nolla();R.steg(phase,far,c);const gate=R.portar[0];
  Object.assign(S,{x:120,y:-8.75,vx:0,vy:0,vek:[1,0],buf:0,dod:0,simma:true,snurr:0,vilar:0,kurs:0});
  let frames=0;
  while(Math.hypot(S.x-151,S.y+.75+6)>SVAR.luftRadie&&frames<SVAR.luft*60){
    const target=S.x<123.25?gate.center-.75:S.x>145.7?-6.75:lane==='upper'?-6.1:-10.0;
    const dx=Math.max(-1,Math.min(1,(151-S.x)*.8)),dy=Math.max(-1,Math.min(1,(target-S.y)*1.5)),len=Math.max(1,Math.hypot(dx,dy));
    S.vek=[dx/len,dy/len];R.steg(1/60,far,c);B.simstyr(S,1/60,1);frames++;
  }
  assert.ok(frames<SVAR.luft*60,`air-pocket route ${lane} at ${phase}`);
  const spare=SVAR.luft-frames/60;assert.ok(spare>=4,`insufficient reserve ${lane} ${phase}: ${spare}`);airRuns.push({lane,phase,seconds:+(frames/60).toFixed(2),spare:+spare.toFixed(2)});
}
console.log('Air pocket route:',JSON.stringify(airRuns));
R.nolla();
const lo={x:135,y:-9.75},hi={x:135,y:-5.75};const A=R.drag(lo),H=R.drag(hi);
assert.ok(A[0]<0&&H[0]>0);R.steg(1.25,far,c);assert.ok(Math.abs(R.drag(lo)[0]-A[0])>1);
assert.deepEqual(R.drag({x:0,y:-4}),[0,0]);
const f=R.fron[0];const pod=f.pods[0],x0=pod.x;R.steg(.5,far,c);assert.ok(Math.abs(pod.x-x0)>.05);
Object.assign(S,{x:pod.x,y:pod.y-.75,simma:true,dod:0,vx:0,vy:0});
R.steg(0,S,c);assert.ok(hits>0,'visible moving seed must hit');
const h=hits;S.simma=false;R.steg(0,S,c);assert.equal(hits,h,'does not hurt non-swimmers');
const clock=R.tid;c.spelar=false;R.steg(1,far,c);assert.equal(R.tid,clock);
R.nolla();assert.equal(R.tid,0);assert.deepEqual(R.portar.map(p=>p.center),init);
console.log(JSON.stringify({gates:R.portar.length,currents:R.strommar.length,seedFormations:R.fron.length,gatePasses:times,slowestGateSeconds:Math.max(...times.map(t=>t[2]))},null,1));
console.log('PASS gate collision, 20 actual swim passes, currents, seed hits, pause and reset, frozen lake unchanged.');
