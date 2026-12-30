// Integrationstest med Svamptrippens riktiga bana och fysik. Ingen WebGL krävs.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import fs from 'node:fs';
import vm from 'node:vm';
const nop=()=>{}, gradient={addColorStop:nop};
const ctx=new Proxy({}, {get:(o,k)=>k in o?o[k]:k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:k==='measureText'?()=>({width:100}):nop});
globalThis.window=globalThis;
globalThis.matchMedia=()=>({matches:false,addEventListener:nop});
globalThis.innerWidth=960;globalThis.innerHeight=540;globalThis.devicePixelRatio=1;
Uint8Array.fromBase64 ||= s=>new Uint8Array(Buffer.from(s,"base64"));
globalThis.addEventListener=nop;
globalThis.document={createElement:()=>({getContext:()=>ctx}),createElementNS:()=>({}),getElementById:()=>null};
globalThis.localStorage={getItem:()=>null};
globalThis.sessionStorage={getItem:()=>null};
globalThis.location={search:'',hash:'#svamptrippen'};
for(const f of ['tjejer','gaster','klader','syskon'])if(fs.existsSync(new URL('../del/'+f+'.js',import.meta.url)))vm.runInThisContext(fs.readFileSync(new URL('../del/'+f+'.js',import.meta.url),'utf8'));
const r=await build({stdin:{contents:"export * as T from 'three'; export { Spelare, KAN } from './spelare.js'; export { svamptrippen } from './svamp.js'; export { systrar } from './systrar.js'; export { Flicka } from './flicka.js'; export { laddaFigurer } from './figurdata.js';",resolveDir:new URL('../src/',import.meta.url).pathname},bundle:true,format:'esm',platform:'node',write:false,loader:{'.bin':'binary'}});
const {T,Spelare,KAN,svamptrippen,systrar,Flicka,laddaFigurer}=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64')).catch(e=>{console.error(e.message);process.exit(1)});
const scen=new T.Scene(), bana=svamptrippen(scen), data=laddaFigurer(), dt=1/60;
const FL={alma:new Flicka('alma',data.alma,scen),luna:new Flicka('luna',data.luna,scen)};
let claps=0, hands=0, landningar=0, time=0, minHandgap=Infinity;
const SY=systrar({scen,FL,ljud:{klapp(){claps++;}},P:{gnistor:nop,ring:nop,ny:nop}});
const S=new Spelare(bana,{dt,steg:nop,broms:nop,studs:nop,hopp(){SY.femmaHopp();},femmaLand(){landningar++;SY.femmaLand();},femmaStuds(){SY.femmaStuds();},land:nop,perfekt(_,n){SY.komboPerfekt(n);},bra(_,n){SY.komboBra(n);},inkassera(_,n){SY.komboInk(n);},miss:nop});
S.x=324;S.y=bana.mark(S.x);S.trygg=S.x;
const hist=Array.from({length:14},(_,i)=>({x:S.x-(14-i)*.12,y:S.y,mark:true,vx:0}));
const F={...hist[0]}, golv=(x,y)=>{let b=bana.mark(x);for(const p of bana.plattor)if(x>=p.x0-.1&&x<=p.x1+.1){const q=p.yAt(Math.max(p.x0,Math.min(x,p.x1)));if(q<=y+.12&&q>b)b=q;}return b;};
const c={S,foljare:'luna',folj:F,inp:1,spelar:true,klar:-1,borta:false,golv,lugn:false,oro:0,hemlig:null,bana};
function frame(inp=1){
  time+=dt; S.steg1(dt,inp);hist.push({x:S.x,y:S.y,mark:S.mark,vx:S.vx});Object.assign(F,hist.shift());c.inp=inp;
  SY.steg(dt,time,c);
  FL.alma.pos.set(S.x,S.y,.12);
  const k=SY.komboNara,x=SY.komboX;
  FL.luna.pos.set(F.x+(x-F.x)*k,F.y+(golv(x,S.y+.1)-F.y)*k,-.55+.43*k);
  for(const [q,f] of Object.entries(FL))f.uppdatera(dt,{mark:q==='alma'?S.mark:F.mark,vx:Math.abs(q==='alma'?S.vx:F.vx),vy:S.vy,dir:1,max:KAN[q].max,skala:1.2,...SY.av[q]});
  if(SY.av.alma.hand?.k>.9&&SY.av.luna.hand?.k>.9){
    hands++;
    const hand=q=>new T.Vector3().setFromMatrixPosition(FL[q].bones[FL[q].B['hand'+SY.av[q].hand.sida]].matrixWorld);
    minHandgap=Math.min(minHandgap,hand('alma').distanceTo(hand('luna')));
  }
}
for(let i=0;i<30;i++)frame();
for(let j=0;j<4;j++){
  S.tryck();frame();for(let i=0;i<5;i++)frame();S.slapp();
  for(let i=0;i<150&&!S.mark;i++)frame();
  assert.ok(S.mark,'real jump lands');assert.equal(landningar,j+1);if(j<3)assert.equal(claps,0);
  for(let i=0;i<5;i++)frame();
}
for(let i=0;i<60;i++)frame();
assert.equal(claps,1,'one clap while running after four actual landed jumps');
assert.ok(hands>0,'both rendered skeletons receive full high-five pose');
assert.ok(S.vx>5,'still running');
console.log('PASS Svamptrippen actual terrain, four landings, both character skeletons, clap at running speed',S.vx.toFixed(2), 'pose frames',hands,'closest wrist gap',minHandgap.toFixed(3));
assert.ok(minHandgap<.25,'real skeleton wrists reach each other');
