// Äventyrsbanorna: Skolgården + sex egna världar. Varje bana har sin egen form, sina hinder och sin dekor.
import * as T from 'three'; import { Bygg, laga } from './bygge.js'; import { byggBana } from './bana.js'; const PI = Math.PI, { sin, cos, abs } = Math; import { TEMAN } from './teman.js'; import { Varld } from './delar.js';

// ---- små dekorsnickerier som återanvänds ----
function glödsvamp(v, x, z, s = 1, f1 = '#e8457a', lys = '#ff8ad8') { const y = v.markYZ(x, z), B = v.b(x); B.ror(.15 * s, .25 * s, 1.5 * s, '#ffe6d8', 0, laga(x, y + .75 * s, z, 0, 0, (v.r() - .5) * .18), 12); B.lagg(new T.SphereGeometry(1.05 * s, 20, 10, 0, PI * 2, 0, PI * .56).scale(1, .6, .85), f1, 0, laga(x, y + 1.35 * s, z)); for (let i = 0; i < 8; i++) { const az = i * 2.4, el = .35 + .45 * ((i * 3) % 4) / 3, cx = cos(az) * cos(el), cy = sin(el), cz = sin(az) * cos(el); B.klot(s * (.09 + .05 * (i % 3)), '#fff0fa', 0, laga(x + cx * 1.02 * s, y + 1.35 * s + cy * .6 * s, z + cz * .85 * s), 1); } v.glöd(x, y + 1.55 * s, z + .7, 2.0 * s, lys); }
function svavandeÖ(v, x, y, z, s = 1, löv = 0) { const B = v.b(x); B.lagg(new T.ConeGeometry(2.6 * s, 3.6 * s, 7).rotateX(PI).rotateY(.4), '#5a3a9a', 5, laga(x, y - 2.0 * s, z)); B.lagg(new T.CylinderGeometry(2.5 * s, 2.3 * s, .55 * s, 9), '#3fc98a', 0, laga(x, y + .1 * s, z)); B.lagg(new T.CylinderGeometry(2.55 * s, 2.7 * s, .28 * s, 9), '#8af0c0', 0, laga(x, y - .22 * s, z)); for (const q of [-1.1, .9]) B.lagg(new T.SphereGeometry(.9 * s, 12, 8).scale(1, .75, 1), v.tema.löv[(löv + (q > 0 ? 1 : 0)) % v.tema.löv.length], 0, laga(x + q * s, y + 1.25 * s, z)); B.ror(.1 * s, .07 * s, 1.0 * s, '#4a3a6a', 1, laga(x + .1 * s, y + .55 * s, z), 6); }
function kaktus(v, x, z, s = 1) { const y = v.markYZ(x, z), B = v.b(x), g = '#2f9a5a'; B.ror(.24 * s, .2 * s, 2.4 * s, g, 0, laga(x, y + 1.2 * s, z, 0, 0, .04), 10).klot(.2 * s, g, 0, laga(x, y + 2.4 * s, z), 1); for (const [q, hh] of [[-1, 1.1], [1, 1.4]]) { B.mellan([x, y + hh * s, z], [x + q * .72 * s, y + hh * s, z], .13 * s, .13 * s, g, 0, 8).mellan([x + q * .72 * s, y + hh * s, z], [x + q * .72 * s, y + (hh + .8) * s, z], .13 * s, .11 * s, g, 0, 8); } }
function gren(v, x, yTopp, färg = '#6b4a2a', blad = '#2f9a3e') { const B = v.b(x), bx = x - 5.2, by = yTopp + .5; B.mellan([bx, v.land(bx) - .5, -3.7], [bx, by + 2.6, -3.7], .6, .44, färg, 1, 10); B.mellan([bx, by, -3.7], [x, yTopp + .04, -.14], .44, .17, färg, 1, 9); B.mellan([x - .1, yTopp + .03, -.14], [x + 1.25, yTopp + .26, -.14], .17, .09, färg, 1, 8); for (const q of [-3.4, -2.2, -1.0, .55]) B.klot(.64, blad, 4, laga(x + q, yTopp + .2 - abs(q) * .16, -2.6 + abs(q) * .44), 1); }
// bossen Drömmätaren: en svävande skuggvarelse med ett stort lysande öga – hoppa tre gånger på huvudet
function drömmätare(v, x, y, mål) {
  const B = new Bygg(88), hus = '#2a1a52', lila = '#6a3ab0', rosa = '#ff7ad9';
  B.klot(1.45, hus, 0, laga(0, 0, 0), 2);
  for (const q of [-1, 1]) { B.klot(.92, '#3a2470', 0, laga(q * 1.25, -.5, .05), 1); B.klot(.66, hus, 0, laga(q * 1.95, -1.0, 0), 1); B.lagg(new T.ConeGeometry(.26, .95, 8), lila, 4, laga(q * .7, 1.45, 0, 0, 0, -q * .45)); }
  B.lagg(new T.SphereGeometry(.62, 22, 14).scale(1, 1, .55), '#fbf6ff', 0, laga(0, .22, 1.02));
  B.klot(.34, rosa, 0, laga(0, .22, 1.38), 1); B.klot(.17, '#140a20', 0, laga(0, .22, 1.7), 1); B.klot(.07, '#ffffff', 0, laga(.1, .32, 1.82), 1);
  B.lagg(new T.SphereGeometry(.62, 18, 10).scale(1.15, .42, .3), '#120818', 0, laga(0, -.55, 1.15));
  for (const q of [-1, 1]) B.klot(.11, '#fbf6ff', 0, laga(q * .22, -.45, 1.34), 1); for (const q of [-.34, -.12, .12, .34]) B.lagg(new T.ConeGeometry(.08, .2, 5), '#fbf6ff', 0, laga(q, -.6, 1.36, PI, 0, 0));
  const g = new T.Group(), m = new T.Mesh(B.geo(), v.sm); m.castShadow = true; m.receiveShadow = true; g.add(m);
  const gl = v.glöd(0, 0, 0, 2.4, '#ff8ae0'); gl.position.set(0, .25, 1.6); g.add(gl);
  g.position.set(x, y, .1); v.scen.add(g);
  const r0 = mål.ring.material, in0 = mål.g.children[1]; r0.emissiveIntensity = .04; r0.color.set('#6a6470'); in0.visible = false;
  const bos = { x0: x, g, hp: 3, klar: false, vaken: 0, obero: 0, skada: 0 };
  bos.traff = () => { if (bos.klar || bos.obero > 0) return; bos.hp--; bos.obero = .8; bos.skada = 1; if (bos.hp <= 0) { bos.klar = true; r0.emissiveIntensity = .45; r0.color.set('#ffd23f'); in0.visible = true; v.glöd(x, y, 1.6, 4.2, '#ffe27a'); } };
  bos.ater = () => { g.visible = true; g.scale.setScalar(1); gl.scale.setScalar(1); g.position.set(x, v.mark(x) + 2.8, .1); r0.emissiveIntensity = .04; r0.color.set('#6a6470'); in0.visible = false; };
  v.rorliga.push((t, dt) => {
    if (bos.obero > 0) bos.obero -= dt; bos.skada = Math.max(0, bos.skada - dt * 3);
    if (bos.klar) { const s = Math.max(.001, g.scale.x - dt * 2.2); g.scale.setScalar(s); gl.scale.setScalar(s); g.position.y += dt * 2.4; if (s < .02) g.visible = false; return; }
    const mx = Math.min(Math.max((v.KX ?? x) - .6, x - 3.2), x + 3.2), gx = g.position.x + Math.min(Math.max(mx - g.position.x, -1.15 * dt), 1.15 * dt), gy = v.mark(gx) + 2.8 + Math.sin(t * 1.7) * .9;
    g.position.set(gx, gy, .1); g.rotation.z = Math.sin(t * 1.2) * .12; g.scale.setScalar(1 + bos.skada * .22 + .03 * Math.sin(t * 5));
  });
  return bos;
}
function pyramid(v, x, z, half, h, f1 = '#c9823a', f2 = '#e0a452') { const B = v.b(x), y = v.markYZ(x, z) - .4, n = 4; for (let i = 0; i < n; i++) { const w = half * 2 * (1 - i / n); B.lada(w, h / n + .04, w, i % 2 ? f1 : f2, 5, laga(x, y + (h / n) * (i + .5), z), .08); } B.klot(.5, '#ffd23f', 4, laga(x, y + h + .35, z), 2); }

