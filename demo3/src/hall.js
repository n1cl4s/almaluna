// Extreme Zones hinder. Fem rum, och varje rum har sin egen leksak och slutar med en egen händelse: armgången och linbanan, ringarna och jätteringen, bollarna och jättebollen som jagar,
// kombohallen, och till sist stängningen i mörkret med pallar som faller och block som skjuter iväg. Ett hinder hör hemma i ETT rum. Upprepa det inte i ett annat.
import * as T from 'three'; import { laga } from './bygge.js'; import { epik } from './epik.js'; import { bana as flykt, sikte } from './studsvag.js';
const { sin, cos, PI, abs, min, max, floor, hypot, sign } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const ROD = '#c20e1e', SVART = '#1b1c20', rnd = s => { s = sin(s * 127.1 + 3.7) * 43758.5; return s - floor(s); };
export const ARMFART = 6.2 /* m/s i armgången */, RINGAV = 6.3, HAND = 1.86, HANG_Y = 4.1; // händernas höjd över fötterna och stångens höjd över golvet

// ---- kombohallen: EN lång väg som ägaren har bestämt. Studsmattor, upp i riggen, studsmatta, över hinder, studsmatta, över hinder, jättestudsmattan, fem ringar och ner igen ----
// s = studsmatta [höjd], rigg = armgång [stångens höjd, längd], h = hinder på golvet [höjd], J = jättestudsmattan, r = ring [händernas höjd], R = jättering, g = gunga [höjd], l = linbana [höjd, längd, höjd i slutet]. Golvet går hela vägen under, så den som missar springer vidare till nästa matta
export const FLODE = [['s', .36], ['s', .36], ['s', 1.1], ['s', 1.9], ['rigg', 5.9, 7.5], ['s', .36], ['h', 1.4], ['s', .36], ['h', 1.8], ['J', .62], ['r', 8.2], ['r', 8.2], ['r', 8.2], ['r', 8.2], ['r', 8.2], ['s', 1.9], ['s', .36],
  // andra halvan: trappa upp till linbanan, jättestudsmattan, tre gungor, två stänger uppför, jätteringen och ner
  ['s', 1.3], ['s', 2.5], ['l', 6.4, 17, 3.7], ['s', .36], ['h', 1.6], ['J', .62], ['g', 4.6], ['g', 5.2], ['g', 4.8], ['rigg', 6.9, 4.5], ['rigg', 7.9, 4.5], ['R', 8.3], ['s', 2.4], ['s', .36]];
// fötternas höjd när man är där, och avståndet till nästa: så långt ett hopp i full fart bär
const HANGS = new Set(['rigg', 'r', 'R', 'l']), fot = q => HANGS.has(q[0]) ? q[1] - 1.96 : q[1];
export const FLODEX = (() => { let x = 2.5, f = null; const ut = []; for (const q of FLODE) { if (q[0] === 'h') { ut.push(null); continue; } if (f) { const dy = fot(q) - fot(f); x += f[0] === 'rigg' ? f[2] + (q[0] === 'rigg' ? 4.6 : q[0] === 'R' ? 6.4 : 6.6) : f[0] === 'l' ? f[2] + 6.8 : f[0] === 'R' ? 9 : f[0] === 'r' && q[0] === 'r' ? 6.3 : max(7.1, .1 + 8.05 * sikte(0, fot(f), { x: 7.1, y: fot(q), typ: 'studs' }).T) + .32 * max(0, min(1.2, dy)) - (q[0] === 'rigg' || q[0] === 'l' ? 1 : 0); } ut.push(x); f = q; } return ut.map((v, i) => v ?? (ut[i - 1] + ut[i + 1]) / 2); })(), FLYTW = FLODEX.at(-1) + 6;
// ---- banans ritning: fem rum. Först en sak i taget, sedan två ihop, till sist allt ----
export const ritning = () => {
  let x = 9; const G = [], O = [], rum = [0], ramper = [], grop = w => { G.push([x, x + w]); x += w; }, op = (n, o = {}) => O.push({ n, x, ...o });
  const c = {
    golv(w = 3.5) { x += w; return c; }, kub() { op('kub'); x += 1; return c; },
    glipa(w) { op('glipa', { w }); grop(w); return c; },
    bar(w, s = [], ö = {}) { op('bar', { w, s, ...ö }); grop(w); return c; },
    stegar(n, s = []) { const w = n * 6.2 - .6; op('stegar', { w, k: n, s }); grop(w); return c; },
    ringar(k, upp = 0) { const w = k * RINGAV + 2.2; op('ringar', { w, k, upp }); grop(w); return c; },
    fall(k) { const w = k * 3 + 1.4; op('fall', { w, k }); grop(w); return c; },
    hissar() { op('hissar', { w: 9.4 }); grop(9.4); return c; },
    lina(w = 20, y = 4.75) { op('lina', { w, y }); grop(w); return c; }, storring(k = 1) { const w = 13 + (k - 1) * 9.6; op('storring', { w, k }); grop(w); return c; }, skjut(w = 13, k = 1) { op('skjut', { w, k }); grop(w); return c; },
    korta(k) { const w = k * 5.6 + .6; op('korta', { w, k }); grop(w); return c; },
    // från den riktiga hallen: ninjaväggar, wall jump, kubparkour, halfpipe och tumbling line
    ninja(k) { const w = k * 3.4 + 2.2; op('ninja', { w, k }); grop(w); return c; }, schakt() { op('schakt'); x += 10; return c; }, kuber(k) { const w = k * 3.9 + .8; op('kuber', { w, k }); grop(w); return c; },
    pipe(w) { op('pipe'); ramper.push([x, x + 6]); x += 6; grop(w); return c; }, tumbling(w) { op('tumbling', { w }); x += w; return c; },
    jaga(w) { op('jaga', { w }); return c; }, bok(b, dx = 0, y = 2) { op('bok', { b, dx, y }); return c; }, nytt() { rum.push(x); return c; },
    säck(k = 1) { op('säck', { k }); x += k * 3.4 + 1; return c; }, bom(k = 1) { op('bom', { k }); x += 7; return c; },
    kanon(w = 14, s = 0) { op('kanon', { w, s }); x += w; return c; },
    block() { op('block'); x += 4.2; return c; }, mat(y = 1.4) { op('mat', { y }); return c; }, mål() { x += 5; op('mål'); return c; },
    // kombohallen: mattorna på golvet är den lätta vägen, dukarna och gungorna ovanför är kombovägen
    flyt() { op('flyt'); x += FLYTW; return c; },
  };
  // Hela banan ska ta ungefär tre minuter när man gör allt rätt (ägarens mål). Hindren är hämtade från en riktig trampolinhall
  // 1. Armgången: över, uppför, förbi en säck, från stång till stång, och ninjaväggarna. Händelsen: wall jump upp i taket och linbanan hela vägen ner
  c.kub().golv(8).glipa(4).golv(5).bar(9).golv(6).stegar(3).golv(4).mat().golv(3).bar(14, [.5]).golv(9).ninja(12).golv(8).mat().korta(4).golv(8).schakt().bok('Z', 22, 8.0).lina(46, 15.2).golv(5).nytt();
  // 2. Ringarna i svartljus: två, sedan uppåt. Händelsen: tre jätteringar över en enda lång grop
  c.golv(5).ringar(2).golv(9).mat().ringar(3, .55).golv(9).tumbling(36).golv(6).mat().bok('O', 9, 4.2).storring(3).golv(6).nytt();
  // 3. Bollarna och kubparkouren: rulla, ducka för bommen, säckarna, kuberna och halfpipen. Händelsen: jättebollen jagar dem till gropen, där den trillar i
  c.golv(3).kanon(14).golv(4).bom().golv(3).mat().säck(4).golv(5).kuber(6).golv(7).pipe(11).golv(6).mat().golv(6).jaga(80).golv(9).kub().golv(8).block().golv(8).kub().golv(3.4).kub().golv(9).block().golv(9).kub().golv(6).bok('N', 2, 3.4).golv(5.8).glipa(5.6).golv(7).nytt();
  // 4. Kombohallen
  c.flyt().golv(4).mat().nytt();
  // 5. Stängning: ljuset går, golvet sviker och blocken skjuter iväg. Händelsen: den långa bron som rasar bakom dem, och ninjaväggarna en sista gång, i mörkret
  c.golv(7).fall(4).golv(7).skjut(13).golv(7).hissar().golv(6).mat().skjut(28, 2).golv(8).fall(10).golv(6).mat().bok('E', 8, 3).golv(2).ninja(10).golv(9).pipe(11).golv(6).glipa(5.6).golv(4).mål(); rum.push(x);
  return { G, O, slut: x, rum, ramper, ramp: q => { for (const [a, b] of ramper) if (q > a && q < b) return 2.6 * ((q - a) / (b - a)) ** 2.2; return 0; } };
};

