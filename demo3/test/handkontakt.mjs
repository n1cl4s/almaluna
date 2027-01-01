// Hand contact on the actual character rigs: check shared wrists, speed release, and reachability.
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
const r=await build({stdin:{contents:"export * as T from 'three'; export { Spelare, KAN } from './spelare.js'; export { handkontakt } from './handkontakt.js'; export {spring,stil,ix} from './poser.js'; export { systrar } from './systrar.js'; export { Flicka } from './flicka.js'; export { laddaFigurer } from './figurdata.js'; export { figurMaterial } from './figurmaterial.js'; export { K, lana } from './kvalitet.js';",resolveDir:new URL('../src/',import.meta.url).pathname},bundle:true,format:'esm',platform:'node',write:false,loader:{'.bin':'binary'}});
const {T,Spelare,KAN,handkontakt,spring,stil,ix,systrar,Flicka,laddaFigurer,figurMaterial,K,lana}=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64')).catch(e=>{console.error(e.message);process.exit(1)});
const scen=new T.Scene(), data=laddaFigurer(), dt=1/60;
const FL={alma:new Flicka('alma',data.alma,scen),luna:new Flicka('luna',data.luna,scen)};
const S={x:0,y:0,mark:true,vx:1.6,dir:1,vem:'alma',dod:0,topp:0,kedja:0};
const F={x:-.74,y:0,mark:true,vx:1.6,dir:1};
const c={S,foljare:'luna',folj:F,inp:1,spelar:true,klar:-1,borta:false,golv:()=>0,lugn:true,oro:0,hemlig:null,bana:{},gras:false};
const SY=systrar({scen,FL,ljud:{},P:{gnistor:nop,ring:nop,ny:nop}});
let time=0, contacts=0, gap=Infinity, maxGap=0, paired=0;
function frame(distance=.74){
  time+=dt;S.x+=S.vx*dt;F.x=S.x-distance;
  SY.steg(dt,time,c);
  let states={};
  for(const [q,p] of [['alma',S],['luna',F]]){
    const f=FL[q];f.pos.set(p.x,p.y,q==='alma'?.12:-.12);
    const st=states[q]={mark:true,vx:Math.abs(p.vx),vy:0,dir:1,max:KAN[q].max,skala:1.2,...SY.av[q]};
    f.uppdatera(dt,st);
  }
  const a=states.alma.hand,b=states.luna.hand;
  assert.equal(!!a,!!b,'hand-holding only engages both arms');
  if (a&&b) {paired++; assert.equal(a.p,b.p);}
  if(a?.k>.95&&b?.k>.95){
    const wrist=(q,h)=>new T.Vector3().setFromMatrixPosition(FL[q].bones[FL[q].B['hand'+h.sida]].matrixWorld);
    const d=wrist('alma',a).distanceTo(wrist('luna',b));gap=Math.min(gap,d);maxGap=Math.max(maxGap,d);contacts++;
  }
}
for(let i=0;i<120;i++)frame();
assert.ok(contacts>20,'a steady shared contact is possible');
assert.ok(maxGap<.15,'the actual wrist positions meet within 15 cm');
console.log('PASS actual rigs: full contact frames',contacts,'min/max wrist gap',gap.toFixed(3),maxGap.toFixed(3));
S.vx=F.vx=8;
for(let i=0;i<60;i++){frame();assert.ok(!SY.av.alma.hand&&!SY.av.luna.hand,'no hand-reaching at full speed');}
S.vx=F.vx=1.6;
for(let i=0;i<60;i++){frame(3);assert.ok(!SY.av.alma.hand&&!SY.av.luna.hand,'unreachable pair does not reach');}
for(const A of [true,false]){
  for(let i=0;i<120;i++){
    const ph=i/120,o=stil(A,spring(A,ph,1),ph,1);
    const z=o[ix.aLz]-o[ix.aRz];
    for(const q of ['L','R']){
      const [x,y,z]=['x','y','z'].map(k=>o[ix['a'+q+k]]);
      assert.ok(Math.abs(x)<.40,'compact lateral swing');
      assert.ok(Math.hypot(x,y,z)<.97,'arm target does not lock at full extension');
    }
    const half=stil(A,spring(A,ph+.5,1),ph+.5,1);
    assert.ok(Math.abs(z+half[ix.aLz]-half[ix.aRz])<.10,'opposed arm cycles');
  }
}
console.log('PASS sprint hand release, unreachable pair, reciprocal compact arm cycle');

