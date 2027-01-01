import assert from 'node:assert/strict';
import * as T from 'three';
import { KOMBO_FIVE, FEMMA_TID, systrar } from '../src/systrar.js';
const nop=()=>{}, dt=1/60;
globalThis.document={createElement:()=>({getContext:()=>({beginPath:nop,moveTo:nop,lineTo:nop,ellipse:nop,fill:nop,stroke:nop,quadraticCurveTo:nop})})};
function setup(){
 let claps=0,time=0;const FL=Object.fromEntries(['alma','luna'].map((q,i)=>[q,{pos:new T.Vector3(-i*.8,0,-i*.55),vel:new T.Vector3(),yaw:.75,mesh:{visible:true},puls:0}]));
 const S={x:0,y:0,mark:true,vx:0,dir:1,vem:'alma',dod:0,topp:0,kedja:0}, F={x:-.8,y:0,mark:true,vx:0};
 const c={S,foljare:'luna',folj:F,inp:0,spelar:true,klar:-1,borta:false,golv:()=>0,lugn:false,oro:0,hemlig:null,bana:{}};
 const SY=systrar({scen:new T.Scene(),FL,ljud:{klapp(){claps++;},boll:nop,attondel:()=>.25,sjung:nop},P:{gnistor:nop,ring:nop,ny:nop}});
 let states={};
 function frame(){time+=dt;S.x+=S.vx*dt;F.x=S.x-.8;SY.steg(dt,time,c);for(const q of [S.vem,c.foljare]){const f=FL[q],p=q===S.vem?S:F;f.pos.set(p.x,p.y,q===S.vem?.12:-.55);const st=states[q]={mark:p.mark,vx:p.vx,jubel:true,heja:.9,...SY.av[q]};SY.femmaBild(q,S,st,c.golv);}}
 const bounce=n=>{S.mark=false;for(let i=0;i<n;i++)SY.femmaStuds();};
 const land=()=>{SY.femmaLand();S.mark=true;frame();};
 return {SY,S,F,FL,c,frame,bounce,land,run(n){for(let i=0;i<n;i++)frame();},get states(){return states;},get claps(){return claps;}};
}
assert.equal(KOMBO_FIVE,3);
{const a=setup();a.bounce(2);a.land();a.run(70);assert.equal(a.claps,0);}
{const a=setup();a.bounce(3);a.land();assert.equal(a.SY.femmaTyp,'land');a.run(25);assert.equal(a.claps,1);assert.ok(a.states.alma.hand.k>.95&&a.states.luna.hand.k>.95);assert.ok(a.states.alma.hand.highfive&&a.states.luna.hand.highfive);assert.ok(a.states.alma.hand.p.y>1.55);assert.ok(a.states.alma.hand.normal.dot(a.states.luna.hand.normal)<-.99);assert.equal(a.states.alma.jubel,false);assert.equal(a.states.luna.heja,0);assert.equal(a.S.vx,0);a.run(Math.ceil(FEMMA_TID*60));assert.equal(a.claps,1);assert.equal(a.SY.femmaTyp,'');}
// Three physical bounces and one good/perfect score should never double count.
{const a=setup();a.bounce(1);a.SY.komboPerfekt(1);a.SY.komboBra(1);a.land();a.run(35);assert.equal(a.claps,0);}
{const a=setup();a.bounce(3);a.SY.komboInk(0);a.c.inp=1;a.S.vx=8;a.land();a.run(15);a.c.inp=0;a.S.vx=0;a.run(60);assert.equal(a.claps,0);}
{const a=setup();a.bounce(3);a.S.vx=3;a.land();assert.equal(a.SY.femmaTyp,'');a.run(8);a.S.vx=.1;a.frame();assert.equal(a.SY.femmaTyp,'land');a.run(24);assert.equal(a.claps,1);}
{const a=setup();a.bounce(3);a.land();a.run(4);a.c.inp=1;a.S.vx=2;a.frame();assert.equal(a.SY.femmaTyp,'');assert.equal(a.claps,0);assert.equal(a.states.alma.hand,undefined);}
{const a=setup();a.bounce(3);a.S.vx=8;a.S.vy=4;a.c.inp=1;a.SY.femmaByte();assert.equal(a.SY.femmaTyp,'byte');a.run(15);assert.equal(a.claps,1);assert.equal(a.states.alma.mark,false);assert.equal(a.states.alma.vx,8);assert.ok(a.states.alma.hand.k>.95&&a.states.luna.hand.k>.95);assert.equal(a.SY.femmaLandningar,0);a.run(25);assert.equal(a.SY.femmaTyp,'');a.S.vx=0;a.c.inp=0;a.land();a.run(30);assert.equal(a.claps,1);}
// An ordinary swap must not introduce the celebration reach, even with two bounces.
for(const n of [0,1,2]){const a=setup();a.bounce(n);a.S.vx=9;a.c.inp=1;assert.equal(a.SY.femmaByte(),false);a.run(16);assert.equal(a.SY.femmaTyp,'');assert.equal(a.states.alma.hand,undefined);assert.equal(a.states.luna.hand,undefined);a.land();a.run(30);assert.equal(a.claps,0);assert.equal(a.S.vx,9);}
{const a=setup();a.bounce(3);assert.equal(a.SY.femmaByte(),true);a.run(7);const t=a.SY.femmaTid;assert.equal(a.SY.femmaByte(),false);assert.equal(a.SY.femmaTid,t);a.run(40);assert.equal(a.claps,1);}
{const a=setup();a.bounce(3);a.SY.komboAvbryt();a.land();a.run(30);assert.equal(a.claps,0);}
{const a=setup();for(let i=0;i<3;i++){a.SY.femmaHopp();a.S.mark=false;a.land();}a.run(70);assert.equal(a.claps,0,'standalone jumps not a bounce chain');}
{const a=setup();a.SY.five();a.run(30);assert.equal(a.claps,1,'legacy checkpoints remain independent');}
console.log('PASS three ordinary bounces, no double count, immediate idle and braking, run cancel, jump/damage, swap, checkpoint');
