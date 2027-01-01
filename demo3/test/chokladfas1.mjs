import assert from 'node:assert/strict';
import { sikte, tidKvar, STD } from '../src/studsvag.js';
const grad={addColorStop(){}};
const ctx=new Proxy({}, {get:(o,k)=>o[k]??(k==='createLinearGradient'||k==='createRadialGradient'?()=>grad:k==='measureText'?()=>({width:100}):()=>{})});
globalThis.document={createElement:()=>({width:1,height:1,getContext:()=>ctx})};
globalThis.location={search:'?film=latt'};
globalThis.matchMedia=()=>({matches:false});
globalThis.window=globalThis;
const {build}=await import('esbuild');
const result=await build({stdin:{contents:"export {chokladfabriken} from './choklad.js'; export {Spelare} from './spelare.js'; export {Scene} from 'three';",resolveDir:new URL('../src/',import.meta.url).pathname},bundle:true,minify:true,format:'esm',platform:'node',write:false,plugins:[{name:'stub-audio',setup(b){b.onResolve({filter:/^\.\/ljud\.js$/},()=>({path:'audio',namespace:'stub'}));b.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:'export const ljud = {};' }));}}]});
const {chokladfabriken,Spelare,Scene}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
const scene=new Scene(), b=chokladfabriken(scene);
const rims=scene.children.filter(o=>o.name==='choklad-markkant');
assert.equal(rims.length,5);
for(const o of rims){
  o.geometry.computeBoundingBox();
  assert.ok(o.geometry.boundingBox.min.y>=-1.051);
  assert.equal(o.geometry.boundingBox.max.y,0);
}
// Waterfalls are actual corrugated, animated meshes (not flat texture cards).
const falls=scene.children.filter(o=>o.name==='choklad-rinnande-fall');
assert.equal(falls.length,5);
for(const o of falls){
  o.geometry.computeBoundingBox();
  assert.ok(o.geometry.boundingBox.max.z-o.geometry.boundingBox.min.z>1.3);
  assert.ok(o.geometry.attributes.position.count>1000);
  assert.match(o.material.vertexShader,/uT\*2\.1/);
  assert.match(o.material.fragmentShader,/chokFall\(w,uT\)/);
  assert.ok(o.material.uniforms.uT && o.geometry.index.count>6000);
}
const pools=scene.children.filter(o=>o.name==='choklad-flodyta'), bed=scene.getObjectByName('choklad-flodbotten');
assert.equal(pools.length,3);
assert.ok(bed && bed.position.y<-1 && bed.geometry.parameters.width>=418);
assert.ok(pools.every(o=>o.material===bed.material));
assert.match(bed.material.fragmentShader,/chokYta\(w.xz,uT\)/);
assert.equal(b.plattor.some(p=>p.y0===bed.position.y),false);
console.log('PASS curved flowing chocolate, shared liquid shader, continuous non-colliding river bed');
for(const [x,y] of [[0,0],[50,0],[60,-4],[95,0],[114,-4],[180,0],[200,-4],[400,0]]) assert.equal(b.mark(x),y);
assert.equal(b.godisFriktion(25),1);
assert.equal(b.godisFriktion(33),.5);
assert.ok(b.godisFriktion(27)>.5 && b.godisFriktion(27)<1);
assert.equal(b.godisFriktion(47),1);
const v=b.studsvag, high=b.plattor.find(p=>p.chokladHog);
assert.ok(high && high.y0>4 && b.mark(47)===0);
assert.ok(tidKvar(v.find(n=>n.x===43.4).p.studs*.95*.86,high.y0-1.8,true,STD)>0);
assert.deepEqual(v.slice(5,9).map(n=>n.y),[.9,2.6,3.8,3.5]);
assert.ok(v[5].p.studs>v[7].p.studs);
for(let i=0;i<v.length-1;i++){
  const n=v[i], m=v[i+1], s=sikte(n.x,n.y,m,null,STD);
  assert.ok(tidKvar(s.vy,m.y-n.y,true,STD)>0,'descending arc '+n.x+' => '+m.x);
}
assert.equal(b.band.length,3);
assert.deepEqual(b.band.map(x=>Math.sign(x.f)),[1,-1,1]);
assert.equal(b.slut,404);
assert.equal(b.plattor.filter(p=>p.typ==='gunga').length,5);
console.log('PASS geometry, ground collisions, gradual friction, optional route, bounce trajectories, belts and fountain');
const dt=1/120,h=new Proxy({dt},{get:(o,k)=>o[k]??(()=>{})});
for(const vem of ['alma','luna']){
  function coast(ice){const p=new Spelare(ice?b:{...b,godisFriktion:undefined},h);Object.assign(p,{vem,x:34,y:0,vx:6});for(let i=0;i<24;i++)p.steg1(dt,0);return p.x-34;}
  assert.ok(coast(true)>coast(false)+.15);
}
console.log('PASS Alma and Luna keep momentum on chocolate without modifying the shared controller');