// A normal cheer must never replace the follower's running or jumping pose.
// Use the actual rigs and compare every limb channel against an uncheered twin.
for (const q of ['alma','luna']) {
  const ordinary=new Flicka(q,data[q],scen), cheering=new Flicka(q,data[q],scen);
  ordinary.t=cheering.t=0;
  let t=0, largestNod=0, maxSmile=0;
  const limbs=Object.keys(ix).filter(k=>/^(f[LR]|a[LR]|e[LR]|k[LR]|w[LR]|cu[LR])/.test(k));
  for (const [speed,ground,vy] of [[1.6,true,0],[KAN[q].max,true,0],[KAN[q].max,false,6],[KAN[q].max,false,-5],[KAN[q].max,true,0]]) {
    for(let i=0;i<36;i++){
      t+=dt;
      const s={mark:ground,vx:speed,vy,dir:1,max:KAN[q].max,skala:1.2};
      for(const f of [ordinary,cheering]) f.pos.x+=speed*dt;
      ordinary.uppdatera(dt,s);
      cheering.uppdatera(dt,{...s,heja:.9-i*dt});
      assert.ok(Math.abs(ordinary.ph-cheering.ph)<1e-8,'cheering keeps the gait clock advancing');
      for(const key of limbs) assert.ok(Math.abs(ordinary.cur[ix[key]]-cheering.cur[ix[key]])<1e-7,'cheering preserves '+q+' '+key);
      if(ground)largestNod=Math.max(largestNod,Math.abs(ordinary.cur[ix.hdp]-cheering.cur[ix.hdp]));
      maxSmile=Math.max(maxSmile,cheering.le-ordinary.le);
    }
  }
  assert.ok(largestNod>.02,'moving cheer has a visible head gesture');
  assert.ok(maxSmile>.1,'moving cheer retains the smile');
  // Standing still still allows the old full-body celebration.
  const s={mark:true,vx:0,vy:0,dir:1,max:KAN[q].max};
  for(let i=0;i<30;i++){ordinary.uppdatera(dt,{...s,jubel:true});cheering.uppdatera(dt,{...s,heja:.8});}
  for(const key of limbs)assert.ok(Math.abs(ordinary.cur[ix[key]]-cheering.cur[ix[key]])<.002,'stationary cheer keeps the original pose');
  console.log('PASS',q,'walking, sprinting, airborne and idle cheer; gait and arm swing unchanged in motion');
}

// Exercise the real rigs through running, reversing, takeoff on alternating
// stride phases, descent and immediate running landings at 30/60/120 fps.
for(const q of ['alma','luna'])for(const fps of [30,60,120]){
  const f=new Flicka(q,data[q],scen), step=1/fps, max=KAN[q].max;
  let previous, peak=0, jumps=0, lands=0;
  const frame=(vx,dir,mark,vy=0,landGap)=>{
    const s={vx,dir,mark,vy,max,skala:1.2,landGap};
    const copy={...s};
    f.pos.x+=vx*dir*step;
    f.uppdatera(step,s);
    assert.deepEqual(s,copy,'animation cannot mutate the movement input');
    assert.ok(f.cur.every(Number.isFinite)&&Number.isFinite(f.yaw)&&Number.isFinite(f.lut));
    assert.ok(f.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)));
    if(previous) peak=Math.max(peak,Math.abs(f.yaw-previous));
    previous=f.yaw;
    if(f.motion.launch)jumps++;
    if(f.motion.land)lands++;
  };
  for(let i=0;i<fps;i++)frame(max*i/fps,1,true);
  for(let j=0;j<2;j++){
    const dir=j?-1:1;
    for(let i=0;i<Math.ceil(fps*.4);i++)frame(max,dir,true);
    f.hopp(true);
    for(let i=0;i<Math.ceil(fps*.65);i++)frame(max,dir,false,8-16*i/Math.ceil(fps*.65),Math.max(0, 4*(1-i/Math.ceil(fps*.65))));
    f.landa(9);
    for(let i=0;i<Math.ceil(fps*.4);i++)frame(max,dir,true);
  }
  assert.equal(jumps,2);assert.equal(lands,2);
  assert.ok(peak<1.1,'no instantaneous whole-body turn');
  console.log('PASS transitions',q,fps+'fps');
}

// Generate every new character shader variant against Three's real shader templates.
const level = K.niva;
for(const quality of ['full','latt']) {
  lana(quality);
  for(const q of ['alma','luna'])for(const hair of [false,true]){
    const material=figurMaterial(q,data[q],FL[q],hair);
    const lib=quality==='full'?T.ShaderLib.physical:T.ShaderLib.standard;
    const shader={uniforms:{...lib.uniforms},vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader};
    material.onBeforeCompile(shader);
    assert.ok(shader.fragmentShader.includes(hair?'fiberAA':'cheekPlane'));
    assert.ok(!shader.fragmentShader.includes('${'),'all shader templates expanded');
    assert.ok(shader.fragmentShader.includes('roughnessFactor = glansF'));
    material.dispose();
  }
}
lana(level);
console.log('PASS Three.js shader construction for both characters, full/lite, hair/body');

// A quiet shared smile and glance change only the face/head, never limb poses.
for(const q of ['alma','luna']) {
  const plain=new Flicka(q,data[q],scen), social=new Flicka(q,data[q],scen);
  plain.t=social.t=0;
  const state={mark:true,vx:0,vy:0,dir:1,max:KAN[q].max,skala:1.2};
  for(let i=0;i<60;i++) {
    plain.uppdatera(dt,state);social.uppdatera(dt,{...state,blick:[q==='alma'?-.8:.8,q==='alma'?-.15:.15],socialSmile:.6});
    assert.ok(plain.cur.every((v,j)=>Math.abs(v-social.cur[j])<1e-7),'social face does not replace idle pose');
  }
  assert.ok(social.le>plain.le+.15 && social.le<1.4);
  assert.ok(social.look[0]*(q==='alma'?-1:1)>.55);
  for(let i=0;i<60;i++)social.uppdatera(dt,{...state,vx:KAN[q].max});
  assert.ok(Math.abs(social.look[0])<.3,'returns gaze to running direction');
  console.log('PASS actual rig subtle social expression',q);
}
