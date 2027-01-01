import assert from 'node:assert/strict';
import {ix,pose,luft,vila,spring,stil,personligLop,personligLuft,personligVila} from '../src/poser.js';
const arm=ix.aLx, stride=['fLz','fRz','fLx','fRx','fLp','fRp'];
for(const A of [true,false]){
 for(let p=0;p<1;p+=.025){
  const before=stil(A,spring(A,p,1),p,1), after=personligLop(A,before.slice(),p,1);
  assert.deepEqual(after.slice(arm),before.slice(arm),'running arms identical');
  for(const k of stride)assert.equal(after[ix[k]],before[ix[k]],'stance stride remains identical');
  for(const q of ['L','R'])if(before[ix['f'+q+'y']]<=.10)assert.equal(after[ix['f'+q+'y']],before[ix['f'+q+'y']]);
  assert.ok(after.every(Number.isFinite));
 }
 for(const v of [-10,0,10])for(const land of [0,1]){
  const m=luft(A,v,1,.4),n=personligLuft(A,m.slice(),v,land);
  assert.ok(n[ix.aLy]<=m[ix.aLy]&&n[ix.aRy]<=m[ix.aRy]);
  assert.ok(n.every(Number.isFinite));
  if(land) assert.equal(n[ix.fLy],m[ix.fLy],'landing takes priority');
 }
 for(const t of [0,1,2,3]){
  const m=vila(A,t,3),n=personligVila(A,m.slice(),t,3);
  assert.deepEqual(n.slice(ix.fLx),m.slice(ix.fLx),'no new idle hand or foot gesture');
  assert.ok(Math.abs(n[ix.hx]-m[ix.hx])<=.027);
  assert.deepEqual(personligVila(A,m.slice(),t,0),m,'weight shift begins only after settling');
 }
}
const same=pose(),a=personligLop(true,same.slice(),.25,1),l=personligLop(false,same.slice(),.25,1);
assert.ok(a[ix.hp]>l[ix.hp]&&a[ix.hy]<l[ix.hy]);
console.log('PASS distinct sister motion profiles, preserved stride, compact airborne arms and planted idle feet');
