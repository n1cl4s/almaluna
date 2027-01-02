// Original sculpted scoop geometry and the new interactive Glassberget events.
import assert from 'node:assert/strict';
import {build} from 'esbuild';
const previous=process.argv.includes('--previous'), full=process.argv.includes('--full'), nop=()=>{}, gradient={addColorStop:nop};
const proxy=o=>new Proxy(o,{get:(o,k)=>k in o?o[k]:nop});
const ctx=new Proxy({}, {get:(o,k)=>k in o?o[k]:k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:k==='measureText'?()=>({width:100}):nop});
globalThis.window=globalThis;globalThis.addEventListener=nop;globalThis.matchMedia=()=>({matches:false,addEventListener:nop});
globalThis.document={createElement:()=>({getContext:()=>ctx}),createElementNS:()=>({}),getElementById:()=>null};
globalThis.localStorage={getItem:()=>null}; globalThis.sessionStorage={getItem:()=>null}; globalThis.location={search:'?film='+(full?'full':'latt')+(previous?'&glassaction=previous&scoop=previous':''),hash:'#glass'};
const r=await build({stdin:{contents:"export * as T from 'three'; export { Spelare } from './spelare.js'; export { glassberget } from './glass.js'; export { glasskulaGeo,glasskulaMaterial,SMAKER } from './glasskula.js';",resolveDir:new URL('../src/',import.meta.url).pathname},bundle:true,format:'esm',platform:'node',target:'node20',write:false,loader:{'.bin':'binary'}});
const {T,Spelare,glassberget,glasskulaGeo,glasskulaMaterial,SMAKER}=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64'));
const scene=new T.Scene(), B=glassberget(scene), dt=1/120;
let time=0, damage=0, points=0;
const pos={x:0,y:0,z:0};
const context={kx:0,spelar:true,ljud:proxy({vid:()=>proxy({})}),P:proxy({}),skak:nop,skada(){damage++;return false},poang(n){points+=n},FL:{alma:{pos},luna:{pos}},saga:nop};
const hook=proxy({hojd:()=>1});
const step=(s,input=0)=>{context.kx=s.x;pos.x=s.x;pos.y=s.y; B.steg(dt,time+=dt,s,context);s.steg1(dt,input)};
const reset=(x,vem,vx=9)=>{B.ater();time=points=damage=0; const s=new Spelare(B,hook);Object.assign(s,{x,y:B.mark(x),vx,vem,sedanTryck:9});step(s);assert.ok(s.styr);return s;};
assert.equal(B.flottar.length,previous?0:4);
assert.equal(B.ras.length,previous?0:4);
assert.equal(B.hot.length,previous?3:6);
const sculpted=[];scene.traverse(o=>{if(o.geometry?.name.startsWith('skopad-glass-'))sculpted.push(o);});
assert.equal(sculpted.length,previous?0:11);
if(!previous){
  assert.deepEqual(new Set(B.hot.map(h=>h.smak)),new Set(['jordgubb','vanilj','choklad']));
  assert.deepEqual(new Set(sculpted.map(o=>o.name)),new Set(['glasskula-jordgubb','glasskula-vanilj','glasskula-choklad']));
  for(const o of sculpted){
    const g=o.geometry, P=g.attributes.position, C=g.attributes.color;
    assert.ok(P.count>1500);assert.ok(P.array.every(Number.isFinite));assert.ok(g.attributes.normal.array.every(Number.isFinite));
    assert.ok(C.array.every(Number.isFinite));assert.ok(new Set(C.array).size>150);
    assert.ok(g.boundingSphere.radius>.995&&g.boundingSphere.radius<1.005);
    const radii=Array.from({length:P.count},(_,i)=>Math.hypot(P.getX(i),P.getY(i),P.getZ(i)));
    assert.ok(Math.min(...radii)>.92,'rolling scoops must be nearly spherical');
    assert.equal(o.material.roughness,.89);
    const s={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};
    o.material.onBeforeCompile(s);
    assert.match(s.fragmentShader,/float pores=/);assert.match(s.fragmentShader,/float dhx=dFdx/);
  }
  // Generic collision uses the level-specific melt hook instead of enemy debris.
  const roll=B.hot[0];assert.equal(typeof roll.smalt,'function');assert.equal(roll.bitar,undefined);
  roll.borta=1;roll.smalt(roll.y);const p=new Spelare(B,hook);p.x=roll.x;context.kx=p.x;
  const dims=()=>{roll.melt.pool.geometry.computeBoundingBox();const {min,max}=roll.melt.pool.geometry.boundingBox;return {h:max.y-min.y,w:max.x-min.x};};
  const initial=dims();
  for(let i=0;i<60;i++)B.steg(dt,i*dt,p,context);
  const mid=dims();assert.ok(roll.melt.pool.visible&&!roll.o.visible);
  assert.ok(mid.h>initial.h*.60&&mid.w>initial.w,'base spreads before crown collapses');
  for(let i=0;i<170;i++)B.steg(dt,(i+60)*dt,p,context);
  const end=dims();assert.ok(end.h<initial.h*.15&&end.w>initial.w*1.35,'one continuous puddle spreads and settles');
  assert.ok(roll.melt.pool.geometry.attributes.position.array.every(Number.isFinite));
  assert.ok(roll.melt.pool.material.roughness<.5);
  assert.ok(Math.abs(roll.melt.pool.position.y-B.mark(roll.x))<.08);
  for(let i=0;i<150;i++)B.steg(dt,(i+230)*dt,p,context);
  assert.equal(roll.o.visible,false);assert.equal(roll.melt.pool.visible,false);
  B.ater();assert.equal(roll.o.visible,true);assert.equal(roll.melt.active,false);
  for(const f of B.flottar){assert.ok(B.plattor.includes(f.p));assert.ok(f.p.yAt(f.p.cx)===f.g.position.y);}
  // Ride each moving wafer with the normal player's platform follow logic.
  for(const vem of ['alma','luna']){
    for(const f of B.flottar){
      B.ater();time=0;const s=new Spelare(B,hook);Object.assign(s,{vem,x:f.p.cx,y:f.p.cy,p:f.p,mark:true,vx:0,vy:0,sedanTryck:9});
      const x0=s.x,y0=s.y;
      for(let j=0;j<90;j++){s.folj();step(s,0);}
      assert.equal(s.p,f.p);assert.ok(s.mark);
      assert.ok(Math.abs(s.x-f.p.cx)<.05&&Math.abs(s.y-f.p.cy)<.05);
      assert.ok(Math.abs(s.x-x0)+Math.abs(s.y-y0)>.05);
    }
    // Approach a rollout, then collide at controlled real positions.
    let s=reset(144,vem,9);
    const h=B.ras[0];for(let j=0;j<120&&Math.abs(h.z)>.65;j++)step(s,-1);
    assert.equal(h.pa,1);assert.ok(h.x>h.x0&&Math.abs(h.z)<=.65);
    s.x=h.x-.05;s.y=B.mark(s.x);s.mark=true;s.vx=10;s.vy=0;damage=0;step(s,1);
    assert.equal(h.pa,2);assert.ok(s.vx<=7.2);assert.equal(damage,0);
    for(let j=0;j<120;j++)step(s,1);assert.equal(h.pa,3);assert.equal(h.o.visible,false);assert.ok(h.melt.pool.visible);assert.ok(Math.abs(h.melt.pool.position.y-B.mark(h.x))<.08);
    // Stomp the same sculpted scoop and check the bounce is a real takeoff.
    s=reset(144,vem,8);const k=B.ras[0];for(let j=0;j<120&&Math.abs(k.z)>.65;j++)step(s,-1);
    const top=B.mark(k.x)+2*k.R;Object.assign(s,{x:k.x-.04,y:top+.065,mark:false,vy:-9,vx:8});points=damage=0;
    step(s,1);assert.equal(k.pa,2);assert.ok(s.vy>9&&!s.mark);assert.equal(points,100);assert.equal(damage,0);
  }
  B.ater();assert.ok(B.ras.every(h=>h.pa===0&&h.o.visible));
}
console.log('PASS sculpted scoop flavours, bounded geometry, moving platforms, rolling events, side contact, stomp, restart and prior variant');
