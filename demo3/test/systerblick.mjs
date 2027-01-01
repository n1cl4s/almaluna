import assert from 'node:assert/strict';
import { systerblick } from '../src/systerblick.js';
import { miner } from '../src/miner.js';
const fresh=()=>({S:{vem:'alma',x:0,y:0,mark:true,vx:0,dir:1,dod:0},folj:{x:-.8,y:0,mark:true,vx:0},spelar:true,bana:{}});
const FL={alma:{pos:{x:0,y:0},mesh:{visible:true}},luna:{pos:{x:-.8,y:0},mesh:{visible:true}}};
for(const fps of [30,60,120]) {
  const sys=systerblick(), c=fresh();let first={}, last={}, max={}, overlap=0;
  for(let i=0;i<fps*3;i++) {
    const av={alma:{},luna:{}};sys.step(1/fps,c,FL,av);
    for(const q of ['alma','luna']) if(av[q].blick){
      first[q]??=i/fps;last[q]=i/fps;max[q]=Math.max(max[q]||0,av[q].socialSmile);
      assert.deepEqual(Object.keys(av[q]).sort(),['blick','socialSmile']);
      assert.ok(av[q].blick[0]*(q==='alma'?-1:1)>0);
      assert.ok(av[q].blick[1]*(q==='alma'?-1:1)>0);
    }
    if(av.alma.blick&&av.luna.blick)overlap++;
  }
  assert.ok(first.luna>=.6 && first.alma-first.luna>.12 && overlap>fps*.2);
  assert.ok(last.alma<1.7 && max.alma<.66 && max.luna<.49);
  c.inp=1;sys.step(1/fps,c,FL,{alma:{},luna:{}});c.inp=0;
  const av={alma:{},luna:{}};let who;
  for(let i=0;i<fps*2&&!who;i++){sys.step(1/fps,c,FL,av);who=av.alma.blick?'alma':av.luna.blick?'luna':null;}
  assert.equal(who,'alma','next exchange has the other initiator');
  console.log('PASS reciprocal glance',fps+'fps');
}
const scenarios=[c=>c.S.vx=7,c=>c.folj.vx=1,c=>c.S.mark=false,c=>c.folj.mark=false,c=>c.folj.x=-4,c=>c.folj.y=2,c=>c.S.simma=true,c=>c.S.kedja=4,c=>c.S.dod=1,c=>c.inp=1,c=>c.duo=true,c=>c.borta=true,c=>c.spelar=false,c=>c.S.kontakt={},c=>c.S.styrd=true];
for(const change of scenarios){const c=fresh(),sys=systerblick(); for(let i=0;i<60;i++)sys.step(1/60,c,FL,{alma:{},luna:{}});change(c);const av={alma:{},luna:{}};sys.step(1/60,c,FL,av);assert.deepEqual(av,{alma:{},luna:{}});}
// Integrate with the actual expression priority system, including danger and a gesture.
const c=fresh(),av={alma:{},luna:{}},mi=miner({FL,av});
const frame=()=>{av.alma={};av.luna={};mi.steg(1/60,c);};
for(let i=0;i<60;i++)frame();assert.ok(av.alma.socialSmile>0&&av.luna.socialSmile>0);
c.bana.fi=[{x:2,y:0}];frame();assert.equal(av.alma.min,'radd');assert.equal(av.alma.socialSmile,undefined);
console.log('PASS gameplay guards and danger expression priority');

const hold=systerblick(),holdC=fresh(),target={x:-.4,y:1};
for(let i=0;i<60;i++){const a={alma:{hand:{p:target,systerhand:true}},luna:{hand:{p:target,systerhand:true}}};hold.step(1/60,holdC,FL,a);assert.equal(a.alma.hand.p,target);assert.equal(a.luna.hand.p,target);if(i===59)assert.ok(a.alma.socialSmile>0&&a.luna.socialSmile>0);}
const pointing={alma:{hand:{p:target}},luna:{}};hold.step(1/60,holdC,FL,pointing);assert.equal(pointing.alma.socialSmile,undefined);assert.equal(pointing.luna.socialSmile,undefined);
console.log('PASS existing reciprocal handhold can coexist; other reach gestures take priority');
