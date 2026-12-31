import assert from 'node:assert/strict';
import * as T from 'three';
import { KOMBO_FIVE, systrar } from '../src/systrar.js';
const nop=()=>{}, dt=1/60;
globalThis.document={createElement:()=>({getContext:()=>({beginPath:nop,moveTo:nop,lineTo:nop,ellipse:nop,fill:nop,stroke:nop,quadraticCurveTo:nop})})};
function setup(){
  let claps=0,time=0;
  const FL=Object.fromEntries(['alma','luna'].map((q,i)=>[q,{pos:new T.Vector3(-i*4,i*3,-i*.55),vel:new T.Vector3(),yaw:.75,mesh:{visible:true},puls:0}]));
  const S={x:0,y:0,mark:true,vx:8.08,dir:1,vem:'alma',dod:0,topp:0,kedja:0};
  const F={x:-4,y:3,mark:false,vx:8.08};
  const c={S,foljare:'luna',folj:F,inp:1,spelar:true,klar:-1,borta:false,golv:()=>0,lugn:false,oro:.5,hemlig:null,bana:{}};
  const SY=systrar({scen:new T.Scene(),FL,ljud:{klapp(){claps++;}},P:{gnistor:nop,ring:nop,ny:nop}});
  let states={};
  function frame(){
    time+=dt;S.x+=S.vx*dt;F.x=S.x-4;SY.steg(dt,time,c);
    for(const q of [S.vem,c.foljare]){
      const f=FL[q],p=q===S.vem?S:F;f.pos.set(p.x,p.y,q===S.vem?.12:-.55);
      const st=states[q]={mark:p.mark,vx:p.vx,jubel:true,heja:.9,...SY.av[q]};
      SY.femmaBild(q,S,st,c.golv);
    }
  }
  return {SY,S,F,FL,c,frame,run(n){for(let i=0;i<n;i++)frame();},get states(){return states;},get claps(){return claps;}};
}
assert.equal(KOMBO_FIVE,4);
// Landing immediately starts even if the follower is airborne, 4 m behind,
// an enemy is near, and the player never releases the run input.
{
 const a=setup();
 for(let i=0;i<4;i++){a.SY.femmaHopp();a.S.mark=false;a.run(25);a.SY.femmaLand();a.S.mark=true;a.frame();if(i<3)assert.equal(a.SY.femmaTyp,'');}
 assert.equal(a.SY.femmaTyp,'land');assert.ok(a.states.alma.hand.k>0);
 a.run(12);assert.equal(a.claps,1);assert.ok(a.states.alma.hand.k>.9&&a.states.luna.hand.k>.9);
 assert.equal(a.states.alma.jubel,false);assert.equal(a.states.luna.jubel,false);assert.equal(a.states.luna.heja,0,'high five takes priority over cheering');
 assert.equal(a.S.vx,8.08);assert.equal(a.F.mark,false);assert.equal(a.F.x,a.S.x-4);
 a.run(65);assert.equal(a.claps,1);assert.equal(a.SY.femmaTyp,'');
}
// Four score events, banked before landing, still reward.
{
 const a=setup();a.S.mark=false;
 for(let n=1;n<=4;n++)a.SY.komboPerfekt(n);
 a.SY.komboInk(4);a.run(70);assert.equal(a.claps,0);
 a.SY.femmaLand();a.S.mark=true;a.frame();assert.equal(a.SY.femmaTyp,'land');
 a.run(30);assert.equal(a.claps,1);
}
// Air swap without requiring a combo or ground; does not consume earned combo.
{
 const a=setup();a.S.mark=false;
 for(let n=1;n<=4;n++)a.SY.komboPerfekt(n);
 a.SY.kast('alma','luna');a.S.vem='luna';a.c.foljare='alma';a.SY.femmaByte();
 a.frame();assert.equal(a.SY.femmaTyp,'byte');a.run(12);assert.equal(a.claps,1);
 a.run(15);a.SY.femmaLand();a.S.mark=true;a.run(20);assert.equal(a.claps,2);
}
// Damage cancels even with an earned pending reward.
{
 const a=setup();a.S.mark=false;for(let n=1;n<=4;n++)a.SY.komboPerfekt(n);
 a.SY.komboAvbryt(true);a.S.mark=true;a.run(40);assert.equal(a.claps,0);
}
// Legacy checkpoint gesture still works independently.
{
 const a=setup();a.F.mark=true;a.F.y=0;a.c.oro=0;a.S.vx=2;
 a.SY.five();
 for(let i=0;i<30;i++){a.FL.alma.pos.set(a.S.x,0,0);a.FL.luna.pos.set(a.S.x-.7,0,0);a.SY.steg(dt,i*dt,a.c);}
 assert.equal(a.claps,1);
}
console.log('PASS immediate landing, airborne/distant follower, full speed, banked score, airborne swap, damage and checkpoint');
