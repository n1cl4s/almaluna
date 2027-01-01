// Byggklossar: allt fast i banan slås ihop till få stora nät med samma material, så att ljuset och stilen blir gemensam.
import * as T from 'three'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'; import { sol, kant, KANT_FARG } from './figurmaterial.js'; import { K as KVAL } from './kvalitet.js'; import { NY_RELIEF } from './miljostil.js';
export { kant };
export const gen = { uGen: { value: new T.Vector3(1.1, 1.0, .35) } }, lampa = { uLampa: { value: .12 } };
// temats ljus på kanter, löv och lampor. Skolgården har egna värden
export const temaLjus = (tema, skolgard) => { const c = new T.Color(tema.shaft); if (skolgard) { kant.uKantF.value.setRGB(...KANT_FARG); gen.uGen.value.set(1.1, 1.0, .35); lampa.uLampa.value = .12; } else { kant.uKantF.value.copy(c).multiplyScalar(.6); gen.uGen.value.set(c.r, c.g, c.b).multiplyScalar(1.05); lampa.uLampa.value = .34; } };
const { sin, cos, PI, max, min, abs, floor } = Math;
export const slump = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const tid = { uT: { value: 0 }, uVind: { value: 1 }, /* var de två står (x, y, x, y): gräs och blommor böjer sig undan. Långt bort = av */ uFot: { value: new T.Vector4(-999, 0, -999, 0) } };
export const GLSL = `float h21(vec2 p){ uvec2 q = uvec2(ivec2(p + 4096.5)); uint n = q.x * 1597334673u ^ q.y * 3812015801u; n = (n ^ (n >> 15u)) * 2246822519u; n ^= n >> 13u; return float(n & 0xffffffu) / 16777216.; }
float brus(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ return brus(p) * .55 + brus(p * 2.1 + 7.) * .28 + brus(p * 4.3 + 3.) * .17; }`;
// Lila betyder fara. basf drar lila och magenta i en bakgrund till banans grundfärg med samma ljushet; allt annat är orört
export const BASF = ([r, g, b]) => `vec3 basf(vec3 c){ float m = max(max(c.r, c.b), .0001), p = smoothstep(.00, .20, (min(c.r, c.b * 1.15) - c.g) / m) * smoothstep(.16, .42, c.b / m); return mix(c, vec3(${[r, g, b].map(v => v.toFixed(3)).join()}) * dot(c, vec3(.36, .44, .20)), p); }`;
const FINYTA = `float finyta(vec2 q){
  float w=max(length(dFdx(q)),length(dFdy(q)));
  float mask=1.-smoothstep(.22,.85,w);
  return (brus(q)-.5)*mask;
}`;
export const RELIEF = `vec3 reliefNormal(vec3 pos,vec3 norm,vec2 coord,float amount){
  vec3 dx=dFdx(pos),dy=dFdy(pos);
  vec3 rx=cross(dy,norm),ry=cross(norm,dx);
  float det=dot(dx,rx);
  float h=brus(coord);
  vec2 dh=vec2(dFdx(h),dFdy(h));
  float footprint=max(length(dFdx(coord)),length(dFdy(coord)));
  vec3 grad=sign(det)*(dh.x*rx+dh.y*ry)/max(abs(det),1e-8);
  grad *= (1.-smoothstep(.15,.65,footprint))*amount;
  // Limit normal deflection at grazing angles and geometry seams.
  grad *= min(1.,.32/max(length(grad),.001));
  return normalize(norm-grad);
}`;
const MUSTIG = `vec3 mustig(vec3 c){ float l = dot(c, vec3(.2126,.7152,.0722)); c = mix(vec3(l), c, 1.20); return c * (.92 + .13 * c); }`;
const c3 = h => { const c = new T.Color(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
// Mjuk kantbelysning och varmt genomsken, samma för hela världen
const KANT = `#include <lights_fragment_end>
  { vec3 Nv = normalize(normal), Vv = normalize(vViewPosition), UPv = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); reflectedLight.indirectDiffuse += diffuseColor.rgb * pow(1. - max(dot(Nv, Vv), 0.), 3.) * max(0., dot(Nv, UPv) * .6 + .4) * uKantF; }`;

// kantljusets och lampornas uniformer måste finnas i både sak- och markshadern
const medKant = (m, P = '') => { const f = m.onBeforeCompile; /* annars delar marken och sakerna shader, för omslaget ser likadant ut */ m.customProgramCacheKey = () => f.toString() + P; /* färgerna står i själva programmet, så varje tema behöver sitt eget */ m.onBeforeCompile = (s, r) => { f(s, r); Object.assign(s.uniforms, kant, lampa); s.fragmentShader = 'uniform vec3 uKantF; uniform float uLampa;\n' + s.fragmentShader; }; return m; };
// ---- fasta saker: typ 0 målat, 1 trä, 2 tegel, 3 takpannor, 4 metall, 5 sten, 6 fönsterglas, 7 gummi, 8 tänt fönster, 9 korrugerad plåt ----
export const sakMaterial = ({ kaustik = 0, farglyft = 0, detalj = 0 } = {}) => { const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: 0 }), relief=NY_RELIEF&&detalj&&KVAL.niva!=="latt"&&KVAL.niva!=="av";
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 mt; varying vec4 vM; varying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM = mt; vW = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vM; varying vec3 vW; float ru; ${MUSTIG} ${GLSL} ${detalj?FINYTA:""} ${relief?RELIEF:""}`).replace('#include <color_fragment>', `#include <color_fragment>
      int k = int(vM.x + .5); vec2 u = vM.zw; float sd = vM.y; ru = .82; vec3 c = diffuseColor.rgb; vec3 ljus = vec3(0.);
      if (k == 1) { float g = brus(vec2(u.x * 2.2 + sd * 31., u.y * 46. + 2.5 * brus(u * vec2(1.6, 7.) + sd * 9.))), kv = brus(vec2(u.x * 1.1, u.y * 6.) + sd * 17.); c *= .76 + .36 * g; c = mix(c, c * vec3(.68, .56, .50), smoothstep(.60, .80, kv) * .65); c *= .90 + .2 * sd; ru = .76; }
      else if (k == 2) { vec2 b = vec2(u.x / .44, u.y / .15); float rad = floor(b.y); b.x += mod(rad, 2.) * .5; vec2 id = vec2(floor(b.x), rad), f = fract(b); vec2 w = fwidth(b) + .02; float fog = min(smoothstep(0., .05 + w.x, f.x) * (1. - smoothstep(.95 - w.x, 1., f.x)), smoothstep(0., .12 + w.y, f.y) * (1. - smoothstep(.88 - w.y, 1., f.y))); float r = h21(id + 3.); c *= .74 + .46 * r; c = mix(c, c * vec3(1.18, .9, .78), step(.8, r)); c *= .9 + .2 * smoothstep(.2, .95, f.y); c = mix(${c3('#b9a08a')} * .75, c, mix(.55, 1., fog)); c *= .88 + .24 * fbm(u * .55); ru = .9; }
      else if (k == 3) { vec2 b = vec2(u.x / .34, u.y / .30); float rad = floor(b.y); b.x += mod(rad, 2.) * .5; vec2 f = fract(b); float r = h21(vec2(floor(b.x), rad)); float bow = smoothstep(.0, .30, f.y - .16 * abs(f.x - .5) * 2.); c *= (.72 + .4 * r) * mix(.55, 1., bow) * mix(.86, 1.08, 1. - abs(f.x - .5) * 2.); ru = .7; }
      else if (k == 4) { ru = .36; c *= .95 + .1 * brus(u * 5.); }
      else if (k == 5) { vec2 b = vec2(u.x / .62, u.y / .40); float rad = floor(b.y); b.x += mod(rad, 2.) * .5 + (h21(vec2(rad, 7.) + sd) - .5) * .35; vec2 id = vec2(floor(b.x), rad), f = fract(b); vec2 w = fwidth(b) + .015; float fm = min(smoothstep(.0, .05 + w.x, f.x) * (1. - smoothstep(.95 - w.x, 1., f.x)), smoothstep(.0, .09 + w.y, f.y) * (1. - smoothstep(.91 - w.y, 1., f.y))); float r = h21(id + sd * 13.), nn = fbm(u * 4.2 + id * 2.7); vec3 st = c * (.84 + .34 * r) * (.92 + .16 * f.y) * (.86 + .28 * nn); c = mix(c * .48, st, mix(.30, 1., fm)); ru = .9; }
      else if (k == 6) { vec2 f = u; float gl = smoothstep(.0, .02, sin((f.x + f.y) * 2.6 + sd * 6.) - .55) * .5; c = mix(${c3('#3f6f93')}, ${c3('#a9dcf2')}, clamp(f.y * .45 + .1 + .2 * sd, 0., 1.)) + gl * .25; ljus = c * .22; ru = .18; }
      else if (k == 7) { ru = .62; c *= .85 + .3 * step(.5, fract(u.x * 9.)); }
      else if (k == 8) { float g = brus(u * vec2(2.2, 1.3) + sd * 40.); c = mix(vec3(.93, .50, .16), vec3(1., .80, .42), clamp(u.y * .5 + .55 + .25 * (g - .5), 0., 1.)); c *= 1. - .30 * smoothstep(.52, .60, g) * step(u.y, .05); c += .16 * smoothstep(.0, .02, sin((u.x + u.y) * 2.6 + sd * 6.) - .72); ljus = c * uLampa; ru = .25; }
      else if (k == 10) { vec2 b = vec2(u.x / 1.15, u.y / 2.3); vec2 f = fract(b), w = fwidth(b) + .008; float sk = min(smoothstep(0., .012 + w.x, f.x) * (1. - smoothstep(.988 - w.x, 1., f.x)), smoothstep(0., .008 + w.y, f.y)); c *= mix(.80, 1., sk) * (.93 + .10 * fbm(u * vec2(1.4, .5))); c *= 1. - .16 * smoothstep(.55, .9, brus(vec2(u.x * 5., sd * 9. + u.y * .25))); ru = .85; }
      else if (k == 11) { float g = brus(u * vec2(.7, .35) + sd * 20.); c = mix(vec3(.050, .085, .088), vec3(.30, .38, .41), smoothstep(.25, .95, g * .7 + u.y * .16 + .2)); c += .07 * smoothstep(.0, .03, sin((u.x + u.y) * 1.9 + sd * 6.) - .6); ru = .16; }
      else if (k == 12) { float g = brus(u * vec2(1.6, .7) + sd * 30.); c *= .82 + .34 * g; c += c * .20 * smoothstep(.0, .03, sin((u.x + u.y) * 2.2 + sd * 6.) - .6); ljus = c * .30; ru = .14; }
      else if (k == 9) { float v = sin(u.x * 30.), q = clamp(1. - fwidth(u.x) * 12., 0., 1.); c *= .95 + .13 * v * q; c *= .95 + .09 * fbm(u * vec2(.8, .3) + sd * 9.); ru = .55; }
      else { c *= .94 + .12 * fbm(u * 2.4 + sd * 9.); }
      ${detalj ? `// Existing wood, stone and organic surfaces: filtered micro-roughness.
        if(k==0 || k==1 || k==3 || k==5){
          vec2 pq=u*(k==1?vec2(4.,24.):vec2(13.,17.));
          float d=finyta(pq), b=finyta(pq*.28+sd*9.);
          float ink=(d*.19+b*.16)*${detalj.toFixed(2)};
          c *= 1.+ink; ru=clamp(ru+d*.14*${detalj.toFixed(2)},.28,.97);
        }` : ""}
      ${farglyft ? `/* Ett svagt neutralt färggolv bara på mättade, ljusa detaljer. Mörk bark och bakgrunder får inget lyft. */ float fgMax = max(c.r, max(c.g, c.b)), fgMin = min(c.r, min(c.g, c.b)); float accent = smoothstep(.10, .36, fgMax - fgMin) * smoothstep(.13, .40, fgMax); ljus = max(ljus, max(c, vec3(0.)) * accent * ${farglyft.toFixed(2)});` : ""}
      diffuseColor.rgb = mustig(c);`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (relief ? `vec2 rq=u*(k==1?vec2(1.7,9.):vec2(5.,7.)); normal=reliefNormal(-vViewPosition,normal,rq,(k==0||k==1||k==3||k==5)?${(.032*detalj).toFixed(4)}:0.);` : ''))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = ru;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += ljus;' + KAUSTIK(kaustik)).replace('#include <lights_fragment_end>', KANT); if (kaustik) { Object.assign(s.uniforms, tid); s.fragmentShader = 'uniform float uT;\n' + LJUSNAT + s.fragmentShader; }
  }; return medKant(m, (kaustik ? 'k' + kaustik : '') + (farglyft ? 'farglyft' + farglyft : '') + (detalj?'fin'+detalj:'') + (relief?'relief':'')); };

const M4 = new T.Matrix4(), EU = new T.Euler(), QU = new T.Quaternion(), C = new T.Color();
export const laga = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s));
export class Bygg {
  constructor(seed = 1) { this.p = []; this.n = []; this.c = []; this.m = []; this.i = []; this.r = slump(seed); this.M = null; }
  // lägg till ett nät med färg, typ och läge; ao = mörkare nedtill
  lagg(g, farg, typ, M, { ao = 0, y0 = 0, yh = 1, uv = 0 } = {}) {
    const P = g.attributes.position, Nn = g.attributes.normal, o = this.p.length / 3, v = new T.Vector3(), n = new T.Vector3(), Mt = this.M ? M4.multiplyMatrices(this.M, M).clone() : M, nm = new T.Matrix3().getNormalMatrix(Mt), sd = this.r(); C.set(farg);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i); const u = uv ? [g.attributes.uv.getX(i) * uv[0], g.attributes.uv.getY(i) * uv[1]] : null, l = v.clone(); n.fromBufferAttribute(Nn, i); const an = [abs(n.x), abs(n.y), abs(n.z)], k = an[0] > an[1] && an[0] > an[2] ? 0 : an[1] > an[2] ? 1 : 2;
      const lu = u || (g.axel === 1 ? (k === 1 ? [l.x, l.z] : [l.y, k === 0 ? l.z : l.x]) : g.axel === 2 ? (k === 2 ? [l.x, l.y] : [l.z, k === 0 ? l.y : l.x]) : (k === 0 ? [l.z, l.y] : k === 1 ? [l.x, l.z] : [l.x, l.y]));
      v.applyMatrix4(Mt); n.applyMatrix3(nm).normalize(); this.p.push(v.x, v.y, v.z); this.n.push(n.x, n.y, n.z); const s = ao ? 1 - ao * (1 - min(1, max(0, (l.y - y0) / yh))) : 1; this.c.push(C.r * s, C.g * s, C.b * s); this.m.push(typ, sd, lu[0], lu[1]);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.i.push(g.index.getX(i) + o); else for (let i = 0; i < P.count; i++) this.i.push(i + o); return this;
  }
  // låda med fasade kanter. Längsta sidan styr ådringen i trä.
  lada(w, h, d, farg, typ, M, f = .03, o) { const g = fasad(w, h, d, min(f, w * .45, h * .45, d * .45)); g.axel = typ === 1 ? (h >= w && h >= d ? 1 : d >= w ? 2 : 0) : 0; return this.lagg(g, farg, typ, M, o); }
  ror(r1, r2, h, farg, typ, M, seg = 12, o) { const g = new T.CylinderGeometry(r2, r1, h, seg, 1); g.axel = 1; return this.lagg(g, farg, typ, M, o); }
  klot(r, farg, typ, M, d = 2) { return this.lagg(mjukt(r, d), farg, typ, M); }
  mellan(a, b, r1, r2, farg, typ, seg = 10) { const A = new T.Vector3(...a), B = new T.Vector3(...b), D = B.clone().sub(A), L = D.length(); const M = new T.Matrix4().compose(A.add(B).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), D.normalize()), new T.Vector3(1, 1, 1)); return this.ror(r1, r2, L, farg, typ, M, seg); }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setAttribute('mt', new T.Float32BufferAttribute(this.m, 4)); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
}
const mjukt = (r, d) => { const g = new T.IcosahedronGeometry(r, d), p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const l = Math.hypot(p.getX(i), p.getY(i), p.getZ(i)); n.setXYZ(i, p.getX(i) / l, p.getY(i) / l, p.getZ(i) / l); } return g; };
const lador = new Map();
function fasad(w, h, d, f) { // låda med avfasade, mjukt skuggade kanter
  const key = [w, h, d, f].map(v => v.toFixed(3)).join(); if (lador.has(key)) return lador.get(key); const P = [], N = [], I = [], H = [w / 2, h / 2, d / 2];
  const yta = (pts, n) => { const o = P.length / 3; for (let i = 0; i < pts.length; i++) { P.push(...pts[i]); N.push(...n[i]); } for (let i = 1; i < pts.length - 1; i++) I.push(o, o + i, o + i + 1); };
  for (let a = 0; a < 3; a++) for (const s of [1, -1]) { const b = (a + 1) % 3, c = (a + 2) % 3, q = (u, v) => { const p = [0, 0, 0]; p[a] = s * H[a]; p[b] = u * (H[b] - f); p[c] = v * (H[c] - f); return p; }, n = [0, 0, 0]; n[a] = s; const l = [q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)]; if (s < 0) l.reverse(); yta(l, [n, n, n, n]);
    for (const t of [1, -1]) { // kanter mellan sida a och b
      const n2 = [0, 0, 0]; n2[b] = t; const k = (x, v) => { const p = [0, 0, 0]; p[a] = s * (x ? H[a] - f : H[a]); p[b] = t * (x ? H[b] : H[b] - f); p[c] = v * (H[c] - f); return p; }, e = [k(0, -1), k(1, -1), k(1, 1), k(0, 1)], en = [n, n2, n2, n]; if (s * t < 0) { e.reverse(); en.reverse(); } yta(e, en); } }
  for (const x of [1, -1]) for (const y of [1, -1]) for (const z of [1, -1]) { const t = [[x * H[0], y * (H[1] - f), z * (H[2] - f)], [x * (H[0] - f), y * H[1], z * (H[2] - f)], [x * (H[0] - f), y * (H[1] - f), z * H[2]]], n = [[x, 0, 0], [0, y, 0], [0, 0, z]]; if (x * y * z < 0) { t.reverse(); n.reverse(); } yta(t, n); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); lador.set(key, g); return g; }

// ---- löv ----
export const lovMaterial = (o = {}, detalj = 0) => { if(KVAL.niva==="latt"||KVAL.niva==="av")detalj=0; const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .72, side: T.DoubleSide, ...o });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, tid, sol, gen);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float gung; uniform float uT, uVind; uniform vec4 uFot; varying float vG;' + (detalj?'\nvarying vec3 vBladYta;':'' )).replace('#include <begin_vertex>', `#include <begin_vertex>
      vG = gung; ${detalj?"vBladYta=position;":""} vec4 wq = modelMatrix * vec4(position, 1.); float by = sin(uT * .9 + wq.x * .22) * .5 + .5; transformed.x += gung * uVind * (sin(uT * 1.5 + wq.x * .7 + wq.y * .5) * .07 + sin(uT * 4.3 + wq.x * 3.1 + wq.z * 2.) * .025 * (1. + by) - by * .05); transformed.y += gung * uVind * sin(uT * 3.4 + wq.x * 2.3 + wq.z * 3.) * .018; { vec2 a = wq.xy - uFot.xy, b = wq.xy - uFot.zw; float ka = smoothstep(.8, .1, abs(a.x)) * smoothstep(1.6, .8, abs(a.y)), kb = smoothstep(.8, .1, abs(b.x)) * smoothstep(1.6, .8, abs(b.y)); float bo = gung * ((a.x < 0. ? -1. : 1.) * ka + (b.x < 0. ? -1. : 1.) * kb); transformed.x += bo * .20; transformed.y -= abs(bo) * .05; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec3 uSol, uGen; ${MUSTIG} ${detalj?`varying vec3 vBladYta; varying float vG; ${GLSL} ${FINYTA}`:""}`).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mustig(diffuseColor.rgb);' + (detalj?`vec2 bladq=vBladYta.xy*vec2(12.,6.)+vBladYta.z*vec2(7.,9.);
      float fibre=finyta(bladq*2.7), variation=finyta(bladq*.19);
      float thin=smoothstep(.55,1.,vG);
      diffuseColor.rgb*=1.+${detalj.toFixed(2)}*(variation*.38+fibre*.19*thin);
      `:"")).replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);').replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { vec3 Lv = normalize((viewMatrix * vec4(uSol, 0.)).xyz), Vv = normalize(vViewPosition); float gen = pow(max(0., dot(Vv, -Lv) * .5 + .5), 2.) + .25; reflectedLight.indirectDiffuse += diffuseColor.rgb * uGen * gen * .34 ${detalj?`* mix(.70,1.18,smoothstep(.52,1.,vG))*mix(1.,.88,${detalj.toFixed(2)})`:""}; }`); }; m.customProgramCacheKey=()=> "lovyta/"+detalj; return m; };
