// Riktigt spelprov: node test/kor.mjs femmasvamp svamptrippen
// Inga fabricerade kombopoäng eller anrop till animationsfunktionerna.
import assert from 'node:assert/strict';
export default async ({p})=>{
  await p.waitForFunction('window.SPEL && SPEL.BAN.id === "svamptrippen"',null,{timeout:90000});
  const result=await p.evaluate(()=>{
    const G=SPEL,S=G.S;G.hand=true;if(G.lage!=='spel')G.borja();
    G.flytta(324);G.inneTill(-1);G.ned.h=1;
    let land=0,claps=0,poseFrames=0,speed=0,prev=false;
    const frame=()=>{
      G.steg(1/60);
      const a=G.SY.A, av=G.SY.av;
      const clap=a.komboAnim&&!!a.smack;
      if(clap&&!prev){claps++;speed=S.vx;}
      prev=clap;
      if(a.komboAnim&&av.alma.hand?.k>.9&&av.luna.hand?.k>.9)poseFrames++;
    };
    for(let i=0;i<30;i++)frame();
    for(let j=0;j<4;j++){
      S.tryck();frame();for(let i=0;i<5;i++)frame();S.slapp();
      let air=!S.mark;for(let i=0;i<150&&!S.mark;i++)frame();
      if(air&&S.mark)land++;
      for(let i=0;i<5;i++)frame();
    }
    for(let i=0;i<60;i++)frame();
    G.ned.h=0;G.bild();
    return {land,claps,poseFrames,speed,world:G.BAN.id};
  });
  assert.equal(result.land,4);assert.equal(result.claps,1);
  assert.ok(result.poseFrames>0);assert.ok(result.speed>5);
  return result;
};
