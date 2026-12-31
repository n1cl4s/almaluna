import assert from 'node:assert/strict';
export default async ({p}) => {
  await p.waitForFunction('window.SPEL?.bana?.flowShowcase',null,{timeout:90000});
  const result=await p.evaluate(() => {
    const G=SPEL,S=G.S,R=G.bana.flowShowcase,log=[];
    G.hand=true; if(G.lage!=='spel')G.borja(); G.kor(.35);
    G.ned.h=1; let jumped=false,swapped=false,last=0,land=false,highFive=false,byteFive=false,hold=0,pressFor=-1,pressX=0;
    for(let i=0;i<60*20;i++){
      if(S.mark && S.x>=3.0 && !jumped){ S.tryck(); hold=15; jumped=true; log.push(['jump',i,S.x,S.vx]); }
      if(hold>0&&--hold===0)S.slapp();
      const node=R.pads.find(([x,y])=>Math.abs(S.x-x)<2.1&&S.y>=y-.05&&S.y-y<Math.max(.35,-S.vy*.10)&&S.vy<0);
      if(node&&node[0]!==pressFor){S.tryck(); hold=4; pressFor=node[0];pressX=S.x;log.push(['press',i,S.x,S.y,S.vy,node]);}
      if(S.kedja!==last){log.push(['chain',i,S.kedja,S.x,S.y,S.vx,S.vy,S.sikte?.n?.x]);last=S.kedja;}
      if(S.kedja>=2&&!swapped&&!S.mark&&S.x>18.5){G.byt();swapped=S.vem==='luna';log.push(['swap',i,S.x,S.vx,S.sikte?.n?.x]);}
      if(G.SY.femmaTyp==='byte')byteFive=true;
      if(S.mark&&S.p===R.finish&&!land){land=true;log.push(['land',i,S.x,S.vx,S.topp,G.SY.femmaTyp]);}
      if(G.SY.femmaTyp==='land')highFive=true;
      if(i%30===0)log.push(['t',i,S.x,S.y,S.vx,S.vy,S.kedja,S.mark,S.simma]);
      G.kor(1/60);
      if(G.FLOW.state.complete)break;
    }
    G.ned.h=0;
    return {log,state:G.FLOW.state,land,highFive,byteFive,swapped,x:S.x,y:S.y};
  });
  console.log(JSON.stringify(result));
  if(process.env.UT){ await p.evaluate(()=>SPEL.bild());await p.screenshot({path:process.env.UT});}
  assert.ok(result.state.complete,'full route completed');
  return result.state;
};
