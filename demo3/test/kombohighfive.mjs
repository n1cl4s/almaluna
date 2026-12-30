import assert from 'node:assert/strict';
import * as T from 'three';
import { KOMBO_FIVE, systrar } from '../src/systrar.js';
import { systerFart } from '../src/systerfart.js';
import { build } from 'esbuild';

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
    run(sek, before=nop){for(let i=0;i<Math.round(sek/dt);i++){time+=dt;before();SY.steg(dt,time,c);}},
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
  a.c.borta=false;a.S.mark=false;a.run(.5);assert.equal(a.claps,0);
  a.S.mark=true;a.S.p={studs:10};a.run(.5);assert.equal(a.claps,0);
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
// The previous follower's mathematical path is unchanged outside celebration.
for(const mark of [false,true])for(const luft of [false,true])for(const vidare of [false,true])
for(const efter of [0,.09,.22,.5,1.3])for(const langt of [.1,.95,1.8,5]) {
  const hojd=1, ga=luft||vidare||mark&&hojd>4?1:Math.max(0,Math.min(1,(langt-.9)/.45));
  const ikapp=Math.max(0,langt-1.7)*.55+Math.max(0,efter-.8)*.9+(mark?Math.max(0,efter-.5)*.5:0);
  const old=efter<=.22*.4?0:Math.min(ga*(1+Math.min(1.8,ikapp)),1+(efter-.22)*5);
  assert.equal(systerFart({efter,langt,hojd,mark,luft,vidare}),old);
}
// A running sister used to sit outside the high-five range indefinitely:
// 8.085 m/s × 0.22 seconds = 1.7787 m. Drive the same catch-up formula as main.
{
  for(const speed of [7*1.05,7.7*1.05,11.5]) {
  const a=setup();
  a.S.vx=speed;a.F.vx=speed;a.set(4);a.bank();
  a.S.mark=true;a.F.mark=false;a.c.oro=.5;
  a.run(5);assert.equal(a.claps,0);assert.ok(a.SY.komboSamling,'no expiry while continuing to run');
  a.F.mark=true;
  let lag=.22, rate=1, x=20;
  if(speed>=8)assert.ok(speed*lag>1.75,'reproduces old distance limit');
  let nearest=Infinity;
  a.run(2,()=>{
    const mal=systerFart({efter:lag,langt:lag*speed,hojd:0,mark:true,luft:false,vidare:false,samla:a.SY.komboSamling,fart:speed});
    rate+=(mal-rate)*(1-Math.exp(-11*dt));
    lag=Math.max(0,lag+(1-rate)*dt);x+=speed*dt;
    a.S.x=x;a.F.x=x-lag*speed;a.F.vx=speed*rate;
    a.FL.alma.pos.x=x;a.FL.luna.pos.x=a.F.x;nearest=Math.min(nearest,lag*speed);
  });
  assert.equal(a.claps,1,'clap at full running speed, even when a nearby enemy raises oro');
  assert.equal(a.S.vx,speed,'leading sister never slows');
  assert.ok(nearest<1.2,'follower actually closes the gap');
  assert.equal(a.SY.komboSamling,false,'return to normal following after the animation');
  console.log('RUNNING HIGH FIVE: speed',speed.toFixed(3),'closest gap',nearest.toFixed(3));
  }
}
// A mix of PERFEKT and BRA events in a live combo can earn the same reward.
// Exercise the actual controller callbacks instead of injecting the score.
{
  const bundle=await build({stdin:{contents:"export { Spelare } from './spelare.js';",resolveDir:new URL('../src/',import.meta.url).pathname},bundle:true,format:'esm',platform:'node',write:false,plugins:[{name:'no-audio',setup(b){b.onResolve({filter:/^\.\/ljud\.js$/},()=>({path:'audio',namespace:'stub'}));b.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:'export const ljud={};'}));}}]});
  const {Spelare}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
  const a=setup(), s=new Spelare({mark:()=>0,tunnel:{x0:999,x1:1000,h:1},minX:-100,maxX:100,plattor:[],rytm:true},{
    perfekt(_,n){a.SY.komboPerfekt(n);},bra(_,n){a.SY.komboBra(n);},inkassera(_,n){a.SY.komboInk(n);}
  });
  // Two perfect bounces and two accepted 'BRA' timings, no fabricated score.
  for(let i=0;i<2;i++){s.sedanTryck=9;s.tryck();s.studsa(13);s.slapp();}
  assert.equal(s.kedja,2);
  assert.equal(s.bra(),true);assert.equal(s.bra(),true);
  assert.equal(s.kedja,2,'BRA events do not change the perfect-only score counter');
  a.set(s.kedja);a.S.mark=false;a.run(.2);assert.equal(a.claps,0);
  a.S.mark=true;a.run(.4);assert.equal(a.claps,1);
  // Score banking after the clap must not play it again with <4 perfects.
  s.inkassera();a.set(0);a.run(1);assert.equal(a.claps,1);
}
// Reset clears pending rewards. Checkpoint-fives work exactly as before.
{
  const a=setup();a.S.mark=false;a.set(4);a.bank();a.SY.nolla();
  a.S.mark=true;a.run(.4);assert.equal(a.claps,0);
  a.SY.five();a.run(.4);assert.equal(a.claps,1);
}
console.log('PASS: 4+, both sisters grounded, one clap per combo, banked and interrupted landings, reset and checkpoint gesture');
