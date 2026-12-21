import * as T from 'three';
const C = h => { const c = new T.Color(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
const f4 = v => { const s = v.toFixed(4); return s; };
const UTSEENDE = {
  alma: { skin: '#f3bc9e', blush: '#e87c74', hair: '#12100f', hairHi: '#4e4842', iris: '#3d2417', lip: '#c96a6a', pants: '#a9b6a0', sock: '#f6f6f3', shoe: '#b4d0f2', sole: '#ffffff', lace: '#f4f4f2' },
  luna: { skin: '#f0b596', blush: '#e67a74', hair: '#1e1613', hairHi: '#70584a', iris: '#4a2c1b', lip: '#c96a6a', pants: '#1b1b21', sock: '#f6f6f3', shoe: '#7e8a56', sole: '#fbfaf6', lace: '#e9e2c8' },
};
export const sol = { uSol: { value: new T.Vector3(.5, .7, .5).normalize() } };

// Mönster på kläderna, ritade i skarpa kanter direkt i materialet
const topp = {
  alma: D => `vec3 pk = ${C('#f4a6c2')}, pkD = ${C('#e58aad')}, vi = ${C('#fbf7f9')};
    col = pk * (.94 + .10 * brus(vB.xy * 650.));
    col = mix(col, pkD, (1. - smoothstep(.075, .135, length(vec3(vB.x * .9, vB.y - ${f4(D.neck - .01)}, vB.z * .8)))) * .55);
    if (vB.z > -.02) {
      vec2 pp = (vB.xy - vec2(0., ${f4(D.hipY + .045)})) * vec2(1., 1.35); float pkt = max(abs(pp.x) - .082, abs(pp.y) - .050);
      col *= 1. - .09 * (1. - smoothstep(-.004, .004, pkt)); col = mix(col, pkD, (1. - smoothstep(.0, .006, abs(pkt + .004))) * .5 * step(vB.z, .085));
      float ds = min(abs(vB.x - .021), abs(vB.x + .021)); col = mix(col, vi, (1. - smoothstep(.0045, .0065, ds)) * smoothstep(${f4(D.chest + .035)}, ${f4(D.chest + .05)}, vB.y) * smoothstep(${f4(D.neck + .01)}, ${f4(D.neck - .015)}, vB.y) * step(.02, vB.z));
      vec2 lg = (vB.xy - vec2(-.040, ${f4(D.chest + .050)})); float tryck = 1. - smoothstep(-.001, .001, max(abs(lg.x) - .034, abs(lg.y) - .009)); col = mix(col, vi, tryck * .92 * step(.02, vB.z));
    }
    float ax = abs(vB.x); vec3 ad = vec3(sign(vB.x) * ${f4(Math.sin(D.A))}, ${f4(-Math.cos(D.A))}, 0.); float t = dot(vB - vec3(sign(vB.x) * ${f4(D.shX)}, ${f4(D.shY)}, 0.), ad);
    if (t > .012 && ax > ${f4(D.shX)}) { float e = ${f4(D.up * .66)}; col = pk * (.94 + .10 * brus(vB.xy * 650.)); col = mix(col, pkD, kant(e - .045, e - .028, t) * .7); }
    col = mix(col, pkD, 1. - smoothstep(.070, .078, length(vec3(vB.x, vB.y - ${f4(D.neck - .012)}, vB.z))));`,
  luna: D => `vec3 gry = ${C('#8e98b2')}, gryD = ${C('#6f7a94')}; col = gry * (.90 + .16 * brus(vB.xy * 800.)); col *= .84 + .30 * smoothstep(${f4(D.chest - .08)}, ${f4(D.shY + .06)}, vB.y);
    float rib = step(vB.y, ${f4(D.hipY + .004)}) * step(abs(vB.x), .2); col *= 1. - .30 * rib * step(.5, fract(atan(vB.x, vB.z) * 22.));
    col = mix(col, gryD, (1. - smoothstep(.07, .14, length(vec3(vB.x * .9, vB.y - ${f4(D.neck - .01)}, vB.z * .8)))) * .5);
    if (vB.z > .02) { float st = abs(vB.x * .82 + (vB.y - ${f4(D.chest)}) * .57 - .012); col = mix(col, ${C('#22242b')}, 1. - smoothstep(.016, .022, st)); }`
};
const byx = {
  alma: () => `float zz = vB.z; col = mix(col, vec3(.72, .78, .72), max(kant(-.0155, -.0085, zz), max(kant(-.0035, .0035, zz), kant(.0085, .0155, zz))) * step(.085, abs(vB.x)));`,
  luna: D => `float sk = smoothstep(${f4(D.hipY - .15)}, ${f4(D.hipY - .135)}, vB.y); vec3 hud = ${C('#f0b596')} * (.86 + .14 * brus(vB.xy * vec2(260., 640.))); if (vB.z < -.02) hud *= .86;
    float pl = .88 + .18 * step(.5, fract(atan(vB.x, vB.z) * 14.)); col = mix(hud, ${C('#1b1b21')} * pl, sk); col = mix(col, ${C('#f2f2f2')}, sk * smoothstep(.105, .118, abs(vB.x)) * step(0., vB.z) * .9);
    glansF = mix(.46, .9, sk); tygF = mix(0., 1., sk); hudF = 1. - sk;`
};
const sko = {
  alma: `float b = vB.z + vB.y * .55; col = mix(col, ${C('#8fb9dc')}, max(kant(.000, .0075, b), max(kant(.016, .0235, b), kant(.032, .0395, b))) * step(.035, vB.y) * step(vB.y, .085)); col = mix(col, ${C('#e3ebf3')}, smoothstep(.115, .118, vB.z));`,
  luna: `col = mix(col, ${C('#ec8fa6')}, smoothstep(.118, .120, vB.z + vB.y * .25)); float s2 = kant(-.0011, .0011, abs(vB.y - .052 - vB.z * .12) - .004) * step(vB.z, .03); col = mix(col, vec3(.8), s2 * .8);`,
};

const ansikte = (c, mark = 1) => `float ax = abs(q.x), fr = smoothstep(.03, .07, q.z);
  ${mark ? `float mk = abs((q.y - .096) - (ax - .092) * .55); col = mix(col, vec3(.86, .16, .18), .85 * fr * (1. - smoothstep(.0028, .0046, mk)) * smoothstep(.080, .084, ax) * (1. - smoothstep(.112, .118, ax)));` : ''}
  col = mix(col, ${C(c.blush)}, .50 * fr * exp(-(pow((ax - .078) / .036, 2.) + pow((q.y - .100) / .025, 2.))));
  col = mix(col, ${C(c.blush)}, .25 * fr * exp(-(pow(q.x / .016, 2.) + pow((q.y - .113) / .012, 2.))));
  // nästippen får en liten ljus fläck och skugga under
  col = mix(col, ${C(c.skin)} * 1.07, .5 * fr * exp(-(pow(q.x / .013, 2.) + pow((q.y - .119) / .010, 2.))));
  col = mix(col, ${C(c.skin)} * vec3(.80, .64, .60), .42 * fr * exp(-(pow(q.x / .017, 2.) + pow((q.y - .103) / .008, 2.))));
  col = mix(col, ${C(c.skin)} * vec3(.62, .46, .42), .5 * fr * exp(-pow((length(vec2((ax - .0605) / .040, (q.y - .152) / .036)) - 1.) / .16, 2.)) * smoothstep(.12, .17, q.y));
  // munnen: leende, öppning, bredd
  float wi = .030 * uMun.z, x = q.x / wi, in1 = 1. - smoothstep(.94, 1.02, abs(x)), yu = .0665 + uMun.x * .011 * (x * x - .35), yl = yu - uMun.y * .030 * (1. - pow(abs(x), 2.4)) - .0014;
  float aa = fwidth(q.y) + .0003, inn = smoothstep(yl - aa, yl + aa, q.y) * (1. - smoothstep(yu - aa, yu + aa, q.y)) * in1 * fr;
  float lu = exp(-pow((q.y - yu - .0030) / .0034, 2.)) * (1. - smoothstep(.55, 1., abs(x))), ll = exp(-pow((q.y - yl + .0046) / .0046, 2.)) * (1. - smoothstep(.4, .95, abs(x)));
  col = mix(col, ${C(c.lip)}, clamp(lu * .75 + ll * .9, 0., .88) * fr); col = mix(col, vec3(1., .86, .84), .5 * fr * exp(-(pow((q.x - .006) / .012, 2.) + pow((q.y - yl + .0085) / .0035, 2.))));
  vec3 mi = mix(vec3(.16, .018, .02), vec3(.72, .13, .13), (1. - smoothstep(yl + .002, yl + .011, q.y)) * step(.25, uMun.y)); float ty = yu - .0098 * min(1., uMun.y * 2.2); mi = mix(mi, vec3(.93, .92, .88), smoothstep(ty - aa, ty + aa, q.y) * step(.12, uMun.y));
  col = mix(col, mi, inn); hudF = 1. - inn; aoF = mix(aoF, max(aoF, .8), fr);`;
const oga = c => `glansF = .12; vec3 e = vec3(abs(q.x) - .060, q.y - .147, q.z - .0755) / .0485; float sx = sign(q.x); vec2 ec = e.xy; float r = length(ec), ar = .62; col = mix(vec3(.99, .98, .96), vec3(.84, .76, .74), smoothstep(.50, 1.05, r));
  vec3 ir = ${C(c.iris)} * (.72 + .72 * brus(vec2(atan(ec.y, ec.x) * 9., r * 3.))) * mix(2.0, .5, smoothstep(-.42, .42, ec.y)); ir *= 1. - .78 * smoothstep(ar - .12, ar, r); float w = fwidth(r) + .01;
  col = mix(ir, col, smoothstep(ar - w, ar + w, r)); col = mix(vec3(.006), col, smoothstep(.33 - w, .33 + w, r)); if (e.z < 0.) col = vec3(.8);
  vec2 hl = vec2(e.x * sx, e.y); gl = vec3(1.2) * (1. - smoothstep(.16 - w, .16 + w, length(hl - vec2(.21, .25)))) + vec3(.55) * (1. - smoothstep(.085 - w, .085 + w, length(hl - vec2(-.22, -.22))));
  col *= mix(1., .72, smoothstep(.18, .58, e.y));
  // övre ögonfranskanten: mörk, tjockare mot yttre ögonvrån, och en mjuk skugga i underkanten
  float lash = smoothstep(.26, .46, e.y + .16 * ec.x * sx) * smoothstep(.56, .86, r); col = mix(col, vec3(.08, .045, .035), lash * .92); col *= mix(.86, 1., smoothstep(.34, .62, e.y));
  col *= mix(.78, 1., smoothstep(-.95, -.58, e.y));`;

// Ett enda material per flicka: hud, tyg, hår, skor, ögon och mun ritas i samma ljus som banan.
export function figurMaterial(vem, data, ar, slinga = false) {
  const c = UTSEENDE[vem], D = data.D, m = new T.MeshStandardMaterial({ roughness: .7, metalness: 0 }), u = { ...sol, uMun: ar.uMun };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${slinga ? 'attribute vec2 lo; varying vec2 vLo;' : 'attribute vec4 fx;'} varying vec3 vB; varying vec2 vFx;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvB = position; ${slinga ? 'vLo = lo; vFx = vec2(mix(.62, 1., lo.y), 7.);' : 'vFx = vec2(fx.x / 255., fx.y);'}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vB; varying vec2 vFx; ${slinga ? 'varying vec2 vLo;' : ''} uniform vec3 uSol; uniform vec4 uMun; float aoF, harF, hudF, tygF, glansF;
      float h21(vec2 p){ uvec2 q = uvec2(ivec2(p + 4096.5)); uint n = q.x * 1597334673u ^ q.y * 3812015801u; n = (n ^ (n >> 15u)) * 2246822519u; n ^= n >> 13u; return float(n & 0xffffffu) / 16777216.; }
      float brus(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
      float kant(float a, float b, float x){ float w = fwidth(x) * .8 + .0004; return smoothstep(a - w, a + w, x) * (1. - smoothstep(b - w, b + w, x)); }`)
      .replace('#include <color_fragment>', `
      int k = int(vFx.y + .5); aoF = vFx.x; harF = 0.; hudF = 0.; tygF = 0.; glansF = .7; vec3 col = vec3(1.), gl = vec3(0.); vec3 q = vB - vec3(0., ${f4(data.hy)}, 0.);
      ${slinga ? `harF = 1.; glansF = .48; float gr = sin(vLo.x * 25.1 + 1.7 * sin(vLo.x * 6.28)) * .5 + .5; gr = mix(gr, .5, vLo.y * .5); col = mix(${C(c.hair)} * mix(.74, 1.30, gr), ${C(c.hairHi)}, pow(gr, 5.) * .42); ${vem === 'luna' ? 'col = mix(col, vec3(.88, .19, .23), 1. - smoothstep(.035, .07, vLo.y));' : ''}` : `
      if (k <= 1) { hudF = 1.; glansF = .46; col = ${C(c.skin)}; if (k == 0) { ${ansikte(c, 1)} } ${vem === 'alma' ? `else { float slv = smoothstep(${f4(D.shX + .03)}, ${f4(D.shX + .07)}, abs(vB.x)) * smoothstep(${f4(D.shY - .16)}, ${f4(D.shY - .11)}, vB.y); col = mix(col, ${C('#f4a6c2')} * (.94 + .10 * brus(vB.xy * 650.)), slv); if (slv > .5) { hudF = 0.; tygF = 1.; glansF = .86; } }` : ''} }
      else if (k == 2) { tygF = 1.; glansF = .86; ${topp[vem](D)} }
      else if (k == 3) { tygF = 1.; glansF = .9; col = ${C(c.pants)}; ${byx[vem](D)} }
      else if (k == 4) { tygF = 1.; glansF = .92; col = ${C(c.sock)} * (.93 + .07 * step(.5, fract(vB.y * 160.))); }
      else if (k == 5) { glansF = .55; col = ${C(c.shoe)}; ${sko[vem]} }
      else if (k == 6) { glansF = .6; col = mix(${C(c.sole)}, ${C(vem === 'luna' ? '#1b1c22' : '#9cc7ea')}, kant(.0185, .0225, vB.y)) * mix(.75, 1., smoothstep(.0, .006, vB.y)); }
      else if (k == 7) { harF = 1.; glansF = .48; float gr = brus(vec2(atan(q.z + .02, .05 + abs(q.x - ${f4(data.partX)}) + max(0., .31 - q.y) * .75) * 34., 1.)); col = mix(${C(c.hair)} * mix(.74, 1.30, gr), ${C(c.hairHi)}, pow(gr, 5.) * .42); }
      else if (k == 8) { ${oga(c)} }
      else if (k == 9) { hudF = 1.; glansF = .5; float kz = (q.z - .0755) / .049; col = mix(${C(c.hair)} * .5, ${C(c.skin)} * vec3(.80, .66, .62), smoothstep(.10, .16, kz)); }
      else if (k == 10) { col = vec3(.012, .008, .008); glansF = .6; } else { col = ${C(c.lace)}; tygF = 1.; }`}
      diffuseColor.rgb = col;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = glansF;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += gl;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        vec3 Nv = normalize(normal), Vv = normalize(vViewPosition), Lv = normalize((viewMatrix * vec4(uSol, 0.)).xyz), UPv = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); float nv = max(dot(Nv, Vv), 0.), nl = dot(Nv, Lv);
        reflectedLight.indirectDiffuse *= mix(vec3(aoF), pow(vec3(aoF), vec3(.55, .85, 1.)), hudF); reflectedLight.indirectSpecular *= aoF; reflectedLight.directDiffuse *= mix(.55, 1., aoF);
        reflectedLight.directDiffuse += hudF * diffuseColor.rgb * vec3(.22, .06, .03) * smoothstep(-.45, .12, nl) * (1. - smoothstep(.12, .6, nl)) * mix(.5, 1., aoF);
        float rim = pow(1. - nv, 3.2) * smoothstep(-.3, .7, dot(Nv, UPv) + .3) * aoF; reflectedLight.indirectDiffuse += rim * (vec3(.56, .48, .38) * (hudF * .42 + harF * .42 + .16) + tygF * diffuseColor.rgb * .5);
        if (harF > .5) { vec3 Tn = normalize(-UPv + Nv * dot(UPv, Nv) + 1e-4), H = normalize(Lv + Vv); float s1 = dot(normalize(Tn + Nv * .18), H), s2 = dot(normalize(Tn - Nv * .12), H), g1 = pow(max(0., 1. - s1 * s1), 38.), g2 = pow(max(0., 1. - s2 * s2), 12.); reflectedLight.directSpecular *= .35; reflectedLight.directSpecular += ${C(c.hairHi)} * (g1 * .75 + g2 * .28) * smoothstep(-.35, .6, nl) * mix(.35, 1., aoF); }`);
  };
  m.customProgramCacheKey = () => vem + slinga; return m;
}
