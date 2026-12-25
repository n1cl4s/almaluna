import * as T from 'three'; import { trojtext } from './troja.js';
const C = h => { const c = new T.Color(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
const f4 = v => { const s = v.toFixed(4); return s; };
const UTSEENDE = {
  alma: { skin: '#e0a27c', blush: '#d8604e', hair: '#130e0f', hairHi: '#333947', iris: '#3d2a1b', iris2: '#8a7448', brynL: '1.0', lip: '#cf7468', pants: '#17181d', sock: '#f6f6f3', shoe: '#1b1c22', sole: '#ffffff', lace: '#eef0f2' },
  luna: { skin: '#dfa480', blush: '#d6624f', hair: '#28170f', hairHi: '#5e3c28', iris: '#432e1c', iris2: '#947848', brynL: '.9', lip: '#c87468', pants: '#f0eee9', sock: '#f6f6f3', shoe: '#1b1c22', sole: '#fbfaf6', lace: '#fbfbfb' },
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

// Ansiktet målas direkt på huvudets mjuka form, med kanter som är skarpa på alla avstånd. Förebilden är src/start.png.
// W halva ögats bredd, up och ner dess höjd, iris irisens radie, bryn brynens höjd, mun munnens höjd och tand hur mycket tänder som syns från början (båda ler med stängd mun)
const ANS = { alma: { W: .0375, up: .0238, ner: .0172, iris: .0218, bryn: .1855, mun: .0680, bred: .0368 }, luna: { W: .0368, up: .0228, ner: .0160, iris: .0208, bryn: .1825, mun: .0660, bred: .0360 } };
// uOga: blick x, blick y, hur öppet ögat är (0..1), bryn upp. uMun: leende, öppen mun, bredd
const ansikte = (c, A) => `float ax = abs(q.x), sx = q.x < 0. ? -1. : 1., fr = smoothstep(.0, .045, q.z), px = max(fwidth(q.x), fwidth(q.y)) * .75 + .00025; vec3 hy = col, varm = ${C(c.blush)};
  // rosiga kinder och näsa, varmare haka
  col = mix(col, varm, .62 * fr * exp(-(pow((ax - .071) / .034, 2.) + pow((q.y - .100) / .023, 2.)))); col = mix(col, varm, .50 * fr * exp(-(pow(q.x / .019, 2.) + pow((q.y - .106) / .014, 2.)))); col = mix(col, varm, .16 * fr * exp(-pow(length(vec2(q.x, q.y - .040)) / .030, 2.)));
  col = mix(col, hy * vec3(1.16, 1.10, 1.06), .55 * fr * exp(-(pow((q.x - .003) / .0065, 2.) + pow((q.y - .1105) / .0050, 2.)))); col = mix(col, hy * vec3(.66, .42, .36), .50 * fr * exp(-(pow((ax - .0075) / .0042, 2.) + pow((q.y - .0965) / .0026, 2.))));
  // ---- ögonen: mandelform med tjock mjuk linje upptill som svänger ut i en flärp ----
  float ox = ax - .0610, W = ${f4(A.W)}, s = ox / W, oy = q.y - .1430 - .13 * ox, sc = clamp(1. - s * s, 0., 1.), op = uOga.z, hu = pow(sc, .60) * (1. - .10 * s), hn = pow(sc, .72) * (1. + .16 * s);
  float nere = -${f4(A.ner)} * hn * mix(.62, 1., op), uppe = mix(nere, ${f4(A.up)} * hu, op), in_ = smoothstep(1. + px / W, 1. - px / W, abs(s)), oppet = smoothstep(-px, px, uppe - oy) * smoothstep(-px, px, oy - nere) * in_;
  // skugga i ögonhålan, ögonlock och veck
  col = mix(col, hy * vec3(.66, .43, .42), .50 * fr * exp(-(pow((ax - .058) / .034, 2.) + pow((q.y - .1640 - .10 * ox) / .0110, 2.)))); { float v = oy - ${f4(A.up)} * hu * .98 - .0105 * (1. - .35 * s * s); col = mix(col, hy * vec3(.46, .26, .24), .55 * fr * exp(-pow(v / .0016, 2.)) * smoothstep(1.02, .72, abs(s))); }
  col = mix(col, hy * vec3(.70, .47, .45), .42 * fr * in_ * exp(-pow((nere - oy - .0030) / .0030, 2.)) * step(oy, nere));
  if (oppet > .001) { vec2 p = vec2(q.x - sx * .0592 - uOga.x, q.y - .1452 - uOga.y); float R = ${f4(A.iris)}, r = length(p), an = atan(p.y, p.x), st = brus(vec2(an * 9., r * 260.)) * .6 + brus(vec2(an * 23., r * 420.)) * .4;
    vec3 vi = mix(vec3(.97, .955, .94), vec3(.74, .62, .62), smoothstep(.50, 1.02, abs(s)) * .75); vec3 ir = ${C(c.iris)} * (.78 + .55 * st) * mix(2.9, .85, smoothstep(-R * .9, R * .55, p.y)); ir = mix(ir, ${C(c.iris2)}, .60 * smoothstep(R * .40, R * .72, r) * smoothstep(R * .25, -R * .75, p.y)); ir *= 1. - .85 * smoothstep(R * .76, R * .98, r);
    vec3 og = mix(ir, vi, smoothstep(R - px, R + px, r)); og = mix(vec3(.010, .007, .007), og, smoothstep(R * .43 - px, R * .43 + px, r)); og *= mix(1., .42, smoothstep(.0105, .0010, uppe - oy)); og *= mix(.84, 1., smoothstep(.0, .0030, oy - nere));
    // ljuset i ögonen: en stor reflex uppe och en liten mitt emot
    float l1 = 1. - smoothstep(R * .16 - px, R * .16 + px, length((p - R * vec2(.30, .30)) * vec2(1., .88))), l2 = 1. - smoothstep(R * .085 - px, R * .085 + px, length(p + R * vec2(.36, .34)));
    col = mix(col, og, oppet); gl = (og * vec3(.20, .17, .14) + vec3(1.05) * l1 + vec3(.75) * l2 + ${C(c.iris2)} * .16 * smoothstep(R, R * .5, r) * smoothstep(0., -R, p.y)) * oppet * op; hudF = mix(1., 0., oppet); glansF = mix(glansF, .98, oppet); }
  { float tj = mix(.0024, .0058, smoothstep(-.95, .75, s)) * mix(.72, 1., op), li = smoothstep(-px, px, oy - uppe + .0012) * smoothstep(px, -px, oy - uppe - tj) * smoothstep(1.06, .98, abs(s)); vec2 a = vec2(W * .74, mix(nere, ${f4(A.up)} * .52, op) + .0022), b = vec2(W * 1.20, .0135 * mix(.1, 1., op) + .0010), pp = vec2(ox, oy), ab = b - a; float t = clamp(dot(pp - a, ab) / dot(ab, ab), 0., 1.), fl = length(pp - a - ab * t - vec2(0., -.0040 * sin(t * 3.14))) - mix(.0040, .0008, t); li = max(li, smoothstep(px, -px, fl));
    float un = exp(-pow((oy - nere + .0004) / (.0009 + px * .5), 2.)) * smoothstep(-.6, .7, s) * smoothstep(1.04, .96, abs(s)) * .55; col = mix(col, vec3(.020, .011, .012), max(li, un) * step(.0, q.z)); gl *= 1. - li; hudF *= 1. - li; }
  // ---- brynen: tjocka innerst, mjuk båge och smal spets ----
  { float t = (ax - .0205) / .0730, tt = clamp(t, 0., 1.), yb = ${f4(A.bryn)} + uOga.w * .008 + .0150 * sin(.32 + pow(tt, .85) * 2.25) - .0050 * tt, ha = mix(.0062, .0010, pow(tt, 1.25)), d = abs(q.y - yb - .0012 * (1. - tt)) - ha; d = max(d, max(-t, t - 1.) * .073 - .0035 * (1. - tt)); float br = smoothstep(px + .0006, -px - .0006, d); col = mix(col, ${C(c.hair)} * (${c.brynL}) * (.85 + .3 * brus(vec2(q.x * 500. + q.y * 260., q.y * 60.))), br * fr * .94); hudF *= 1. - .7 * br; }
  // ---- munnen: brett leende med mungipor som går upp. Öppnas den syns övre tandraden och tungan ----
  { float wi = ${f4(A.bred)} * uMun.z, x = q.x / wi, ix = abs(x), m2 = max(0., 1. - x * x), le = .0108 * uMun.x, yu = ${f4(A.mun)} + le * (x * x - .45), yl = yu - uMun.y * .0205 * pow(m2, .62) - uMun.w * .0125 * pow(max(0., 1. - x * x * 3.2), .60), ins = smoothstep(1. + px / wi, 1. - px / wi, ix), dy = q.y - yu;
    float gap = smoothstep(-px, px, q.y - yl) * smoothstep(-px, px, yu - q.y) * ins * step(.02, uMun.y + uMun.w); vec3 mi = mix(vec3(.15, .022, .028), vec3(.74, .24, .25), smoothstep(.0052, .0016, q.y - yl) * smoothstep(.75, .35, ix));
    float ta = yu - .0118 * min(1., uMun.y * 1.3) * pow(m2, .42); vec3 tn = vec3(.96, .945, .92) * (1. - .10 * exp(-pow((fract(q.x / .0088 + .5) - .5) / .055, 2.))) * mix(.72, 1., smoothstep(.0, .0035, yu - q.y)) * mix(.80, 1., m2); mi = mix(mi, tn, smoothstep(-px, px, q.y - ta));
    // läpparna är nästan hudfärgade
    float ov = smoothstep(.0048 * pow(m2, .7) + px, 0., dy) * step(0., dy) * ins, un = smoothstep(.0072 * pow(m2, .7) + px, .0010, yl - q.y) * step(q.y, yl) * ins; col = mix(col, ${C(c.lip)}, (.40 * ov + .55 * un) * fr); col = mix(col, hy * vec3(1.16, 1.02, .98), .30 * fr * exp(-(pow(q.x / .010, 2.) + pow((yl - q.y - .0042) / .0018, 2.)))); glansF = mix(glansF, .36, un * fr);
    col = mix(col, mi, gap); gl += mi * vec3(.34, .28, .22) * gap; hudF *= 1. - gap; if (gap > .5) glansF = .25;
    float lin = exp(-pow(dy / (.0014 + px * .5), 2.)) * smoothstep(1.03, .97, ix), l2 = exp(-pow((q.y - yl) / (.0010 + px * .5), 2.)) * smoothstep(1.03, .97, ix) * smoothstep(.02, .2, uMun.y + uMun.w); col = mix(col, vec3(.17, .042, .038), max(lin, l2 * .85) * mix(.86, .98, smoothstep(.2, .9, ix)) * fr);
    vec2 gi = vec2(ax - wi * 1.03, q.y - ${f4(A.mun)} - le * .62); col = mix(col, hy * vec3(.55, .33, .29), .62 * fr * exp(-(pow(gi.x / .0036, 2.) + pow(gi.y / .0052, 2.)))); /* smilgrop */ col = mix(col, hy * vec3(.74, .54, .50), .34 * fr * exp(-(pow(q.x / .015, 2.) + pow((q.y - yl + .0125) / .0032, 2.)))); }
  aoF = mix(aoF, max(aoF, .80), fr);`;

// Ett enda material per flicka: hud, tyg, hår, skor, ögon och mun ritas i samma ljus som banan.
export function figurMaterial(vem, data, ar, slinga = false) {
  const c = UTSEENDE[vem], D = data.D, m = new T.MeshStandardMaterial({ roughness: .7, metalness: 0 }), u = { ...sol, uMun: ar.uMun, uOga: ar.uOga, uTroja: ar.uTroja, uAnd: ar.uAnd, uTrojT: { value: trojtext(vem === 'alma' ? 'ALMA' : 'LUNA', vem === 'alma' ? '9' : '10') } };
  m.onBeforeCompile = s => { s.uniforms.uKantL = kantljus.uKantL; s.uniforms.uKantF = kant.uKantF;
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${slinga ? 'attribute vec4 lo; varying vec4 vLo;' : 'attribute vec4 fx; uniform float uAnd;'} varying vec3 vB; varying vec2 vFx;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvB = position; ${slinga ? 'vLo = lo; vFx = vec2(mix(.70, 1., smoothstep(0., .4, lo.y)) * lo.z, 7.);' : `vFx = vec2(fx.x / 255., fx.y); if (fx.y > 1.5 && (fx.y < 2.5 || fx.y > 7.5)) { // bröstkorgen vidgas när de andas in, magen lite mindre
        float ab = (exp(-pow((position.y - ${f4(D.chest + (D.shY - D.chest) * .42)}) / .098, 2.)) + .42 * exp(-pow((position.y - ${f4(D.spine)}) / .060, 2.))) * (1. - smoothstep(${f4(D.shX * .72)}, ${f4(D.shX * 1.15)}, abs(position.x))) * uAnd; transformed += vec3(position.x * .13, .006, position.z * (position.z > 0. ? .27 : .10)) * ab; }`}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vB; varying vec2 vFx; ${slinga ? 'varying vec4 vLo;' : ''} uniform vec3 uSol, uKantL, uKantF; uniform vec4 uMun, uOga; uniform float uTroja; uniform sampler2D uTrojT; float aoF, harF, hudF, tygF, glansF;
      float h21(vec2 p){ uvec2 q = uvec2(ivec2(p + 4096.5)); uint n = q.x * 1597334673u ^ q.y * 3812015801u; n = (n ^ (n >> 15u)) * 2246822519u; n ^= n >> 13u; return float(n & 0xffffffu) / 16777216.; }
      float brus(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
      float kant(float a, float b, float x){ float w = fwidth(x) * .8 + .0004; return smoothstep(a - w, a + w, x) * (1. - smoothstep(b - w, b + w, x)); }`)
      .replace('#include <color_fragment>', `
      int k = int(vFx.y + .5); aoF = clamp(vFx.x, .001, 1.); harF = 0.; hudF = 0.; tygF = 0.; glansF = .7; vec3 col = vec3(1.), gl = vec3(0.); vec3 q = vB - vec3(0., ${f4(data.hy)}, 0.);
      ${slinga ? `harF = 1.; glansF = .42; float gr = brus(vec2(vLo.x * 22., vLo.y * 1.6)) * .7 + brus(vec2(vLo.x * 61., vLo.y * 3.)) * .3; gr = smoothstep(.15, .85, gr); col = mix(${C(c.hair)} * mix(.80, 1.26, gr), ${C(c.hairHi)}, pow(gr, 4.) * .30 + ${vem === 'luna' ? '.36 * smoothstep(.40, 1., vLo.y)' : '.16 * smoothstep(.5, 1., vLo.y)'}); col *= 1. - .50 * smoothstep(.66, 1., abs(vLo.w)) * smoothstep(1., .7, vLo.y); /* mjuk skåra mellan lockarna */ ` : `
      if (k <= 1) { hudF = 1.; glansF = .46; col = ${C(c.skin)}; if (k == 0) { ${ansikte(c, ANS[vem])} } else if (uTroja > .5) { ${matchtroja(vem, D)} } }
      else if (k == 2) { tygF = 1.; glansF = .86; if (uTroja > .5) { ${matchtroja(vem, D)} } else { ${topp[vem](D)} } }
      else if (k == 3) { tygF = 1.; glansF = .9; col = ${C(c.pants)}; ${byx[vem](D)} }
      else if (k == 4) { tygF = 1.; glansF = .92; col = ${C(c.sock)} * (.93 + .07 * step(.5, fract(vB.y * 160.))); }
      else if (k == 5) { glansF = .55; col = ${C(c.shoe)}; ${sko[vem]} }
      else if (k == 6) { glansF = .6; col = mix(${C(c.sole)}, ${C(vem === 'luna' ? '#1b1c22' : '#e9e9ee')}, kant(.0185, .0225, vB.y)) * mix(.75, 1., smoothstep(.0, .006, vB.y)); }
      else if (k == 7) { harF = 1.; glansF = .42; float hx = q.x - ${f4(data.partX)}, ha = atan(q.z + .02, .05 + abs(hx) + max(0., .31 - q.y) * .75), gr = smoothstep(.15, .85, brus(vec2(ha * 22., 1.))), sk = .5 - .5 * sin(ha * 11. + (hx > 0. ? 1.3 : 0.)); col = mix(${C(c.hair)} * mix(.80, 1.26, gr), ${C(c.hairHi)}, pow(gr, 4.) * .30); col *= 1. - .62 * pow(sk, 14.) * smoothstep(.015, .06, abs(hx) + max(0., .31 - q.y)); col *= 1. - .55 * exp(-pow(hx / .0045, 2.)) * smoothstep(.22, .28, q.y); } // svepande skåror från mittbenan
      else { col = ${C(c.lace)}; tygF = 1.; if (uTroja > .5 && vB.y > ${f4(D.hipY)}) col = ${C('#1a1b1f')}; }`}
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