// Trädkrona/buske: mörk kärna + hundratals böjda löv med normaler från bollen, så att den ser fluffig ut.
export function krona(bollar, per, seed, lov = .30, tat = KVAL.tat) { if (tat) per *= tat === true ? 2.3 : tat;
  const r = slump(seed), P = [], N = [], K = [], G = [], I = [], bot = min(...bollar.map(b => b[1] - b[3])), top = max(...bollar.map(b => b[1] + b[3]));
  const inne = (x, y, z, j) => bollar.some((b, k) => k !== j && Math.hypot(x - b[0], y - b[1], z - b[2]) < b[3] * .86);
  const farg = (y, ny, v) => { const t = (y - bot) / (top - bot); return .52 + .40 * t + .24 * max(0, ny) + v; };
  bollar.forEach((b, j) => {
    const g = mjukt(b[3] * .90, 2), p = g.attributes.position, o = P.length / 3; for (let i = 0; i < p.count; i++) { const l = b[3] * .9, x = p.getX(i), y = p.getY(i), z = p.getZ(i); P.push(b[0] + x, b[1] + y, b[2] + z); N.push(x / l, y / l, z / l); const s = farg(b[1] + y, y / l, 0) * (tat ? .40 : .62); K.push(s, s, s); G.push(.6); I.push(o + i); }
    const n = Math.round(per * b[3] * b[3]);
    for (let i = 0; i < n; i++) {
      const u = r() * 2 - 1, a = r() * PI * 2, q = Math.sqrt(1 - u * u), nx = q * cos(a), ny = u, nz = q * sin(a), R = b[3] * (.90 + r() * .16), x = b[0] + nx * R, y = b[1] + ny * R, z = b[2] + nz * R; if (nz < -.55 || inne(x, y, z, j)) continue;
      // lövet hänger utåt och lite nedåt
      const d = new T.Vector3(nx + (r() - .5) * .9, ny * .55 - .35 + (r() - .5) * .6, nz + (r() - .5) * .9).normalize(), nn = new T.Vector3(nx, ny, nz), sd = new T.Vector3().crossVectors(d, nn).normalize(), up = new T.Vector3().crossVectors(sd, d), L = lov * (.75 + r() * .6), W = L * .34, o = P.length / 3, v = (r() - .5) * .22, s = farg(y, ny, v);
      const pt = (l, w, h, k) => { P.push(x + d.x * l + sd.x * w + up.x * h, y + d.y * l + sd.y * w + up.y * h, z + d.z * l + sd.z * w + up.z * h); N.push(nx * .8 + up.x * .3 + sd.x * w * 2, ny * .8 + up.y * .3, nz * .8 + up.z * .3 + sd.z * w * 2); K.push(s * k, s * k, s * k * .92); G.push(1); };
      pt(0, 0, 0, .78); pt(L * .45, W, .02, 1.02); pt(L * .45, -W, .02, .94); pt(L, 0, -L * .08, 1.14); I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
    }
  });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setAttribute('gung', new T.Float32BufferAttribute(G, 1)); g.setIndex(I); g.computeBoundingSphere(); return g; }
