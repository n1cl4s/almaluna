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
  s.vem=vem; s.nyLuft=ny; s.nyStuds=s.nyLop=ny; return s;
};
const equal=(a,b,msg)=>assert.ok(Math.abs(a-b)<1e-8,msg+': '+a+' != '+b);
const previous=(vem,extra)=>{const s=player(true,vem,extra);s.nyStuds=s.nyLop=false;return s;};
for(const [vem,K] of Object.entries(KAN)){
  const a=previous(vem), b=player(true,vem);
  let frame=0;
  while(a.vx<K.max && frame++<120){ a.steg1(dt,1); b.steg1(dt,1); equal(a.vx,b.vx,'original start'); }
  assert.equal(a.vx,K.max); console.log(vem,'time to original maximum',frame*dt,'s');
  for(let i=0;i<600;i++){
    b.steg1(dt,1);
    assert.ok(b.vx<=K.max*1.05+1e-8);
  }
  equal(b.vx,K.max*1.05,'5% speed bonus');
  assert.equal(b.sprint,1);
  // Release, stop, restart: no retained sprint bonus, no new acceleration delay.
  for(let i=0;i<100;i++)b.steg1(dt,0);
  assert.equal(b.vx,0); assert.equal(b.sprint,0); assert.equal(b.lopMeter,0);
  const c=previous(vem);
  for(let i=0;i<frame;i++){b.steg1(dt,1);c.steg1(dt,1);equal(b.vx,c.vx,'restart');}
  // A short jump or a miss never counts as continuous ground running.
  const short=player(true,vem); short.p={x0:0,x1:2,yAt:()=>0};
  for(let i=0;i<12;i++)short.steg1(dt,1);
  assert.equal(short.lopMeter,0);
}
function bounce({newTune, chain=1, dy=0, timed=false, elastic=false, target=true, late=false, good=true, vem='alma', moving=false}){
  const node={x:8.35,y:dy,...(moving?{sikt:T=>[8.35+.15*T,dy]}:{})}, p={x0:2,x1:18,yAt:()=>dy};
  const b={rytm:true,mark:()=>-20, ...(target?{studsvag:[node],plattor:[p]}:{mark:()=>0}),...(timed?{takt:()=>[.24,.5]}:{}),...(elastic?{spanst:SPANST}:{})};
  const s=newTune?player(true,vem,b):previous(vem,b); s.x=.35;s.y=0;s.mark=false;s.vx=KAN[vem].max;
  s.kedja=s.topp=chain-1; s.slit[vem]=Math.min(1,(chain-1)*.1);
  if(good&&!late)s.tryck();
  s.studsa(13);s.hoppat=!!s.sikte?.perfekt;s.slapp();
  let ticks=0,top=0; const initialV=s.vy; let scale=s.komboGrav?.upp/s.g.upp||1, total=0;
  do {
    if(good&&late&&ticks===3){s.tryck(); }
    if(late&&ticks===4)s.slapp();
    s.steg1(dt,1);top=Math.max(top,s.y);ticks++;
    scale=Math.max(scale,s.komboGrav?.upp/s.g.upp||1);
    if(s.sikte?.perfekt)total=s.sikte.T;
  }while(!s.mark&&ticks<500);
  assert.ok(s.mark,'landed');
  assert.ok(!s.komboGrav,'reset on landing');
  return {top,t:ticks*dt,x:s.x-.35,v:initialV,scale,total};
}
for(const timed of [false,true])for(const elastic of [false,true])for(const dy of [-1,0,1.5]){
  let old=0, oldTop=0, freshTime=null, freshX=null;
  for(const chain of [1,3,6]){
    const conf={chain,dy,timed,elastic},a=bounce({...conf,newTune:false}),b=bounce({...conf,newTune:true});
    console.log('combo',JSON.stringify(conf), 'height',a.top.toFixed(2),'→',b.top.toFixed(2),'duration',a.t.toFixed(3),'→',b.t.toFixed(3),'scale',b.scale.toFixed(3));
    assert.ok(b.top>a.top,'increased bounce');
    assert.ok(b.scale>old,'progressive scaling');old=b.scale;
    assert.ok(b.top>oldTop,'each longer combo jumps higher on the same route');oldTop=b.top;
    if(chain===1){freshTime=a.t;freshX=a.x;}
    assert.ok(b.t<=freshTime+.035,'no longer than the fresh route');
    if(timed)assert.ok(Math.abs(b.t-a.t)<=.035,'beat preserved to within ~2 frames');
    assert.ok(b.x<=freshX+.65,'no long jumps beyond fresh route');
  }
}
for(const conf of [{target:false},{target:false,late:true},{timed:true,dy:1.5,late:true},{timed:true,moving:true,dy:1}]){
  const a=bounce({...conf,chain:6,newTune:false}),b=bounce({...conf,chain:6,newTune:true});
  console.log('special',conf,a,b);
  assert.ok(b.top>a.top&&b.scale>1,'combo progression');
  assert.ok(Math.abs(b.t-a.t)<.14,'preserve timing / remove fatigue');
}
for(const conf of [{target:false},{timed:true,dy:1}]){
  const a=bounce({...conf,chain:1,good:false,newTune:false}),b=bounce({...conf,chain:1,good:false,newTune:true});
  assert.deepEqual(a,b,'ordinary non-perfect bounce unchanged');
}
console.log('PASS: starts, stop/restart, max 5%, progressive perfect bounces and timing');
