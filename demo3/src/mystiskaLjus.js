// Små bioluminiscenta punkter. Ett punktnät per bana, 16 närmaste ljus i världens
// befintliga material. Ingen PointLight, ingen ny allokering under en bild.
import * as T from 'three';
import { tid } from './bygge.js';
const ANTAL = 16, CYAN = new T.Color('#5ae8ff'), GULD = new T.Color('#ffd890');
export const MYSTLJUS = {
  uMystP: { value: Array.from({ length: ANTAL }, () => new T.Vector4()) },
  uMystC: { value: Array.from({ length: ANTAL }, () => new T.Vector3()) },
  uMystN: { value: 0 }
};
export const slackaMystljus = () => { MYSTLJUS.uMystN.value = 0; };
export const puls = (t, fas, hz) => 1 + .15 * Math.sin(t * Math.PI * 2 * hz + fas);
export function mystiskaLjus(scen, mark, torr, blommor) {
  const P = [], D = [], källor = [];
  const lagg = (x, y, z, flyg, storlek) => {
    const i = källor.length, fas = i * 2.399963, hz = .2 + .3 * ((i * 37 % 101) / 100), guld = i % 5 === 4, radie = 1 + .8 * ((i * 53 % 101) / 100);
    källor.push({ x, y, z, flyg, fas, hz, guld, radie });
    P.push(x, y, z); D.push(fas, hz, guld ? 1 : 0, storlek * (flyg ? -1 : 1));
  };
  for (const b of blommor) lagg(b.x, b.y, b.o.position.z, false, .24);
  // Eldflugorna håller sig över marken, aldrig inne i de lila sjöarna.
  for (let x = -6; x < 899; x += 2.9) {
    const y = mark(x), k = x * 1.37;
    if (torr(x)) lagg(x + .22 * Math.sin(k), y + .48 + 1.7 * (.5 + .5 * Math.sin(k * .43)), -.8 - 1.7 * (.5 + .5 * Math.cos(k)), true, .20);
  }
  källor.sort((a, b) => a.x - b.x);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('dataLjus', new T.Float32BufferAttribute(D, 4));
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false,
    uniforms: { ...tid, px: { value: 720 } },
    vertexShader: `attribute vec4 dataLjus; uniform float uT, px; varying float styr, guld;
      void main(){ vec3 p = position; float f = dataLjus.x;
        if(dataLjus.w < 0.) p.xy += vec2(.18*sin(uT*.55+f), .12*cos(uT*.43+f));
        vec4 mv = modelViewMatrix * vec4(p,1.); gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(abs(dataLjus.w) * px * projectionMatrix[1][1] / max(1., -mv.z), 1.5, 28.);
        styr = 1. + .15*sin(uT*6.2831853*dataLjus.y+f); guld = dataLjus.z;
      }`,
    fragmentShader: `varying float styr, guld; void main(){
      float r = length(gl_PointCoord*2.-1.); if(r>1.) discard;
      vec3 f = mix(vec3(${CYAN.r}, ${CYAN.g}, ${CYAN.b}), vec3(${GULD.r}, ${GULD.g}, ${GULD.b}), guld);
      float a = (.48*exp(-r*r*5.) + .42*smoothstep(.32,.08,r)) * (1.-r) * styr;
      gl_FragColor = vec4(f*a,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  });
  const o = new T.Points(g, m); o.renderOrder = 3; o.frustumCulled = false; scen.add(o);
  const avst = new Float64Array(ANTAL), xyz = new Float64Array(ANTAL * 3), rad = new Float64Array(ANTAL), farg = new Float64Array(ANTAL), styr = new Float64Array(ANTAL), q = new T.Vector3();
  let n = 0, cx = 0, cy = 0;
  const kandidat = (x, y, z, r, gul, p) => {
    const d = (x-cx)**2 + (y-cy)**2 + z*z*.30; if (n === ANTAL && d >= avst[ANTAL-1]) return;
    let j = Math.min(n, ANTAL-1); if (n < ANTAL) n++;
    while (j > 0 && avst[j-1] > d) { avst[j]=avst[j-1]; rad[j]=rad[j-1]; farg[j]=farg[j-1]; styr[j]=styr[j-1]; const i=j*3; xyz[i]=xyz[i-3]; xyz[i+1]=xyz[i-2]; xyz[i+2]=xyz[i-1]; j--; }
    avst[j]=d; rad[j]=r; farg[j]=gul; styr[j]=p; xyz[j*3]=x; xyz[j*3+1]=y; xyz[j*3+2]=z;
  };
  return { källor, o, rita(cam, x, y, stj, bok, px) {
    cx=x; cy=y; n=0; const t=tid.uT.value; m.uniforms.px.value=px;
    let a=0, b=källor.length; while(a<b) { const i=(a+b)>>1; if(källor[i].x<x-24) a=i+1; else b=i; }
    for(let i=a;i<källor.length;i++) { const k=källor[i]; if(k.x>x+24) break;
      kandidat(k.x+(k.flyg ? .18*Math.sin(t*.55+k.fas):0), k.y+(k.flyg ? .12*Math.cos(t*.43+k.fas):0), k.z, k.radie, k.guld, puls(t,k.fas,k.hz)*.55);
    }
    for(let i=0;i<stj.length;i++) { const s=stj[i]; if(!s.tagen && Math.abs(s.x-x)<24) kandidat(s.x,s.y+Math.sin(t*2.4+s.x*.7)*.06,.15,1.15,false,puls(t,s.x,.25)*.46); }
    for(let i=0;i<bok.length;i++) { const s=bok[i]; if(!s.tagen && Math.abs(s.x-x)<24) kandidat(s.x,s.g.position.y,.15,1.6,false,puls(t,s.x,.32)*.65); }
    for(let j=0;j<n;j++) { q.set(xyz[j*3],xyz[j*3+1],xyz[j*3+2]).applyMatrix4(cam.matrixWorldInverse); MYSTLJUS.uMystP.value[j].set(q.x,q.y,q.z,1/(rad[j]*rad[j])); const c=farg[j]?GULD:CYAN; MYSTLJUS.uMystC.value[j].set(c.r*styr[j],c.g*styr[j],c.b*styr[j]); }
    MYSTLJUS.uMystN.value=n;
  }};
}

// Läsbar mossa på den faktiska kollisionskantens höjd. Statiska plattor
// samlas i ett nät och rörliga i ett instansnät. Inga falska broar över gap.
export function lysandeKanter(scen, plattor, rorliga, kameraX) {
  const P = [], I = [], C = [], f = new T.Color('#3ad8c0');
  const dynamiska = plattor.filter(p => p.typ === 'gunga' || p.typ === 'matta');
  const mat = new T.MeshStandardMaterial({ color: '#124c53', emissive: f, emissiveIntensity: .45, roughness: 1, side: T.DoubleSide, vertexColors: true });
  for (const p of plattor) {
    if (p.typ !== 'sten' || p.x1-p.x0<.12 || p.x0>950) continue;
    const n=Math.max(2,Math.ceil((p.x1-p.x0)/.24)), off=P.length/3;
    for(let i=0;i<=n;i++) { const x=p.x0+(p.x1-p.x0)*i/n, y=p.yAt(x), b=.05+.045*(.5+.5*Math.sin(x*33.1));
      P.push(x,y+.018,.72,x,y-b,.74); const k=.48+.45*(.5+.5*Math.sin(x*44.7)); C.push(k,k,k,k*.32,k*.32,k*.32);
      if(i){const j=off+2*i; I.push(j-2,j-1,j,j-1,j+1,j);}
    }
  }
  if(P.length) { const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(P,3)); g.setAttribute('color',new T.Float32BufferAttribute(C,3)); g.setIndex(I); g.computeVertexNormals(); const o=new T.Mesh(g,mat); o.frustumCulled=false; scen.add(o); }
  if(!dynamiska.length) return;
  const kant=new T.InstancedMesh(new T.PlaneGeometry(1,.065),new T.MeshStandardMaterial({color:'#124c53',emissive:f,emissiveIntensity:.35,roughness:1,side:T.DoubleSide}),dynamiska.length);
  kant.count=0; kant.frustumCulled=false; kant.instanceMatrix.setUsage(T.DynamicDrawUsage); scen.add(kant);
  const m=new T.Matrix4();
  rorliga.push(() => { let n=0; const kx=kameraX(); for(const p of dynamiska) { const x=(p.x0+p.x1)*.5,w=p.x1-p.x0; if(w<.1||Math.abs(x-kx)>24) continue; m.makeScale(w,1,1).setPosition(x,p.yAt(x)-.02,p.typ==='matta'?.72:.16); kant.setMatrixAt(n++,m); } kant.count=n; kant.instanceMatrix.needsUpdate=true; });
}
