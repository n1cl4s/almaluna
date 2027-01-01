import assert from 'node:assert/strict';
import { naturligBlick, blinkForm, landningsblick, malblick } from '../src/ansiktsliv.js';
const s={vx:8,max:8,dir:1,mark:true,vy:0}, out=[0,0];
assert.ok(naturligBlick(s,true,out)[0]>.2);
assert.ok(naturligBlick(s,false,out)[0]>.2 && out[0]<.32);
assert.ok(naturligBlick({...s,dir:-1},true,out)[0]<0);
assert.ok(naturligBlick({...s,mark:false,vy:-9},true,out)[1]>0);
assert.ok(naturligBlick({...s,mark:false,vy:9},false,out)[1]<0);
for(const flag of ['hand','pose','svim','simma','skate','skadad','blund','kryp','glid','volt','tryckt','hander'])assert.deepEqual(naturligBlick({...s,[flag]:true},true,out),[0,0]);
for(const alma of [false,true]){
 let peak=0;for(let t=0;t<.2;t+=.001){const v=blinkForm(t,alma);assert.ok(v>=0&&v<=1);peak=Math.max(v,peak);}
 assert.ok(peak>.99);assert.equal(blinkForm(0,alma),0);assert.equal(blinkForm(.20,alma),0);
}
console.log('PASS natural gaze, expression priority, bounded asymmetric blink');

for(const alma of [false,true]){
 const descent={...s,mark:false,vy:-9,landGap:6};
 const far=naturligBlick(descent,alma,[0,0]);
 const near=naturligBlick({...descent,landGap:.2},alma,[0,0]);
 assert.ok(near[1]>far[1]+.17 && near[1]<.7);
 assert.equal(landningsblick({...descent,vy:9,landGap:.1}),0);
 assert.equal(landningsblick({...descent,hand:{},landGap:.1}),0);
 assert.equal(landningsblick(descent),0);
}
assert.ok(malblick(0,0,{mx:4,my:0})[0]>.25);
assert.ok(malblick(0,0,{mx:-4,my:0})[0]<-.25);
assert.ok(malblick(0,0,{mx:4,my:4})[1]<0);
assert.ok(malblick(0,5,{mx:4,my:1})[1]>0);
assert.deepEqual(malblick(0,0,{}),[0,0]);
console.log('PASS gaze toward selected bounce target and actual landing surface');
