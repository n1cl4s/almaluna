// Riktigt spelprov i Chromium. Ingen teleport eller ändring av rörelsefysiken: kör samma steg och styrsignaler som spelaren.
import assert from 'node:assert/strict';
export default async ({p})=>{
  await p.waitForFunction('window.SPEL&&SPEL.S',null,{timeout:120000});
  await p.evaluate(()=>{SPEL.hand=true;});
  await p.locator('#start').dispatchEvent('pointerdown');
  await p.evaluate(()=>{if(SPEL.lage==='start')SPEL.borja();SPEL.kor(.8);});
  await p.keyboard.down('ArrowRight');
  await p.evaluate(()=>SPEL.kor(.75));
  await p.keyboard.up('ArrowRight');
  const start=await p.evaluate(()=>({x:SPEL.S.x,cam:SPEL.cam.position.toArray(),fig:[SPEL.FL.alma.mesh.visible,SPEL.FL.luna.mesh.visible]}));
  assert.ok(start.x>1&&start.cam.every(Number.isFinite)&&start.fig.every(Boolean),JSON.stringify(start));
  const result=await p.evaluate(()=>{
    const G=SPEL,S=G.S,trace=[],visited=new Set(),jumps=new Set();let seconds=0,last='',jumpT=0,stuck=0,lastX=0;
    function step(){
      const k=G.bana.verklighet?.();if(!k||G.lage==='klar')return false;
      seconds+=1/60;const tag=k.mode+':'+k.loop+':'+k.gravLeg+':'+k.phase;
      if(tag!==last){trace.push({tag,x:+S.x.toFixed(2),y:+S.y.toFixed(2),vem:S.vem,t:+seconds.toFixed(1)});last=tag;}visited.add(tag);
      if(![S.x,S.y,...G.cam.position.toArray(),...G.cam.quaternion.toArray()].every(Number.isFinite))throw Error('NaN '+tag);
      if(S.hall&&(jumpT-=1/60)<=0)S.slapp();
      let d=1;
      if(k.mode==='wall'&&S.mark&&!jumps.has(k.gravLeg)){jumps.add(k.gravLeg);S.tryck();jumpT=.15;}
      if(k.mode==='dual'&&k.phase<2){
        const want=k.pads.find(q=>!q.on);
        if(want){const v=k.pads[0]===want?'alma':'luna';
          if(S.vem!==v&&S.mark)G.byt(true);
          const diff=want.x-S.x,stop=S.vx*Math.abs(S.vx)/48;
          d=Math.abs(diff-stop)<.4?0:Math.sign(diff-stop);
        }else d=0;
      }else if(k.mode==='dual'&&k.phase===3&&S.x>401.0&&S.x<405&&S.mark&&!S.hall){S.tryck();jumpT=.35;}
      G.ned.h=+(d>0);G.ned.v=+(d<0);
      if(Math.abs(S.x-lastX)>.03){lastX=S.x;stuck=0;}else stuck+=1/60;
      if(stuck>30)throw Error('fast '+JSON.stringify({tag,x:S.x,y:S.y,pads:k.pads,vx:S.vx,vem:S.vem,trace}));
    }
    G.kor(150,step);G.ned.h=G.ned.v=0;S.slapp();
    return {start:trace[0],trace,seconds,lage:G.lage,ban:G.BAN.id,x:S.x,y:S.y,gravityJumps:[...jumps],state:G.bana.verklighet?.(),fig:[G.FL.alma.mesh.visible,G.FL.luna.mesh.visible]};
  });
  console.log(JSON.stringify(result));assert.equal(result.lage,'klar');assert.equal(result.state.phase,3);assert.equal(result.gravityJumps.length,3);assert.equal(result.state.loop,2);assert.ok(result.trace.some(q=>q.tag.startsWith('c3:')));assert.ok(result.fig.every(Boolean));
  await p.evaluate(()=>{SPEL.kor(18);});
  const next=await p.evaluate(()=>({id:SPEL.BAN.id,lage:SPEL.lage}));assert.equal(next.id,'hemresan',JSON.stringify(next));
  return {start,result,next};
};
