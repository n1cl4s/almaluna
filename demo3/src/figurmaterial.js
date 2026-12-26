import * as T from 'three'; import { K as KVAL } from './kvalitet.js';
const C = h => { const c = new T.Color(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
const f4 = v => { const s = v.toFixed(4); return s; };
const UTSEENDE = {
  alma: { skin: '#e0a27c', blush: '#d8604e', hair: '#130e0f', hairHi: '#3d3734', iris: '#5c3318', iris2: '#a8682c', brynL: '1.0', lip: '#cf7468', pants: '#17181d', sock: '#f6f6f3', shoe: '#1b1c22', sole: '#ffffff', lace: '#eef0f2' },
  luna: { skin: '#dfa480', blush: '#d6624f', hair: '#28170f', hairHi: '#5e3c28', iris: '#5a3216', iris2: '#a06228', brynL: '.9', lip: '#c87468', pants: '#f0eee9', sock: '#f6f6f3', shoe: '#1b1c22', sole: '#fbfaf6', lace: '#fbfbfb' },
};
export const sol = { uSol: { value: new T.Vector3(.5, .7, .5).normalize() } }, kantljus = { uKantL: { value: new T.Vector3() } }; // kantljus runt flickorna, tänds i vatten och mörker så att de syns
// färgen på det tunna motljuset längs kanten; Den lysande skogen byter den för varje del
export const KANT_FARG = [.58, .50, .36], kant = { uKantF: { value: new T.Color(...KANT_FARG) }, uKantT: { value: 0 } }; // samma för figurer, byggen och mark

// Mönster på kläderna, ritade i skarpa kanter direkt i materialet
const topp = {
  alma: D => `float ax = abs(vB.x), st = kant(-.0165, .0165, mod(vB.x + .0825, .066) - .033); vec3 bl = ${C('#2fb0e8')}, vi = ${C('#fcfcfa')}, sv = ${C('#17181d')}; col = mix(vi, bl, st);
    vec3 ad = vec3(sign(vB.x) * ${f4(Math.sin(D.A))}, ${f4(-Math.cos(D.A))}, 0.); float t = dot(vB - vec3(sign(vB.x) * ${f4(D.shX)}, ${f4(D.shY)}, 0.), ad);
    if (t > .012 && ax > ${f4(D.shX)}) { float e = ${f4(D.up * .66)}; col = bl; for (int i = -1; i < 2; i++) { float z = vB.z + float(i) * .0135; col = mix(col, sv, kant(-.0028, .0028, z) * step(t, e - .03) * step(${f4(D.shY - .07)}, vB.y)); } col = mix(col, vi, kant(e - .023, e - .016, t)); col = mix(col, sv, smoothstep(e - .0165, e - .0155, t)); }
    float nk = length(vec3(vB.x, vB.y - ${f4(D.neck - .012)}, vB.z)); col = mix(col, sv, 1. - smoothstep(.0715, .0735, nk));
    if (vB.z > 0.) { float em = length((vB.xy - vec2(.052, ${f4(D.chest + .055)})) * vec2(1., .85)); col = mix(col, ${C('#e8b94a')}, 1. - smoothstep(.0135, .0150, em)); col = mix(col, ${C('#4f9ad0')}, 1. - smoothstep(.0095, .0110, em)); }`,
  luna: D => `col = ${C('#181820')}; col *= .92 + .16 * brus(vB.xy * 900.); col *= .88 + .26 * smoothstep(${f4(D.chest - .06)}, ${f4(D.shY + .04)}, vB.y); float rib = step(vB.y, ${f4(D.hipY + .004)}) * step(abs(vB.x), .2); col *= 1. - .35 * rib * step(.5, fract(atan(vB.x, vB.z) * 22.)); if (vB.z > .02) { vec2 hp = (vB.xy - vec2(0., ${f4(D.chest + .075)})) * vec2(1., 1.05); float he = abs(hp.x) + hp.y * .9 - .015; he = max(he, length(hp - vec2(0., .009)) - .018); col = mix(col, ${C('#ff5f8f')}, (1. - smoothstep(.0, .004, he)) * step(.02, vB.z)); }`,
};
// ---- köpta kläder (src/klader.js) ----
const MONSTER = `
      float hp(vec2 p, vec2 a, vec2 b){ vec2 d = normalize(b - a); return dot(p - a, vec2(d.y, -d.x)); }
      float stjA(vec2 p, float r){ float a = abs(fract(atan(p.x, p.y) / 1.2566 + .5) - .5) * 2.; return length(p) - r * mix(1., .44, pow(a, .75)); }
      vec3 monst(int m, vec2 p, float bandY, vec3 a, vec3 b){ vec3 c = a; float w = max(fwidth(p.x), fwidth(p.y)) * .8 + .0004; if (w > .02) w = .0008;
        if (m == 9) c = a * (.72 + .42 * brus(p * vec2(620., 170.)) + .18 * brus(p * 26.));
        return c; }`;
const nyTopp = (vem, D) => `float ax = abs(vB.x), t = dot(vB - vec3(sign(vB.x) * ${f4(D.shX)}, ${f4(D.shY)}, 0.), vec3(sign(vB.x) * ${f4(Math.sin(D.A))}, ${f4(-Math.cos(D.A))}, 0.)); bool arm = t > .012 && ax > ${f4(D.shX)}; int tm = int(uK0.x + .5); col = uKF[0] * (.95 + .10 * brus(vB.xy * 800.));
    ${vem === 'alma' ? `float cu = smoothstep(${f4(D.up * .66 - .0185)}, ${f4(D.up * .66 - .0175)}, t) * float(arm), nk = 1. - smoothstep(.0725, .0745, length(vec3(vB.x, vB.y - ${f4(D.neck - .012)}, vB.z)));
    if (tm == 10) { /* fyra breda ränder, varannan blå och varannan vinröd, var och en i tre toner */ float u = (vB.z > 0. ? vB.x : -vB.x) / .058 + 2.; if (arm) u = vB.x > 0. ? .5 + (vB.z + .06) / .12 : 1.5 - vB.z / .12; float id = floor(u), f = fract(u), w = fwidth(vB.x) / .058 * .8 + .01; vec3 b0 = ${C('#0b2f7d')}, b1 = ${C('#004d98')}, b2 = ${C('#1c5fc4')}, r0 = ${C('#6e0a2f')}, r1 = ${C('#a50044')}, r2 = ${C('#c01c40')}; bool bl = mod(id, 2.) < .5; vec3 x0 = bl ? b0 : r0, x1 = bl ? b1 : r1, x2 = bl ? b2 : r2; col = mix(mix(x0, x1, smoothstep(.33 - w, .33 + w, f)), x2, smoothstep(.67 - w, .67 + w, f)); col *= .95 + .10 * brus(vB.xy * 800.); col = mix(col, ${C('#14182c')}, max(cu, nk)); }
    else if (tm == 11) { /* himmelsblå rakt igenom, vit krage bak */ col = mix(col, col * .90, cu * .6); col = mix(col, vB.z < .012 ? vec3(.97) : uKF[0] * .86, nk); }
    else { /* gul med blommor ton i ton, ärmslut och krage i blått och vitt */ vec2 q = vB.xy / .062; q.x += .5 * mod(floor(q.y), 2.); q = fract(q) - .5; float a = atan(q.y, q.x), bl = length(q) - (.24 + .10 * cos(a * 5.)); col = mix(col * vec3(.955, .93, .80), col, smoothstep(-.03, .03, abs(bl) - .025)); float hv = arm ? step(0., vB.z) : step(0., vB.x); col = mix(col, mix(vec3(.96), uKF[1], hv), max(cu, nk)); }`
  : `if (uK0.w < .5) { float rib = step(vB.y, ${f4(D.hipY - .020)}) * step(ax, .24); col *= 1. - .22 * rib * step(.5, fract(atan(vB.x, vB.z) * 22.)); col *= 1. - .20 * smoothstep(${f4(D.up + D.fo - .040)}, ${f4(D.up + D.fo - .036)}, t) * float(arm) * step(.5, fract(atan(vB.z, dot(vB.xy, vec2(.76, .64))) * 40.)); } else { float nk = length(vec3(vB.x, vB.y - ${f4(D.neck - .012)}, vB.z)); col *= 1. - .16 * kant(.0725, .0850, nk); col *= 1. - .16 * kant(${f4(D.up * 1.02 - .018)}, ${f4(D.up * 1.02 - .015)}, t) * float(arm); col *= 1. - .14 * kant(${f4(D.hipY - .068)}, ${f4(D.hipY - .065)}, vB.y) * step(ax, .24); }
    int sy = int(uK0.y + .5); if (sy > 0 && vB.z > .02) { vec2 e = (vB.xy - vec2(0., ${f4(D.chest - .005)})) / 1.45; float w = max(fwidth(e.x), fwidth(e.y)) * .8 + .0004, d = 1.; if (sy == 1) d = stjA(e, .046); else if (sy == 2) { vec2 h = e * vec2(1., 1.05) - vec2(0., -.004); h.x = abs(h.x); d = length(h - vec2(.0175, .0145)) - .0200; d = min(d, max(h.x + abs(h.y + .002) * .9 - .036, h.y - .012)); } else d = min(max(max(hp(e, vec2(.012, .050), vec2(-.032, -.008)), hp(e, vec2(-.032, -.008), vec2(.008, -.008))), hp(e, vec2(.008, -.008), vec2(.012, .050))), max(max(hp(e, vec2(-.012, -.054), vec2(.032, .008)), hp(e, vec2(.032, .008), vec2(-.008, .008))), hp(e, vec2(-.008, .008), vec2(-.012, -.054)))); col = mix(uKF[1], col, smoothstep(-w, w, d)); }`}`;
const nyByx = (vem, D) => `float s = sign(vB.x); bool ben = vB.y < ${f4(D.hipY - .07)}; vec2 mp = ben ? vec2(atan(abs(vB.x) - ${f4(D.hipX)}, vB.z) * .07, vB.y) : vec2(atan(vB.x, vB.z) * .11, vB.y); int m = int(uK1.x + .5); col = monst(m, mp, 0., uKF[2], uKF[3]);
    if (uK1.y > .5) col = mix(col, uKF[3], kant(-.0032, .0032, vB.z) * step(.085, abs(vB.x))); /* en enda smal rem */ if (uK1.z > .5) col *= 1. - .22 * step(vB.y, ${f4(vem === 'alma' ? D.footY + .070 : D.footY + .064)}) * step(.5, fract(atan(abs(vB.x) - ${f4(D.hipX)}, vB.z) * 7.)); col *= 1. - .22 * kant(-.0011, .0011, vB.x) * step(${f4(D.hipY - .075)}, vB.y) * step(0., vB.z);
    if (m == 9) { float so = kant(-.0008, .0008, abs(vB.z - .004) - .0042) * step(.09, abs(vB.x)); col = mix(col, uKF[3], .8 * so * step(.4, fract(vB.y * 95.))); }`;
const nySko = `float b1 = vB.z + vB.y * .55; col = uKF[4] * (.95 + .10 * brus(vB.xz * 700.)); if (uK2.x > 1.5) { glansF = .34; col = mix(col, uKF[5], (kant(.030, .0375, b1) + kant(.046, .0535, b1)) * step(.028, vB.y) * step(vB.y, .078)); } else { col = mix(col, uKF[5], kant(.012, .0175, b1) * step(.036, vB.y) * step(vB.y, .090)); col = mix(col, uKF[4] * .80, .55 * smoothstep(.121, .124, vB.z + vB.y * .15)); } col = mix(col, uKF[5], step(vB.z, -.052) * step(.050, vB.y) * step(vB.y, .072));`;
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
  col = mix(col, varm, .54 * fr * exp(-(pow((ax - .071) / .040, 2.) + pow((q.y - .100) / .027, 2.)))); col = mix(col, varm, .50 * fr * exp(-(pow(q.x / .019, 2.) + pow((q.y - .106) / .014, 2.)))); col = mix(col, varm, .16 * fr * exp(-pow(length(vec2(q.x, q.y - .040)) / .030, 2.)));
  col = mix(col, hy * vec3(1.16, 1.10, 1.06), .55 * fr * exp(-(pow((q.x - .003) / .0065, 2.) + pow((q.y - .1105) / .0050, 2.)))); col = mix(col, hy * vec3(.66, .42, .36), .50 * fr * exp(-(pow((ax - .0075) / .0042, 2.) + pow((q.y - .0965) / .0026, 2.))));
  glansF += fr * (.09 * exp(-(pow((ax - .071) / .042, 2.) + pow((q.y - .100) / .030, 2.))) - .10 * exp(-(pow(q.x / .016, 2.) + pow((q.y - .108) / .014, 2.))) - .07 * exp(-(pow(q.x / .060, 2.) + pow((q.y - .215) / .030, 2.))) - .05 * exp(-(pow((ax - .061) / .045, 2.) + pow((q.y - .150) / .030, 2.))));
  // ---- ögonen: mandelform med tjock mjuk linje upptill som svänger ut i en flärp ----
  /* på långt håll täcker ett öga bara några bildpunkter: då växer det lite, linjerna blir grövre och vitan klarare, så att blicken syns. fj är 0 nära och 1 långt bort */
  float fj = smoothstep(.0014, .0050, px), ES = 1. + .24 * fj, pe = px / ES, ox = (ax - .0610) / ES, W = ${f4(A.W)}, s = ox / W, oy = (q.y - .1430) / ES - .13 * ox, sc = clamp(1. - s * s, 0., 1.), op = uOga.z, hu = pow(sc, .60) * (1. - .10 * s), hn = pow(sc, .72) * (1. + .16 * s);
  float nere = -${f4(A.ner)} * hn * mix(.62, 1., op), uppe = mix(nere, ${f4(A.up)} * hu, op), in_ = smoothstep(1. + pe / W, 1. - pe / W, abs(s)), oppet = smoothstep(-pe, pe, uppe - oy) * smoothstep(-pe, pe, oy - nere) * in_;
  // skugga i ögonhålan, ögonlock och veck
  col = mix(col, hy * vec3(.66, .43, .42), .50 * fr * exp(-(pow((ax - .058) / .034, 2.) + pow((q.y - .1640 - .10 * ox) / .0110, 2.)))); { float v = oy - ${f4(A.up)} * hu * .98 - .0105 * (1. - .35 * s * s); col = mix(col, hy * vec3(.46, .26, .24), .55 * fr * exp(-pow(v / .0016, 2.)) * smoothstep(1.02, .72, abs(s))); }
  col = mix(col, hy * vec3(.70, .47, .45), .42 * fr * in_ * exp(-pow((nere - oy - .0030) / .0030, 2.)) * step(oy, nere));
  if (oppet > .001) { vec2 p = vec2(q.x - sx * .0592, q.y - .1452) / ES - uOga.xy; float R = ${f4(A.iris)} * (1. + .10 * fj); vec2 p0 = p;
#ifdef FULL
    if (length(p) < R) p -= vec2(dot(ogaV, ogaT), dot(ogaV, ogaB)) * R * .10 * (1. - length(p) / R); /* regnbågshinnan ligger en bit in, som under glas */
#endif
    float r = length(p), an = atan(p.y, p.x), st = brus(vec2(an * 9., r * 260.)) * .6 + brus(vec2(an * 23., r * 420.)) * .4;
    vec3 vi = mix(vec3(.95, .935, .91), vec3(.78, .64, .62), smoothstep(.45, 1.02, abs(s)) * .75 * (1. - .7 * fj)); vi = mix(vi, vec3(.80, .46, .44), smoothstep(-.80, -.97, s) * .7); /* inte helt vitt, och rosa innerst */ vec3 ir = ${C(c.iris)} * (.78 + .55 * st) * mix(2.9, .85, smoothstep(-R * .9, R * .55, p.y)); ir = mix(ir, ${C(c.iris2)}, .85 * smoothstep(R * .40, R * .60, r) * smoothstep(R * .60, -R * .60, p.y)); ir = mix(ir, vec3(.020, .012, .012), .92 * smoothstep(R * .74, R * .96, r));
    vec3 og = mix(ir, vi, smoothstep(R - pe, R + pe, r)); og = mix(vec3(.010, .007, .007), og, smoothstep(R * (.45 + .10 * fj) - pe, R * (.45 + .10 * fj) + pe, r)); og *= mix(1., .40, smoothstep(.0135, .0004, uppe - oy)); og *= mix(.84, 1., smoothstep(.0, .0030, oy - nere));
    // ljuset i ögonen: en stor reflex uppe och en liten mitt emot
    vec2 hc = vec2(dot(ogaL, ogaT), dot(ogaL, ogaB)) * .42 + vec2(0., .16); hc *= min(1., .50 / max(length(hc), .001)); hc.y = max(hc.y, .12); /* den stora följer solen */ float hd = length((p0 - R * hc) * vec2(1., .88)), l1 = 1. - smoothstep(R * .165 - pe, R * .165 + pe, hd) + .18 * exp(-pow(hd / (R * .30), 2.)), l2 = 1. - smoothstep(R * .085 - pe, R * .085 + pe, length(p0 + R * hc * 1.15));
    float vat = exp(-pow((oy - nere - .0013) / (.0007 + pe * .45), 2.)) * smoothstep(.98, .55, abs(s)); og += vec3(.90, .80, .78) * .30 * vat; /* fukten längs undre ögonlocket */
    col = mix(col, og, oppet); gl = (og * vec3(.22, .19, .16) * (1. + .25 * fj) + vec3(1.05) * l1 * (1. - .62 * fj) + vec3(.70) * l2 * (1. - fj) + vec3(.16) * vat + ${C(c.iris2)} * .16 * smoothstep(R, R * .5, r) * smoothstep(0., -R, p.y)) * oppet * op; hudF = mix(1., 0., oppet); glansF = mix(glansF, .98, oppet); }
  { float tj = mix(.0024, .0058, smoothstep(-.95, .75, s)) * mix(.72, 1., op) * 1.15 + pe * .8 * fj, li = smoothstep(-pe, pe, oy - uppe + .0012) * smoothstep(pe, -pe, oy - uppe - tj) * smoothstep(1.06, .98, abs(s)); vec2 a = vec2(W * .74, mix(nere, ${f4(A.up)} * .52, op) + .0022), b = vec2(W * 1.20, .0135 * mix(.1, 1., op) + .0010), pp = vec2(ox, oy), ab = b - a; float t = clamp(dot(pp - a, ab) / dot(ab, ab), 0., 1.), fl = length(pp - a - ab * t - vec2(0., -.0040 * sin(t * 3.14))) - mix(.0040, .0008, t); li = max(li, smoothstep(pe, -pe, fl));
    float un = exp(-pow((oy - nere + .0006 + pe * .7) / (.0011 + pe * .6), 2.)) * mix(smoothstep(-1.05, .5, s), 1., .55 + .4 * fj) * smoothstep(1.04, .96, abs(s)) * (.92 - .62 * fj); /* linjen går runt hela ögat */ col = mix(col, vec3(.020, .011, .012), max(li, un) * step(.0, q.z)); gl *= 1. - li; hudF *= 1. - li; }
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
  const c = UTSEENDE[vem], D = data.D, full = !!KVAL.figur, m = full ? new T.MeshPhysicalMaterial({ roughness: .7, metalness: 0, sheen: 1, sheenRoughness: .6 }) : new T.MeshStandardMaterial({ roughness: .7, metalness: 0 }), LA = D.up + D.fo, u = { ...sol, uMun: ar.uMun, uOga: ar.uOga, uAnd: ar.uAnd, uK0: ar.uK0, uK1: ar.uK1, uK2: ar.uK2, uKF: ar.uKF };
  m.onBeforeCompile = s => { s.uniforms.uKantL = kantljus.uKantL; s.uniforms.uKantF = kant.uKantF; s.uniforms.uKantT = kant.uKantT;
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${slinga ? 'attribute vec4 lo; varying vec4 vLo;' : 'attribute vec4 fx; uniform float uAnd;'} varying vec3 vB; varying vec2 vFx;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvB = position; ${slinga ? 'vLo = lo; vFx = vec2(mix(.70, 1., smoothstep(0., .4, lo.y)) * lo.z, 7.);' : `vFx = vec2(fx.x / 255., fx.y); if (fx.y > 1.5 && (fx.y < 2.5 || fx.y > 7.5)) { // bröstkorgen vidgas när de andas in, magen lite mindre
        float ab = (exp(-pow((position.y - ${f4(D.chest + (D.shY - D.chest) * .42)}) / .098, 2.)) + .42 * exp(-pow((position.y - ${f4(D.spine)}) / .060, 2.))) * (1. - smoothstep(${f4(D.shX * .72)}, ${f4(D.shX * 1.15)}, abs(position.x))) * uAnd; transformed += vec3(position.x * .13, .006, position.z * (position.z > 0. ? .27 : .10)) * ab; }`}`);
    s.fragmentShader = (full ? '#define FULL\n' : '') + s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vB; varying vec2 vFx; ${slinga ? 'varying vec4 vLo;' : ''} uniform vec3 uSol, uKantL, uKantF; uniform vec4 uMun, uOga; uniform vec4 uK0, uK1, uK2; uniform vec3 uKF[7]; uniform float uKantT; float aoF, harF, hudF, tygF, glansF, tunnF, harS; vec3 ogaT, ogaB, ogaV, ogaL;
      float h21(vec2 p){ uvec2 q = uvec2(ivec2(p + 4096.5)); uint n = q.x * 1597334673u ^ q.y * 3812015801u; n = (n ^ (n >> 15u)) * 2246822519u; n ^= n >> 13u; return float(n & 0xffffffu) / 16777216.; }
      float brus(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
      float kant(float a, float b, float x){ float w = fwidth(x) * .8 + .0004; return smoothstep(a - w, a + w, x) * (1. - smoothstep(b - w, b + w, x)); } ${slinga ? '' : MONSTER}`)
      .replace('#include <color_fragment>', `
      int k = int(vFx.y + .5); aoF = clamp(vFx.x, .001, 1.); harF = 0.; hudF = 0.; tygF = 0.; glansF = .7; tunnF = 0.; harS = 0.; vec3 col = vec3(1.), gl = vec3(0.); vec3 q = vB - vec3(0., ${f4(data.hy)}, 0.);
      ${slinga ? '' : `{ /* ögats egna riktningar, så att reflexen kan följa solen */ vec3 n0 = normalize(vNormal), a = dFdx(-vViewPosition), b = dFdy(-vViewPosition), a2 = cross(n0, a), b2 = cross(b, n0); vec2 s0 = dFdx(vB.xy), s1 = dFdy(vB.xy); ogaT = b2 * s0.x + a2 * s1.x; ogaB = b2 * s0.y + a2 * s1.y; float l = inversesqrt(max(max(dot(ogaT, ogaT), dot(ogaB, ogaB)), 1e-20)); ogaT *= l; ogaB *= l; ogaV = normalize(vViewPosition); ogaL = normalize((viewMatrix * vec4(uSol, 0.)).xyz); }`}
      ${slinga ? `harF = 1.; glansF = .42; float fin = 1. - smoothstep(.25, .8, fwidth(vLo.x) * 90.), str = brus(vec2(vLo.x * 90., vLo.y * 2.)); harS = (brus(vec2(vLo.x * 34., vLo.y * 1.2)) - .5) * .7 + (str - .5) * .5 * fin; float gr = brus(vec2(vLo.x * 22., vLo.y * 1.6)) * .6 + brus(vec2(vLo.x * 61., vLo.y * 3.)) * .25 + mix(.5, str, fin) * .15; gr = smoothstep(.15, .85, gr);
        diffuseColor.a = smoothstep(0., .22, brus(vec2(vLo.x * 30., floor(vLo.x) * 7.)) * .8 + .2 - smoothstep(.70, 1.03, vLo.y) * .92); /* topparna delar sig i tunna strån */ col = mix(${C(c.hair)} * mix(.80, 1.26, gr), ${C(c.hairHi)}, pow(gr, 4.) * .30 + ${vem === 'luna' ? '.36 * smoothstep(.40, 1., vLo.y)' : '.16 * smoothstep(.5, 1., vLo.y)'}); col *= 1. - .50 * smoothstep(.66, 1., abs(vLo.w)) * smoothstep(1., .7, vLo.y); /* mjuk skåra mellan lockarna */ ` : `
      if (k <= 1) { hudF = 1.; glansF = .47; col = ${C(c.skin)}; { float ta = dot(vB - vec3(sign(vB.x) * ${f4(D.shX)}, ${f4(D.shY)}, 0.), vec3(sign(vB.x) * ${f4(Math.sin(D.A))}, ${f4(-Math.cos(D.A))}, 0.)); tunnF = k == 0 ? .65 * exp(-(pow(q.x / .014, 2.) + pow((q.y - .106) / .012, 2.))) * step(0., q.z) : .7 * smoothstep(${f4(LA + .02)}, ${f4(LA + .06)}, ta) * step(${f4(D.shX)}, abs(vB.x)); } if (k == 0) { ${ansikte(c, ANS[vem])} } }
      else if (k == 2) { tygF = 1.; glansF = ${vem === 'alma' ? '.64' : '.90'}; if (uK0.x > .5) { ${nyTopp(vem, D)} } else { ${topp[vem](D)} } }
      else if (k == 3) { tygF = 1.; glansF = ${vem === 'alma' ? '.70' : '.82'}; if (uK1.x > .5) { ${nyByx(vem, D)} } else { col = ${C(c.pants)}; ${byx[vem](D)} } }
      else if (k == 4) { tygF = 1.; glansF = .92; col = ${C(c.sock)} * (.93 + .07 * step(.5, fract(vB.y * 160.))); }
      else if (k == 5) { glansF = .55; if (uK2.x > .5) { ${nySko} } else { col = ${C(c.shoe)}; ${sko[vem]} } }
      else if (k == 6) { glansF = .6; col = mix(${C(c.sole)}, ${C(vem === 'luna' ? '#1b1c22' : '#e9e9ee')}, kant(.0185, .0225, vB.y)); if (uK2.x > .5) { col = uKF[6]; if (uK2.x < 1.5) col *= 1. - .16 * kant(-.0065, -.0045, vB.y); } else col *= mix(.75, 1., smoothstep(.0, .006, vB.y)); }
      else if (k == 7) { harF = 1.; glansF = .42; harS = (brus(vec2(atan(q.z + .02, q.x) * 30., 2.)) - .5) * .7; float hx = q.x - ${f4(data.partX)}, ha = atan(q.z + .02, .05 + abs(hx) + max(0., .31 - q.y) * .75), gr = smoothstep(.15, .85, brus(vec2(ha * 22., 1.))), sk = .5 - .5 * sin(ha * 11. + (hx > 0. ? 1.3 : 0.)); col = mix(${C(c.hair)} * mix(.80, 1.26, gr), ${C(c.hairHi)}, pow(gr, 4.) * .30); col *= 1. - .62 * pow(sk, 14.) * smoothstep(.015, .06, abs(hx) + max(0., .31 - q.y)); col *= 1. - .55 * exp(-pow(hx / .0045, 2.)) * smoothstep(.22, .28, q.y); } // svepande skåror från mittbenan
      else { col = ${C(c.lace)}; tygF = 1.; }`}
      diffuseColor.rgb = col;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = glansF;').replace('#include <opaque_fragment>', 'outgoingLight = vec3(outgoingLight.r > 0. ? min(outgoingLight.r, 20.) : 0., outgoingLight.g > 0. ? min(outgoingLight.g, 20.) : 0., outgoingLight.b > 0. ? min(outgoingLight.b, 20.) : 0.);\n#include <opaque_fragment>')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += gl; if (uKantL.x + uKantL.z > .001) { float kr = 1. - max(0., dot(normalize(normal), normalize(vViewPosition))); totalEmissiveRadiance += uKantL * (kr * kr * kr * .42 * (1. - .75 * harF) + .05) + diffuseColor.rgb * uKantL.z * .45; }') /* svagt under vatten: en stark kant blir vit och taggig */
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#ifdef FULL
        if (tygF > .5) { vec3 yn = abs(cross(dFdx(vB), dFdy(vB))); vec2 vq = yn.z > max(yn.x, yn.y) ? vB.xy : yn.x > yn.y ? vB.zy : vB.xz; vq *= k == 2 ? ${vem === 'alma' ? '180.' : '120.'} : 160.; float vf = 1. - smoothstep(.3, .75, max(fwidth(vq.x), fwidth(vq.y)));
          if (vf > .01) { float h = k == 2 ? ${vem === 'alma' ? 'abs(sin(3.14159 * (vq.x + .5 * abs(fract(vq.y) - .5)))) * .7 + .3 * abs(sin(3.14159 * vq.y))' : 'brus(vq * 1.4) * .7 + brus(vq * 3.1) * .3'} : .5 + .5 * sin(6.2832 * (vq.x + vq.y)); h *= .0011 * vf; vec3 a = dFdx(-vViewPosition), b = dFdy(-vViewPosition), r1 = cross(b, normal), r2 = cross(normal, a); float dt = dot(a, r1); normal = normalize(abs(dt) * normal - sign(dt) * (dFdx(h) * r1 + dFdy(h) * r2)); } }
#endif`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
#ifdef FULL
        { float si = hudF * .7 + tygF * .5 + (1. - hudF) * (1. - tygF); material.specularColor *= si; material.specularColorBlended *= si; material.specularF90 *= mix(1., si, .6);
          material.sheenColor = tygF * ${vem === 'alma' ? '(k == 2 ? vec3(.30) : k == 3 ? vec3(.20) : vec3(.34))' : '(k == 2 ? vec3(.17, .17, .22) : vec3(.28))'}; material.sheenRoughness = k == 2 ? ${vem === 'alma' ? '.45' : '.60'} : .75; }
#endif`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        vec3 Nv = normalize(normal), Vv = normalize(vViewPosition), Lv = normalize((viewMatrix * vec4(uSol, 0.)).xyz), UPv = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); float nv = max(dot(Nv, Vv), 0.), nl = dot(Nv, Lv);
        reflectedLight.indirectDiffuse *= mix(vec3(aoF), pow(vec3(aoF), vec3(.55, .85, 1.)), hudF); reflectedLight.indirectSpecular *= aoF; reflectedLight.directDiffuse *= mix(.55, 1., aoF);
        reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(.20, .145, .11) * (hudF + (glansF < .15 ? 1.3 : 0.)) * smoothstep(-.1, .8, nv); reflectedLight.indirectDiffuse += harF * vec3(.064, .060, .056) * pow(1. - nv, 3.) * smoothstep(-.2, .5, dot(Nv, UPv)) * aoF;
        reflectedLight.directDiffuse += hudF * diffuseColor.rgb * vec3(.14, .04, .02) * smoothstep(-.45, .12, nl) * (1. - smoothstep(.12, .6, nl)) * mix(.5, 1., aoF);
#if NUM_DIR_LIGHTS > 0
        { vec3 sl = directionalLights[0].color * RECIPROCAL_PI; float nlw = clamp((nl + .35) / 1.35, 0., 1.); /* ljuset kryper runt kanten i huden, rött längst bort */ reflectedLight.directDiffuse += hudF * diffuseColor.rgb * sl * max(0., nlw - max(nl, 0.)) * vec3(.90, .42, .32) * ${full ? '1.05' : '.75'} * mix(.4, 1., aoF);
#ifdef FULL
          float bakl = clamp(dot(Vv, -Lv), 0., 1.); reflectedLight.directDiffuse += hudF * diffuseColor.rgb * sl * vec3(1., .28, .16) * pow(bakl, 4.) * tunnF * 2.4; reflectedLight.indirectDiffuse += harF * ${C(c.hairHi)} * sl * pow(bakl, 3.) * pow(1. - nv, 1.5) * 1.6;
#endif
        }
#endif
        float rim = pow(1. - nv, 3.2) * smoothstep(-.3, .7, dot(Nv, UPv) + .3) * aoF; reflectedLight.indirectDiffuse += rim * (min(uKantF, vec3(.7)) * (hudF * .30 + harF * .30 + tygF * (.07 + max(0., uKantT)) + .05) * smoothstep(-.35, .55, .25 - nl) + tygF * diffuseColor.rgb * .22); /* svagt: annars ser det ut som en vit kontur */
        if (uKantT < 0.) { float mk = 1. + uKantT * tygF * pow(1. - nv, 1.7); reflectedLight.indirectDiffuse *= mk; reflectedLight.directDiffuse *= mk; } /* ljusa banor: vita kläder blir mörkare mot kanten i stället */
        if (harF > .5) { /* himlens blå ljus får inte färga mörkt hår, då ser topparna blå ut */ vec3 grl = vec3(.30, .59, .11); reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, dot(reflectedLight.indirectDiffuse, grl) * normalize(${C(c.hairHi)}) * 1.732, .85); reflectedLight.indirectSpecular = mix(reflectedLight.indirectSpecular, vec3(dot(reflectedLight.indirectSpecular, grl)) * vec3(1.05, 1., .94), .85); vec3 Tn = normalize(-UPv + Nv * dot(UPv, Nv) + 1e-4), H = normalize(Lv + Vv); float s1 = dot(normalize(Tn + Nv * (.13 + harS * .20)), H), s2 = dot(normalize(Tn - Nv * (.10 - harS * .30)), H), g1 = pow(max(0., 1. - s1 * s1), 80.), g2 = pow(max(0., 1. - s2 * s2), 18.) * (1. + 1.1 * harS); reflectedLight.directSpecular *= .35; reflectedLight.directSpecular += (vec3(1., .96, .92) * g1 * .13 + ${C(c.hairHi)} * (g1 * .45 + g2 * .80)) * smoothstep(-.35, .6, nl) * mix(.35, 1., aoF); }`);
  };
  if (slinga) m.alphaToCoverage = true;
  m.customProgramCacheKey = () => vem + slinga + full; return m;
}
