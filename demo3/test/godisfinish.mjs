// Build all eight candy stages and exercise their new local mechanics with real player physics.
import assert from 'node:assert/strict';
import {build} from 'esbuild';
const nop=()=>{}, gradient={addColorStop:nop}, proxy=o=>new Proxy(o,{get:(o,k)=>k in o?o[k]:nop});
const ctx=proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,measureText:()=>({width:100})});
globalThis.window=globalThis;globalThis.addEventListener=nop;globalThis.matchMedia=()=>({matches:false,addEventListener:nop});globalThis.document={createElement:()=>({getContext:()=>ctx}),createElementNS:()=>({}),getElementById:()=>null};globalThis.localStorage={getItem:()=>null};globalThis.sessionStorage={getItem:()=>null};
const previous=process.argv.includes('--previous'),full=process.argv.includes('--full');globalThis.location={search:'?film='+(full?'full':'latt')+(previous?'&godisfinish=previous':''),hash:'#godis'};
const r=await build({stdin:{contents:`export * as T from 'three'; export {Spelare} from './spelare.js';export {godisdalen} from './godis.js';export {chokladfabriken} from './choklad.js';export {glassberget} from './glass.js';export {glassmalt} from './glassmalt.js';export {sockervaddsmolnen} from './sockervadd.js';export {bakverken} from './bakverk.js';export {godisorkestern} from './orkester.js';export {godisbutik} from './godisbutik.js';`,resolveDir:new URL('../src/',import.meta.url).pathname},bundle:true,format:'esm',platform:'node',target:'node20',write:false,loader:{'.bin':'binary'}});
const M=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64')), {T,Spelare}=M;
let points=0,damage=0,t=0,beat=null,bpm=0;const dt=1/120, h=proxy({hojd:()=>1,dt}), pos={x:0,y:0,z:0};
const q={spelar:true,ensam:true,kx:0,ky:4,ljud:proxy({vid:()=>proxy({}),takten:()=>beat===null?undefined:{bpm,pos:beat}}),P:proxy({}),skak:nop,poang(n){points+=n;},skada(){damage++;return false;},FL:{alma:proxy({pos}),luna:proxy({pos})}};
const step=(b,p)=>{q.kx=p.x;q.ky=p.y;pos.x=p.x;pos.y=p.y;b.steg(dt,t+=dt,p,q);};
const player=(b,vem='alma')=>new Spelare(b,h);
for(const [id,maker] of Object.entries({godisbutik:M.godisbutik,godis:M.godisdalen,choklad:M.chokladfabriken,glass:M.glassberget,glassmalt:M.glassmalt,sockervadd:M.sockervaddsmolnen,bakverk:M.bakverken,orkester:M.godisorkestern})){
 location.hash='#'+id; const scene=new T.Scene(),b=maker(scene);let count=0,scoops=0;scene.traverse(o=>{if(o.isMesh){count++;if(o.geometry?.name.startsWith('skopad-glass-'))scoops++;const a=o.geometry?.attributes.position?.array;if(a)assert.ok(a.every(Number.isFinite),id);}});assert.ok(count>0,id);assert.ok(Number.isFinite(b.mark(2)));assert.ok(b.slut>0);console.log('stage',id,'meshes',count,'sculpted scoops',scoops);b.ater?.();const p=player(b);step(b,p);
 if(id==='godisbutik'){assert.equal(b.lyktor.length,previous?0:3);if(!previous){p.x=b.lyktor[0].x;for(let i=0;i<80;i++)step(b,p);assert.ok(b.lyktor[0].energy>.8);p.x=30;for(let i=0;i<80;i++)step(b,p);assert.ok(b.lyktor[0].energy<.1);assert.equal(b.S.HX,32);assert.equal(b.R.lage,'vantar');}}
 if(id==='bakverk'){
   const lifts=b.PLAT.filter(h=>h.smart);assert.equal(lifts.length,previous?0:3);assert.equal(b.PLAT.filter(h=>!h.smart).length,previous?6:3);
   for(const vem of ['alma','luna'])for(const lift of lifts){b.ater();const s=player(b,vem);Object.assign(s,{x:lift.x,y:lift.p.cy,p:lift.p,mark:true,vx:0,vy:0,dir:1});const y0=s.y;for(let i=0;i<450;i++){s.folj();s.steg1(dt,0);step(b,s);}assert.equal(s.p,lift.p);assert.ok(s.mark);assert.ok(s.y-y0>6.3);assert.ok(Math.abs(s.y-lift.topp)<.05);assert.equal(lift.aktiv,true);s.x+=5;s.p=null;for(let i=0;i<430;i++)step(b,s);assert.ok(Math.abs(lift.p.cy-lift.botten)<.05);}
   // The existing three-phase whisk still exposes the button only in the rest phase.
   const bo=b.boss, bossP=player(b);bo.ater();bo.vaken=1;bo.hp=3;bo.klar=false;bossP.x=bo.x0-5;bossP.y=b.HYLLOR.at(-1)[2];bossP.vy=0;
   for(let hit=0;hit<3;hit++){let i=0;for(;i<120*25&&(bo.lage!=='fast'||bo.obero>0);i++){bo.steg(dt,t+=dt,bossP,q);}assert.ok(i<120*25,'boss vulnerable phase');bossP.x=bo.g.position.x;bossP.y=b.HYLLOR.at(-1)[2]+2.5;bossP.vy=-4;assert.ok(bo.ruta().hw>0);bo.traff();assert.equal(bo.hp,2-hit);bossP.x=bo.x0-5;bossP.y=b.HYLLOR.at(-1)[2];bossP.vy=0;}assert.equal(bo.klar,true);bo.ater();
 }
 if(id==='glassmalt'){
   assert.equal(scoops,previous?0:9);assert.equal(b.kylstationer.length,previous?0:4);
   if(!previous)for(const vem of ['alma','luna']){b.ater();const k=b.KUL[0],s=player(b,vem);k.x=25;k.R=.9;k.v=2;Object.assign(s,{x:k.x,y:b.hogst(k),mark:false,vy:-1,vx:2});step(b,s);assert.equal(b.rider(),k);assert.equal(typeof s.styr,'function');const before=k.R;for(let i=0;i<60;i++)step(b,s);assert.ok(k.R>before+.15,'slow cooling must regain size');assert.ok(b.kylstationer[0].used>0);k.v=7;const faster=k.R;for(let i=0;i<30;i++)step(b,s);assert.ok(k.R<faster,'fast riding cannot cool');b.ater();assert.equal(b.kylstationer[0].used,0);}
 }
 if(id==='orkester'){
   assert.equal(b.pedaler.length,previous?0:5);if(!previous){points=0;bpm=60/b.takt()[1];const [run,hold,jump,r2,h2]=b.pedaler;const s=player(b);Object.assign(s,{x:run.x,y:0,vx:6,mark:true,sedanTryck:9});beat=.5;step(b,s);assert.equal(run.hit,false);beat=1;step(b,s);assert.equal(run.hit,true);assert.equal(points,150);step(b,s);assert.equal(points,150);
   Object.assign(s,{x:hold.x,vx:0});beat=2.2;step(b,s);assert.equal(hold.hit,false);beat=3;step(b,s);assert.equal(hold.hit,true);
   Object.assign(s,{x:jump.x,vx:0,mark:false,y:.4,sedanTryck:.035,spam:false});beat=4.1;step(b,s);assert.equal(jump.hit,true);
   Object.assign(s,{x:r2.x,vx:5,mark:true,y:0,sedanTryck:9});beat=5;step(b,s);assert.equal(r2.hit,true);Object.assign(s,{x:h2.x,vx:0});beat=6.2;step(b,s);beat=7;step(b,s);assert.equal(h2.hit,true);assert.equal(points,1200);b.ater();assert.ok(b.pedaler.every(p=>!p.hit));beat=null;}
 }
 scene.clear();
}
console.log('PASS all eight stages, load lifts, three rhythm actions, melting scoop cooling, cinematic lights and reset');
// Optional level-through simulations, matching the existing browser robots' input logic.
if(process.argv.includes('--routes'))for(const [id,maker] of [['orkester',M.godisorkestern],['bakverk',M.bakverken],['glassmalt',M.glassmalt]]){
 location.hash='#'+id;const scene=new T.Scene(),b=maker(scene);
 for(const vem of ['alma','luna']){
  b.ater();const s=player(b,vem);s.vem=vem;s.x=id==='orkester'?9:2;s.y=b.mark(s.x);s.trygg=s.x;let furthest=0,last=0,st=0,kombo=0,tryckt=false,siktH=null,inp=1;damage=points=0;
  const press=()=>{if(s.hall)s.slapp();s.tryck();};
  const input=()=>{
   if(id==='orkester'){
    if(s.mark&&!s.rutsch){const n=b.studsvag.find(q=>q.x>s.x+1.5),kant=s.p?.x1??1e9;if(n&&n.x-s.x<7&&n.x-s.x>4.5&&s.sedanTryck>.3||kant-s.x<.5)press();tryckt=false;return;}
    if(s.rutsch){if((s.x>286.9&&s.x<287.6||s.x>305.9&&s.x<306.6)&&s.sedanTryck>.3)press();return;}
    if(s.vy>1&&s.sedanStuds<s.fonster&&!tryckt){press();tryckt=true;}if(s.vy>1&&s.sedanStuds>.15)tryckt=false;
    if(s.vy<0&&!tryckt){let kvar=9;for(const w of b.plattor)if(w.studs&&s.x>w.x0-.5&&s.x<w.x1+.5&&s.y>=w.yAt(s.x)-.05)kvar=Math.min(kvar,(s.y-w.yAt(s.x))/-s.vy);if(kvar<=.03){press();tryckt=true;}}return;
   }
   if(id==='glassmalt'){
    const k=b.rider();if(k&&s.styr){if(s.hall)s.slapp();const m=b.BOMMAR.find(m=>m.x>s.x-.2&&m.x-s.x<3.3*k.v/8);if(m)s.tryck();return;}
    if(!s.mark)return;if(s.hall)s.slapp();const n=b.KUL.find(k=>k.x>s.x&&k.x-s.x<3.4);if(n){if(n.lage==='vila'||n.jatte)s.tryck();else inp=0;}else{const kant=b.plattor.find(q=>q.typ==='tra'&&s.p===q),till=b.KUL.find(k=>k.x>s.x&&k.x-s.x<7);if(till&&till.lage!=='vila'&&(kant?kant.x1-s.x<1.2:till.a-s.x<1.2))inp=0;}return;
   }
   if(s.hall&&s.sedanTryck>.5)s.slapp();const H=b.HYLLOR,hiss=b.PLAT.find(h=>h.p===s.p),nasta=H.find(h=>h[0]>s.x),hx=b.PLAT.find(h=>h.x-s.x>-1&&h.x-s.x<9&&s.p?.typ==='sten'&&s.x>s.p.x0)?.x??siktH,L=b.PLAT.filter(h=>h.x===hx&&h.p.x0<1e5),bra=L.some(h=>h.p.cy-s.y>-1.6&&h.p.cy-s.y<.5);
   if(hiss){siktH=null;inp=+(nasta&&s.y>nasta[2]-.2||s.x<hx-.4);if(nasta&&s.y>nasta[2]-.3&&s.x>hiss.x+1.1&&s.sedanTryck>.5)s.tryck();return;}
   if(hx!=null&&s.mark&&s.x>hx-3.6){siktH=hx;inp=0;if(bra&&s.sedanTryck>.6){s.markhopp=0;s.tryck();}return;}
   if(hx!=null&&!s.mark&&siktH){if(s.sedanTryck>.06)s.slapp();inp=s.x>hx+.5?-1:+(s.x<hx-.3);if(s.y<b.grad()+1)siktH=null;return;}
   if(!s.mark&&s.vy<0){for(const p of b.plattor)if(p.studs&&p.y>-1&&s.x>p.x0-.4&&s.x<p.x1+.4){const d=s.y-p.yAt(s.x);if(d>0&&d<-s.vy*.07){if(s.hall)s.slapp();if(s.sedanTryck>.3)s.tryck();}}}else if(s.mark&&(s.p?s.x>s.p.x1-.6:s.x<21&&s.x>19)){s.markhopp=0;if(s.sedanTryck>.3)s.tryck();}
  };
  for(let i=0;i<120*220&&s.x<b.slut-1;i++){
   if(i%2===0){inp=1;input();}if(i%2===0)s.folj();s.steg1(dt,inp);step(b,s);st+=dt;kombo=Math.max(kombo,s.kedja);
   if(s.dod>0){b.tillbaka(s);damage++;}if(s.x>furthest+.4){furthest=s.x;last=st;}if(st-last>24)break;
  }
  console.log('route',id,vem,{x:Math.round(s.x),goal:b.slut,seconds:Math.round(st),kombo,hazardContacts:damage});assert.ok(s.x>=b.slut-2,'route '+id+' '+vem);
 }
 scene.clear();
}
