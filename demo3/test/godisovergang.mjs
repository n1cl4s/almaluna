// Transition regression: simulate the active level object used by kapitel(), without WebGL.
import assert from 'node:assert/strict';
import {build} from 'esbuild';
const nop=()=>{}, gradient={addColorStop:nop};
const ctx=new Proxy({}, {get:(o,k)=>k in o?o[k]:k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:k==='measureText'?()=>({width:100}):nop});
globalThis.window=globalThis;globalThis.addEventListener=nop;globalThis.matchMedia=()=>({matches:false,addEventListener:nop});
globalThis.document={createElement:()=>({getContext:()=>ctx}),createElementNS:()=>({}),getElementById:()=>null};
globalThis.localStorage={getItem:()=>null}; globalThis.sessionStorage={getItem:()=>null}; globalThis.location={search:'?film=full',hash:'#godis'};
const r=await build({stdin:{contents:"export * as T from 'three'; export { BANOR } from './banor.js'; export { golvljus } from './natur.js'; export { SKJUTS } from './manetfard.js';",resolveDir:new URL('../src/',import.meta.url).pathname},bundle:true,format:'esm',platform:'node',target:'node20',write:false,loader:{'.bin':'binary'}});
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
 assert.ok(active.skjuts.direkt && !active.skjuts.svart);
 assert.ok(active.fard.R<.2,'fall trigger must not wait for a long result screen');
}
for(const vem of ['alma','luna']){
 load('godis'); const s={vem,x:2,y:0,mark:true,dod:0};
 SKJUTS.pa=1; active.entre(s); SKJUTS.pa=0;
 assert.ok(active.ankomst.pa); assert.ok(s.y>120);
 let glide=0, lastY=null, speeds=[], peak=0, finalTravel=0;
 camera.position.set(s.x,s.y+3,12);camera.lookAt(s.x,s.y+1,0);active.ovan(camera,0,0);
 assert.ok(camera.getWorldDirection(new T.Vector3()).y<-.999,'first frame is directly overhead');
 const aperture=scen.getObjectsByProperty('name','godis-fall-mynning').at(-1);assert.ok(aperture?.visible,'look through the real entrance without an opaque transition');
 for(let i=0;i<600&&active.ankomst.pa;i++){ q.kx=s.x; active.steg(dt,i*dt,s,q); s.styr?.(dt,0);
  camera.position.set(s.x,s.y+3,12); camera.lookAt(s.x,s.y+1,0); active.ovan(camera,0,i*dt);
  assert.ok(camera.position.toArray().every(Number.isFinite));
  const luna=active.akt('luna'), alma=active.akt('alma');
  if(luna && lastY!==null && active.ankomst.T<7.9){const speed=(lastY-luna.y)/dt; speeds.push(speed); peak=Math.max(peak,speed);assert.ok(speed>=-.001,'Luna must descend continuously');}
  if(luna && active.ankomst.T>5.9 && active.ankomst.T<5.94)finalTravel=luna.y-active.mark(s.x);
  if(luna)lastY=luna.y;
  if(active.ankomst.sv){glide+=dt;if(active.ankomst.T>3.2&&active.ankomst.T<7.85){assert.ok(luna.glid);assert.equal(alma.rygg,true);}}
  if(active.ankomst.T>.7)assert.ok(!aperture.visible,'camera has passed the opening');
  if(active.ankomst.T<2)assert.ok(luna?.pose && alma?.pose,'panic pose before umbrella');
 }
 assert.ok(finalTravel>4,'visible movement remains two seconds before touchdown');assert.ok(glide>5);assert.ok(peak>60);assert.ok(speeds.at(-1)<.25,'soft landing must approach zero speed');assert.ok(speeds.every((v,i)=>!i||Math.abs(v-speeds[i-1])<2.0),'no discontinuous speed jump: '+JSON.stringify(speeds.map((v,i)=>[i,v,i?v-speeds[i-1]:0]).filter(v=>Math.abs(v[2])>=2)));assert.equal(active.ankomst.pa,0);assert.ok(s.mark);assert.ok(Math.abs(s.y-active.mark(s.x))<.1);
}
console.log('Godisbutiken: active level receives fall trigger; both sisters complete umbrella arrival.');
