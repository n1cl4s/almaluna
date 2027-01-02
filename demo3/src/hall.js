// Extreme Zones hinder: armgång, ringar, boxsäckar, snurrbommar, bollkanoner, pallar som faller och hissar över skumgropar.
import * as T from 'three'; import { laga } from './bygge.js'; import { epik } from './epik.js'; import { bana as flykt, sikte } from './studsvag.js';
const { sin, cos, PI, abs, min, max, floor, hypot, sign } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const ROD = '#d8202a', SVART = '#1b1c20', rnd = s => { s = sin(s * 127.1 + 3.7) * 43758.5; return s - floor(s); };
export const HAND = 1.86, HANG_Y = 4.1; // händernas höjd över fötterna och stångens höjd över golvet

// ---- kombohallen: höjden på varje studs, 'g' är en gunga. FLYTX räknar ut avstånden: så långt en perfekt studs bär i full fart, annars glider man längre och längre fel. Golvet går hela vägen under, så den som missar landar mjukt och når upp igen vid nästa duk på golvet ----
export const FLYT = [.36, .36, 1.5, 2.7, 3.7, [3.9, 'g'], 2.6, .36, 1.5, 2.8, 4.1, 5.2, [5.0, 'g'], 3.4, .36, 1.6, 3.0, 4.4, 5.7, 6.6, [6.0, 'g'], 4.2, 2.4, .36];
const hojdAv = q => Array.isArray(q) ? q[0] : q; export const FLYTX = FLYT.reduce((a, q, i) => { if (!i) return [2.5]; const d = max(7.1, .1 + 8.05 * sikte(0, hojdAv(FLYT[i - 1]), { x: 7.1, y: hojdAv(q), typ: 'studs' }).T) + .32 * max(0, hojdAv(q) - hojdAv(FLYT[i - 1])); /* uppåt bär en utvilad flicka lite längre */ return [...a, a[i - 1] + d]; }, []), FLYTW = FLYTX.at(-1) + 5;
// ---- banans ritning: fem rum. Först en sak i taget, sedan två ihop, till sist allt ----
export const ritning = () => {
  let x = 9; const G = [], O = [], grop = w => { G.push([x, x + w]); x += w; }, op = (n, o = {}) => O.push({ n, x, ...o });
  const c = {
    golv(w = 3.5) { x += w; return c; }, kub() { op('kub'); x += 1; return c; },
    glipa(w) { op('glipa', { w }); grop(w); return c; },
    bar(w, s = [], ö = {}) { op('bar', { w, s, ...ö }); grop(w); return c; },
    stegar(n, s = []) { const w = n * 6.2 - .6; op('stegar', { w, k: n, s }); grop(w); return c; },
    ringar(k) { const w = k * 5.3 + 1.6; op('ringar', { w, k }); grop(w); return c; },
    fall(k) { const w = k * 3 + 1.4; op('fall', { w, k }); grop(w); return c; },
    hissar() { op('hissar', { w: 9.4 }); grop(9.4); return c; }, färja() { op('färja', { w: 14.4 }); grop(14.4); return c; },
    studsar(k) { const w = k * 4.3 + 1; op('studsar', { w, k }); grop(w); return c; },
    säck(k = 1) { op('säck', { k }); x += k * 3.4 + 1; return c; }, bom(k = 1) { op('bom', { k }); x += 7; return c; },
    kanon(w = 14, s = 0) { op('kanon', { w, s }); x += w; return c; }, sväng(b) { op('sväng', { b }); x += 12; return c; },
    block() { op('block'); x += 4.2; return c; }, mat(y = 1.4) { op('mat', { y }); return c; }, mål() { x += 5; op('mål'); return c; },
    // kombohallen: mattorna på golvet är den lätta vägen, dukarna och gungorna ovanför är kombovägen
    flyt() { op('flyt'); x += FLYTW; return c; },
  };
  c.kub().golv(8).glipa(4).golv(5).bar(9).golv().säck().golv(3).fall(3).golv(4).sväng('Z').mat()
    .golv(2).ringar(2).golv(4).bom().golv(2).bar(13, [.5]).golv(6).mat().hissar().golv(3).kanon(14).block().golv(4).glipa(5)
    .golv(4).sväng('O').golv(2).fall(5).golv(3).säck(3).färja().golv(3).mat().stegar(3).golv(6).bom(2).ringar(3).golv(4)
    .studsar(4).golv(3).mat().bar(16, [.3, .68]).golv(6).kanon(17, 1).glipa(5.4).golv(3).sväng('N').golv(2).fall(4).golv(3).hissar().golv(3).mat()
    .flyt().golv(3).mat()
    .bom(2).stegar(3, [1]).golv(4).kanon(13, 1).ringar(3).golv(3.5).mat().säck(3).studsar(3).golv(3).bar(20, [.22, .48, .76], { bok: 'E' }).golv(3).bom(2).glipa(5.6).golv(3).mål();
  return { G, O, slut: x };
};

