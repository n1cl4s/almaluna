// Transition regression: simulate the active level object used by kapitel(), without WebGL.
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
const nop=()=>{}, gradient={addColorStop:nop};
const ctx=new Proxy({}, {get:(o,k)=>k in o?o[k]:k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:k==='measureText'?()=>({width:100}):nop});
globalThis.window=globalThis;globalThis.addEventListener=nop;globalThis.matchMedia=()=>({matches:false,addEventListener:nop});
globalThis.document={createElement:()=>({getContext:()=>ctx}),createElementNS:()=>({}),getElementById:()=>null};
globalThis.localStorage={getItem:()=>null}; globalThis.sessionStorage={getItem:()=>null}; globalThis.location={search:'?film=full',hash:'#godis'};
const r=await build({stdin:{contents:"export * as T from 'three'; export { BANOR } from './banor.js'; export { golvljus } from './natur.js'; export { SKJUTS } from './manetfard.js';",resolveDir:fileURLToPath(new URL('../src/',import.meta.url))},bundle:true,format:'esm',platform:'node',target:'node20',write:false,loader:{'.bin':'binary'}});
const {T,BANOR,golvljus,SKJUTS}=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64'));
const byId=id=>BANOR.find(b=>b.id===id);
assert.equal(byId('xzone').vidare,'godisbutik');
assert.equal(byId('godisbutik').vidare,'godis');
const scen=new T.Scene(), active={};
const load=id=>{ const prepared=byId(id).bygg(scen); golvljus(scen,prepared,prepared); for(const k of Object.keys(active))delete active[k]; Object.assign(active,prepared); active.ater?.(); return prepared; };
const dt=1/60, FL={alma:{pos:new T.Vector3(),leg:.8},luna:{pos:new T.Vector3(),leg:.8}};
const q={FL,spelar:true,kx:0,ljud:new Proxy({},{get:()=>nop}),P:new Proxy({},{get:()=>nop}),skak:nop};
const shop=load('godisbutik');
const camera=new T.PerspectiveCamera(32,16/9,.5,420);
for(const vem of ['alma','luna']){
 active.ater(); const s={vem,x:shop.S.HX-.3,y:0,vx:4,vy:0,mark:true,dod:0};
 for(const f of Object.values(FL))f.pos.set(s.x-.5,0,0);
 for(let i=0;i<60&&!active.skjuts;i++)active.steg(dt,i*dt,s,q);
 assert.ok(active.skjuts?.tyst,'fall must set skjuts on the ACTIVE level after kapitel');
 assert.equal(active.fard.lage,'rider');
}
for(const vem of ['alma','luna']){
 load('godis'); const s={vem,x:2,y:0,mark:true,dod:0};
 SKJUTS.pa=1; active.entre(s); SKJUTS.pa=0;
 assert.ok(active.ankomst.pa); assert.ok(s.y>120);
 let glide=0;
 for(let i=0;i<600&&active.ankomst.pa;i++){ q.kx=s.x; active.steg(dt,i*dt,s,q); s.styr?.(dt,0);
  camera.position.set(s.x,s.y+3,12); camera.lookAt(s.x,s.y+1,0); active.ovan(camera,0,i*dt);
  assert.ok(camera.position.toArray().every(Number.isFinite));
  if(active.ankomst.sv){glide+=dt;if(active.ankomst.T>2.65&&active.ankomst.T<6.65){assert.ok(active.akt('luna').glid);assert.equal(active.akt('alma').rygg,true);}}
 }
 assert.ok(glide>4);assert.equal(active.ankomst.pa,0);assert.ok(s.mark);assert.ok(Math.abs(s.y-active.mark(s.x))<.1);
}
console.log('Godisbutiken: active level receives fall trigger; both sisters complete umbrella arrival.');
