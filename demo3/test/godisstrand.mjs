// A/B check: node test/godisstrand.mjs [--previous]
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as T from 'three';
const oldMaterial=process.argv.includes('--old-material');
const oldMax=process.argv.includes('--old-max');
const oldDepth=process.argv.includes('--old-depth');
const oldPop=process.argv.includes('--old-pop');
const oldTroll=process.argv.includes('--old-troll');
const previous=process.argv.includes('--previous'), oldColor=process.argv.includes('--old-color'), oldPastel=process.argv.includes('--old-pastel'), oldStrength=process.argv.includes('--old-strength'), light=process.argv.includes('--light');
const nop=()=>{}, gradient={addColorStop:nop};
const ctx=new Proxy({}, {get:(o,k)=>k in o?o[k]:k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:k==='measureText'?()=>({width:100}):nop});
globalThis.window=globalThis;globalThis.addEventListener=nop;globalThis.matchMedia=()=>({matches:false,addEventListener:nop});
globalThis.document={createElement:()=>({getContext:()=>ctx}),createElementNS:()=>({}),getElementById:()=>null};
globalThis.localStorage={getItem:()=>null}; globalThis.sessionStorage={getItem:()=>null};
globalThis.location={search:'?film='+(light?'latt':'full')+(previous?'&shore=previous':'')+(oldColor?'&candy=previous':'')+(oldPastel?'&pastel=previous':'')+(oldStrength?'&color=previous':'')+(oldTroll?'&troll=previous':'')+(oldPop?'&dalpop=previous':'')+(oldDepth?'&daldjup=previous':'')+(oldMax?'&dalstyrka=previous':'')+(oldMaterial?'&dalmaterial=previous':''),hash:'#godis'};
const {godisdalen}=await import('../src/godis.js');
const {GODIS_STRAND,GODIS_LJUS,GODIS_PASTELL_ANDEL,GODIS_KULOR,GODIS_TROLL,GODIS_POP,GODIS_POP_DJUP,GODIS_MAX,DAL_LEK,dalGodisFarg,dalKulor,godisPastell}=await import('../src/miljostil.js');
const {HIMMEL}=await import('../src/godismaterial.js');
assert.equal(GODIS_STRAND,!previous);assert.equal(GODIS_LJUS,!previous&&!oldColor);
assert.equal(GODIS_PASTELL_ANDEL,!previous&&!oldColor&&!oldPastel?.30:0);
assert.equal(godisPastell("#000000","#ffffff"), GODIS_PASTELL_ANDEL?"#4d4d4d":"#000000");
assert.equal(GODIS_KULOR,!!GODIS_PASTELL_ANDEL&&!oldStrength);
assert.equal(GODIS_TROLL,GODIS_KULOR&&!oldTroll);
assert.equal(GODIS_POP,GODIS_TROLL&&!oldPop);
assert.equal(GODIS_POP_DJUP,GODIS_POP&&!oldDepth);
assert.equal(GODIS_MAX,GODIS_POP_DJUP&&!oldMax);
assert.equal(DAL_LEK,GODIS_MAX&&!oldMaterial);
assert.equal(dalKulor('#34106a'),'#34106a');
assert.equal(dalGodisFarg('#f5486e'),GODIS_MAX?'#b81938':'#f5486e');
assert.equal(dalGodisFarg('#a9d640'),GODIS_MAX?'#398e2b':'#a9d640');
assert.equal(dalGodisFarg('#ff5a96'),GODIS_MAX?'#bd172d':'#ff5a96');
assert.equal(dalGodisFarg('#ffc21a'),GODIS_MAX?'#e3a500':'#ffc21a');
assert.equal(dalKulor('#ff3a5a'),'#ff3a5a');
assert.equal(dalKulor('#ff4a7e'),GODIS_MAX?'#ff35ac':GODIS_POP?'#ff58b5':GODIS_TROLL?'#ff3199':'#ff4a7e');
const scene=new T.Scene(), b=godisdalen(scene), surfaces=[], water=[], pebbles=[], relief=[];
scene.traverse(o=>{if(o.name==='godis-strand-socker')surfaces.push(o);if(o.name==='godis-vatten')water.push(o);if(o.name==='godis-strand-linser')pebbles.push(o);if(o.name.startsWith('godis-relief-'))relief.push(o);});
assert.equal(surfaces.length,previous?0:4);
if(DAL_LEK){
  assert.ok(relief.length>10&&relief.length<40);
  assert.deepEqual(new Set(relief.map(o=>o.name)),new Set(['godis-relief-gele','godis-relief-skum']));
  let vertices=0;
  for(const o of relief){
    const g=o.geometry;g.computeBoundingBox();const {min,max}=g.boundingBox;
    assert.ok(max.z<-10,'all relief stays far behind the playable plane');
    assert.ok(max.y>1.5&&max.y<8);
    assert.ok(g.attributes.normal.array.every(Number.isFinite));
    assert.ok(g.attributes.color.array.every(Number.isFinite));
    assert.ok(new Set(g.attributes.color.array).size>100);
    vertices+=g.attributes.position.count;
  }
  assert.ok(vertices<110000,'bounded decorative geometry');
}else assert.equal(relief.length,0);
assert.equal(water.length,previous?0:1);
if(!previous){
  assert.ok(pebbles.length>0);
  assert.equal(water[0].position.y,-.94);
  assert.match(water[0].material.fragmentShader,/float fres=/);
  for(const o of surfaces){
    o.geometry.computeBoundingBox();const {min,max}=o.geometry.boundingBox;
    assert.ok(min.y>=-1.081&&Math.abs(max.y)<1e-5);
    assert.ok(o.geometry.attributes.normal.array.every(Number.isFinite));
    assert.equal(o.material.roughness,.80);
    const s={uniforms:{...T.ShaderLib.standard.uniforms},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};
    o.material.onBeforeCompile(s);
    assert.match(s.fragmentShader,/vStrand/);assert.match(s.fragmentShader,/dFdx\(q\)/);
  }
  assert.equal(HIMMEL.godis.topp,oldColor?'#233d9e':GODIS_MAX?'#ffe1ef':GODIS_POP_DJUP?'#a34af0':GODIS_POP?'#bb73ff':GODIS_TROLL?'#2448c9':'#3454b8');
  const {TEMAN}=await import('../src/teman.js');
  assert.equal(TEMAN.godis.film.natt,oldColor?.39:GODIS_POP?0:GODIS_TROLL?.045:.17);
  if(GODIS_POP){
    assert.equal(TEMAN.godis.film.luft.styrka,0);
    assert.equal(TEMAN.godis.film.bak.styrka,0);
    if(GODIS_POP_DJUP){assert.equal(TEMAN.godis.film.grade.kurva,DAL_LEK?.53:GODIS_MAX?.58:.54);assert.equal(TEMAN.godis.film.regi.styrka,DAL_LEK?.18:GODIS_MAX?.30:.32);}
    assert.equal(HIMMEL.godis.hor,GODIS_MAX?'#fff1f6':'#ffb3c9');
    assert.equal(godisPastell('#567bc2','#c3a9de'),GODIS_MAX?'#cf43f3':GODIS_POP_DJUP?'#c27aee':'#cf86f5');
    assert.equal(godisPastell('#29d3bb','#a3ded0'),GODIS_MAX?'#00e4bd':'#34ebd4');
    assert.match(water[0].material.fragmentShader,/smoothstep\(39\.,92\.,d\)\*\.35/);
  }
if(GODIS_KULOR)assert.equal(TEMAN.godis.film.grade.matning,DAL_LEK?1.26:GODIS_MAX?1.50:GODIS_POP?1.16:GODIS_TROLL?1.10:1);
}
assert.equal(b.mark(30),0);assert.equal(b.mark(70),-4);
for(const [a,c] of [[57,85],[116,164],[206,246]])assert.ok(b.plattor.some(p=>Math.abs(p.x0-(a-.1))<.001&&Math.abs(p.x1-(c+.1))<.001&&p.y0===-.9&&p.studs===13.8));
const physics={mark:Array.from({length:415},(_,i)=>b.mark(i)),plattor:b.plattor.map(p=>[p.x0,p.x1,p.y0,p.typ,p.studs,p.mjuk,p.godisNat,p.godisKast]),stars:b.stjarnor,hot:b.hot.map(h=>[h.a,h.b,h.r,h.vx,h.typ]),rutt:b.studsvag.map(n=>[n.x,n.y]),hiss:b.hiss.map(h=>h.n.x)};
console.log(createHash('sha256').update(JSON.stringify(physics)).digest('hex'));
