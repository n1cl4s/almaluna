import assert from 'node:assert/strict';
import * as T from 'three';
import { sikte, SPANST, tidKvar } from '../src/studsvag.js';
// Canvas stand-in for geometry/source tests only; does not validate pixels or audio.
const grad = {addColorStop(){}};
const ctx = new Proxy({}, {get:(o,k)=>o[k] ?? (k==='createLinearGradient'||k==='createRadialGradient'?()=>grad:k==='measureText'?()=>({width:100}):()=>{})});
globalThis.document = {createElement:()=>({width:1,height:1,getContext:()=>ctx})};
globalThis.location = {search:'?film=latt'};
const {godisdalen}=await import('../src/godis.js');
const scene = new T.Scene(), b = godisdalen(scene), V = b.studsvag;
// The shore is decorative only: the four solid spans keep their exact walkable
// height, the three lakes keep their original physics and recovery.
const strand=scene.children.filter(o=>o.name==='godis-strand-socker');
assert.equal(strand.length,4);
for(const o of strand){
  const pos=o.geometry.attributes.position;
  let low=Infinity, high=-Infinity, center=0;
  for(let i=0;i<pos.count;i++){
    low=Math.min(low,pos.getY(i)); high=Math.max(high,pos.getY(i));
    if(Math.abs(pos.getZ(i))<.001 && pos.getY(i)===0) center++;
  }
  assert.ok(low>=-1.081 && high===0 && center>10,'thin round shore with flat play surface');
  assert.ok(o.receiveShadow && o.material.isMeshStandardMaterial);
}
assert.equal(scene.getObjectByName('godis-vatten').position.y,-.94);
assert.ok(scene.children.filter(o=>o.name==='godis-strand-linser').every(o=>o.isInstancedMesh));
for(const [x,y] of [[0,0],[56.9,0],[60,-4],[85.1,0],[130,-4],[170,0],[222,-4],[246.1,0],[400,0]]) assert.equal(b.mark(x),y);
console.log('PASS thin shore, continuous water and unchanged mark collision');
assert.equal(b.godisFriktion, undefined);
assert.equal(b.hot.length,4);
assert.ok(b.plattor.filter(p=>p.godisNat).length===3);
assert.ok(b.plattor.some(p=>p.godisKast));
assert.deepEqual(b.hiss.map(h=>h.n.x),[222.4,229.3,276.6,283.4]);
const seq = [111.8,120,130,136,145.8,152.6,159.4].map(x=>V.find(n=>n.x===x));
assert.ok(seq.every(Boolean));
assert.ok(seq[0].p.studs>=20 && seq[1].p.studs>=20 && seq[3].p.studs<10);
for(let i=0;i<seq.length-1;i++){
  const a=seq[i], n=seq[i+1], s=sikte(a.x,a.y,n,null,SPANST), top=s.vy*s.vy/(2*SPANST.upp);
  assert.ok(tidKvar(s.vy,n.y-a.y,true,SPANST)>0,'reachable descending trajectory');
  if(i<2)assert.ok(top>4.5,'giant jump');
  if(i===2)assert.ok(top<4,'short jump');
  console.log(a.x,'=>',n.x,'rise',+(n.y-a.y).toFixed(2),'apex above start',+top.toFixed(2),'flight',+s.T.toFixed(2));
}
assert.ok(seq[2].y>=10);
console.log('PASS actual candy level geometry, giant/short route, moving platforms, hazards and recovery configuration');
const {build}=await import('esbuild');
const result=await build({stdin:{contents:"export {Spelare} from './spelare.js';",resolveDir:new URL('../src/',import.meta.url).pathname},bundle:true,format:'esm',platform:'node',write:false,plugins:[{name:'stub-audio',setup(b){b.onResolve({filter:/^\.\/ljud\.js$/},()=>({path:'audio',namespace:'stub'}));b.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:'export const ljud = {};'}));}}]});
const {Spelare}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
const dt=1/120, h=new Proxy({dt},{get:(o,k)=>o[k]??(()=>{})});
for(const vem of ['alma','luna']){
  const P=new Spelare(b,h); P.vem=vem;
  const p=seq[0].p;
  Object.assign(P,{x:seq[0].x,y:p.y0,vx:7,vy:-12,mark:false,dir:1,sedanTryck:9});
  P.landa(p,p.y0);
  P.tryck();
  for(let i=0;i<60&&P.kontakt;i++)P.fjadra(dt);
  assert.ok(P.vy>18,'giant bounce has real launch power');
  assert.equal(P.sikte?.n.x,120);
  const net=b.plattor.find(p=>p.godisNat);
  Object.assign(P,{x:62,y:net.y0,vx:5,vy:-12,mark:false});
  assert.equal(P.arNat(net),true);
  P.landa(net,net.y0);
  assert.ok(P.fangad && !P.kedja,'miss ends chain and activates recovery');
}
console.log('PASS real Alma and Luna launch and missed-landing recovery');
