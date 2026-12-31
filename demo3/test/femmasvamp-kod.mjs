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
const captured=new Set();
const SY=systrar({scen,FL,ljud:{klapp(){claps++;}},P:{gnistor:nop,ring:nop,ny:nop}});
const S=new Spelare(bana,{dt,steg:nop,broms:nop,studs:nop,hopp(){SY.femmaHopp();},femmaLand(s){landningar++;SY.femmaLand(s.topp);},femmaStuds(){SY.femmaStuds();},land:nop,perfekt(_,n){SY.komboPerfekt(n);},bra(_,n){SY.komboBra(n);},inkassera(_,n){SY.komboInk(n);},miss:nop});
S.x=324;S.y=bana.mark(S.x);S.trygg=S.x;
const hist=Array.from({length:14},(_,i)=>({x:S.x-(14-i)*.12,y:S.y,mark:true,vx:0}));
const F={...hist[0]}, golv=(x,y)=>{let b=bana.mark(x);for(const p of bana.plattor)if(x>=p.x0-.1&&x<=p.x1+.1){const q=p.yAt(Math.max(p.x0,Math.min(x,p.x1)));if(q<=y+.12&&q>b)b=q;}return b;};
const c={S,foljare:'luna',folj:F,inp:1,spelar:true,klar:-1,borta:false,golv,lugn:false,oro:0,hemlig:null,bana};
function frame(inp=1){
  time+=dt; S.steg1(dt,inp);hist.push({x:S.x,y:S.y,mark:S.mark,vx:S.vx});Object.assign(F,hist.shift());c.inp=inp;
  SY.steg(dt,time,c);
  const led=S.vem,fv=led==='alma'?'luna':'alma', states={};
  c.foljare=fv;
  for(const q of [led,fv]){
    const f=FL[q], pos=q===led?S:F;
    // Intentionally keep the follower on the previous air path, far away.
    f.pos.set(pos.x,pos.y,q===led?.12:-.55);
    const st=states[q]={mark:pos.mark,vx:Math.abs(pos.vx),vy:S.vy,dir:1,max:KAN[q].max,skala:1.2,...SY.av[q]};
    SY.femmaBild(q,S,st,golv); f.uppdatera(dt,st);
  }
  if(states.alma.hand?.k>.9&&states.luna.hand?.k>.9){
    hands++;
    const hand=q=>new T.Vector3().setFromMatrixPosition(FL[q].bones[FL[q].B['hand'+states[q].hand.sida]].matrixWorld);
    minHandgap=Math.min(minHandgap,hand('alma').distanceTo(hand('luna')));
    // Optional CPU-render inspection of the actual skinned meshes at the contact frame.
    if(process.env.FEMMA_MESH && SY.femmaTid>=.18 && !captured.has(SY.femmaTyp)){
      captured.add(SY.femmaTyp);
      const meshes=[];
      for(const [q,f] of Object.entries(FL)){
        const g=f.mesh.geometry,v=new T.Vector3(), vertices=[];
        for(let i=0;i<g.attributes.position.count;i++){
          f.mesh.getVertexPosition(i,v).applyMatrix4(f.mesh.matrixWorld);
          vertices.push([v.x-S.x,v.y-S.y,v.z,g.attributes.fx.getY(i)]);
        }
        meshes.push({q,vertices,index:Array.from(g.index.array)});
      }
      fs.writeFileSync(process.env.FEMMA_MESH+'-'+SY.femmaTyp+'.json',JSON.stringify({meshes,hands:Object.fromEntries(['alma','luna'].map(q=>{const v=hand(q);return [q,[v.x-S.x,v.y-S.y,v.z]];}))}));
    }
  }
}
for(let i=0;i<30;i++)frame();
for(let j=0;j<4;j++){
  S.tryck();frame();for(let i=0;i<5;i++)frame();S.slapp();
  for(let i=0;i<150&&!S.mark;i++)frame();
  assert.ok(S.mark,'real jump lands');assert.equal(landningar,j+1);if(j<3)assert.equal(claps,0);else assert.equal(SY.femmaTyp,'land','first frame of fourth landing activates gesture');
  for(let i=0;i<5;i++)frame();
}
for(let i=0;i<60;i++)frame();
assert.equal(claps,1,'one clap while running after four actual landed jumps');
assert.ok(hands>0,'both rendered skeletons receive full high-five pose');
assert.ok(S.vx>5,'still running');
console.log('PASS Svamptrippen actual terrain, four landings, both character skeletons, clap at running speed',S.vx.toFixed(2), 'pose frames',hands,'closest wrist gap',minHandgap.toFixed(3));
assert.ok(minHandgap<.25,'real skeleton wrists reach each other');

// Real air switch pose: original cast impulse is invoked independently of reward.
S.tryck();frame();assert.equal(S.mark,false);S.slapp();
S.vem='luna';S.kast();const before=[S.x,S.y,S.vx,S.vy];
SY.kast('alma','luna');SY.femmaByte();
assert.deepEqual([S.x,S.y,S.vx,S.vy],before,'celebration does not change cast physics');
assert.equal(SY.femmaTyp,'byte');const handsBefore=hands;
for(let i=0;i<20;i++)frame();
assert.equal(claps,2);assert.ok(hands>handsBefore,'both skeletons lift hands at air swap');
console.log('PASS actual midair cast + independent high-five gesture',hands-handsBefore,'pose frames');
// Four actual timed mushroom collisions in the level, then a solid landing.
// Using the real physics and timing input, not calling perfekt() directly.
SY.nolla();
const pad=bana.plattor.find(p=>p.studs&&p.x0<22&&p.x1>22);
assert.ok(pad);
let hits=0, highest=0;
const s2=new Spelare(bana,{dt,steg:nop,broms:nop,land:nop,studs(){hits++;},hopp(){SY.femmaHopp();},femmaLand(s){SY.femmaLand(s.topp);},femmaStuds(){SY.femmaStuds();},perfekt(_,n){highest=Math.max(highest,n);SY.komboPerfekt(n);},bra(_,n){SY.komboBra(n);},inkassera(_,n){SY.komboInk(n);},miss:nop});
s2.x=22;s2.y=pad.yAt(22)+1.4;s2.mark=false;s2.vy=-3;
for(let i=0;i<1200;i++){
  const y=pad.yAt(22);
  if(highest<4&&s2.vy<0&&s2.y>y&&(s2.y-y)/-s2.vy<.08&&!s2.hall)s2.tryck();
  if(s2.vy>0&&s2.hall)s2.slapp();
  const inp=highest>=4&&s2.x>13?-1:0;
  s2.steg1(dt,inp);
  if(highest>=4&&s2.mark)break;
}
assert.ok(hits>=4&&highest>=4,'four real timed mushroom hits');
assert.ok(s2.mark,'solid landing after timed chain');
assert.equal(SY.femmaTyp,'land','triggered synchronously by solid landing callback');
console.log('PASS four actual timed mushroom contacts, combo',highest,'solid landing',s2.x.toFixed(2));
