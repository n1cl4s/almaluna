// Fotbollsplanen bredvid skateparken: den gulröda planen. Straffar mot en målvakt, ingen annan är på planen.
// Tjejerna får två skott var och måste göra ett mål var. Annars tappar den som missade ett hjärta, och de får börja om.
// Pilarna siktar i sidled. Håller man in hopp stiger siktet, och släpper man går skottet. För högt går över ribban.
// Målvakten går efter siktet, men hinner inte med om man lurar honom åt ena hållet och skjuter åt det andra.
import * as T from 'three'; import { Bygg, laga, slump } from './bygge.js'; import { TEMAN } from './teman.js'; import { Varld } from './delar.js'; import { tunnel } from './gang.js'; import { byggFordon, stallFordon } from './skatepark.js'; import { fotboll } from './fotboll.js'; import { malvakt, RACK } from './malvakt.js';
import { MAL, framgras, konstgras, kortsida, langsida, lyktstolpe, stangsel, tegelhus } from './bollplan.js';
const { sin, cos, PI, abs, min, max, floor, exp, sign, hypot, random } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mjuk = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt));
const X0 = 18, X1 = 54, ZB = -7, ZF = 8, MYN = 78, SLUT = 63, R = .21, G = 15, XS = X1 - 7.8, SKOTT = 2;
// målvakten: hur fort han går i sidled, hur sent han ser siktet, hur fort han reagerar på skottet och hur långt han når
const MVFART = 1.35, MVSEN = .30, MVREA = .17, MVHAST = 1.66, MVNAR = .34, TFLYG = .50;

// ---- planen och allt runt den. Skateparken bygger samma sak i sin bortre ände (ox är var planens nolla ligger där), så att man går rakt in på planen utan att något byts ut ----
const vag = (x, z) => sin(x * .11 + z * .07) * .5 + sin(x * .043 - z * .13 + 2) * .5;
export const planSank = (x, z, xv = x) => { const b = -z, k = ss(9, 15, x) * (1 - ss(58, 64, x)), h = (.6 + .18 * vag(xv, z)) * ss(4, 16, b); return (h + .06 * (1 - ss(8.5, 10, b))) * k * (1 - ss(26, 46, b)); }, planUtan = (x, z) => x > X0 - 1.4 && x < X1 + 1.4 && z > ZB - .3, PARK = { alma: [11.8, 0, -1.1], luna: [13.1, 0, -1.1] };
export const planBygge = (v, scen, ox = 0) => { const sm = v.sm, r = slump(29), r0 = v.r, Y = .02, bakY = (x, z) => v.markYZ(x, z), b = x => v.b(x + ox); v.r = slump(77);
  scen.add(konstgras(ox + X0, ox + X1, ZB, ZF + 4, Y, 0, 0)); const PL = new Bygg(901); kortsida(PL, ox + X0, 0, 1, Y, ZB, ZF, { bak: false }); kortsida(PL, ox + X1, 0, -1, Y, ZB, ZF, { bak: false }); langsida(PL, ox + X0, ox + X1, ZB, Y); { const o = new T.Mesh(PL.geo(), sm); o.castShadow = o.receiveShadow = true; scen.add(o); }
  // straffpunkten
  { const o = new T.Mesh(new T.CircleGeometry(.13, 24).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: '#f4f6f2', roughness: .9, polygonOffset: true, polygonOffsetFactor: -2 })); o.position.set(ox + XS, Y + .006, 0); o.receiveShadow = true; scen.add(o); }
  // grindarna bak i målen
  const grind = x => { const g = new T.Group(), B = new Bygg(902); for (const y of [.12, MAL.h * .5, MAL.h - .05]) B.lada(.045, .06, MAL.b * 2, '#f2c21c', 4, laga(0, y, 0), .01); for (let i = 0; i <= 18; i++) B.lada(.022, MAL.h - .15, .045, '#f2c21c', 4, laga(0, MAL.h / 2, -MAL.b + i * MAL.b / 9), .004); const m = new T.Mesh(B.geo(), sm); m.castShadow = true; m.position.z = MAL.b; g.add(m); g.position.set(ox + x, Y, -MAL.b); scen.add(g); return g; }, GR = grind(X1 + 1.05), GL = grind(X0 - 1.05); GL.rotation.y = -1.9;
  framgras(scen, ox - 14, ox + X0 - .1, () => 0, () => 1.98, x => ss(ox - 14, ox - 6, x), v.gm);
  // stängslet, de stora träden, husen och lyktorna
  stangsel(scen, b, ox + X0 - 6, ox + X1 + 8, ZB - 2.4, bakY, 3.0); let tn = 0; const trad = (x, z, s) => v.träd(x + ox, z, tn++ % 3, s, floor(r() * 3)); for (let x = X0 - 8; x < X1 + 10; x += 4.2 + r() * 2.4) { trad(x, ZB - 5 - r() * 3, 1.7 + r() * .7); trad(x + 2, ZB - 11 - r() * 4, 2.1 + r() * .6); } for (const [x, z, s] of [[-12, -10, 1.4], [-5, -12, 1.6], [1, -9, 1.3], [7, -11, 1.5]]) trad(x, z, s); for (let x = X0 - 5; x < X1 + 8; x += 2.6 + r() * 1.6) v.buske(x + ox, ZB - 3.6 - r() * .6, 1.0 + r() * .5, floor(r() * 3)); tegelhus(b(4), ox + 2, bakY(ox + 2, -22) - .2, -22, 12); for (const x of [-8, 12, 36, 60]) lyktstolpe(b(x), ox + x, bakY(ox + x, ZB - 1.4), ZB - 1.4, 8);
  v.r = r0; return { GL, GR, bakY }; };

