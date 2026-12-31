// Exercise actual aura objects with Three.js, without a WebGL renderer.
// Run both the natural and original modes in separate Node processes.
import assert from 'node:assert/strict';
import * as T from 'three';
const original = process.argv.includes('--original'), light = process.argv.includes('--light');
globalThis.location = { search: '?film=' + (light ? 'latt' : 'full') + (original ? '&glow=original' : '') };
globalThis.matchMedia = () => ({ matches: false });
const { aura, AURA } = await import('../src/aura.js');
const { AURASTIL, NATURLIG_AURA } = await import('../src/aurastil.js');
const { figurMaterial } = await import('../src/figurmaterial.js');
const scene = new T.Scene();
function figure(vem) {
  const meshGeo = new T.BoxGeometry(.4,1.5,.4), n=meshGeo.attributes.position.count;
  meshGeo.setAttribute('skinIndex',new T.Uint16BufferAttribute(new Uint16Array(n*4),4));
  const weights=new Float32Array(n*4); for(let i=0;i<n;i++)weights[i*4]=1;
  meshGeo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  const mesh=new T.SkinnedMesh(meshGeo,new T.MeshStandardMaterial()), bone=new T.Bone();
  mesh.add(bone); mesh.bind(new T.Skeleton([bone]));
  const hm=new T.Mesh(new T.BoxGeometry(.25,.25,.25),new T.MeshStandardMaterial());
  scene.add(mesh,hm); return {vem,mesh,hm,pos:new T.Vector3(),B:{head:0,chest:0},bones:[bone]};
}
const FL={alma:figure('alma'),luna:figure('luna')};
const AU=aura({scen:scene,FL,storlek:()=>540}), S={vem:'alma',x:0,y:0,vx:7.7,dir:1,mark:true,kedja:0,dod:0};
const borta={alma:false,luna:false};
assert.equal(NATURLIG_AURA,!original);
for(const id of ['mansjo','klockgrotta','ljustrad','lysskog']){
  AU.bana(id); S.x=0;S.kedja=0;
  for(let i=0;i<180;i++){
    S.x+=S.vx/60; FL.alma.pos.set(S.x,0,0); FL.luna.pos.set(S.x-1.6,0,-.2);
    for(const f of Object.values(FL)){f.mesh.position.copy(f.pos);f.hm.position.copy(f.pos);}
    scene.updateMatrixWorld(true); AU.steg(1/60,S,borta,'luna',true);
  }
  const pa=AURA[id], band=AU.SP[0].band;
  // No changes to the light illuminating the scenery, even in the new mode.
  const expected=new T.Color(pa[0]); assert.ok(Math.abs(AU.un.uAuF.value.length()-Math.hypot(expected.r,expected.g,expected.b)*pa[1]*(id==='lysskog'?1:2.4))<1e-5);
  assert.equal(AU.inne.value,pa[5]*AURASTIL.inre);
  if(!original){assert.equal(AU.kant.x,AU.kant.y);assert.equal(AU.kant.y,AU.kant.z);assert.ok(AU.KA.every(q=>!q.o.visible));}
  assert.ok(AU.GL.every(q=>q.o.material.uniforms.a.value<=pa[4]*AURASTIL.gloria+1e-8));
  if(id!=='lysskog'){
    assert.ok(band.visible,'running ribbons survive');
    assert.ok(band.material.uniforms.a.value>.1 && band.material.uniforms.a.value<=pa[6]*AURASTIL.band+1e-8);
    assert.ok(AU.SP[0].pos.every(Number.isFinite));
  }
  S.kedja=20; for(let i=0;i<180;i++){S.x+=S.vx/60;FL.alma.pos.x=S.x;FL.luna.pos.x=S.x-1.6;AU.steg(1/60,S,borta,'luna',true);}
  if(!original){assert.equal(AU.inne.value,0); assert.ok(AU.kant.x<.2,'bounded combo rim');}
  S.vx=0;for(let i=0;i<185;i++)AU.steg(1/60,S,borta,'luna',true);
  assert.ok(!band.visible,'ribbons fade when stopped'); S.vx=7.7;
  console.log(id,original?'original':'natural',light?'light':'full','inner',AU.inne.value.toFixed(2),'rim',AU.kant.x.toFixed(2));
}
AU.bana('skolgard');assert.equal(AU.kant.length(),0);assert.equal(AU.inne.value,0);assert.ok(AU.SP.every(q=>!q.band.visible));
// Exercise the real material compiler hook for both body and hair shaders.
globalThis.window = {}; await import('../del/tjejer.js');
const {laddaFigurer}=await import('../src/figurdata.js'), data=laddaFigurer(), ar=new Proxy({}, {get:()=>({value:0})});
for(const vem of ['alma','luna'])for(const hair of [false,true]){
  const m=figurMaterial(vem,data[vem],ar,hair), base=light?T.ShaderLib.standard:T.ShaderLib.physical;
  const shader={uniforms:{},vertexShader:base.vertexShader,fragmentShader:base.fragmentShader};
  m.onBeforeCompile(shader);
  assert.ok(shader.fragmentShader.includes(original?'float iA = uAuIn':'diffuseColor.rgb * uAuKant.x * fA'));
  assert.ok(!shader.fragmentShader.includes('NaN'));
  // Check generated text for balanced parentheses and curly braces outside comments.
  const code=shader.fragmentShader.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'');
  for(const [a,b] of [['(',')'],['{','}']]){let depth=0;for(const c of code){if(c===a)depth++;else if(c===b)depth--;assert.ok(depth>=0);}assert.equal(depth,0);}
}
console.log('PASS natural aura, motion ribbons, unchanged world lighting and material shader generation');
