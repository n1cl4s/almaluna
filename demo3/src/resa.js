// Resan till Emporia: ut från skolan, till stationen, med tåget till Hyllie, över torget och in i köpcentret.
// Allt ligger i en och samma värld (x i meter), så att ingenting behöver laddas om på vägen.
import * as T from 'three'; import { Bygg, laga, sakMaterial, slump, gras } from './bygge.js'; import { Varld } from './delar.js'; import { TEMAN } from './teman.js'; import { tunnel } from './gang.js'; import { byggFordon, stallFordon } from './skatepark.js'; import { storBoll } from './fran_demo.js'; import { bana as flykt } from './studsvag.js'; import { tagset, X1, X2, resan } from './taget.js'; import { arena, ARENA } from './arena.js'; import { emporia as inredning } from './emporia.js';
const { sin, cos, PI, max, min, abs, floor, round, hypot, sqrt } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const TUNNEL = [250, 336], TORG = 5, V = { trapp: [336, 349], dorr: 500, e1: [590, 602], e2: [690, 702], e3: [786, 798], slut: 844 }, Y1 = 5, Y2 = 10.5, Y3 = 16, Y4 = 21.5;
// höjden man går på: rulltrapporna är raka backar
const M = [[-60, 0], [V.trapp[0], 0], [V.trapp[1], Y1], [V.e1[0], Y1], [V.e1[1], Y2], [V.e2[0], Y2], [V.e2[1], Y3], [V.e3[0], Y3], [V.e3[1], Y4], [900, Y4]];
export const mark = x => { let i = 1; while (i < M.length - 1 && M[i][0] < x) i++; const a = M[i - 1], b = M[i]; return mix(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]))); };
const VIT = '#f4f1ea', STAL = '#b4bcc0', MORK = '#2b3236', GUL = '#e0a63a', ROD = '#c8402f', BLA = '#3f78b8';

