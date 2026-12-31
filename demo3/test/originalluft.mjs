import assert from 'node:assert/strict';
import { build } from 'esbuild';
// Real controller, without browser audio. Toggle exposes the same original values as ?air=original.
const r = await build({
  stdin: { contents: "export { Spelare, KAN } from './spelare.js'; export { SPANST } from './studsvag.js';", resolveDir: new URL('../src/', import.meta.url).pathname },
  bundle: true, format: 'esm', platform: 'node', write: false,
  plugins: [{ name: 'stub-audio', setup(b) {
    b.onResolve({ filter: /^\.\/ljud\.js$/ }, () => ({ path: 'audio', namespace: 'stub' }));
    b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const ljud = {};' }));
  } }]
});
const { Spelare, KAN, SPANST } = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].contents).toString('base64'));
const dt = 1/120;
const player = (ny, vem='alma', extra={}) => {
  const b={ mark:()=>0, tunnel:{x0:999,x1:1000,h:1}, minX:-100,maxX:100, plattor:[], ...extra };
  const s=new Spelare(b,{steg(){},broms(){},hopp(){},land(){},studs(){}});
  s.vem=vem; s.nyLuft=ny; s.nyStuds=s.nyLop=false; return s;
};
function arc(ny, vem, extra, start, release) {
  const s=player(ny,vem,extra); s.vx=KAN[vem].max; start(s);
  let top=s.y, ticks=0, upp=0; const x=s.x, y=s.y;
  do {
    if(release!==undefined && ticks===release)s.slapp();
    s.steg1(dt,1); top=Math.max(top,s.y); ticks++;
    if(s.vy>0)upp=ticks;
  } while(!s.mark && ticks<1200);
  assert.ok(s.mark,'must land');
  return {h:top-y,t:ticks*dt,x:s.x-x,upp:upp*dt};
}
const jump=s=>s.tryck();
const bounce=s=>{s.mark=false;s.studsa(16);};
const compare=(label,a,b)=>{
  console.log(label,JSON.stringify(a), '→',JSON.stringify(b), 'height %',((b.h/a.h-1)*100).toFixed(1), 'distance %',((b.x/a.x-1)*100).toFixed(1));
  assert.ok(b.h/a.h>=1.05 && b.h/a.h<=1.10,label+' height');
  assert.ok(b.x/a.x<=1.06,label+' distance');
  assert.ok(b.t>=a.t,label+' airtime');
};
for(const vem of Object.keys(KAN)) {
  for(const rytm of [false,true]) {
    const a=player(false,vem,{rytm}),b=player(true,vem,{rytm});
    for(let i=0;i<400;i++){a.steg1(dt,1);b.steg1(dt,1);assert.equal(a.vx,b.vx);assert.equal(a.x,b.x);}
    // Release before Luna starts gliding, but after a natural held ascent.
    const release=vem==='luna'?48:undefined;
    compare(vem+' held '+rytm,arc(false,vem,{rytm},jump,release),arc(true,vem,{rytm},jump,release));
    compare(vem+' tap '+rytm,arc(false,vem,{rytm},jump,6),arc(true,vem,{rytm},jump,6));
  }
}
compare('bounce',arc(false,'alma',{rytm:true},bounce),arc(true,'alma',{rytm:true},bounce));
for(const flags of [{rytm:true,spanst:SPANST},{rytm:true,takt:()=>[.5,.5]}]){
  assert.deepEqual(arc(false,'alma',flags,jump),arc(true,'alma',flags,jump));
  assert.deepEqual(arc(false,'alma',flags,bounce),arc(true,'alma',flags,bounce));
}
function aimed(ny, perfect,x){
  const s=player(ny,'alma',{rytm:true,nat:-5});s.mark=false;s.y=4;s.vy=2;s.vx=5;s.hoppat=true;
  s.sikte={n:{x,y:2}, mx:x,my:2,kort:0,kvar:1,perfekt:perfect,fart:11,t:0,u:0};
  s.steg1(dt,1);return s.vx;
}
for(const perfect of [false,true]){
  assert.equal(aimed(true,perfect,2),aimed(true,perfect,12),'manual horizontal control');
  assert.notEqual(aimed(false,perfect,2),aimed(false,perfect,12),'original applies help');
}
console.log('PASS: original running, airtime, protected physics, no horizontal target drift');
