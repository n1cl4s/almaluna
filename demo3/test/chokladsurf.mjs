// Verklig ban- och spelarfysik utan GPU: node test/chokladsurf.mjs
import assert from 'node:assert/strict';
import {build} from 'esbuild';
const oldFlow=process.argv.includes('--old-flow');
const nop=()=>{}, gradient={addColorStop:nop};
const proxy=o=>new Proxy(o,{get:(o,k)=>k in o?o[k]:nop});
const ctx=new Proxy({}, {get:(o,k)=>k in o?o[k]:k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:k==='measureText'?()=>({width:100}):nop});
globalThis.window=globalThis;globalThis.addEventListener=nop;globalThis.matchMedia=()=>({matches:false,addEventListener:nop});
globalThis.document={createElement:()=>({getContext:()=>ctx}),createElementNS:()=>({}),getElementById:()=>null};
globalThis.localStorage={getItem:()=>null}; globalThis.sessionStorage={getItem:()=>null}; globalThis.location={search:'?film=latt'+(oldFlow?'&chokladflow=previous':''),hash:'#choklad'};
const r=await build({stdin:{contents:"export * as T from 'three'; export { Spelare } from './spelare.js'; export { chokladfabriken } from './choklad.js';",resolveDir:new URL('../src/',import.meta.url).pathname},bundle:true,format:'esm',platform:'node',target:'node20',write:false,loader:{'.bin':'binary'}});
const {T,Spelare,chokladfabriken}=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64'));
const B=chokladfabriken(new T.Scene()), dt=1/120;
let damage=0, t=0, count=0;
const tricks=[];
const hook=proxy({hojd:()=>1,perfekt(){count++},flodetrick(s,k,n){tricks.push(k)}});
const pos={x:0,y:0,z:0};
const context={kx:0,spelar:true,ljud:proxy({vid:()=>proxy({})}),P:proxy({}),skak:nop,skada(){damage++;return false},FL:{alma:{pos},luna:{pos}},saga:nop};
const step=(s,input=0)=>{context.kx=s.x;pos.x=s.x;pos.y=s.y; B.steg(dt,t+=dt,s,context);s.steg1(dt,input)};
const reset=(x,vem)=>{B.ater(); const s=new Spelare(B,hook);Object.assign(s,{x,y:B.mark(x),vx:9.4,vem,sedanTryck:9}); step(s);return s;};
const jump=s=>{s.slapp();s.tryck()};
for(const vem of ['alma','luna']){
  let s=reset(226,vem);
  for(let i=0;i<120;i++)step(s,-1);
  const brake=s.vx;
  for(let i=0;i<180;i++)step(s,1);
  assert.ok(brake<7.5 && s.vx>9,'brake and acceleration differ');
  s=reset(226,vem);
  const land=timed=>{
    jump(s);step(s,-1);let press=false, leftGround=!s.mark,v0=0;
    for(let i=0;i<360;i++){
      if(!s.mark&&s.vy<-2&&!press&&timed&&s.y-B.mark(s.x)<-s.vy*.10){
        jump(s);press=true;v0=s.vx;
      }
      step(s,-1);leftGround ||= !s.mark;
      if(leftGround&&s.mark)return {press,boost:s.vx-v0,chain:s.kedja,buf:s.buf};
    }
    throw Error('surf hop never landed');
  };
  const first=land(true),second=land(true),miss=land(false);
  console.log(vem,{brake,first,second,miss});
  assert.ok(first.press&&first.boost>1.5&&first.chain===1&&first.buf<=0);
  assert.ok(second.press&&second.chain===2);
  assert.equal(miss.chain,0);
}
assert.equal(count,4);
const s=reset(225,'alma'), nuts=[264,287,313,326,354];
let last=-1,press=false,passes=0, maxChain=0;damage=0;
for(let i=0;i<7200&&s.x<392;i++){
  const target=nuts.findIndex(x=>x>s.x-1);
  if(s.mark&&target>=0&&target!==last&&nuts[target]-s.x<3.7){jump(s);last=target;press=false;passes++;}
  if(!s.mark&&s.styr&&s.vy<-2&&!press&&s.y-B.mark(s.x)<-s.vy*.10){jump(s);press=true;}
  step(s,1);maxChain=Math.max(maxChain,s.kedja);
}
console.log('route',{x:s.x,passes,damage,maxChain,exited:!s.styr});
assert.ok(s.x>=392&&!s.styr&&passes===5);
assert.equal(damage,0);
console.log('PASS surf speed, perfect landings, combo, miss and full obstacle course');

// Actual takeoffs from all three conveyors; opt-out matches the approved controller.
const belts=B.plattor.filter(p=>p.band);
assert.equal(belts.length,3);
const prepare=(vem,p,x,vx,ny=true,kedja=0)=>{
  B.ater(); const s=new Spelare(B,hook);
  Object.assign(s,{vem,p,x,y:p?p.yAt(x):B.mark(x),vx,mark:true,dir:Math.sign(vx)||1,sedanTryck:9,nyFlode:ny,kedja,topp:kedja});
  return s;
};
const takeoff=(vem,p,x,vx,inp,ny=true,kedja=0)=>{
  const s=prepare(vem,p,x,vx,ny,kedja); jump(s);step(s,inp);assert.equal(s.mark,false);
  return s;
};
for(const vem of ['alma','luna']){
  for(const p of belts){
    const d=Math.sign(p.band), x=d>0?p.x1-1.6:p.x0+1.6;
    const base=takeoff(vem,p,x,6*d,d,false), active=takeoff(vem,p,x,6*d,d);
    assert.ok(oldFlow?Math.abs(base.vx-active.vx)<1e-8:Math.abs(active.vx)-Math.abs(base.vx)>.9);
    assert.equal(base.vy,active.vy,'no extra vertical launch');
    assert.equal(active.las||0,0,'never locks player input');
    const brake=takeoff(vem,p,x,6*d,-d), normalBrake=takeoff(vem,p,x,6*d,-d,false);
    assert.equal(brake.vx,normalBrake.vx,'braking does not trigger a boost');
    const neutral=takeoff(vem,p,x,0,0), normalNeutral=takeoff(vem,p,x,0,0,false);
    assert.equal(neutral.vx,normalNeutral.vx);
    const mid=(p.x0+p.x1)/2;
    const middle=takeoff(vem,p,mid,6*d,d), end=takeoff(vem,p,x,6*d,d);
    if(!oldFlow)assert.ok(Math.abs(end.vx)>Math.abs(middle.vx),'edge reward is stronger');
    tricks.length=0;const combo=takeoff(vem,p,x,6*d,d,true,2);
    assert.equal(combo.kedja,2,'no fake bounce');
    assert.deepEqual(tricks,oldFlow?[]:['rullbandsavstamp']);
    for(let i=0;i<8;i++)step(combo,d);
    assert.equal(tricks.length,oldFlow?0:1);
  }
  const drift=prepare(vem,null,33,0);
  for(let i=0;i<120;i++)step(drift,0);
  assert.ok(oldFlow?Math.abs(drift.x-33)<1e-8:drift.x>34.5&&drift.x<34.8);
  const a=takeoff(vem,null,33,6,1,false), b=takeoff(vem,null,33,6,1);
  assert.ok(oldFlow?Math.abs(a.vx-b.vx)<1e-8:b.vx>a.vx+1);
  const dryA=takeoff(vem,null,10,6,1,false), dryB=takeoff(vem,null,10,6,1);
  assert.equal(dryA.vx,dryB.vx);assert.equal(dryA.vy,dryB.vy);
}
console.log('PASS stream drift, conveyor momentum, edge flow links, brakes and ordinary ground');
