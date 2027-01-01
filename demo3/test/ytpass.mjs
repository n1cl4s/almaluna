// Run: npx esbuild test/ytpass.mjs --bundle --platform=node --format=esm --target=node20 --loader:.bin=binary --outfile=/tmp/ytpass.mjs && node /tmp/ytpass.mjs [--previous|--light]
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as T from 'three';
const previous=process.argv.includes('--previous'), light=process.argv.includes('--light');
const nop=()=>{}, gradient={addColorStop:nop};
const ctx=new Proxy({}, {get:(o,k)=>k in o?o[k]:k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:k==='measureText'?()=>({width:100}):nop});
globalThis.window=globalThis;globalThis.addEventListener=nop;globalThis.matchMedia=()=>({matches:false,addEventListener:nop});
globalThis.document={createElement:()=>({getContext:()=>ctx}),createElementNS:()=>({}),getElementById:()=>null};
globalThis.localStorage={getItem:()=>null}; globalThis.sessionStorage={getItem:()=>null};
globalThis.location={search:'?film='+(light?'latt':'full')+(previous?'&surface=previous':''),hash:'#godis'};
const {NY_YTA,NY_DJUP,ytaProfil,detaljProfil}=await import('../src/miljostil.js');
const {TEMAN}=await import('../src/teman.js');
const {lovMaterial,sakMaterial,markMaterial}=await import('../src/bygge.js');
const {Varld}=await import('../src/delar.js');
const {kuliss}=await import('../src/godismaterial.js');
const {godisdalen}=await import('../src/godis.js');
const {chokladfabriken}=await import('../src/choklad.js');
const {glassberget}=await import('../src/glass.js');
const {glassmalt}=await import('../src/glassmalt.js');
const {sockervaddsmolnen}=await import('../src/sockervadd.js');
const {bakverken}=await import('../src/bakverk.js');
const {godisorkestern}=await import('../src/orkester.js');
const lib=T.ShaderLib.standard, compile=m=>{const s={uniforms:{...lib.uniforms},vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader};m.onBeforeCompile(s);return s;};
assert.equal(NY_YTA,!previous);assert.equal(NY_DJUP,true);
for(const id of ['mansjo','mansjois','choklad'])assert.equal(ytaProfil(id),0,id);
for(const id of ['skolgard','cykel','godis','lysskog','skuggstad','bakverk']){
 const t=TEMAN[id],dp=ytaProfil(id);assert.equal(t.yta||0,dp);assert.equal(!!dp,!previous,id);
 const s=compile(lovMaterial({},dp));
 assert.equal(s.fragmentShader.includes('bladq='),!previous&&!light,id);
 assert.equal(s.vertexShader.includes('vBladYta=position'),!previous&&!light,id);
}
const mat=new Varld(new T.Scene(),TEMAN.godis,{inne:true,land:[[0,0],[1,0]],har:false});
assert.equal(compile(mat.sm).fragmentShader.includes('finyta(pq)'),!previous&&!light);
const backdrop=kuliss('godis',-28,{},nop);
assert.equal(backdrop.material.fragmentShader.includes('float form=clamp'),!previous&&!light);
assert.equal(backdrop.material.fragmentShader.includes('float gain=mix(.91'),!previous);
const stages=[['godis',godisdalen,'vec3 sugar='],['choklad',chokladfabriken,null],['glass',glassberget,'vec2 frostQ='],['glassmalt',glassmalt,'vec2 frostQ='],['sockervadd',sockervaddsmolnen,'vec2 silk='],['bakverk',bakverken,'vec2 weave='],['orkester',godisorkestern,null]];
for(const [id,make,marker] of stages){
 const scene=new T.Scene(),b=make(scene),mat=new Set();let objects=0;
 scene.traverse(o=>{objects++;if(o.material?.isShaderMaterial||o.material?.isMeshStandardMaterial)mat.add(o.material);});
 let backdrop=false,found=false;
 for(const m of mat){
  if(m.isShaderMaterial){if(m.fragmentShader.includes('float gain=mix(.91'))backdrop=true;continue;}
  const key=m.customProgramCacheKey();if(!/^(gele|glasskula2|glassmalt|vadd|duk|chok)/.test(key))continue;
  const s=compile(m);
  if(marker&&s.fragmentShader.includes(marker))found=true;
  if(id==='choklad'&&key==='chok'){assert.equal(m.roughness,.68);assert.ok(m.clearcoat===undefined||m.clearcoat===.12);}
 }
 assert.equal(backdrop,!previous,id+' backdrop');if(marker)assert.equal(found,!previous,id+' material');
 const layout=JSON.stringify({objects,land:b.land,plattor:b.plattor.map(p=>[p.x0,p.x1,p.y,p.typ]),stars:b.stjarnor.map(s=>[s.x,s.y]),hot:b.hot?.map(h=>[h.x,h.y,h.typ])});
 console.log(id,createHash('sha256').update(layout).digest('hex'));
 scene.clear();
}
console.log('PASS surface variants, untouched water and chocolate sheen, candy materials and level layout');