// Grästuvor och blommor längs en lista med punkter [x, y, z, höjd, typ]
export function gras(pkt, seed, basC = '#3f7d26', tpC = '#b6dc58') {
  const r = slump(seed), P = [], N = [], K = [], G = [], I = [], bas = new T.Color(basC), tp = new T.Color(tpC), c = new T.Color();
  for (const [x, y, z, h, typ] of pkt) {
    const nb = typ ? 2 : 5; for (let b = 0; b < nb; b++) { const a = r() * PI * 2, L = h * (.6 + r() * .7), lu = (r() - .5) * .8 * L, w = .022 + r() * .018, o = P.length / 3, bx = x + (r() - .5) * .16, bz = z + (r() - .5) * .12, dx = cos(a) * w, dz = sin(a) * w * .4; const pt = (t, s) => { P.push(bx + dx * s + lu * t * t, y + L * t, bz + dz * s + (r() - .5) * .01); N.push(dx * s * 6, 1, .55); c.copy(bas).lerp(tp, t * (.65 + r() * .35)); K.push(c.r, c.g, c.b); G.push(t * t * 1.1); }; pt(-.1, -1); pt(-.1, 1); pt(.55, -.8); pt(.55, .8); pt(1, 0); I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4); }
    if (typ) { const L = h * 1.25, f = new T.Color(['', '#ffffff', '#ffd23f', '#ff7fa8', '#b58cff'][typ]), o = P.length / 3, R = .055 + r() * .02, q = (px, py, pz, k, g) => { P.push(x + px, y + L + py, z + pz); N.push(0, .6, .8); K.push(k.r, k.g, k.b); G.push(g); }; q(0, 0, .03, new T.Color(typ === 2 ? '#e0861a' : '#ffc928'), 1.2); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2, rr = i % 2 ? R : R * .45; q(cos(a) * rr, sin(a) * rr * .9, 0, i % 2 ? f : f.clone().multiplyScalar(.75), 1.2); } for (let i = 0; i < 10; i++) I.push(o, o + 1 + i, o + 1 + (i + 1) % 10); const s = P.length / 3, gr = bas; for (const [px, py] of [[-.008, -L], [.008, -L], [0, 0]]) q(px, py, 0, gr, py ? 0 : 1.2); I.push(s, s + 1, s + 2); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setAttribute('gung', new T.Float32BufferAttribute(G, 1)); g.setIndex(I); g.computeBoundingSphere(); return g; }

