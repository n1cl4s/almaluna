// Playwright: node test/kor.mjs femmasvamp svamptrippen
// Actual game loop, normal input functions, no manually injected animation or score.
import assert from 'node:assert/strict';
export default async ({p})=>{
  await p.waitForFunction('window.SPEL && SPEL.BAN.id === "svamptrippen"',null,{timeout:90000});
  const result=await p.evaluate(()=>{
    const G=SPEL,S=G.S;G.hand=true;if(G.lage!=='spel')G.borja();
    G.flytta(324);G.inneTill(-1);G.ned.h=1;
    let land=0,claps=0,speed=0,prev=false,first=false,swap=false,landX=0,contactX=0;
    const frame=()=>{
      G.steg(1/60);
      const clap=G.SY.A.komboAnim&&!!G.SY.A.smack;
      if(clap&&!prev){claps++;speed=S.vx;contactX=S.x;}
      prev=clap;
    };
    for(let i=0;i<30;i++)frame();
    for(let j=0;j<4;j++){
      S.tryck();frame();for(let i=0;i<5;i++)frame();S.slapp();
      let air=!S.mark;for(let i=0;i<150&&!S.mark;i++)frame();
      if(air&&S.mark)land++;
      if(j===3){first=G.SY.femmaTyp==='land';landX=S.x;}
      for(let i=0;i<5;i++)frame();
    }
    for(let i=0;i<30;i++)frame();
    const landClaps=claps,landSpeed=speed,dx=contactX-landX;
    G.flytta(324);G.ned.h=1;prev=false;
    for(let i=0;i<20;i++)frame();S.tryck();frame();for(let i=0;i<6;i++)frame();S.slapp();
    const before=S.vem;G.byt();swap=S.vem!==before&&G.SY.femmaTyp==='byte'&&!S.mark;
    for(let i=0;i<20;i++)frame();G.ned.h=0;G.bild();
    return {land,first,landClaps,landSpeed,dx,swap,claps,world:G.BAN.id};
  });
  assert.equal(result.land,4);assert.equal(result.first,true);assert.equal(result.landClaps,1);
  assert.ok(result.landSpeed>5);assert.ok(result.dx<2);
  assert.ok(result.swap);assert.equal(result.claps,2);
  return result;
};
