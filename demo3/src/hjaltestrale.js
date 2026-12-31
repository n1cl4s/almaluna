// Enstaka ljuskilar genom trädkronorna. All geometri och allt damm skapas vid banbygget.
import * as T from 'three';
import { K, FX } from './kvalitet.js';
import { tid, slump, GLSL } from './bygge.js';

const SOL = [-520, 1050], Z = -.65, DAMM = 40, GULD = new T.Color('#ffd890');
// Två lokala ljuspunkter, redan omräknade till kamerans koordinater före renderingen.
export const HJALTE_LJUS = { uHjSol: { value: [new T.Vector4(), new T.Vector4()] } };
export const slackaHjaltesol = () => { const p = HJALTE_LJUS.uHjSol.value; p[0].w = p[1].w = 0; };
const bland = (a, b, t) => a + (b - a) * t;
const material = () => new T.ShaderMaterial({
  transparent: true, depthWrite: false, depthTest: true, fog: false, side: T.DoubleSide, forceSinglePass: true, blending: T.AdditiveBlending,
  uniforms: { ...tid, farg: { value: GULD } },
  vertexShader: `attribute float slag; varying vec2 v; varying vec2 w; varying float typ;
    void main(){ v = uv; typ = slag; w = (modelMatrix * vec4(position, 1.)).xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `uniform float uT; uniform vec3 farg; varying vec2 v,w; varying float typ; ${GLSL}
    void main(){ float andning = 1. + .05 * sin(uT * .628319); float a;
      if (typ < .5) {
        float kant = 1. - smoothstep(.15, .5, abs(v.x - .5));
        float n = fbm(vec2(w.x * .65 - uT * .0325, w.y * .38 + uT * .019));
        a = .35 * kant * mix(1., .3, v.y) * (.7 + .3 * n);
        a *= smoothstep(0., .045, v.y) * (1. - smoothstep(.94, 1., v.y));
      } else if (typ < 1.5) {
        vec2 q = (v - .5) * 2.; float r = length(q);
        // En varm glipa: stark kärna och små brutna bladkanter, ingen rund solskiva.
        float blad = brus(q * 7. + vec2(3.2, 1.5));
        float halo = exp(-r*r*5.) * (1. - smoothstep(.72, 1., r));
        float rim = smoothstep(.42,.64,blad) * smoothstep(.17,.33,r) * (1.-smoothstep(.40,.78,r));
        a = halo * (.72 + .24 * blad) + .25 * rim;
      } else {
        vec2 q = (v - .5) * 2.; float r = dot(q,q);
        a = 1.25 * pow(max(0., 1.-r), 2.);
      }
      gl_FragColor = vec4(farg * a * andning, 1.);
    }`
});
const dammMaterial = () => new T.ShaderMaterial({
  transparent: true, depthWrite: false, depthTest: true, fog: false, blending: T.AdditiveBlending,
  uniforms: { ...tid, farg: { value: GULD }, pxH: { value: 540 } },
  vertexShader: `attribute vec4 korn; attribute vec4 kil; uniform float uT, pxH; varying float a;
    void main(){
      float t = korn.x + .052 * sin(uT * .19 + korn.z);
      float s = korn.y + .053 * sin(uT * .33 + korn.z * 1.7);
      float bredd = mix(kil.z, kil.w, t);
      vec3 p = vec3(mix(kil.x, 0., t) + s * bredd, mix(kil.y, 0., t), position.z);
      vec4 mv = modelViewMatrix * vec4(p,1.);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = clamp(pxH * projectionMatrix[1][1] * (.030 + .018 * korn.w) / max(1., -mv.z), 1.2, 5.);
      a = (.60 + .24 * sin(uT * (3.15 + 2.4 * korn.w) + korn.z)) * mix(1., .55, t);
    }`,
  fragmentShader: `uniform vec3 farg; varying float a;
    void main(){ vec2 q = (gl_PointCoord - .5) * 2.; float r = dot(q,q);
      gl_FragColor = vec4(mix(farg, vec3(1., .94, .72), .5) * a * pow(max(0., 1.-r), 2.), 1.); }`
});

export function hjaltestralar(scen, mark, markYZ) {
  const mat = material(), dm = dammMaterial(), L = [], v = new T.Vector3(), ljus = HJALTE_LJUS.uHjSol.value;
  let niva = '', sistA = null, sistB = null;
  /** x är träffpunkten; toppens x räknas alltid från samma höga punkt. */
  function hjaltestrale(x, yTopp, yMark, bredd = 3.2) {
    const h = yTopp - yMark, dx = (SOL[0] - x) * h / (SOL[1] - yMark), w0 = .9, r = slump(Math.round(x * 91 + 45));
    const P = [], U = [], S = [], I = [];
    const vertex = (X, Y, z, u, t, typ) => { P.push(X,Y,z); U.push(u,t); S.push(typ); return S.length-1; };
    const quad = (a,b,c,d,typ) => { const i = vertex(...a,0,0,typ); vertex(...b,1,0,typ); vertex(...c,0,1,typ); vertex(...d,1,1,typ); I.push(i,i+2,i+1,i+1,i+2,i+3); };
    // Faktisk kil med fyra hörn, inte ett rektangulärt plan med lutning.
    quad([dx-w0/2,h,0],[dx+w0/2,h,0],[-bredd/2,.035,0],[bredd/2,.035,0],0);
    quad([dx-1.10,h-.94,0],[dx+1.10,h-.94,0],[dx-1.10,h+.94,0],[dx+1.10,h+.94,0],1);
    // Mjuk ellips följer terrängens höjd, även på sneda stigar.
    const NX = 6, NZ = 4, start = S.length;
    for(let j=0;j<=NZ;j++) for(let i=0;i<=NX;i++){
      const u=i/NX,t=j/NZ, X=(u-.5)*Math.min(bredd,3), z=(t-.5)*2.5;
      const wy = z+Z > 0 ? mark(x+X) : markYZ(x+X,z+Z);
      vertex(X,wy-yMark+.045,z,u,t,2);
      if(i && j){const a=start+j*(NX+1)+i; I.push(a-NX-2,a-1,a-NX-1,a-NX-1,a-1,a);}
    }
    const g = new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(P,3)); g.setAttribute('uv',new T.Float32BufferAttribute(U,2)); g.setAttribute('slag',new T.Float32BufferAttribute(S,1)); g.setIndex(I); g.computeBoundingSphere();
    const o = new T.Mesh(g, mat); o.position.set(x,yMark,Z); o.renderOrder = 4.1; o.userData.lager = FX; o.layers.set(FX); o.visible = L.length < 2; o.name = 'Hjältestråle';
    scen.add(o);
    const dp = [], korn = [], kil = [];
    for(let i=0;i<DAMM;i++) { dp.push(0,0,-.045+r()*.09); korn.push(.10+r()*.80,(r()-.5)*.57,r()*Math.PI*2,r()); kil.push(dx,h,w0,bredd); }
    const dg = new T.BufferGeometry(); dg.setAttribute('position',new T.Float32BufferAttribute(dp,3)); dg.setAttribute('korn',new T.Float32BufferAttribute(korn,4)); dg.setAttribute('kil',new T.Float32BufferAttribute(kil,4));
    // Positionsräkningen ligger helt i vertexshadern; använd kilens verkliga gränser.
    dg.boundingSphere = g.boundingSphere.clone();
    const d = new T.Points(dg,dm); d.position.copy(o.position); d.renderOrder=4.2; d.userData.lager=FX; d.layers.set(FX); d.visible=o.visible && K.niva !== 'av'; d.name='Hjältestrålens damm'; scen.add(d);
    const q={x,y:yMark,dx,h,bredd,o,d,antal:I.length,mitt:x+dx*.5}; L.push(q); return q;
  }
  return { L, hjaltestrale,
    rita(cam, pxH) {
      // Max två aktiva strålar. Förgrunden ritas efter dem (ordning 7) och skymmer naturligt.
      const kx = cam.position.x, halv = Math.abs(cam.position.z-Z)*Math.tan(cam.fov*Math.PI/360)*cam.aspect+4;
      let a=null,b=null, da=Infinity,db=Infinity;
      for(const q of L){const d=Math.abs(q.mitt-kx); if(d>halv+Math.abs(q.dx)*.5+q.bredd) continue; if(d<da){b=a;db=da;a=q;da=d;}else if(d<db){b=q;db=d;}}
      if(niva!==K.niva || a!==sistA || b!==sistB){
        const av=K.niva==='av', latt=K.niva==='latt'; niva=K.niva; sistA=a;sistB=b;
        for(const q of L){q.o.visible=q===a||q===b;q.d.visible=q.o.visible&&!av;q.o.geometry.setDrawRange(0,av?6:q.antal);q.d.geometry.setDrawRange(0,latt?DAMM/2:DAMM);}
      }
      dm.uniforms.pxH.value=pxH;
      slackaHjaltesol();
      if(K.niva==='av') return;
      for(let i=0;i<2;i++){const q=i?b:a;if(!q) continue;v.set(q.x,q.y+.55,Z).applyMatrix4(cam.matrixWorldInverse);ljus[i].set(v.x,v.y,v.z,1.);}
    }
  };
}