// ---- mark: stig, gräs och jordkant målas efter läget ----
export const markMaterial = (P = {}, detalj = 0) => { const g = P.g || ['#4f9a2c', '#9ccb47', '#7cbf5a'], sa = P.s || ['#c9b08a', '#e2cba2', '#bda98b', '#d9cbb0'], a = P.a || ['#77797f', '#93959a'], j = P.j || ['#8b5a34', '#523220', '#a06a3a'], st = P.st || ['#7a4f2e', '#bfa07c'], rt = P.r || '#c8a674', gu = P.gr || ['#8d7b74', '#a8968c'], kau = P.kaustik ? KAUSTYRKA() : 0; const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 }), relief=NY_RELIEF&&detalj&&KVAL.niva!=="latt"&&KVAL.niva!=="av";
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 typ; varying vec2 vT; varying vec3 vW, vNw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvT = typ; vW = position; vNw = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vT; varying vec3 vW, vNw; ${MUSTIG} ${GLSL} ${detalj?FINYTA:""} ${relief?RELIEF:""}
      vec3 sten(vec2 p){ vec2 i = floor(p), f = fract(p); float d1 = 9., d2 = 9., id = 0.; for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) { vec2 g = vec2(a, b), o = vec2(h21(i + g), h21(i + g + 17.)) * .7 + .15; float d = length(g + o - f); if (d < d1) { d2 = d1; d1 = d; id = h21(i + g + 5.); } else if (d < d2) d2 = d; } return vec3(d1, d2 - d1, id); }`)
      .replace('#include <color_fragment>', `float n1 = fbm(vW.xz * .45), n2 = fbm(vW.xz * 2.3 + 11.), n3 = brus(vW.xz * 13.);
      vec3 gr = mix(${c3(g[0])}, ${c3(g[1])}, smoothstep(.25, .75, n1 * .6 + n2 * .4)); gr *= .84 + .30 * n3; gr = mix(gr, ${c3(g[2])}, smoothstep(6., 40., -vW.z) * .5);
      float kant = (n2 - .5) * .9 + (n3 - .5) * .25, stig = smoothstep(.20, .0, abs(vW.z + .15) - 1.12 - kant) ;
      vec3 c = gr; if (stig > 0.) { vec3 gs = sten(vW.xz * vec2(1.7, 2.1)), sg = mix(${c3(sa[0])}, ${c3(sa[1])}, n2) * (.86 + .22 * n3); sg = mix(sg, mix(${c3(sa[2])}, ${c3(sa[3])}, gs.z) * (.9 + .15 * n3), smoothstep(.06, .13, gs.y) * .65);
      vec3 as = mix(${c3(a[0])}, ${c3(a[1])}, n2) * (.88 + .22 * n3); c = mix(gr, mix(sg, as, min(vT.x, 1.)), stig); }
      // grusplan (2) och bred asfalt (3)
      if (vT.x > 1.001) { float va = clamp(vT.x - 2., 0., 1.), br = 1. - smoothstep(7.5, 9., -vW.z + (n2 - .5) * 2.4); vec3 gc = mix(${c3(gu[0])}, ${c3(gu[1])}, n1 * .5 + n2 * .5) * (.80 + .26 * n3 + .16 * h21(floor(vW.xz * 24.))), ac = mix(${c3(a[0])}, ${c3(a[1])}, n1) * (.90 + .16 * n3); c = mix(c, mix(gc, ac, va), clamp(vT.x - 1., 0., 1.) * br); }
      // jorden i genomskärning
      float ner = vT.y; if (ner > 0.) {
        // jordlager: mörk matjord närmast gräset, varm lera en bit ner, mörknar mot djupet
        float dn = ner + (brus(vec2(vW.x * 1.3, 4.)) - .5) * .22;
        vec3 jo = mix(${c3(j[0])}, ${c3(j[1])}, smoothstep(.0, 3.2, dn));
        jo = mix(jo, ${c3(j[2])}, smoothstep(.55, .95, dn) * (1. - smoothstep(1.15, 1.75, dn)) * .55);
        jo *= .84 + .30 * brus(vec2(vW.x * 3.2, vW.y * 15.)) * (.6 + .4 * brus(vec2(vW.x * 40., vW.y * 3.))); jo *= .92 + .16 * brus(vec2(vW.x * 21., vW.y * 5.));
        jo *= 1. - .34 * (1. - smoothstep(.02, .22, dn));
        // småsten, oregelbundna och nästan samma färg som jorden
        vec2 sp = vec2(vW.x * 3.0 + vW.y * .9, vW.y * 3.9 + vW.x * .4); sp += (vec2(brus(sp * .8 + 5.), brus(sp * .8 + 19.)) - .5) * .85;
        vec3 st = sten(sp); float sm = smoothstep(.28, .19, st.x) * step(.72, st.z) * smoothstep(.10, .40, ner);
        vec3 sf = mix(${c3(st[0])}, ${c3(st[1])}, 1. - st.x / .28) * (.88 + .18 * brus(vec2(vW.x * 90., vW.y * 70.)));
        jo = mix(jo, sf, sm * (.58 - .26 * st.x / .28));
        // tunna rötter som hänger ner från gräset
        float rxf = vW.x * 6. + 40., rx = floor(rxf), hx = h21(vec2(rx, 5.));
        if (hx > .62) { float len = .22 + .55 * h21(vec2(rx, 11.)), wob = .30 * sin(vW.y * 7. + hx * 40.), dd = abs(fract(rxf) - .5 - wob * .5); float root = smoothstep(.11, .0, dd) * (1. - smoothstep(len * .55, len, ner)) * smoothstep(.0, .05, ner); jo = mix(jo, ${c3(rt)}, root * .5); }
        jo *= mix(1., .46, smoothstep(.9, 3.8, ner));
        float flik = .16 + .13 * brus(vec2(vW.x * 2.6, 3.)) + .07 * brus(vec2(vW.x * 9., 1.)); c = mix(c, jo, smoothstep(flik, flik + .04, ner)); c *= 1. - .38 * smoothstep(flik + .16, flik + .02, ner) * smoothstep(flik, flik + .03, ner); }
      ${kau || P.kaustik ? 'c = mix(c, vec3(.10, .27, .27) * (.75 + .5 * n3), smoothstep(-.2, -1.6, vW.y) * .8); /* sandbotten under vattnet */' : ''}
      ${detalj?`vec2 grain=mix(vW.xz,vW.xy,step(.05,ner))*vec2(20.,27.);
      float gFine=finyta(grain), gClump=finyta(grain*.21);
      c *= 1.+(gFine*.22+gClump*.19)*${detalj.toFixed(2)};`:""}
      diffuseColor.rgb = mustig(c * vColor.rgb);`).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (relief ? `normal=reliefNormal(-vViewPosition,normal,grain*.30,${(.038*detalj).toFixed(4)});`:'')).replace('#include <lights_fragment_end>', KANT); if (kau) { Object.assign(s.uniforms, tid); s.fragmentShader = 'uniform float uT;\n' + LJUSNAT + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + KAUSTIK(kau)); } }; return medKant(m, JSON.stringify(P) + kau + (detalj?"fin"+detalj:"") + (relief?"relief":"")); };
// ---- vatten ----
// En och samma våg överallt: ytan, den lysande linjen och speglingarna ligger alltid på samma höjd
export const VAG = 'float vag(float x){ return .04 * sin(x * 1.96 + uT * .6) + .02 * sin(x * 4.8 - uT * 1.1); }', vagY = x => { const t = tid.uT.value; return .04 * Math.sin(x * 1.96 + t * .6) + .02 * Math.sin(x * 4.8 - t * 1.1); };
// Linjen vid ytan: skarp och ljus, med ett mjukt sken nedåt. d = djup under ytan i meter
export const YTLINJE = 'float ytlinje(float d){ return 1. - smoothstep(0., .05, abs(d)); }';
// Ljusnätet: solljus som bryts i vågorna lägger sig som ett nät av ljusa trådar på botten, starkast i knutarna
// Nätet räknas ut en gång och blir en liten textur som upprepas. Två svajande uppslag räcker, så det kostar nästan inget
{ const N = 256, C = 6, D = new Uint8Array(N * N), r = slump(5), P = Array.from({ length: C * C }, () => [.12 + .76 * r(), .12 + .76 * r()]); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x / N * C, Y = y / N * C, gx = Math.floor(X), gy = Math.floor(Y); let a = 9, b = 9; for (let q = -1; q < 2; q++) for (let k = -1; k < 2; k++) { const h = P[(gx + k + C) % C + (gy + q + C) % C * C], d = Math.hypot(gx + k + h[0] - X, gy + q + h[1] - Y); if (d < a) { b = a; a = d; } else if (d < b) b = d; } D[y * N + x] = 255 * (Math.exp(-(b - a) * 15) + .35 * Math.exp(-(b - a) * 4.5)) / 1.35; } const t = new T.DataTexture(D, N, N, T.RedFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; tid.uNat = { value: t }; }
export const LJUSNAT = 'uniform sampler2D uNat; float ljusnat(vec2 p, float t){ p += .22 * vec2(sin(p.y * 1.7 + t * .8), sin(p.x * 1.5 - t * .7)) + .12 * vec2(sin(p.y * 3.1 - t * 1.3), sin(p.x * 3.4 + t)); float b = texture2D(uNat, p * .117 - t * .011 + .3).r; return texture2D(uNat, p / 6. + t * .006).r * (1.02 + 1.1 * b); }\n';
export const KAUSTYRKA = () => KVAL.niva === 'full' ? 1 : KVAL.niva === 'mellan' ? .8 : 0, KAUSTIK = styrka => styrka ? `{ float dy = -.1 - vW.y; if (dy > 0.) { vec3 kn = normalize(cross(dFdx(vW), dFdy(vW))); float upp = .22 + .78 * smoothstep(.1, .8, abs(kn.y)), ka = ljusnat(vec2(vW.x + vW.y * .4, vW.z * 1.25 + vW.y * .5) * .95, uT * .7); totalEmissiveRadiance += vec3(.42, 1., .86) * ka * upp * ${styrka.toFixed(2)} * .80 * (.68 + .32 * sin(vW.x * .9 + uT * .5) * sin(vW.x * .37 - uT * .3)) * exp(-dy * .045); } }` : '';
// Slem att simma i: genomskinligt, så att man ser den som dyker. yta är ovansidan, sida är snittet närmast kameran och bak är ljuset längst in
export const slemMaterial = (f, d, l = '#f0c8ff', rent = 0, glod = 1) => { const V0 = 'varying vec3 w; varying vec2 u; void main(){ u = uv; w = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }', slut = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}', gor = (frag, un = {}, o = {}) => new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { ...tid, ...un }, vertexShader: V0, fragmentShader: `varying vec3 w; varying vec2 u; uniform float uT, y0; ${GLSL} ${VAG} ${YTLINJE} void main(){ vec3 F = ${c3(f)}, D = ${c3(d)}; ${frag}${slut}`, ...o });
  const linje = c3(l), G = glod.toFixed(2), BAS = (.7 + .3 * glod).toFixed(3);
  return {
    yta: () => { const m = gor(`vec2 p = vec2(w.x, w.z * 1.7) * .9; float a = brus(p * 2. + vec2(uT * .4, uT * .16)), b = brus(p * 2.6 - vec2(uT * .32, -uT * .24)), n = brus(p * .6 + uT * .06), ring = smoothstep(.055, .0, abs(a - b)); vec3 c = mix(D * 1.7 + F * .10, F * .62, n) * ${BAS} + (F * .5 + .28) * ring * .6 * ${G}; float nara = smoothstep(-2.4, .6, w.z); gl_FragColor = vec4(c, mix(.95, .36, nara) + ring * .22);`); m.vertexShader = m.vertexShader.replace('void main', 'uniform float uT; ' + VAG + ' void main').replace('gl_Position', 'w.y += vag(w.x); gl_Position'); return m; },
    sida: y => gor(`float d0 = y0 + vag(w.x) - w.y; if (d0 < -.05) discard; float dj = max(d0, 0.), kant = ytlinje(d0), sken = exp(-dj * 7.); vec3 c = mix(F, D, 1. - exp(-dj * .55)) * .85 * ${BAS} + F * sken * .35 * ${G}; float ka = pow(brus(vec2(w.x * 1.3 + w.y * .7 + uT * .22, w.y * .5 - uT * .12)), 3.); c += F * ka * .55 * exp(-dj * .5) * ${G}; vec2 q = vec2(w.x * 1.5, w.y * 1.5 - uT * .55), g = fract(q) - .5; float h = fract(sin(dot(floor(q), vec2(12.9, 78.2))) * 43758.5), bu = smoothstep(.13, .08, length(g - (h - .5) * .6)) * step(.78, h); c += (F * .5 + .3) * bu * .5 * ${G}; ${rent && KVAL.niva !== 'latt' ? 'float sx = w.x + w.y * (.32 + .08 * sin(uT * .94)); float sr = smoothstep(.60, .92, brus(vec2(sx * .9, 3.))) * exp(-dj * .55); c += vec3(.40, .87, 1.) * sr * .30;' : ''} float al = mix(.38, .74, clamp(dj / 3., 0., 1.)); /* den som simmar ska alltid synas */ c = mix(c, ${linje} * 1.6 * ${G}, kant); gl_FragColor = vec4(c, max(al + .25 * sken + .25 * bu, kant));`, { y0: { value: y } }),
    bak: y => gor(`float dj = y0 + vag(w.x) - w.y; if (dj < 0.) discard; float ka = pow(brus(vec2(w.x * .8 + w.y * .5 + uT * .15, uT * .1)), 2.5); vec3 c = mix(F * .62, D, 1. - exp(-dj * .55)) * ${BAS} + F * ka * .5 * exp(-dj * .6) * ${G}; gl_FragColor = vec4(c, .94 * smoothstep(0., .03, u.x) * smoothstep(1., .97, u.x));`, { y0: { value: y } }),
  }; };
export const vattenMaterial = (P = {}) => { const w = P.w || ['#2f8fae', '#63c6cf'], d = P.d || ['#2b86a4', '#1b5f7c']; const m = new T.MeshStandardMaterial({ roughness: .12, transparent: true, opacity: .94 }); m.onBeforeCompile = s => { Object.assign(s.uniforms, tid); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform float uT; ${GLSL}`).replace('#include <color_fragment>', `vec2 p = vec2(vW.x, vW.z > 2.0 ? vW.y + 4. : vW.z) * vec2(.9, 1.6); float a = brus(p * 2. + vec2(uT * .5, uT * .2)), b = brus(p * 2.6 - vec2(uT * .4, -uT * .3)); float ring = smoothstep(.06, .0, abs(a - b)); diffuseColor.rgb = mix(${c3(w[0])}, ${c3(w[1])}, brus(p * .5 + uT * .05)) + ring * .35; if (vW.z > 2.0) { float dj = clamp(-vW.y * .6 - .3, 0., 1.), cau = pow(brus(vec2(vW.x * 1.6 + uT * .25, vW.y * 2.6 - uT * .35)), 3.); diffuseColor.rgb = mix(${c3(d[0])}, ${c3(d[1])}, dj) + vec3(.42, .72, .78) * cau * .30 * (1. - .45 * dj) + vec3(.05, .08, .09) * smoothstep(.55, .95, sin(vW.y * 5. + vW.x * 1.1 + uT * 1.6) * .5 + .5); }`); }; m.customProgramCacheKey = () => 'vatten' + JSON.stringify(P); return m; };
/** Slår ihop nät med samma material till ett enda ritanrop. Bara för sådant som ligger i nolläge, aldrig rör sig eller släcks, och är litet (allt ritas då även när bara en bit syns). Det första nätet blir kvar. */
export const slaIhop = L => { if (L.length < 2) return L[0]; const [o, ...rest] = L, g = mergeGeometries(L.map(q => q.geometry)); for (const q of rest) q.removeFromParent(); for (const q of L) q.geometry.dispose(); o.geometry = g; g.computeBoundingSphere(); return o; };
