// Sockervadd: compare the new material and cloud shelves with their previous visual variant.
import assert from 'node:assert/strict';
import {build} from 'esbuild';
const nop=()=>{}, gradient={addColorStop:nop};
const ctx=new Proxy({}, {get:(o,k)=>k in o?o[k]:k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:k==='measureText'?()=>({width:100}):nop});
globalThis.window=globalThis;globalThis.addEventListener=nop;globalThis.matchMedia=()=>({matches:false,addEventListener:nop});
globalThis.document={createElement:()=>({getContext:()=>ctx}),createElementNS:()=>({}),getElementById:()=>null};
globalThis.localStorage={getItem:()=>null}; globalThis.sessionStorage={getItem:()=>null}; globalThis.location={search:'?film=full',hash:'#sockervadd'};
const r=await build({stdin:{contents:"export * as T from 'three'; export { sockervaddsmolnen } from './sockervadd.js'; export { VADDKV } from './miljostil.js'; export { Spelare } from './spelare.js';",resolveDir:new URL('../src/',import.meta.url).pathname},bundle:true,format:'esm',platform:'node',target:'node20',write:false,loader:{'.bin':'binary'}});
const data='data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64');
const load=async previous=>{location.search=previous?'?film=full&vadd=previous':'?film=full';const {T,sockervaddsmolnen,VADDKV,Spelare}=await import(data+'#'+previous);assert.equal(VADDKV,!previous);const scene=new T.Scene(),b=sockervaddsmolnen(scene);let faces=0;
 scene.traverse(o=>{if(!o.isMesh)return;const p=o.geometry?.attributes.position;if(p){assert.ok(p.array.every(Number.isFinite));faces+=(o.geometry.index?.count??p.count)/3;}});
 // Mechanics are opt-in only at existing open cloud passages.
 const fresh=(x,vem='luna')=>{const p=new Spelare(b,new Proxy({hojd:()=>1},{get:(o,k)=>k in o?o[k]:nop}));Object.assign(p,{x,y:4,mark:false,vem,dir:1,vx:5,vy:-2,egenT:0,styr:null,kontakt:null});return p;};
 const luna=fresh(55), ground=fresh(10), alma=fresh(55,'alma');
 assert.ok(luna.egen()); assert.ok(ground.egen()); assert.ok(luna.vy>ground.vy+2&&luna.vx>ground.vx+1);
 assert.ok(alma.egen()); assert.equal(alma.vy,-13);
 assert.equal(luna.egen(),false,'one special per air turn');
 const cast=fresh(55), plain=fresh(10);cast.kast();plain.kast();assert.ok(cast.vy>plain.vy+1&&cast.vx>plain.vx+.5);
 const safe=fresh(55);safe.sikte={perfekt:true};b.luftAkrobatik(safe,'kast');assert.equal(safe.vy,-2);assert.equal(safe.vx,5);
 safe.sikte=null;safe.vy=19;safe.vx=12;b.luftAkrobatik(safe,'kast');assert.equal(safe.vy,19);assert.equal(safe.vx,12);
 const route={mark:Array.from({length:450},(_,i)=>b.mark(i)), platforms:b.plattor.map(p=>[p.x0,p.x1,p.y0??p.y,p.typ,p.studs]), bounce:b.studsvag.map(n=>[n.x,n.y,n.p.studs])};
 if (!previous) {
   const q={spelar:true,ensam:false,kx:199,ky:4,ljud:new Proxy({},{get:()=>nop}),P:new Proxy({},{get:()=>nop}),skak:nop,poang:nop};
   const roll=inp=>{b.ater();const p=fresh(199);p.y=2.7;b.steg(1/120,0,p,q);assert.equal(typeof p.styr,'function');let t=0;for(;t<12&&p.x<205;t+=1/120){p.styr(1/120,inp);}
     assert.ok(p.x>=205,'wheel must release'); const start=p.x;let onGround=0;for(let i=0;i<180;i++){p.styr?.(1/120,inp);const W=b.sits(p);assert.ok(W,'both sisters have separate seats');assert.ok(W.fram.x>W.bak.x&&W.fram.zz>W.bak.zz);if(Math.abs(p.y-b.mark(p.x))<.035)onGround++;}assert.ok(onGround>50,'ride follows the ground instead of auto bouncing');const travel=p.x-start;for(let i=0;i<1800&&p.styr;i++)p.styr(1/120,inp);assert.equal(p.styr,null);assert.equal(b.sits(p),null);return travel;};
   const slow=roll(-1),fast=roll(1);assert.ok(fast>slow+2,'holding right must speed up the seated slide');
   b.ater();
 }

 return {route,faces,light:b.ljus(),count:scene.children.length};
};
const before=await load(true),after=await load(false);
assert.deepEqual(after.route,before.route,'visual changes must preserve all collision and bounce routes');
assert.ok(after.faces<before.faces,'thin cloud skirts reduce geometry');
assert.ok(after.light.sol<before.light.sol,'less uniform surface light');
console.log(JSON.stringify({before:{faces:before.faces,count:before.count},after:{faces:after.faces,count:after.count},platforms:after.route.platforms.length,bounce:after.route.bounce.length}));
