import assert from 'node:assert/strict';
import * as T from 'three';
import { createHash } from 'node:crypto';
import { manljus, MAX_MANLJUS } from '../src/manljus.js';
const previous=process.argv.includes('--previous'), light=process.argv.includes('--light'), blue=process.argv.includes('--blue-water');
const nop=()=>{}, gradient={addColorStop:nop};
const ctx=new Proxy({}, {get:(o,k)=>k in o?o[k]:k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:k==='measureText'?()=>({width:100}):nop});
globalThis.window=globalThis;
globalThis.matchMedia=()=>({matches:false,addEventListener:nop});
globalThis.document={createElement:()=>({getContext:()=>ctx}),createElementNS:()=>({}),getElementById:()=>null};
globalThis.localStorage={getItem:()=>null};
globalThis.sessionStorage={getItem:()=>null};
globalThis.location={search:'?film='+(light?'latt':'full')+'&flow=showcase'+(previous?'&mansjo=previous':'')+(blue?'&water=blue':''),hash:'#mansjo'};
const { MANATT, miljoProfil }=await import('../src/miljostil.js');
const { TEMAN }=await import('../src/teman.js');
const { K }=await import('../src/kvalitet.js');
const { mansjo, GRA_VATTEN, sjosnitt, sjolager }=await import('../src/mansjo.js');
const { film,filmTema }=await import('../src/film.js');
assert.equal(MANATT,!previous);
assert.equal(GRA_VATTEN,!previous&&!blue);
assert.equal(miljoProfil('mansjo').matning,previous?.9:1.28);
assert.equal(miljoProfil('mansjois').matning,.9);
const scene=new T.Scene(), camera=new T.PerspectiveCamera(42,16/9,.1,300);
camera.position.set(1,2.1,12);camera.lookAt(1,1,0);camera.updateMatrixWorld(true);
const pos=Array.from({length:MAX_MANLJUS},()=>new T.Vector4()), color=pos.map(()=>new T.Vector4());
const reg=manljus(scene), parent=new T.Group(), moving=new T.Object3D(), danger=new T.Object3D();
scene.add(parent,danger);parent.add(moving);parent.position.x=2;reg.add(moving,2,'#44eeff');reg.add(danger,2,'#ff4010');
reg.skriv(camera,12,pos,color);assert.equal(pos.filter(p=>p.w>0).length,1);const before=pos[0].x;
parent.position.x+=2;reg.skriv(camera,12,pos,color);assert.ok(pos[0].x>before+1);
parent.visible=false;reg.skriv(camera,12,pos,color);assert.ok(pos.every(p=>p.w===0));
parent.visible=true;moving.scale.setScalar(.001);reg.skriv(camera,12,pos,color);assert.ok(pos.every(p=>p.w===0));
scene.remove(parent,danger);
const b=mansjo(scene);
assert.equal(Boolean(b.manljus),!previous);
const waterShaders=[];scene.traverse(o=>{if(o.material?.isShaderMaterial)waterShaders.push(o.material.fragmentShader)});
for(const marker of ['Charcoal-grey lake','Steel-grey water volume','Slate water ceiling','mix(.055,.085,clamp(d/3.,0.,1.))'])
  assert.equal(waterShaders.some(s=>s.includes(marker)),GRA_VATTEN,marker);
assert.ok(waterShaders.some(s=>s.includes('if (uTk + uPk > .01)')),'preserve magical water story event');
const shared=new T.Scene();sjolager(shared,0,20);sjosnitt(shared,0,20);
shared.traverse(o=>{if(o.material?.isShaderMaterial)assert.ok(!o.material.fragmentShader.includes('Steel-grey water volume')&&!o.material.fragmentShader.includes('mix(.055,.085,clamp(d/3.,0.,1.))'),'shared lake helpers unchanged by default');});
if(!previous){
  for(const [x,y] of [[0,0],[22,0],[87,-6],[220,-8],[405,-15],[600,-17]]){
    camera.position.set(x,y+2,12);camera.lookAt(x,y,0);camera.updateMatrixWorld(true);
    b.manljus.skriv(camera,12,pos,color);
    assert.ok(pos.some(p=>p.w>0),'light near '+x);
    assert.ok(pos.every(p=>p.toArray().every(Number.isFinite)));
  }
}
const layout=JSON.stringify({land:b.land,plattor:b.plattor.map(p=>[p.x0,p.x1,p.y,p.typ]),stars:b.stjarnor.map(s=>[s.x,s.y]),applen:b.applen,farliga:b.farliga.map(f=>[f.x,f.y,f.typ]),flow:b.flowShowcase?.pads?.map(p=>p.x)});
const hash=createHash('sha256').update(layout).digest('hex');
const shaders=new Set();let clear=new T.Color(),alpha=1;
const renderer={shadowMap:{enabled:false},autoClear:true,
getDrawingBufferSize(v){return v.set(640,360)},setRenderTarget(){},getClearColor(v){return v.copy(clear)},getClearAlpha(){return alpha},setClearColor(c,a){clear.set(c);alpha=a},clear(){},render(root){root.traverse(o=>{if(o.material?.isShaderMaterial)shaders.add(o.material)})}};
let active=b.manljus;const f=film(renderer,scene,camera,new T.Vector3(-.4,.6,.7),new T.DirectionalLight(),[new T.Vector3(600,-17,0),new T.Vector3(602,-17,0)],K,()=>true,()=>active);
filmTema(TEMAN.mansjo);f.rita();const final=[...shaders].find(m=>m.fragmentShader.includes('vec3 nedtoning('));
assert.ok(final);assert.equal(final.uniforms.uManN.value,previous?0:1);
active=null;filmTema(TEMAN.lysskog);f.rita();assert.equal(final.uniforms.uManN.value,0);
for(const m of shaders){const code=m.fragmentShader.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'');for (const [a,b] of [['(',')'],['{','}']]) {let d=0;for(const c of code){if(c===a)d++;else if(c===b)d--;assert.ok(d>=0);}assert.equal(d,0);}assert.ok(!code.includes('NaN'));}
console.log('PASS Månsjön full level, colored world light, moving/hidden emitters, other-level reset, shader structure; layout',hash);
