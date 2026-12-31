import assert from 'node:assert/strict';
import * as T from 'three';
const original=process.argv.includes('--original'), light=process.argv.includes('--light');
globalThis.location={search:'?film='+(light?'latt':'full')+(original?'&palette=main':'')};
globalThis.matchMedia=()=>({matches:false});
const { FARGDJUP, fargdjup }=await import('../src/fargdjup.js');
const { TEMAN }=await import('../src/teman.js');
const { K }=await import('../src/kvalitet.js');
const { film,filmTema,filmZon }=await import('../src/film.js');
assert.equal(FARGDJUP,!original);
const hsvHue=c=>{
  const min=Math.min(...c),max=Math.max(...c),d=max-min;
  if(d<1e-8)return 0;
  let h=max===c[0]?(c[1]-c[2])/d:max===c[1]?2+(c[2]-c[0])/d:4+(c[0]-c[1])/d;
  return (h+6)%6;
};
const saturation=c=>{const v=Math.max(...c);return v===0?0:1-Math.min(...c)/v;};
for(let r=0;r<=1.00001;r+=.1)for(let g=0;g<=1.00001;g+=.1)for(let b=0;b<=1.00001;b+=.1){
  const c=[r,g,b].map(x=>Math.min(x,1));
  for(const natt of [0,.5,1]){
    const v=Math.max(...c), out=fargdjup(c,v,natt,0);
    assert.ok(out.every(x=>Number.isFinite(x)&&x>=-1e-10&&x<=1+1e-10));
    assert.ok(Math.max(...out)<=v+1e-10);
    assert.ok(saturation(out)>=saturation(c)-1e-10);
    if(Math.max(...c)-Math.min(...c)>1e-8){
      const h=Math.abs(hsvHue(c)-hsvHue(out));assert.ok(Math.min(h,6-h)<1e-8,'HSV hue maintained');
    }
    assert.deepEqual(fargdjup(c,v,natt,1),c,'character mask protects color');
    if(r===g&&g===b)assert.ok(out.every(x=>Math.abs(x-out[0])<1e-10),'grey stays grey');
  }
}
const sample=[.12,.32,.24];
assert.ok(Math.max(...fargdjup(sample,.32,1))<Math.max(...fargdjup(sample,.32,0)));
assert.ok(saturation(fargdjup(sample,.32,1))>saturation(sample));
assert.equal(Math.max(...fargdjup([.4,.8,.98],.98,1)),.98,'bright highlights preserved');
const scene=new T.Scene(), camera=new T.PerspectiveCamera(50,16/9,.1,300);
camera.position.set(1,2.1,12);camera.lookAt(1,1,0);camera.updateMatrixWorld(true);
const shaders=new Set();let clear=new T.Color(),alpha=1;
const renderer={shadowMap:{enabled:false},autoClear:true,getDrawingBufferSize(v){return v.set(640,360)},setRenderTarget(){},getClearColor(v){return v.copy(clear)},getClearAlpha(){return alpha},setClearColor(c,a){clear.set(c);alpha=a},clear(){},render(root){root.traverse(o=>{if(o.material?.isShaderMaterial)shaders.add(o.material)})}};
const f=film(renderer,scene,camera,new T.Vector3(-.4,.6,.7),new T.DirectionalLight(),[new T.Vector3(0,0,0),new T.Vector3(3,0,0)],K);
for(const [id,t] of Object.entries(TEMAN)){filmTema(t);filmZon(null,1,true);f.rita();}
const final=[...shaders].find(m=>m.fragmentShader.includes('vec3 nedtoning('));
assert.ok(final);assert.equal(final.fragmentShader.includes('vec3 fargdjup('),!original);
assert.equal(final.fragmentShader.includes('out float figurMask'),!original);
for(const m of shaders){const code=m.fragmentShader.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'');for (const [a,b] of [['(',')'],['{','}']]) {let d=0;for(const c of code){if(c===a)d++;else if(c===b)d--;assert.ok(d>=0);}assert.equal(d,0);}assert.ok(!code.includes('NaN'));}
console.log('PASS 1331 RGB colors, hue and gamut preserved, shadows deepened, neutral whites and character mask protected; all',Object.keys(TEMAN).length,'themes; shader',original?'baseline':'rich',light?'light':'full');