export function hinder(scen, v, R, hj) {
  const E = { kanoner: [], blommor: [], löv: [], fi: [], mynt: [], luftK: 0, tid: 0, mynten: 0, utanLjus: true, noder: [], zoner: [] }, stänger = [], ringar = [], fara = [], bollar = [], väg = [], spärr = [], linor = [], block = [], tic = [], tumlor = [], igrop = x => R.G.some(([a, b]) => x > a && x < b), M = new T.MeshStandardMaterial({ vertexColors: false, color: '#fff' });
  const mynt = () => {} /* inga hjärtmynt: ägaren vill inte ha dem */, rep = (B, x, y, z, y2 = 13) => B.mellan([x, y, z], [x, y2, z], .02, .02, SVART, 4, 5);
  // ---- delarna ----
  const stång = (x0, x1, y) => { const B = v.b(x0); for (const z of [-.34, .34]) { B.mellan([x0, y, z], [x1, y, z], .05, .05, '#23242a', 4, 9); for (const x of [x0, x1]) rep(B, x, y, z); } for (let x = x0 + .2; x < x1; x += .45) B.mellan([x, y, -.34], [x, y, .34], .035, .035, '#8a8e9a', 4, 7); for (const x of [x0, x1]) B.lada(.2, .24, .95, ROD, 0, laga(x, y, 0), .06); const b = { x0, x1, y, typ: 'stång' }; stänger.push(b); väg.push({ t: 'bar', b }); return b; };
  // boxsäcken svänger in och ut ur bilden: man går när den är borta från gången
  const säck = (x, y, fas = 0, f = 2.5) => { const topp = y + 4.7, g = v.obj(B => { B.mellan([0, 0, 0], [0, -4, 0], .03, .03, '#777b88', 4, 6).ror(.34, .34, 1.15, ROD, 0, laga(0, -4.7, 0), 20).klot(.34, ROD, 0, laga(0, -4.13, 0), 2).klot(.34, ROD, 0, laga(0, -5.27, 0), 2); for (const q of [-.3, .3]) B.ror(.352, .352, .09, '#ffffff', 0, laga(0, -4.7 + q, 0), 20); B.ror(.355, .355, .3, SVART, 0, laga(0, -4.7, 0), 20); }); g.position.set(x, topp, 0); v.b(x).lada(.5, .2, .5, '#2a2832', 4, laga(x, topp, 0), .05);
    const z = t => sin(.43 * sin(t * f + fas)) * 4.7; fara.push({ x, typ: 'säck', rita: t => { g.rotation.x = -.43 * sin(t * f + fas); }, träff: (px, py, t) => abs(px - x) < .62 && py < y + .85 && py + 1.7 > y - .85 && abs(z(t)) < .62 }); };
  // snurrbommen: en vadderad arm runt en stolpe, den sveper över golvet
  const bom = (x, k, fas = 0) => { const y = 2.75, L = k > 1 ? 1.9 : 2.45, w = k > 1 ? 1.3 : 2.2, g = v.obj(B => { for (let i = 0; i < k; i++) { const s = i ? -1 : 1; B.mellan([0, 0, 0], [s * L, 0, 0], .17, .17, ROD, 0, 14).klot(.27, '#ffffff', 0, laga(s * L, 0, 0), 2); for (const q of [.35, .6]) B.lagg(new T.TorusGeometry(.175, .03, 6, 16).rotateY(PI / 2), '#ffffff', 0, laga(s * L * q, 0, 0)); } B.klot(.34, SVART, 4, laga(0, 0, 0), 2); }); g.position.set(x, y, 0); v.b(x).mellan([x, 0, -1.2], [x, y, -1.2], .13, .13, '#3a3d48', 4, 12).mellan([x, y, -1.2], [x, y, 0], .1, .1, '#3a3d48', 4, 10).lada(1.3, .2, 1, '#3a3d48', 4, laga(x, .1, -1.2), .05);
    const a = t => -t * w + fas; fara.push({ x, typ: 'bom', rita: t => { g.rotation.z = a(t); }, träff: (px, py, t) => { for (let i = 0; i < k; i++) { const q = a(t) + i * PI, ex = cos(q), ey = sin(q); for (const h of [.35, .85, 1.35]) { const dx = px - x, dy = py + h - y, u = clamp(dx * ex + dy * ey, 0, L); if (hypot(dx - ex * u, dy - ey * u) < .44) return true; } } return false; } }); };
  const kanon = (x0, x1, fas) => { const fart = 6.2, T0 = 2.05, r = .33, n = Math.ceil((x1 - x0) / fart / T0) + 1, B = v.b(x1), y = r; B.lada(1.2, 1.5, .9, '#2c2e37', 4, laga(x1 + .1, .75, -1.35), .12).mellan([x1 + .1, .75, -.9], [x1 - .45, .55, -.2], .36, .42, ROD, 0, 18).lagg(new T.TorusGeometry(.42, .07, 8, 22).rotateY(PI / 2 + .6), '#ffffff', 0, laga(x1 - .42, .55, -.24));
    for (let i = 0; i < n; i++) { const o = new T.Mesh(new T.SphereGeometry(r, 24, 16).rotateX(.7), hj.bollM); o.castShadow = true; scen.add(o); bollar.push({ o, r, x0, x1, y, i, n, fas, T0, fart, varv: -1, borta: false, läge(t) { const u = (t + fas) / T0 + i, q = ((u % n) + n) % n; return { x: x1 - .5 - q * T0 * fart, varv: floor(u / n) }; } }); } };
  // Ringen hänger nästan stilla tills man tar den. Då svingar den fram på två slag, och språnget bär till nästa ring på slaget. Så är man aldrig i otakt med en ring, hur man än kommer
  const ring = (x, fas, { L = 4.1, y = HANG_Y, amp = .48, r0 = .24, typ = r0 > .3 ? 'jättering' : 'ring' } = {}) => { const y0 = y + L, g = v.obj(B => B.mellan([0, 0, 0], [0, -L + .2, 0], .028, .028, SVART, 0, 6).lagg(new T.TorusGeometry(r0, r0 * .23, 10, 26), r0 > .3 ? '#ff5ad0' : '#7affe0', 12, laga(0, -L - .04, 0, 0, .5))); g.position.set(x, y0, 0); v.b(x).lada(.7, .16, .5, '#2a2c32', 4, laga(x, y0, 0), .04); rep(v.b(x), x, y0, 0);
    const r = { typ: 'ring', x, px: x, py: y, stor: r0 > .3, vx: 0, vy: 0, a: 0, tag: null, los: null, nolla() { r.tag = r.los = null; r.vill = false; },
      ta(t, D) { Object.assign(r, { tag: { t, D, a0: clamp(r.a, -.25, .15) }, los: null, vill: false }); }, slapp(t) { r.los = { t, a: r.a }; r.tag = null; },
      // u = hur långt in i svingen man är: 1 är längst fram
      u: t => r.tag ? (t - r.tag.t) / r.tag.D : 0,
      vinkel(t) { const G = r.tag, O = r.los; if (G) { const u = (t - G.t) / G.D; return u < 1 ? G.a0 + (amp - G.a0) * sin(PI / 2 * u) : amp * cos(PI / 2 * (u - 1)); } const vila = .03 * sin(t * 1.9 + fas); if (O) { const s = t - O.t; return vila + O.a * Math.exp(-1.1 * s) * cos(1.9 * s); } return vila; },
      vid(t) { const a = r.vinkel(t); return [x + sin(a) * L, y0 - cos(a) * L]; },
      rita(t, dt) { const [nx, ny] = r.vid(t); r.a = r.vinkel(t); g.rotation.z = r.a; r.vx = (nx - r.px) / max(dt, .004); r.vy = (ny - r.py) / max(dt, .004); r.px = nx; r.py = ny; } };
    r.nod = { typ, exakt: 1, x, y: y - HAND - .12, p: { yAt: () => r.py - HAND }, sikt: s => { const m = r.vid(tNu + s); return [m[0], m[1] - HAND - .12]; } }; E.noder.push(r.nod); ringar.push(r); väg.push({ t: 'ring', r }); return r; };
  const fotnod = x => E.noder.push({ typ: 'mark', exakt: 1, x, y: 0, p: { yAt: () => 0 } });
  const pall = (x, y) => { const w = .68, g = v.obj(B => { B.lada(w * 2, .3, 1.5, '#e8343e', 0, laga(0, -.15, 0), .08).lada(w * 2 - .1, .2, 1.4, '#7a141c', 0, laga(0, -.36, 0), .06).ror(.1, .1, 3, '#3a3d48', 4, laga(0, -1.9, 0), 10); }), p = v.platta({ x0: x - w, x1: x + w, y, typ: 'matta', stock: true }); E.löv.push({ p, g, x, y, w, t: 0 }); väg.push({ t: 'pall', p }); };
  // linbanan: händerna i ett handtag på en lutande vajer. Farten växer hela vägen och följer med i språnget
  const linbana = (x0, x1, y0, y1) => { const B = v.b(x0), yAv = q => y0 + (y1 - y0) * clamp((q - x0) / (x1 - x0)); B.mellan([x0 - 1, y0 + .1, 0], [x1 + 1, y1 - .1, 0], .05, .05, '#23242a', 4, 8); for (const q of [x0 - .8, x1 + .8]) B.mellan([q, 0, -1.3], [q, yAv(q) + .7, -1.3], .11, .11, ROD, 0, 12).mellan([q, yAv(q) + .1, 0], [q, yAv(q) + .5, -1.3], .07, .07, ROD, 0, 10);
    const g = v.obj(Q => Q.lada(.5, .16, .16, SVART, 4, laga(0, .06, 0), .04).mellan([-.34, -.12, 0], [.34, -.12, 0], .045, .045, '#ffd23a', 4, 10).mellan([0, .0, 0], [0, -.12, 0], .04, .04, SVART, 4, 8)), b = { x0, x1, y: y0, typ: 'stång', lina: 1, yAv, g, k: 0, pa: 0 }; g.position.set(x0 + .6, yAv(x0 + .6), 0); stänger.push(b); linor.push(b); väg.push({ t: 'bar', b }); for (let i = 1; i < 8; i++) { const q = x0 + (x1 - x0) * i / 8; v.rad(q, yAv(q) - 1.1, q, yAv(q) - 1.1, 1); } };
  // blocket som skjuter iväg när man landar på det (som i Celeste): en kort darrning, full fart till andra sidan, och långsamt tillbaka
  const skjutblock = (xa, xb) => { const w = 2.8, y = .55, g = v.obj(B => { B.lada(w, .5, 1.7, ROD, 0, laga(0, -.25, 0), .1).lada(w - .5, .04, 1.2, SVART, 0, laga(0, .0, 0), .01); for (const q of [-.55, .1, .75]) for (const e of [1, -1]) B.mellan([q - .25, .03, e * .36], [q + .1, .03, 0], .05, .05, '#ffffff', 12, 6); }), sp = v.b(xa); sp.mellan([xa - 1, y - .7, -.5], [xb + 1, y - .7, -.5], .07, .07, '#4a4d58', 4, 8).mellan([xa - 1, y - .7, .5], [xb + 1, y - .7, .5], .07, .07, '#4a4d58', 4, 8);
    const p = v.platta({ x0: xa - w / 2, x1: xa + w / 2, y, typ: 'gunga', w, runt: false }), k = { p, g, xa, xb, x: xa, lage: 0, t: 0 }; p.yAt = () => y; p.skjut = k; block.push(k); väg.push({ t: 'skjut', p }); v.rad(xa + 2.5, 1.5, xb - 1, 1.5, 4);
    k.steg = dt => { const S = c?.S, pa = S && S.p === p && S.mark; let n = k.x; k.t += dt; if (k.lage === 0 && pa) { k.lage = 1; k.t = 0; c.ljud.land(.6, false); } else if (k.lage === 1 && k.t > .24) { k.lage = 2; k.t = 0; c.ljud.pang(); c.skak(.25); } else if (k.lage === 2) { const u = min(1, k.t / ((xb - xa) / 13)); n = xa + (xb - xa) * u * u * (3 - 2 * u) ; if (u >= 1) { k.lage = 3; k.t = 0; c?.ljud.land(.8, false); } } else if (k.lage === 3 && k.t > 1.3 && !pa) n = max(xa, k.x - 5 * dt); if (k.lage === 3 && n <= xa) { k.lage = 0; }
      p.vx = n - k.x; k.x = n; p.cx = n; p.cy = y; /* systern bakom räknar sin plats från cx: saknas den blir kameran ogiltig */ p.x0 = n - w / 2; p.x1 = n + w / 2; g.position.set(n + (k.lage === 1 ? .05 * sin(k.t * 90) : 0), y, 0); }; v.rorliga.push((t, dt) => k.steg(dt)); };
  // ninjabanan: kameran går runt och ser dem framifrån, och väggarna står växelvis till höger och vänster. djupAv ger sidan som en kurva av x, så att båda systrarna följer samma väg
  const SIDA = 1.45, ninja = (x, i, P) => { const s = i % 2 ? 1 : -1, B = v.b(x), M = new T.Matrix4().makeTranslation(x, 1.75, s * 2.12).multiply(new T.Matrix4().makeRotationX(s * .16)); B.lada(2.1, 4.7, .42, ROD, 0, M, .08); B.lada(1.7, 4.4, .1, SVART, 0, M.clone().multiply(new T.Matrix4().makeTranslation(0, 0, -s * .2)), .04); for (const q of [-1.2, .1, 1.4]) B.lada(1.1, .1, .06, '#ffffff', 0, M.clone().multiply(new T.Matrix4().makeTranslation(0, q, -s * .26)), .02);
    P.push({ x, y: 1.9 + (i % 2) * .3, sida: s }); if (!i) väg.push({ t: 'bar', b: { x0: x - .5, y: 1.9 + HAND } }); };
  // tornet: ingen stege och inget rep, bara två väggar. Varje studs bär över till den andra väggen och en bit upp, hela vägen till taket
  const TAK = 13.6, schakt = x => { const B = v.b(x), V = (a, b, y0, y1) => { B.lada(b - a, y1 - y0, 2.2, SVART, 0, laga((a + b) / 2, (y0 + y1) / 2, -.25), .08); for (const z of [.86, -1.36]) B.lada(b - a + .04, y1 - y0, .06, ROD, 0, laga((a + b) / 2, (y0 + y1) / 2, z), .02); };
    V(x + .6, x + 1.5, 2.3, TAK + 2.4); V(x + 5.2, x + 6, 0, TAK); for (const q of [x + .8, x + 1.3]) rep(B, q, TAK + 2.4, 0, 24); B.lada(4.4, .3, 2.2, ROD, 0, laga(x + 7.3, TAK - .15, -.25), .06); for (const q of [x + 6.6, x + 9.1]) B.mellan([q, 0, -1.1], [q, TAK, -1.1], .09, .09, SVART, 4, 10); B.lada(3.4, .16, 1.9, ROD, 0, laga(x + 3.35, .08, -.1), .06);
    const P = []; for (let i = 0; i < 8; i++) { const h = i % 2 === 0, y = 1.5 + i * 1.5; P.push({ x: h ? x + 4.94 : x + 1.78, y, sida: h ? 1 : -1 }); /* en platta där varje fot ska sättas */ B.lada(.1, .85, 1.5, i % 4 < 2 ? ROD : '#ffffff', 0, laga(h ? x + 5.2 : x + 1.5, y + .5, -.2), .03); if (i) v.rad(x + 3.35, y + .5, x + 3.35, y + .5, 1); }
    v.platta({ x0: x + 5.2, x1: x + 9.5, y: TAK, typ: 'sten' }); spärr.push({ x0: x + 5.2, x1: x + 6, y: TAK + .1, y0: -9 }); tic.push({ typ: 'torn', P, a: x + 1.5, b: x + 5.2, slut: [x + 7.4, TAK], h: 1.5 }); };
  // kubparkour: svarta lådor med röda kanter, olika höga
  const kuber = (x, k) => { for (let i = 0; i < k; i++) { const a = x + 2.1 + i * 3.9, y = [.8, 1.7, 1.0, 2.3, 1.3, .7][i % 6], B = v.b(a); B.lada(1.9, y + 3, 1.7, '#26262c', 0, laga(a, (y - 3) / 2, -.1), .04); for (const q of [-.93, .93]) B.lada(.09, y + 3, 1.76, ROD, 0, laga(a + q, (y - 3) / 2, -.1), .02); B.lada(2.0, .08, 1.8, '#e8e4de', 0, laga(a, y - .03, -.1), .02); for (const q of [-.5, 0, .5]) B.lada(.12, .12, .03, '#e8e4de', 0, laga(a + q, y - .45, .76), .03); const p = v.platta({ x0: a - .95, x1: a + .95, y, typ: 'sten', stock: true }); väg.push({ t: 'pall', p }); v.rad(a, y + 1.1, a, y + 1.1, 1); } };
  // halfpipen: en svart båge med röd linje. Farten uppför den kastar iväg dem med en volt
  const pipe = ([x0, x1]) => { const B = v.b(x0), n = 16, P = i => { const q = x0 + (x1 - x0) * i / n; return [q, i ? R.ramp(min(q, x1 - .001)) : 0]; }; for (let i = 0; i < n; i++) { const [ax, ay] = P(i), [bx, by] = P(i + 1), l = hypot(bx - ax, by - ay), m = laga((ax + bx) / 2, (ay + by) / 2 - .08, -.25, 0, 0, Math.atan2(by - ay, bx - ax)); B.lada(l + .03, .16, 2.9, SVART, 0, m, .01); for (const z of [.98, -1.5]) B.lada(l + .03, .18, .09, ROD, 0, laga((ax + bx) / 2, (ay + by) / 2 - .06, z, 0, 0, Math.atan2(by - ay, bx - ax)), .01); if (i > 3) B.lada((x1 - x0) / n + .01, ay, 2.5, '#2c2e37', 0, laga((ax + bx) / 2, ay / 2 - .1, -.25), .01); } for (let i = 0; i < 5; i++) v.rad(x1 + 1.5 + i * 1.8, [4.6, 5.6, 5.9, 5.4, 4.0][i], x1 + 1.5 + i * 1.8, [4.6, 5.6, 5.9, 5.4, 4.0][i], 1); };
  // tumbling line: EN lång studsmatta. Den som springer in på den börjar studsa av sig själv, och trycker man i takt bär varje studs till nästa kryss
  const KRYSS = 6, tumbling = (x, w) => { const B = v.b(x), Y = .36; for (const z of [.78, -.98]) B.lada(w, .15, .17, ROD, 0, laga(x + w / 2, Y - .03, z), .05); for (const q of [.1, w - .1]) B.lada(.18, .15, 1.9, ROD, 0, laga(x + q, Y - .03, -.1), .05); for (let q = .4; q < w; q += 3.2) for (const z of [.72, -.92]) B.mellan([x + q, 0, z], [x + q, Y - .08, z], .045, .045, SVART, 4, 8);
    const n = floor((w - 3) / KRYSS) + 1, p = v.platta({ x0: x + .1, x1: x + w - .1, y: Y, typ: 'studs', studs: 10.8, runt: false }), dukar = []; for (let i = 0; i < n; i++) { const a = x + 2 + i * KRYSS, l = i < n - 1 ? KRYSS : x + w - .2 - (a - 2), d = v.obj(Q => { Q.lada(l - .02, .03, 1.6, '#17181c', 0, laga(l / 2 - 2, 0, 0), .01); for (const s of [.8, -.8]) Q.lada(.95, .036, .17, '#ffffff', 0, laga(0, .004, 0, 0, s), .01); }); d.position.set(a, Y - .01, -.1); dukar.push({ d, a, dip: 0, v: 0 }); E.noder.push({ typ: 'studs', exakt: 1, x: a, y: Y, p }); v.rad(a + 3, 2.9, a + 3, 2.9, 1); }
    // duken fjädrar där man landar
    v.rorliga.push((t, dt) => { const S = c?.S; for (const q of dukar) { if (S && S.sedanStuds < .05 && S.x > x && S.x < x + w && abs(S.x - q.a) < KRYSS / 2) q.v = 5; const h = min(dt, .03); q.v += (-170 * q.dip - 9 * q.v) * h; q.dip += q.v * h; q.d.position.y = Y - .01 - clamp(q.dip, -.12, .3) * .6; } }); tumlor.push({ x0: x, x1: x + w, p }); };
  // jättebollen: rullar in bakom dem och håller sig tätt efter. Den hinner aldrig ikapp den som springer, men den som stannar får en knuff framåt
  const JB = { x0: 1e9, x1: 1e9, x: 0, y: 0, v: 0, pa: 0, R: 1.75, o: new T.Mesh(new T.SphereGeometry(1.75, 40, 26).rotateX(.7), hj.bollM) }; JB.o.castShadow = true; JB.o.visible = false; scen.add(JB.o);
  const jbSteg = (dt, S, spelar) => { const J = JB, slut = R.G.find(g => g[0] > J.x0 + 10)?.[0] ?? 1e9; if (!J.pa) { if (spelar && S.dod <= 0 && S.x > J.x0 && S.x < slut - 12) { Object.assign(J, { pa: 1, x: S.x - 12, y: J.R, v: 7, vy: 0 }); J.o.visible = true; c.ljud.pang(); c.skak(.6); } return; }
    if (J.pa === 1) { const gap = S.x - J.x; J.v += (clamp(6.2 + (gap - 6.5) * .8, 3.4, 10) - J.v) * min(1, dt * 3); J.x += J.v * dt; J.dun = (J.dun || 0) + J.v * dt; if (J.dun > 4) { J.dun = 0; c.skak(.10); c.ljud.vid(J.x).land(.7, false); } J.y = J.R + .12 * abs(sin(J.x * .8)); if (J.x > slut + .6) { J.pa = 2; J.vy = 1; }
      if (spelar && S.dod <= 0 && S.x > J.x - .6 && hypot(S.x - J.x, S.y + .8 - J.y) < J.R + .32 && !c.skyddad()) { c.skada(-1); S.vx = 7; J.v = 2; J.x -= .6; } }
    else { J.vy -= 26 * dt; J.y += J.vy * dt; J.x += 3.2 * dt; if (J.y < .2 && !J.plums) { J.plums = 1; c.ljud.pang(); c.skak(.5); for (const f of ['#d8202a', '#e8e4de', '#8a90a0']) c.P.gnistor(J.x, .2, 16, f, 8); } if (J.y < -5) { J.pa = 3; J.o.visible = false; } } J.o.position.set(J.x, J.y, 0); J.o.rotation.z = -J.x / J.R; };
  const jbNolla = () => Object.assign(JB, { pa: 0, plums: 0, v: 0, dun: 0 }) && (JB.o.visible = false);
  // ---- bygg allt efter ritningen ----
  let nr = 0, tNu = 0; var c; for (const o of R.O) { const { x, w } = o; nr++;
    if (o.n === 'kub') { hj.kub(x + .5); v.rad(x + .1, 1.6, x + .9, 1.6, 2); }
    else if (o.n === 'glipa') v.rad(x - .2, 1.5, x + w + .2, 1.5, 5, .95);
    else if (o.n === 'bar') { stång(x - .9, x + w + .9, HANG_Y); for (let q = 1.2; q < w; q += 1.1) if (!o.s.some(s => abs(s * w - q) < .7)) v.rad(x + q, 2.9, x + q, 2.9, 1); o.s.forEach((s, i) => säck(x + s * w, 3.15, i * 2.1 + nr)); if (o.s.length) mynt(x + w * .5 + 1.6, 3); if (o.bok) v.bokstav(o.bok, x + w * .62, 2.9); }
    else if (o.n === 'stegar') for (let i = 0; i < o.k; i++) { const a = x - .9 + i * 6.4, y = HANG_Y + i * 1.15; stång(a, a + 4.7, y); v.rad(a + 1.2, y - 1.1, a + 3.6, y - 1.1, 3); mynt(a + 5.4, y + .2); if (o.s.includes(i)) säck(a + 2.6, y - .95, nr); }
    else if (o.n === 'ringar') for (let i = 0; i < o.k; i++) { const a = x + 4.4 + i * RINGAV, y = HANG_Y + i * o.upp; ring(a, i * 2 + nr, { y }); v.rad(a - 1, y - 1.4, a + 1, y - 1.4, 3, -.15); }
    else if (o.n === 'storring') for (let i = 0; i < o.k; i++) { const a = x + 6.2 + i * 9.6; ring(a, i * 2, { L: 8.4, y: HANG_Y - .1, amp: .36, r0: .42 }); v.rad(a - 3.6, 3.9, a + 3.6, 3.9, 5, -.4); }
    else if (o.n === 'ninja') { const P = []; for (let i = 0; i < o.k; i++) ninja(x + 2.7 + i * 3.4, i, P); tic.push({ typ: 'ninja', P, a: x, b: x + w, slut: [x + w + 1.3, 0], h: .5 }); }
    else if (o.n === 'schakt') schakt(x);
    else if (o.n === 'kuber') kuber(x, o.k);
    else if (o.n === 'pipe') pipe(R.ramper.find(q => q[0] === x));
    else if (o.n === 'tumbling') tumbling(x, w);
    else if (o.n === 'korta') for (let i = 0; i < o.k; i++) { /* korta stänger: hopp från stång till stång, varannan lite högre */ const a = x + .8 + i * 5.6, y = HANG_Y + (i % 2) * .8; stång(a, a + 2.6, y); v.rad(a + 3.9, y - .2, a + 3.9, y - .2, 1); }
    else if (o.n === 'lina') linbana(x - (o.y > 5 ? 1 : 2.2), x + w + 1.2, o.y, 2.75);
    else if (o.n === 'skjut') { const d = w / o.k; for (let i = 0; i < o.k; i++) skjutblock(x + i * d + 1.9, x + (i + 1) * d - (i < o.k - 1 ? 2.4 : 1.9)); }
    else if (o.n === 'jaga') Object.assign(JB, { x0: x, x1: x + w });
    else if (o.n === 'bok') v.bokstav(o.b, x + o.dx, o.y);
    else if (o.n === 'fall') for (let i = 0; i < o.k; i++) { const a = x + 2.2 + i * 3, y = [.35, 1.1, .5, 1.4, .7][i % 5]; pall(a, y); v.rad(a, y + 1.1, a, y + 1.1, 1); }
    else if (o.n === 'hissar') for (let i = 0; i < 2; i++) { const a = x + 2.7 + i * 4, p = v.mover(a - .85, a + .85, 1.5, { dy: 1.5, T: 3.4, fas: i * PI, fasY: 0, f: '#e8343e', f2: '#a01c26', mt: 0, form: 'hiss' }); väg.push({ t: 'mover', p, vid: t => [a, 1.5 + 1.5 * sin(t * PI * 2 / 3.4 + i * PI)] }); v.rad(a, 4.2, a, 4.9, 2); }
    else if (o.n === 'säck') for (let i = 0; i < o.k; i++) { säck(x + 1.6 + i * 3.4, 1.2, i * 1.3 + nr, 2.5 + i * .15); v.rad(x + 1.6 + i * 3.4 + 1.2, .8, x + 1.6 + i * 3.4 + 2, .8, 2); }
    else if (o.n === 'bom') { bom(x + 3.5, o.k, nr); v.rad(x + 2.3, .8, x + 4.7, .8, 3); mynt(x + 3.5, 1.5); }
    else if (o.n === 'kanon') { kanon(x, x + w, nr * .7); for (let i = 0; i < 3; i++) v.rad(x + 2.4 + i * w / 3.4, 2, x + 3.4 + i * w / 3.4, 2, 2, .2); if (o.s) säck(x + w * .45, 1.2, nr); }
    else if (o.n === 'block') { hj.block(x + 1, 1.5, 1.4, ROD); hj.block(x + 2.6, 1.6, 2.5); v.rad(x + .6, 2.3, x + 3, 3.6, 4); }
    else if (o.n === 'mat') v.äpple(x + .6, o.y);
    else if (o.n === 'flyt') { E.flyt = { x0: x - 1, i0: E.noder.length, x1: x + FLYTW + 2, n: FLODE.filter(q => q[0] !== 'h').length }; E.zoner.push([x - 1, x + FLYTW + 2]); const X0 = FLODEX.map(q => x + q);
      FLODE.forEach((q, i) => { const a = X0[i], [typ, y] = q; if (typ === 'h') { hj.block(a, 1.3, y); return; }
        if (typ === 'rigg') { const b = stång(a - .7, a + q[2], y); väg.pop(); b.nod = { typ: 'rigg', exakt: 1, x: a, y: y - HAND, p: { yAt: () => y - HAND } }; E.noder.push(b.nod); for (let k = 1; k < 6; k++) v.rad(a + k * q[2] / 6, y - 1.2, a + k * q[2] / 6, y - 1.2, 1); return; }
        if (typ === 'l') { linbana(a - 1, a + q[2], y, q[3]); väg.pop(); const b = linor.at(-1); b.nod = { typ: 'linbana', exakt: 1, x: a, y: b.yAv(a) - HAND, p: { yAt: () => b.yAv(a) - HAND } }; E.noder.push(b.nod); return; }
        if (typ === 'g') { const L = 4.3, amp = .10, freq = 1.5, yT = y + L - .05, p = v.gunga(a, yT, { w: 2.1, L, amp, freq, färg: ROD, rep: SVART }); for (const q2 of [-.97, .97]) rep(v.b(a), a + q2, yT, -.1, 22); E.noder.push({ typ: 'gunga', exakt: 1, x: a, y, p, sikt: s => { const u = amp * sin((tNu + s) * freq); return [a + sin(u) * L, yT - cos(u) * L + .05]; } }); return; }
        if (typ === 'R' || typ === 'r') { ring(a, i * 1.4, typ === 'R' ? { L: 8.4, y, amp: .34, r0: .42 } : { y }); väg.pop(); return; }
        // en vanlig studs bär också fram till nästa, men bara den som trycker i tid får kombo
        let k = i + 1; while (FLODE[k]?.[0] === 'h') k++; const m = FLODE[k], kraft = m ? sikte(a, y, { x: X0[k], y: fot(m), typ: 'studs' }).vy / .95 * 1.02 : 11.6; E.noder.push({ typ: 'studs', x: a, y, p: hj.pad(a, kraft, typ === 'J' ? 3.6 : 2.1, y), exakt: typ === 'J' ? 1 : 0, jatte: typ === 'J' }); });
      E.noder.slice(E.flyt.i0).forEach((n, i, N) => { const m = N[i + 1]; if (m && n.typ === 'studs') for (const u of n.jatte ? [.25, .5, .75] : [.5]) { const [[mx, my]] = flykt(n.x, n.y, { x: m.x, y: m.y, typ: 'studs' }, [u]); v.rad(mx, my + .9, mx, my + .9, 1); } if (i % 3 === 1) v.rad(n.x + 2.6, .9, n.x + 4.4, .9, 2); }); }
    else if (o.n === 'mål') hj.mål(x); if (o.n === 'ringar' || o.n === 'storring') fotnod(x + w + 1.7); if (o.n === 'tumbling') fotnod(x + w + 2.6); }
  E.noder.sort((a, b) => a.x - b.x); E.zoner.push([R.rum[1] + 2, R.rum[2] - 3]);
  // ---- styrning och träffar ----
  const X = epik(E, scen, v), bas = { ...X }; let vila = 0, simK = 0; const NJ = R.O.filter(o => o.n === 'ninja').map(o => ({ a: o.x, b: o.x + o.w, p: [[o.x - 1, 0], ...Array.from({ length: o.k }, (_, i) => [o.x + 2.7 + i * 3.4, (i % 2 ? 1 : -1) * SIDA]), [o.x + o.w + .8, 0]] }));
  X.djupAv = x => { for (const q of NJ) if (x > q.a - 1 && x < q.b + .8) { const i = q.p.findIndex(r => r[0] > x), [x0, z0] = q.p[i - 1], [x1, z1] = q.p[i]; return z0 + (z1 - z0) * ss(x0, x1, x); } return 0; };
  X.vrid = x => { let m = 0; for (const q of NJ) m = max(m, ss(q.a - 7, q.a - .5, x) * (1 - ss(q.b - 1, q.b + 6, x))); return PI / 2 * m; };
  // ---- takten: allt landar på musikens slag ----
  const BEAT = 60 / 146, slaget = () => { const q = c?.ljud.takten?.(); return q ? [(1 - q.pos % 1) * 60 / q.bpm, 60 / q.bpm] : [(1 - tNu / BEAT % 1) * BEAT, BEAT]; }, tillSlag = (n, minst) => { /* tiden till det slag som ligger närmast n slag bort */ const [f, b] = slaget(); let T = f + Math.round((n * b - f) / b) * b; while (T < minst) T += b; return T; };
  X.takt = slaget;
  // tic tac: från vägg till vägg, ett slag emellan. Hopp ska tryckas när hon landar (TIDIGT före, SENT efter), annars faller hon
  const TIDIGT = .17, SENT = .15, VAGG = { typ: 'vägg' }; let tt = null, varMark = true; const ttSpar = [];
  const ttKontakt = (S, w, i) => { const q = w.P[i]; tt = { w, i, fas: 'vägg', t: 0 }; Object.assign(S, { hang: VAGG, arm: 0, glid: false, voltT: 0, hoppat: false, mark: false, p: null, vx: 0, vy: 0, dir: w.typ === 'torn' ? q.sida : 1 }); E.luftK = 0; c.ljud.land(.3, false); c.ljud.sidoton(w.typ === 'torn' ? q.sida : -q.sida, i); /* framifrån är z plus till vänster i bild */ c.P.damm(S.x, S.y + .6, 4, .4); };
  const ttSkjut = S => { const { w, i } = tt, sist = i === w.P.length - 1, m = sist ? { x: w.slut[0], y: w.slut[1] } : w.P[i + 1]; tt = { w, i: i + 1, fas: 'luft', t: 0, T: tillSlag(sist ? 2 : 1, .22), x0: S.x, y0: S.y, x1: m.x, y1: m.y, h: sist ? max(1.1, w.h) : w.typ === 'torn' ? .35 : w.h, sist }; Object.assign(S, { hang: null, buf: 0, sedanTryck: 9, hall: true, dir: w.typ === 'torn' ? sign(m.x - S.x) : 1, voltT: sist ? .5 : 0 }); c.H.hopp(S); };
  const ttFall = S => { const w = tt.w; tt = null; vila = .7; Object.assign(S, { hang: null, vx: w.typ === 'torn' ? -S.dir * 1.2 : 1, vy: -3, buf: 0, hoppat: false, hall: false }); c.ljud.land(.5, true); };
  const ttSteg = (S, dt) => { S.mark = false; S.p = null; S.glid = false; tt.t += dt;
    if (tt.fas === 'vägg') { const q = tt.w.P[tt.i]; S.vx = S.vy = 0; S.x += (q.x - S.x) * min(1, dt * 40); S.y += (q.y - S.y) * min(1, dt * 18); if (S.sedanTryck <= TIDIGT + tt.t && S.sedanTryck < 1) ttSkjut(S); else if (tt.t > SENT) ttFall(S); S.buf = 0; return true; }
    S.buf = 0; const u = min(1, tt.t / tt.T), x = tt.x0 + (tt.x1 - tt.x0) * u, y = tt.y0 + (tt.y1 - tt.y0) * u + 4 * tt.h * u * (1 - u); S.vx = (x - S.x) / max(dt, .002); S.vy = (y - S.y) / max(dt, .002); S.x = x; S.y = y; S.sedanStuds = 9;
    if (u >= 1) { if (tt.sist) { tt = null; vila = .2; S.vx = 7; S.vy = -2; S.y += .05; } else ttKontakt(S, tt.w, tt.i); } return true; };
  // systern som följer är ett slag efter, alltså på väggen snett bakom
  X.medspelare = (f, dt, S) => { const n = ttSpar.length; if (!n) return; const nu = ttSpar[n - 1]; if (tNu - nu.t > BEAT) { ttSpar.length = 0; return; } const t = tNu - BEAT; let e = ttSpar[0]; for (let i = n - 1; i >= 0; i--) if (ttSpar[i].t <= t) { e = ttSpar[i]; break; } const k = ss(ttSpar[0].t, ttSpar[0].t + .35, tNu) * (1 - ss(nu.t + BEAT - .2, nu.t + BEAT, tNu)); f.x += (e.x - f.x) * k; f.y += (e.y - f.y) * k; if (k > .5) { f.mark = false; f.vx = e.vx; f.vy = e.vy; f.dir = e.dir; f.h = { ...f.h, hang: e.hang, mark: false, vx: e.vx, vy: e.vy, dir: e.dir, simma: false, p: null }; } };
  Object.assign(X, { JB, tic, spärr, tt: () => tt, fara, bollar, väg, R, igrop, nu: () => tNu, skydd: () => c.skyddad(true) });
  X.koppla = q => { c = q; bas.koppla(q); }; X.ny = () => { bas.ny(); c.S.hang = c.S.sistHang = null; vila = 0; tt = null; ttSpar.length = 0; for (const q of ringar) q.nolla(); jbNolla(); for (const k of block) Object.assign(k, { x: k.xa, lage: 0, t: 0 }); };
  X.miss = (S, t, fall) => { S.hang = null; tt = null; bas.miss(S, t, fall); }; X.ater = S => { S.hang = null; tt = null; bas.ater(S); if (JB.pa === 1) jbNolla(); if (!S.p) { if (igrop(S.x + .55)) S.x -= .7; else if (igrop(S.x - .55)) S.x += .7; S.y = v.mark(S.x); } c.skydda(1.1); };
  X.kamera = (S, x) => { const h = ss(2.5, 8, S.y); const F = E.flyt, n = F ? ss(F.x0 - 4, F.x0 + 6, x) * (1 - ss(F.x1 - 6, F.x1 + 4, x)) : 0; /* närmare i kombohallen, så att tjejerna inte blir små */ simK += ((S.simma ? 1 : 0) - simK) * .06; /* nära i skumgropen, så att armarna syns */ const nj = X.vrid(S.x) / (PI / 2); return { x: x + (.8 + n * 1.2) * (1 - nj) + (S.x - x) * nj, d: -nj * 5.4 + 1.9 + h * 2.6 - n * (.5 + h * 1.7) - simK * 2.6, upp: .35 - h * .6 + nj * .5 }; };
  X.styr = (S, dt, inp) => {
    vila = max(0, vila - dt); if (S.dod > 0) tt = null; if (tt) { varMark = false; return ttSteg(S, dt); } let b = S.hang;
    // in på den långa studsmattan: den börjar studsa av sig själv
    if (S.mark && !S.p && S.dod <= 0) for (const q of tumlor) if (S.x > q.x0 - .1 && S.x < q.x1 - .6 && abs(S.vx) > 1) { Object.assign(S, { mark: false, y: .4, vy: 7.5, kant: 0, hoppat: false, sedanStuds: 9 }); c.ljud.hopp(true); return true; }
    // ett hopp från golvet mot en ring bär precis dit, på slaget
    if (varMark && !S.mark && S.hoppat && S.sedanTryck < .05 && S.b.rytm && S.vx > 1) { const n = E.noder.find(q => q.x > S.x + 2.2); if (n && (n.typ === 'ring' || n.typ === 'jättering') && n.x - S.x < 8.6) { S.sikta(true); if (S.sikte) { S.vy = S.sikte.vy; S.vx = S.sikte.fart; } } } varMark = S.mark;
    // på väg mot en ring eller stång hålls farten så att hon är framme exakt på slaget
    { const g = S.sikte; if (!b && !S.mark && g?.perfekt && g.n.exakt && inp >= 0 && g.kvar > .05 && g.mx > S.x - .3 && S.b.rytm && g.n.typ !== 'studs') S.vx = clamp((g.mx - S.x) / g.kvar, 1, 13); }
    // halfpipens kant kastar iväg henne
    if (S.mark && !S.p && S.vx > 3) for (const [, rx] of R.ramper) if (S.x > rx - .5 && S.x < rx + .2) { Object.assign(S, { mark: false, kant: 0, buf: 0, vy: 12.6, vx: max(S.vx, 8.6), voltT: .7, hoppat: false }); c.ljud.hopp(true); c.skak(.15); c.P.ring(S.x, S.y, '#ffffff', .5, 6); return true; }
    if (!b && !S.mark && !vila && S.dod <= 0) for (const w of tic) if (S.x > w.a - .2 && S.x < w.b) { const i = w.typ === 'torn' ? 0 : w.P.findIndex(q => abs(q.x - S.x) < .5), q = w.P[i]; if (q && abs(q.x - S.x) < .5 && S.y > .25 && S.y < q.y + 2.2) { ttKontakt(S, w, i); return true; } }
    if (!b && !S.mark && !vila && S.vy < 6 && S.dod <= 0) { for (const q of stänger) if (S.x > q.x0 - .1 && S.x < q.x1 - .15 && abs(S.y + HAND - (q.yAv ? q.yAv(S.x) : q.y)) < (q.lina ? .45 : .34)) { b = q; break; } if (!b) for (const q of ringar) if (hypot(S.x - q.px, S.y + HAND - q.py) < (S.sikte?.perfekt && S.sikte.n === q.nod && S.sikte.kvar > .03 ? .4 : .95)) { b = q; break; } if (b) { Object.assign(S, { hang: b, hv: clamp(S.vx, -3, 3), arm: S.arm || 0, glid: false, voltT: 0, buf: 0, hoppat: false }); E.luftK = 0; if (b.nod && S.b.rytm && S.sistHang !== b) { S.perfekt(b.nod.typ, 15); } S.sistHang = b; if (b.ta) b.ta(tNu, tillSlag(2, .5)); if (b.nod) { S.sistNod = b.nod; S.sikte = null; } c.ljud.land(.5, false); c.P.gnistor(S.x, b.py ?? b.y, 7, '#ffffff', 3); } }
    if (!b) return bas.styr(S, dt);
    S.mark = false; S.p = null; S.glid = false; S.vy = 0; const slapp = (vx, vy) => { S.hang = null; vila = .32; S.vx = vx; S.vy = vy; S.kant = 0; S.buf = 0; if (vy > 1) { S.hoppat = true; c.H.hopp(S); } return true; };
    // i kombohallen siktar språnget på nästa sak. Från en ring måste man släppa när den svingar framåt, annars blir det ett vanligt hopp
    // ringen: ett tryck under svingen räcker, och språnget går när hon är framme. Trycker hon för tidigt minns ringen det
    if (b.ta) { const u = b.u(tNu), fram = u % 4 > .78 && u % 4 < 1.55; if (S.buf > 0 && u > .2) { b.vill = true; S.buf = 0; } S.x += (b.px - S.x) * min(1, dt * 30); S.y += (b.py - HAND - .12 - S.y) * min(1, dt * 30); S.vx = b.vx * .4; if (inp) S.dir = sign(inp);
      if (b.vill && fram) { b.slapp(tNu); S.sikta(true); const g = S.sikte; if (g && g.mx - S.x < 12.5) { g.fart = (g.mx - S.x) / g.T; slapp(g.fart, g.vy); S.sikte = g; } else { S.sikte = null; slapp(6.5, 9.6); } } return true; }
    if (b.nod && (S.buf > 0 || b.lina && S.x > b.x1 - .4) && inp >= 0 && S.x > b.x1 - 2.6) { S.sikta(true); const g = S.sikte; if (g && g.mx - S.x < 11) { slapp(g.fart, g.vy); S.sikte = g; return true; } S.sikte = null; }
    if (b.lina) { if (!b.pa) { b.pa = 1; S.hv = max(3, S.hv); } S.hv = min(13, S.hv + 8.5 * dt); S.x += S.hv * dt; S.vx = S.hv; S.dir = 1; S.y += (b.yAv(S.x) - HAND - .1 - S.y) * min(1, dt * 26); b.k = S.x; b.ljudT = (b.ljudT || 0) + dt; if (b.ljudT > .09) { b.ljudT = 0; c.P.gnistor(S.x, b.yAv(S.x), 2, '#ffe2a0', 3); } if (S.buf > 0) return slapp(min(9.6, S.hv), 9); if (S.x > b.x1 - .2) return slapp(min(9.2, S.hv), 3.5); return true; }
    if (b.typ === 'stång') { S.hv += (inp * ARMFART - S.hv) * min(1, dt * 12); S.x += S.hv * dt; S.vx = S.hv; if (inp) S.dir = sign(inp); S.y += (b.y - HAND - S.y) * min(1, dt * 22); const f = floor(S.arm / PI); S.arm += abs(S.hv) * dt * 2.5; if (floor(S.arm / PI) !== f) c.ljud.steg(false, .8); if (S.buf > 0) return slapp(inp * 6.8, 9.6); if (S.x > b.x1 - .1 && inp > 0) return slapp(5.2, 1); if (S.x < b.x0 && inp < 0) return slapp(-4, 1); }
    return true;
  };
  X.steg = (dt, t, spelar) => {
    const S = c.S; tNu = t; if (spelar && NJ.some(q => S.x > q.a - 4 && S.x < q.b + 1)) c.ljud.lugnton(); jbSteg(dt, S, spelar); if (tt) { ttSpar.push({ t, x: S.x, y: S.y, vx: S.vx, vy: S.vy, dir: S.dir, hang: S.hang?.typ }); if (ttSpar.length > 90) ttSpar.shift(); } for (const b of linor) { const pa = S.hang === b; if (!pa) b.pa = 0; const m = pa ? S.x : b.x0 + .6; b.gx = pa ? m : max(m, (b.gx ?? m) - 9 * dt); b.g.position.set(b.gx, b.yAv(b.gx), 0); } S.tryggY = -1e9; bas.steg(dt, t, spelar && !S.hang); if (spelar && S.hang) { E.tid += dt; S.tryggY = max(S.tryggY, S.y - 3); for (const m of E.mynt) if (!m.t && abs(S.x - m.x) < .8 && m.y > S.y - .5 && m.y < S.y + 2.2) { m.t = 1; m.g.visible = false; X.taMynt(m.x, m.y); } }
    for (const r of ringar) r.rita(t, dt); for (const f of fara) if (abs(f.x - S.x) < 26) f.rita(t); const kan = spelar && S.dod <= 0 && !c.skyddad();
    if (kan) for (const f of fara) if (abs(f.x - S.x) < 3.2 && f.träff(S.x, S.y, t)) { c.skada(sign(f.x - S.x) || S.dir); vila = .4; break; }
    for (const b of bollar) { const q = b.läge(t); if (q.varv !== b.varv) { b.varv = q.varv; b.borta = false; if (abs(b.x1 - S.x) < 18 && spelar) c.ljud.vid(b.x1).kluck(); } const inne = q.x > b.x0 - .3 && !b.borta; b.o.visible = inne; b.x = q.x; if (!inne) continue; b.o.position.set(q.x, b.y + .05 * abs(sin(q.x * 2.2)), 0); b.o.rotation.z = -q.x / b.r;
      if (!spelar || S.dod > 0) continue; const dx = S.x - q.x, dy = S.y - b.y; if (abs(dx) > b.r + .34 || dy > b.r + .12) continue;
      if (S.vy < -1.5 && dy > .02 && !S.mark) { Object.assign(S, { vy: 11.6, mark: false, p: null, hoppat: true, kant: 0, voltT: S.vem === 'alma' ? .5 : 0 }); b.borta = true; b.o.visible = false; c.FL[S.vem].studs(); c.frys(.04); c.skak(.3); c.ljud.pang(); c.P.gnistor(q.x, b.y, 16, '#ffe2a0', 5.5); c.P.ring(q.x, b.y, '#ffffff', .5, 6); X.kedja(q.x, b.y); } else if (kan) c.skada(sign(-dx) || 1); }
  };
  return { X, E };
}
