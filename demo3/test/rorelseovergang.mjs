import assert from 'node:assert/strict';
import {motionStep,landingPhase,landingReadiness} from '../src/rorelseovergang.js';
const dt=1/60, input=(vx,dir=1,mark=true)=>({vx,dir,mark});
let m=motionStep(null,input(0),dt,true);
for(let i=1;i<=30;i++)m=motionStep(m,input(i*.25),dt,true);
assert.ok(m.acc>10&&m.acc<16,'acceleration tracks real speed without a spike');
for(let i=0;i<60;i++)m=motionStep(m,input(7.5),dt,true);
assert.ok(Math.abs(m.acc)<.01,'steady running has no acceleration lean');
m=motionStep(m,input(-7.5,-1),dt,true);
assert.ok(Math.abs(m.acc)<.01&&m.turning>.9,'facing flip triggers turn rather than acceleration spike');
for(let i=0;i<30;i++)m=motionStep(m,input(7.5,-1),dt,true);
assert.equal(m.turning,0);
m=motionStep(m,input(7.5,-1,false),dt,true);assert.ok(m.launch&&!m.land);
m=motionStep(m,input(7.5,-1,false),dt,true);assert.ok(!m.launch);
m=motionStep(m,input(7.5,-1,true),dt,true);assert.ok(m.land);
m=motionStep(m,input(7.5,-1,true),dt,true);assert.ok(!m.land);
m=motionStep(m,input(7.5,-1,false),dt,false);assert.ok(!m.launch);
m=motionStep(m,input(7.5,-1,true),dt,true);assert.ok(!m.land,'vehicle/script exit is not a normal landing');
for(let p=0;p<3;p+=.01){
  const l=landingPhase(p,.3,-.2),r=landingPhase(p,-.2,.3);
  assert.ok(Math.abs(l-p)<=.5&&Math.abs(r-p)<=.5);
  assert.equal(l%1,0);assert.equal(r%1,.5);
}
console.log('PASS acceleration, turn, jump/landing transitions and leading-foot phase');

import {luft,landningsbered,ix} from '../src/poser.js';

for(const fps of [30,60,120]){
 const dt=1/fps;let k=0, peak=0;
 for(let i=0;i<Math.ceil(fps*.5);i++){
   const s={mark:false,vy:-10,landGap:Math.max(0,5-10*i*dt)};
   k=landingReadiness(k,s,dt,true);if(s.landGap>2.4)assert.equal(k,0);peak=Math.max(peak,k);
 }
 assert.ok(peak>.72 && peak<1,'prepare in the final 230ms');
 for(const guard of [{mark:true},{hand:{}},{hander:{}},{volt:.1},{tryckt:1},{vy:5}])
  assert.equal(landingReadiness(k,{mark:false,vy:-10,landGap:.1,...guard},dt,true),0);
 assert.equal(landingReadiness(k,{mark:false,vy:-10,landGap:.1},dt,false),0);
 assert.ok(landingReadiness(k,{mark:false,vy:-10,landGap:8},dt,true)<k);
 for(const A of [true,false])for(const speed of [0,1]){
  const pose=luft(A,-10,speed,.4),copy=pose.slice();
  landningsbered(pose,speed,peak);
  assert.ok(pose[ix.fLy]<copy[ix.fLy] && pose[ix.fRy]<copy[ix.fRy]);
  assert.deepEqual(pose.slice(ix.aLx),copy.slice(ix.aLx),'no new arm poses');
  if(speed)assert.ok(Math.abs(pose[ix.fLz]-pose[ix.fRz])>.30);
  else assert.ok(Math.abs(pose[ix.fLz]-pose[ix.fRz])<.15);
 }
 console.log('PASS landing preparation and gesture guards',fps+'fps');
}
