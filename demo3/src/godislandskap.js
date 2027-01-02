// Original candy hills in real 3D, set behind the playable lane. No collision,
// particles or new gameplay objects. Each island has two staggered relief bands.
import * as T from 'three';
import { K } from './kvalitet.js';
import { slump } from './bygge.js';
const {sin,cos,PI,max,min}=Math;
const mix=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{const u=max(0,min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
const PALETTES=[
  ['#158c56','#50d18b','#b5f4b4','#fff4d8'], // mint
  ['#ba401a','#f7a021','#ffdb71','#fff0bc'], // orange
  ['#a51d41','#eb426a','#ff9eae','#fff0e7'], // raspberry
  ['#6633aa','#a871e3','#d6acff','#f6e5ff'], // grape
  ['#087f98','#22b9c9','#8de7df','#e3ffff'], // blue raspberry
  ['#a87705','#e8b125','#ffe073','#fff1c0']  // lemon
];
const SEG=36;
export function godislandskap(scen,land){
  const light=K.niva==='latt'||K.niva==='av', N=light?12:18, M=light?24:SEG;
  const r=slump(15631), chunks=new Map(), mats=[
    new T.MeshStandardMaterial({vertexColors:true,roughness:.72,envMapIntensity:.35}),
    new T.MeshStandardMaterial({vertexColors:true,roughness:.38,envMapIntensity:.55})
  ];
  const chunk=(x,kind)=>{
    const bin=Math.floor(x/32),key=bin+'/'+kind;
    if(!chunks.has(key))chunks.set(key,{P:[],C:[],I:[],kind,bin});
    return chunks.get(key);
  };
  const hill=(x,z,rx,rz,H,index,layer,kind)=>{
    const o=chunk(x,kind), base=o.P.length/3, p=PALETTES[index%PALETTES.length].map(f=>new T.Color(f)), c=new T.Color(), seed=r()*PI*2, tilt=(r()-.5)*rx*.4;
    for(let i=0;i<=N;i++){
      const t=i/N, theta=t*PI/2, outward=sin(theta), h=cos(theta)**(kind?1.12:.72);
      for(let j=0;j<=M;j++){
        const a=j/M*PI*2, wave=1+.09*sin(a*3+seed)*outward+.055*cos(a*5-seed);
        const X=x+rx*outward*cos(a)*wave+tilt*h, Z=z+rz*outward*sin(a)*wave, Y=-.21+H*h*(1+.055*sin(a*3+seed)*outward);
        o.P.push(X,Y,Z);
        // Colored translucent-looking body, a distinct creamy cap on selected hills,
        // and a thin confection layer rather than an arbitrary pink wash.
        const n=.5+.5*sin(a*4+theta*6+seed), k=ss(0,.68,h);
        c.copy(p[0]).lerp(p[1],ss(.03,.46,h)).lerp(p[2],.44*k);
        if(!kind){
          const stripe=ss(.065,.025,Math.abs(h-.36-.04*sin(a*3+seed)));
          c.lerp(p[3],stripe*.60);c.lerp(p[3],ss(.70,.80,h+.035*sin(a*5+seed))*.83);
        } else {c.lerp(p[2],.14*ss(.45,.95,h));}
        c.multiplyScalar((.94+.10*n)*(layer?.93:1));o.C.push(c.r,c.g,c.b);
        if(i<N&&j<M){const k0=base+i*(M+1)+j;o.I.push(k0,k0+1,k0+M+1,k0+1,k0+M+2,k0+M+1);}
      }
    }
  };
  // Broad hills define the back of the islands; smaller candy mounds overlap
  // in front to break the flat silhouette, leaving a clear plane of play.
  for(const [a,b] of land){
    for(let row=0;row<2;row++){
      const far=row===1;
      for(let x=a+5+(far?3:0);x<b-4;){
        const rx=min(far?9.8:7.0, x-a-.5,b-x-.5)*( .75+.25*r());
        if(rx>1.8){
          const z=far?-23.7-r()*1.7:-15.3-r()*1.0, rz=far?4.7+r()*1.1:3.0+r()*.9;
          const h=far?5.0+2.6*r():2.1+2.5*r(), index=(Math.floor((x-a)/8)+Math.floor(a/37)+row*2+600)%6;
          hill(x,z,rx,rz,h,index,row,(Math.floor(x/12)+row+600)%3===0?0:1);
        }
        x+=far?11.2+r()*4.1:7.4+r()*3.2;
      }
    }
  }
  const meshes=[];
  for(const d of chunks.values()){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.P,3));g.setAttribute('color',new T.Float32BufferAttribute(d.C,3));g.setIndex(d.I);g.computeVertexNormals();g.computeBoundingSphere();
    const o=new T.Mesh(g,mats[d.kind]);o.name='godis-relief-'+(d.kind?'gele':'skum');o.receiveShadow=true;scen.add(o);meshes.push(o);
  }
  return meshes;
}
