import assert from 'node:assert/strict';
import { FLOW_PADS, FLOW_FINISH } from '../src/momentumflow.js';
import { build } from 'esbuild';
const r = await build({stdin:{contents:"export {Spelare} from './spelare.js'",resolveDir:new URL('../src/',import.meta.url).pathname},bundle:true,format:'esm',platform:'node',write:false,plugins:[{name:'a',setup(b){b.onResolve({filter:/^\.\/ljud\.js$/},()=>({path:'audio',namespace:'stub'}));b.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:'export const ljud={};'}));}}]});
const {Spelare}=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64'));
const pads=FLOW_PADS;
let plats=pads.map(([x,y])=>({x0:x-1.55,x1:x+1.55,studs:13.4,yAt:()=>y,typ:'studs',dv:0,dip:0}));
const finish={...FLOW_FINISH,yAt:()=>FLOW_FINISH.y,typ:'matta',dv:0,dip:0};plats.push(finish);
const b={rytm:true,mark:x=>x<=13?.45:-9,tunnel:{x0:999,x1:1000,h:1},minX:-8,maxX:660,plattor:plats,studsvag:[...pads.map(([x,y],i)=>({x,y,p:plats[i],typ:'svamp'})),{x:58,y:3.5,p:finish,typ:'hylla'}],vatten:[]};
let h=new Proxy({dt:1/60},{get:(t,k)=>t[k]??(()=>{})});
const S=new Spelare(b,h);
let jumped=false,swapped=false,last=0,hold=0,pressFor=-1,landed=false;
for(let i=0;i<60*15;i++){
 if(S.mark&&S.x>=3&&!jumped){S.tryck();hold=15;jumped=true;console.log('jump',i,S.x,S.vx);}
 if(hold>0&&--hold===0)S.slapp();
 const node=pads.find(([x,y])=>Math.abs(S.x-x)<2.1&&S.y>=y-.05&&S.y-y<Math.max(.35,-S.vy*.10)&&S.vy<0);
 if(node&&node[0]!==pressFor){S.tryck();hold=4;pressFor=node[0];console.log('press',i,S.x.toFixed(2),S.y.toFixed(2),node[0]);}
 if(S.kedja!==last){console.log('chain',i,S.kedja,S.x.toFixed(2),S.y.toFixed(2),S.sikte?.n?.x);last=S.kedja;}
 if(S.kedja>=2&&!swapped&&!S.mark&&S.x>18.5){S.vem='luna';S.kast();swapped=true;console.log('swap',i,S.x,S.sikte?.n?.x);}
 if(S.mark&&S.p===finish){console.log('land',S.x,S.topp,S.vx);assert.ok(S.topp>=4);assert.ok(S.vx>=6);landed=true;break;}
 if(i%30===0)console.log('t',i,S.x.toFixed(2),S.y.toFixed(2),S.vx.toFixed(2),S.vy.toFixed(2),S.mark);
 S.steg1(1/60,1);
}

assert.ok(swapped && landed,'run, airborne sister swap, four perfect links and running landing');
console.log('PASS Momentum Flow route controller');
