import * as T from 'three'; import { trojtext } from './troja.js';
const C = h => { const c = new T.Color(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
const f4 = v => { const s = v.toFixed(4); return s; };
const UTSEENDE = {
  alma: { skin: '#f7c4a6', blush: '#ee8a82', hair: '#1a1210', hairHi: '#5c463a', iris: '#4a2c18', lip: '#d0706e', pants: '#17181d', sock: '#f6f6f3', shoe: '#1b1c22', sole: '#ffffff', lace: '#eef0f2' },
  luna: { skin: '#f6c2a4', blush: '#ee8880', hair: '#3a241a', hairHi: '#a06e4a', iris: '#5a3420', lip: '#d0706e', pants: '#f0eee9', sock: '#f6f6f3', shoe: '#1b1c22', sole: '#fbfaf6', lace: '#fbfbfb' },
};
export const sol = { uSol: { value: new T.Vector3(.5, .7, .5).normalize() } };

// Mönster på kläderna, ritade i skarpa kanter direkt i materialet
const topp = {
  alma: D => `float ax = abs(vB.x), st = kant(-.0165, .0165, mod(vB.x + .0825, .066) - .033); vec3 bl = ${C('#2fb0e8')}, vi = ${C('#fcfcfa')}, sv = ${C('#17181d')}; col = mix(vi, bl, st);
    vec3 ad = vec3(sign(vB.x) * ${f4(Math.sin(D.A))}, ${f4(-Math.cos(D.A))}, 0.); float t = dot(vB - vec3(sign(vB.x) * ${f4(D.shX)}, ${f4(D.shY)}, 0.), ad);
    if (t > .012 && ax > ${f4(D.shX)}) { float e = ${f4(D.up * .66)}; col = bl; for (int i = -1; i < 2; i++) { float z = vB.z + float(i) * .0135; col = mix(col, sv, kant(-.0028, .0028, z) * step(t, e - .03) * step(${f4(D.shY - .07)}, vB.y)); } col = mix(col, vi, kant(e - .023, e - .016, t)); col = mix(col, sv, smoothstep(e - .0165, e - .0155, t)); }
    float nk = length(vec3(vB.x, vB.y - ${f4(D.neck - .012)}, vB.z)); col = mix(col, sv, 1. - smoothstep(.0715, .0735, nk));
    if (vB.z > 0.) { float em = length((vB.xy - vec2(.052, ${f4(D.chest + .055)})) * vec2(1., .85)); col = mix(col, ${C('#e8b94a')}, 1. - smoothstep(.0135, .0150, em)); col = mix(col, ${C('#4f9ad0')}, 1. - smoothstep(.0095, .0110, em)); }`,
  luna: D => `col = ${C('#181820')}; col *= .92 + .16 * brus(vB.xy * 900.); col *= .88 + .26 * smoothstep(${f4(D.chest - .06)}, ${f4(D.shY + .04)}, vB.y); float rib = step(vB.y, ${f4(D.hipY + .004)}) * step(abs(vB.x), .2); col *= 1. - .35 * rib * step(.5, fract(atan(vB.x, vB.z) * 22.)); if (vB.z > .02) { vec2 hp = (vB.xy - vec2(0., ${f4(D.chest + .075)})) * vec2(1., 1.05); float he = abs(hp.x) + hp.y * .9 - .015; he = max(he, length(hp - vec2(0., .009)) - .018); col = mix(col, ${C('#ff5f8f')}, (1. - smoothstep(.0, .004, he)) * step(.02, vB.z)); }`,
};
// matchtröjan läggs ovanpå: två smala ränder och ett brett band i vinkel, samma ränder på ärmarna, röd krage och nederkant
const matchtroja = (vem, D) => { const L = D.up + D.fo * .62, k = L / .32; return `vec3 tsv = ${C('#1a1b1f')}, tro = ${C('#d3242b')}; vec3 tad = vec3(sign(vB.x) * ${f4(Math.sin(D.A))}, ${f4(-Math.cos(D.A))}, 0.); float tx = abs(vB.x), tt = dot(vB - vec3(sign(vB.x) * ${f4(D.shX)}, ${f4(D.shY)}, 0.), tad); bool tarm = tt > .02 && tx > ${f4(D.shX * 1.02)} + max(0., tt - .05) * ${f4(Math.sin(D.A) * .62)};
    if (k == 2 || (tarm && tt < ${f4(L)})) { hudF = 0.; tygF = 1.; glansF = .86; col = tsv * (.94 + .10 * brus(vB.xy * 700.));
      if (tarm) { col = mix(col, tro, max(max(kant(${f4(.150 * k)}, ${f4(.158 * k)}, tt), kant(${f4(.166 * k)}, ${f4(.176 * k)}, tt)), kant(${f4(.186 * k)}, ${f4(.246 * k)}, tt))); col *= 1. - .45 * smoothstep(${f4(L - .010)}, ${f4(L - .002)}, tt) * step(float(k), 1.5); }
      else { float by = vB.y - ${f4(D.chest - .052)} + tx * .16; col = mix(col, tro, max(max(kant(.052, .059, by), kant(.036, .045, by)), kant(-.040, .027, by))); col *= 1. - .10 * step(.5, fract(by * 130.)) * kant(-.040, .027, by); col = mix(col, tro, kant(${f4(D.hipY + .022)}, ${f4(D.hipY + .044)}, vB.y));
        vec2 tuv = vec2(vB.x * (vB.z > 0. ? 1. : -1.) / .255 + .5, (vB.y - ${f4(D.chest - .105)}) / .255); if (tuv.x > .01 && tuv.x < .99 && tuv.y > .01 && tuv.y < .99) { vec4 tm = textureLod(uTrojT, vec2(tuv.x * .5 + (vB.z > 0. ? 0. : .5), tuv.y), 0.); col = mix(col, tm.rgb, tm.a); }
        if (vB.z > 0.) { vec2 fl = (vec2(vB.x, vB.y) - vec2(.052, ${f4(D.hipY + .052)})) / vec2(.024, .016); if (fl.x > 0. && fl.x < 1. && fl.y > 0. && fl.y < 1.) col = mix(${C('#d8202a')}, ${C('#ffd21f')}, max(kant(.30, .44, fl.x), kant(.40, .60, fl.y))); } }
      float tn = length(vec3(vB.x, vB.y - ${f4(D.neck - .012)}, vB.z)); if (k == 2) col = mix(col, tro, 1. - smoothstep(.0735, .0755, tn)); }
    if (tarm && tt >= ${f4(L)} && vMu > .06 && k == 1) { hudF = 0.; tygF = 1.; glansF = .95; col = tsv * .35; }`; };
// tröjan är stor och lös: ärmarna blir vida rör, kroppen vidgas nedåt och räcker till mitten av låren
const storTroja = D => { const L = D.up + D.fo * .62, k = D.up / .205; return `vTu = 0.; vTa = 0.; vMu = 0.; if (uTroja > .5) { float sx = position.x < 0. ? -1. : 1., fk = floor(fx.y + .5); vec3 sh = vec3(sx * ${f4(D.shX)}, ${f4(D.shY)}, 0.), ad = vec3(sx * ${f4(Math.sin(D.A))}, ${f4(-Math.cos(D.A))}, 0.), d = position - sh; float tt = dot(d, ad); bool arm = tt > .02 && abs(position.x) > ${f4(D.shX * 1.02)} + max(0., tt - .05) * ${f4(Math.sin(D.A) * .62)};
      if (arm && (fk == 1. || fk == 2.)) { float hel = fk == 2. && tt > ${f4(L)} ? 1. - smoothstep(${f4(L)}, ${f4(L + .03)}, tt) : tt < ${f4(L + .014)} ? 1. : 0.; vMu = hel; vec3 pe = d - ad * tt; float r = length(pe), m = mix(.058, .082, smoothstep(.03, ${f4(L)}, tt)) * ${f4(k)}; vTa = hel * smoothstep(.03, .10, tt); if (r > .001) transformed += pe / r * max(0., m + (r - m) * .3 - r) * vTa; }
      else if (fk == 2.) { float u = clamp((${f4(D.shY - .03)} - position.y) / ${f4(D.shY - .03 - D.hipY - .02)}, 0., 1.); vTu = u; transformed.x *= 1. + .10 * smoothstep(0., .25, u) + .26 * u; transformed.z *= 1. + .12 * smoothstep(0., .25, u) + .42 * u; transformed.y -= ${f4(.125 * k)} * u * u; } }`; };
// svänget räknas i världen, efter skelettet: tyget släpar efter farten, vajar, och läggs utanför låren
const slang = `if (uTroja > .5) { float w = vTu * vTu; float vag = sin(uSl.w * 1. + position.x * 16. + position.z * 11.) * .5 + sin(uSl.w * 1.7 + position.z * 19.) * .5; float fl = length(uSl.xyz); transformed += uSl.xyz * w + vec3(0., 1., 0.) * vag * fl * .16 * w; transformed.x += vag * (.006 + fl * .13) * w; transformed.z += cos(uSl.w * 1.3 + position.x * 13.) * (.006 + fl * .16) * w; transformed += uSl.xyz * vTa * .22 * vec3(1., .6, 1.);
      if (vTu > .35) for (int i = 0; i < 2; i++) { vec3 a = uLar[i * 2], b = uLar[i * 2 + 1] - a, p = transformed - a; float h = clamp(dot(p, b) / dot(b, b), 0., 1.); vec3 o = p - b * h; float l = length(o), R = .112; if (l < R && l > .001) transformed += o / l * (R - l) * smoothstep(.35, .6, vTu); } }`;
const byx = {
  alma: () => `float zz = vB.z; col = mix(col, vec3(.92), max(kant(-.0155, -.0085, zz), max(kant(-.0035, .0035, zz), kant(.0085, .0155, zz))) * step(.085, abs(vB.x)));`,
  luna: D => `col *= .95 + .06 * brus(vB.xy * vec2(500., 900.)); col *= 1. - .2 * kant(-.0012, .0012, vB.z - .004) * step(.09, abs(vB.x)); col *= 1. - .3 * kant(-.001, .001, vB.x) * step(${f4(D.hipY - .075)}, vB.y) * step(0., vB.z);`,
};
const sko = {
  alma: `float b = vB.z + vB.y * .55; col = mix(col, ${C('#f2f2f4')}, max(kant(.000, .0075, b), max(kant(.016, .0235, b), kant(.032, .0395, b))) * step(.035, vB.y) * step(vB.y, .085)); col = mix(col, ${C('#f2f2f4')}, smoothstep(.115, .118, vB.z));`,
  luna: `col = mix(col, ${C('#f4f3ee')}, smoothstep(.118, .120, vB.z + vB.y * .25)); float sw = abs(vB.y - (.050 + .014 * sin((vB.z + .01) * 34.))); col = mix(col, ${C('#f4f4f6')}, (1. - smoothstep(.0045, .007, sw)) * smoothstep(-.03, .0, vB.z) * (1. - smoothstep(.055, .075, vB.z))); float s2 = kant(-.0011, .0011, abs(vB.y - .052 - vB.z * .12) - .004) * step(vB.z, .03); col = mix(col, vec3(.8), s2 * .8);`,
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
  const c = UTSEENDE[vem], D = data.D, m = new T.MeshStandardMaterial({ roughness: .7, metalness: 0 }), u = { ...sol, uMun: ar.uMun, uTroja: ar.uTroja, uSl: ar.uSl, uLar: ar.uLar, uTrojT: { value: trojtext(vem === 'alma' ? 'ALMA' : 'LUNA', vem === 'alma' ? '9' : '10') } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${slinga ? 'attribute vec2 lo; varying vec2 vLo;' : 'attribute vec4 fx; uniform float uTroja; uniform vec4 uSl; uniform vec3 uLar[4]; float vTu, vTa; varying float vMu;'} varying vec3 vB; varying vec2 vFx;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvB = position; ${slinga ? 'vLo = lo; vFx = vec2(mix(.62, 1., lo.y), 7.);' : 'vFx = vec2(fx.x / 255., fx.y);'}
      ${slinga ? '' : storTroja(data.D)}`).replace('#include <project_vertex>', `${slinga ? '' : slang}
#include <project_vertex>`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vB; varying vec2 vFx; ${slinga ? 'varying vec2 vLo;' : ''} uniform vec3 uSol; uniform vec4 uMun; uniform float uTroja; uniform sampler2D uTrojT; ${slinga ? '' : 'varying float vMu;'} float aoF, harF, hudF, tygF, glansF;
      float h21(vec2 p){ uvec2 q = uvec2(ivec2(p + 4096.5)); uint n = q.x * 1597334673u ^ q.y * 3812015801u; n = (n ^ (n >> 15u)) * 2246822519u; n ^= n >> 13u; return float(n & 0xffffffu) / 16777216.; }
      float brus(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
      float kant(float a, float b, float x){ float w = fwidth(x) * .8 + .0004; return smoothstep(a - w, a + w, x) * (1. - smoothstep(b - w, b + w, x)); }`)
      .replace('#include <color_fragment>', `
      int k = int(vFx.y + .5); aoF = clamp(vFx.x, .001, 1.); harF = 0.; hudF = 0.; tygF = 0.; glansF = .7; vec3 col = vec3(1.), gl = vec3(0.); vec3 q = vB - vec3(0., ${f4(data.hy)}, 0.);
      ${slinga ? `harF = 1.; glansF = .48; float gr = sin(vLo.x * 25.1 + 1.7 * sin(vLo.x * 6.28)) * .5 + .5; gr = mix(gr, .5, vLo.y * .5); col = mix(${C(c.hair)} * mix(.74, 1.30, gr), ${C(c.hairHi)}, pow(gr, 5.) * .42); ` : `
      if (k <= 1) { hudF = 1.; glansF = .46; col = ${C(c.skin)}; if (k == 0) { ${ansikte(c, 1)} } else if (uTroja > .5) { ${matchtroja(vem, D)} } }
      else if (k == 2) { tygF = 1.; glansF = .86; if (uTroja > .5) { ${matchtroja(vem, D)} } else { ${topp[vem](D)} } }
      else if (k == 3) { tygF = 1.; glansF = .9; col = ${C(c.pants)}; ${byx[vem](D)} }
      else if (k == 4) { tygF = 1.; glansF = .92; col = ${C(c.sock)} * (.93 + .07 * step(.5, fract(vB.y * 160.))); }
      else if (k == 5) { glansF = .55; col = ${C(c.shoe)}; ${sko[vem]} }
      else if (k == 6) { glansF = .6; col = mix(${C(c.sole)}, ${C(vem === 'luna' ? '#1b1c22' : '#e9e9ee')}, kant(.0185, .0225, vB.y)) * mix(.75, 1., smoothstep(.0, .006, vB.y)); }
      else if (k == 7) { harF = 1.; glansF = .48; float gr = brus(vec2(atan(q.z + .02, .05 + abs(q.x - ${f4(data.partX)}) + max(0., .31 - q.y) * .75) * 34., 1.)); col = mix(${C(c.hair)} * mix(.74, 1.30, gr), ${C(c.hairHi)}, pow(gr, 5.) * .42); }
      else if (k == 8) { ${oga(c)} }
      else if (k == 9) { hudF = 1.; glansF = .5; float kz = (q.z - .0755) / .049; col = mix(${C(c.hair)} * .5, ${C(c.skin)} * vec3(.80, .66, .62), smoothstep(.10, .16, kz)); }
      else if (k == 10) { col = vec3(.012, .008, .008); glansF = .6; } else { col = ${C(c.lace)}; tygF = 1.; if (uTroja > .5 && vB.y > ${f4(D.hipY)}) col = ${C('#1a1b1f')}; }`}
      diffuseColor.rgb = col;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = glansF;').replace('#include <opaque_fragment>', 'outgoingLight = vec3(outgoingLight.r > 0. ? min(outgoingLight.r, 20.) : 0., outgoingLight.g > 0. ? min(outgoingLight.g, 20.) : 0., outgoingLight.b > 0. ? min(outgoingLight.b, 20.) : 0.);\n#include <opaque_fragment>')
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
