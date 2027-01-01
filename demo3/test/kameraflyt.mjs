import assert from 'node:assert/strict';
import { kameraFlyt, cameraLead, NARBILD } from '../src/kameraflyt.js';
const calm={ground:true,intent:false,speed:0,vertical:0,blocked:false,vista:false,combo:false,gap:1,heightGap:0,followerSpeed:0,scripted:false,danger:false};
for(const hz of [30,60,120]){
 const k={nara:0,ro:0,vid:0}, dt=1/hz;
 const run=(seconds,overrides={})=>{let r;for(let i=0;i<Math.round(seconds*hz);i++)r=kameraFlyt(k,dt,{...calm,...overrides});return r;};
 assert.equal(run(.5).close,0,'brief stops do not zoom');
 assert.ok(run(2.5).close>.97,'stationary close-up');
 assert.ok(11.6-NARBILD*run(.5).close<7.5,'closer than old 8.6 camera distance');
 assert.ok(run(.20,{intent:true}).close<.30,'camera opens immediately when movement is requested');
 assert.ok(run(.65,{intent:true,speed:8}).close<.02);
 assert.ok(run(.65,{ground:false,vertical:15}).wide>1,'large jumps widen frame');
 for(const q of [{combo:true},{vista:true},{blocked:true,danger:true},{gap:5},{heightGap:2},{followerSpeed:2}]){
  run(2.5); assert.ok(run(1.0,q).close<.01,'unsafe or authored moment suppresses idle close-up');
 }
 assert.ok(run(1.5,{scripted:true,blocked:true}).close===0);
 assert.equal(run(1.5,{scripted:true,blocked:true}).wide,0);
 console.log('PASS camera policy '+hz+'fps');
}
assert.ok(Math.abs(cameraLead(1,0,1,-1.4)+.35)<1e-8);
assert.equal(cameraLead(1,8,0),4.51);
console.log('PASS pair-centering and running lookahead');
