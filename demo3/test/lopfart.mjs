import assert from 'node:assert/strict';
import { lopaccel } from '../src/lopfart.js';
import { spring, stil, avstamp, hejda, mjukaBakarmar, ix, ss } from '../src/poser.js';

for (const [A, max, acc] of [[true, 7.7, 53], [false, 7, 44]]) {
  const name = A ? 'Alma' : 'Luna';
  // Samma Euler-steg och farttak som spelaren, på plan mark.
  const tid = (fn, hz) => {
    let v = 0, frames = 0;
    while (v < max && frames < hz) {
      const nv = Math.min(max, v + fn(acc, v, max) / hz);
      assert.ok(nv > v && nv <= max);
      v = nv;
      frames++;
    }
    assert.equal(v, max);
    return frames / hz;
  };
  assert.ok(lopaccel(acc, 0, max) < acc);
  assert.equal(lopaccel(acc, max * .7, max), acc);
  for (const hz of [60, 120, 240]) {
    const original = tid(a => a, hz), ny = tid(lopaccel, hz);
    assert.ok(ny > original && ny < original + .09);
    console.log(name, hz + 'Hz', '0→max', original.toFixed(3), '→', ny.toFixed(3), 's');
  }
  let bak = 0, bakNy = 0, rak = 0, rakNy = 0;
  // Hela ursprungliga cykeln, gång/löpning/sprint/avstamp, båda armarna.
  for (let i = 0; i < 240; i++) for (const n of [.2, .5, .8, 1, 1.24]) for (const tr of [0, .5, 1]) {
    const ph = i / 240, g = ss(.1,.95,n), full = ss(.55,1,n);
    const o = stil(A, spring(A, ph, g), ph, full, Math.max(0,Math.min(1,(n - 1)/.22)), full);
    avstamp(o, tr); hejda(o, .2);
    const ny = mjukaBakarmar(o.slice());
    const changed = new Set();
    for (const q of ['L','R']) {
      const z = ix['a'+q+'z'], x = ix['a'+q+'x'], y = ix['a'+q+'y'];
      if (o[z] >= -.22) for (const k of [x,y,z]) assert.equal(ny[k], o[k]);
      else {
        for (const k of [x,y,z]) changed.add(k);
        assert.ok(ny[z] >= o[z] && ny[z] < 0);
        const r = p => Math.hypot(p[x],p[y],p[z]);
        assert.ok(r(ny) <= r(o) + 1e-6);
        rak = Math.max(rak,r(o)); rakNy = Math.max(rakNy,r(ny));
      }
      bak = Math.max(bak,-o[z]); bakNy = Math.max(bakNy,-ny[z]);
    }
    for (let k=0;k<o.length;k++) if (!changed.has(k)) assert.equal(ny[k],o[k]);
  }
  assert.ok(bakNy < bak * .9);
  console.log(name, 'bakre hand', bak.toFixed(3), '→', bakNy.toFixed(3), 'armlängder; räckvidd', rak.toFixed(3), '→', rakNy.toFixed(3));
}

