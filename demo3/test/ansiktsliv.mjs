import assert from 'node:assert/strict';
import { naturligBlick, blinkForm } from '../src/ansiktsliv.js';
const s={vx:8,max:8,dir:1,mark:true,vy:0}, out=[0,0];
assert.ok(naturligBlick(s,true,out)[0]>.2);
assert.ok(naturligBlick(s,false,out)[0]<.2);
assert.ok(naturligBlick({...s,dir:-1},true,out)[0]<0);
assert.ok(naturligBlick({...s,mark:false,vy:-9},true,out)[1]>0);
assert.ok(naturligBlick({...s,mark:false,vy:9},false,out)[1]<0);
for(const flag of ['hand','pose','svim','simma','skate','skadad','blund'])assert.deepEqual(naturligBlick({...s,[flag]:true},true,out),[0,0]);
for(const alma of [false,true]){
 let peak=0;for(let t=0;t<.2;t+=.001){const v=blinkForm(t,alma);assert.ok(v>=0&&v<=1);peak=Math.max(v,peak);}
 assert.ok(peak>.99);assert.equal(blinkForm(0,alma),0);assert.equal(blinkForm(.20,alma),0);
}
console.log('PASS natural gaze, expression priority, bounded asymmetric blink');
