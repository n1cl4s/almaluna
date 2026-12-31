// Geometri, synlighetsbegränsning och grafiknivåer utan WebGL.
import assert from 'node:assert/strict';
import * as T from 'three';
globalThis.location = { search: '?film=latt' };
globalThis.matchMedia = () => ({ matches: false });
globalThis.screen = { width: 960, height: 540 };
globalThis.sessionStorage = globalThis.localStorage = { getItem: () => null, setItem() {} };
const { lana } = await import('../src/kvalitet.js');
const { hjaltestralar, HJALTE_LJUS, slackaHjaltesol } = await import('../src/hjaltestrale.js');
const s = new T.Scene(), mark = x => .2*Math.sin(x*.13), h = hjaltestralar(s,mark,x=>mark(x));
for(const x of [9,31,56,82,110,142,168,194,226,260,284,350,378,408,440,466,568,594,620,640,664,692,716,744]){
  const y=mark(x), q=h.hjaltestrale(x,y+7.5,y,3.2);
  assert(Math.abs(q.x+q.dx*(1050-q.y)/q.h+520)<1e-8);
  const p=q.o.geometry.attributes.position;
  for(const k of p.array) assert(Number.isFinite(k));
  assert.equal(q.d.geometry.attributes.korn.count,40);
  assert(Math.abs(p.getX(1)-p.getX(0)-.9)<1e-5);
  assert(Math.abs(p.getX(3)-p.getX(2)-3.2)<1e-5);
}
const cam = new T.PerspectiveCamera(50.21,2.1,.5,420);
for(const n of ['av','latt','mellan','full']){
  lana(n);
  for(let x=0;x<750;x+=2){
    cam.position.set(x,3,14);cam.lookAt(x,2,0);cam.updateMatrixWorld();h.rita(cam,540);
    const a=h.L.filter(q=>q.o.visible);assert(a.length<=2);
    assert.equal(h.L.filter(q=>q.d.visible).length,n==='av'?0:a.length);
    for(const q of a){
      assert.equal(q.o.geometry.drawRange.count,n==='av'?6:q.antal);
      if(n!=='av') assert.equal(q.d.geometry.drawRange.count,n==='latt'?20:40);
    }
    assert.equal(HJALTE_LJUS.uHjSol.value.filter(v=>v.w===1).length,n==='av'?0:a.length);
  }
  console.log(n,'godkänt – högst två strålar, rätt detaljnivå och lampuniformer');
}
slackaHjaltesol();assert(HJALTE_LJUS.uHjSol.value.every(q=>q.w===0));
