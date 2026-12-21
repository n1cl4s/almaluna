// Jätteträdet: en bana som går uppåt i S-svängar. Varje varv lär ut en sak, nästa varv blandar den med något nytt.
import * as T from 'three'; import { Bygg, laga, slump } from './bygge.js'; import { Varld } from './delar.js'; import { TEMAN } from './teman.js'; import { epik } from './epik.js';
const { sin, cos, PI, abs, max, min, sqrt, hypot, atan2, sign } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const MITT = 30, TOPP = 60, stam = y => MITT + 1.1 * sin(y * .085), radie = y => 5.4 - 2.2 * ss(0, TOPP, y) + 3.4 * Math.exp(-max(0, y) / 2.6);

export function trad(scen) {
  const v = new Varld(scen, TEMAN.trad, { seed: 91, malText: 'Trädets krona är er!', minX: -6, maxX: 74, skog: false, ridå: 22, botten: -.6, land: [[-40, 1], [-4, 0], [16, .1], [24, .6], [60, .6], [100, 1]], asfalt: [] }), r = slump(5);
  const E = { kanoner: [], blommor: [], löv: [], fi: [], mynt: [], luftK: 0, tid: 0, mynten: 0 };
  v.ord = 'KRONA'; v.kattPos = [6, 12, 19]; v.strålar = [2, 9, 16, 22, 39];
  // ---- delar ----
  // en hylla: mossig träticka som växer ut ur stammen
  const hylla = (x0, x1, y, { ton = 0, gren = true } = {}) => {
    const B = v.b(x0), w = (x1 - x0) / 2 + .12, cx = (x0 + x1) / 2, [m, k] = [['#2f9a6a', '#6b4630'], ['#7ab83a', '#7a4c2c'], ['#f0b03a', '#8a4a3a']][ton];
    B.lagg(new T.CylinderGeometry(1, .96, .16, 30).scale(w, 1, 1.35), m, 0, laga(cx, y - .08, -.15)).lagg(new T.CylinderGeometry(.95, .55, .62, 26).scale(w, 1, 1.3), k, 1, laga(cx, y - .46, -.15), { ao: .5, y0: -.3, yh: .6 });
    for (let i = 0, n = Math.round(w * 4); i < n; i++) { const a = PI * (i + .5) / n; B.klot(.12 + .07 * r(), m, 0, laga(cx - cos(a) * w * .97, y - .13 - r() * .06, -.15 + sin(a) * 1.3), 1); }
    if (gren) { const s = stam(y - 2), q = sign(s - cx) || 1; B.mellan([s - q * radie(y) * .5, y - 2.3, -6.2], [cx, y - .62, -.9], .62, .30, k, 1, 10); }
    return v.platta({ x0, x1, y, typ: 'trä' });
  };
  const fart = (dx, dy, V) => dx / (V / 29.5 + sqrt(2 * max(.05, V * V / 59 - dy) / 37.8));
  // kastblomman slungar iväg snett uppåt, åt det håll den lutar
  const blomma = (x, y, V, till, f = '#ff5f9a') => {
    const vx = fart(till[0] - x, till[1] - y - .3, V), B = new Bygg(7);
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; B.lagg(new T.SphereGeometry(.5, 12, 8).scale(1, .22, .62), i % 2 ? f : '#ffb0d0', 0, laga(cos(a) * .72, .30 + .1 * (i % 2), sin(a) * .6, 0, -a, .34)); }
    B.lagg(new T.SphereGeometry(.52, 18, 10).scale(1, .5, .85), '#ffd84a', 0, laga(0, .26, 0)).ror(.16, .26, .5, '#2f8a4a', 0, laga(0, 0, 0), 10);
    const g = new T.Mesh(B.geo(), v.sm); g.castShadow = true; g.position.set(x, y, 0); scen.add(g);
    const p = v.platta({ x0: x - 1.0, x1: x + 1.0, y: y + .3, typ: 'studs', studs: V, kast: vx }); p.lut = -clamp(vx * .045, -.4, .4); E.blommor.push({ p, g, x, y }); v.glöd(x, y + .5, -.5, 1.7, '#ff9ac8'); return p;
  };
  const kanon = (x, y, mal, o = {}) => {
    const B = new Bygg(9), f = o.guld ? '#ffc23a' : '#c07a3a', mt = o.guld ? 4 : 1; B.ror(.62, .74, .7, f, mt, laga(0, -.36, 0), 20).ror(.74, .62, .7, f, mt, laga(0, .36, 0), 20);
    for (const q of [-.55, 0, .55]) B.lagg(new T.TorusGeometry(q ? .68 : .78, .07, 8, 26).rotateX(PI / 2), o.guld ? '#fff0b0' : '#3b4a66', 4, laga(0, q, 0)); B.ror(.5, .5, .06, '#1c1016', 0, laga(0, .73, 0), 20); B.lagg(new T.ConeGeometry(.24, .4, 3), '#ff5a3a', 0, laga(0, .1, .76));
    const g = new T.Mesh(B.geo(), v.sm); g.castShadow = true; g.position.set(x, y, 0); scen.add(g); v.glöd(x, y, -.8, 1.9, o.guld ? '#ffe08a' : '#ffb45a');
    const dx = mal[0] - x, dy = mal[1] - y, d = hypot(dx, dy), k = { x, y, mal, rikt: o.bage ? 1.05 : atan2(dy, dx), v: 19, T: d / 19, g, i: 0, paus: 0, sk: 0, ...o }; k.a = k.rikt; E.kanoner.push(k);
    if (!o.bage) { const n = Math.floor(d / 1.5); for (let i = 1; i < n; i++) v.stjarnor.push([x + dx * i / n, y + dy * i / n]); } return k;
  };
  const lov = (x, y, w = 1.25) => {
    const B = new Bygg(3); B.lagg(new T.SphereGeometry(1, 26, 10).scale(w * 1.12, .12, .95), '#8ade3a', 0, laga(0, -.10, 0)).lagg(new T.SphereGeometry(1, 20, 8).scale(w, .1, .8), '#4fae2e', 0, laga(0, -.17, 0)).mellan([-w * 1.05, -.03, 0], [w * 1.1, -.02, 0], .04, .02, '#d8ff9a', 0, 6);
    const g = new T.Mesh(B.geo(), v.sm); g.castShadow = g.receiveShadow = true; scen.add(g); const p = v.platta({ x0: x - w, x1: x + w, y, typ: 'trä', stock: true }); E.löv.push({ p, g, x, y, w, t: 0 }); v.b(x).mellan([stam(y) + sign(x - MITT) * 1.4, y - 1.6, -5], [x, y - .2, -1.1], .16, .06, '#3f8a3a', 0, 7); return p;
  };
  const bagge = (x, y, o = {}) => {
    const B = new Bygg(13), f = o.f || '#e8443a', flyg = !o.gar, sv = '#221a30';
    B.lagg(new T.SphereGeometry(.5, 24, 14).scale(1.12, .8, .9), f, 4, laga(0, .06, 0)).lagg(new T.SphereGeometry(.42, 18, 10).scale(1.15, .5, .85), sv, 0, laga(0, -.2, 0)).klot(.27, sv, 0, laga(.52, -.04, 0), 2); B.lagg(new T.TorusGeometry(.5, .025, 6, 24, PI).rotateY(PI / 2).scale(1, .84, .94), sv, 0, laga(-.02, .06, 0));
    for (const [a, b, c] of [[-.25, .3, .32], [.2, .32, .3], [-.02, .12, .44], [-.42, .06, .28], [.3, .04, .36]]) B.klot(.1, '#ffe9a0', 0, laga(a, b, c), 1);
    for (const q of [.13, -.13]) { B.klot(.1, '#ffffff', 0, laga(.68, .06, q), 1).klot(.05, '#14101c', 0, laga(.765, .06, q), 1); B.mellan([.58, .18, q], [.8, .48, q * 1.8], .022, .016, sv, 0, 5).klot(.05, '#ffd84a', 0, laga(.8, .48, q * 1.8), 1); }
    if (!flyg) for (const a of [-.3, 0, .3]) for (const q of [.3, -.3]) B.mellan([a, -.2, q], [a * 1.2, -.46, q * 1.3], .04, .03, sv, 0, 5);
    const g = new T.Group(), k = new T.Mesh(B.geo(), v.sm), vi = []; k.castShadow = true; g.add(k); if (flyg) for (const q of [1, -1]) { const w = new T.Mesh(new T.SphereGeometry(.42, 14, 6).scale(.55, .06, 1).translate(0, 0, .42 * q), new T.MeshStandardMaterial({ color: '#dff6ff', transparent: true, opacity: .62, roughness: .2 })); w.position.set(-.1, .42, .12 * q); g.add(w); vi.push([w, q]); }
    scen.add(g); E.fi.push({ x, y, y0: y, g, vi, fas: r() * 6, borta: 0, dir: -1, ...o });
  };
  const mynt = (x, y) => E.mynt.push({ x, y, t: 0 }), båge = (a, b, n, h = 1.2) => v.rad(a[0], a[1] + .9, b[0], b[1] + .9, n, h);

  // ==== 1. Rötterna: spring, hoppa, studsa på en skalbagge ====
  v.rad(3, 1.1, 7, 1.1, 5); bagge(10, .5, { gar: [8.4, 11.6] }); v.rad(9, 2.6, 12, 2.6, 4, .8); v.bokstav('K', 13.6, 3.3); bagge(16, .6, { gar: [14.6, 17.4], f: '#f08a2a' }); v.rad(14.8, 2.4, 18.4, 2.4, 4, .9); mynt(43.5, 1.6); v.rad(39, 1.4, 42.4, 1.4, 4);
  // varv 1 →  tre breda hyllor
  hylla(23.6, 27, 2.4); hylla(28.6, 31.8, 4.0); hylla(33.2, 36.6, 5.6); båge([21.6, .8], [24.6, 2.4], 4); båge([26.6, 2.4], [29.2, 4], 4); båge([31.4, 4], [33.8, 5.6], 4); mynt(35.9, 3.6);
  // varv 2 ←  två flygande baggar bär över gapet
  bagge(31.4, 7.1, { dy: .15, f: '#3a8af0' }); bagge(28.6, 8.1, { dy: .15, f: '#3a8af0' }); båge([33.4, 5.6], [31.4, 7.4], 3, .9); båge([31.2, 7.6], [28.8, 8.4], 3, 1.3); hylla(23.2, 26.8, 8.6); v.äpple(30, 11.0);
  // varv 3 →  kastblomman
  blomma(24.1, 8.6, 17, [31.4, 12.2]); v.rad(25.2, 12.2, 30.2, 14.0, 5, 1.0); hylla(29.6, 33.4, 12.2); hylla(34.8, 37.2, 13.9); båge([33, 12.2], [35.4, 13.9], 3); v.bokstav('R', 27.6, 14.6);
  // ==== 2. Stammen: kanontunnor i sicksack ====
  kanon(35.6, 16.6, [24.4, 19.6]); kanon(24.4, 19.6, [35.6, 23.4]); kanon(35.6, 23.4, [27.2, 27.2]); mynt(37.6, 25.2); mynt(22.4, 27.8); hylla(23.2, 28.2, 25.6, { ton: 1 }); v.bokstav('O', 24.6, 27.6);
  // varv 5 →  löv som faller när man stått på dem
  lov(30.3, 27.0); lov(33.0, 28.5); lov(35.8, 30.0); båge([28, 25.6], [30.3, 27], 3); båge([30.8, 27], [33, 28.5], 3); båge([33.5, 28.5], [35.8, 30], 3); mynt(37.7, 32.2);
  // varv 6 ←  lian
  hylla(30.4, 33.6, 32.0, { ton: 1 }); båge([35.2, 30], [33, 32], 3); v.gunga(27.2, 38.6, { lian: true, L: 5.3, amp: .36, freq: 1.2, färg: '#b0783a', rep: '#3aa84a', w: 3.0 }); v.b(27).mellan([stam(39), 38.4, -5], [27.2, 38.7, -.1], .5, .2, '#6b4630', 1, 9); v.rad(29.4, 34.8, 25, 35.4, 4, -.5); hylla(21.8, 24.6, 34.9, { ton: 1 }); v.äpple(27.2, 36.6);
  // ==== 3. Molnen: sikta själv ====
  kanon(23.0, 37.7, [36.2, 41.2], { sikta: .5 }); kanon(36.2, 41.2, [28.6, 45.4]); mynt(33, 45.2); hylla(25.6, 30.0, 43.8, { ton: 1 });
  // varv 8  tre baggar i ett S
  bagge(32.2, 45.4, { dy: .2, f: '#b04af0' }); bagge(34.7, 46.6, { dy: .2, f: '#b04af0' }); bagge(32.4, 48.1, { dy: .2, f: '#b04af0' }); båge([30, 43.8], [32.2, 45.8], 3, .9); båge([32.4, 46], [34.7, 47.2], 3, 1.2); båge([34.8, 47.4], [32.8, 49.2], 3, 1.2); v.bokstav('N', 36.0, 49.4); hylla(26.2, 30.4, 50.2, { ton: 2 }); mynt(24.6, 45.4);
  // ==== 4. Kronan: tre kastblommor i flipperspel ====
  blomma(26.8, 50.2, 15.5, [34.6, 52.6]); hylla(33.2, 36.0, 52.3, { ton: 2 }); blomma(34.6, 52.3, 15.5, [25.6, 55.0]); hylla(24.2, 27.0, 54.7, { ton: 2 }); blomma(25.6, 54.7, 15.5, [33, 57.4]); hylla(31.0, 37.4, 57.4, { ton: 2 });
  for (const [a, b] of [[[26.8, 50.6], [34.6, 52.6]], [[34.6, 52.6], [25.6, 55]], [[25.6, 55], [32.4, 57.4]]]) båge([mix(a[0], b[0], .15), a[1] + 1.4], [mix(a[0], b[0], .85), b[1] + .9], 5, 1.7); v.äpple(30, 58.6);
  // guldkanonen: långt skott över molnen till ön
  kanon(36.2, 60.2, [63, 59.2], { guld: 1, bage: 9, T: 2.3 }); for (let i = 1; i < 17; i++) { const t = i / 17; v.stjarnor.push([mix(36.2, 63, t), mix(60.2, 59.2, t) + 36 * t * (1 - t)]); } v.bokstav('A', 49.6, 69.8); mynt(56, 67.4);
  hylla(60, 73, 58, { ton: 2, gren: false }); v.b(66).lagg(new T.ConeGeometry(5.8, 7, 11).rotateX(PI).scale(1, 1, .5), '#8a5a4a', 0, laga(66.5, 54, -1.4));
  for (const [x, z, s, f] of [[61.5, -3, 1.0, 3], [66, -4.6, 1.4, 4], [72, -3.2, 1.1, 3]]) { v.b(x).mellan([x, 57.4, z], [x, 60.6 + s, z], .24, .15, '#6b4630', 1, 9); krona(x, 61.4 + s, z, 1.15 * s, f); }
  v.port(69.5, 58, '#ffd23f', '#ff8ad0');

  // ---- trädet självt ----
  function krona(x, y, z, s, f) { const o = v.mesh(v.KR[(r() * 3) | 0], v.lm[f % v.lm.length]); o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.y = r() * 6; return o; }
  { const nu = 72, nv = 90, P = [], C = [], I = [], dov = new T.Color('#3a2a30'), ljus = new T.Color('#a8704a'), topp = new T.Color('#d8905a'), moss = new T.Color('#2f7a5a'), c = new T.Color();
    for (let j = 0; j <= nv; j++) { const y = -1.5 + j / nv * (TOPP + 3); for (let i = 0; i <= nu; i++) { const a = i / nu * PI * 2, vr = a + y * .035, fa = abs(sin(vr * 7 + sin(y * .23) * .7)), rf = 1 + .085 * fa + .05 * sin(vr * 17 + y * .4) + .22 * Math.exp(-max(0, y) / 3) * cos(vr * 5), R = radie(y) * rf; P.push(stam(y) + cos(a) * R, y, -9.2 - sin(a) * R * .95); c.copy(dov).lerp(y > 34 ? topp : ljus, .18 + .72 * fa * (.55 + .45 * ss(0, 40, y))).lerp(moss, clamp(.5 * sin(vr * 3 + y * .5) + .15) * (1 - ss(18, 36, y))); C.push(c.r, c.g, c.b); } }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .92 })); m.receiveShadow = true; scen.add(m); }
  // lysande fönster i stammen
  for (const [x, y, s, f] of [[-1.8, 3.2, 1.2, '#ffcf6a'], [1.9, 10.6, .7, '#7af0d8'], [-1.2, 15.8, .8, '#ffcf6a'], [1.6, 21.4, .9, '#ffb45a'], [-1.5, 29.6, .8, '#ffcf6a'], [1.2, 36.2, .9, '#ffd88a'], [-.6, 41, .7, '#ffcf6a'], [.8, 52.6, .7, '#fff0b0']]) { const X = stam(y) + x, z = -9.2 + sqrt(max(1, radie(y) ** 2 - x * x)) * 1.04 + .12, B = v.b(X); B.lagg(new T.TorusGeometry(.62 * s, .13 * s, 8, 26), '#5a3626', 1, laga(X, y, z)); B.lagg(new T.CircleGeometry(.6 * s, 24), f, 8, laga(X, y, z)); B.lada(.07, 1.2 * s, .06, '#5a3626', 1, laga(X, y, z + .03)).lada(1.2 * s, .07, .06, '#5a3626', 1, laga(X, y, z + .03)); v.glöd(X, y, z + .5, 2.3 * s, f); }
  // lövmassor: mörka och svala nere, guld och rosa i toppen
  for (let i = 0; i < 46; i++) { const y = 7 + i * 1.18, q = i % 2 ? 1 : -1, z = -5.4 - r() * 5, x = MITT + q * (8.6 + r() * 5.5), f = y < 24 ? i % 4 >> 1 : y < 42 ? 2 + (i % 4 >> 1) : 3 + (i % 3); krona(x, y, z, 1.5 + r() * 1.1, f); if (i % 3 === 0) v.b(x).mellan([stam(y), y - 2.2, -8], [x, y - .4, z], .5, .16, '#6b4630', 1, 8); }
  for (let i = 0; i < 9; i++) krona(MITT + (i - 4) * 3.1, 62 + 3 * cos((i - 4) * .5) + r(), -8 - r() * 3, 2.0, 3 + i % 3), krona(MITT + (i - 4) * 2.6 + 1, 60.5 + 3 * cos((i - 4) * .5), -5.6 - r(), 1.5, 4 - i % 2);
  // skogen vid foten och lysande svampar i dunklet
  for (const [x, z, s, f] of [[-3, -7, 2, 0], [7, -8.5, 2.2, 1], [15, -7.5, 1.8, 0], [47, -8, 2.2, 1], [56, -7, 2, 0], [66, -9, 2.3, 1]]) v.träd(x, z, f, s, f); for (let x = -8; x < 74; x += 4 + r() * 3) if (abs(x - 30) > 8) v.buske(x, -3.6 - r() * 1.6, .9 + r() * .6, (r() * 2) | 0);
  for (const [x, y, z, s, f] of [[4, 0, -2.6, .7, '#7af0ff'], [12, 0, -3, .9, '#ff9ae0'], [21, .3, -2.7, 1, '#7af0ff'], [39, .5, -2.4, 1.1, '#ff9ae0'], [23.5, 8.6, -1.1, .45, '#7af0ff'], [33, 12.2, -1.2, .5, '#ff9ae0'], [36.3, 5.6, -1.1, .5, '#7af0ff'], [31.6, 4, -1.2, .4, '#ff9ae0']]) { const B = v.b(x); B.ror(.10 * s, .17 * s, .9 * s, '#f0ffe8', 0, laga(x, y + .45 * s, z), 9).lagg(new T.SphereGeometry(.6 * s, 18, 8, 0, PI * 2, 0, PI * .5).scale(1, .75, 1), f, 8, laga(x, y + .8 * s, z)); v.glöd(x, y + .95 * s, z + .4, 1.8 * s, f); }
  // molnhaven som man stiger upp genom
  { const mol = new T.ShaderMaterial({ vertexShader: 'varying vec3 vN; void main(){ vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 vN; void main(){ float l = clamp(vN.y * .55 + vN.x * .28 + .42, 0., 1.); gl_FragColor = vec4(mix(vec3(.52, .34, .62), vec3(1., .82, .68), l) + vec3(.16, .12, .06) * smoothstep(.75, 1., l), 1.);\n#include <colorspace_fragment>\n}' }), B = new Bygg(31);
    for (let i = 0; i < 210; i++) { const y = i < 90 ? 34.5 : 51, x = -20 + r() * 115, z = -15 - r() * 34, s = 2 + r() * 3.4; if (abs(x - 30) < 7 && z > -18) continue; B.lagg(new T.IcosahedronGeometry(s, 3).scale(1.5, .62, 1), '#ffffff', 0, laga(x, y - 1.5 + r() * 1.6 - (z + 15) * .02, z)); } scen.add(new T.Mesh(B.geo(), mol)); }

  const L = v.slut(); L.epik = epik(E, scen, v); L.maxK = 69; return L;
}