// 0. Världskartan – en Donkey Kong-ö man går runt på: sju nivåstenar längs stigen leder till banorna.
function karta(scen) {
  const TM = TEMAN.karta, v = new Varld(scen, TM, { seed: 99, minX: -8, maxX: 172, skog: false, ridå: 26,
    land: [[-40, .8], [-6, .6], [6, .4], [18, 1.2], [30, .6], [44, 1.6], [58, .7], [72, 1.9], [86, .8], [100, 2.0], [114, .9], [128, 2.0], [142, .9], [156, 1.8], [168, .9], [190, .9]],
    vatten: [], asfalt: [[-8, 172]] });
  const M = x => v.mark(x);
  v.ord = ''; v.kattPos = [5, 20, 42, 64, 86, 108, 130, 152, 166]; v.strålar = [8, 36, 64, 92, 120, 148];
  for (const [x, z, s] of [[-3, -4.2, 1.4], [4, -6.5, 1.7], [22, -4.2, 1.3], [40, -6, 1.6], [50, -4, 1.3], [66, -5.5, 1.6], [76, -4.2, 1.3], [92, -5.8, 1.6], [118, -4.2, 1.3], [134, -5.6, 1.6], [148, -4, 1.3], [164, -5.8, 1.6]]) v.palm(x, z, s);
  for (const [x, z] of [[16, -2.7], [46, -2.9], [70, -2.6], [94, -2.9], [122, -2.6], [150, -2.9], [162, -2.6]]) { const B = v.b(x), y = v.markYZ(x, z); B.ror(.36, .36, .9, '#b86a2a', 1, laga(x, y + .45, z), 14); for (const q of [-.32, 0, .32]) B.lagg(new T.TorusGeometry(.37, .035, 8, 20), '#3a4152', 4, laga(x, y + .45 + q, z)); }
  for (const [x, z] of [[28, -4.6], [88, -4.8], [138, -4.6]]) { const B = v.b(x), y = v.markYZ(x, z); B.lada(1.1, 1.0, 1.1, '#c98d4a', 1, laga(x, y + .5, z, 0, .3, 0), .05).lada(1.16, .16, 1.16, '#8a5a30', 1, laga(x, y + .98, z, 0, .3, 0), .03); }
  for (const [x, z, s] of [[-6, -5, .9], [14, -6, 1.0], [34, -7, 1.1], [60, -6, .9], [82, -7, 1.1], [106, -6, .9], [128, -7, 1.1], [152, -6, 1.0], [170, -5, .9]]) v.buske(x, z, s, Math.floor(v.r() * 3));
  for (let i = 0; i < 12; i++) v.träd(-8 + i * 16 + v.r() * 6, -12 - v.r() * 10, Math.floor(v.r() * 3), 1.5 + v.r() * .8, Math.floor(v.r() * 6));
  const L = v.slut(); L.mål = { x: -999, y: -999 }; L.minK = 2; L.maxK = 168; return L;
}
// 1. Djungelruinerna – DK-känsla: jätteträd att klättra i, stockar som rullar, lianer över lagonen och ruintrappor.
function djungel(scen) {
  const TM = TEMAN.djungel, v = new Varld(scen, TM, { seed: 21, malText: 'Djungeln är erövrad!', minX: -6, maxX: 142, skog: false, botten: -.62,
    land: [[-40, 1.2], [-4, 0], [10, 0], [16, .6], [26, 1.4], [40, 1.0], [52, .4], [62, .3], [70, 1.2], [82, 2.2], [94, 1.4], [104, 1.2], [114, 1.5], [126, 1.3], [140, .9], [180, .9]],
    vatten: [{ x0: 52, x1: 63, y: -.08 }, { x0: 98, x1: 108, y: -.07 }], asfalt: [[0, 46], [70, 94], [114, 142]] });
  const M = x => v.mark(x), trä = { f: '#e0a44c', f2: '#8a5628' }, sten = { f: '#e6cf96', f2: '#a8844a', mt: 5 };
  v.ord = 'DJUNGEL'; v.kattPos = [10, 24, 40, 62, 82, 100, 120, 134]; v.strålar = [4, 20, 36, 58, 80, 100, 122];
  // jätteträd i bakgrunden
  for (const [x, z, s, f] of [[-3, -6.5, 2.0, 2], [13, -8, 2.3, 0], [30, -9, 2.5, 5], [44, -6.5, 2.1, 1], [72, -8, 2.4, 2], [88, -9.5, 2.6, 0], [111, -7, 2.2, 1], [128, -8.5, 2.5, 3]]) v.träd(x, z, f, s, f);
  for (let x = -10; x < 142; x += 4.2 + v.r() * 3.5) if (v.djup(x) < .02) v.buske(x, -3.6 - v.r() * 1.4, .9 + v.r() * .7, Math.floor(v.r() * 3));
  for (const [x, z, s] of [[2, -3.6, 1.5], [24, -4.4, 1.6], [38, -3.4, 1.3], [58, -4.8, 1.6], [76, -3.8, 1.4], [96, -4.6, 1.6], [122, -3.6, 1.4]]) v.palm(x, z, s);
  for (let i = 0, x = -6; x < 140; x += 6.5 + v.r() * 3.5, i++) { const o = v.mesh(v.KR[i % 3], v.lm[i % 6]); o.position.set(x, 9.7 + v.r() * 1.3, -2.9); o.scale.setScalar(1.5 + v.r() * .6); o.rotation.y = v.r(); }
  // start: upp i trädkronorna
  v.plattform(6, 10, 1.5, trä); v.rad(6.4, 2.2, 9.6, 2.2, 4);
  v.plattform(11.5, 15.5, 3.0, trä); v.rad(12, 3.7, 15, 3.7, 3);
  v.plattform(17, 21.5, 4.4, trä); v.rad(17.4, 5.1, 21, 5.1, 4); v.äpple(19.2, 5.9);
  v.bokstav('D', 8, 2.7);
  // stocken rullar mot en på stigen
  v.hinder(34, -2.5, 'tunna', { a: 23, b: 44, r: .5 }); v.rad(24, 1.6, 44, 1.6, 8);
  v.studs(47, M(47), 17.2, 2.6, '#18a890', '#0d5a52'); v.plattform(49.5, 52.5, 5.0, trä); v.rad(50, 5.7, 52, 5.7, 3); v.bokstav('J', 51, 6.9);
  // lianer över lagonen
  v.gunga(55, 7.3, { lian: true, L: 5.0, amp: .58, freq: 1.05, färg: '#b0783a', rep: '#2f9a3e', w: 1.9 }); gren(v, 55, 7.3);
  v.gunga(61, 7.3, { lian: true, L: 5.0, amp: .58, freq: 1.05, fas: PI, färg: '#b0783a', rep: '#2f9a3e', w: 1.9 }); gren(v, 61, 7.3);
  v.rad(53, 4.4, 57, 4.4, 3, .5); v.rad(59, 4.4, 63, 4.4, 3, .5);
  v.plattform(63.5, 67.5, 1.5, sten); v.bokstav('U', 65.5, 2.9);
  // ruintrappor upp till klippan
  v.plattform(69, 73, 2.4, sten); v.rad(69.5, 3.1, 72.5, 3.1, 3);
  v.plattform(74.5, 78.5, 3.9, sten); v.rad(75, 4.6, 78, 4.6, 3);
  v.plattform(80, 84.5, 5.3, sten); v.rad(80.4, 6.0, 84, 6.0, 4); v.äpple(82.2, 6.7); v.bokstav('N', 76.5, 5.3);
  v.hinder(91, 2.5, 'tunna', { a: 86, b: 97, r: .52 }); v.rad(86, 3.4, 96, 3.5, 6);
  v.plattform(96.5, 100.5, 2.2, sten); v.rad(97, 2.9, 100, 2.9, 3);
  // lian över bäcken
  v.gunga(103, 7.2, { lian: true, L: 5.3, amp: .6, freq: 1.05, färg: '#b0783a', rep: '#2f9a3e', w: 1.9 }); gren(v, 103, 7.2);
  v.rad(100.5, 4.6, 106.5, 4.6, 4, .5); v.bokstav('G', 103, 4.5);
  // sista ruinerna
  v.plattform(110.5, 114.5, 1.8, sten); v.plattform(116, 120, 3.3, sten); v.plattform(121.5, 125.5, 4.8, sten);
  v.rad(116.4, 4.0, 119.6, 4.0, 3); v.rad(121.9, 5.5, 125.1, 5.5, 3); v.äpple(123.5, 6.2); v.bokstav('E', 118, 5.6);
  v.bokstav('L', 130, 2.6); v.rad(127, 2.6, 132, 2.6, 3, .6);
  for (const x of [18, 42, 66, 88, 112, 128]) { const B = v.b(x), y = M(x); for (const q of [-1, 1]) B.ror(.26, .32, 3.4, '#d8c070', 5, laga(x + q * .9, y + 1.6, -1.3), 10).lada(.95, .32, .95, '#e6cf96', 5, laga(x + q * .9, y + 3.4, -1.3), .06); B.lada(2.7, .3, 1.1, '#d8b060', 5, laga(x, y + 3.7, -1.3), .06); }
  v.port(134.5, M(134.5), '#ffd23f', '#ff6a8a'); return v.slut();
}
// 2. Pirathavet – bryggor över solnedgångens hav, flottar, repgungor från master, rullande tunnor och ett skepp i fjärran.
function pirat(scen) {
  const TM = TEMAN.pirat, v = new Varld(scen, TM, { seed: 32, malText: 'Pirathavet är korsat!', minX: -6, maxX: 140, skog: false, ridå: 0, botten: -1.15,
    land: [[-40, .9], [-4, 0], [2, .1], [20, .15], [36, .15], [52, .2], [66, .22], [86, .2], [100, .25], [120, .2], [140, .2], [180, .2]],
    vatten: [{ x0: 22, x1: 35, y: -.08 }, { x0: 53, x1: 66, y: -.08 }, { x0: 87, x1: 100, y: -.08 }], asfalt: [[0, 140]] });
  const M = x => v.mark(x), däck = { f: '#e0a45a', f2: '#9a5c2c' }, flotte = { f: '#d9a05a', f2: '#9a6230' };
  v.ord = 'PIRAT'; v.kattPos = [10, 20, 40, 50, 72, 84, 108, 128]; v.strålar = [6, 22, 44, 62, 82, 104, 126];
  for (const [x, z, s] of [[3, -3.6, 1.3], [15, -4.4, 1.5], [38, -3.4, 1.2], [49, -5.2, 1.5], [70, -3.8, 1.3], [84, -4.8, 1.4], [104, -3.6, 1.2], [118, -4.6, 1.5], [132, -3.6, 1.3]]) v.palm(x, z, s);
  v.plattform(7, 11, 1.3, däck); v.plattform(12.5, 16, 2.6, däck); v.rad(7.4, 2.0, 10.6, 2.0, 4); v.äpple(14.2, 3.9); v.bokstav('P', 9, 2.5);
  // första sundet: guppande flottar
  v.mover(22.5, 27, .5, { dx: 3.4, T: 4.6, ...flotte }); v.mover(30.5, 35, .5, { dx: 3.4, T: 4.6, fas: PI, ...flotte });
  v.rad(22, 2.6, 35, 2.6, 6, .7);
  v.hinder(46, -2.6, 'tunna', { a: 38, b: 51, r: .5 }); v.rad(38, 1.4, 50, 1.4, 7); v.bokstav('I', 39.5, 2.7);
  // andra sundet: repgungor i en ställning
  v.ställning(51.5, 68.5, 5.6, '#9a6230', '#ffd23f'); for (const [i, x] of [55.2, 58.8, 62.4].entries()) v.gunga(x, 5.6, { färg: ['#e8b23a', '#d43c4a', '#2f8fae'][i], rep: '#e8dcc0', fas: i * 1.2, L: 4.2 });
  v.rad(53.5, 3.0, 59, 3.3, 4, .4); v.rad(60.5, 3.3, 65.5, 2.6, 4, .3);
  // andra bryggan: studsmatta upp på tunnorna
  v.bokstav('R', 69, 3.0); v.studs(72, M(72), 16.6, 2.6, '#e8b23a', '#5a3a10');
  v.plattform(74.5, 78.5, 4.2, däck); v.plattform(80, 84, 5.7, däck); v.rad(80.5, 6.4, 83.5, 6.4, 3); v.äpple(82, 7.3);
  v.hinder(77, 2.5, 'tunna', { a: 67, b: 86, r: .48 });
  // tredje sundet: två flottar
  v.mover(87.5, 91.5, .5, { dx: 3, T: 4, fas: .6, ...flotte }); v.mover(93.5, 97, .55, { dx: 2.4, T: 4.8, fas: 1.4, ...flotte });
  v.rad(88, 2.7, 97, 2.7, 5, .7);
  // sista bryggan upp mot fyren
  v.plattform(103, 107, 1.5, däck); v.plattform(108.5, 112.5, 3.0, däck); v.plattform(114, 118, 4.5, däck); v.rad(103.5, 2.2, 106.5, 2.2, 3); v.rad(114.4, 5.2, 117.6, 5.2, 3); v.äpple(116, 6.3); v.bokstav('A', 110.5, 4.8);
  v.hinder(125, -2.5, 'tunna', { a: 120, b: 130, r: .5 }); v.bokstav('T', 128, 2.7); v.rad(119, 2.6, 130, 2.6, 5, .5);
  for (const x of [12, 40, 48, 70, 84, 104, 116, 126]) v.lykta(x, -1.6, 3.0, '#ffcf6a', '#4a2e1a');
  // ett piratskepp långt borta vid horisonten
  { const x = 58, z = -72, s = 1.5, y = 8.2, B = v.b(x); B.lada(17 * s, 3.2 * s, 4 * s, '#4a2a3a', 1, laga(x, y + 1.7 * s, z), .14 * s).lada(19 * s, .5 * s, 4.6 * s, '#6a3444', 1, laga(x, y + 3.5 * s, z), .1 * s); for (const [qx, h] of [[-4.6, 6.2], [1.2, 8], [6.6, 5.6]]) { B.ror(.26 * s, .18 * s, h * s, '#5a3040', 1, laga(x + qx * s, y + 3.4 * s + h * s / 2, z), 8); for (const [hy, hw, hh] of [[.45, 5.4, 3.0], [.76, 4.0, 2.2]]) B.lada(hw * s, hh * s, .2 * s, '#f2e2c8', 0, laga(x + qx * s, y + 3.4 * s + h * s * hy, z + .5 * s), .05); B.lada(1.6 * s, .85 * s, .14 * s, '#c03a4a', 0, laga(x + qx * s + .85 * s, y + 3.4 * s + h * s + .7 * s, z + .5 * s), .05); } }
  v.port(134, M(134), '#ffd23f', '#ff7a4a'); return v.slut();
}
// 3. Snötopparna – norrsken över fjället. Man klättrar hela vägen upp till toppen: gungor över isvaken, snöbollar, glidande isblock och istrappor.
function sno(scen) {
  const TM = TEMAN.sno, v = new Varld(scen, TM, { seed: 43, malText: 'Snötopparna är bestigna!', minX: -6, maxX: 146, skog: false, ridå: 0, botten: -.5,
    land: [[-40, 1.4], [-4, 0], [8, .2], [18, 1.2], [32, 1.0], [44, 1.8], [56, 1.4], [66, 2.4], [78, 2.0], [88, 3.2], [102, 3.0], [112, 4.2], [124, 4.9], [132, 5.8], [144, 6.6], [180, 6.6]],
    vatten: [{ x0: 24, x1: 32, y: -.06 }, { x0: 94, x1: 101, y: -.06 }], asfalt: [[0, 146]] });
  const M = x => v.mark(x), is = { f: '#d6ecff', f2: '#7fb0e0', mt: 4 };
  v.ord = 'FJÄLL'; v.kattPos = [9, 20, 38, 50, 70, 84, 108, 136]; v.strålar = [6, 24, 46, 70, 92, 116, 134];
  for (let x = -4; x < 144; x += 5 + v.r() * 4.5) v.gran(x, -3.4 - v.r() * 5, 1.0 + v.r() * .9);
  for (let x = 0; x < 144; x += 11 + v.r() * 8) v.gran(x, -14 - v.r() * 10, 1.7 + v.r() * .8, '#174e5a', '#dcecff');
  v.plattform(7, 11, 1.4, is); v.plattform(12.5, 16, 2.8, is); v.rad(7.4, 2.1, 10.6, 2.1, 4); v.rad(13, 3.5, 15.6, 3.5, 3); v.äpple(14.2, 4.1); v.bokstav('F', 9, 2.5);
  // isvak och gungor
  v.ställning(19, 34.5, 5.4, '#3f5fa8', '#eaf6ff'); for (const [i, x] of [22.6, 26.4, 30.2].entries()) v.gunga(x, 5.4, { färg: ['#3f8fe0', '#eaf6ff', '#9a6ad8'][i], rep: '#dcecff', fas: i * 1.15, L: 4.1 });
  v.rad(21, 2.9, 31.5, 2.9, 5, .5); v.bokstav('J', 36.5, 3.3);
  // snöboll som rullar mot en
  v.hinder(46, -2.4, 'snö', { a: 38, b: 56, r: .5 }); v.rad(38, 2.8, 54, 2.8, 7);
  // isstuds upp till en hylla
  v.studs(58, M(58), 17, 2.6, '#4aa8f0', '#173a6a'); v.plattform(60.5, 64.5, 4.4, is); v.plattform(66, 70, 5.8, is); v.rad(66.4, 6.5, 69.6, 6.5, 3); v.äpple(68, 7.2); v.bokstav('Ä', 62.5, 5.6);
  v.hinder(82, 2.4, 'snö', { a: 72, b: 90, r: .48 }); v.bokstav('L', 74.5, 3.8); v.rad(73, 3.4, 88, 3.4, 5);
  // sprickan: glidande isblock
  v.mover(92, 96, 3.1, { dx: 1.2, T: 4.2, f: '#cfe6ff', f2: '#6fa4dc', mt: 4 }); v.mover(99.6, 102.8, 3.5, { dx: 1.0, T: 4.2, fas: PI, f: '#cfe6ff', f2: '#6fa4dc', mt: 4 });
  v.rad(94, 5.2, 101, 5.2, 4, .6);
  v.bokstav('L', 112, 5.9);
  // istrappor mot toppen
  v.plattform(124, 128, 5.9, is); v.plattform(129.5, 133.5, 7.2, is); v.rad(124.4, 6.6, 127.6, 6.6, 3); v.rad(130, 7.9, 133, 7.9, 3); v.äpple(131.5, 8.6);
  { const B = v.b(140), y = v.markYZ(140, -24) - 1; B.ror(1, .2, 22, '#4a6ab0', 5, laga(140, y + 10, -24), 7).ror(.72, .06, 12, '#eef6ff', 5, laga(140, y + 26.5, -24), 7); }
  v.port(139, M(139), '#ffd23f', '#7ad8ff'); return v.slut();
}
// 4. Öknens pyramider – sanddyner, oaser och till slut den stora trappstegspyramiden som man klättrar ända upp på.
function oken(scen) {
  const TM = TEMAN.oken, v = new Varld(scen, TM, { seed: 54, malText: 'Öknens tempel är öppnat!', minX: -6, maxX: 148, skog: false, ridå: 0, botten: -.6,
    land: [[-40, 1.0], [-4, 0], [14, .3], [28, 1.6], [42, .5], [56, .8], [66, .4], [78, 1.4], [92, .6], [104, 1.4], [116, .8], [124, .6], [148, .6], [180, .6]],
    vatten: [{ x0: 44, x1: 52, y: -.07 }, { x0: 83, x1: 90, y: -.07 }], asfalt: [[0, 148]] });
  const M = x => v.mark(x), sand = { f: '#f0cc86', f2: '#b8803e', mt: 5 }, y0 = .6;
  v.ord = 'ÖKNEN'; v.kattPos = [10, 22, 38, 58, 72, 96, 112, 134]; v.strålar = [8, 28, 48, 68, 90, 110, 130, 142];
  for (const [x, z, s] of [[4, -4, 1], [16, -5.5, 1.2], [36, -4.2, .9], [60, -5, 1.1], [76, -6, 1.3], [100, -4.4, 1], [118, -5, 1.1]]) kaktus(v, x, z, s);
  for (const [x, z, s] of [[44.5, -4, 1.15], [51.6, -4.6, 1.3], [84, -4.4, 1.1], [89.6, -4, 1.25]]) v.palm(x, z, s);
  for (const [x, z, s] of [[16, -30, 6], [72, -34, 8], [140, -26, 5.5]]) pyramid(v, x, z, s, s * 1.25);
  for (const x of [42, 98]) { const B = v.b(x), y = M(x); B.ror(.34, .22, 4.2, '#e8b86a', 5, laga(x, y + 2.1, -1.6), 4).ror(.03, .2, .8, '#ffd23f', 4, laga(x, y + 4.6, -1.6), 4); }
  v.plattform(7, 11, 1.5, sand); v.plattform(12.5, 16.5, 3.0, sand); v.rad(7.4, 2.2, 10.6, 2.2, 4); v.rad(13, 3.7, 16, 3.7, 3); v.äpple(14.4, 4.3); v.bokstav('Ö', 9, 2.5);
  v.hinder(30, -2.4, 'sten', { a: 20, b: 41, r: .5 }); v.rad(20, 2.4, 40, 2.6, 8);
  // första oasen: palmgungor
  v.ställning(42.5, 53.5, 5.2, '#b8803e', '#ffd23f'); for (const [i, x] of [45.5, 48, 50.5].entries()) v.gunga(x, 5.2, { färg: ['#e0503a', '#f0b436', '#1aa8c8'][i], rep: '#f0d8a0', fas: i * 1.2, L: 4.0 });
  v.rad(44.5, 2.8, 51.5, 2.8, 4, .5); v.bokstav('K', 41, 2.7);
  v.plattform(56, 60, 1.8, sand); v.rad(56.5, 2.5, 59.5, 2.5, 3);
  // studs upp på en sandhylla
  v.studs(63, M(63), 16.8, 2.6, '#e0503a', '#6a2014'); v.plattform(65.5, 69.5, 4.3, sand); v.plattform(71, 75, 5.8, sand); v.rad(71.4, 6.5, 74.6, 6.5, 3); v.äpple(73, 7.2); v.bokstav('N', 67, 5.5);
  // andra oasen: glidande stenflotte
  v.mover(84, 88, .8, { dx: 2.0, T: 4.4, f: '#e0aa66', f2: '#b8803e', mt: 5, tjock: .3 }); v.rad(84, 2.9, 89.5, 2.9, 4, .6);
  v.hinder(104, -2.5, 'sten', { a: 92, b: 116, r: .48 }); v.rad(92, 2.4, 114, 2.4, 8); v.bokstav('E', 106, 3.3);
  // den stora trappstegspyramiden
  { const B = v.b(134); for (let i = 0; i < 5; i++) { const w = 22 - i * 3.8; B.lada(w, 1.5, 3.4, i % 2 ? '#e8b062' : '#d4904a', 5, laga(134, y0 - .1 + .75 + i * 1.5, -3.6), .09); } B.klot(.62, '#ffd23f', 4, laga(134, y0 + 8.6, -3.6), 2); }
  const P = (a, b, h) => v.plattform(a, b, y0 + h, { ...sand, stolpar: false });
  P(123, 126.6, 1.5); P(126.6, 130.2, 3.0); P(130.2, 133.8, 4.5); P(133.8, 137.4, 6.0); P(137.4, 141.8, 7.5);
  v.bokstav('N', 128.4, 5.0); v.rad(124, 3.5, 129.5, 5.0, 4, .3); v.rad(131, 5.9, 136, 7.4, 4, .3); v.äpple(139.4, 9.5);
  v.port(139.5, y0 + 7.5, '#ffd23f', '#ff8a3a'); return v.slut();
}
// 5. Klocktornet – natt över koppartak, hissar, pendelgungor, rullande kugghjul och klocktornet med sin stora urtavla.
function klock(scen) {
  const TM = TEMAN.klock, v = new Varld(scen, TM, { seed: 65, malText: 'Klockan har slagit!', minX: -6, maxX: 138,
    land: [[-40, 1.2], [-4, 0], [14, .4], [26, 1.2], [40, .8], [54, 1.4], [68, 1.0], [82, 1.6], [96, 1.2], [110, 1.6], [122, 1.0], [138, .9], [182, .9]], vatten: [{ x0: 60, x1: 66, y: -.06 }], asfalt: [[0, 138]], botten: -.5 });
  const M = x => v.mark(x), koppar = { f: '#e8b04a', f2: '#8a5a22', mt: 4 };
  v.ord = 'KLOCK'; v.kattPos = [11, 24, 38, 56, 74, 92, 110, 128]; v.strålar = [8, 28, 48, 70, 92, 114];
  v.plattform(7, 11, 1.5, koppar); v.plattform(12.5, 16.5, 3.0, koppar); v.rad(7.4, 2.2, 10.6, 2.2, 4); v.rad(13, 3.7, 16, 3.7, 3); v.äpple(14.4, 4.3); v.bokstav('K', 9, 2.5);
  v.hinder(30, -2.4, 'hjul', { a: 19, b: 38, r: .5 }); v.rad(18, 2.3, 36, 2.3, 8);
  // hiss upp till kopparhyllan
  v.mover(40, 44, 2.2, { dy: 2.6, T: 4.2, ...koppar, tjock: .26, form: 'hiss' }); v.plattform(46, 50, 5.0, koppar); v.rad(46.4, 5.7, 49.6, 5.7, 3); v.bokstav('L', 48, 6.3);
  // pendelgungor över fontänen
  v.ställning(52.5, 68, 5.6, '#8a5a22', '#f0b436'); for (const [i, x] of [56.8, 60.6, 64.4].entries()) v.gunga(x, 5.6, { färg: ['#f0b436', '#e06a3a', '#e8b04a'][i], rep: '#c89a4a', fas: i * 1.3, L: 4.2, amp: .5, freq: 1.12 });
  v.rad(55.5, 3.0, 65.5, 3.0, 5, .5);
  v.plattform(70, 74, 2.2, koppar); v.rad(70.4, 2.9, 73.6, 2.9, 3); v.bokstav('O', 72, 3.5);
  // fjäderstuds upp på kugghjuls-hyllorna
  v.studs(78, M(78), 16.8, 2.6, '#f0a830', '#5c3610'); v.plattform(80.5, 84.5, 4.4, koppar); v.plattform(86, 90, 5.9, koppar); v.rad(86.4, 6.6, 89.6, 6.6, 3); v.äpple(88, 7.2);
  v.hinder(104, -2.4, 'hjul', { a: 92, b: 118, r: .48 }); v.rad(92, 2.9, 114, 2.9, 6); v.bokstav('C', 94, 3.4);
  v.bokstav('K', 128, 2.7); v.rad(126, 2.8, 130, 2.8, 3, .5); v.äpple(122, 3.2);
  // stort klocktorn i bakgrunden med urtavla och lysande fönster
  { const x = 96, z = -14, y = v.markYZ(x, z) - 1, B = v.b(x); B.lada(9, 20, 7, '#3a4a7a', 5, laga(x, y + 10, z), .1).lada(10, .7, 8, '#e8b04a', 4, laga(x, y + 20.2, z), .08); B.ror(.05, 6.2, 4.6, '#2c3a66', 5, laga(x, y + 22.6, z, 0, PI / 4, 0), 4).klot(.5, '#ffd23f', 4, laga(x, y + 25.4, z), 2); B.lagg(new T.CylinderGeometry(3.2, 3.2, .3, 36).rotateX(PI / 2), '#f7ecd0', 0, laga(x, y + 16.4, z + 3.6)).lagg(new T.CylinderGeometry(2.7, 2.7, .2, 36).rotateX(PI / 2), '#f0b436', 4, laga(x, y + 16.4, z + 3.8)); for (const [len, wd, ang] of [[1.9, .22, .6], [2.4, .15, -1.2]]) B.lada(wd, len, .14, '#2a2a4a', 0, laga(x + sin(ang) * len / 2, y + 16.4 + cos(ang) * len / 2, z + 3.95, 0, 0, -ang), .02); for (const q of [-2.4, 2.4]) B.lada(.9, 1.5, .2, '#ffffff', 8, laga(x + q, y + 9, z + 3.56), .04); }
  for (let x = 6; x < 136; x += 10) v.lykta(x, -2.0, 2.9, '#ffcf6a', '#3a2a1e');
  v.port(133, M(133), '#ffd23f', '#ff8ad0'); return v.slut();
}
// EXTREME ZONE – trampolinpark inomhus efter 2D-demon: ljus hall med lysrör och stålbalkar, röd list, EXTREME ZONE-logga, röda bollar, dodgeballtavlor och studsmattor.
function xzone(scen) {
  const TM = TEMAN.xzone, v = new Varld(scen, TM, { seed: 88, malText: 'EXTREME ZONE är klar!', minX: -6, maxX: 134, skog: false, ridå: 0, botten: -.5,
    land: [[-40, 1.0], [-4, 0], [12, 0], [20, 1.2], [34, .4], [48, 1.4], [62, .4], [74, 1.6], [88, .5], [100, 1.4], [112, .4], [124, 1.2], [134, .4], [180, .4]],
    vatten: [{ x0: 50, x1: 58, y: -.07 }, { x0: 92, x1: 100, y: -.07 }], asfalt: [[0, 134]] });
  const M = x => v.mark(x), matta = { f: '#4a4e58', f2: '#2a2c33' }, röd = { f: '#e0263a', f2: '#8a1220' }, grå = { f: '#d8d8de', f2: '#8a8e98' };
  v.ord = 'ZONE'; v.kattPos = [9, 22, 38, 54, 70, 88, 106, 122]; v.strålar = [6, 24, 44, 62, 84, 104, 120];
  // ---- hallen: tak med lysrör och stålbalkar, gråblå vägg med nät och röd list ----
  const W = v.b(66); W.lada(180, 16, 1, '#5c616c', 0, laga(68, 7.6, -10), .3);
  for (let x = -8; x < 148; x += 9) W.lada(7.6, 3.2, .3, '#8a8e98', 0, laga(x + 4, 7.4, -9.3), .08);
  W.lada(180, 3.4, .3, '#30343c', 0, laga(68, 3.3, -9.35), .06);
  for (let x = -8; x < 148; x += 2.2) W.lada(.1, 3.4, .14, '#4a4e58', 0, laga(x, 3.3, -9.2), .02);
  W.lada(180, .55, .5, '#d8202a', 0, laga(68, 1.75, -9.1), .08);
  W.lada(186, .8, 26, '#d8d8dc', 0, laga(68, 13.2, -2), .2);
  for (const [x, y] of [[8, 11.6], [44, 11.6], [80, 11.6], [116, 11.6]]) { W.lada(34, .5, .6, '#3a3d45', 0, laga(x, y, -6), .06); for (let q = -15; q <= 15; q += 5) W.mellan([x + q, y - 1.5, -6], [x + q + 2.5, y + 1.5, -6], .12, .12, '#3a3d45', 0, 6); }
  for (const [x, y] of [[16, 12.6], [58, 12.6], [100, 12.6]]) W.lada(6, .24, .34, '#ffffff', 0, laga(x, y, -3.4), .06);
  for (let x = 2; x < 136; x += 15) { const y = M(x); W.lada(.5, 9.5, .5, '#3a3d45', 0, laga(x, y + 4.7, -8.6), .08); }
  const neon = (text, x, y, z, w, färg, h = .26) => { const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d'); g.font = '900 150px "Arial Black",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = färg; g.shadowBlur = 36; g.fillStyle = färg; g.fillText(text, 512, 134); g.shadowBlur = 18; g.fillStyle = '#ffffff'; g.fillText(text, 512, 134); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; const o = v.mesh(new T.PlaneGeometry(w, w * h), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }), false); o.position.set(x, y, z); o.renderOrder = 3; return o; };
  // den riktiga EXTREME ZONE-loggan: svart kryss i sprejfärg, vit "EXTREME" och röd "ZONE"
  const logga = () => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), rnd = s => { s = Math.sin(s * 127.1) * 43758.5; return s - Math.floor(s); }; g.save(); g.translate(512, 256); g.lineCap = 'butt'; for (const q of [-1, 1]) for (let k = 0; k < 9; k++) { g.strokeStyle = '#101114'; g.lineWidth = 14 + rnd(k + q) * 24; const o = (k - 4) * 18; g.beginPath(); g.moveTo(-208 * q + o + rnd(k) * 28, -244 + rnd(k + 5) * 44); g.lineTo(208 * q + o - rnd(k + 2) * 28, 244 - rnd(k + 7) * 44); g.stroke(); } g.transform(1, 0, -.08, 1, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#101114'; g.lineWidth = 40; g.font = '900 152px "Arial Black", Arial, sans-serif'; g.strokeText('EXTREME', 0, -68, 860); g.fillStyle = '#ffffff'; g.fillText('EXTREME', 0, -68, 860); g.font = '900 184px "Arial Black", Arial, sans-serif'; g.strokeText('ZONE', 0, 88, 660); g.fillStyle = '#e8242e'; g.fillText('ZONE', 0, 88, 660); g.restore(); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; const o = v.mesh(new T.PlaneGeometry(10.5, 5.25), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }), false); o.position.set(22, 4.4, -9.05); o.renderOrder = 3; return o; };
  logga(); neon('EXTREME ZONE', 74, 5.4, -9.05, 9, '#ff3fd0'); neon('EXTREME ZONE', 116, 5.2, -9.05, 8, '#35e8ff');
  for (const x of [12, 54, 96]) { const o = v.glöd(x, 12.4, -3.2, 2.6, '#fffaf0'); o.material = o.material; }
  // trampolinpallar och dodgeballtavla som dekor
  for (const x of [15, 41, 66, 82, 108]) { const B = v.b(x), y = M(x); B.lada(1.5, .22, 1.0, '#17181c', 0, laga(x, y + .14, -2.1), .05).lada(1.25, .06, .78, '#d8202a', 0, laga(x, y + .27, -2.1), .02); }
  { const B = v.b(30), y = M(30); B.lada(1.6, 2.6, .3, '#1b1c22', 0, laga(30, y + 1.5, -4.6), .06); for (let i = 0; i < 12; i++) B.klot(.07, '#d8202a', 0, laga(30 + Math.sin(i * 2.3) * .55, y + 2.3 - i * .15, -4.42), 1); }
  // färgglada doftpåsar/boxar (precis som i demon): röda paket och vita muggar
  for (const [x, z, f] of [[13.5, -2.6, '#d8202a'], [45, -2.8, '#e8242e'], [70, -2.5, '#d8202a'], [98.5, -2.8, '#e8242e'], [120, -2.6, '#d8202a']]) { const B = v.b(x), y = M(x); B.lada(.5, .62, .4, f, 0, laga(x, y + .34, z, 0, .3, 0), .06).lada(.54, .08, .44, '#ffd23d', 0, laga(x, y + .62, z, 0, .3, 0), .02); }
  for (const x of [10, 37, 64, 90, 112]) { const B = v.b(x), y = M(x); B.ror(.16, .13, .42, '#f4f4f6', 0, laga(x, y + .21, -2.4), 10); v.glöd(x, y + .3, -2.2, .7, '#ffffff'); }
  // röda bollar som rullar (hoppa över eller studsa på!)
  const boll = (x, vx, a, b2, r = .42) => { const o = v.obj(B => { B.klot(r, '#d8202a', 0, laga(0, 0, 0), 2); B.lagg(new T.TorusGeometry(r * .99, .055, 8, 22), '#ffffff', 0, laga(0, 0, 0, PI / 2)); B.lagg(new T.TorusGeometry(r * .99, .055, 8, 22), '#ffffff', 0, laga(0, 0, 0, 0, 0, PI / 2)); }); v.hot.push({ x, y: v.mark(x) + r, r, vx, a, b: b2, o, typ: 'boll', borta: 0, z: .3 }); };
  boll(33, -2.6, 26, 40, .5); boll(86, 2.4, 74, 92, .48);
  // ---- banan: studsmattor, plattformar och skumgropar ----
  v.plattform(6, 10, 1.4, röd); v.plattform(11.5, 15.5, 2.9, grå); v.rad(6.4, 2.1, 9.6, 2.1, 4); v.rad(12, 3.6, 15, 3.6, 3); v.äpple(14.2, 4.1); v.bokstav('Z', 8, 2.6);
  v.studs(19, M(19), 17.4, 2.8, '#d8202a', '#2a2c33'); v.plattform(21.5, 25.5, 5.0, grå); v.rad(22, 5.7, 25, 5.7, 3); v.bokstav('O', 24, 6.3);
  v.rad(26, 1.8, 40, 1.8, 7);
  v.mover(44, 48, 1.5, { dx: 2.0, T: 4.2, ...röd, mt: 0 }); v.rad(44.5, 2.9, 48, 2.9, 4, .5);
  v.mover(52, 56, 1.0, { dy: .45, T: 3.6, ...grå, mt: 0 }); v.rad(52.5, 2.8, 56, 2.8, 3, .5);
  v.plattform(60, 64, 1.8, matta); v.rad(60.5, 2.5, 63.5, 2.5, 3);
  v.studs(67, M(67), 18.2, 2.8, '#d8202a', '#2a2c33'); v.plattform(69.5, 73.5, 5.4, matta); v.plattform(75, 79, 6.6, grå); v.rad(75.4, 7.3, 78.6, 7.3, 3); v.äpple(77, 8.0); v.bokstav('N', 71.5, 6.7);
  v.rad(80, 3.0, 92, 3.0, 5);
  v.mover(94, 98, 1.4, { dx: 2.2, T: 4.0, ...röd, mt: 0 }); v.rad(94.5, 2.8, 98, 2.8, 4, .5); v.bokstav('E', 101.5, 3.0);
  v.plattform(104, 108, 1.8, grå); v.plattform(109.5, 113.5, 3.3, röd); v.plattform(115, 119, 4.8, matta); v.rad(104.4, 2.5, 107.6, 2.5, 3); v.rad(115.4, 5.5, 118.6, 5.5, 3); v.äpple(117, 6.2);
  v.port(128, M(128), '#ffd23f', '#e8242e'); return v.slut();
}
// 6. Drömmarnas dal – Rayman/Yooka-fantasi: glödsvampar som studsmattor, molnflak över lykt-sjöar, blomrankor och svävande öar i skymningen.
function drom(scen) {
  const TM = TEMAN.drom, v = new Varld(scen, TM, { seed: 77, malText: 'Drömmen är uppfylld!', minX: -6, maxX: 146, skog: false, ridå: 10, botten: -.95,
    land: [[-40, 1.2], [-4, 0], [12, .6], [24, 1.6], [36, .8], [48, 1.4], [60, .6], [72, 1.2], [84, .8], [96, 1.6], [108, 1.0], [120, 1.8], [132, 1.0], [146, .8], [180, .8]],
    vatten: [{ x0: 38, x1: 48, y: -.07 }, { x0: 86, x1: 95, y: -.07 }, { x0: 124, x1: 131, y: -.07 }], asfalt: [[0, 8], [52, 70], [100, 120]] });
  const M = x => v.mark(x), socker = { f: '#ffe0f4', f2: '#c88cff' }, moln = { f: '#ffe6fa', f2: '#e0a8ff', tjock: .34, z: 1.05 };
  v.ord = 'DRÖM'; v.kattPos = [10, 22, 34, 54, 76, 98, 114, 134]; v.strålar = [6, 26, 46, 66, 88, 110, 130];
  for (const [x, z, s, f1, lys] of [[1, -5, 1.4, '#e8457a', '#ff8ad8'], [17, -7.5, 1.9, '#8a5cf0', '#b48cff'], [30, -5, 1.2, '#2fb8c8', '#7af0ff'], [55, -8, 2.0, '#e8457a', '#ff9ae0'], [70, -6.5, 1.5, '#8a5cf0', '#b48cff'], [80, -8, 1.8, '#2fb8c8', '#7af0ff'], [101, -6, 1.5, '#e8457a', '#ff9ae0'], [117, -8, 2.0, '#8a5cf0', '#b48cff'], [136, -6, 1.5, '#2fb8c8', '#7af0ff']]) glödsvamp(v, x, z, s, f1, lys);
  for (const [x, z, f, s] of [[8, -10, 1, 1.7], [27, -10.5, 4, 1.9], [43, -9, 5, 1.6], [66, -10, 3, 1.8], [90, -9.5, 1, 1.7], [112, -10, 4, 1.9], [130, -9, 5, 1.6]]) v.träd(x, z, f, s, f);
  for (const [x, y, z, s, l] of [[15, 11, -20, 1.5, 1], [60, 13, -25, 2.0, 3], [103, 10, -19, 1.3, 4], [133, 14, -27, 1.8, 5], [38, 16, -31, 1.2, 0]]) svavandeÖ(v, x, y, z, s, l);
  v.plattform(6, 10, 1.5, socker); v.plattform(11.5, 15.5, 3.0, socker); v.rad(6.4, 2.2, 9.6, 2.2, 4); v.rad(12, 3.7, 15, 3.7, 3); v.äpple(14.2, 4.2); v.bokstav('D', 8, 2.7);
  // studsande glödsvamp upp till sockermolnen
  v.svamp(19, M(19), 18, { r: 1.1, f1: '#e8457a', lys: '#ff9ae0' }); v.plattform(21.5, 25.5, 5.2, socker); v.rad(22, 5.9, 25, 5.9, 3); v.bokstav('R', 23.5, 6.5);
  // molnflak över den första lykt-sjön
  v.mover(39, 42.6, 1.4, { dx: 1.0, dy: .45, T: 5, ...moln, form: 'moln' }); v.mover(44.4, 48, 1.8, { dx: 1.0, dy: .45, T: 5, fas: PI, ...moln, form: 'moln' });
  v.rad(39, 3.4, 48, 3.4, 5, .6); v.äpple(44.5, 4.6);
  // andra svampen
  v.svamp(54, M(54), 17.5, { r: 1.0, f1: '#2fb8c8', lys: '#7af0ff' }); v.plattform(56.5, 60.5, 5.0, socker); v.rad(57, 5.7, 60, 5.7, 3); v.bokstav('Ö', 58.5, 6.3);
  // blomranka över andra sjön
  v.gunga(90.5, 7.4, { lian: true, L: 5.2, amp: .6, freq: 1.02, färg: '#ffd6f0', rep: '#2fb88a', w: 1.9 }); gren(v, 90.5, 7.4, '#4a3a6a', '#e06ad0');
  v.rad(88, 4.2, 93, 4.2, 3, .5); v.bokstav('M', 90.5, 4.2);
  // tredje svampen och ett svävande molnflak
  v.svamp(104, M(104), 17.5, { r: 1.0, f1: '#8a5cf0', lys: '#c8a0ff' }); v.plattform(106.5, 110.5, 5.2, socker); v.mover(112, 116, 5.8, { dx: 2.0, T: 4.6, ...moln, form: 'moln' });
  v.rad(107, 5.9, 110, 5.9, 3); v.äpple(108.5, 6.6);
  // sista sjön: två molnflak
  v.mover(124.4, 127, 1.3, { dx: .7, dy: .4, T: 4.4, ...moln, form: 'moln' }); v.mover(128.8, 131.2, 1.6, { dx: .5, dy: .4, T: 4.0, fas: PI, ...moln, form: 'moln' });
  v.rad(125, 3.2, 131, 3.2, 4, .5);
  const mål = v.port(143.5, M(143.5), '#ffd23f', '#ff7ad9'); v.svamp(135.2, M(135.2), 19.2, { r: 1.15, f1: '#ff5fa8', lys: '#ffb0e8' }); const L = v.slut(); L.boss = drömmätare(v, 138.5, M(138.5) + 2.8, mål); return L;
}

