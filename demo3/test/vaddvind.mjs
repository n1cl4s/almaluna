// Real player physics and local wind-route regression, no browser required.
import assert from 'node:assert/strict';
import {build} from 'esbuild';
const nop=()=>{}, gradient={addColorStop:nop}, proxy=o=>new Proxy(o,{get:(o,k)=>k in o?o[k]:nop});
const ctx=proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,measureText:()=>({width:100})});
globalThis.window=globalThis;globalThis.addEventListener=nop;globalThis.matchMedia=()=>({matches:false,addEventListener:nop});globalThis.document={createElement:()=>({getContext:()=>ctx}),createElementNS:()=>({}),getElementById:()=>null};globalThis.localStorage={getItem:()=>null};globalThis.sessionStorage={getItem:()=>null};
const previous=process.argv.includes('--previous');globalThis.location={search:'?film='+(process.argv.includes('--full')?'full':'latt')+(previous?'&vaddvind=previous':''),hash:'#sockervadd'};
const r=await build({stdin:{contents:"export * as T from 'three';export {sockervaddsmolnen} from './sockervadd.js';export {Spelare} from './spelare.js';export {vaddvind} from './vaddvind.js';",resolveDir:new URL('../src/',import.meta.url).pathname},bundle:true,format:'esm',platform:'node',target:'node20',write:false,loader:{'.bin':'binary'}});
const {T,sockervaddsmolnen,Spelare,vaddvind}=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64'));
const scene=new T.Scene(),B=sockervaddsmolnen(scene),dt=1/120;
assert.equal(B.vind.length,previous?0:7);if(previous){console.log('PASS old layout toggle');process.exit(0);}
const W=vaddvind(new T.Scene());let score=0,damage=0,t=0;
const h=proxy({hojd:()=>1,dt}),q={spelar:true,ensam:true,kx:0,ky:4,ljud:proxy({vid:()=>proxy({})}),P:proxy({}),skak:nop,poang(n){score+=n;},skada(){damage++;return false;}};
const player=(vem,x=W.stations[0].x-2)=>{const s=new Spelare(B,h);Object.assign(s,{vem,x,y:2.6,mark:false,vx:5,vy:-2,dir:1,hall:true,hoppY:3,sedanTryck:9});return s;};
const tick=(p,beat=0,inp=1)=>{q.kx=p.x;W.step(dt,beat,p,q);p.steg1(dt,inp);};
for(const vem of ['alma','luna']){
  W.reset();score=0;const p=player(vem);const plain=player(vem);plain.hall=true;
  tick(p);plain.steg1(dt,1);assert.ok(p.vy>plain.vy+7);assert.ok(p.vx>plain.vx+1);
  for(let i=0;i<42;i++){tick(p);plain.steg1(dt,1);}assert.ok(p.y>plain.y+1,'wind must change the real trajectory');assert.equal(score,120);
  p.hall=false;tick(p);assert.equal(W.stations[0].ride,false);assert.equal(W.stations[0].spent,true);
  p.hall=true;p.vy=-2;tick(p);assert.ok(p.vy<0,'release ends this burst');
  W.reset(false);const again=player(vem);for(let i=0;i<45;i++)tick(again);assert.equal(score,120,'checkpoint does not farm rewards');
  W.reset();score=0;const blocked=player(vem);blocked.sikte={perfekt:true};W.step(dt,0,blocked,q);assert.equal(blocked.vy,-2);assert.equal(blocked.vx,5);
  for(const field of ['mark','styr','dyk','fangad','hang','kontakt','dod']){const other=player(vem);other[field]=true;W.step(dt,0,other,q);assert.equal(other.vy,-2,field);}
  const noHold=player(vem);noHold.hall=false;W.step(dt,0,noHold,q);assert.equal(noHold.vy,-2);
  const back=player(vem);back.vx=-5;W.step(dt,0,back,q);assert.equal(back.vy,-2);
  const off=player(vem,W.stations[1].x);q.kx=off.x;W.step(dt,6,off,q);assert.equal(W.stations[1].active,false);assert.equal(off.vy,-2);
  W.step(dt,0,off,q);assert.equal(W.stations[1].active,true);assert.ok(off.vy>6);
}
// Check the storm stations and rendering data as well as local integration.
assert.equal(W.stations.filter(s=>s.storm).length,3);
for(const s of W.stations){q.kx=s.x;W.step(dt,0,player('alma',-10),q);for(const stream of s.stream){assert.ok(stream.geometry.attributes.position.array.every(Number.isFinite));assert.ok(stream.geometry.attributes.normal.array.every(Number.isFinite));}}
B.ater();const p=player('luna',B.vind[0].x-2);q.kx=p.x;B.steg(dt,0,p,q);assert.ok(p.vy>6);assert.ok(B.vind[0].ride);B.ater();assert.ok(B.vind.every(s=>!s.ride&&!s.scored));
assert.equal(damage,0);console.log('PASS both sisters, controlled wind flight, hold/release, timed gust, combo and wheel protection, reward/restart, finite geometry, storm stations');
// Exercise the entire level with the same timing heuristic used by the browser robot.
for(const vem of ['alma','luna']){
  B.ater();B.logg.length=0;score=damage=0;t=0;const s=new Spelare(B,h);s.vem=vem;s.x=1;s.y=B.mark(1);s.trygg=1;let furthest=0,last=0,net=0,under=false,kombo=0;
  for(let i=0;i<120*180&&s.x<409;i++){
    const mark=B.mark(s.x);if(s.styr){if(s.hall&&s.sedanTryck>.1)s.slapp();if(s.y>1.5&&s.x<205){const a=Math.atan2(s.y+.8-3.5,s.x-199.5);if(Math.abs(a-Math.PI*.8)<.2)s.tryck();}else if(s.vy<0&&s.y-mark< -s.vy*.07&&s.sedanTryck>.3)s.tryck();}
    else if(!s.mark&&s.vy<0){for(const p of B.plattor){if(p.studs&&p.y>-1&&s.x>p.x0-.4&&s.x<p.x1+.4){const d=s.y-p.yAt(s.x);if(d>0&&d< -s.vy*.07){if(s.hall)s.slapp();if(s.sedanTryck>.3)s.tryck();}}}}
    else if(s.mark&&(B.studsvag.some(n=>n.x-s.x>2&&n.x-s.x<5)||B.mark(s.x+.8)<-1&&!s.p||s.p&&s.x>s.p.x1-.6)){s.markhopp=0;if(s.sedanTryck>.3)s.tryck();}else if(s.mark&&s.hall)s.slapp();
    s.folj();s.steg1(dt,1);q.kx=s.x;q.ky=s.y;B.steg(dt,t+=dt,s,q);
    if(s.y<-1.5&&!under){net++;under=true;}else if(s.y>0)under=false;
    if(s.dod>0){B.tillbaka(s);damage++;}kombo=Math.max(kombo,s.kedja);
    if(s.x>furthest+.5){furthest=s.x;last=t;}if(t-last>15)break;
  }
  console.log('route',vem, {x:Math.round(s.x),seconds:Math.round(t),net,kombo,damage,storm:B.storm.pa});assert.ok(s.x>=405,'full route '+vem);assert.ok(kombo>=4,'combo path still works');
}
