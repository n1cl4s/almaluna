// Lösgodisdalens visuella strand. Ingen kollision eller spelmekanik: den
// befintliga markfunktionen och sjöarnas återkastningsytor är oförändrade.
import * as T from 'three';
import { GLSL, slump, tid } from './bygge.js';
import { K as KVAL } from './kvalitet.js';
import { godislandskap } from './godislandskap.js';
import { lin } from './godismaterial.js';
import { GODIS_LJUS, GODIS_PASTELL, GODIS_KULOR, GODIS_TROLL, GODIS_POP, GODIS_POP_DJUP, GODIS_MAX, DAL_LEK, godisPastell } from './miljostil.js';
const REF = { '#f77fa9':'#efb1d6','#ffb762':'#edb5d7','#c77bd9':'#d8b5e7','#f7b386':'#f2c3d6','#ffddb0':'#ffe0d3','#fa4393':'#f4b4d2','#ffd13e':'#ffe1a0','#29d3bb':'#a3ded0','#ffd6b9':'#f8d7dc','#205b97':'#8c91c5','#1999bd':'#a4c6e2','#30d8d0':'#b0e1e3','#70c7f5':'#e9b9de','#c4d6ff':'#eac3eb','#f4bade':'#f7d1df','#528cc4':'#b2a5dd' };
const pal=(ny,gammal)=>lin(GODIS_LJUS?godisPastell(ny,REF[ny]||ny):gammal);
const { sin, cos, max, min, PI } = Math;
const VATTEN = -.94;
const FARG = ['#fa578f','#ffb43a','#65ce86','#a17ce1','#47c6d9','#f38b59','#f59dc7','#edda50'].map((f,i)=>godisPastell(f,['#f7acd0','#ffdaa0','#afdfbe','#d5b5e8','#a7dce3','#f9c4a9','#f7cde5','#f8e5aa'][i]));
const profil = [[-20.2,-1.08],[-20.1,-.77],[-19.8,-.34],[-19.3,-.08],[-18.6,0],[-13,0],[-8,0],[-4,0],[-2,0],[-1.2,0],[0,0],[1.2,0],[1.9,0],[2.12,-.055],[2.40,-.22],[2.65,-.48],[2.78,-.78],[2.81,-1.08]];