export const BANOR = [
  { id: 'karta', namn: 'Världskartan', färg: '#ffb23a', bygg: scen => karta(scen), tema: TEMAN.karta },
  { id: 'skolgard', namn: 'Skolgården', färg: '#62c845', bygg: scen => byggBana(scen), tema: TEMAN.skolgard },
  { id: 'djungel', namn: 'Djungelruinerna', färg: '#27b9ee', bygg: scen => djungel(scen), tema: TEMAN.djungel },
  { id: 'pirat', namn: 'Pirathavet', färg: '#ff9a5a', bygg: scen => pirat(scen), tema: TEMAN.pirat },
  { id: 'sno', namn: 'Snötopparna', färg: '#7ab4ff', bygg: scen => sno(scen), tema: TEMAN.sno },
  { id: 'oken', namn: 'Öknens pyramider', färg: '#f0b436', bygg: scen => oken(scen), tema: TEMAN.oken },
  { id: 'klock', namn: 'Klocktornet', färg: '#b48cff', bygg: scen => klock(scen), tema: TEMAN.klock },
  { id: 'xzone', namn: 'Extreme Zone', färg: '#7dffb0', bygg: scen => xzone(scen), tema: TEMAN.xzone },
  { id: 'drom', namn: 'Drömmarnas dal', färg: '#ff7ad0', bygg: scen => drom(scen), tema: TEMAN.drom },
];
