import * as T from 'three'; import { trojtext } from './troja.js';
const C = h => { const c = new T.Color(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
const f4 = v => { const s = v.toFixed(4); return s; };
const UTSEENDE = {
  alma: { skin: '#d9a481', blush: '#d0705c', hair: '#130e0f', hairHi: '#2b2f3b', iris: '#452b17', lip: '#c4686a', pants: '#17181d', sock: '#f6f6f3', shoe: '#1b1c22', sole: '#ffffff', lace: '#eef0f2' },
  luna: { skin: '#d8a583', blush: '#cf6e5b', hair: '#2e1c14', hairHi: '#8f5c3a', iris: '#4a3019', lip: '#c06a68', pants: '#f0eee9', sock: '#f6f6f3', shoe: '#1b1c22', sole: '#fbfaf6', lace: '#fbfbfb' },
};
export const sol = { uSol: { value: new T.Vector3(.5, .7, .5).normalize() } }, kantljus = { uKantL: { value: new T.Vector3() } }; // kantljus runt flickorna, tänds i vatten och mörker så att de syns
// färgen på det tunna motljuset längs kanten; Den lysande skogen byter den för varje del
export const KANT_FARG = [.58, .50, .36], kant = { uKantF: { value: new T.Color(...KANT_FARG) } }; // samma för figurer, byggen och mark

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
      float tn = length(vec3(vB.x, vB.y - ${f4(D.neck - .012)}, vB.z)); if (k == 2) col = mix(col, tro, 1. - smoothstep(.0735, .0755, tn)); }`; };
const byx = {
  alma: () => `float zz = vB.z; col = mix(col, vec3(.92), max(kant(-.0155, -.0085, zz), max(kant(-.0035, .0035, zz), kant(.0085, .0155, zz))) * step(.085, abs(vB.x)));`,
  luna: D => `col *= .95 + .06 * brus(vB.xy * vec2(500., 900.)); col *= 1. - .2 * kant(-.0012, .0012, vB.z - .004) * step(.09, abs(vB.x)); col *= 1. - .3 * kant(-.001, .001, vB.x) * step(${f4(D.hipY - .075)}, vB.y) * step(0., vB.z);`,
};
const sko = {
  alma: `float b = vB.z + vB.y * .55; col = mix(col, ${C('#f2f2f4')}, max(kant(.000, .0075, b), max(kant(.016, .0235, b), kant(.032, .0395, b))) * step(.035, vB.y) * step(vB.y, .085)); col = mix(col, ${C('#f2f2f4')}, smoothstep(.115, .118, vB.z));`,
  luna: `col = mix(col, ${C('#f4f3ee')}, smoothstep(.118, .120, vB.z + vB.y * .25)); float sw = abs(vB.y - (.050 + .014 * sin((vB.z + .01) * 34.))); col = mix(col, ${C('#f4f4f6')}, (1. - smoothstep(.0045, .007, sw)) * smoothstep(-.03, .0, vB.z) * (1. - smoothstep(.055, .075, vB.z))); float s2 = kant(-.0011, .0011, abs(vB.y - .052 - vB.z * .12) - .004) * step(vB.z, .03); col = mix(col, vec3(.8), s2 * .8);`,
};

// ögonspringans höjd uppåt och nedåt, och hur stor irisen är. Måtten är desamma som i verktyg/forma.js
const OGA = { alma: [.0250, .0200], luna: [.0225, .0185] }, IRIS = .56;
const ansikte = (c, mark = 1) => `float ax = abs(q.x), fr = smoothstep(.03, .07, q.z);
  ${mark ? `float mk = abs((q.y - .096) - (ax - .092) * .55); col = mix(col, vec3(.86, .16, .18), .85 * fr * (1. - smoothstep(.0028, .0046, mk)) * smoothstep(.080, .084, ax) * (1. - smoothstep(.112, .118, ax)));` : ''}
  col = mix(col, ${C(c.blush)}, .48 * fr * exp(-(pow((ax - .076) / .042, 2.) + pow((q.y - .097) / .027, 2.))));
  col = mix(col, ${C(c.blush)}, .25 * fr * exp(-(pow(q.x / .016, 2.) + pow((q.y - .109) / .012, 2.))));
  // nästippen får en liten ljus fläck och skugga under
  col = mix(col, ${C(c.skin)} * 1.07, .5 * fr * exp(-(pow(q.x / .008, 2.) + pow((q.y - .1135) / .007, 2.))));
  col = mix(col, ${C(c.skin)} * vec3(.80, .64, .60), .42 * fr * exp(-(pow(q.x / .010, 2.) + pow((q.y - .1010) / .005, 2.))));
  { float ox = ax - .0615, oy = q.y - .143 - .14 * ox, bu = bage(OU, ox), bn = -bage(ON, ox), in_ = 1. - smoothstep(.034, .046, abs(ox)); // ögonlock: veck och varm skugga ovanför, knappt synlig fransrad nertill
    col = mix(col, ${C(c.skin)} * vec3(.62, .42, .38), .45 * fr * in_ * exp(-pow((oy - bu - .0080) / .0020, 2.))); col = mix(col, ${C(c.skin)} * vec3(.80, .60, .55), .35 * fr * in_ * smoothstep(.0080, .001, oy - bu) * step(0., oy)); col = mix(col, vec3(.16, .08, .06), .38 * fr * in_ * exp(-pow((bn - oy - .0010) / .0010, 2.)) * step(oy, 0.)); }
  // munnen: alltid stängd. Överläppen har amorbåge, underläppen är fylligare, och däremellan går en mjuk mörk linje
  float wi = .0325 * uMun.z, x = q.x / wi, ix = abs(x), in1 = 1. - smoothstep(.90, 1.04, ix), yu = .0712 + uMun.x * .0085 * (x * x - .35) - .0011 * exp(-pow(x / .22, 2.)), yl = yu - uMun.y * .030 * (1. - pow(ix, 2.4)) - .0004;
  float aa = fwidth(q.y) + .0003, inn = smoothstep(yl - aa, yl + aa, q.y) * (1. - smoothstep(yu - aa, yu + aa, q.y)) * in1 * fr * step(.02, uMun.y);
  float ho = (.0082 - .0016 * exp(-pow(x / .13, 2.)) + .0009 * exp(-pow((ix - .26) / .16, 2.))) * pow(max(0., 1. - pow(ix, 2.1)), .75), hn = .0102 * pow(max(0., 1. - pow(ix, 2.3)), .70), dy = q.y - yu;
  float lu = smoothstep(ho + .0011, ho - .0009, dy) * step(0., dy) * in1, ll = smoothstep(hn + .0014, hn - .0014, -(q.y - yl)) * step(q.y, yl) * in1, ri = .94 + .10 * brus(vec2(q.x * 900., q.y * 90.));
  col = mix(col, ${C(c.lip)} * vec3(1.14, 1.02, 1.0) * ri, .60 * lu * fr); col = mix(col, ${C(c.lip)} * vec3(1.32, 1.18, 1.14) * ri, .60 * ll * fr); col = mix(col, vec3(1., .80, .76), .20 * ll * fr * exp(-(pow(q.x / .011, 2.) + pow((q.y - yl + .0050) / .0024, 2.)))); glansF = mix(glansF, .34, max(lu * .5, ll) * fr);
  col = mix(col, vec3(.34, .13, .11), .70 * fr * in1 * exp(-pow(dy / .00125, 2.))); col = mix(col, ${C(c.skin)} * vec3(.70, .52, .48), .34 * fr * exp(-(pow(q.x / .017, 2.) + pow((q.y - .0560) / .0030, 2.))));
  // ögonhålorna: mjuk skugga runt ögat och under ögonbrynet
  float oh = length(vec2((ax - .062) / .050, (q.y - .152) / .046)); col *= 1. - .08 * fr * exp(-pow(oh, 4.));
  // mjuk glans på pannan, näsryggen och nästippen
  float tz = max(exp(-(pow(q.x / .045, 2.) + pow((q.y - .214) / .028, 2.))), exp(-(pow(q.x / .010, 2.) + pow((q.y - .132) / .030, 2.)))); glansF = mix(glansF, .32, fr * max(tz, ll * .8));
  vec3 mi = mix(vec3(.16, .018, .02), vec3(.72, .13, .13), (1. - smoothstep(yl + .002, yl + .011, q.y)) * step(.25, uMun.y)); float ty = yu - .0098 * min(1., uMun.y * 2.2); mi = mix(mi, vec3(.93, .92, .88), smoothstep(ty - aa, ty + aa, q.y) * step(.12, uMun.y));
  col = mix(col, mi, inn); hudF = 1. - inn; aoF = mix(aoF, max(aoF, .8), fr);`;
const oga = c => `glansF = .14; vec3 e = vec3(abs(q.x) - .0610, q.y - .1445, q.z - .0755) / .0485; float sx = sign(q.x); vec2 ec = e.xy; float r = length(ec), ar = ${f4(IRIS)}, ox = abs(q.x) - .0615, oy = q.y - .143 - .14 * ox, bu = bage(OU, ox), bn = -bage(ON, ox);
  // irisen ligger bakom en klar lins och förskjuts lite mot kameran
  vec2 ic = ec - normalize(vViewPosition).xy * ar * .03; float ri = length(ic), w = fwidth(r) + .01;
  col = mix(vec3(.96, .94, .92), vec3(.80, .70, .68), smoothstep(.45, .85, abs(ec.x)));
  float an = atan(ic.y, ic.x), st = brus(vec2(an * 10., ri * 4.)) * .6 + brus(vec2(an * 27., ri * 8.)) * .4; vec3 ir = ${C(c.iris)} * (.85 + .9 * st) * mix(1.9, .5, smoothstep(-ar * .8, ar * .7, ic.y));
  ir = mix(ir, vec3(.34, .19, .075) * (.8 + .5 * st), .55 * smoothstep(ar * .35, ar * .75, ri) * smoothstep(.10, -ar * .7, ic.y)); /* ljusare ring nertill */ ir *= 1. - .82 * smoothstep(ar - .11, ar, ri);
  col = mix(ir, col, smoothstep(ar - w, ar + w, ri)); col = mix(vec3(.006), col, smoothstep(ar * .46 - w, ar * .46 + w, ri)); if (e.z < 0.) col = vec3(.8);
  // två vita ljusreflexer på samma sida i båda ögonen: en stor och en liten
  vec2 hl = vec2(e.x * sx, e.y); gl = vec3(1.3) * (1. - smoothstep(.115 - w, .115 + w, length((hl - ar * vec2(.34, .38)) * vec2(1., .9)))) + vec3(1.0) * (1. - smoothstep(.050 - w, .050 + w, length(hl + ar * vec2(.36, .40))));
  // övre locket skuggar ögat lite, men det ska aldrig ligga i mörker
  col *= mix(1., .58, smoothstep(.0110, .0005, bu - oy)); col *= mix(.80, 1., smoothstep(.0, .0035, oy - bn));`;

// Ett enda material per flicka: hud, tyg, hår, skor, ögon och mun ritas i samma ljus som banan.
export function figurMaterial(vem, data, ar, slinga = false) {
  const c = UTSEENDE[vem], D = data.D, m = new T.MeshStandardMaterial({ roughness: .7, metalness: 0 }), u = { ...sol, uMun: ar.uMun, uTroja: ar.uTroja, uTrojT: { value: trojtext(vem === 'alma' ? 'ALMA' : 'LUNA', vem === 'alma' ? '9' : '10') } };
  m.onBeforeCompile = s => { s.uniforms.uKantL = kantljus.uKantL; s.uniforms.uKantF = kant.uKantF;
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${slinga ? 'attribute vec2 lo; varying vec2 vLo;' : 'attribute vec4 fx;'} varying vec3 vB; varying vec2 vFx;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvB = position; ${slinga ? 'vLo = lo; vFx = vec2(mix(.62, 1., lo.y), 7.);' : 'vFx = vec2(fx.x / 255., fx.y);'}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vB; varying vec2 vFx; ${slinga ? 'varying vec2 vLo;' : ''} uniform vec3 uSol, uKantL, uKantF; uniform vec4 uMun; uniform float uTroja; uniform sampler2D uTrojT; float aoF, harF, hudF, tygF, glansF;
      float h21(vec2 p){ uvec2 q = uvec2(ivec2(p + 4096.5)); uint n = q.x * 1597334673u ^ q.y * 3812015801u; n = (n ^ (n >> 15u)) * 2246822519u; n ^= n >> 13u; return float(n & 0xffffffu) / 16777216.; }
      float brus(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
      float kant(float a, float b, float x){ float w = fwidth(x) * .8 + .0004; return smoothstep(a - w, a + w, x) * (1. - smoothstep(b - w, b + w, x)); }
      const float OU = ${f4(OGA[vem][0])}, ON = ${f4(OGA[vem][1])}; float bage(float h, float x){ float R = (.0016 + h * h) / (2. * h); return sqrt(max(0., R * R - x * x)) - (R - h); }`)
      .replace('#include <color_fragment>', `
      int k = int(vFx.y + .5); aoF = clamp(vFx.x, .001, 1.); harF = 0.; hudF = 0.; tygF = 0.; glansF = .7; vec3 col = vec3(1.), gl = vec3(0.); vec3 q = vB - vec3(0., ${f4(data.hy)}, 0.);
      ${slinga ? `harF = 1.; glansF = .48; float gr = brus(vec2(vLo.x * 34., vLo.y * 2.2)) * .65 + brus(vec2(vLo.x * 83., vLo.y * 5.)) * .35; gr = smoothstep(.18, .82, gr); col = mix(${C(c.hair)} * mix(.74, 1.30, gr), ${C(c.hairHi)}, pow(gr, 5.) * .42 + ${vem === 'luna' ? '.42 * smoothstep(.25, 1., vLo.y)' : '0.'}); ` : `
      if (k <= 1) { hudF = 1.; glansF = .46; col = ${C(c.skin)}; if (k == 0) { ${ansikte(c, 0)} } else if (uTroja > .5) { ${matchtroja(vem, D)} } }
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
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += gl; if (uKantL.x + uKantL.z > .001) { float kr = 1. - max(0., dot(normalize(normal), normalize(vViewPosition))); totalEmissiveRadiance += uKantL * (kr * kr * 1.1 + .07) + diffuseColor.rgb * uKantL.z * .45; }')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        vec3 Nv = normalize(normal), Vv = normalize(vViewPosition), Lv = normalize((viewMatrix * vec4(uSol, 0.)).xyz), UPv = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); float nv = max(dot(Nv, Vv), 0.), nl = dot(Nv, Lv);
        reflectedLight.indirectDiffuse *= mix(vec3(aoF), pow(vec3(aoF), vec3(.55, .85, 1.)), hudF); reflectedLight.indirectSpecular *= aoF; reflectedLight.directDiffuse *= mix(.55, 1., aoF);
        reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(.20, .145, .11) * (hudF + (glansF < .15 ? 1.3 : 0.)) * smoothstep(-.1, .8, nv); reflectedLight.indirectDiffuse += harF * vec3(.045, .06, .085) * pow(1. - nv, 3.) * smoothstep(-.2, .5, dot(Nv, UPv)) * aoF;
        reflectedLight.directDiffuse += hudF * diffuseColor.rgb * vec3(.22, .06, .03) * smoothstep(-.45, .12, nl) * (1. - smoothstep(.12, .6, nl)) * mix(.5, 1., aoF);
        float rim = pow(1. - nv, 3.2) * smoothstep(-.3, .7, dot(Nv, UPv) + .3) * aoF; reflectedLight.indirectDiffuse += rim * (min(uKantF, vec3(.6)) * (hudF * .26 + harF * .12 + .05) + tygF * diffuseColor.rgb * .25); /* svagt: annars ser det ut som en vit kontur */
        if (harF > .5) { vec3 Tn = normalize(-UPv + Nv * dot(UPv, Nv) + 1e-4), H = normalize(Lv + Vv); float s1 = dot(normalize(Tn + Nv * .18), H), s2 = dot(normalize(Tn - Nv * .12), H), g1 = pow(max(0., 1. - s1 * s1), 38.), g2 = pow(max(0., 1. - s2 * s2), 12.); reflectedLight.directSpecular *= .35; reflectedLight.directSpecular += ${C(c.hairHi)} * (g1 * .75 + g2 * .28) * smoothstep(-.35, .6, nl) * mix(.35, 1., aoF); }`);
  };
  m.customProgramCacheKey = () => vem + slinga; return m;
}
