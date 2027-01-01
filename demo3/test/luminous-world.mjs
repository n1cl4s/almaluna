// Exercise environment profiles, particle geometry and every film-pass shader
// with Three.js objects. No GPU is necessary for these structural checks.
import assert from 'node:assert/strict';
import * as T from 'three';
const original=process.argv.includes('--original'), light=process.argv.includes('--light'), previous=process.argv.includes('--previous');
globalThis.location={search:'?film='+(light?'latt':'full')+(original?'&env=original':'')+(previous?'&detail=previous':'')};
globalThis.matchMedia=()=>({matches:false});
const { NY_MILJO, NY_DETALJ, detaljProfil, miljoProfil, LOKALT_LJUS_GLSL }=await import('../src/miljostil.js');
const { TEMAN }=await import('../src/teman.js');
const { K }=await import('../src/kvalitet.js');
const { film,filmTema,filmZon }=await import('../src/film.js');
const { prickar }=await import('../src/prickar.js');
assert.equal(NY_MILJO,!original);assert.equal(NY_DETALJ,!original&&!previous);
const scene=new T.Scene(), camera=new T.PerspectiveCamera(50,16/9,.1,300);
camera.position.set(1,2.1,12);camera.lookAt(1,1,0);camera.updateMatrixWorld(true);
const pos=[new T.Vector3(0,.1,0),new T.Vector3(3,.1,0)], sun=new T.DirectionalLight();
const shaders=new Set();let target=null,clear=new T.Color(),alpha=1;
const renderer={shadowMap:{enabled:false},autoClear:true,
  getDrawingBufferSize(v){return v.set(640,360)},setRenderTarget(v){target=v},
  getClearColor(v){return v.copy(clear)},getClearAlpha(){return alpha},setClearColor(c,a){clear.set(c);alpha=a},clear(){},
  render(root){root.traverse(o=>{if(o.material?.isShaderMaterial)shaders.add(o.material)})},
  compile(){},};
const FILM=film(renderer,scene,camera,new T.Vector3(-.4,.6,.7),sun,pos,K);
const PR=prickar({scen:scene,tid:{uT:{value:0}}});
const ids=Object.keys(TEMAN);
assert.ok(ids.length>=20);
for(const id of ids){
  const t=TEMAN[id], profile=miljoProfil(id); filmTema(t);
  if(!original){assert.equal(t.film.stral.pa,0,id);assert.ok(t.film.grade.matning>=profile.matning,id);}
  // Verify a zone that normally restores rays can't re-enable them in the new style.
  filmZon({stral:{pa:1,styrka:.7}},1,true); FILM.rita();
  const grade=[...shaders].find(m=>m.fragmentShader.includes('if(uDetalj>.001)'));assert.ok(grade);assert.equal(grade.uniforms.uDetalj.value,detaljProfil(id));
  PR.bana(id);PR.steg(2,{x:1,y:0,vx:0,vy:0},1,1,true);
  if(!original)assert.ok(PR.o.geometry.attributes.p.array.every((v,i)=>i%4!==2||v<0),'background particles stay behind play plane');
}
const final=[...shaders].find(m=>m.fragmentShader.includes('vec3 nedtoning('));
assert.ok(final,'final grading pass generated');
assert.ok(final.fragmentShader.includes(original?'float extraBak':'float narljus'));
assert.equal(final.uniforms.uStrP.value,original?1:0,'old rays remain off even in zones');
assert.ok(PR.kagla.material.fragmentShader.includes(original?'n1(x * .21':'noise2(p*2.17'));
for(const m of shaders){
  const code=m.fragmentShader.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'');
  for(const [a,b] of [['(',')'],['{','}']]){let depth=0;for(const c of code){if(c===a)depth++;else if(c===b)depth--;assert.ok(depth>=0);}assert.equal(depth,0);}
  assert.ok(!code.includes('NaN'));
}
if(!original)assert.ok(miljoProfil('klockgrotta').natt>miljoProfil('skolgard').natt);
console.log('PASS',ids.length,'themes, depth-aware two-character light field, zone ray suppression, background particles, generated shaders',original?'original':'new',light?'light':'full');
