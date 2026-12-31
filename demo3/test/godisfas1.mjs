import assert from 'node:assert/strict';
import { build } from 'esbuild';
// Real player controller; audio is stubbed just as in originalluft.mjs.
const r = await build({ stdin: { contents: "export { Spelare } from './spelare.js'; export { SPANST } from './studsvag.js';", resolveDir: new URL('../src/', import.meta.url).pathname }, bundle: true, format: 'esm', platform: 'node', write: false, plugins: [{ name: 'stub-audio', setup(b) { b.onResolve({ filter: /^\.\/ljud\.js$/ }, () => ({ path: 'audio', namespace: 'stub' })); b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const ljud = {};' })); } }] });
const { Spelare, SPANST } = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].contents).toString('base64'));
const dt = 1/120;
const friktion = x => x >= 5 && x <= 13 ? .32 : 1;
function player(vem, extra = {}) {
  const b = { mark: () => 0, tunnel: { x0: 999, x1: 1000, h: 1 }, minX: -100, maxX: 414, plattor: [], rytm: true, spanst: SPANST, ...extra };
  const h = new Proxy({ dt }, { get: (t, k) => t[k] ?? (() => {}) });
  const s = new Spelare(b, h); s.vem = vem; return s;
}
function coast(vem, x, local) {
  const s = player(vem, local ? { godisFriktion: friktion } : {});
  s.x = x; s.vx = 6;
  for (let i=0; i<24; i++) s.steg1(dt, 0);
  return [s.x-x,s.vx];
}
function pad(mjuk, godisKast) {
  const p = { x0: 388.8, x1: 391.2, y0: 1.15, typ: 'studs', studs: 11.6, dip: 0, dv: 0, mjuk, godisKast };
  p.yAt = () => p.y0-p.dip; return p;
}
function bounce(vem, p, vx=4, forcePerfect=false) {
  const s=player(vem,{plattor:[p]}); Object.assign(s,{x:390,y:1.15,vx,vy:-12,mark:false,dir:vx<0?-1:1});
  s.landa(p,1.15); const depth=s.kontakt.djup; assert.ok(depth>0);
  // A perfect target must take precedence over a local horizontal impulse.
  if(forcePerfect) s.studsa=function(){this.sikte={perfekt:true};this.vy=11;};
  for(let i=0;i<60&&s.kontakt;i++) s.fjadra(dt);
  assert.equal(s.kontakt,null); assert.ok(s.vy>0); assert.ok(!s.las);
  return {s,depth};
}
for(const vem of ['alma','luna']){
  const plain=coast(vem,8,false), chocolate=coast(vem,8,true);
  assert.ok(chocolate[0]>plain[0]&&chocolate[1]>plain[1]);
  assert.deepEqual(coast(vem,20,true),coast(vem,20,false),'no effect outside material');
  const reverse=player(vem,{godisFriktion:friktion});reverse.x=8;reverse.vx=6;
  for(let i=0;i<40;i++)reverse.steg1(dt,-1);
  assert.ok(reverse.vx<0,'can reverse on chocolate');
  const regular=bounce(vem,pad(1)), jelly=bounce(vem,pad(1.45));
  assert.ok(jelly.depth>regular.depth); assert.equal(jelly.s.vy,regular.s.vy);
  const gum=bounce(vem,pad(1.55,9));
  assert.equal(gum.s.vx,9);assert.equal(gum.s.vy,regular.s.vy);
  assert.equal(bounce(vem,pad(1.55,9),-4).s.vx,-9);
  assert.equal(bounce(vem,pad(1.55,9),4,true).s.vx,4);
  const walk=player(vem,{plattor:[pad(1.55,9)]});walk.x=386;
  for(let i=0;i<120;i++)walk.steg1(dt,1);
  assert.ok(walk.x>391.2 && walk.mark,'ground route remains passable');
  console.log(vem, {plain, chocolate, jellyDepth:jelly.depth, regularDepth:regular.depth, launch:gum.s.vx});
}
console.log('PASS chocolate coasting/reversal/isolation; jelly compression; catapult directions, combo priority, optional ground route');
