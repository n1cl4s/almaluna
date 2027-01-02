// Precision and varied movement links on the real controller; no WebGL required.
import assert from 'node:assert/strict';
import {build} from 'esbuild';
const r=await build({stdin:{contents:"export {Spelare,KAN} from './spelare.js'; export {SPANST} from './studsvag.js'; export {rakna} from './poang.js';",resolveDir:new URL('../src/',import.meta.url).pathname},bundle:true,format:'esm',platform:'node',write:false,plugins:[{name:'audio-stub',setup(b){b.onResolve({filter:/^\.\/ljud\.js$/},()=>({path:'audio',namespace:'stub'}));b.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:'export const ljud={};'}));}}]});
const {Spelare,KAN,SPANST,rakna}=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64'));
const nop=()=>{},player=(vem='alma',ny=true,extra={})=>{
  const events=[],po=rakna(),b={mark:()=>0,tunnel:{x0:999,x1:1000,h:1},minX:-100,maxX:100,plattor:[],rytm:true,...extra};
  const h=new Proxy({hojd:()=>1,perfekt(s,n){po.trick('studs',15)},flodetrick(s,k,n){events.push(k);po.trick(s.vem+k,n)},inkassera(){po.landa();}},{get:(o,k)=>k in o?o[k]:nop});
  const s=new Spelare(b,h);s.nyFlode=ny;s.vem=vem;return{s,events,po};
};
const dt=1/120;
for(const vem of Object.keys(KAN)){
  const a=player(vem,false).s,b=player(vem,true).s;
  for(let i=0;i<120;i++){a.steg1(dt,1);b.steg1(dt,1);assert.equal(a.vx,b.vx);assert.equal(a.x,b.x);}
  a.tryck();b.tryck();
  for(let i=0;i<30;i++){a.steg1(dt,1);b.steg1(dt,1);assert.equal(a.x,b.x);assert.equal(a.y,b.y);}
  let before=0,after=0;
  while(a.vx>0){a.steg1(dt,-1);before++;}
  while(b.vx>0){b.steg1(dt,-1);after++;}
  console.log(vem,'air turn ms',Math.round(before*dt*1000),Math.round(after*dt*1000));
  assert.ok(after<before*.9,'intentional direction change is quicker');
}
for(const extra of [{},{takt:()=>[.3,.5],spanst:SPANST}]){
  const {s,events,po}=player('luna',true,extra);
  Object.assign(s,{x:2,y:6,vx:8.55,vy:1,mark:false,kedja:1,topp:1,dir:1});
  po.trick('studs',15);
  s.kast();assert.deepEqual(events,['systerkast']);
  if(extra.takt)assert.equal(s.vx,8.55,'music route has original horizontal speed');
  else {assert.ok(s.vx>=8.55);assert.ok(s.fartT>0);}
  assert.equal(s.kedja,1,'not a fake physical bounce');
  assert.equal(po.gang,2);
  assert.ok(s.egen());assert.deepEqual(events,['systerkast','vindpuff']);
  assert.equal(s.egen(),false,'one ability each airborne cycle');assert.equal(po.gang,3);
  assert.equal(s.kedja,1);s.inkassera();assert.ok(po.tot>0&&po.gang===0);
}
{
  const {s,events,po}=player('alma');
  Object.assign(s,{x:2,y:5,vx:7,vy:-2,mark:false,kedja:1,topp:1,dir:1,styrX:1});
  po.trick('studs',15);s.egen();
  assert.equal(events.length,0,'dive is not scored before contact');
  assert.ok(s.vx<3);s.tryck();s.studsa(13);
  assert.deepEqual(events,['dykstuds']);
  assert.equal(s.kedja,2);assert.equal(po.gang,3);
  assert.ok(s.vx>=5.45,'successful dive recovers some incoming momentum');
  s.studsa(13);assert.equal(events.length,1,'no repeat score from old dive');
}
{
  const {s,events}=player('alma');
  Object.assign(s,{y:5,vx:7,vy:-2,mark:false,kedja:1,topp:1,dir:1,styrX:1});
  s.egen();s.landa(null,0);assert.equal(s.flodeDyk,null);assert.equal(events.length,0,'ordinary ground cannot score a dive bounce');
}
// A timed floor relaunch can carry forward speed without increasing the jump's height.
for(const vem of Object.keys(KAN)){
  const a=player(vem,false).s,b=player(vem,true).s;
  for(const s of [a,b]) {
    Object.assign(s,{x:2,y:0,vx:6.5,vy:0,mark:true,kedja:1,topp:1,sedanLand:.03});
    s.tryck();s.steg1(dt,1);
  }
  assert.ok(b.vx>=a.vx+.4 && b.fartT>0);
  assert.equal(a.vy,b.vy);assert.equal(a.kedja,b.kedja);
}
// An elastic timed route still scores variety but does not restore dive momentum.
{
  const {s,events}=player('alma',true,{spanst:SPANST,takt:()=>[.3,.5]});
  Object.assign(s,{x:2,y:5,vx:7,vy:-2,mark:false,kedja:1,topp:1,dir:1,styrX:1});
  s.egen();s.tryck();s.kontakt={};s.studsa(13);
  assert.deepEqual(events,['dykstuds']);assert.ok(s.vx<3);
}
for(const extra of [{nyFlode:false},{kedja:0,topp:0},{styr:()=>true},{vatten:{}},{skate:{}}]){
  const {s,events}=player('luna');
  Object.assign(s,{y:8,vx:7,mark:false,kedja:1,topp:1,...extra});
  s.kast();assert.equal(events.length,0,'no scripted/water/vehicle or no-chain bonus');
}
console.log('PASS unchanged straight jumps and running, precise air turns, varied combo scoring, protected rhythm routes and one-use moves');
