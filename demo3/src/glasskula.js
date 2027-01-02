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

// One continuous deforming surface: the softened foot spreads out first,
// while the cold crown stays tall, slumps unevenly, then runs into a thin pool.
// The mesh follows the local terrain per vertex (not a shrinking ball plus disc).
export function glassSmalt(scen,o,smak,mark){
  const original=o.children.find(c=>c.geometry?.name.startsWith('skopad-glass-'));
  const g=original?original.geometry.clone():glasskulaGeo(smak,7,false,true);
  g.name='flytande-glass-yta';const P=g.attributes.position,C=g.attributes.color;
  const source=P.array.slice(), colors=C.array.slice(), V=new Float32Array(P.count*3);
  P.setUsage(T.DynamicDrawUsage);C.setUsage(T.DynamicDrawUsage);
  const wet={value:0}, mat=glasskulaMaterial(), compile=mat.onBeforeCompile;
  mat.onBeforeCompile=s=>{compile(s);s.uniforms.uVatska=wet;
    s.fragmentShader=s.fragmentShader.replace('varying vec3 vScoop;','varying vec3 vScoop; uniform float uVatska;')
      .replace('diffuseColor.rgb*=.91+.14*crumb-.13*pores;','diffuseColor.rgb*=mix(.91+.14*crumb-.13*pores,1.,uVatska);')
      .replace('sign(det)*.006*','sign(det)*.006*(1.-uVatska)*');};
  mat.customProgramCacheKey=()=> 'glass-smalt-viskos-v2';mat.transparent=true;mat.depthWrite=true;
  const fluid=new T.Mesh(g,mat);fluid.name='smalt-glass-'+smak;fluid.visible=false;fluid.castShadow=true;fluid.receiveShadow=true;fluid.frustumCulled=false;scen.add(fluid);
  const liquid=new T.Color(smak==='vanilj'?'#f6dfaa':SMAKER[smak][0]).lerp(new T.Color(SMAKER[smak][1]),.18);
  let t=-1,x=0,z=0,R=1,startY=0,ground=0,seed=0;
  const reset=()=>{t=-1;fluid.visible=false;mat.opacity=1;wet.value=0;o.scale.setScalar(1);o.rotation.z=0;};
  const form=()=>{
    if(t>=2.78){fluid.visible=false;return;}
    const gloss=ss(.16,1.8,t),spread=ss(.06,1.85,t);
    wet.value=gloss;mat.roughness=.89-.50*gloss;mat.envMapIntensity=.30+.24*gloss;
    const fade=1-ss(2.22,2.77,t);mat.opacity=fade;fluid.castShadow=fade>.65;
    for(let i=0;i<P.count;i++){
      const j=i*3, ox=V[j],oy=V[j+1],oz=V[j+2],rad=Math.hypot(ox,oz),a=atan2(oz,ox),y=max(-1,min(1,oy));
      const ux=rad>1e-5?ox/rad:0,uz=rad>1e-5?oz/rad:0;
      // The lower half flows several beats before the upper half gives way.
      const lag=.19+.18*y+.08*sin(a*3+seed)*rad;
      const sink=ss(lag,1.70+.14*y,t),flow=ss(max(0,lag-.09),1.90,t);
      const r01=sqrt(max(0,1-abs(y))), rim=1.79+.18*sin(a*3+seed)+.12*sin(a*5-seed)+.08*cos(a*8+2);
      const rr=rad+(rim*r01-rad)*flow;
      const sag=.20*R*spread*(1-spread)*sin(seed+1);
      const dx=R*rr*ux+sag*(1-r01),dz=R*rr*uz+sag*.55*(1-r01);
      const at=mark(x+dx)-ground;
      const surface=y>=0?.025+.125*(1-r01*r01)+.018*sin(a*4+rr*9+seed)*r01*(1-r01):.011;
      const initial=startY-ground+R*oy;
      // Clamp against the terrain without tilting or flattening the whole object.
      const h=max(at+.008,initial*(1-sink)+(at+R*surface)*sink);
      P.setXYZ(i,dx,h,dz);
      const c=gloss*.87;C.setXYZ(i,colors[j]*(1-c)+liquid.r*c,colors[j+1]*(1-c)+liquid.g*c,colors[j+2]*(1-c)+liquid.b*c);
    }
    P.needsUpdate=C.needsUpdate=true;g.computeVertexNormals();
  };
  return {pool:fluid,get active(){return t>=0;},reset,
    start(xx,zz,rr){if(t>=0)return;x=xx;z=zz;R=rr;ground=mark(x);startY=o.position.y;seed=x*.37;
      const c=cos(o.rotation.z),s=sin(o.rotation.z);
      for(let j=0;j<V.length;j+=3){V[j]=source[j]*c-source[j+1]*s;V[j+1]=source[j]*s+source[j+1]*c;V[j+2]=source[j+2];}
      t=0;fluid.position.set(x,ground,z);fluid.visible=true;o.visible=false;form();
    },
    step(dt){if(t<0||t>=2.78)return;t+=dt;form();}
  };
}