// Hela banan ligger precis på havsnivån, i stället för en sex meter hög kaka.
// En sammanhängande ovansida med mjukt rundad kant, utan lodräta väggplan.
export function strandGeo(a, b) {
  const N = Math.max(2,Math.ceil((b-a)/1.2)), X = [[a-.38,-1.08],[a-.32,-.65],[a-.17,-.20]];
  for(let i=0;i<=N;i++) X.push([a+(b-a)*i/N,0]);
  X.push([b+.17,-.20],[b+.32,-.65],[b+.38,-1.08]);
  const P=[], I=[], u=[], L=profil.length;
  for(let i=0;i<X.length;i++){
    const [x,dy]=X[i];
    for(let j=0;j<L;j++){
      const [z,y]=profil[j], k=Math.abs(z)>1.2?Math.min(1,(Math.abs(z)-1.2)/.8):0;
      const zz=z+k*(.18*sin(x*.37)+.11*sin(x*.91+1.5));
      P.push(x, Math.min(dy,y), zz); u.push(x/8,z/8);
      if(i<X.length-1&&j<L-1){const n=i*L+j; I.push(n,n+1,n+L,n+L,n+1,n+L+1);}
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  g.setIndex(I); g.computeVertexNormals(); return g;
}

export function godisstrand(scen, land, lakes) {
  const m=new T.MeshStandardMaterial({roughness:.80,metalness:0,envMapIntensity:DAL_LEK?.28:.35});
  m.onBeforeCompile = s => {
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vStrand;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvStrand=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vStrand; ${GLSL}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
      vec2 q=vStrand.xz;
      float n=brus(q*.36), fine=mix(.5,brus(q*22.),1.-smoothstep(.20,.90,22.*max(length(dFdx(q)),length(dFdy(q)))));
      // Blanka stenar och rutmönster ersätts av en mjuk nougatmatta.
      float v=.5+.5*sin(q.x*.032+sin(q.x*.017)*.7);
      vec3 side=mix(${pal('#f77fa9','#ec7895')},${pal('#ffb762','#edb371')},v);
      side=mix(side,${pal('#c77bd9','#b97aba')},smoothstep(4.,15.,-q.y)*.65);
      ${DAL_LEK?`// Warm fruit-pigmented terrain, contrasting greens, gold, violet and red.
      vec3 fruit=mix(${lin('#f1b85c')},${lin('#79c970')},smoothstep(-.30,.45,sin(q.x*.072)));
      fruit=mix(fruit,${lin('#d975a5')},smoothstep(.42,.85,sin(q.x*.105+1.6))*.82);
      fruit=mix(fruit,${lin('#7bd8cb')},smoothstep(.35,.8,sin(q.x*.046+2.1))*smoothstep(2.4,8.,abs(q.y)));
      side=mix(side,fruit,.78);`:""}
      side*=${GODIS_POP_DJUP? ".78":GODIS_LJUS? ".88":".78"}+${GODIS_POP_DJUP?'.35':'.26'}*n+.15*fine;
      float way=abs(q.y+.05+.07*sin(q.x*.43));
      vec3 path=mix(${pal('#f7b386','#edbc99')},${pal('#ffddb0','#ffdbb0')}, n);
      ${DAL_LEK?`path=mix(${lin('#d8a267')},${lin('#ffe1ac')},n*.76+.15);
      // Softly baked, irregular crumb; no tiled pattern to distract from jumping.
      path*=.93+.09*fine+.06*brus(q*3.1);`:""}
      path*=${GODIS_LJUS? ".93":".86"}+.15*fine;
      // Fyra mjukt böljande fruktremmar, en tunn detalj utanför löpytan.
      float edge=abs(way-1.42-.04*sin(q.x*.65));
      float ribbon=1.-smoothstep(.15,.24,edge);
      float stripe=sin(q.x*1.95+q.y*2.7+.6*sin(q.x*1.15));
      vec3 candy=mix(${pal('#fa4393','#ef4888')},${pal('#ffd13e','#ffc23d')},smoothstep(-.4,.4,stripe));
      candy=mix(candy,${pal('#29d3bb','#37c3a7')},smoothstep(.45,.82,sin(q.x*1.56+2.6))*.88);
      vec3 col=mix(side,path,1.-smoothstep(1.13,1.30,way));
      col=mix(col,candy,ribbon*.82);
      float lip=smoothstep(.03,.58,-vStrand.y);
      col=mix(col,${DAL_LEK?lin('#f5d2a7'):pal('#ffd6b9','#f4dfc7')}*(.78+.20*brus(vec2(q.x*7.,vStrand.y*5.))),lip);
      diffuseColor.rgb=col;`);
    if(GODIS_TROLL) s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * ${DAL_LEK?'.07':GODIS_POP_DJUP?'.13':GODIS_POP?'.24':'.16'};`);
  };
  m.customProgramCacheKey=()=> 'godisstrand-v1/'+GODIS_LJUS+'/'+GODIS_PASTELL+'/'+GODIS_KULOR+'/'+GODIS_TROLL+'/'+GODIS_POP+'/'+GODIS_POP_DJUP+'/'+GODIS_MAX+'/'+DAL_LEK;
  const surfaces=[];
  for(const [a,b] of land){
    const o=new T.Mesh(strandGeo(a,b),m);o.name='godis-strand-socker';o.receiveShadow=true;scen.add(o);surfaces.push(o);
  }
  // Ett sammanhängande blått vattenplan både i sjöarna och framför golvets
  // tunna kant. Procedurala vindvågor och himmelsreflexer, ingen ny fysik.
  const water=new T.ShaderMaterial({fog:false,uniforms:{...tid},vertexShader:`
    varying vec3 w; void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}
  `,fragmentShader:`varying vec3 w; uniform float uT; ${GLSL}
    void main(){
      vec2 p=w.xz;
      float d=length(cameraPosition-w);
      vec3 V=normalize(cameraPosition-w);
      float a=sin(p.x*.90+p.y*2.9+uT*1.32+.7*sin(p.x*.41));
      float b=sin(p.x*1.75-p.y*5.2-uT*1.64);
      float c=sin(p.x*.38+p.y*9.4+uT*1.2+sin(p.x*.82));
      vec3 N=normalize(vec3(.045*a+.030*b,1.,.10*a+.074*b+.029*c));
      float fres=pow(1.-clamp(dot(N,V),0.,1.),3.);
      float nearBank=1.-smoothstep(2.7,8.,abs(p.y));
      float depth=brus(p*.31);
      vec3 base=mix(${pal('#205b97','#163e70')},${pal('#1999bd','#177ca3')},.42+.4*depth);
      base=mix(base,${pal('#30d8d0','#29c1bf')},nearBank*.38);
      vec3 sky=mix(${pal('#70c7f5','#59b8ec')},${pal('#c4d6ff','#b3c9f5')},.38+.25*a+.13*b);
      float cloud=smoothstep(.55,.82,brus(vec2(p.x*.18+a*.15,p.y*.83+b*.12)));
      sky=mix(sky,${pal('#f4bade','#e9c2de')},cloud*.42);
      vec3 col=mix(base,sky,${GODIS_POP_DJUP?'.12+.55':'.18+.62'}*fres);
      float spec=pow(max(0.,dot(N,normalize(V+normalize(vec3(-.57,.66,.48))))),44.);
      col+=vec3(.90,.77,.60)*spec*.35;
      float streak=smoothstep(.89,.99,.5+.5*sin(p.y*8.6+p.x*.47+a*.86+uT*.8));
      col+=vec3(.19,.39,.45)*streak*.12*(1.-smoothstep(14.,55.,d));
      col=mix(col,${pal('#528cc4','#347dac')},smoothstep(39.,92.,d)*${GODIS_POP?'.35':'.65'});
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const ocean=new T.Mesh(new T.PlaneGeometry(land.at(-1)[1]-land[0][0]+60,88).rotateX(-PI/2),water);
  ocean.position.set((land[0][0]+land.at(-1)[1])/2,VATTEN,-12);ocean.name='godis-vatten';scen.add(ocean);
  // Små gelélinser i grupper vid kanterna. Instanser per kuststräcka för
  // billigare ritning och avståndsculling. Inget godis i själva löpytan.
  const pebbleGeo=new T.SphereGeometry(1,12,8), pebbleMat=new T.MeshStandardMaterial({roughness:.31,metalness:0,envMapIntensity:.55});
  const dummy=new T.Object3D(), color=new T.Color(), rnd=slump(98231), groups=[];
  for(const [a,b] of land) for(let x=a+.70;x<b-.65;x+=14){
    const end=min(x+14,b-.65), data=[];
    for(let xx=x;xx<end;xx+=(KVAL.niva==="latt"||KVAL.niva==="av" ? .87 : .58)){
      for(const row of [0,1,2]){
        if(rnd()<.16)continue;
        const X=xx+(rnd()-.5)*.24, size=.095+rnd()*.16;
        // Front row stays low, rear shore can hold slightly bigger sweets.
        const Z=row===0?1.86+rnd()*.18:-1.85-(row-1)*.52-rnd()*.35;
        const Y=size*.42, f=FARG[Math.floor(rnd()*FARG.length)];
        data.push([X,Y,Z,size,f,rnd()*PI]);
      }
    }
    if(!data.length)continue;
    const o=new T.InstancedMesh(pebbleGeo,pebbleMat,data.length);o.name='godis-strand-linser';
    for(let i=0;i<data.length;i++){
      const [X,Y,Z,size,f,rot]=data[i];
      dummy.position.set(X,Y,Z);dummy.scale.set(size*1.16,size*.74,size*.90);dummy.rotation.set(.16,rot,0);dummy.updateMatrix();
      o.setMatrixAt(i,dummy.matrix);o.setColorAt(i,color.set(f));
    }
    o.computeBoundingSphere();scen.add(o);groups.push(o);
  }
  // Diskreta flytande bitar längs sjöarnas bortre kanter, aldrig i vägen.
  const floating=[];
  for(const [a,b] of lakes)for(let x=a+1.5;x<b-1;x+=1.75+rnd()*1.7)
    floating.push([x,VATTEN+.035,-3.3-rnd()*5,.10+rnd()*.13,FARG[Math.floor(rnd()*FARG.length)],rnd()*PI]);
  const bits=new T.InstancedMesh(pebbleGeo,pebbleMat,floating.length);bits.name='godis-vatten-linser';
  floating.forEach(([X,Y,Z,size,f,rot],i)=>{
    dummy.position.set(X,Y,Z);dummy.rotation.set(0,rot,.16);dummy.scale.set(size*1.18,size*.65,size);dummy.updateMatrix();
    bits.setMatrixAt(i,dummy.matrix);bits.setColorAt(i,color.set(f));
  });bits.computeBoundingSphere();scen.add(bits);
  const relief=DAL_LEK?godislandskap(scen,land):[];
  return {surfaces,ocean,groups,relief};
}
