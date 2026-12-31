import assert from 'node:assert/strict';
import * as T from 'three';
globalThis.location = { search: '?film=latt' };
const { mystiskaLjus, lysandeKanter, MYSTLJUS, slackaMystljus, puls } = await import('../src/mystiskaLjus.js');
const { TEMAN } = await import('../src/teman.js');
const { prickar } = await import('../src/prickar.js');
const { lager, SKOGSBAKLJUS } = await import('../src/skog.js');
const { tid, slemMaterial, sakMaterial } = await import('../src/bygge.js');
const scen=new T.Scene(), cam=new T.PerspectiveCamera(42,1.8,.1,120);
cam.position.set(40,3,12); cam.updateMatrixWorld();
const b = Array.from({length:30},(_,i)=>({x:i*3,y:1,o:{position:{z:0}}}));
const l=mystiskaLjus(scen,()=>0,()=>true,b);
assert.equal(scen.children.length,1);
assert.ok(l.källor.filter(p=>p.guld).length/l.källor.length<=.20);
assert.ok(l.källor.every(p=>p.radie>=1&&p.radie<=1.8&&p.hz>=.2&&p.hz<=.5));
for(let t=0;t<20;t+=.05) assert.ok(puls(t,.6,.35)>=.85-1e-10&&puls(t,.6,.35)<=1.15+1e-10);
const stj=[{x:40,y:1,tagen:0}],bok=[{x:40,y:1,g:{position:{y:1}},tagen:1}];
for(const x of [40,150,300,600]){
 cam.position.x=x; cam.updateMatrixWorld(); tid.uT.value=x;
 l.rita(cam,x,1,stj,bok,720);
 assert.equal(MYSTLJUS.uMystN.value,16);
 const p=MYSTLJUS.uMystP.value[0]; assert.ok(Math.abs(p.x)<4);
 assert.ok(MYSTLJUS.uMystP.value.every(p=>p.w>=1/1.8**2&&p.w<=1));
}
slackaMystljus(); assert.equal(MYSTLJUS.uMystN.value,0);
const p1={x0:1,x1:4,yAt:()=>2,typ:'sten'},p2={x0:7,x1:9,yAt:()=>3,typ:'gunga'},r=[];
lysandeKanter(scen,[p1,p2],r,()=>8);r[0]();
assert.equal(scen.children.at(-1).count,1);
assert.equal(TEMAN.lysskog.sky.solstyrka,0); assert.equal(TEMAN.lysskog.film.stral.pa,0);
assert.equal(TEMAN.lysskog.fog,'#06142a'); assert.equal(TEMAN.lysskog.fogN,10); assert.equal(TEMAN.lysskog.fogF,34);
const slime = slemMaterial('#c27cff','#1c0838','#c89aff',0,.25);
assert.match(slime.yta().fragmentShader,/n\) \* 0\.775 .*ring \* \.6 \* 0\.25/);
assert.match(slime.sida(0).fragmentShader,/1\.6 \* 0\.25, kant/);
assert.match(slime.bak(0).fragmentShader,/\* 0\.775 .* \* 0\.25/);
// Ljuskäglorna var ett separat system som levde kvar trots stral.pa=0.
const pr=prickar({scen:new T.Scene(),tid}), spel={x:40,y:1,vx:0,vy:0};
pr.bana('skolgard'); pr.steg(5,spel,40,1,true); assert.equal(pr.kagla.visible,true);
pr.bana('lysskog'); assert.equal(pr.kagla.visible,false);
for(let i=0;i<300;i++) pr.steg(1/60,spel,40,1,true);
assert.equal(pr.kagla.visible,false); assert.equal(pr.kagla.material.uniforms.a.value,0);
pr.bana('skolgard'); pr.steg(5,spel,40,1,true); assert.equal(pr.kagla.visible,true);
const normal=sakMaterial(), accent=sakMaterial({farglyft:.42});
assert.notEqual(normal.customProgramCacheKey(),accent.customProgramCacheKey());
const shader=m=>{const s={uniforms:{},vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <color_fragment>\n#include <emissivemap_fragment>'}; m.onBeforeCompile(s);return s.fragmentShader;};
assert.match(shader(accent),/ljus = max\(ljus, max\(c, vec3\(0\.\)\) \* accent \* 0\.42/);
assert.doesNotMatch(shader(normal),/fgMax/);
// Extra läsbarhet i Lysskog gäller bara de målade bakre trädlagren,
 // inte den mörka förgrunden eller andra banors lager.
const lagerProv = { x0:0,x1:50,y:0,h:20,z:-20,mörk:'#102440',dis:'#294c74' };
const trad = lager(new T.Scene(),new T.Texture(),{...lagerProv,lasbar:.9,fargstyrka:SKOGSBAKLJUS});
const annat = lager(new T.Scene(),new T.Texture(),lagerProv);
assert.equal(trad.material.uniforms.uTrad.value,.9);
assert.equal(annat.material.uniforms.uTrad.value,0);
assert.ok(Math.abs(trad.material.uniforms.dis.value.g / annat.material.uniforms.dis.value.g - 1.28) < 1e-8);
assert.ok(annat.material.uniforms.mork.value.equals(new T.Color(lagerProv.mörk)));
assert.match(trad.material.fragmentShader,/mix\(tona\(c\), c, uTrad\)/);
console.log('Mystisk skog: 16 ljus, radier, puls, färgfördelning, mosskanter, släckta strålar i båda systemen färgskydd och separat bakgrundsläsbarhet OK');
