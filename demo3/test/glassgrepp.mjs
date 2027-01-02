// Real downhill controller, both sisters, no GPU required.
import assert from 'node:assert/strict';
import {build} from 'esbuild';
const previous=process.argv.includes('--previous'), nop=()=>{}, gradient={addColorStop:nop};
const proxy=o=>new Proxy(o,{get:(o,k)=>k in o?o[k]:nop});
const ctx=new Proxy({}, {get:(o,k)=>k in o?o[k]:k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:k==='measureText'?()=>({width:100}):nop});
globalThis.window=globalThis;globalThis.addEventListener=nop;globalThis.matchMedia=()=>({matches:false,addEventListener:nop});
globalThis.document={createElement:()=>({getContext:()=>ctx}),createElementNS:()=>({}),getElementById:()=>null};
globalThis.localStorage={getItem:()=>null}; globalThis.sessionStorage={getItem:()=>null}; globalThis.location={search:'?film=latt'+(previous?'&isgrepp=previous':''),hash:'#glass'};
const r=await build({stdin:{contents:"export * as T from 'three'; export { Spelare } from './spelare.js'; export { glassberget } from './glass.js';",resolveDir:new URL('../src/',import.meta.url).pathname},bundle:true,format:'esm',platform:'node',target:'node20',write:false,loader:{'.bin':'binary'}});
const {T,Spelare,glassberget}=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64'));
const scene=new T.Scene(), B=glassberget(scene), dt=1/120;
let time=0, damage=0, points=0;
const pos={x:0,y:0,z:0};
const context={kx:0,spelar:true,ljud:proxy({vid:()=>proxy({})}),P:proxy({}),skak:nop,skada(){damage++;return false},poang(n){points+=n},FL:{alma:{pos},luna:{pos}},saga:nop};
const hook=proxy({hojd:()=>1});
const step=(s,input=0)=>{context.kx=s.x;pos.x=s.x;pos.y=s.y; B.steg(dt,time+=dt,s,context);s.steg1(dt,input)};
const reset=(x,vem,vx=9)=>{B.ater();time=points=damage=0; const s=new Spelare(B,hook);Object.assign(s,{x,y:B.mark(x),vx,vem,sedanTryck:9});step(s);assert.ok(s.styr);return s;};
assert.equal(B.isportar.length,previous?0:4);
assert.equal(B.isgrepp(137),previous?0:1);assert.equal(B.isgrepp(151),0);
let groundShader=false;scene.traverse(o=>{if(o.material?.fragmentShader?.includes('float bred ='))groundShader=o.material.fragmentShader.includes('snogrepp');});
assert.equal(groundShader,!previous);
for(const vem of ['alma','luna']){
  // Similar flat sections, subtract grade-induced acceleration for the comparison.
  const brake=x=>{const s=reset(x,vem,12);const before=s.vx;step(s,-1);
    const slope=(B.mark(x+.25)-B.mark(x-.25))/.5;return (s.vx-before)/dt+16*slope;};
  const snow=brake(136),ice=brake(151);
  if(!previous)assert.ok(snow<ice-5,JSON.stringify({snow,ice}));
  let s=reset(136,vem,11);while(s.x<141)step(s,-1);
  if(!previous){assert.equal(B.isportar[0].pass,1);assert.equal(points,80);assert.ok(s.skate.iceDuck>.7);}
  assert.equal(damage,0);
  for(let i=0;i<30;i++)step(s,1);
  if(!previous)assert.equal(points,80,'gate reward is one-shot');
  s=reset(136,vem,11);while(s.x<141)step(s,1);
  if(!previous){assert.equal(B.isportar[0].pass,2);assert.equal(points,0);assert.ok(B.isportar[0].open>0);assert.ok(s.vx<9);}
  assert.equal(damage,0,'clip costs speed, not a heart');
  // The downhill controller has its own takeoff; check both sisters clear the
  // ice gate height using an ordinary held jump, without touching global physics.
  s=reset(152,vem,9);const base=B.mark(s.x);s.tryck();let apex=0;for(let i=0;i<100;i++){step(s,1);apex=Math.max(apex,s.y-B.mark(s.x));}assert.ok(apex>2.6,'more forgiving downhill jump');
  // Full downhill, with a different input for each type of obstacle.
  s=reset(133,vem,8);
  const gates=[140,210.5,239,289], jumps=[183.5,215,246,261,278,297], jumped=new Set();
  let ix=0, crossings=0;
  for(let i=0;i<9000&&s.x<349;i++){
    const gate=gates.find(x=>s.x<x+1.0&&s.x>x-6.0);
    const target=jumps.find(x=>x>s.x&&x-s.x<Math.max(3, s.vx*.33)&&!jumped.has(x));
    if(!gate&&target&&s.mark){s.slapp();s.tryck();jumped.add(target);ix=i;}
    if(s.hall&&i-ix>48)s.slapp();
    step(s,gate&&!previous?-1:1);
    if(!Number.isFinite(s.x+s.y+s.vx))throw Error('non-finite downhill');
  }
  crossings=B.isportar.filter(g=>g.pass===1).length;
  console.log(vem,{x:s.x,damage,points,crossings,gates:B.isportar.map(g=>[g.x,g.pass]),jumps:jumped.size});
  assert.ok(s.x>=349&&!s.styr&&!s.skate,'downhill completes and returns to regular movement');
  if(!previous){assert.equal(crossings,4,'each brake passage has a viable route');assert.equal(damage,0,'skilled full descent has no damage');}
}
console.log('PASS snow and ice, low stance, harmless miss, one-shot rewards, full descent');
