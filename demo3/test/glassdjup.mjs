// node test/glassdjup.mjs [--previous|--light]
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
const previous=process.argv.includes('--previous'), light=process.argv.includes('--light'), nop=()=>{}, gradient={addColorStop:nop};
const ctx=new Proxy({}, {get:(o,k)=>k in o?o[k]:k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:k==='measureText'?()=>({width:100}):nop});
globalThis.window=globalThis;globalThis.addEventListener=nop;globalThis.matchMedia=()=>({matches:false,addEventListener:nop});
globalThis.document={createElement:()=>({getContext:()=>ctx}),createElementNS:()=>({}),getElementById:()=>null};
globalThis.localStorage={getItem:()=>null}; globalThis.sessionStorage={getItem:()=>null}; globalThis.location={search:'?film='+(light?'latt':'full')+(previous?'&ice=previous':''),hash:'#glass'};
const r=await build({stdin:{contents:"export * as T from 'three'; export {glassberget,glasverkstad} from './glass.js'; export {Varld} from './delar.js'; export {TEMAN} from './teman.js';",resolveDir:fileURLToPath(new URL('../src/',import.meta.url))},bundle:true,format:'esm',platform:'node',target:'node20',write:false,loader:{'.bin':'binary'}});
const {T,glassberget,glasverkstad,Varld,TEMAN}=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64'));
const scene=new T.Scene(), b=glassberget(scene), found={ground:0,cliff:0,cave:0,sky:0,ice:0};
scene.traverse(o=>{
 const m=o.material;if(!m)return;
 if(m.isShaderMaterial){const f=m.fragmentShader;
  if(f.includes('float bred =')){found.ground++; assert.equal(f.includes('float iceL='),!previous); if(!previous){const pos=o.geometry.attributes.position;assert.ok(Array.from({length:pos.count},(_,i)=>pos.getZ(i)).some(z=>z>2.65));}}
  if(f.includes('float seams=')||f.includes('float y = u.y, dr')){found.cliff++;assert.equal(f.includes('float seams='),!previous);}
  if(f.includes('float kant = d2 - d1')){found.cave++;assert.equal(f.includes('float crevice='),!previous);}
  if(f.includes('vec2 m = (u - .5)')||f.includes('float skyDepth=')){found.sky++;assert.equal(f.includes('float skyDepth='),!previous);}
 }else if(m.customProgramCacheKey?.().startsWith('isglass/')){found.ice++;assert.equal(m.roughness,previous?.08:.21);}
});
assert.ok(Object.values(found).every(n=>n>0),JSON.stringify(found));
// The same workshop used by Glassmalt elsewhere retains its original crystal material.
const shared=new T.Scene(),v=new Varld(shared,TEMAN.glassmalt,{inne:true,land:[[0,0],[1,0]]});
assert.equal(glasverkstad(shared,v,()=>0).ISM.roughness,.08);
assert.equal(b.mark(52),-4);assert.equal(b.mark(110),-4);assert.equal(b.mark(130),11);
assert.ok(b.jatte && b.hind.length>0 && b.vax.length>0);
const gameplay={mark:Array.from({length:393},(_,i)=>b.mark(i)),plattor:b.plattor.map(p=>[p.x0,p.x1,p.y0,p.typ,p.studs,p.yAt?.((p.x0+p.x1)/2)]),stars:b.stjarnor,hot:b.hot.map(h=>[h.x,h.y,h.r,h.a,h.b]),route:b.studsvag.map(n=>[n.x,n.y]),hind:b.hind.map(h=>[h.x,h.y]),vax:b.vax.map(v=>[v.p.x0,v.p.x1,v.y0])};
console.log(createHash('sha256').update(JSON.stringify(gameplay)).digest('hex'));