// Controller integration: use the real Spelare with only browser audio stubbed.
const { build } = await import('esbuild');
const result = await build({
  stdin: { contents: "export { Spelare, KAN } from './spelare.js'; export { feelPreset, FEEL } from './feel.js';", resolveDir: new URL('../src/', import.meta.url).pathname },
  bundle: true, format: 'esm', platform: 'node', target: 'es2022', write: false,
  plugins: [{ name: 'stub-audio', setup(b) {
    b.onResolve({ filter: /^\.\/ljud\.js$/ }, () => ({ path: 'audio', namespace: 'stub' }));
    b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const ljud = {};' }));
  } }]
});
const { Spelare, KAN, feelPreset, FEEL } = await import('data:text/javascript;base64,' + Buffer.from(result.outputFiles[0].contents).toString('base64'));
feelPreset('tidigare');
const dt = 1 / 60;
for (const [vem, K] of Object.entries(KAN)) {
  const player = (extra = {}) => {
    const b = { mark: () => 0, tunnel: { x0: 999, x1: 1000, h: 1 }, minX: -100, maxX: 100, plattor: [], ...extra };
    const s = new Spelare(b, { steg() {}, broms() {}, hopp() {}, land() {} }); s.vem = vem; return s;
  };
  const approx = (x,y) => assert.ok(Math.abs(x-y) < 1e-8, x + ' != ' + y);
  for (const dir of [-1,1]) {
    const s = player(); let v = 0;
    for (let i=0; i<20; i++) {
      v = Math.min(K.max, v + lopaccel(K.acc*1.10,v,K.max)*dt);
      s.steg1(dt,dir); approx(s.vx,dir*v);
    }
    s.steg1(dt,0); approx(s.vx,dir*(K.max-38*dt));
  }
  const kort = player(); kort.p = { x0: 0, x1: 2, yAt: () => 0 };
  kort.steg1(dt,1); approx(kort.vx,K.acc*dt);
  const is = player({ halt: () => true }); is.steg1(dt,1); approx(is.vx,K.acc*dt);
  const luft = player(); luft.mark = false; luft.y = 5; luft.steg1(dt,1); approx(luft.vx,K.luft*1.10*dt);
  const vand = player(); vand.vx = K.max; vand.steg1(dt,-1); approx(vand.vx,K.max-K.acc*1.10*1.65*dt);
  const skyddad = player(); skyddad.mark = false; skyddad.y = 5; skyddad.kastad = true; skyddad.steg1(dt,1); approx(skyddad.vx,K.luft*dt);
  approx(player().buffert,.176); approx(player({rytm:true}).buffert,.242);
  // Standardhopp har kvar avstampet. Endast uppvägen efter tidigt släpp blir mjukare.
  for (const rytm of [false,true]) {
    const kort = player({rytm}), hall = player({rytm});
    kort.tryck(); hall.tryck(); kort.steg1(dt,0); hall.steg1(dt,0);
    approx(kort.vy,hall.vy); kort.slapp();
    const innan=kort.vy; kort.steg1(dt,0); hall.steg1(dt,0);
    approx(innan-kort.vy, (rytm ? 29.5*1.5 : 29.5*2.15)*.9*dt);
    approx(innan-hall.vy, (rytm ? 24.5 : 29.5)*dt);
  }
  for(const hz of [60,120]) {
    let v=0,steps=0; while(v<K.max){v=Math.min(K.max,v+lopaccel(K.acc,v,K.max)/hz);steps++;}
    const fore=steps/hz; const s=player();
    steps=0;while(s.vx<K.max && steps<hz){s.steg1(1/hz,1);steps++}
    assert.equal(s.vx,K.max);assert.ok(steps/hz <= fore);
    console.log(vem,hz+'Hz', 'tid till max föregående → ny:',fore.toFixed(3),'→',(steps/hz).toFixed(3));
  }
  console.log('PASS',vem,'real controller: both directions, brake, narrow platform, ice, air and reversal');
}

