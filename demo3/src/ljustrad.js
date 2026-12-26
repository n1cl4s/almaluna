// Ljusträdets krona: en klättring uppför ett sovande jätteträd i natten. Trädet tänds från roten och upp i takt med att man når högre, och det förblir tänt.
// Banan går uppåt i S-svängar. Varje varv lär ut en sak, nästa varv blandar den med något nytt. Allt som lyser följer en enda höjd, uTand, så att det kostar lika lite hur mycket som än är tänt.
import * as T from 'three'; import { Bygg, laga, slump, tid, GLSL } from './bygge.js'; import { golvljus } from './natur.js'; import { Varld } from './delar.js'; import { TEMAN } from './teman.js'; import { epik, bagge as nyBagge } from './epik.js';
const { sin, cos, PI, abs, max, min, sqrt, hypot, atan2, sign, floor } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const MITT = 30, TOPP = 60, stam = y => MITT + 1.1 * sin(y * .085), radie = y => 5.4 - 2.2 * ss(0, TOPP, y) + 3.4 * Math.exp(-max(0, y) / 2.6);

// det lysande tar färg efter höjden: mint vid rötterna, guld i mitten, varmt rosavitt i kronan
const LJUSF = 'vec3 ljusf(float y){ return mix(mix(vec3(.16, .95, .72), vec3(1., .74, .22), smoothstep(8., 30., y)), vec3(1., .72, .62), smoothstep(42., 60., y)); }';
export function ljustrad(scen) {
  const uTand = { value: -3 }, uFin = { value: 0 }, UL = { uTand, uFin, uT: tid.uT };
  // lägger till tändningen i ett vanligt material. lyser() är koden som får tänd (0..1), front (kanten som just tänds) och vL (platsen i världen)
  const tandbar = (mat, vert, kod) => { const f0 = mat.onBeforeCompile; mat.onBeforeCompile = s => { f0?.call(mat, s); Object.assign(s.uniforms, UL); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;' + vert[0]).replace('#include <project_vertex>', 'vL = (modelMatrix * vec4(transformed, 1.)).xyz;' + vert[1] + '\n#include <project_vertex>'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vL; uniform float uTand, uFin;' + vert[0] + kod[0] + LJUSF).replace(kod[1], kod[1] + '\n{ float tand = smoothstep(1.6, -1.6, vL.y - uTand), front = exp(-pow((vL.y - uTand + .8) / 1.5, 2.)); ' + kod[2] + ' }'); }; mat.customProgramCacheKey = () => 'ljustrad' + kod[2]; return mat; };
  const v = new Varld(scen, TEMAN.ljustrad, { seed: 91, minX: -6, maxX: 74, skog: false, ridå: 13, botten: -.6, land: [[-40, 1], [-4, 0], [16, .1], [24, .6], [60, .6], [100, 1]], asfalt: [] }), r = slump(5);
  const E = { kanoner: [], blommor: [], löv: [], fi: [], mynt: [], luftK: 0, tid: 0, mynten: 0 };
  v.ord = 'LUNA'; v.strålar = [];
  // kronorna: natthöljda tills ljuset når dem
  for (const l of v.lm) tandbar(l, ['', ''], [GLSL, '#include <emissivemap_fragment>', 'vec2 lp = vL.xy * 4.6 + vL.z * 2.3; float bl = brus(lp + 1.5 * brus(lp * .7)); diffuseColor.rgb *= .62 + .75 * smoothstep(.34, .62, bl); /* lövmönster, så att de runda kärnorna inte ser kala ut */ vec3 c0 = diffuseColor.rgb; float gr = dot(c0, vec3(.3, .6, .1)); diffuseColor.rgb = mix(vec3(.05, .17, .22) * (.35 + 1.5 * gr), c0, tand); totalEmissiveRadiance += c0 * tand * (.20 + .22 * uFin) + ljusf(vL.y) * front * .22 * gr;']);
  // knoppar, svampar och kvisthål: mörka tills de tänds
  const LJ = tandbar(new T.MeshBasicMaterial({ vertexColors: true }), ['', ''], ['', '#include <color_fragment>', 'diffuseColor.rgb *= mix(.10, 1., tand) + .5 * front;']), GG = new Map(), G = y => { const k = floor((y + 4) / 12); if (!GG.has(k)) GG.set(k, new Bygg(k + 700)); return GG.get(k); };
  const SK = [], sken = (x, y, z, R, f) => { const o = v.glöd(x, y, z, R, f); o.scale.setScalar(.001); SK.push({ o, y, s: 0 }); return o; };
  // ---- delar ----
  // en hylla: mossig träticka som växer ut ur stammen
  const hylla = (x0, x1, y, { ton = 0, gren = true } = {}) => {
    const B = v.b(x0), w = (x1 - x0) / 2 + .12, cx = (x0 + x1) / 2, [m, k] = [['#2f8a7a', '#4a3a48'], ['#3f8f8a', '#54404c'], ['#5a94a0', '#5c4650']][ton], lf = ['#5affc8', '#ffd05a', '#ffd8a8'][ton];
    B.lagg(new T.CylinderGeometry(1, .96, .16, 30).scale(w, 1, 1.35), m, 0, laga(cx, y - .08, -.15)).lagg(new T.CylinderGeometry(.95, .55, .62, 26).scale(w, 1, 1.3), k, 1, laga(cx, y - .46, -.15), { ao: .5, y0: -.3, yh: .6 });
    for (let i = 0, n = Math.round(w * 4); i < n; i++) { const a = PI * (i + .5) / n; G(y).klot(.10 + .06 * r(), lf, 0, laga(cx - cos(a) * w * .98, y - .15 - r() * .06, -.15 + sin(a) * 1.32), 1); }
    if (gren) { const s = stam(y - 2), q = sign(s - cx) || 1; B.mellan([s - q * radie(y) * .5, y - 2.3, -6.2], [cx, y - .62, -.9], .62, .30, k, 1, 10); }
    sken(cx, y - .55, -1.9, min(3.4, w * 1.2), lf); /* bakom hyllan, aldrig framför tjejerna */ return v.platta({ x0, x1, y, typ: 'trä' });
  };
  const fart = (dx, dy, V) => dx / (V / 29.5 + sqrt(2 * max(.05, V * V / 59 - dy) / 37.8));
  // kastblomman slungar iväg snett uppåt, åt det håll den lutar
  const blomma = (x, y, V, till, f = '#ffb04a') => {
    const vx = fart(till[0] - x, till[1] - y - .3, V), B = new Bygg(7);
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; B.lagg(new T.SphereGeometry(.5, 12, 8).scale(1, .22, .62), i % 2 ? f : '#ffe0a0', 0, laga(cos(a) * .72, .30 + .1 * (i % 2), sin(a) * .6, 0, -a, .34)); }
    B.lagg(new T.SphereGeometry(.52, 18, 10).scale(1, .5, .85), '#fff0b8', 0, laga(0, .26, 0)).ror(.16, .26, .5, '#2a7a6a', 0, laga(0, 0, 0), 10);
    const g = new T.Mesh(B.geo(), v.sm); g.castShadow = true; g.position.set(x, y, 0); scen.add(g);
    const p = v.platta({ x0: x - 1.0, x1: x + 1.0, y: y + .3, typ: 'studs', studs: V, kast: vx }); p.lut = -clamp(vx * .045, -.4, .4); E.blommor.push({ p, g, x, y }); v.glöd(x, y + .5, -.5, 1.7, '#ffc870'); return p;
  };
  const kanon = (x, y, mal, o = {}) => {
    // frökapseln: en stor knopp som öppnar sig i ena änden och skjuter iväg den som hoppar i
    const B = new Bygg(9), f = o.guld ? '#ffcf5a' : '#3f9a8a', f2 = o.guld ? '#fff0b8' : '#7ae0c0'; B.lagg(new T.SphereGeometry(.80, 24, 16, 0, PI * 2, PI * .22, PI * .78).scale(1, 1.12, 1), f, 0, laga(0, -.05, 0)); B.ror(.50, .50, .05, '#0c1a24', 0, laga(0, .58, 0), 22);
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; B.lagg(new T.SphereGeometry(.34, 12, 8).scale(.75, 1.25, .28), f2, 0, laga(sin(a) * .66, .72, cos(a) * .66, .42, a, 0)); B.lagg(new T.TorusGeometry(.82, .035, 6, 20, PI * .8).rotateZ(-PI * .4), f2, 0, laga(0, -.05, 0, 0, a, 0)); } B.lagg(new T.ConeGeometry(.20, .5, 9).rotateX(PI), '#4a3a48', 1, laga(0, -1.08, 0));
    const g = new T.Mesh(B.geo(), v.sm); g.castShadow = true; g.position.set(x, y, 0); scen.add(g); v.glöd(x, y, -.8, 1.7, o.guld ? '#ffe08a' : '#7affd8');
    const dx = mal[0] - x, dy = mal[1] - y, d = hypot(dx, dy), k = { x, y, mal, rikt: o.bage ? 1.05 : atan2(dy, dx), v: 19, T: d / 19, g, i: 0, paus: 0, sk: 0, ...o }; k.a = k.rikt; E.kanoner.push(k);
    if (!o.bage) { const n = Math.floor(d / 1.5); for (let i = 1; i < n; i++) v.stjarnor.push([x + dx * i / n, y + dy * i / n]); } return k;
  };
  const lov = (x, y, w = 1.45) => {
    const B = new Bygg(3); B.lagg(new T.SphereGeometry(1, 26, 10).scale(w * 1.12, .12, .95), '#7ae8b0', 0, laga(0, -.10, 0)).lagg(new T.SphereGeometry(1, 20, 8).scale(w, .1, .8), '#2f9a7a', 0, laga(0, -.17, 0)).mellan([-w * 1.05, -.03, 0], [w * 1.1, -.02, 0], .04, .02, '#d8ff9a', 0, 6);
    const g = new T.Mesh(B.geo(), v.sm); g.castShadow = g.receiveShadow = true; scen.add(g); const p = v.platta({ x0: x - w, x1: x + w, y, typ: 'trä', stock: true, flyktig: true }); E.löv.push({ p, g, x, y, w, t: 0 }); v.b(x).mellan([stam(y) + sign(x - MITT) * 1.4, y - 1.6, -5], [x, y - .2, -1.1], .16, .06, '#2a6a5a', 0, 7); return p;
  };
  const bagge = nyBagge(v, E, scen, r);
  const mynt = (x, y) => E.mynt.push({ x, y, t: 0 }), båge = (a, b, n, h = 1.2) => v.rad(a[0], a[1] + .9, b[0], b[1] + .9, n, h);

  // ==== 1. Rötterna: spring, hoppa, studsa på en skalbagge ====
  v.rad(3, 1.1, 7, 1.1, 5); bagge(10, .5, { gar: [8.4, 11.6], f: '#9a4af0' }); v.rad(9, 2.6, 12, 2.6, 4, .8); v.bokstav('L', 13.6, 3.3); bagge(16, .6, { gar: [14.6, 17.4], f: '#9a4af0' }); v.rad(14.8, 2.4, 18.4, 2.4, 4, .9); mynt(43.5, 1.6); v.rad(39, 1.4, 42.4, 1.4, 4);
  // varv 1 →  tre breda hyllor
  hylla(23.6, 27, 2.4); hylla(28.6, 31.8, 4.0); hylla(33.2, 36.6, 5.6); båge([21.6, .8], [24.6, 2.4], 4); båge([26.6, 2.4], [29.2, 4], 4); båge([31.4, 4], [33.8, 5.6], 4); mynt(35.9, 3.6);
  // varv 2 ←  två flygande baggar bär över gapet
  bagge(31.4, 7.1, { dy: .15, f: '#ffd05a' }); bagge(28.6, 8.1, { dy: .15, f: '#ffd05a' }); båge([33.4, 5.6], [31.4, 7.4], 3, .9); båge([31.2, 7.6], [28.8, 8.4], 3, 1.3); hylla(23.2, 26.8, 8.6); v.äpple(30, 11.0);
  // varv 3 →  kastblomman
  blomma(24.1, 8.6, 17, [31.4, 12.2]); v.rad(25.2, 12.2, 30.2, 14.0, 5, 1.0); hylla(29.6, 33.4, 12.2); hylla(34.8, 37.2, 13.9); båge([33, 12.2], [35.4, 13.9], 3); v.bokstav('U', 27.6, 14.6);
  // ==== 2. Stammen: kanontunnor i sicksack ====
  kanon(35.6, 16.6, [24.4, 19.6]); kanon(24.4, 19.6, [35.6, 23.4]); kanon(35.6, 23.4, [27.2, 27.2]); mynt(37.6, 25.2); mynt(22.4, 27.8); hylla(23.2, 28.2, 25.6, { ton: 1 }); v.bokstav('N', 24.6, 27.6);
  // varv 5 →  löv som faller när man stått på dem
  lov(30.3, 27.0); lov(33.0, 28.5); lov(35.8, 30.0); båge([28, 25.6], [30.3, 27], 3); båge([30.8, 27], [33, 28.5], 3); båge([33.5, 28.5], [35.8, 30], 3); mynt(37.7, 32.2);
  // varv 6 ←  lian
  hylla(30.4, 33.6, 32.0, { ton: 1 }); båge([35.2, 30], [33, 32], 3); v.gunga(27.2, 38.6, { lian: true, L: 5.3, amp: .36, freq: 1.2, färg: '#b0783a', rep: '#3aa84a', w: 3.0 }); v.b(27).mellan([stam(39), 38.4, -5], [27.2, 38.7, -.1], .5, .2, '#4a3a48', 1, 9); v.rad(29.4, 34.8, 25, 35.4, 4, -.5); hylla(21.8, 24.6, 34.9, { ton: 1 }); v.äpple(27.2, 36.6);
  // ==== 3. Molnen: sikta själv ====
  kanon(23.0, 37.7, [36.2, 41.2], { sikta: .5 }); kanon(36.2, 41.2, [28.6, 45.4]); mynt(33, 45.2); hylla(25.6, 30.0, 43.8, { ton: 1 });
  // varv 8  tre baggar i ett S
  bagge(32.2, 45.4, { dy: .2, f: '#ffd05a' }); bagge(34.7, 46.6, { dy: .2, f: '#ffd05a' }); bagge(32.4, 48.1, { dy: .2, f: '#ffd05a' }); båge([30, 43.8], [32.2, 45.8], 3, .9); båge([32.4, 46], [34.7, 47.2], 3, 1.2); båge([34.8, 47.4], [32.8, 49.2], 3, 1.2); v.bokstav('A', 36.0, 49.4); hylla(26.2, 30.4, 50.2, { ton: 2 }); mynt(24.6, 45.4);
  // ==== 4. Kronan: tre kastblommor i flipperspel ====
  blomma(26.8, 50.2, 15.5, [34.6, 52.6]); hylla(33.2, 36.0, 52.3, { ton: 2 }); blomma(34.6, 52.3, 15.5, [25.6, 55.0]); hylla(24.2, 27.0, 54.7, { ton: 2 }); blomma(25.6, 54.7, 15.5, [33, 57.4]); hylla(31.0, 37.4, 57.4, { ton: 2 });
  for (const [a, b] of [[[26.8, 50.6], [34.6, 52.6]], [[34.6, 52.6], [25.6, 55]], [[25.6, 55], [32.4, 57.4]]]) båge([mix(a[0], b[0], .15), a[1] + 1.4], [mix(a[0], b[0], .85), b[1] + .9], 5, 1.7); v.äpple(30, 58.6);
  // guldkanonen: långt skott över molnen till ön
  kanon(36.2, 60.2, [63, 59.2], { guld: 1, bage: 9, T: 2.3 }); for (let i = 1; i < 17; i++) { const t = i / 17; v.stjarnor.push([mix(36.2, 63, t), mix(60.2, 59.2, t) + 36 * t * (1 - t)]); } mynt(56, 67.4);
  hylla(60, 73, 58, { ton: 2, gren: false }); v.b(66).lagg(new T.ConeGeometry(5.8, 7, 11).rotateX(PI).scale(1, 1, .5), '#3c3a50', 0, laga(66.5, 54, -1.4));
  for (const [x, z, s, f] of [[61.5, -3, 1.0, 3], [66, -4.6, 1.4, 4], [72, -3.2, 1.1, 3]]) { v.b(x).mellan([x, 57.4, z], [x, 60.6 + s, z], .24, .15, '#4a3a48', 1, 9); krona(x, 61.4 + s, z, 1.15 * s, f); }
  v.port(69.5, 58, '#ffd23f', '#fff0c8');

  // ---- trädet självt ----
  function krona(x, y, z, s, f) { const o = v.mesh(v.KR[(r() * 2) | 0], v.lm[f % v.lm.length]); o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.y = r() * 6; o.castShadow = z > -4; o.receiveShadow = false; return o; }
  { const nu = 72, nv = 90, P = [], C = [], I = [], U2 = [], dov = new T.Color('#1a1c30'), ljus = new T.Color('#5a5068'), topp = new T.Color('#74667a'), moss = new T.Color('#1f6a66'), c = new T.Color();
    for (let j = 0; j <= nv; j++) { const y = -1.5 + j / nv * (TOPP + 3); for (let i = 0; i <= nu; i++) { const a = i / nu * PI * 2, vr = a + y * .035, fa = abs(sin(vr * 7 + sin(y * .23) * .7)), rf = 1 + .085 * fa + .05 * sin(vr * 17 + y * .4) + .22 * Math.exp(-max(0, y) / 3) * cos(vr * 5), R = radie(y) * rf; P.push(stam(y) + cos(a) * R, y, -9.2 - sin(a) * R * .95); c.copy(dov).lerp(y > 34 ? topp : ljus, .18 + .72 * fa * (.55 + .45 * ss(0, 40, y))).lerp(moss, clamp(.5 * sin(vr * 3 + y * .5) + .15) * (1 - ss(18, 36, y))); C.push(c.r, c.g, c.b); U2.push(a, y); } }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); g.setAttribute('av', new T.Float32BufferAttribute(U2, 2));
    // ådrorna: saven som stiger. Mörka ovanför uTand, lysande under
    const bark = tandbar(new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), ['varying vec2 vA;', ''], [GLSL + 'float adra(vec2 p, float w){ float n = abs(brus(p) + .5 * brus(p * 2.1 + 7.) - .75); return smoothstep(w, 0., n); }', '#include <emissivemap_fragment>', 'vec2 q = vec2(vA.x * 3.2 + .25 * sin(vA.y * .5) + vA.y * .11, vA.y * .30); float a1 = adra(q, .055), a2 = adra(q * vec2(2.3, 1.9) + 31., .05) * .5, puls = .72 + .28 * sin(vA.y * .8 - uT * 1.6); vec3 lf = ljusf(vL.y); totalEmissiveRadiance += lf * (a1 + a2) * (tand * puls * (.95 + .5 * uFin) + front * .9) + lf * tand * .045 + lf * front * .10;']);
    { const f1 = bark.onBeforeCompile; bark.onBeforeCompile = s => { f1(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 av;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvA = av;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT;'); }; }
    const m = new T.Mesh(g, bark); m.receiveShadow = true; scen.add(m); }
  // lysande kvisthål i stammen
  for (const [x, y, s, f] of [[-1.8, 3.2, 1.2, '#ffcf6a'], [1.9, 10.6, .7, '#7af0d8'], [-1.2, 15.8, .8, '#ffcf6a'], [1.6, 21.4, .9, '#ffb45a'], [-1.5, 29.6, .8, '#ffcf6a'], [1.2, 36.2, .9, '#ffd88a'], [-.6, 41, .7, '#ffcf6a'], [.8, 52.6, .7, '#fff0b0']]) { const X = stam(y) + x, z = -9.2 + sqrt(max(1, radie(y) ** 2 - x * x)) * 1.04 + .12, B = v.b(X), g = G(y); B.lagg(new T.TorusGeometry(.62 * s, .15 * s, 8, 26), '#3a3044', 1, laga(X, y, z)); g.lagg(new T.CircleGeometry(.60 * s, 26), f, 0, laga(X, y, z)); for (const q of [.44, .27]) B.lagg(new T.TorusGeometry(q * s, .028 * s, 6, 26), '#8a6a50', 0, laga(X + .03 * s, y - .02 * s, z + .02)); sken(X, y, z + .5, 2.1 * s, f); }
  // lövmassor: mörka och svala nere, guld och rosa i toppen
  for (let i = 0; i < 26; i++) { const y = 7 + i * 2.05, q = i % 2 ? 1 : -1, z = -5.4 - r() * 5, x = MITT + q * (8.6 + r() * 5.5), f = y < 24 ? i % 4 >> 1 : y < 42 ? 2 + (i % 4 >> 1) : 3 + (i % 3); krona(x, y, z, 2.1 + r() * 1.0, f); if (i % 3 === 0) v.b(x).mellan([stam(y), y - 2.2, -8], [x, y - .4, z], .5, .16, '#4a3a48', 1, 8); }
  for (let i = 0; i < 5; i++) krona(MITT + (i - 2) * 5.4, 62.4 + 2.6 * cos((i - 2) * .9) + r(), -8.5 - r() * 2, 2.2, 3 + i % 3); for (let i = 0; i < 7; i++) krona(MITT + (i - 3) * 3.5 + 1, 60.7 + 3 * cos((i - 3) * .62), -5.8 - r(), 1.75, 4 - i % 2);
  // skogen vid foten och lysande svampar i dunklet
  for (const [x, z, s, f] of [[-3, -7, 2, 0], [7, -8.5, 2.2, 1], [15, -7.5, 1.8, 0], [47, -8, 2.2, 1], [56, -7, 2, 0], [66, -9, 2.3, 1]]) v.träd(x, z, f, s, f); for (let x = -8; x < 74; x += 4 + r() * 3) if (abs(x - 30) > 8) v.buske(x, -3.6 - r() * 1.6, .9 + r() * .6, (r() * 2) | 0);
  for (const [x, y, z, s, f] of [[4, 0, -2.6, .7, '#7af0ff'], [12, 0, -3, .9, '#ffd27a'], [21, .3, -2.7, 1, '#7af0ff'], [39, .5, -2.4, 1.1, '#ffd27a'], [23.5, 8.6, -1.1, .45, '#7af0ff'], [33, 12.2, -1.2, .5, '#ffd27a'], [36.3, 5.6, -1.1, .5, '#7af0ff'], [31.6, 4, -1.2, .4, '#ffd27a']]) { const B = v.b(x); B.ror(.10 * s, .17 * s, .9 * s, '#a8c8d0', 0, laga(x, y + .45 * s, z), 9); G(y).lagg(new T.SphereGeometry(.6 * s, 18, 8, 0, PI * 2, 0, PI * .5).scale(1, .75, 1), f, 0, laga(x, y + .8 * s, z)); sken(x, y + .95 * s, z - .2, 1.8 * s, f); }
  // molnhaven som man stiger upp genom
  { const mol = new T.ShaderMaterial({ uniforms: UL, vertexShader: 'varying vec3 vN; void main(){ vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 vN; uniform float uFin; void main(){ float l = clamp(vN.y * .55 + vN.x * .28 + .42, 0., 1.); gl_FragColor = vec4(mix(mix(vec3(.05, .10, .22), vec3(.30, .44, .62), l), mix(vec3(.07, .13, .26), vec3(.40, .42, .50), l), uFin * .7), 1.);\n#include <colorspace_fragment>\n}' }), BB = [new Bygg(31), new Bygg(32)];
    for (let i = 0; i < 130; i++) { const lag = i < 56 ? 0 : 1, B = BB[lag], y = lag ? 51 : 34.5, x = -20 + r() * 115, z = -15 - r() * 34, s = 2.6 + r() * 3.6; if (abs(x - 30) < 7 && z > -18) continue; B.lagg(new T.IcosahedronGeometry(s, 2).scale(1.5, .62, 1), '#ffffff', 0, laga(x, y - 1.5 + r() * 1.6 - (z + 15) * .02, z)); } for (const B of BB) scen.add(new T.Mesh(B.geo(), mol)); }

  // norrskenet bakom kronan: långsamma ridåer som växer fram när hela trädet lyser
  { const n = new T.Mesh(new T.PlaneGeometry(190, 46), new T.ShaderMaterial({ uniforms: UL, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 u; uniform float uT, uFin, uTand; ${GLSL} void main(){ float st = .18 * smoothstep(34., 50., uTand) + .82 * uFin; if (st < .01) discard; float a = 0.; vec3 c = vec3(0.); for (int i = 0; i < 2; i++) { float f = float(i), b = .30 + .16 * f + .10 * sin(u.x * (7. + 3. * f) + uT * .10 + f * 2.) + .05 * sin(u.x * 19. - uT * .16), h = (u.y - b) / (.42 - .1 * f), v = smoothstep(0., .05, h) * exp(-max(h, 0.) * 2.6) * (.55 + .45 * brus(vec2(u.x * 60. + uT * .25, f * 9.))); c += v * mix(vec3(.10, .85, .62), vec3(.95, .42, .62), clamp(h * 1.3 + .2 * f, 0., 1.)); } gl_FragColor = vec4(c * st * .55 * smoothstep(0., .1, u.x) * smoothstep(1., .9, u.x), 1.);\n#include <colorspace_fragment>\n}` })); n.position.set(44, 74, -70); n.renderOrder = -.5; scen.add(n); }
  for (const B of GG.values()) { const o = new T.Mesh(B.geo(), LJ); scen.add(o); }
  const L = v.slut(), X = epik(E, scen, v), bas = { ...X }; let c, mal = -3, fin = 0, finT = 0, hogst = -3; E.utanLjus = E.tyst = true;
  const DIM = ['#0c2a40', '#164050', '#1e4a60'].map(q => new T.Color(q));
  X.koppla = ctx => { c = ctx; bas.koppla(ctx); };
  X.ny = () => { bas.ny(); mal = hogst = -3; uTand.value = -3; uFin.value = fin = finT = 0; for (const q of SK) { q.s = 0; q.o.scale.setScalar(.001); } };
  // under det sista skottet backar kameran, så att man ser hela kronan lysa
  X.kamera = (S, x) => { const k = bas.kamera(S, x), f = S.flyT > 0 && S.fly?.guld ? sin(clamp(S.fly0) * PI) : 0; return { ...k, x: mix(k.x, mix(MITT + 8, S.x, .55), f), d: k.d + 9 * f + 5 * ss(0, 1, finT) * (1 - ss(2.4, 3.4, finT)) }; };
  // hon har fallit: ner ur bild, ett hjärta, och upp till senaste hyllan igen, som på de andra banorna
  let q0 = null; X.miss = (S, t, fall) => fall && q0?.fall ? q0.fall('stup') : bas.miss(S, t, fall);
  L.epik = X; L.torn = true; L.maxK = 69; L.tillbaka = S => X.ater(S); L.fron = true; L.tand = () => uTand.value;
  L.steg = (dt, t, S, q) => { q0 = q; const y = S.mark && !(S.dod > 0) ? S.y : -3;
    // varje ny hylla tänder trädet upp dit, och det släcks aldrig igen
    if (q.spelar && y > hogst + .7 && S.p && !S.p.stock) { hogst = y; mal = y + 1.3; if (y > 1.5) { c.P.ring(S.x, S.y + .1, '#ffe9a8', .5, 4.5); c.P.gnistor(S.x, S.y + .3, 10, '#ffe9a8', 3.2); c.ljud.stjarna(min(10, 1 + floor(y / 6))); } }
    if (hogst > 57 && !fin) { fin = 1; mal = 80; c.ljud.heja?.(); c.skak(.25); } if (fin) finT += dt;
    uTand.value += (mal - uTand.value) * (1 - Math.exp(-(fin ? 1.1 : 3.6) * dt)); uFin.value = ss(.4, 3.2, finT);
    for (const s of SK) { const m = s.y < uTand.value ? 1 : 0; if (s.s !== m) { s.s += (m - s.s) * (1 - Math.exp(-4 * dt)); if (abs(m - s.s) < .01) s.s = m; s.o.scale.setScalar(max(.001, s.s)); } }
    const u = ss(0, 58, uTand.value); c.scen.fog.color.copy(DIM[0]).lerp(DIM[1], u).lerp(DIM[2], uFin.value * .6); c.ljus.intensity = c.tema.solI * mix(.85, 1.1, uFin.value); c.R.toneMappingExposure = c.tema.exp * mix(.96, 1.06, uFin.value); };
  return golvljus(scen, L, v, '#ffd9a0', .28);
}
