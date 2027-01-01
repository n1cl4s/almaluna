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

// Zoom preference is a distance change, not a crop of the protective margins.
const {framingScale,cameraDistance}=await import('../src/kameraflyt.js');
assert.equal(framingScale(calm),.85);
assert.ok(Math.abs(cameraDistance(11.6,{scale:.85,close:0})-9.86)<1e-8);
assert.ok(Math.abs(cameraDistance(11.6-NARBILD,{scale:.85,close:1})-((11.6-NARBILD)*.85-.45))<1e-8);
for(const q of [{scripted:true},{vista:true},{danger:true},{combo:true},{blocked:true},{ground:false,vertical:18},{ground:false,jumpHeight:7},{gap:6}]){
 assert.equal(framingScale({...calm,...q}),1,'wide safety view preserved');
}
assert.ok(framingScale({...calm,ground:false,vertical:10})>.85&&framingScale({...calm,ground:false,vertical:10})<1);
assert.ok(framingScale({...calm,speed:8,intent:true})===.85);
const tight={...calm,gap:2.7,aspect:1.2};const k={ro:0,nara:0,vid:0};
for(let i=0;i<180;i++)kameraFlyt(k,1/60,tight);
assert.equal(k.nara,0,'separated sisters must fit on narrow displays');
console.log('PASS 15% everyday zoom, reinforced close-up, safe wide shots and portrait guard');
