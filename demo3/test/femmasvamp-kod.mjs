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
let claps=0, hands=0, landningar=0, time=0, minHandgap=Infinity, maxHandgap=0, hits=0, highest=0;
const captured=new Set();
const SY=systrar({scen,FL,ljud:{klapp(){claps++;},boll:nop,attondel:()=>.25,sjung:nop},P:{gnistor:nop,ring:nop,ny:nop}});
const S=new Spelare(bana,{dt,steg:nop,broms:nop,studs(){hits++;},hopp(){SY.femmaHopp();},femmaLand(s){landningar++;SY.femmaLand(s.topp);},femmaStuds(){SY.femmaStuds();},land:nop,perfekt(_,n){highest=Math.max(highest,n);SY.komboPerfekt(n);},bra(_,n){SY.komboBra(n);},inkassera(_,n){SY.komboInk(n);},miss:nop});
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
    const gap=hand('alma').distanceTo(hand('luna')); minHandgap=Math.min(minHandgap,gap);maxHandgap=Math.max(maxHandgap,gap);
    if(SY.femmaTid>.40&&SY.femmaTid<.60){ for(const q of ['alma','luna']) { const f=FL[q],side=states[q].hand.sida,tip=new T.Vector3().setFromMatrixPosition(f.bones[f.B['fing'+side]].matrixWorld); assert.ok(tip.y>hand(q).y+.035,'fingers point upwards'); }}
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
// Actual mushroom contacts, with no perfect timing required. Leave the pad after
// three bounces, release directional input before touching the solid ground.
const pad=bana.plattor.find(p=>p.studs&&p.x0<22&&p.x1>22);assert.ok(pad);
S.x=22;S.y=pad.yAt(22)+1.4;S.mark=false;S.vy=-3;S.vx=0;S.trygg=22;
for(let i=0;i<1200;i++){
  const inp=hits>=3&&S.x>pad.x0-2.8?-1:0;
  frame(inp);
  if(hits>=3&&S.mark)break;
}
assert.ok(hits>=3,'three physical mushroom hits');assert.equal(highest,0,'no perfect input needed');assert.ok(S.mark,'solid landing');
for(let i=0;i<60;i++)frame(0);
assert.equal(claps,1,'one clap at rest after real bounces');
assert.ok(hands>5,'both real rigs reach together');assert.ok(minHandgap<.085,'wrist contact within 8.5cm');
console.log('PASS actual Svamptrippen bounces',hits,'claps',claps,'pose frames',hands,'wrist gap min/max',minHandgap.toFixed(3),maxHandgap.toFixed(3));
for(const lead of ['alma','luna'])for(const side of [-1,1]){
 SY.nolla();const follower=lead==='alma'?'luna':'alma',baseX=324,baseY=bana.mark(baseX);let full=0,peakGap=0,closest=Infinity;
 const control={x:baseX,y:baseY,vx:0,mark:true,dir:-side,vem:lead,dod:0,kedja:0,topp:0};
 const following={x:baseX+side*.8,y:baseY,vx:0,mark:true}; const cc={...c,S:control,folj:following,foljare:follower,inp:0,golv:()=>baseY};
 function pose(dt){
  SY.steg(dt,time+=dt,cc);let wrists=[];
  for(const q of [lead,follower]){const f=FL[q],v=q===lead?control:following;f.pos.set(v.x,v.y,q===lead?.12:-.55);const st={mark:true,vx:0,vy:0,dir:control.dir,max:KAN[q].max,skala:1.2,...SY.av[q]};SY.femmaBild(q,control,st,cc.golv);f.uppdatera(dt,st);if(st.hand?.highfive&&st.hand.k>.98)wrists.push(new T.Vector3().setFromMatrixPosition(f.bones[f.B['hand'+st.hand.sida]].matrixWorld));}
  if(wrists.length===2){const gap=wrists[0].distanceTo(wrists[1]);full++;closest=Math.min(closest,gap);peakGap=Math.max(peakGap,gap);}
 }
 for(let i=0;i<15;i++)pose(dt);control.mark=false;for(let i=0;i<3;i++)SY.femmaStuds();control.mark=true;SY.femmaLand();
 for(let i=0;i<65;i++)pose(dt);assert.ok(full>10&&closest<.075,`${lead} side ${side}: gap ${closest}`);console.log('PASS palm gesture',lead,side,'wrist gap',closest.toFixed(3),peakGap.toFixed(3));
}

// Actual air swap: both models and the original cast physics, while steering.
for(const lead of ['alma','luna']){
 SY.nolla();const before=claps;hands=0;minHandgap=Infinity;maxHandgap=0;
 S.x=324;S.y=bana.mark(S.x)+5;S.vx=6;S.vy=3;S.dir=1;S.mark=false;S.vem=lead;S.kast();
 const launch=[S.x,S.y,S.vx,S.vy,S.kastad];assert.equal(SY.femmaByte(),false);for(let j=0;j<3;j++)SY.femmaStuds();assert.equal(SY.femmaByte(),true);assert.deepEqual([S.x,S.y,S.vx,S.vy,S.kastad],launch);
 for(let i=0;i<36;i++)frame(1);
 assert.equal(claps,before+1,'air switch claps once');assert.ok(hands>5 && minHandgap<.085,`air wrist gap ${minHandgap}`);
 console.log('PASS actual air switch',lead,'wrist gap min/max',minHandgap.toFixed(3),maxHandgap.toFixed(3));
}
