import assert from 'node:assert/strict';
import * as T from 'three';
import { KOMBO_FIVE, systrar } from '../src/systrar.js';

// Just enough canvas for the existing idle-song note sprites. Run the real
// sister animation state machine and its existing clap, without a renderer.
const nop = () => {};
globalThis.document = { createElement: () => ({ getContext: () => ({
  beginPath: nop, moveTo: nop, lineTo: nop, ellipse: nop, fill: nop,
  stroke: nop, quadraticCurveTo: nop,
}) }) };
const dt = 1/60;
function setup(){
  let claps=0, sparks=0, rings=0, time=0;
  const FL = Object.fromEntries(['alma','luna'].map((q,i)=>[q,{
    pos:new T.Vector3(i*.9,0,i*-.2), vel:new T.Vector3(2,0,0),
    yaw:0, mesh:{visible:true}, puls:0
  }]));
  const S={x:0,y:0,mark:true,vx:2,dir:1,vem:'alma',dod:0,topp:0,kedja:0};
  const F={mark:true,y:0};
  const c={S,foljare:'luna',folj:F,inp:1,spelar:true,klar:-1,borta:false,golv:()=>0,lugn:false,oro:0,hemlig:null,bana:{}};
  const SY=systrar({scen:new T.Scene(),FL,ljud:{klapp(){claps++;}},P:{
    gnistor(){sparks++;},ring(){rings++;},ny:nop
  }});
  return {SY,S,F,FL,c,set(n){S.kedja=S.topp=n;},bank(){const n=S.topp;S.kedja=S.topp=0;SY.komboInk(n);},
    run(sek){for(let i=0;i<Math.round(sek/dt);i++){time+=dt;SY.steg(dt,time,c);}},
    get claps(){return claps;},get sparks(){return sparks;},get rings(){return rings;}
  };
}
assert.equal(KOMBO_FIVE,4);
// Ordinary combos, then a real four-combo: wait for both feet on the ground.
{
  const a=setup();a.set(3);a.run(.8);assert.equal(a.claps,0);
  a.S.mark=false;a.set(4);a.run(.8);assert.equal(a.claps,0);
  a.S.mark=true;a.F.mark=false;a.run(.4);assert.equal(a.claps,0);
  a.F.mark=true;a.run(.3);assert.equal(a.claps,1);
  assert.ok(a.SY.av.alma.hand.k>0 && a.SY.av.luna.hand.k>0,'both arms use the existing gesture');
  assert.equal(a.sparks,1);assert.equal(a.rings,1);
  // A landing is a celebration, not an instruction to bank or change velocity.
  assert.equal(a.S.topp,4);assert.equal(a.S.vx,2);
  a.run(.7);a.set(7);a.run(.8);assert.equal(a.claps,1,'once per live combo');
  a.bank();a.run(1);assert.equal(a.claps,1,'no repeat on score banking');
  a.set(4);a.run(.4);assert.equal(a.claps,2,'next combo celebrates again');
}
// A banked combo waits through the entire jump and the follower's landing.
{
  const a=setup();a.S.mark=false;a.F.mark=false;a.set(4);a.bank();
  a.run(4);assert.equal(a.claps,0,'not in midair');
  a.S.mark=true;a.run(.4);assert.equal(a.claps,0);
  a.F.mark=true;a.run(.4);assert.equal(a.claps,1);
  a.run(1);assert.equal(a.claps,1);
}
// Do not force a pause or lose the reward if the next jump interrupts contact.
{
  const a=setup();a.set(4);a.run(.1);assert.equal(a.claps,0);
  a.S.mark=false;a.run(.4);assert.equal(a.claps,0);
  a.S.mark=true;a.run(.4);assert.equal(a.claps,1,'retry after interrupted gesture');
  a.run(1);assert.equal(a.claps,1);
}
// A fall/lost combo, a missing sister or unsafe footing must not celebrate.
{
  const a=setup();a.set(4);a.S.mark=false;a.bank();a.SY.komboAvbryt();
  a.S.mark=true;a.run(.6);assert.equal(a.claps,0);
  a.set(4);a.c.borta=true;a.run(.5);assert.equal(a.claps,0);
  a.c.borta=false;a.c.oro=.5;a.run(.5);assert.equal(a.claps,0);
  a.c.oro=0;a.S.p={studs:10};a.run(.5);assert.equal(a.claps,0);
  a.S.p=null;a.SY.komboAvbryt(true);a.run(.5);assert.equal(a.claps,0,'a hard fall must not celebrate the current combo');
  a.bank();a.run(.5);assert.equal(a.claps,0);
}
// The same celebration works with Luna leading; don't reach for a distant sister.
{
  const a=setup();a.S.vem='luna';a.c.foljare='alma';a.set(6);
  a.FL.alma.pos.x=-3;a.run(.5);assert.equal(a.claps,0);
  a.FL.alma.pos.x=0;a.run(.4);assert.equal(a.claps,1);
  a.S.mark=false;a.run(.3);a.S.mark=true;a.run(.5);
  assert.equal(a.claps,1,'no repeat after palms met');
}
// Reset clears pending rewards. Checkpoint-fives work exactly as before.
{
  const a=setup();a.S.mark=false;a.set(4);a.bank();a.SY.nolla();
  a.S.mark=true;a.run(.4);assert.equal(a.claps,0);
  a.SY.five();a.run(.4);assert.equal(a.claps,1);
}
console.log('PASS: 4+, both sisters grounded, one clap per combo, banked and interrupted landings, reset and checkpoint gesture');
