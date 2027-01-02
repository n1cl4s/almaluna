// Extreme Zones hinder. Fem rum, och varje rum har sin egen leksak och slutar med en egen händelse: armgången och linbanan, ringarna och jätteringen, bollarna och jättebollen som jagar,
// kombohallen, och till sist stängningen i mörkret med pallar som faller och block som skjuter iväg. Ett hinder hör hemma i ETT rum. Upprepa det inte i ett annat.
import * as T from 'three'; import { laga } from './bygge.js'; import { epik } from './epik.js'; import { bana as flykt, sikte } from './studsvag.js';
const { sin, cos, PI, abs, min, max, floor, hypot, sign } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const ROD = '#d8202a', SVART = '#1b1c20', rnd = s => { s = sin(s * 127.1 + 3.7) * 43758.5; return s - floor(s); };
export const RINGAV = 6.3, HAND = 1.86, HANG_Y = 4.1; // händernas höjd över fötterna och stångens höjd över golvet

// ---- kombohallen: EN lång väg som ägaren har bestämt. Studsmattor, upp i riggen, studsmatta, över hinder, studsmatta, över hinder, jättestudsmattan, fem ringar och ner igen ----
// s = studsmatta [höjd], rigg = armgång [stångens höjd, längd], h = hinder på golvet [höjd], J = jättestudsmattan, r = ring [händernas höjd]. Golvet går hela vägen under, så den som missar springer vidare till nästa matta
export const FLODE = [['s', .36], ['s', .36], ['s', 1.1], ['s', 1.9], ['rigg', 5.9, 7.5], ['s', .36], ['h', 1.4], ['s', .36], ['h', 1.8], ['J', .62], ['r', 8.2], ['r', 8.2], ['r', 8.2], ['r', 8.2], ['r', 8.2], ['s', 1.9], ['s', .36]];
// fötternas höjd när man är där, och avståndet till nästa: så långt ett hopp i full fart bär
const fot = q => q[0] === 'rigg' || q[0] === 'r' ? q[1] - 1.96 : q[1];
export const FLODEX = (() => { let x = 2.5, f = null; const ut = []; for (const q of FLODE) { if (q[0] === 'h') { ut.push(null); continue; } if (f) { const dy = fot(q) - fot(f); x += f[0] === 'rigg' ? f[2] + 6.6 : f[0] === 'r' && q[0] === 'r' ? 6.3 : max(7.1, .1 + 8.05 * sikte(0, fot(f), { x: 7.1, y: fot(q), typ: 'studs' }).T) + .32 * max(0, min(1.2, dy)) - (q[0] === 'rigg' ? 1 : 0); } ut.push(x); f = q; } return ut.map((v, i) => v ?? (ut[i - 1] + ut[i + 1]) / 2); })(), FLYTW = FLODEX.at(-1) + 6;
// ---- banans ritning: fem rum. Först en sak i taget, sedan två ihop, till sist allt ----
export const ritning = () => {
  let x = 9; const G = [], O = [], rum = [0], grop = w => { G.push([x, x + w]); x += w; }, op = (n, o = {}) => O.push({ n, x, ...o });
  const c = {
    golv(w = 3.5) { x += w; return c; }, kub() { op('kub'); x += 1; return c; },
    glipa(w) { op('glipa', { w }); grop(w); return c; },
    bar(w, s = [], ö = {}) { op('bar', { w, s, ...ö }); grop(w); return c; },
    stegar(n, s = []) { const w = n * 6.2 - .6; op('stegar', { w, k: n, s }); grop(w); return c; },
    ringar(k, upp = 0) { const w = k * RINGAV + 2.2; op('ringar', { w, k, upp }); grop(w); return c; },
    fall(k) { const w = k * 3 + 1.4; op('fall', { w, k }); grop(w); return c; },
    hissar() { op('hissar', { w: 9.4 }); grop(9.4); return c; },
    lina(w = 20) { op('lina', { w }); grop(w); return c; }, storring() { op('storring', { w: 13 }); grop(13); return c; }, skjut(w = 13) { op('skjut', { w }); grop(w); return c; },
    jaga(w) { op('jaga', { w }); return c; }, bok(b, dx = 0, y = 2) { op('bok', { b, dx, y }); return c; }, nytt() { rum.push(x); return c; },
    säck(k = 1) { op('säck', { k }); x += k * 3.4 + 1; return c; }, bom(k = 1) { op('bom', { k }); x += 7; return c; },
    kanon(w = 14, s = 0) { op('kanon', { w, s }); x += w; return c; },
    block() { op('block'); x += 4.2; return c; }, mat(y = 1.4) { op('mat', { y }); return c; }, mål() { x += 5; op('mål'); return c; },
    // kombohallen: mattorna på golvet är den lätta vägen, dukarna och gungorna ovanför är kombovägen
    flyt() { op('flyt'); x += FLYTW; return c; },
  };
  // 1. Armgången: först över, sedan uppför, sedan förbi en säck. Händelsen: linbanan ut ur rummet
  c.kub().golv(8).glipa(4).golv(5).bar(9).golv(6).stegar(3).golv(4).mat().golv(3).bar(14, [.5]).golv(8).bok('Z', 15, 2.6).lina(21).golv(5).nytt();
  // 2. Ringarna i svartljus: två, sedan uppåt. Händelsen: jätteringen som bär över hela gropen
  c.golv(5).ringar(2).golv(9).mat().ringar(3, .55).golv(10).bok('O', 9, 4.2).storring().golv(6).nytt();
  // 3. Bollarna: rulla, ducka för bommen, båda ihop. Händelsen: jättebollen jagar dem till gropen, där den trillar i
  c.golv(3).kanon(14).golv(4).bom().golv(3).mat().kanon(15, 1).golv(8).jaga(50).golv(9).kub().golv(8).block().golv(8).kub().golv(6).bok('N', 2, 3.4).golv(5.8).glipa(5.6).golv(7).nytt();
  // 4. Kombohallen
  c.flyt().golv(4).mat().nytt();
  // 5. Stängning: ljuset går, golvet sviker och blocken skjuter iväg
  c.golv(7).fall(4).golv(7).skjut(13).golv(7).hissar().golv(6).mat().bok('E', 8, 3).skjut(15).golv(3.5).fall(5).golv(5).glipa(5.6).golv(4).mål(); rum.push(x);
  return { G, O, slut: x, rum };
};

