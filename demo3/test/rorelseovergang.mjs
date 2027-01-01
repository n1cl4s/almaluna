import assert from 'node:assert/strict';
import {motionStep,landingPhase} from '../src/rorelseovergang.js';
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
