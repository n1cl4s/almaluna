// Provar de nya ljuskilarna på vald bildnivå: NIVA=latt node test/kor.mjs hjaltestrale lysskog
import assert from 'node:assert/strict';
export default async ({p}) => {
  await p.waitForFunction('window.SPEL && SPEL.S',null,{timeout:90000});
  const data = await p.evaluate(() => {
    const G=SPEL; G.hand=true; if(G.lage!=='spel') G.borja(); G.kor(.6);
    const H=G.bana.hjaltesol;
    if(!H) throw Error('Hjältestrålarna saknas');
    const ut={niva:G.kvalitet.niva,antal:H.L.length,platser:[],solfel:0};
    for(const q of H.L) ut.solfel = Math.max(ut.solfel,Math.abs(q.x+q.dx*(1050-q.y)/q.h+520));
    for(const x of [9,110,260,440,744]){
      G.flytta(x);G.kor(.5);G.bild();
      const stralar=H.L.filter(q=>q.o.visible);
      ut.platser.push({x,antal:stralar.length,damm:stralar.map(q=>q.d.visible?q.d.geometry.drawRange.count:0),detaljer:stralar.map(q=>q.o.geometry.drawRange.count)});
    }
    return ut;
  });
  assert(data.antal>=16); assert(data.solfel<1e-6);
  for(const q of data.platser){
    assert(q.antal>=1 && q.antal<=2);
    for(const d of q.damm) assert.equal(d,data.niva==='av'?0:data.niva==='latt'?20:40);
    for(const d of q.detaljer) assert(data.niva==='av'?d===6:d>6);
  }
  return data;
};