export function hinder(scen, v, R, hj) {
  const E = { kanoner: [], blommor: [], löv: [], fi: [], mynt: [], luftK: 0, tid: 0, mynten: 0, utanLjus: true }, stänger = [], ringar = [], fara = [], bollar = [], väg = [], linor = [], block = [], igrop = x => R.G.some(([a, b]) => x > a && x < b), M = new T.MeshStandardMaterial({ vertexColors: false, color: '#fff' });
  const mynt = (x, y) => E.mynt.push({ x, y }), rep = (B, x, y, z, y2 = 13) => B.mellan([x, y, z], [x, y2, z], .02, .02, SVART, 4, 5);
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
  const ring = (x, fas, { L = 4.1, y = HANG_Y, amp = .56, f = 2.15, r0 = .24 } = {}) => { const y0 = y + L, g = v.obj(B => B.mellan([0, 0, 0], [0, -L + .2, 0], .028, .028, SVART, 0, 6).lagg(new T.TorusGeometry(r0, r0 * .23, 10, 26), r0 > .3 ? '#ff5ad0' : '#7affe0', 12, laga(0, -L - .04, 0, 0, .5))); g.position.set(x, y0, 0); v.b(x).lada(.7, .16, .5, '#2a2c32', 4, laga(x, y0, 0), .04); rep(v.b(x), x, y0, 0); const a = t => amp * sin(t * f + fas), r = { typ: 'ring', x, vid: t => [x + sin(a(t)) * L, y0 - cos(a(t)) * L], px: x, py: y, stor: r0 > .3, vx: 0, vy: 0, rita(t, dt) { const q = a(t), nx = x + sin(q) * L, ny = y0 - cos(q) * L; g.rotation.z = q; r.vx = (nx - r.px) / max(dt, .004); r.vy = (ny - r.py) / max(dt, .004); r.px = nx; r.py = ny; } }; ringar.push(r); väg.push({ t: 'ring', r }); };
  const pall = (x, y) => { const w = .68, g = v.obj(B => { B.lada(w * 2, .3, 1.5, '#e8343e', 0, laga(0, -.15, 0), .08).lada(w * 2 - .1, .2, 1.4, '#7a141c', 0, laga(0, -.36, 0), .06).ror(.1, .1, 3, '#3a3d48', 4, laga(0, -1.9, 0), 10); }), p = v.platta({ x0: x - w, x1: x + w, y, typ: 'matta', stock: true }); E.löv.push({ p, g, x, y, w, t: 0 }); väg.push({ t: 'pall', p }); };
  // linbanan: händerna i ett handtag på en lutande vajer. Farten växer hela vägen och följer med i språnget
  const linbana = (x0, x1, y0, y1) => { const B = v.b(x0), yAv = q => y0 + (y1 - y0) * clamp((q - x0) / (x1 - x0)); B.mellan([x0 - 1, y0 + .1, 0], [x1 + 1, y1 - .1, 0], .05, .05, '#23242a', 4, 8); for (const q of [x0 - .8, x1 + .8]) B.mellan([q, 0, -1.3], [q, yAv(q) + .7, -1.3], .11, .11, ROD, 0, 12).mellan([q, yAv(q) + .1, 0], [q, yAv(q) + .5, -1.3], .07, .07, ROD, 0, 10);
    const g = v.obj(Q => Q.lada(.5, .16, .16, SVART, 4, laga(0, .06, 0), .04).mellan([-.34, -.12, 0], [.34, -.12, 0], .045, .045, '#ffd23a', 4, 10).mellan([0, .0, 0], [0, -.12, 0], .04, .04, SVART, 4, 8)), b = { x0, x1, y: y0, typ: 'stång', lina: 1, yAv, g, k: 0, pa: 0 }; g.position.set(x0 + .6, yAv(x0 + .6), 0); stänger.push(b); linor.push(b); väg.push({ t: 'bar', b }); for (let i = 1; i < 8; i++) { const q = x0 + (x1 - x0) * i / 8; v.rad(q, yAv(q) - 1.1, q, yAv(q) - 1.1, 1); } };
  // blocket som skjuter iväg när man landar på det (som i Celeste): en kort darrning, full fart till andra sidan, och långsamt tillbaka
  const skjutblock = (xa, xb) => { const w = 2.8, y = .55, g = v.obj(B => { B.lada(w, .5, 1.7, '#ffb01f', 0, laga(0, -.25, 0), .1).lada(w - .5, .04, 1.2, SVART, 0, laga(0, .0, 0), .01); for (const q of [-.55, .1, .75]) for (const e of [1, -1]) B.mellan([q - .25, .03, e * .36], [q + .1, .03, 0], .05, .05, '#ffb01f', 12, 6); }), sp = v.b(xa); sp.mellan([xa - 1, y - .7, -.5], [xb + 1, y - .7, -.5], .07, .07, '#4a4d58', 4, 8).mellan([xa - 1, y - .7, .5], [xb + 1, y - .7, .5], .07, .07, '#4a4d58', 4, 8);
    const p = v.platta({ x0: xa - w / 2, x1: xa + w / 2, y, typ: 'gunga', w, runt: false }), k = { p, g, xa, xb, x: xa, lage: 0, t: 0 }; p.yAt = () => y; p.skjut = k; block.push(k); väg.push({ t: 'skjut', p }); v.rad(xa + 2.5, 1.5, xb - 1, 1.5, 4);
    k.steg = dt => { const S = c?.S, pa = S && S.p === p && S.mark; let n = k.x; k.t += dt; if (k.lage === 0 && pa) { k.lage = 1; k.t = 0; c.ljud.land(.6, false); } else if (k.lage === 1 && k.t > .24) { k.lage = 2; k.t = 0; c.ljud.pang(); c.skak(.25); } else if (k.lage === 2) { const u = min(1, k.t / ((xb - xa) / 13)); n = xa + (xb - xa) * u * u * (3 - 2 * u) ; if (u >= 1) { k.lage = 3; k.t = 0; c?.ljud.land(.8, false); } } else if (k.lage === 3 && k.t > 1.3 && !pa) n = max(xa, k.x - 5 * dt); if (k.lage === 3 && n <= xa) { k.lage = 0; }
      p.vx = n - k.x; k.x = n; p.cx = n; p.cy = y; /* systern bakom räknar sin plats från cx: saknas den blir kameran ogiltig */ p.x0 = n - w / 2; p.x1 = n + w / 2; g.position.set(n + (k.lage === 1 ? .05 * sin(k.t * 90) : 0), y, 0); }; v.rorliga.push((t, dt) => k.steg(dt)); };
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
    else if (o.n === 'ringar') for (let i = 0; i < o.k; i++) { /* ringarna går i otakt, så att man får vänta in nästa i stället för att bara trycka direkt */ const a = x + 4.4 + i * RINGAV, y = HANG_Y + i * o.upp; ring(a, [0, 2.3, 4.1, .9][i % 4] + nr, { y, f: [2.15, 1.85, 2.35][i % 3] }); v.rad(a - 1, y - 1.4, a + 1, y - 1.4, 3, -.15); }
    else if (o.n === 'storring') { ring(x + 6.2, 0, { L: 8.4, y: HANG_Y - .1, amp: .50, f: 1.45, r0: .42 }); v.rad(x + 2.6, 3.9, x + 10, 3.9, 7, -.4); }
    else if (o.n === 'lina') linbana(x - 2.2, x + w + 1.2, 4.75, 2.75);
    else if (o.n === 'skjut') skjutblock(x + 1.9, x + w - 1.9);
    else if (o.n === 'jaga') Object.assign(JB, { x0: x, x1: x + w });
    else if (o.n === 'bok') v.bokstav(o.b, x + o.dx, o.y);
    else if (o.n === 'fall') for (let i = 0; i < o.k; i++) { const a = x + 2.2 + i * 3, y = [.35, 1.1, .5, 1.4, .7][i % 5]; pall(a, y); v.rad(a, y + 1.1, a, y + 1.1, 1); }
    else if (o.n === 'hissar') for (let i = 0; i < 2; i++) { const a = x + 2.7 + i * 4, p = v.mover(a - .85, a + .85, 1.5, { dy: 1.5, T: 3.4, fas: i * PI, fasY: 0, f: '#e8343e', f2: '#a01c26', mt: 0, form: 'hiss' }); väg.push({ t: 'mover', p, vid: t => [a, 1.5 + 1.5 * sin(t * PI * 2 / 3.4 + i * PI)] }); v.rad(a, 4.2, a, 4.9, 2); }
    else if (o.n === 'säck') for (let i = 0; i < o.k; i++) { säck(x + 1.6 + i * 3.4, 1.2, i * 1.3 + nr, 2.5 + i * .15); v.rad(x + 1.6 + i * 3.4 + 1.2, .8, x + 1.6 + i * 3.4 + 2, .8, 2); }
    else if (o.n === 'bom') { bom(x + 3.5, o.k, nr); v.rad(x + 2.3, .8, x + 4.7, .8, 3); mynt(x + 3.5, 1.5); }
    else if (o.n === 'kanon') { kanon(x, x + w, nr * .7); for (let i = 0; i < 3; i++) v.rad(x + 2.4 + i * w / 3.4, 2, x + 3.4 + i * w / 3.4, 2, 2, .2); if (o.s) säck(x + w * .45, 1.2, nr); }
    else if (o.n === 'block') { hj.block(x + 1, 1.5, 1.4, ROD); hj.block(x + 2.6, 1.6, 2.5); v.rad(x + .6, 2.3, x + 3, 3.6, 4); }
    else if (o.n === 'mat') v.äpple(x + .6, o.y);
    else if (o.n === 'flyt') { E.flyt = { x0: x - 1, x1: x + FLYTW + 2, n: FLODE.filter(q => q[0] !== 'h').length }; E.noder = []; const X0 = FLODEX.map(q => x + q);
      FLODE.forEach((q, i) => { const a = X0[i], [typ, y] = q; if (typ === 'h') { hj.block(a, 1.3, y, i % 4 ? '#ffb01f' : ROD); return; }
        if (typ === 'rigg') { const b = stång(a - .7, a + q[2], y); väg.pop(); b.nod = { typ: 'rigg', exakt: 1, x: a, y: y - HAND, p: { yAt: () => y - HAND } }; E.noder.push(b.nod); for (let k = 1; k < 6; k++) v.rad(a + k * q[2] / 6, y - 1.2, a + k * q[2] / 6, y - 1.2, 1); return; }
        if (typ === 'r') { ring(a, i * 1.4, { y, amp: FLODE[i - 1][0] === 'r' ? .42 : .2 /* den första hänger lugnt, så att jättestudsen alltid når den */, f: 1.9 }); väg.pop(); const R1 = ringar.at(-1); R1.nod = { typ: 'ring', exakt: 1, x: a, y: y - HAND - .12, p: { yAt: () => R1.py - HAND }, sikt: s => { const m = R1.vid(tNu + s); return [m[0], m[1] - HAND - .12]; } }; E.noder.push(R1.nod); return; }
        // en vanlig studs bär också fram till nästa, men bara den som trycker i tid får kombo
        let k = i + 1; while (FLODE[k]?.[0] === 'h') k++; const m = FLODE[k], kraft = m ? sikte(a, y, { x: X0[k], y: fot(m), typ: 'studs' }).vy / .95 * 1.02 : 11.6; E.noder.push({ typ: 'studs', x: a, y, p: hj.pad(a, kraft, typ === 'J' ? 3.6 : 2.1, y), exakt: typ === 'J' ? 1 : 0, jatte: typ === 'J' }); });
      E.noder.forEach((n, i) => { const m = E.noder[i + 1]; if (m && n.typ === 'studs') for (const u of n.jatte ? [.25, .5, .75] : [.5]) { const [[mx, my]] = flykt(n.x, n.y, { x: m.x, y: m.y, typ: 'studs' }, [u]); v.rad(mx, my + .9, mx, my + .9, 1); } if (i % 3 === 1) v.rad(n.x + 2.6, .9, n.x + 4.4, .9, 2); }); }
    else if (o.n === 'mål') hj.mål(x); }
  // ---- styrning och träffar ----
  const X = epik(E, scen, v), bas = { ...X }; let vila = 0, simK = 0; Object.assign(X, { JB, fara, bollar, väg, R, igrop, nu: () => tNu, skydd: () => c.skyddad(true) });
  X.koppla = q => { c = q; bas.koppla(q); }; X.ny = () => { bas.ny(); c.S.hang = c.S.sistHang = null; vila = 0; jbNolla(); for (const k of block) Object.assign(k, { x: k.xa, lage: 0, t: 0 }); };
  X.miss = (S, t, fall) => { S.hang = null; bas.miss(S, t, fall); }; X.ater = S => { S.hang = null; bas.ater(S); if (JB.pa === 1) jbNolla(); if (!S.p) { if (igrop(S.x + .55)) S.x -= .7; else if (igrop(S.x - .55)) S.x += .7; S.y = v.mark(S.x); } c.skydda(1.1); };
  X.kamera = (S, x) => { const h = ss(2.5, 8, S.y); const F = E.flyt, n = F ? ss(F.x0 - 4, F.x0 + 6, x) * (1 - ss(F.x1 - 6, F.x1 + 4, x)) : 0; /* närmare i kombohallen, så att tjejerna inte blir små */ simK += ((S.simma ? 1 : 0) - simK) * .06; /* nära i skumgropen, så att armarna syns */ return { x: x + .8 + n * 1.2, d: 1.9 + h * 2.6 - n * (.5 + h * 1.7) - simK * 2.6, upp: .35 - h * .6 }; };
  X.styr = (S, dt, inp) => {
    vila = max(0, vila - dt); let b = S.hang;
    if (!b && !S.mark && !vila && S.vy < 6 && S.dod <= 0) { for (const q of stänger) if (S.x > q.x0 - .1 && S.x < q.x1 - .15 && abs(S.y + HAND - (q.yAv ? q.yAv(S.x) : q.y)) < (q.lina ? .45 : .34)) { b = q; break; } if (!b) for (const q of ringar) if (hypot(S.x - q.px, S.y + HAND - q.py) < .95) { b = q; break; } if (b) { Object.assign(S, { hang: b, hv: clamp(S.vx, -3, 3), arm: S.arm || 0, glid: false, voltT: 0, buf: 0, hoppat: false }); E.luftK = 0; if (b.nod && S.b.rytm && S.sistHang !== b) { S.perfekt(b.nod.typ, 15); } S.sistHang = b; if (b.nod) { S.sistNod = b.nod; S.sikte = null; } c.ljud.land(.5, false); c.P.gnistor(S.x, b.py ?? b.y, 7, '#ffffff', 3); } }
    if (!b) return bas.styr(S, dt);
    S.mark = false; S.p = null; S.glid = false; S.vy = 0; const slapp = (vx, vy) => { S.hang = null; vila = .32; S.vx = vx; S.vy = vy; S.kant = 0; S.buf = 0; if (vy > 1) { S.hoppat = true; c.H.hopp(S); } return true; };
    // i kombohallen siktar språnget på nästa sak. Från en ring måste man släppa när den svingar framåt, annars blir det ett vanligt hopp
    if (b.nod && S.buf > 0 && inp >= 0 && (b.typ === 'stång' ? S.x > b.x1 - 2.6 : b.vx > .6)) { S.sikta(true); const g = S.sikte; if (g && g.mx - S.x < 11) { slapp(g.fart, g.vy); S.sikte = g; return true; } S.sikte = null; }
    if (b.lina) { if (!b.pa) { b.pa = 1; S.hv = max(3, S.hv); } S.hv = min(13, S.hv + 8.5 * dt); S.x += S.hv * dt; S.vx = S.hv; S.dir = 1; S.y += (b.yAv(S.x) - HAND - .1 - S.y) * min(1, dt * 26); b.k = S.x; b.ljudT = (b.ljudT || 0) + dt; if (b.ljudT > .09) { b.ljudT = 0; c.P.gnistor(S.x, b.yAv(S.x), 2, '#ffe2a0', 3); } if (S.buf > 0) return slapp(min(9.6, S.hv), 9); if (S.x > b.x1 - .2) return slapp(min(9.2, S.hv), 3.5); return true; }
    if (b.typ === 'stång') { S.hv += (inp * 3.7 - S.hv) * min(1, dt * 12); S.x += S.hv * dt; S.vx = S.hv; if (inp) S.dir = sign(inp); S.y += (b.y - HAND - S.y) * min(1, dt * 22); const f = floor(S.arm / PI); S.arm += abs(S.hv) * dt * 3.6; if (floor(S.arm / PI) !== f) c.ljud.steg(false, .8); if (S.buf > 0) return slapp(inp * 6.4, 9.6); if (S.x > b.x1 - .1 && inp > 0) return slapp(4.2, 1); if (S.x < b.x0 && inp < 0) return slapp(-4, 1); }
    else { S.x += (b.px - S.x) * min(1, dt * 30); S.y += (b.py - HAND - .12 - S.y) * min(1, dt * 30); S.vx = b.vx * .4; if (inp) S.dir = sign(inp); if (S.buf > 0) return slapp(clamp(b.vx * .75 + inp * 3.6, -8.6, 8.6), 9.8); }
    return true;
  };
  X.steg = (dt, t, spelar) => {
    const S = c.S; tNu = t; jbSteg(dt, S, spelar); for (const b of linor) { const pa = S.hang === b; if (!pa) b.pa = 0; const m = pa ? S.x : b.x0 + .6; b.gx = pa ? m : max(m, (b.gx ?? m) - 9 * dt); b.g.position.set(b.gx, b.yAv(b.gx), 0); } S.tryggY = -1e9; bas.steg(dt, t, spelar && !S.hang); if (spelar && S.hang) { E.tid += dt; S.tryggY = max(S.tryggY, S.y - 3); for (const m of E.mynt) if (!m.t && abs(S.x - m.x) < .8 && m.y > S.y - .5 && m.y < S.y + 2.2) { m.t = 1; m.g.visible = false; X.taMynt(m.x, m.y); } }
    for (const r of ringar) r.rita(t, dt); for (const f of fara) if (abs(f.x - S.x) < 26) f.rita(t); const kan = spelar && S.dod <= 0 && !c.skyddad();
    if (kan) for (const f of fara) if (abs(f.x - S.x) < 3.2 && f.träff(S.x, S.y, t)) { c.skada(sign(f.x - S.x) || S.dir); vila = .4; break; }
    for (const b of bollar) { const q = b.läge(t); if (q.varv !== b.varv) { b.varv = q.varv; b.borta = false; if (abs(b.x1 - S.x) < 18 && spelar) c.ljud.vid(b.x1).kluck(); } const inne = q.x > b.x0 - .3 && !b.borta; b.o.visible = inne; b.x = q.x; if (!inne) continue; b.o.position.set(q.x, b.y + .05 * abs(sin(q.x * 2.2)), 0); b.o.rotation.z = -q.x / b.r;
      if (!spelar || S.dod > 0) continue; const dx = S.x - q.x, dy = S.y - b.y; if (abs(dx) > b.r + .34 || dy > b.r + .12) continue;
      if (S.vy < -1.5 && dy > .02 && !S.mark) { Object.assign(S, { vy: 11.6, mark: false, p: null, hoppat: true, kant: 0, voltT: S.vem === 'alma' ? .5 : 0 }); b.borta = true; b.o.visible = false; c.FL[S.vem].studs(); c.frys(.04); c.skak(.3); c.ljud.pang(); c.P.gnistor(q.x, b.y, 16, '#ffe2a0', 5.5); c.P.ring(q.x, b.y, '#ffffff', .5, 6); X.kedja(q.x, b.y); } else if (kan) c.skada(sign(-dx) || 1); }
  };
  return { X, E };
}
