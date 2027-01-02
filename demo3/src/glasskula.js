// Original sculpted scoop geometry: irregular churn, scoop-tool ribbons, torn
// lower lip and tiny flavour inclusions. No photographic sprite or smooth ball.
import * as T from 'three';
import { K } from './kvalitet.js';
const {sin,cos,atan2,asin,sqrt,PI,abs,max,min}=Math;
const clamp=x=>max(0,min(1,x)), ss=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
export const SMAKER=Object.freeze({
  jordgubb: ['#ef8e9f','#ffd4c7','#c85066','#af233e'],
  vanilj: ['#ffdc96','#fff1c7','#d99f55','#a84e12'],
  pistage: ['#a3cb65','#dceca4','#718d3d','#ab8234'],
  choklad: ['#935a39','#bf9070','#613521','#402414'],
  persika: ['#ffc17b','#ffe9b8','#d68141','#ac5728'],
  blabar: ['#78549b','#c1a0d4','#4f2c6e','#cc4e72']
});
const noise=(x,y,z,s)=>sin(x*15.37+y*8.15+z*13.9+s)*sin(y*17.53-z*12.03+x*6.2-s)*cos(z*21.7+x*5.5+y*9.3+s*.7);
const broad=(x,y,z,s)=>sin(x*5.1+y*3.4-z*4.3+s)*cos(z*6.3+y*5.1+x*2.7-s);
export function glasskulaGeo(smak,seed=1,large=false,roundad=false) {
  const fine=K.niva==='latt'||K.niva==='av'?false:true;
  const g=new T.SphereGeometry(1,large?(fine?112:64):(fine?80:48),large?(fine?72:40):(fine?52:32));
  const P=g.attributes.position, C=new Float32Array(P.count*3), [base,highlight,shade,inclusion]=((roundad&&smak==='vanilj')?['#f6dfaa','#fff4dc','#d7b87d','#a48454']:SMAKER[smak]).map(f=>new T.Color(f));
  const col=new T.Color();
  for(let i=0;i<P.count;i++){
    const x=P.getX(i), y=P.getY(i), z=P.getZ(i), a=atan2(z,x), t=asin(max(-1,min(1,y)));
    // Broad curved scooping grooves, with broken ends; small craters are geometry, not painted dots.
    const warp=2.2*sin(a*2+seed)+.72*sin(a*5-t*3+seed);
    const cut=ss(.45,.95,sin(t*16.5+warp+seed))*(.36+.64*ss(-.7,.45,broad(x,y,z,seed)));
    const rough=noise(x,y,z,seed), lumps=broad(x,y,z,seed), lip=ss(-.94,-.69,y)*(1-ss(-.58,-.38,y));
    const r=roundad?1-.027*cut+.014*lumps+.009*rough:1-.042*cut+.021*lumps+.012*rough+.11*lip*(.5+.5*sin(a*17+2*sin(a*6)+seed));
    const skirt=1+(roundad?0:.22)*lip;
    // The compressed spoon skirt remains part of the rotating solid, not a separate ring.
    const yy=y*r+(roundad?0:.055*ss(.55,1,-y));
    P.setXYZ(i,x*r*skirt,yy,z*r*skirt);
    const mixHi=clamp(.24+.27*lumps+.18*rough+.15*lip);
    col.copy(base).lerp(highlight,mixHi).lerp(shade,clamp(.48*cut+.15*max(0,-rough)));
    const fleck=sin(x*12.1+y*9.4+seed)*cos(y*8.1+z*11.3-seed)*sin(z*13.1-x*5.5);
    const ribbon=abs(sin(t*3.8+a*2+1.6*sin(a*2.0+seed)))<(smak==='vanilj'?.23:.12);
    if(smak==='vanilj'&&ribbon&&!roundad)col.lerp(inclusion,.83);
    else if(smak==='blabar'&&ribbon)col.lerp(inclusion,.68);
    else if(fleck>.76)col.lerp(inclusion,ss(.76,.97,fleck)*.83);
    C.set([col.r,col.g,col.b],i*3);
  }
  g.setAttribute('color',new T.BufferAttribute(C,3));g.computeVertexNormals();g.computeBoundingSphere();
  // Keep the visual radius tied to the gameplay sphere even with a rough skirt.
  g.scale(1/g.boundingSphere.radius,1/g.boundingSphere.radius,1/g.boundingSphere.radius);
  g.computeBoundingSphere();g.name='skopad-glass-'+smak;return g;
}
export function glasskulaMaterial(){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.89,metalness:0,envMapIntensity:.30});
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vScoop;').replace('#include <begin_vertex>','#include <begin_vertex>\nvScoop=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vScoop;
float churn(vec3 p){return sin(p.x*1.17+p.y*.85+p.z*.51)*sin(p.y*1.53-p.z*1.07+p.x*.72)*cos(p.z*1.31+p.x*.55+p.y*.93);}
`).replace('#include <color_fragment>',`#include <color_fragment>
float pixel=max(length(dFdx(vScoop)),length(dFdy(vScoop)));
float grain=churn(vScoop*96.);
float crumb=churn(vScoop*35.);
float fade=1.-smoothstep(.20,1.4,pixel*96.);
float pores=smoothstep(.35,.91,abs(grain))*fade;
diffuseColor.rgb*=.91+.14*crumb-.13*pores;
`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
float dhx=dFdx(crumb), dhy=dFdy(crumb);
vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition);
vec3 r1=cross(sy,normal), r2=cross(normal,sx);
float det=dot(sx,r1);
normal=normalize(max(abs(det),1e-8)*normal-sign(det)*.006*(dhx*r1+dhy*r2));
`);
  };
  m.customProgramCacheKey=()=> 'skopad-glass-v1';return m;
}
export function byggGlasskula(radius,smak,seed=1,large=false,material=null,roundad=false){
  const o=new T.Mesh(glasskulaGeo(smak,seed,large,roundad),material||glasskulaMaterial());
  o.scale.setScalar(radius);o.castShadow=true;o.receiveShadow=true;o.name='glasskula-'+smak;return o;
}