export function emporia(scen) {
  const spar = (x, z) => x < 251 && z < -2.75 && z > -6.4;
  const v = new Varld(scen, { ...TEMAN.skolgard, löv: ['#4f8a34', '#7fa848', '#33663a', '#8fae50', '#6f9a3c', '#2f5a38'], fjärran: [[-160, 9, '#a9b7bd', '#c0c9cc', 4, 1.3], [-122, 6, '#8fa38f', '#a9b6a6', 2, 2.2]] }, { seed: 31, malText: 'Framme på taket!', minX: -6, maxX: V.slut + 6, markMax: 209, har: false, ridå: 33, land: [[-40, 0], [900, 0]], asfalt: [], typ: x => x < 13 ? 3 : x > 60 && x < 118 ? 3 : x > 118 ? 0 : 1, sank: (x, z) => spar(x, z) ? 1.05 : 0, utanGras: (x, z) => x < -2.6 || z < -1 && z > -8.6 || z > 0 && x > 62.5 && x < 101 });
  const bakY = v.markYZ, r = slump(5); v.mark = mark; v.markYZ = (x, z) => x > 250 ? mark(max(350, x)) : bakY(x, z); v.kattPos = []; v.strålar = [-60]; v.ord = 'EMPORIA';
  const b = x => v.b(x), sm = v.sm, mesh = (g, m, sk) => v.mesh(g, m, sk), studsvag = [], NOD = n => { studsvag.push(n); return n; }, vaggar = [], langt = x => abs(x - (v.KX ?? 0)) > 24;
  // ---- en sak som man kan studsa på: fjädrar när man landar och ligger i studsvägen ----
  const fjadra = (p, o, x, k = 420, d = 13, f = .9) => v.rorliga.push((t, dt) => { if (abs(p.dip) + abs(p.dv) < .001) return; p.dv += (-p.dip * k - p.dv * d) * dt; p.dip = clamp(p.dip + p.dv * dt, -.25, .4); if (!langt(x)) o.position.y = o.userData.y - p.dip * f; });
  const studs = (x, h, w, kraft, fn, { y = mark(x), z = 0, vagg = 0, mjuk = 0, nod = 1 } = {}) => { const o = v.obj(fn); o.position.set(x, y + h, z); o.userData.y = y + h; const p = v.platta({ x0: x - w / 2, x1: x + w / 2, y: y + h, typ: 'studs', studs: kraft }); mjuk ? fjadra(p, o, x, 170, 8, 1.3) : fjadra(p, o, x); if (vagg) vaggar.push({ x0: x - w / 2 + .15, x1: x + w / 2 - .15, y: y + h, y0: y - .3 }); if (nod) NOD({ typ: 'studs', x, p }); return o; };
  const boll = (x, typ, { l = 1.6, fart = 1.3, y, r: R = .5 } = {}) => { const o = storBoll(typ, R, scen), h = { x, y: (y ?? mark(x)) + R, r: R, vx: fart, a: x - l, b: x + l, o, typ, borta: 0, z: y === undefined ? .3 : 0, nod: x, yb: y }; o.position.set(x, h.y, h.z); v.hot.push(h); NOD({ typ: 'boll', h, x, y: (y ?? mark(x)) + R * 2 + .02 }); };
  // städroboten rullar fram och tillbaka: hoppa över den eller studsa på den
  const robot = (x, l = 2.4) => { const g = new T.Group(), kr = v.obj(B => { B.lagg(new T.LatheGeometry([[.01, -.40], [.52, -.38], [.54, -.18], [.47, .04], [.29, .20], [.01, .26]].map(q => new T.Vector2(...q)), 30), '#eef1f8', 4, laga(0, 0, 0)).ror(.56, .58, .13, '#4a5160', 7, laga(0, -.37, 0), 28).lada(.56, .20, .12, '#2a2f3a', 4, laga(0, -.06, .42, -.35), .05); for (const q of [-1, 1]) { B.klot(.065, '#ff4a3a', 12, laga(q * .13, -.05, .49), 2).lada(.22, .045, .04, '#1c1e24', 0, laga(q * .14, .07, .47, -.3, 0, -q * .42), .01); for (let i = 0; i < 5; i++) { const a = i * 1.257; B.mellan([q * .5, -.36, .3], [q * .5 + cos(a) * .16, -.41, .3 + sin(a) * .16], .02, .03, '#f0b32a', 0, 4); } } B.ror(.014, .014, .26, '#4a5160', 4, laga(0, .38, 0), 6).klot(.06, '#ff9a2a', 12, laga(0, .52, 0), 1); }); g.add(kr); scen.add(g); const h = { x, y: mark(x) + .45, r: .45, vx: 1.7, a: x - l, b: x + l, o: g, typ: 'robot', borta: 0, z: .2 }; g.position.set(x, h.y, .2); v.hot.push(h); v.rorliga.push(t => { if (langt(h.x)) return; kr.rotation.z = -g.rotation.z + .03 * sin(t * 9); }); };
  const S = { v, b, sm, mesh, scen, r, mark, laga, studs, boll, robot, NOD, studsvag, vaggar, fjadra, langt, V, Y1, Y2, Y3, Y4, STAL, MORK, VIT, GUL, ROD, BLA };

  // ================= 1. ut ur gångtunneln, brädorna ställs vid cykelstället, och bort till stationen =================
  tunnel(scen, -3, 1, 110, '#5f8a3a').ram(b(-3)); const FO = byggFordon(scen, sm); let rull = 0; for (let x = -28; x < 6; x += 3.4) v.stjarnor.push([x, 1.0]);
  const bank = (x, kraft = 11, f = '#c2a058') => { const B = b(x), y = mark(x); for (const q of [-.7, .7]) B.lada(.12, .5, .62, '#8d9290', 5, laga(x + q, y + .25, -.1), .03); studs(x, .62, 2.04, kraft, B2 => { for (let i = 0; i < 4; i++) B2.lada(2.0, .075, .16, f, 1, laga(0, -.04, -.28 + i * .187), .018); }, { z: -.1 }); };
  const lykta = (x, h = 3.5, z = -.1) => { const B = b(x), y = mark(x); B.ror(.055, .045, h - .2, '#4a5555', 4, laga(x, y + h / 2 - .1, z), 10).ror(.10, .10, .5, '#4a5555', 4, laga(x, y + .25, z), 10); studs(x, h, 1.24, 11.6, B2 => B2.ror(.10, .10, .12, '#4a5555', 4, laga(0, -.42, 0), 10).klot(.24, '#fff4d6', 8, laga(0, -.24, 0, 0, 0, 0, [1, .85, 1]), 2).lagg(new T.SphereGeometry(.42, 22, 8, 0, PI * 2, 0, PI / 2).scale(1, .62, 1), '#c9d0cf', 4, laga(0, -.26, 0)).ror(.42, .42, .04, '#8b9594', 4, laga(0, -.26, 0), 22), { z }); };
  // brevlåda, cykelställ och busskur på vägen till stationen
  const racke = (x, h = 1.5) => { const B = b(x), y = mark(x); for (const q of [-.75, .75]) B.ror(.05, .05, h, STAL, 4, laga(x + q, y + h / 2, -.1), 10); for (let i = 0; i < 6; i++) B.ror(.025, .025, h - .3, STAL, 4, laga(x - .55 + i * .22, y + h / 2, -.1), 7); studs(x, h, 1.7, 11.6, B2 => B2.mellan([-.85, -.04, 0], [.85, -.04, 0], .06, .06, STAL, 4, 10), { z: -.1, vagg: 1 }); };
  bank(9); racke(15.6);
  { const x = 22.4, B = b(x), y = 0; for (const q of [-1.7, 1.7]) for (const z of [-1.5, .7]) B.ror(.05, .05, 2.4, MORK, 4, laga(x + q, 1.2, z), 9); B.lada(3.4, 2.0, .05, '#cfe2e8', 6, laga(x, 1.25, -1.5), .01).lada(2.4, .08, .4, '#c2a058', 1, laga(x, .55, -1.2), .02); studs(x, 2.5, 3.6, 11.4, B2 => B2.lada(3.8, .12, 2.6, '#4c5a60', 4, laga(0, -.06, -.4), .04).lada(3.84, .05, 2.64, '#8fa0a6', 4, laga(0, -.10, -.4), .01)); }
  boll(30, 'boll', { l: 2 }); lykta(37); bank(43.6); racke(50); lykta(56.6);
  for (const [x, z, k, s, f] of [[13, -7.4, 1, 1.3, 1], [27, -9.4, 0, 1.5, 2], [39, -8.6, 2, 1.3, 0], [51, -9.4, 0, 1.45, 1], [62, -10.2, 1, 1.3, 2]]) v.träd(x, z, k, s, f);
  for (let x = 10; x < 64; x += 5) v.buske(x + r() * 2, -8.9 - r(), .8 + r() * .4, floor(r() * 3));

  // ================= 2-4. stationen, tåget och Hyllie =================
  const tag = tagset(S, { TUNNEL, bank, lykta, racke });

  // ================= 5. torget och Emporia =================
  S.lyktan = lykta; S.banken = x => bank(x, 11, '#a9b2b5'); arena(S, TORG);
  const inr = inredning(S, { TUNNEL, TORG, bank, lykta, racke });

  // ---- mål, stjärnor och bokstäver följer hoppen ----
  studsvag.sort((a, c) => a.x - c.x); for (const n of studsvag) if (n.y === undefined) n.y = n.sikt ? n.sikt(0)[1] : n.p.yAt(n.x);
  const ORD = [...'EMPORIA'], BX = [30, 398, 516, 570, 637, 732, 810]; let bi = 0;
  studsvag.forEach((n, i) => { const m = studsvag[i + 1]; if (!m || m.x - n.x > 13.8) return; const [x, y] = n.ut || [n.x, n.y], F = flykt(x, y, { x: m.x, y: m.y, typ: m.typ }, [.27, .5, .73]); if (bi < 7 && m.x > BX[bi]) { v.bokstav(ORD[bi++], F[1][0], F[1][1] + .9, '#4a2a08', '#ffc83a'); F.splice(1, 1); } for (const [a, c] of F) v.stjarnor.push([a, c + .85]); });
  for (const x of [12, 33, 47, 66, 74, 312, 330, 355, 385.2, 391.8, 405, 418.6, 432.6, 439, 446, 452.6, 462.4, 484, 492, 511, 539, 567, 609.6, 623, 663.6, 683, 709.4, 730, 743, 770, 808, 830]) for (const q of [-.8, 0, .8]) v.stjarnor.push([x + q, mark(x + q) + 1]);
  for (const [a, c] of [V.trapp, V.e1, V.e2, V.e3]) for (let i = 1; i < 6; i++) { const x = mix(a, c, i / 6); v.stjarnor.push([x, mark(x) + 1.05]); }
  v.applen.push([33.5, 3.4], [326, 2.4], [411.8, Y1 + 3.6], [480, Y1 + 3.4], [549.2, Y1 + 3.6], [658.7, Y2 + .62], [726.6, Y3 + 3.2], [816, Y4 + 3.2]);
  v.port(V.slut - 8, Y4, '#ffd23f', '#ff9a3a');
  const L = v.slut(), kl = v => ({ sol: v[0], fyll: v[1], env: v[2] }), UTE = [1, 1, 1], UNDER = [.62, 1.7, .80], INNE = [.74, 1.25, 1.06], ljusNu = [1, 1, 1], varm = { v: 0 }, INGA_LOV = { lov: { pa: 0 } }; // filmbildens lövskuggor finns under träden vid skolan, inte i tågtunneln, på torget eller inomhus
  const FOAJE = [.42, 1.25, .95], zon = x => x > ARENA.in + .5 && x < ARENA.ut - .5 ? FOAJE : x > TUNNEL[0] + 1 && x < TUNNEL[1] + 3 ? UNDER : x > V.dorr && x < V.e3[1] - 4 ? INNE : UTE;
  return { ...L, mark, studsvag, vaggar, hoppar: V.slut + 12.6, /* de hoppar från taket till nästa bana */ rytm: true, pengar: true, vy: x => { const u = ss(374, 384, x) * (1 - ss(424, 432, x)); return { d: 7.6 * u, upp: 2.1 * u }; }, shop: ARENA.shop, saljare: S.saljare, golvF: '#a8a296', slut: V.slut, minK: 2.6, maxK: V.slut - 5, tunnel: inr.tunnel, mål: v.mål,
    ljus(x, dt, direkt) { const z = zon(x), k = direkt ? 1 : 1 - Math.exp(-3.2 * dt); for (let i = 0; i < 3; i++) ljusNu[i] += (z[i] - ljusNu[i]) * k; varm.v += ((z === INNE ? 1 : 0) - varm.v) * k; return { ...kl(ljusNu), varm: varm.v, film: x < 120 ? undefined : INGA_LOV }; }, inne: x => zon(x) !== UTE, ljudplats: x => x < 26 ? 'skolgard' : x < V.dorr ? 'station' : 'kopcentrum',
    ...resan(tag, S),
    // kommer de från skateparken rullar de in ur tunneln och ställer brädorna vid cykelstället
    inifran() { rull = 1; }, steg(dt, t, S0, q) { this.resa.sen = this.kvar <= 0 ? 1 : 0; this.minK = S0.x < 7 ? -200 : 2.6; const U = this; if (rull) S0.styr = d => { if (!rull) return false; const kvar = 7.4 - S0.x; S0.vx += ((kvar < 5 ? 5.6 : 9.4) - S0.vx) * (1 - Math.exp(-4 * d)); S0.x += S0.vx * d; S0.y = U.mark(S0.x); S0.vy = 0; S0.mark = true; S0.p = null; S0.dir = 1; S0.trygg = max(.4, S0.x); S0.skate = { roll: 0, flip: 0, snurr: 0, luft: false, rail: false, sparka: 0, lag: .28, v: S0.vx }; if (kvar < 0) { rull = 0; S0.skate = null; S0.vy = 5.2; S0.mark = false; S0.styr = null; q.ljud.hopp(true); q.P.damm(S0.x, S0.y, 6, .5); return false; } return true; }; else { S0.styr = null; S0.skate = null; }
      if (q.kx < 34) stallFordon(FO, q, S0, false, { alma: [11.6, U.mark(11.6), -.95], luna: [12.9, U.mark(12.9), -.95] }); q.ljud.hjul?.(rull ? .7 : 0); } };
}
