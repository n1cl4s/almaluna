import assert from 'node:assert/strict';
// node test/kor.mjs godisfas1-browser godis
export default async ({p}) => {
  await p.waitForFunction('window.SPEL?.S && SPEL.bana?.godisStuds',null,{timeout:90000});
  const result=await p.evaluate(()=>{
    const G=SPEL,S=G.S,B=G.bana;
    G.hand=true;if(G.lage!=='spel')G.borja();
    const coast=x=>{G.flytta(x);S.vx=6;for(let i=0;i<24;i++)S.steg1(1/120,0);return {dx:S.x-x,vx:S.vx};};
    const chocolate=coast(8),normal=coast(20);
    const jelly=B.studsvag.find(n=>n.x===16)?.p;
    const gum=B.plattor.find(p=>p.godisKast);
    if(!jelly||!gum)throw Error('missing material');
    const contacts=[];
    for(const vem of ['alma','luna']){
      S.vem=vem;G.flytta(390,1.15);Object.assign(S,{vx:4,vy:-12,mark:false,dir:1,buf:0,sedanTryck:9});S.landa(gum,gum.y0);
      for(let i=0;i<60&&S.kontakt;i++)S.fjadra(1/120);
      contacts.push({vem,vx:S.vx,vy:S.vy,contact:!!S.kontakt});
    }
    G.flytta(8);G.bild();
    return {chocolate,normal,jelly:jelly.mjuk,optional:!B.studsvag.some(n=>n.p===gum),contacts};
  });
  assert.ok(Math.abs(result.chocolate.vx-result.normal.vx)<.0001,'chocolate removed');
  assert.equal(result.jelly,1.45);assert.ok(result.optional);
  assert.ok(result.contacts.every(x=>x.vx>=9&&x.vy>0&&!x.contact));
  return result;
};
