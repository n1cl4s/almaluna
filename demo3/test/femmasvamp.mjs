// Playwright: node test/kor.mjs femmasvamp svamptrippen
// Real game loop, normal bounce physics, release movement before the landing.
import assert from 'node:assert/strict';
export default async ({p})=>{
 await p.waitForFunction('window.SPEL && SPEL.BAN.id === "svamptrippen"',null,{timeout:90000});
 const result=await p.evaluate(()=>{
  const G=SPEL,S=G.S;G.hand=true;if(G.lage!=='spel')G.borja();G.inneTill(-1);
  const pad=G.bana.plattor.find(p=>p.studs&&p.x0<22&&p.x1>22);if(!pad)throw Error('missing mushroom');
  G.flytta(22,pad.yAt(22)+1.4);S.mark=false;S.vy=-3;S.vx=0;S.p=null;G.SY.nolla();G.ned.h=G.ned.v=0;
  let hits=0,claps=0,prev=false,land=false,activated=false,clapSpeed=0;
  for(let i=0;i<1200;i++){
   if(hits>=3&&S.x>pad.x0-2.8&&!land)G.ned.v=1;else G.ned.v=0;
   G.steg(1/60);hits=Math.max(hits,G.SY.femmaLandningar);
   if(hits>=3&&S.mark)land=true;
   if(G.SY.femmaTyp==='land')activated=true;
   const clap=G.SY.A.komboAnim&&!!G.SY.A.smack;if(clap&&!prev){claps++;clapSpeed=Math.abs(S.vx);}prev=clap;
   if(land&&claps&&G.SY.femmaTyp===''){G.bild();break;}
  }
  G.ned.v=G.ned.h=0;
  return {hits,land,activated,claps,clapSpeed,world:G.BAN.id};
 });
 assert.ok(result.hits>=3);assert.ok(result.land&&result.activated);assert.equal(result.claps,1);assert.ok(result.clapSpeed<.9);
 return result;
};
