// Real Klockgrottan terrain and fighter controller, no WebGL.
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
const el=()=>({hidden:false,firstChild:{textContent:''},classList:{toggle(){}},querySelector(){return el()},querySelectorAll(){return [el(),el(),el(),el()]},getContext:()=>ctx});
globalThis.document={createElement:el,head:{append:nop},body:{append:nop},createElementNS:()=>({}),getElementById:()=>null};
globalThis.localStorage={getItem:()=>null};
globalThis.sessionStorage={getItem:()=>null};
globalThis.location={search:'?flow=showcase',hash:'#klockgrotta'};
for(const f of ['tjejer','gaster','klader','syskon'])if(fs.existsSync(new URL('../del/'+f+'.js',import.meta.url)))vm.runInThisContext(fs.readFileSync(new URL('../del/'+f+'.js',import.meta.url),'utf8'));
const r=await build({stdin:{contents:"export * as T from 'three'; export {Spelare} from './spelare.js'; export {klockgrotta} from './grotta.js'; export {momentumflow} from './momentumflow.js'; export {flowfeedback} from './flowfeedback.js';",resolveDir:new URL('../src/',import.meta.url).pathname},bundle:true,format:'esm',platform:'node',write:false,loader:{'.bin':'binary'}});
const {T,Spelare,klockgrotta,momentumflow,flowfeedback}=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64')).catch(e=>{console.error(e.message);process.exit(1)});
const scen=new T.Scene(), b=klockgrotta(scen), route=b.flowShowcase, pads=route.pads, vine=route.vine, finish=route.finish;
const FLOW=momentumflow(()=>route), FB=flowfeedback(scen);
const readyPads=new Set();let perfectPulses=0;
assert.ok(route && pads.length===5 && b.plattor.includes(vine) && b.plattor.includes(finish));
assert.ok(route.nodes.every(n=>b.plattor.includes(n.p)));
assert.ok(!b.studsvag.some(n=>route.nodes.includes(n)),'normal route remains independent');
let h=new Proxy({dt:1/60,perfekt:(s,n)=>{FLOW.perfect(s,n);if(FB.impact(s,'perfect',true,.9))perfectPulses++;},femmaStuds:s=>FB.contact(s,true),studs:s=>FB.impact(s,'bounce',true,.56),femmaLand:(s,p)=>{FLOW.land(s,p);FB.contact(s,true);},land:(s,v)=>FB.impact(s,'land',true,.6)},{get:(t,k)=>t[k]??(()=>{})});
const S=new Spelare(b,h);
let jumped=false,swapped=false,last=0,hold=0,pressFor=-1,landed=false, vineLand=false, vineFrames=0;
for(let i=0;i<60*15;i++){
 if(S.mark&&S.x>=3&&!jumped){S.tryck();hold=15;jumped=true;console.log('jump',i,S.x,S.vx);}
 if(hold>0&&--hold===0)S.slapp();
 const node=pads.find(([x,y])=>Math.abs(S.x-x)<2.1&&S.y>=y-.05&&S.y-y<Math.max(.35,-S.vy*.10)&&S.vy<0);
 if(node&&node[0]!==pressFor){S.tryck();hold=4;pressFor=node[0];console.log('press',i,S.x.toFixed(2),S.y.toFixed(2),node[0]);}
 if(S.kedja!==last){console.log('chain',i,S.kedja,S.x.toFixed(2),S.y.toFixed(2),S.sikte?.n?.x);last=S.kedja;}
 if(S.kedja>=2&&!swapped&&!S.mark&&S.x>18.5){S.vem='luna';S.kast();FLOW.swap(S);swapped=true;console.log('swap',i,S.x,S.sikte?.n?.x);}
 if(S.mark&&S.p===vine){ if(!vineLand){vineLand=true;assert.ok(FLOW.state.landed,'four perfect route bells plus swap on vine');console.log('vine',i,S.x,S.topp,S.vx);}
   if(++vineFrames===3){S.tryck();hold=16;}
 }
 if(S.mark&&S.p===finish){console.log('land',S.x,S.topp,S.vx);assert.ok(vineLand);assert.ok(FLOW.state.complete);landed=true;break;}
 if(i%30===0)console.log('t',i,S.x.toFixed(2),S.y.toFixed(2),S.vx.toFixed(2),S.vy.toFixed(2),S.mark);
 b.uppdatera((i+1)/60,1/60,S.x);S.folj();S.steg1(1/60,1);FLOW.step(1/60,S,true,{ny(){}});
 const snapshot=[S.x,S.y,S.vx,S.vy,S.kedja,S.mark,S.buf,S.sikte];FB.step(1/60,S,b,true);
 assert.deepEqual([S.x,S.y,S.vx,S.vy,S.kedja,S.mark,S.buf,S.sikte],snapshot);
 if(FB.state.cue?.ready)readyPads.add(FB.state.cue.p);
}

assert.ok(swapped && vineLand && landed,'run, airborne sister swap, four perfect links and running landing');
assert.ok(route.nodes.slice(0,5).every(n=>readyPads.has(n.p)),'cue reaches ready on all five real cave bells');
assert.ok(perfectPulses>=5);
console.log('PASS Klockgrottan flow route controller: five real bell cues and contact effects, physics unchanged');