// A soft scoop collapses and spreads into a glossy, irregular puddle on the
// actual ground. The pool is visual only, and the original scoop can respawn.
export function glassSmalt(scen,o,smak,mark){
  const g=new T.SphereGeometry(1,36,14), P=g.attributes.position;
  for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),a=atan2(z,x),r=1+.09*sin(a*5)+.055*cos(a*9+1);P.setXYZ(i,x*r,P.getY(i),z*r);}
  g.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({color:smak==='vanilj'?'#f6dfaa':SMAKER[smak][0],roughness:.27,transparent:true,opacity:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  const pool=new T.Mesh(g,mat);pool.name='smalt-glass-'+smak;pool.visible=false;scen.add(pool);
  let t=-1,x=0,z=0,R=1,k=1,startY=0,rot=0;
  const reset=()=>{t=-1;pool.visible=false;mat.opacity=1;o.scale.setScalar(1);o.rotation.z=0;};
  return {pool, get active(){return t>=0;},reset,
    start(xx,zz,rr,scale=1){if(t>=0)return;x=xx;z=zz;R=rr;k=scale;startY=o.position.y;rot=o.rotation.z;t=0;pool.visible=true;pool.scale.set(.01,.01,.01);},
    step(dt){if(t<0)return;t+=dt;const m=ss(0,.68,t),ground=mark(x),slope=Math.atan2(mark(x+.2)-mark(x-.2),.4);
      const h=1-.94*m,wide=1+.42*m;
      o.rotation.z=rot*(1-m);o.scale.set(k*wide,k*h,k*wide);
      o.position.set(x,startY*(1-m)+(ground+R*h)*m,z);
      o.visible=t<.72;
      pool.position.set(x,ground+.036,z);pool.rotation.z=slope;
      pool.scale.set(R*1.52*max(.01,m),.045+.025*m,R*1.28*max(.01,m));
      mat.opacity=1-ss(1.7,2.7,t);pool.visible=t<2.7;
    }};
}