export function hinder(scen, v, R, hj) {
  const E = { kanoner: [], blommor: [], löv: [], fi: [], mynt: [], luftK: 0, tid: 0, mynten: 0, utanLjus: true }, stänger = [], ringar = [], fara = [], bollar = [], väg = [], igrop = x => R.G.some(([a, b]) => x > a && x < b), M = new T.MeshStandardMaterial({ vertexColors: false, color: '#fff' });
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
  const ring = (x, fas) => { const L = 4.1, y0 = HANG_Y + L, g = v.obj(B => B.mellan([0, 0, 0], [0, -L + .2, 0], .028, .028, SVART, 0, 6).lagg(new T.TorusGeometry(.24, .055, 10, 26), '#e8343e', 4, laga(0, -L - .04, 0, 0, .5))); g.position.set(x, y0, 0); v.b(x).lada(.7, .16, .5, '#2a2c32', 4, laga(x, y0, 0), .04); rep(v.b(x), x, y0, 0); const a = t => .56 * sin(t * 2.15 + fas), r = { typ: 'ring', x, vid: t => [x + sin(a(t)) * L, y0 - cos(a(t)) * L], px: x, py: HANG_Y, vx: 0, vy: 0, rita(t, dt) { const q = a(t), nx = x + sin(q) * L, ny = y0 - cos(q) * L; g.rotation.z = q; r.vx = (nx - r.px) / max(dt, .004); r.vy = (ny - r.py) / max(dt, .004); r.px = nx; r.py = ny; } }; ringar.push(r); väg.push({ t: 'ring', r }); };
  const pall = (x, y) => { const w = .68, g = v.obj(B => { B.lada(w * 2, .3, 1.5, '#e8343e', 0, laga(0, -.15, 0), .08).lada(w * 2 - .1, .2, 1.4, '#7a141c', 0, laga(0, -.36, 0), .06).ror(.1, .1, 3, '#3a3d48', 4, laga(0, -1.9, 0), 10); }), p = v.platta({ x0: x - w, x1: x + w, y, typ: 'matta', stock: true }); E.löv.push({ p, g, x, y, w, t: 0 }); väg.push({ t: 'pall', p }); };
  // ---- bygg allt efter ritningen ----
  let nr = 0, tNu = 0; for (const o of R.O) { const { x, w } = o; nr++;
    if (o.n === 'kub') { hj.kub(x + .5); v.rad(x + .1, 1.6, x + .9, 1.6, 2); }
    else if (o.n === 'glipa') v.rad(x - .2, 1.5, x + w + .2, 1.5, 5, .95);
    else if (o.n === 'bar') { stång(x - .9, x + w + .9, HANG_Y); for (let q = 1.2; q < w; q += 1.1) if (!o.s.some(s => abs(s * w - q) < .7)) v.rad(x + q, 2.9, x + q, 2.9, 1); o.s.forEach((s, i) => säck(x + s * w, 3.15, i * 2.1 + nr)); if (o.s.length) mynt(x + w * .5 + 1.6, 3); if (o.bok) v.bokstav(o.bok, x + w * .62, 2.9); }
    else if (o.n === 'stegar') for (let i = 0; i < o.k; i++) { const a = x - .9 + i * 6.4, y = HANG_Y + i * 1.15; stång(a, a + 4.7, y); v.rad(a + 1.2, y - 1.1, a + 3.6, y - 1.1, 3); mynt(a + 5.4, y + .2); if (o.s.includes(i)) säck(a + 2.6, y - .95, nr); }
    else if (o.n === 'ringar') for (let i = 0; i < o.k; i++) { const a = x + 3.4 + i * 5.3; ring(a, i * PI * .5); v.rad(a - 1, 2.7, a + 1, 2.7, 3, -.15); if (i) mynt(a - 2.65, 4); }
    else if (o.n === 'fall') for (let i = 0; i < o.k; i++) { const a = x + 2.2 + i * 3, y = [.35, 1.1, .5, 1.4, .7][i % 5]; pall(a, y); v.rad(a, y + 1.1, a, y + 1.1, 1); }
    else if (o.n === 'hissar') for (let i = 0; i < 2; i++) { const a = x + 2.7 + i * 4, p = v.mover(a - .85, a + .85, 1.5, { dy: 1.5, T: 3.4, fas: i * PI, fasY: 0, f: '#e8343e', f2: '#a01c26', mt: 0, form: 'hiss' }); väg.push({ t: 'mover', p, vid: t => [a, 1.5 + 1.5 * sin(t * PI * 2 / 3.4 + i * PI)] }); v.rad(a, 4.2, a, 4.9, 2); }
    else if (o.n === 'färja') for (let i = 0; i < 2; i++) { const a = x + 3.9 + i * 6.6, p = v.mover(a - 1, a + 1, .6 + i * .5, { dx: 1.7, T: 3.8, fas: i ? 0 : PI, f: '#e8343e', f2: '#a01c26', mt: 0 }); väg.push({ t: 'mover', p, vid: t => [a + 1.7 * sin(t * PI * 2 / 3.8 + (i ? 0 : PI)), .6 + i * .5] }); v.rad(a - 1.4, 2.2 + i * .5, a + 1.4, 2.2 + i * .5, 4); }
    else if (o.n === 'studsar') for (let i = 0; i < o.k; i++) { const a = x + 2.6 + i * 4.3; väg.push({ t: 'studs', p: hj.pad(a, 14.6, 1.9) }); v.rad(a, 2, a, 3.6, 3); if (i) säck(a - 2.15, 3.6, i * 1.7 + nr, 2.3); }
    else if (o.n === 'säck') for (let i = 0; i < o.k; i++) { säck(x + 1.6 + i * 3.4, 1.2, i * 1.3 + nr, 2.5 + i * .15); v.rad(x + 1.6 + i * 3.4 + 1.2, .8, x + 1.6 + i * 3.4 + 2, .8, 2); }
    else if (o.n === 'bom') { bom(x + 3.5, o.k, nr); v.rad(x + 2.3, .8, x + 4.7, .8, 3); mynt(x + 3.5, 1.5); }
    else if (o.n === 'kanon') { kanon(x, x + w, nr * .7); for (let i = 0; i < 3; i++) v.rad(x + 2.4 + i * w / 3.4, 2, x + 3.4 + i * w / 3.4, 2, 2, .2); if (o.s) säck(x + w * .45, 1.2, nr); }
    else if (o.n === 'block') { hj.block(x + 1, 1.5, 1.4, ROD); hj.block(x + 2.6, 1.6, 2.5); v.rad(x + .6, 2.3, x + 3, 3.6, 4); }
    else if (o.n === 'mat') v.äpple(x + .6, o.y);
    else if (o.n === 'sväng') { hj.pad(x + 7, 17.6); hj.bord(x + 5.6, x + 8.2, 3.65); hj.bord(x + 1.3, x + 4.1, 5.25, false); hj.bord(x + 5.6, x + 9.6, 6.8, false); v.rad(x + 7, 1.6, x + 7, 3, 3); v.rad(x + 5.2, 5.4, x + 2, 6.1, 4, .4); v.rad(x + 4.4, 7.2, x + 8.6, 7.6, 5, .4); v.bokstav(o.b, x + 8.6, 8.5); mynt(x + 2.6, 6.5); mynt(x + 1.8, 6.5); säck(x + 4.9, 7.6, nr, 2.2); }
    else if (o.n === 'flyt') { E.flyt = { x0: x - 1, x1: x + FLYTW + 2, n: FLYT.length }; E.noder = FLYT.map((q, i) => { const a = x + FLYTX[i], g = Array.isArray(q), y = g ? q[0] : q;
      if (!g) return { typ: 'studs', x: a, y, p: hj.pad(a, 11.6, 1.9, y) };
      const L = 4.3, amp = .30, freq = 1.5, fas = i, yT = y + L - .05, p = v.gunga(a, yT, { w: 2.1, L, amp, freq, fas, färg: ROD, rep: SVART }); for (const q2 of [-.97, .97]) rep(v.b(a), a + q2, yT, -.1, 22); return { typ: 'gunga', x: a, y, p, sikt: s => { const u = amp * sin((tNu + s) * freq + fas); return [a + sin(u) * L, yT - cos(u) * L + .05]; } }; });
      // några få stjärnor på kombovägen visar var man flyger, resten ligger på golvet så att den lätta vägen räcker till medaljen. Inga hjärtmynt här
      E.noder.forEach((n, i) => { const m = E.noder[i + 1]; if (m && n.y > 2 && i % 2) { const [[mx, my]] = flykt(n.x, n.y, m, [.5]); v.rad(mx, my + .9, mx, my + .9, 1); } if (i % 4 === 1) v.rad(n.x + 2.6, .9, n.x + 4.4, .9, 2); }); }
    else if (o.n === 'mål') hj.mål(x); }
  // ---- styrning och träffar ----
  const X = epik(E, scen, v), bas = { ...X }; let c, vila = 0; Object.assign(X, { fara, bollar, väg, R, igrop, nu: () => tNu, skydd: () => c.skyddad(true) });
  X.koppla = q => { c = q; bas.koppla(q); }; X.ny = () => { bas.ny(); c.S.hang = null; vila = 0; };
  X.miss = (S, t, fall) => { S.hang = null; bas.miss(S, t, fall); }; X.ater = S => { S.hang = null; bas.ater(S); if (!S.p) { if (igrop(S.x + .55)) S.x -= .7; else if (igrop(S.x - .55)) S.x += .7; S.y = v.mark(S.x); } c.skydda(1.1); };
  X.kamera = (S, x) => { const h = ss(2.5, 8, S.y); const F = E.flyt, n = F ? ss(F.x0 - 4, F.x0 + 6, x) * (1 - ss(F.x1 - 6, F.x1 + 4, x)) : 0; /* närmare i kombohallen, så att tjejerna inte blir små */ return { x: x + .8 + n * 1.2, d: 1.9 + h * 2.6 - n * (.5 + h * 1.7), upp: .35 - h * .6 }; };
  X.styr = (S, dt, inp) => {
    vila = max(0, vila - dt); let b = S.hang;
    if (!b && !S.mark && !vila && S.vy < 6 && S.dod <= 0) { for (const q of stänger) if (S.x > q.x0 - .1 && S.x < q.x1 - .15 && abs(S.y + HAND - q.y) < .34) { b = q; break; } if (!b) for (const q of ringar) if (hypot(S.x - q.px, S.y + HAND - q.py) < .95) { b = q; break; } if (b) { Object.assign(S, { hang: b, hv: clamp(S.vx, -3, 3), arm: S.arm || 0, glid: false, voltT: 0, buf: 0, hoppat: false }); E.luftK = 0; c.ljud.land(.5, false); c.P.gnistor(S.x, b.py ?? b.y, 7, '#ffffff', 3); } }
    if (!b) return bas.styr(S, dt);
    S.mark = false; S.p = null; S.glid = false; S.vy = 0; const slapp = (vx, vy) => { S.hang = null; vila = .32; S.vx = vx; S.vy = vy; S.kant = 0; S.buf = 0; if (vy > 1) { S.hoppat = true; c.H.hopp(S); } return true; };
    if (b.typ === 'stång') { S.hv += (inp * 3.7 - S.hv) * min(1, dt * 12); S.x += S.hv * dt; S.vx = S.hv; if (inp) S.dir = sign(inp); S.y += (b.y - HAND - S.y) * min(1, dt * 22); const f = floor(S.arm / PI); S.arm += abs(S.hv) * dt * 3.6; if (floor(S.arm / PI) !== f) c.ljud.steg(false, .8); if (S.buf > 0) return slapp(inp * 6.4, 9.6); if (S.x > b.x1 - .1 && inp > 0) return slapp(4.2, 1); if (S.x < b.x0 && inp < 0) return slapp(-4, 1); }
    else { S.x += (b.px - S.x) * min(1, dt * 30); S.y += (b.py - HAND - .12 - S.y) * min(1, dt * 30); S.vx = b.vx * .4; if (inp) S.dir = sign(inp); if (S.buf > 0) return slapp(clamp(b.vx * .75 + inp * 3.6, -8.6, 8.6), 9.8); }
    return true;
  };
  X.steg = (dt, t, spelar) => {
    const S = c.S; tNu = t; S.tryggY = -1e9; bas.steg(dt, t, spelar && !S.hang); if (spelar && S.hang) { E.tid += dt; S.tryggY = max(S.tryggY, S.y - 3); for (const m of E.mynt) if (!m.t && abs(S.x - m.x) < .8 && m.y > S.y - .5 && m.y < S.y + 2.2) { m.t = 1; m.g.visible = false; X.taMynt(m.x, m.y); } }
    for (const r of ringar) r.rita(t, dt); for (const f of fara) if (abs(f.x - S.x) < 26) f.rita(t); const kan = spelar && S.dod <= 0 && !c.skyddad();
    if (kan) for (const f of fara) if (abs(f.x - S.x) < 3.2 && f.träff(S.x, S.y, t)) { c.skada(sign(f.x - S.x) || S.dir); vila = .4; break; }
    for (const b of bollar) { const q = b.läge(t); if (q.varv !== b.varv) { b.varv = q.varv; b.borta = false; if (abs(b.x1 - S.x) < 18 && spelar) c.ljud.vid(b.x1).kluck(); } const inne = q.x > b.x0 - .3 && !b.borta; b.o.visible = inne; b.x = q.x; if (!inne) continue; b.o.position.set(q.x, b.y + .05 * abs(sin(q.x * 2.2)), 0); b.o.rotation.z = -q.x / b.r;
      if (!spelar || S.dod > 0) continue; const dx = S.x - q.x, dy = S.y - b.y; if (abs(dx) > b.r + .34 || dy > b.r + .12) continue;
      if (S.vy < -1.5 && dy > .02 && !S.mark) { Object.assign(S, { vy: 11.6, mark: false, p: null, hoppat: true, kant: 0, voltT: S.vem === 'alma' ? .5 : 0 }); b.borta = true; b.o.visible = false; c.FL[S.vem].studs(); c.frys(.04); c.skak(.3); c.ljud.pang(); c.P.gnistor(q.x, b.y, 16, '#ffe2a0', 5.5); c.P.ring(q.x, b.y, '#ffffff', .5, 6); X.kedja(q.x, b.y); } else if (kan) c.skada(sign(-dx) || 1); }
  };
  return { X, E };
}
