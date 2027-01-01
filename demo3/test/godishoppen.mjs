// Real candy-valley physics and route checks without a GPU.
import assert from 'node:assert/strict';
import {build} from 'esbuild';
const nop=()=>{}, gradient={addColorStop:nop};
const ctx=new Proxy({}, {get:(o,k)=>k in o?o[k]:k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:k==='measureText'?()=>({width:100}):nop});
globalThis.window=globalThis;globalThis.addEventListener=nop;globalThis.matchMedia=()=>({matches:false,addEventListener:nop});
globalThis.document={createElement:()=>({getContext:()=>ctx}),createElementNS:()=>({}),getElementById:()=>null};
globalThis.localStorage={getItem:()=>null}; globalThis.sessionStorage={getItem:()=>null}; globalThis.location={search:'?film=full',hash:'#godis'};
const r=await build({stdin:{contents:"export * as T from 'three'; export { Spelare } from './spelare.js'; export { godisdalen } from './godis.js';",resolveDir:new URL('../src/',import.meta.url).pathname},bundle:true,format:'esm',platform:'node',target:'node20',write:false,loader:{'.bin':'binary'}});
const {T,Spelare,godisdalen}=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64'));
const b=godisdalen(new T.Scene()), dt=1/120, route=x=>b.studsvag.find(n=>n.x===x);
for(const [x,y,v,w] of [[111.8,2,21,2.25],[120,6.4,22,2],[130,10.8,10,1.65],[136,11.1,8.4,1.5],[145.8,7.8,9.5,1.7],[152.6,4.3,10.2,1.8]]){
 const n=route(x);assert.equal(n.y,y);assert.equal(n.p.studs,v);assert.ok(Math.abs(n.p.x1-n.p.x0-w)<.001);
}
assert.equal(route(16).p.mjuk,1.45);
assert.deepEqual(b.hiss.map(h=>h.n.x),[222.4,229.3,276.6,283.4]);
assert.equal(b.hot.length,4);assert.ok(b.hot.every(h=>h.typ==='godiskula'&&h.a<h.b&&h.r>0));
let hits=0, falls=0; const toner=[];
const hook=new Proxy({studs(){hits++},faller(){falls++},hojd:()=>1},{get:(o,k)=>k in o?o[k]:nop});
const player=()=>new Spelare(b,hook);
const context={kx:0,spelar:true,ljud:new Proxy({godisStuds(...a){toner.push(a)}},{get:(o,k)=>k in o?o[k]:nop}),P:{ring:nop,gnistor:nop,ny:nop},skak:nop};
const step=(s,t,inp=1)=>{context.kx=s.x;b.steg(dt,t,s,context);s.steg1(dt,inp)};
const cat=b.plattor.find(p=>p.godisKast);assert.equal(cat.godisKast,9);assert.equal(cat.studs,11.6);assert.ok(!b.studsvag.some(n=>n.p===cat));
b.steg(dt,0,player(),context);
for(const dir of [-1,1]){
 const s=player();Object.assign(s,{x:390,y:cat.y0,vx:dir*2,vy:-6,dir,mark:false,hall:true});s.landa(cat,cat.y0);
 for(let i=0;i<80&&s.kontakt;i++)s.fjadra(dt);
 assert.ok(s.vy>0);assert.ok(dir*s.vx>=9);assert.ok(!(s.las>0));assert.equal(s.kontakt,null);
}
assert.equal(toner.length,2,"one music response per actual catapult release");
assert.ok(toner.every(([kraft,kedja,i])=>kraft===11.6&&Number.isFinite(kedja)&&Number.isFinite(i)));
for(const lake of b.plattor.filter(p=>p.godisNat)){
 const s=player();Object.assign(s,{x:(lake.x0+lake.x1)/2,y:lake.y0,vy:-12,mark:false});
 s.landa(lake,lake.y0);assert.ok(s.fangad);
 for(let i=0;i<250&&s.fangad;i++)s.aterkast(dt);
 assert.ok(!s.fangad);assert.ok(s.y>-.9);
}
assert.equal(falls,3);
assert.equal(toner.length,2,"water rescues must not trigger music rewards");
// Confirm both big jumps are reachable at their actual target coordinates.
for(const vem of ['alma','luna'])for(const [from,to] of [[111.8,120],[120,130],[130,136],[136,145.8],[145.8,152.6],[152.6,159.4]]){
 const s=player(),a=route(from),target=route(to);
 Object.assign(s,{vem,x:from,y:a.y,vx:6.4,vy:-5,mark:false,hall:true,sedanTryck:9});
 s.landa(a.p,a.y);
 s.tryck();
 let top=s.y,landed=false;
 for(let i=0;i<400;i++){
   step(s,i*dt);
   top=Math.max(top,s.y);
   if(s.kontakt?.p===target.p){landed=true;break;}
   if(s.fangad)break;
 }
 console.log('jump',vem,from,to,'peak',top.toFixed(2),'hit',landed,'x',s.x.toFixed(2),'y',s.y.toFixed(2));
 assert.ok(landed,'expected to reach next raised candy with timed jump');
}
console.log('PASS tall jumps, lifts, rolling obstacles, optional catapult and three water rescues');
