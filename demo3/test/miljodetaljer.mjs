import assert from 'node:assert/strict';
import * as T from 'three';
const previous=process.argv.includes('--previous');
globalThis.location={search:'?film=full'+(previous?'&detail=previous':'')};
const {NY_DETALJ,detaljProfil}=await import('../src/miljostil.js');
const {TEMAN}=await import('../src/teman.js');
const {sakMaterial,markMaterial}=await import('../src/bygge.js');
const {trippM,MONSTER,lagerM,himmelM}=await import('../src/tripp.js');
assert.equal(NY_DETALJ,!previous);
for(const id of ['mansjo','mansjois','choklad','skolgard','emporia'])assert.equal(detaljProfil(id),0);
for(const id of ['lysskog','svamptrippen','dimdjungel','molnriket','klockgrotta','ljustrad','morkskogen']){
 const detail=detaljProfil(id);
 assert.equal(!!detail,!previous,id);
 assert.equal(TEMAN[id].detalj,detail);
 for(const make of [()=>sakMaterial({detalj:detail}),()=>markMaterial(TEMAN[id].mark,detail)]){
  const m=make(),lib=T.ShaderLib.standard, s={uniforms:{...lib.uniforms},vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader};
  m.onBeforeCompile(s);
  assert.equal(s.fragmentShader.includes('float finyta('),!!detail);
  if(detail)assert.ok(s.fragmentShader.includes('dFdx(q)')&&s.fragmentShader.includes('fin'+ 'yta('));
  assert.ok(!s.fragmentShader.includes('NaN'));
 }
}
const lib=T.ShaderLib.standard,s={uniforms:{...lib.uniforms},vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader};
trippM(MONSTER.hatt).onBeforeCompile(s);
assert.equal(s.fragmentShader.includes('float grain=(n1(gr)'),!previous);
const sky=himmelM(),layer=lagerM(new T.Texture(),{bredd:40,djup:.3,rep:2});
assert.equal(layer.fragmentShader.includes('float grain=n1(wp'),!previous);
assert.ok(!sky.fragmentShader.includes('n1(wp'),'sky has no undeclared layer coordinate');
console.log('PASS material variants, depth profiles, palette and A/B guards',previous?'previous':'new');
