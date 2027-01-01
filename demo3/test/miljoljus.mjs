import assert from 'node:assert/strict';
import * as T from 'three';
const previous=process.argv.includes('--previous'), light=process.argv.includes('--light');
const nop=()=>{}, gradient={addColorStop:nop};
const ctx=new Proxy({}, {get:(o,k)=>k in o?o[k]:k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:k==='measureText'?()=>({width:100}):nop});
globalThis.window=globalThis;
globalThis.matchMedia=()=>({matches:false,addEventListener:nop});
globalThis.document={createElement:()=>({getContext:()=>ctx}),createElementNS:()=>({}),getElementById:()=>null};
globalThis.localStorage={getItem:()=>null}; globalThis.sessionStorage={getItem:()=>null};
globalThis.location={search:'?film='+(light?'latt':'full')+(previous?'&relief=previous':''),hash:'#lysskog'};
const {NY_RELIEF}=await import('../src/miljostil.js');
const {sakMaterial,markMaterial}=await import('../src/bygge.js');
const {TEMAN}=await import('../src/teman.js');
const {K}=await import('../src/kvalitet.js');
const {trippM,MONSTER}=await import('../src/tripp.js');
const {manljus}=await import('../src/manljus.js');
const {film,filmTema}=await import('../src/film.js');
const {skog}=await import('../src/skog.js');
const {svamptrippen}=await import('../src/svamp.js');
const {klockgrotta}=await import('../src/grotta.js');
assert.equal(NY_RELIEF,!previous);
for(const id of ['lysskog','svamptrippen','klockgrotta','mansjo','choklad']){
 const t=TEMAN[id], enabled=!!t.detalj&&!previous&&!light;
 for(const m of [sakMaterial({detalj:t.detalj}),markMaterial(t.mark,t.detalj)]){
  const lib=T.ShaderLib.standard,s={uniforms:{...lib.uniforms},vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader};
  m.onBeforeCompile(s);
  assert.equal(s.fragmentShader.includes('vec3 reliefNormal'),enabled,id);
  if(enabled)assert.ok(s.fragmentShader.includes('normal=reliefNormal(-vViewPosition,normal'));
 }
}
for(const [m,enabled] of [[trippM(MONSTER.hatt),!previous&&!light],[trippM(MONSTER.ansikte),false],[trippM(MONSTER.hatt,{vem:0}),false]]){
 const lib=T.ShaderLib.standard,s={uniforms:{...lib.uniforms},vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader};
 m.onBeforeCompile(s);assert.equal(s.fragmentShader.includes('vec3 reliefNormal'),enabled);if(enabled)assert.ok(s.fragmentShader.includes('float h=n1(coord)'));
}
const camera=new T.PerspectiveCamera(42,16/9,.1,300);
camera.position.set(6,2.1,12);camera.lookAt(6,1,0);camera.updateMatrixWorld(true);
const pos=Array.from({length:8},()=>new T.Vector4()), color=pos.map(()=>new T.Vector4());
const scene=new T.Scene(), reg=manljus(scene,true);
reg.punkt(6,1,-2,1.3,'#63dcff'); reg.punkt(5,1,-2,1,'#ff4010'); reg.punkt(7,1,-2,1,'#b030fe');
reg.skriv(camera,12,pos,color);
assert.equal(pos.filter(p=>p.w>0).length,1); assert.ok(color[0].z>color[0].x);
camera.position.x=80;camera.updateMatrixWorld(true);
reg.skriv(camera,12,pos,color); assert.ok(pos.every(p=>p.w===0));
const preloaded=new T.Group(), embedded=manljus(preloaded,true), lamp=new T.Object3D();
scene.add(preloaded);preloaded.add(lamp);lamp.position.set(80,1,-2);embedded.add(lamp,1,'#44eeff');
embedded.skriv(camera,12,pos,color,scene);assert.ok(pos.some(p=>p.w>0),'preloaded map at x=80');
preloaded.visible=false;embedded.skriv(camera,12,pos,color,scene);assert.ok(pos.every(p=>p.w===0));
scene.remove(preloaded);
camera.position.x=6;camera.updateMatrixWorld(true);
const shaders=new Set();let clear=new T.Color(),alpha=1;
const renderer={shadowMap:{enabled:false},autoClear:true,getDrawingBufferSize(v){return v.set(640,360)},setRenderTarget(){},getClearColor(v){return v.copy(clear)},getClearAlpha(){return alpha},setClearColor(c,a){clear.set(c);alpha=a},clear(){},render(root){root.traverse(o=>{if(o.material?.isShaderMaterial)shaders.add(o.material)})}};
let active=reg;
const f=film(renderer,scene,camera,new T.Vector3(-.4,.6,.7),new T.DirectionalLight(),[new T.Vector3(6,0,0),new T.Vector3(7,0,0)],K,()=>true,()=>null,()=>active);
filmTema(TEMAN.lysskog);f.rita();
const grade=[...shaders].find(m=>m.fragmentShader.includes('if(uDetalj>.001)'));
const final=[...shaders].find(m=>m.fragmentShader.includes('vec3 nedtoning('));
assert.equal(grade.uniforms.uMiljoL.value,previous?0:TEMAN.lysskog.detalj);
assert.equal(final.uniforms.uManN.value,0);
assert.equal(grade.fragmentShader.includes('if(uMiljoL>.001)'),!previous);
active=null;filmTema(TEMAN.mansjo);f.rita();assert.equal(grade.uniforms.uMiljoL.value,0);
for(const [id,make] of [['lysskog',skog],['svamptrippen',svamptrippen],['klockgrotta',klockgrotta]]){
 const root=new T.Scene(),b=make(root);assert.equal(Boolean(b.miljoljus),!previous,id);
 if(!previous){
  b.miljoljus.skriv(camera,12,pos,color,root);
  assert.ok(pos.some(p=>p.w>0),id+' has existing source near start');
  assert.ok(pos.every(p=>p.toArray().every(Number.isFinite)));
 }
 root.clear();
}
console.log('PASS relief shader variants, actual forest/mushroom/cave light sources, danger exclusion, level switch, previous and light modes');