export function fotbollsplanen(scen) {
  const v = new Varld(scen, TEMAN.planen, { seed: 63, minX: -18, maxX: MYN + 18, har: false, skog: false, ridå: 0, land: [[-40, 0], [700, 0]], asfalt: [[-50, 15], [58, 900]], markMax: MYN + 60, sank: planSank, utanGras: (x, z) => x > MYN - 1 || planUtan(x, z) }), sm = v.sm, r = slump(31), Y = .02; v.mark = () => 0;
  const { GL, GR, bakY } = planBygge(v, scen); let opp = 0, opv = 1; framgras(scen, X1 + .1, MYN - .2, () => 0, () => 1.98, x => 1 - ss(MYN - 7, MYN, x), v.gm);
  { let tn = 0; for (const [x, z, s] of [[64, -9, 1.4], [70, -10, 1.3]]) v.träd(x, z, tn++ % 3, s, floor(r() * 3)); tegelhus(v.b(66), 68, bakY(68, -21) - .2, -21, 13); }
  // det som bara syns när kameran står bakom skytten: marken, stängslet och träden på kamerans egen sida
  const BAK = new T.Group(); { const B = new Bygg(905); langsida(B, X0, X1, ZF, Y, { korg: false }); const o = new T.Mesh(B.geo(), sm); o.castShadow = o.receiveShadow = true; BAK.add(o); const gr = new T.Mesh(new T.PlaneGeometry(150, 90).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: '#6f9f3c', roughness: 1 })); gr.position.set(X0 + 60, -.05, 2 + 45); gr.receiveShadow = true; BAK.add(gr); const fore = new Set(scen.children), r0 = v.r, ST = new Bygg(906); v.r = slump(78); v.b = () => ST; /* stammarna hör också hit, inte till banan */ let tn = 0; for (const [x, z, s] of [[60, 5, 1.5], [63.5, 9.5, 1.9], [60.5, 14, 1.7], [66, 17, 2.1], [58, 19, 1.8], [68, 6, 2.0], [71, 12, 2.2], [48, 14, 1.6], [40, 15.5, 1.7], [53, 16, 1.9]]) v.träd(x, z, tn++ % 3, s, floor(r() * 3)); v.r = r0; delete v.b; { const o = new T.Mesh(ST.geo(), sm); o.castShadow = o.receiveShadow = true; BAK.add(o); } for (const o of [...scen.children]) if (!fore.has(o)) BAK.add(o); scen.add(BAK); BAK.visible = false; }
  // skylten till tåget
  { const x = 67, B = v.b(x); B.ror(.05, .05, 2.3, '#6f787e', 4, laga(x, 1.1, -2.4), 10); const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#1c222c'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#fff'; g.font = '900 66px system-ui,Arial'; g.textAlign = 'center'; g.fillText('Stationen  →', 256, 86); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const o = new T.Mesh(new T.PlaneGeometry(2.2, .55), new T.MeshStandardMaterial({ map: t, roughness: .7 })); o.position.set(x, 2.1, -2.35); scen.add(o); }
  tunnel(scen, MYN, -1, 150, '#64883c').ram(v.b(MYN));

  // ---- bollen, målvakten och siktet ----
  const B0 = fotboll(R); scen.add(B0); const b = { x: XS, y: R, z: 0, vx: 0, vy: 0, vz: 0, fri: 0 };
  const MV = malvakt(scen), GP = new T.Vector3(), HB = new T.Vector3();
  const sikte = new T.Group(); { const lagg = (g, c, o) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: c, transparent: true, fog: false, depthTest: false })); m.renderOrder = 64 + o; sikte.add(m); return m; }; lagg(new T.RingGeometry(.185, .390, 40), '#14203c', 0); sikte.userData.ring = lagg(new T.RingGeometry(.225, .350, 40), '#ffffff', 1); lagg(new T.CircleGeometry(.100, 24), '#14203c', 0); sikte.userData.prick = lagg(new T.CircleGeometry(.064, 24), '#ffffff', 1); sikte.rotation.y = -PI / 2; sikte.visible = false; scen.add(sikte); }
  const FO = byggFordon(scen, sm);

  // ==== att samla: på vägen in och på vägen ut ====
  for (let x = 2.4; x < 17; x += 2.1) v.stjarnor.push([x, 1.0]); v.rad(58, 1.1, 61.6, 1.1, 4); v.äpple(13.2, 1.7); [...'ALMA'].forEach((q, i) => v.bokstav(q, [3.6, 7.4, 11.2, 15][i], [2.3, 2.4, 2.4, 2.3][i])); v.ord = 'ALMA';
  v.mål = { x: SLUT, y: .55, g: new T.Group(), ring: new T.Mesh() }; const U = v.slut(); U.mark = v.mark;

  // ==== straffarna ====
  // fas: vila (på väg in) · in (springer till punkten) · sikta · flyg · efter · byt · fel (missade båda) · slut
  const M = { fas: 'vila', T: 0, k: 0, tur: 0, ord: ['alma', 'luna'], mal: [0, 0], skott: [0, 0], res: [[], []], sz: 0, sy: .35, ladda: 0, mz: 0, my: 0, lut: 0, utfall: '', jub: 0, forsok: 0 }, ak = { alma: 9, luna: 9 }, SPAR = []; let c = null, hej = 0, parkerad = 0, va = 0, skak = 0, sv = 0;
  const vem = () => M.ord[M.tur], till = f => { M.fas = f; M.T = 0; }, visa = () => c?.straff?.(M.fas === 'vila' || M.fas === 'slut' && M.T > 1.6 ? null : { ord: M.ord, res: M.res, tur: M.fas === 'slut' ? -1 : M.tur, antal: SKOTT });
  const laggBoll = () => Object.assign(b, { x: XS, y: R, z: 0, vx: 0, vy: 0, vz: 0, fri: 0 }), nyttSikte = () => { Object.assign(M, { sz: 0, sy: .35, ladda: 0, vill: 0 }); SPAR.length = 0; }, omgang = () => { Object.assign(M, { tur: 0, mal: [0, 0], skott: [0, 0], res: [[], []], jub: 0 }); laggBoll(); nyttSikte(); };
  const nolla = () => { omgang(); Object.assign(M, { fas: 'vila', T: 0, k: 0, ord: ['alma', 'luna'], mz: 0, my: 0, lut: 0, utfall: '', forsok: 0 }); hej = va = parkerad = 0; opp = 0; opv = 1; MV.lage = 'sta'; visa(); };
  /** Når målvakten bollen? z och y är där bollen passerar mållinjen, från är där han stod när skottet gick */
  const nar = (z, y, fran, T) => { const d = abs(z - fran), n = (MVNAR + MVHAST * max(0, T - MVREA)) * (y > 1.5 ? mix(1, .74, clamp((y - 1.5) / .45)) : y < .5 ? .94 : 1); return d < n; };
  const skjut = S => { const z = M.sz, y = M.sy; M.skott[M.tur]++; ak[S.vem] = 0; c.ljud.boll(9); c.P.ring(b.x, b.y + .1, '#ffffff', .3, 8); c.P.gnistor(b.x, b.y, 10, '#ffffff', 4); c.P.damm(b.x - .2, 0, 4, .5, '#bfe0a0'); c.skak(.14);
    const st = abs(abs(z) - MAL.b) < .13 && y < MAL.h + .1 || abs(y - MAL.h) < .13 && abs(z) < MAL.b + .1, inne = abs(z) < MAL.b - .12 && y < MAL.h - .12; M.utfall = st ? 'stolpe' : !inne ? 'utanfor' : nar(z, y, M.mz, TFLYG) ? 'raddning' : 'mal'; M.fz = M.mz; M.z = z; M.y = y; till('flyg'); };
  const landa = S => { const u = M.utfall, V = 7.8 / TFLYG; b.fri = 1; if (u === 'mal') { M.mal[M.tur]++; M.res[M.tur].push(1); M.jub = 1; Object.assign(b, { vx: 5, vy: -1, vz: M.z * .4 }); skak = 1; S.perfekt('straff', 60); c.poang(M.skott[M.tur] === 1 ? 2500 : 1500); c.visa('MÅL!', true); c.ljud.heja(); c.ljud.pang(); c.skak(.6); c.P.konfetti(X1 - 2, 3, 80); c.P.konfetti(X1 - 6, 4, 50); }
    else { M.res[M.tur].push(0); S.inkassera(); if (u === 'raddning') { b.fri = 0; M.fast = 1; c.ljud.boll(9); c.ljud.vid?.(b.x).pang?.(.5); c.P.gnistor(b.x, b.y, 14, '#ffb45a', 5); c.skak(.25); } else if (u === 'stolpe') { Object.assign(b, { x: X1 - .3, vx: -7, vy: 2.4, vz: sign(M.z || 1) * 1.6 }); c.ljud.boll(3); c.ljud.skarv?.(1); skak = 1; c.visa('Stolpe!', false); c.skak(.3); } else { Object.assign(b, { vx: V * .5, vy: 1, vz: M.z * .9 }); c.ljud.oj?.(); } }
    till('efter'); visa(); };

  Object.assign(U, { rytm: true, hogt: false, golvF: '#6fa03a', studsvag: [], minK: 3.2, maxK: 1e4, slut: SLUT, maxX: MYN + 18, rullar: { eko: 1, vid: [MYN + 42, -42] }, sjunger() {}, lugn: () => false, oro: () => M.fas === 'vila' ? 0 : .3, M, b, MV, nar,
    // under straffarna står kameran bakom skytten och ser rakt mot målet
    vrid: () => va, kamera: () => M.k > .02 && M.fas !== 'slut' ? { x: mix(XS - 3, XS + 2.2, M.k), d: mix(1.4, -4.3, M.k), upp: mix(0, -.85, M.k), k: 3.4 } : null,
    inifran() { hej = 1; }, ater() { nolla(); }, tillbaka(S) { Object.assign(S, { x: clamp(S.x, 3, X1 - 3), y: 0, vx: 0, vy: 0, mark: true, dod: 0, p: null }); }, kanBytas: () => M.fas === 'vila' || M.fas === 'slut',
    akt: q => { const st = M.fas !== 'vila' && !(M.fas === 'slut' && M.T > 1.6) && !(M.fas === 'in' && q === c?.vem); return ak[q] < .24 ? { akt: 'boll', bk: 1 + ak[q] / .24 * .34, typ: () => 0, vand: PI / 2 } : M.jub && M.T > .2 && M.T < 1.7 ? { jubel: true, ...(st ? { vand: PI / 2 - (q === vem() ? .9 : -.5) } : {}) } : st ? { vand: q === vem() ? PI / 2 - .10 : PI / 2 + .55, titta: 0 } : null; },
    // den som väntar på sin tur står en bit bredvid
    medspelare(f, dt, S) { if (M.fas === 'vila' || M.fas === 'slut' && M.T > 1.4) { if (sv > .01) { sv = mjuk(sv, 0, 5, dt); f.z = mix(f.z, -2.5, sv); } return; } sv = mjuk(sv, 1, 3.2, dt); const x = XS - 2.0; f.x0 = f.x0 ?? f.x; const gx = mix(f.x, x, sv); f.vx = sv < .93 ? 5 : 0; f.x = gx; f.y = 0; f.vy = 0; f.mark = true; f.dir = 1; f.z = mix(f.z, -2.5, sv); f.h = { mark: true, kryp: false }; },
    steg(dt, t, S, q) { c = q; c.vem = S.vem; this.minK = 3.2; for (const e in ak) ak[e] += dt; M.T += dt; hej += dt; S.skate = null; stallFordon(FO, q, S, !q.spelar && M.fas === 'slut', parkerad ? { alma: [SLUT - .6, 0, -.95], luna: [SLUT + .8, 0, -.95] } : PARK); if (M.fas === 'slut' && M.T > 1.5) parkerad = 1; q.ljud.hjul?.(0);
      if (M.fas === 'vila' && q.spelar && S.x > X0 + 1.6 && S.mark) { M.ord = S.vem === 'alma' ? ['alma', 'luna'] : ['luna', 'alma']; omgang(); till('in'); q.ljud.start?.(); visa(); }
      const straff = M.fas !== 'vila' && M.fas !== 'slut';
      S.styr = straff ? (d, i) => { S.vy = 0; S.y = 0; S.mark = true; S.p = null; S.dir = 1; S.sikte = null; S.trygg = S.x; S.kryp = S.rutsch = S.glid = false; const mx = XS - (ak[S.vem] < .5 ? .42 : .95);
        if (M.fas === 'in') { const k = mx - S.x; S.vx = mjuk(S.vx, clamp(k * 3, 0, 7.2), 8, d); S.x += S.vx * d; if (k < .12) { S.vx = 0; till('sikta'); nyttSikte(); } S.buf = 0; }
        else { S.vx = 0; S.x = mjuk(S.x, mx, 16, d); if (M.fas === 'sikta' && q.spelar) { M.sz = clamp(M.sz + i * 2.9 * d, -1.8, 1.8); if (S.buf > 0) M.vill = 1; if (!S.hall) M.vill = 0; if (M.vill && !M.ladda && M.T > .25) { M.ladda = 1e-4; M.vill = 0; S.buf = 0; q.ljud.tickar?.(.4); } if (M.ladda) { M.ladda += d; M.sy = min(2.75, .35 + max(0, M.ladda - .07) * 3.3); if (!S.hall || M.ladda > .95) { S.buf = 0; skjut(S); } } } else S.buf = min(S.buf, 0); }
        return true; } : null;
      // målvakten ser siktet en stund för sent och går efter det
      if (M.fas === 'sikta') { SPAR.push([t, M.sz]); while (SPAR.length > 2 && SPAR[1][0] < t - MVSEN) SPAR.shift(); const m = clamp((SPAR[0][0] <= t - MVSEN ? SPAR[0][1] : 0) * .45, -.55, .55) + .07 * sin(t * 2.3); const fa = MVFART * (M.ladda ? .30 : 1) * dt; /* när skytten laddar stannar han till och gör sig redo */ M.mz += clamp(m - M.mz, -fa, fa); M.my = mjuk(M.my, 0, 12, dt); M.lut = mjuk(M.lut, 0, 9, dt); MV.lage = M.ladda ? 'beredd' : 'redo'; MV.boll = null; }
      if (M.fas === 'flyg') { const u = clamp((M.T - .10) / TFLYG); if (M.T > .10) { b.x = mix(XS, X1 - (M.utfall === 'raddning' ? .8 : .15), u); b.z = M.z * u; b.y = mix(R, M.y, u) + .34 * 4 * u * (1 - u) * (M.y < .8 ? .35 : .6); }
        // han kastar sig: hinner han fram möter handskarna bollen, annars kommer han för sent
        const e = ss(MVREA, TFLYG, M.T - .10); if (M.T - .10 > MVREA) { const d = M.z - M.fz, kom = M.utfall === 'raddning' ? 1 : .80, a = clamp(d * .98 * kom, -1.30, 1.30); M.lut = a * e; const h = RACK, lag = M.y < 1.1; /* låga skott: han kastar sig längs marken i stället för uppåt */ M.mz = M.fz + (d * kom - sin(a) * h * (lag ? .80 : .92)) * e; M.my = max(0, (lag ? .26 * abs(sin(a)) : M.y * kom - cos(a) * h) * e); MV.lage = abs(d) < .35 && M.y < 1.5 ? 'beredd' : 'hopp'; if (M.utfall === 'raddning' && u > (lag ? .30 : .50)) MV.boll = HB.set(b.x, b.y + Y, b.z); }
        if (u >= 1) landa(S); }
      if (M.fas === 'efter' && M.fast) { /* landar, reser sig och håller stolt bollen mot bröstet */ const k = ss(.10, .30, M.T); M.my = max(0, M.my - 3.2 * dt); if (M.T > .35) { M.lut = mjuk(M.lut, 0, 8, dt); M.my = mjuk(M.my, 0, 9, dt); } MV.lage = M.T > .28 ? 'haller' : 'hopp'; /* bröstet i hans egen riktning, även när han ligger ner */ GP.set(X1 - .55 - .36, M.my + Y + 1.12 * cos(M.lut), M.mz + 1.12 * sin(M.lut)); HB.lerp(GP, 1 - exp(-(4 + 14 * k) * dt)); MV.boll = HB; b.x = HB.x; b.y = HB.y - Y; b.z = HB.z; }
      if (M.fas !== 'efter' && M.fas !== 'flyg') { M.fast = 0; MV.boll = null; }
      if (M.fas === 'efter') { if (M.fast) void 0; else if (M.T > .35) { M.lut = mjuk(M.lut, 0, 5, dt); M.my = mjuk(M.my, 0, 9, dt); MV.lage = M.utfall === 'mal' ? 'ledsen' : 'redo'; if (M.T > .8) M.mz = mjuk(M.mz, 0, 3, dt); } else M.my = max(0, M.my - 2.4 * dt);
        if (M.T > 1.75) { M.jub = 0; if (M.mal[M.tur]) { if (M.tur) { till('slut'); MV.lage = 'jubel'; M.jub = 1; q.poang(1000); q.ljud.heja(); q.P.konfetti(X1 - 4, 4, 120); } else { M.tur = 1; till('byt'); } } else if (M.skott[M.tur] >= SKOTT) { till('fel'); M.forsok++; } else { laggBoll(); nyttSikte(); till('sikta'); } visa(); } }
      if (M.fas === 'byt') { if (M.T > .05 && S.vem !== vem()) q.vaxla(); if (M.T > .9) { laggBoll(); nyttSikte(); till('sikta'); visa(); } M.lut = mjuk(M.lut, 0, 6, dt); MV.lage = 'redo'; }
      // båda skotten borta: ett hjärta mindre, och så börjar de om
      if (M.fas === 'fel') { MV.lage = 'jubel'; if (!M.hj) { M.hj = 1; M.kvar = q.tappaHjarta(); q.ljud.tappad(); } if (M.T > 1.8) { M.hj = 0; if (!M.kvar) return q.borjaOm(); omgang(); if (S.vem !== vem()) q.vaxla(); till('sikta'); visa(); } } else M.hj = 0;
      if (M.fas === 'vila') { MV.lage = 'sta'; M.mz = mjuk(M.mz, 0, 3, dt); }
      if (M.fas === 'slut') { M.jub = M.T < 1.6 ? 1 : 0; MV.lage = 'jubel'; M.mz = mjuk(M.mz, 2.4, 2.4, dt); if (M.T > .8 && opp === 0) { opp = .01; q.ljud.skarv?.(1); } if (opp) opp = min(1, opp + dt * 1.3); if (q.spelar && opp < .7) S.x = min(S.x, X1 - .8); if (M.T > 1.6 && !M.dold) { M.dold = 1; visa(); } } else M.dold = 0;
      M.k = mjuk(M.k, straff ? 1 : 0, straff ? 2.2 : 2.8, dt); va = -1.33 * ss(0, 1, M.k); BAK.visible = M.k > .22;
      // bollen efter skottet: nätet, stolpen eller gräset
      if (b.fri) { const n = max(1, Math.ceil(dt * 90)), h = dt / n; for (let i = 0; i < n; i++) { b.vy -= G * h; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h; if (b.y < R) { b.y = R; if (b.vy < -1.6) { if (b.vy < -3) q.ljud.boll(8); b.vy *= -.55; } else b.vy = 0; b.vx *= exp(-1.4 * h); b.vz *= exp(-1.4 * h); } if (b.x > X1 + .78 && opp < .5) { b.x = X1 + .78; b.vx = -abs(b.vx) * .12; b.vz *= .4; } } }
      const vx = b.x - (b.px ?? b.x), vz = b.z - (b.pz ?? b.z); b.px = b.x; b.pz = b.z; if (abs(vx) < 2) { B0.rotateOnWorldAxis(AX, -vx / R); B0.rotateOnWorldAxis(AZ, vz / R); } B0.position.set(b.x, b.y + Y, b.z); B0.visible = !(M.fas === 'slut' && M.T > 4);
      MV.rita(dt, t, X1 - .55, M.my + Y, M.mz, M.fas === 'slut' ? -.6 : -PI / 2, M.lut);
      const vs = M.fas === 'sikta'; sikte.visible = vs; if (vs) { const g = M.ladda ? 1 : 0; sikte.position.set(X1 - .1, M.sy, M.sz); sikte.scale.setScalar(1 + .06 * sin(t * 5) * (1 - g)); for (const e of ['ring', 'prick']) sikte.userData[e].material.color.set(M.sy > MAL.h - .1 || abs(M.sz) > MAL.b - .1 ? '#ff3020' : g ? vem() === 'alma' ? '#3ab4ff' : '#ff6ab4' : '#ffffff'); }
      opv = mjuk(opv, straff || M.fas === 'slut' ? 0 : 1, 4, dt); GL.rotation.y = -1.9 * opv; GR.rotation.y = 1.9 * ss(0, 1, opp); skak = max(0, skak - dt * 1.4); GR.position.x = X1 + 1.05 + .10 * skak * sin(t * 55); } });
  return nolla(), U;
}
const AX = new T.Vector3(0, 0, 1), AZ = new T.Vector3(1, 0, 0);
