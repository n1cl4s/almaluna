import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import { lopprofil, lopfot, lopfas } from '../src/lopcykel.js';
import { springMjuk, spring, stil, ix } from '../src/poser.js';
import { packaUpp } from '../src/packning.js';

const close = (a,b,tol,msg) => assert.ok(Math.abs(a-b) < tol, msg + ': ' + a + ' / ' + b);
const sstep = (a,b,t) => {const u=Math.max(0, Math.min(1,(t-a)/(b-a))); return u*u*(3-2*u);};
const packed = fs.readFileSync(new URL('../del/tjejer.js',import.meta.url), 'utf8').match(/tjejer="([^"]+)"/)[1];
const rigs = packaUpp(Buffer.from(packed,'base64')).head;
const eps = 1e-6;

function reach(name, g, sprint = 0, legacy = false, pitch = 0) {
  const A = name === 'alma', {D,J} = rigs[name], L = D.thigh + D.shin, V = n => new T.Vector3(...J[n]), P = lopprofil(A,g,sprint);
  let worst=0, clipped=0, plantedClipped=0;
  for(let i=0;i<1000;i++) {
    const ph=i/1000, c=legacy?stil(A,spring(A,ph,g),ph,1,sprint,1):springMjuk(A,ph,P,1,sprint), v=n=>c[ix[n]];
    const Q=new T.Quaternion().setFromEuler(new T.Euler(v('hp'),v('hw'),v('hr'),'YXZ'));
    const hips=V('hips').add(new T.Vector3(v('hx'),v('hy'),v('hz')));
    for (const q of ['L','R']) {
      const f='f'+q, fp=v(f+'p'), fy=v(f+'y'), z=J['foot'+q][2]+v(f+'z')*L;
      const h=V('thigh'+q).sub(V('hips')).applyQuaternion(Q).add(hips);
      const heel=fp>0?Math.sin(Math.min(fp,1.3))*.07*(legacy?+(fy<.12):1-sstep(.055,.16,fy)):0;
      const correction=legacy?0:(1-sstep(.045,.18,fy))*Math.tan(pitch)*z;
      const target=new T.Vector3(J['foot'+q][0]+v(f+'x'),D.footY+fy*L+heel+correction,z);
      const ratio=h.distanceTo(target)/L; worst=Math.max(worst,ratio);
      if(ratio>.997) {clipped++;if(((ph+(q==='L'?0:.5))%1)<(legacy?.18:P.stod))plantedClipped++;}
    }
  }
  return {worst,clipped,plantedClipped};
}

for (const name of ['alma','luna']) {
  const A=name==='alma', D=rigs[name].D, leg=D.thigh+D.shin, yaw=1.16, skala=1.2;
  for(const g of [.1,.35,.6,.85,1]) {
    const P=lopprofil(A,g), speed=A?7.7:7, d=lopfas(speed,1/60,leg,skala,yaw,P);
    assert.ok(d>0 && Number.isFinite(d));
    // With no rotation change the linear stance cancels movement in world x.
    const a=lopfot(P,P.stod*.20), b=lopfot(P,P.stod*.40);
    close((b.z-a.z)*leg*skala*Math.sin(yaw) + (P.stod*.2/d)*speed/60,0,1e-8,'stance matches travel');
    for (const at of [0,P.stod]) {
      const a=lopfot(P,at-eps), b=lopfot(P,at+eps);
      for(const field of ['z','y','vinkel','ta']) close(a[field],b[field],1e-4,'continuous '+field+' at '+at);
      const left=(lopfot(P,at-eps).z-lopfot(P,at-2*eps).z)/eps;
      const right=(lopfot(P,at+2*eps).z-lopfot(P,at+eps).z)/eps;
      close(left,right,.005,'same contact velocity');
    }
    for(let i=0;i<300;i++) {
      const ph=i/300, a=springMjuk(A,ph,P,.8,.2), b=springMjuk(A,ph+.5,P,.8,.2);
      assert.ok(a.every(Number.isFinite));
      for(const f of ['y','z','p','t']) close(a[ix['fL'+f]],b[ix['fR'+f]],1e-5,'half-cycle symmetry '+f);
      close(a[ix.fLx],-b[ix.fRx],1e-5,'mirrored foot width');
      close(a[ix.aLz],b[ix.aRz],1e-5,'equal arm swing');
      close(a[ix.hy],b[ix.hy],1e-5,'equal loading of both legs');
    }
    const r=reach(name,g,0,false,.065);
    assert.equal(r.plantedClipped,0,name+' planted leg reaches IK limit');
    assert.ok(r.worst<1.002,name+' unnecessary overextension '+r.worst);
  }
  const old=reach(name,1,0,true), now=reach(name,1,0,false,.065), sprint=reach(name,1,1,false,.065);
  assert.equal(now.clipped,0,name+' running IK clamps');
  assert.equal(sprint.plantedClipped,0,name+' sprint stance IK clamps');
  console.log('PASS',name,'symmetry, continuous contacts, distance-matched stride and IK reach',
    JSON.stringify({oldClipped:old.clipped,newClipped:now.clipped,newMax:+now.worst.toFixed(3),sprintMax:+sprint.worst.toFixed(3)}));
}