// Feel presets change normal motion only. Wall launches have a finite airtime budget.
const player = (extra = {}) => {
  const b={mark:()=>0,tunnel:{x0:999,x1:1000,h:1},minX:-100,maxX:100,plattor:[],...extra};
  return new Spelare(b,{steg(){},broms(){},hopp(){},land(){},vaggstuds(){this.wall=(this.wall||0)+1}});
};
const d=1/120;
const ordinary=(preset,rytm,hold) => {
  feelPreset(preset);const s=player({rytm});s.tryck();s.steg1(d,0);
  if(!hold)s.slapp();let t=d,h=s.y;
  while(!s.mark && t<3){s.steg1(d,0);h=Math.max(h,s.y);t+=d;}
  assert.ok(s.mark); return {t,h};
};
for(const rytm of [false,true])for(const hold of [false,true]){
  const old=ordinary('tidigare',rytm,hold), now=ordinary('latt',rytm,hold);
  assert.ok(now.t>old.t&&now.h>old.h);
  console.log('Free jump',rytm?'rhythm':'normal',hold?'held':'tap',old.t.toFixed(3),'→',now.t.toFixed(3),'s, apex',old.h.toFixed(2),'→',now.h.toFixed(2));
}
const special=preset=>{
  feelPreset(preset);const s=player({rytm:true});s.vem='luna';s.mark=false;s.y=4;s.vy=2;
  assert.ok(s.egen());let top=s.y,t=0;while(!s.mark&&t<3){s.steg1(d,0);t+=d;top=Math.max(top,s.y);}
  return {top,t};
};
const prev=special('tidigare'), next=special('latt');assert.ok(next.top>prev.top && next.t>prev.t);
console.log('Luna special',prev.t.toFixed(3),'→',next.t.toFixed(3),'s; apex',prev.top.toFixed(2),'→',next.top.toFixed(2));
const collision=(marked,press)=>{
  const w={x0:4,x1:5,y:8,studsVagg:marked};const s=player({vaggar:[w]});Object.assign(s,{x:3.74,y:3,vx:5,vy:0,mark:false,hoppat:true});
  if(press)s.tryck();s.steg1(d,1);return {s,w};
};
feelPreset('latt');
for(const [marked,press] of [[false,true],[true,false]]){const {s}=collision(marked,press);assert.equal(s.vx,0);}
const {s,w}=collision(true,true);assert.ok(s.vx<0&&s.vy>=11.5&&s.trickT>0);
assert.ok(s.vaggStudsad);s.buf=.2;assert.equal(s.vaggStudsa(w,-1),false);
feelPreset('rapp');const brake=player();brake.vx=7.7;brake.steg1(d,0);assert.ok(Math.abs(brake.vx-(7.7-38*1.3*d))<1e-8);
feelPreset('tidigare');const ordinaryOld=player({rytm:true});ordinaryOld.mark=false;ordinaryOld.hoppat=true;ordinaryOld.hall=true;ordinaryOld.sikte={perfekt:true};assert.equal(ordinaryOld.friGrav(),null);
console.log('PASS gated wall bounce, no repeat boost, light and snappy presets, perfect-bounce gravity isolation');

// Quick Flow: same run curve, half the previous rise/tap/special adjustments,
// and a gradual faster drop after a high peak (not on authored perfect arcs).
for (const rytm of [false,true])for(const hold of [false,true]){
  const old=ordinary('latt',rytm,hold), now=ordinary('flow',rytm,hold);
  assert.ok(now.t<old.t && now.h<old.h);
  console.log('Quick Flow',rytm?'rhythm':'normal',hold?'held':'tap',old.t.toFixed(3),'→',now.t.toFixed(3),'s, apex',old.h.toFixed(2),'→',now.h.toFixed(2));
}
const fastSpecial=special('flow');
assert.ok(fastSpecial.t < next.t && fastSpecial.t >= prev.t && fastSpecial.top > prev.top);
console.log('Quick Flow Luna special',next.t.toFixed(3),'→',fastSpecial.t.toFixed(3),'s; apex',next.top.toFixed(2),'→',fastSpecial.top.toFixed(2));
const bounce=(preset,perfect=false)=>{
  feelPreset(preset);
  const s=player({rytm:true});
  if(perfect)Object.assign(s,{mark:false,hoppat:true,y:0,vy:16,hall:true,hoppY:0,sikte:{perfekt:true,n:{},t:0,T:1,my:0,mx:100,kort:0}});
  else{s.mark=false;s.studsa(16);}
  let time=0,top=0,peakT=0;
  while(!s.mark&&time<3){s.steg1(d,0);time+=d;if(s.y>top){top=s.y;peakT=time;}}
  assert.ok(s.mark);
  return {time,top,drop:time-peakT};
};
const b0=bounce('latt'), b1=bounce('flow');
assert.ok(Math.abs(b0.top-b1.top)<1e-8 && b1.drop<b0.drop);
console.log('Untimed high bounce',b0.time.toFixed(3),'→',b1.time.toFixed(3),'s; descent',b0.drop.toFixed(3),'→',b1.drop.toFixed(3),'s; same apex',b1.top.toFixed(2));
const p0=bounce('latt',true),p1=bounce('flow',true);assert.deepEqual(p0,p1);
console.log('PASS perfect high bounce identical:',p1.time.toFixed(3),'s');
const run=preset=>{feelPreset(preset);const s=player(), speeds=[];for(let i=0;i<60;i++){s.steg1(d,1);speeds.push(s.vx)}return speeds};
assert.deepEqual(run('latt'),run('flow'));
console.log('PASS identical acceleration and maximum run speed');
