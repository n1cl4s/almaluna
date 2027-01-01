// Character silhouette detail: the original rigs and material groups survive
// the denser surface-net mesh, and the 16-bit indices never wrap.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
const b=zlib.inflateRawSync(fs.readFileSync(new URL('../src/figurer.bin',import.meta.url))),n=b.readUInt32LE(0),h=JSON.parse(b.subarray(4,n+4)),data=b.subarray(n+4);
for(const q of ['alma','luna']) {
  const a=h[q], count=a.pos[1]/3, idx=a.idx, si=a.si, sw=a.sw, fx=a.fx;
  assert.ok(count>=38000&&count<65536);
  assert.ok(idx[1]/3>=75000);
  for(let i=0;i<idx[1];i++)assert.ok(data.readUInt16LE(idx[0]+i*2)<count);
  const groups=new Map();
  for(let i=0;i<count;i++){
    let sum=0;for(let j=0;j<4;j++){sum+=data[sw[0]+i*4+j];assert.ok(data[si[0]+i*4+j]<Object.keys(h.B).length);}
    assert.equal(sum,255);
    const group=data[fx[0]+i*4+1];groups.set(group,(groups.get(group)||0)+1);
  }
  for(const k of [0,1,2,3,4,5,6,7,11])assert.ok(groups.get(k)>0,`preserved material group ${k}`);
  assert.ok(groups.get(0)>7500&&groups.get(7)>5900,'head and cap have more rounded geometry');
  console.log('PASS',q,count,'vertices; valid indices, weights, clothing and hair groups');
}
