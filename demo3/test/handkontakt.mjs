import assert from 'node:assert/strict';
import * as T from 'three';
import { handkontakt } from '../src/handkontakt.js';
import { luft, ix } from '../src/poser.js';
import { systrar } from '../src/systrar.js';
// Endast canvas för noternas texturer; inga UI/browserkrav.
globalThis.document = { createElement:()=>({getContext:()=>new Proxy({}, {get:(x,k)=>x[k]||(()=>{}),set:(x,k,v)=>(x[k]=v,true)})}) };
const figure=(x,shoulder,arm)=>{
  const pos=new T.Vector3(x,0,0);
  return { pos, vel:new T.Vector3(), yaw:0, arm, storlek:1, puls:0, mesh:{visible:true},
    B:{armL:0,armR:1}, bones:[
      {matrixWorld:new T.Matrix4().makeTranslation(x+.16,shoulder,0)},
      {matrixWorld:new T.Matrix4().makeTranslation(x-.16,shoulder,0)}
    ]};
};
const alma=figure(0,1.10,.57), luna=figure(.74,1.26,.69);
const p=new T.Vector3(.37,.84,.16);
const pair=handkontakt(alma,luna,p);
assert.ok(pair && pair.a==='L' && pair.b==='R' && pair.k>.9);
assert.equal(handkontakt(alma,luna,new T.Vector3(.37,2.4,.16)),null);
const far=figure(2.5,1.26,.69);
assert.equal(handkontakt(alma,far,p),null);
luna.mesh.visible=false;assert.equal(handkontakt(alma,luna,p),null);luna.mesh.visible=true;
const mock=new Proxy({}, {get:()=>()=>{}});
const SY=systrar({scen:new T.Scene(),P:mock,FL:{alma,luna},ljud:mock});
const S={vem:'alma',x:0,y:0,mark:true,vx:0,dir:1,dod:0,kedja:0};
const F={mark:true,y:0,vx:0};
const c={S,foljare:'luna',folj:F,spelar:true,klar:-1,borta:false,golv:()=>0,inp:0,lugn:true,gras:true,oro:0,hemlig:null,bana:{}};
for(let i=0;i<60;i++)SY.steg(1/60,i/60,c);
assert.ok(SY.av.alma.hand?.grepp && SY.av.luna.hand?.grepp);
assert.equal(SY.av.alma.hand.p,SY.av.luna.hand.p);
assert.ok(SY.av.alma.hand.k>.8);
// Active running: neither moss, queued high-five nor hidden item produces a reaching arm.
c.inp=1;S.vx=7;F.vx=7;alma.vel.x=luna.vel.x=7;c.hemlig={x:1,y:4};SY.five();
for(let i=0;i<120;i++){SY.steg(1/60,i/60,c);assert.ok(!SY.av.alma.hand && !SY.av.luna.hand);}
S.mark=false;F.mark=true;c.inp=0;S.vx=0;F.vx=0;SY.steg(1/60,0,c);
assert.ok(!SY.av.alma.hand && !SY.av.luna.hand);
for(let vy=-14;vy<=14;vy++) {
  const pose=luft(true,vy,1,.3,{luft:1});
  assert.ok(pose[ix.aLy]<.53 && pose[ix.aRy]<.53);
}
console.log('PASS shared reachable hand, paired hold, no automatic running/air gestures, calmer Alma jump arm');
