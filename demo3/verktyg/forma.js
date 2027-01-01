// Skulpterar Alma och Luna som mjuka former (avståndsfält), gör nät av dem och sparar src/figurer.bin.
//   node verktyg/forma.js
import fs from 'fs'; import zlib from 'zlib'; import path from 'path'; import { fileURLToPath } from 'url';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const { min, max, abs, sqrt, sin, cos, exp, PI, atan2, hypot } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// ---- former ----
const sph = (c, r) => p => hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) - r;
const ell = (c, r) => p => { const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2], k0 = hypot(x / r[0], y / r[1], z / r[2]), k1 = hypot(x / r[0] ** 2, y / r[1] ** 2, z / r[2] ** 2); return k1 < 1e-9 ? -min(...r) : k0 * (k0 - 1) / k1; };
const cap = (a, b, ra, rb = ra) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2; return p => { const x = p[0] - a[0], y = p[1] - a[1], z = p[2] - a[2], t = clamp((x * d[0] + y * d[1] + z * d[2]) / l); return hypot(x - d[0] * t, y - d[1] * t, z - d[2] * t) - mix(ra, rb, t); }; };
const box = (c, h, r) => p => { const x = abs(p[0] - c[0]) - h[0] + r, y = abs(p[1] - c[1]) - h[1] + r, z = abs(p[2] - c[2]) - h[2] + r; return hypot(max(x, 0), max(y, 0), max(z, 0)) + min(max(x, y, z), 0) - r; };
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
const U = (k, ...f) => p => { let d = f[0](p); for (let i = 1; i < f.length; i++) d = smin(d, f[i](p), k); return d; };
const Sub = (k, a, ...b) => p => { let d = a(p); for (const f of b) d = -smin(-d, f(p), k); return d; };
const And = (k, a, b) => p => -smin(-a(p), -b(p), k);
const pl = (n, o) => { const l = hypot(...n); return p => ((p[0] - o[0]) * n[0] + (p[1] - o[1]) * n[1] + (p[2] - o[2]) * n[2]) / l; };
const add = (a, b, t = 1) => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t];
const grad = (f, p, e = .0015) => { const g = [0, 1, 2].map(i => { const a = [...p], b = [...p]; a[i] += e; b[i] -= e; return f(a) - f(b); }), l = hypot(...g) || 1; return g.map(v => v / l); };
// ---- nät (surface nets) ----
function nat(f, lo, hi, h) {
  const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / h) + 1), [nx, ny, nz] = n, v = new Float32Array(nx * ny * nz), id = (x, y, z) => x + nx * (y + ny * z);
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) v[id(x, y, z)] = f([lo[0] + x * h, lo[1] + y * h, lo[2] + z * h]);
  const vid = new Int32Array(v.length).fill(-1), P = [], I = [];
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    let m = 0, c = 0, s = [0, 0, 0]; const q = [];
    for (let k = 0; k < 8; k++) { const w = v[id(x + (k & 1), y + (k >> 1 & 1), z + (k >> 2))]; q.push(w); if (w < 0) m |= 1 << k; }
    if (!m || m === 255) continue;
    for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) { const b = a | bit; if (b === a || (q[a] < 0) === (q[b] < 0)) continue; const t = q[a] / (q[a] - q[b]); s[0] += (a & 1) + (bit === 1 ? t : 0); s[1] += (a >> 1 & 1) + (bit === 2 ? t : 0); s[2] += (a >> 2) + (bit === 4 ? t : 0); c++; }
    let p = [lo[0] + (x + s[0] / c) * h, lo[1] + (y + s[1] / c) * h, lo[2] + (z + s[2] / c) * h];
    for (let k = 0; k < 2; k++) { const d = f(p); if (abs(d) < h) p = add(p, grad(f, p), -d * .8); }
    vid[id(x, y, z)] = P.length; P.push(p);
  }
  const quad = (a, b, c, d, fl) => { if (min(a, b, c, d) < 0) return; fl ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const s = v[id(x, y, z)] < 0;
    if (s !== v[id(x + 1, y, z)] < 0) quad(vid[id(x, y - 1, z - 1)], vid[id(x, y, z - 1)], vid[id(x, y, z)], vid[id(x, y - 1, z)], !s);
    if (s !== v[id(x, y + 1, z)] < 0) quad(vid[id(x - 1, y, z - 1)], vid[id(x - 1, y, z)], vid[id(x, y, z)], vid[id(x, y, z - 1)], !s);
    if (s !== v[id(x, y, z + 1)] < 0) quad(vid[id(x - 1, y - 1, z)], vid[id(x, y - 1, z)], vid[id(x, y, z)], vid[id(x - 1, y, z)], !s);
  }
  return { P, I };
}
export const B = Object.fromEntries('hips spine chest neck head armL armR foreL foreR handL handR fingL fingR thighL thighR shinL shinR footL footR toeL toeR eyeL eyeR lidL lidR browL browR hemF hemB hemL hemR hood'.split(' ').map((n, i) => [n, i]));
const KIND = { head: 0, skin: 1, top: 2, pants: 3, sock: 4, shoe: 5, sole: 6, hair: 7, eye: 8, lid: 9, lash: 10, lace: 11, vante: 12, halsduk: 13, vaska: 14, smycke: 15 };

/** plagg: en funktion som får figurens mått och former och ger { delar, runt }: bara de nya delarna görs då till nät (verktyg/plagg.js) */
// ---- mockasneakern: låg och smal, med rak tunn sula, polstrad krage, plös och platta snören ----
export const mocka = K => { const { D, luna, ank, parts } = K, delar = []; for (const q of [1, -1]) { const a = ank(q), x = a[0], ay = a[1], E = q > 0 ? 'L' : 'R', L = D.foot * 1.06, b = -.073, t = b + L, ox = q * .005, KR = ay + (luna ? .040 : .036);
    const halv = u => mix(mix(.0335, .0375, ss(0, .30, u)), .0445, ss(.35, .72, u)), outl = (p, m = 0) => { const z = p[2], u = clamp((z - b) / L), w = halv(u) + m, cx = x + ox * ss(.3, .85, u), zz = clamp(z, b + .034, t - .050); return hypot(p[0] - cx, (z - zz) * (z > zz ? .90 : 1)) - w; };
    const topp = z => mix(mix(.056, .082, ss(.125, .070, z)), KR + .020, ss(.078, .012, z)), N = 2.5;
    const kropp = p => { const z = p[2], u = clamp((z - b) / L), H = topp(z), s = clamp(p[1] / H), o = outl(p), w = halv(u); return (p[1] < H ? o + w * (1 - (1 - s ** N) ** (1 / N)) : o + w + (p[1] - H)) * .75; };
    const skaft = cap([x, .045, -.034], [x, KR + .03, -.014], .0385, luna ? .0420 : .0390), krage = p => KR + min(.022, 7 * (p[2] + .010) ** 2) - .004;
    const hel = U(.016, kropp, skaft);
    const upper = Sub(.007, And(.004, And(.007, And(.004, hel, p => outl(p, .0005)), p => (p[1] - krage(p)) * .8), pl([0, -1, 0], [0, .016, 0])), cap([x, ay + .006, -.010], [x, ay + .10, -.012], luna ? .0265 : .0255));
    // plösen sticker upp framför vristen
    const seg = (p, A, C) => { const v = [C[1] - A[1], C[2] - A[2]], k = clamp(((p[1] - A[1]) * v[0] + (p[2] - A[2]) * v[1]) / (v[0] ** 2 + v[1] ** 2)); return hypot(p[1] - A[1] - v[0] * k, p[2] - A[2] - v[1] * k); };
    const plos = p => hypot(max(abs(p[0] - x) - .0145, 0), seg(p, [x, KR - .020, .040], [x, KR + .022, .0275])) - .0065;
    const allt = U(.003, upper, plos), rand = p => { const y0 = .010 * ss(.80, 1.02, (p[2] - b) / L), y1 = .0265 + .003 * ss(.35, 0, (p[2] - b) / L), my = (y0 + y1) / 2, hh = (y1 - y0) / 2, dy = abs(p[1] - my) - hh, o = outl(p, .0032), r = .0035; return min(max(o + r, dy + r), 0) + hypot(max(o + r, 0), max(dy + r, 0)) - r; };
    const ned = (dx, z) => { let y = .22; for (let j = 0; j < 60; j++) y -= clamp(allt([x + dx, y, z]), -.02, .02) * .6; return [x + dx, y + .0008, z]; };
    const band = (A, C) => { const m = grad(allt, A), n = hypot(m[1], m[2]) || 1, s = [0, -m[2] / n, m[1] / n], v = C.map((c, i) => c - A[i]), l = v[0] ** 2 + v[1] ** 2 + v[2] ** 2; return p => { const w = p.map((c, i) => c - A[i]), k = clamp((w[0] * v[0] + w[1] * v[1] + w[2] * v[2]) / l), e = w.map((c, i) => c - v[i] * k), sc = e[1] * s[1] + e[2] * s[2]; return Math.sqrt(max(0, e[0] ** 2 + e[1] ** 2 + e[2] ** 2 - sc * sc) + max(abs(sc) - .0024, 0) ** 2) - .0024; }; };
    const lz = [.046, .061, .076, .091].map((z, i) => { const B2 = .0285 - i * .0014 /* halva avståndet mellan hålen */, e = (ned(-B2, z)[1] + ned(B2, z)[1]) / 2, m = max(ned(0, z)[1], ned(-B2 * .5, z)[1], ned(B2 * .5, z)[1]) + .0021, P = [-1, -.8, -.55, -.28, 0, .28, .55, .8, 1].map(k => [x + k * B2, max(m - (m - e + .0006) * abs(k) ** 2.6, ned(k * B2, z)[1] + (abs(k) < 1 ? .0019 : -.0006)), z]); /* en jämn båge över plösen */ return U(.001, ...P.slice(1).map((c, j) => band(P[j], c))); });
    const W = p => { const u = ss(.059, .112, p[2]); return [[B['foot' + E], 1 - u], [B['toe' + E], u]]; }, bx = { lo: [x - .066, -.006, b - .012], hi: [x + .066, KR + .045, t + .012] };
    delar.push({ k: 'shoe', f: allt, ...bx, h: .0072, fin: 1, w: W }, { k: 'sole', f: rand, ...bx, hi: [x + .066, .038, t + .012], h: .0078, fin: 1, w: W }, { k: 'lace', f: U(.0005, ...lz), lo: [x - .040, .03, .018], hi: [x + .040, .19, .112], h: .0032, w: W, noAO: 1 }); }
  return { delar, runt: [...parts.filter(p => !['shoe', 'sole', 'lace'].includes(p.k)), ...delar.filter(p => p.k !== 'lace')] }; };
export function figur(G, plagg) {
  const mam = G === 'mamma' /* mamma: vuxen och längre, med lång öppen kappa, stickad tröja och raka byxor */, luna = G === 'luna' || mam, mv = G === 'malvakt' /* pojken i målet på Fotbollsplanen: en smal och lång 15-åring med långa ärmar, kort hår med lugg och handskar */, bror = G === 'lillebror', tv1 = G === 'tvilling1', tv2 = G === 'tvilling2', barn = bror || tv1 || tv2 /* syskonen på Cykelturen: kortare kropp mot samma huvud */, lang = luna || mv || tv1 || tv2, sneak = luna || barn /* vanliga skor och korta strumpor */, parts = [], solids = [];
  const al = G === 'alma', lu = G === 'luna', systrar = al || lu;
  // Mått: 4,4 huvuden (Alma) och 4,7 huvuden (Luna)
  const D = mam ? { hipY: .985, hipX: .078, thigh: .455, shin: .440, spine: 1.095, chest: 1.235, neck: 1.438, head: 1.462, shX: .134, shY: 1.376, up: .275, fo: .242, hs: 1.0, foot: .25 }
    : bror ? { hipY: .505, hipX: .064, thigh: .215, shin: .205, spine: .580, chest: .672, neck: .806, head: .822, shX: .099, shY: .770, up: .146, fo: .130, hs: 1.0, foot: .196 }
    : barn ? { hipY: .640, hipX: .066, thigh: .280, shin: .275, spine: .718, chest: .820, neck: .974, head: .990, shX: .105, shY: .930, up: .176, fo: .158, hs: 1.0, foot: .212 }
    : luna ? { hipY: .845, hipX: .078, thigh: .39, shin: .365, spine: .94, chest: 1.07, neck: 1.262, head: 1.292, shX: .132, shY: 1.205, up: .24, fo: .215, hs: 1.0, foot: .25 }
    : mv ? /* 15 år: 5,6 huvuden, långa ben och armar */ { hipY: .945, hipX: .078, thigh: .435, shin: .425, spine: 1.048, chest: 1.190, neck: 1.398, head: 1.418, shX: .146, shY: 1.338, up: .265, fo: .238, hs: 1.0, foot: .268 }
    : { hipY: .74, hipX: .072, thigh: .335, shin: .318, spine: .83, chest: .95, neck: 1.122, head: 1.140, shX: .118, shY: 1.072, up: .205, fo: .185, hs: 1.0, foot: .238 };
  const A = .70, ad = q => [q * sin(A), -cos(A), 0], an = q => [-q * cos(A), -sin(A), 0];
  const sh = q => [q * D.shX, D.shY, -.005], el = q => add(sh(q), ad(q), D.up), wr = q => add(el(q), ad(q), D.fo), kn = q => add(wr(q), ad(q), .062);
  const hp = q => [q * D.hipX, D.hipY - .03, 0], knee = q => [q * (D.hipX + .004), D.hipY - .03 - D.thigh, .004], ank = q => [q * (D.hipX + .006), D.hipY - .03 - D.thigh - D.shin, 0];
  const footY = ank(1)[1], J = {};
  const hy = D.head, O = y => hy + y; // y inne i huvudet
  // ---- huvud ----
  // Ögon, fransar, bryn och mun målas i figurmaterial.js (ANS har måtten). Här formas bara det mjuka: runda kinder, liten haka, kulnäsa och en svag buktning där ögonen sitter
  const EY = .143, EX = systrar ? .0510 : .0610, eR = .0465, eyeC = q => [q * EX, O(EY), .0755];
  const face = U(.055, ell([0, O(.185), -.012], al ? [.141, .140, .145] : lu ? [.134, .137, .142] : [.136, .135, .142]), ell([0, O(mv ? .104 : .112), .028], al ? [.096, .084, .097] : lu ? [.085, .087, .094] : luna ? [.086, .084, .094] : mv ? [.083, .086, .094] : [.092, .082, .096]), sph([0, O(lu ? .041 : luna ? .043 : mv ? .031 : .046), .070], luna ? .024 : mv ? .029 : .025));
  const cheeks = U(.045, face, ...[1, -1].map(q => ell([q * .061, O(.098), .076], mv ? [.024, .026, .030] : lu ? [.030, .030, .033] : luna ? [.031, .029, .034] : al ? [.038, .035, .038] : [.036, .033, .037])));
  const globes = U(.022, cheeks, ...[1, -1].map(q => ell([q * EX, O(EY), .0735], systrar ? [.043, .035, .045] : [.043, .037, .0465])));
  // Alma och Luna har startbildens näsa: smal rygg, liten uppåtnäsa och små näsvingar, längre ner än på de andra. Höjderna är desamma som nas och mun i ANS
  const tj = G === 'alma' || G === 'luna', NY = luna ? .0920 : .0950, MY = luna ? .0610 : .0640;
  const nose = tj ? U(.010, globes, U(.012, ell([0, O(NY), .1285], luna ? [.0106, .0086, .0094] : [.0114, .0090, .0098]), cap([0, O(.142), .1130], [0, O(NY + .006), .1255], .0058, .0068)), ...[1, -1].map(q => sph([q * (luna ? .0106 : .0112), O(NY - .0026), .1198], .0052)))
    : U(.016, globes, ell([0, O(.1045), .1290], luna ? [.0125, .0100, .0125] : [.0135, .0108, .0135]), ell([0, O(.128), .1190], [.0050, .020, .0070]), ...[1, -1].map(q => sph([q * .0115, O(.1015), .1220], .0062))); // rund och lite uppåt
  const lips = tj ? U(.010, nose, ell([0, O(MY + .0030), .1090], [.028, .0050, .0125]), ell([0, O(MY - .0060), .1085], [.023, .0062, .0120])) : U(.014, nose, ell([0, O(.066), .1080], [.034, .0110, .0120]));
  const sockets = U(.02, lips, ...[1, -1].map(q => Sub(.01, ell([q * .124, O(.128), -.010], [.015, .035, .025]), ell([q * .139, O(.130), -.001], [.009, .021, .014]))));
  const neck = cap([0, D.neck - .05, -.018], [0, O(.06), -.008], mv ? .054 : luna ? .047 : .044, mv ? .052 : .046);
  const head = U(.03, sockets, neck);
  const headW = p => { const t = ss(D.neck - .03, O(.035), p[1]); return [[B.chest, (1 - t) * (1 - t)], [B.neck, 2 * t * (1 - t)], [B.head, t * t + (p[1] > O(.05) ? 1 : 0)]]; };
  parts.push({ k: 'head', f: head, lo: [-.18, D.neck - .06, -.18], hi: [.18, O(.35), .18], h: .0068, w: headW });
  // ---- hår på huvudet ----
  const partX = al ? .006 : luna ? .002 : .022; // nära mittbena, med egen volym för Alma
  const strand = p => { const x = p[0] - partX, y = p[1] - O(.31), z = p[2] + .02, a = atan2(z, .05 + abs(x) + max(0, -y) * .75); return .0030 * sin(a * 11 + (x > 0 ? 1.3 : 0)) * ss(.02, .09, abs(x) + max(0, -y)) * ss(.08, -.02, p[2]) + .0060 * exp(-((x / .0075) ** 2)) * ss(.20, .27, p[1] - hy) * ss(-.14, -.04, p[2]); };
  const capF = mv ? U(.03, ell([0, O(.196), -.018], [.1405, .1440, .1490]), ell([0, O(.128), -.040], [.1330, .100, .102])) : U(.03, ell([0, O(.190), -.020], al ? [.1505, .1540, .158] : [.1460, .1495, .155]), ell([0, O(.128), -.044], al ? [.143, .102, .100] : [.140, .100, .098]));
  const line = ell([0, O(.085), .165], [luna ? .108 : .112, luna ? .172 : .170, .135]);
  let hair = Sub(.016, capF, line, mv ? pl([0, 1, -.62], [0, O(.118), -.03]) /* kort i sidorna och nacken */ : pl([0, 1, .55], [0, O(-.005), -.03]));
  const lock = (pts, r, k = .02) => U(k, ...pts.slice(1).map((p, i) => cap(pts[i], p, r[i], r[i + 1])));
  // luggen delar sig i mittbenan och sveper ut förbi tinningarna, tunn så att den hör ihop med resten
  const sv = q => lock([[.012, .316, .058], [.042, .300, .082], [.074, .270, .088], [.102, .232, .078], [.120, .192, .058]].map(([x, y, z]) => [q * x + partX * max(0, 1 - x * 9), O(y), z]), [.006, .0075, .0085, .009, .008], .03);
  if (mv) { /* rufsigt: korta tofsar som står åt olika håll, och en lugg som faller snett */ const T0 = [], t = (a, h, r, l, up, vr = 0) => { const c = [sin(a) * r, O(h), cos(a) * r - .02], u = [sin(a + vr), up, cos(a + vr)], L = hypot(...u); T0.push(lock([c, add(c, u, l * .55 / L), add(add(c, u, l / L), [sin(a + vr + .8) * .012, -.006, 0])], [.034, .025, .007], .03)); };
    // volym uppe på, kort i sidorna och nacken, och en lugg som sveper åt ena hållet
    for (let i = 0; i < 9; i++) t(i / 9 * 2 * PI + .2, .272, .084, .046 + .010 * ((i * 5) % 3), .42, .75); for (let i = 0; i < 6; i++) t(i / 6 * 2 * PI + .6, .318, .038, .050 + .010 * (i % 2), .75, .9); for (const [a, l, h] of [[-.74, .050, .284], [-.44, .066, .298], [-.14, .078, .306], [.16, .080, .308], [.46, .070, .300], [.74, .052, .286]]) t(a, h, .104, l, .10, .75);
    hair = U(.030, hair, ...T0); }
  else if (bror) { /* mjukt och rufsigt, med lång lugg åt sidan */ const T0 = [], t = (a, h, r, l, up, vr = 0, b = .034) => { const c = [sin(a) * r, O(h), cos(a) * r - .02], u = [sin(a + vr), up, cos(a + vr)], L = hypot(...u); T0.push(lock([c, add(c, u, l * .55 / L), add(add(c, u, l / L), [sin(a + vr + .8) * .014, -.010, 0])], [b, b * .72, .007], .03)); }; for (let i = 0; i < 10; i++) t(i / 10 * 2 * PI + .3, .255, .096, .062 + .014 * ((i * 5) % 3), .15, (i % 3 - 1) * .5); for (let i = 0; i < 5; i++) t(i / 5 * 2 * PI + .6, .312, .040, .050 + .012 * (i % 2), .9, i % 2 ? .7 : -.6); for (let i = 0; i < 9; i++) t(PI + (i - 4) * .46, .165, .134, .058 + .014 * (i % 2), -.35, (i % 3 - 1) * .5); for (const [a, l] of [[-.72, .088], [-.40, .100], [-.06, .104], [.26, .096], [.56, .082]]) t(a, .288, .116, l, -.62, .42, .030); for (const q of [-1, 1]) t(q * 1.24, .205, .134, .070, -1.1, q * -.3);
    hair = U(.030, hair, ...T0); }
  else hair = U(.045, hair, sv(1), sv(-1)); const h0 = hair; hair = p => h0(p) + strand(p);
  parts.push({ k: 'hair', f: hair, lo: [-.19, O(-.06), -.20], hi: [.19, O(.36), .17], ...(mv || barn ? { lo: [-.24, O(-.10), -.27], hi: [.24, O(.45), .21] } : {}), h: .0075, w: () => [[B.head, 1]] });
  if (tv2) { /* rött hårband ovanpå håret, med en stor rosett */ const n = [0, .34, -.94], bl = [0, O(.250), .050], sl = pl(n, bl), RO = (q, a) => { /* en ögla: smal vid knuten, bred och platt ytterst, med en grop i mitten */ const c = cos(a), s = sin(a); return p => { const x = p[0] * q - .010, y = p[1] - O(.338), z = p[2] - .030, u = x * c + y * s, v = -x * s + y * c, k = clamp(u / .135), h = .018 + .046 * ss(0, .75, k), dj = .014 + .016 * sin(k * PI); return ell([.072, 0, 0], [.076, h, dj])([u, v, z + .10 * u * u * 6 - .012 * k]) * .8 + .0045 * exp(-((v / .012) ** 2)) * ss(.02, .06, u) + .0024 * sin(v * 130 + u * 26); }; }, SN = q => lock([[q * .012, O(.330), .046], [q * .050, O(.312), .078], [q * .078, O(.276), .098]], [.012, .017, .011], .01), band = p => max(h0(p) - .0075, abs(sl(p)) - .017, O(.135) - p[1]), rosett = U(.010, U(.008, RO(1, .42), RO(-1, .26), SN(1)), ell([0, O(.336), .036], [.023, .027, .028])); parts.push({ k: 'vante', f: U(.008, band, rosett), lo: [-.24, O(.10), -.12], hi: [.24, O(.47), .21], h: .0066, w: () => [[B.head, 1]] }); }
  // ---- armar och händer ----
  for (const q of [1, -1]) {
    const E = q > 0 ? 'L' : 'R', d = ad(q), n = an(q), S = sh(q), L = el(q), W = wr(q), K = kn(q), at = (a, b, c) => add(add(add(W, d, a), n, b), [0, 0, 1], c), s = mv ? 1.42 : 1.1, tj = mv ? 1.22 : al ? 1.035 : 1;
    const fing = [[-.0285, .046, .0103], [-.0098, .056, .0112], [.0095, .059, .0115], [.0285, .052, .0112]].map(([z, l, r]) => { const a = at(.060 * s, .002, z * s), b = at((.060 + l * .55) * s, .007, z * 1.06 * s), c = at((.060 + l) * s, .019, z * 1.08 * s); return U(.004, cap(a, b, r * s * tj, r * .97 * s * tj), cap(b, c, r * .97 * s * tj, r * .84 * s * tj)); });
    const thumb = U(.008, cap(at(.016 * s, .006, .022 * s), at(.046 * s, .014, .046 * s), .0155 * s * tj, .0125 * s * tj), cap(at(.046 * s, .014, .046 * s), at(.072 * s, .018, .050 * s), .0125 * s * tj, .0105 * s * tj));
    const palm = U(.02, cap(at(.022, 0, -.014), at(.056 * s, 0, -.019 * tj), .0185 * tj * tj, .0165 * tj * tj), cap(at(.022, 0, .012), at(.056 * s, 0, .018 * tj), .0195 * tj * tj, .0165 * tj * tj), ...(mv ? [cap(at(-.040, 0, 0), at(.012, 0, 0), .0385, .0365)] : []));
    const hand = U(.010, U(.018, palm, thumb), ...fing);
    const arm = lang ? cap(add(L, d, .1), W, .027, .0205) : U(.008, cap(add(S, d, .03), L, .0325, .0275), cap(L, add(L, d, D.fo * .40), .0275, .0275), cap(add(L, d, D.fo * .40), W, .0275, .0205));
    const f = U(.02, arm, hand), along = p => (p[0] - S[0]) * d[0] + (p[1] - S[1]) * d[1];
    const aW = p => { const t = along(p), e = ss(D.up - .035, D.up + .035, t), h = ss(D.up + D.fo - .025, D.up + D.fo + .022, t), zt = p[2] - .032, fi = ss(D.up + D.fo + .058, D.up + D.fo + .078, t) * (1 - ss(.0, .012, zt)); return [[B['arm' + E], 1 - e], [B['fore' + E], e * (1 - h)], [B['hand' + E], h * (1 - fi)], [B['fing' + E], h * fi]]; };
    const far = add(W, d, .16), lo = [0, 1, 2].map(i => min(S[i], far[i]) - .075), hi = [0, 1, 2].map(i => max(S[i], far[i]) + .075); if (lang) { if (q > 0) lo[0] = L[0]; else hi[0] = L[0]; }
    if (mv) for (const i of [0, 1, 2]) { lo[i] -= .05; hi[i] += .05; } if (mv) { const w0 = p => (p[0] - W[0]) * d[0] + (p[1] - W[1]) * d[1]; parts.push({ k: 'vante', f: And(.004, U(.012, hand), p => -.044 - w0(p)), lo, hi, h: .0082, w: aW }); } else parts.push({ k: 'skin', f, lo, hi, h: .0072, w: aW });
    // Almas peace-tecken: pek- och långfingret som en egen liten del. De ligger gömda i huvudet och skjuts fram ur den knutna handen (fredsHand i src/flicka.js). Benet lid används inte till något annat
    if (G === 'alma') { const c = [-1, 1].map(g => cap(at(.058, .002, .010 + g * .0095), at(.150, .000, .010 + g * .0400), .0128, .0112)), vf = U(.003, ...c), e = at(.150, 0, .010), g0 = at(.058, 0, .010); parts.push({ k: 'skin', f: vf, lo: [0, 1, 2].map(i => min(e[i], g0[i]) - .062), hi: [0, 1, 2].map(i => max(e[i], g0[i]) + .062), h: .0052, w: () => [[B['lid' + E], 1]], noAO: true }); }
  }
  // ---- överdel ----
  const sleeveLen = lang ? D.up + D.fo + .004 : D.up * .66, hemY = mam ? .400 : tv2 ? D.hipY - .230 : luna ? D.hipY - .045 : D.hipY - .035, cw = luna ? 1.1 : 1;
  const torso = mam ? U(.06, ell([0, D.chest + .035, .006], [.138, .118, .100]), ell([0, D.spine + .015, .000], [.112, .130, .084]), ell([0, D.hipY + .01, -.002], [.146, .085, .106]), cap([-D.shX * .8, D.shY - .004, -.008], [D.shX * .8, D.shY - .004, -.008], .050))
    : luna ? U(.07, ell([0, D.chest + .040, .002], [.156, .120, .106]), ell([0, D.spine + .01, .003], [.154, .122, .109]), ell([0, D.hipY + .005, .001], [.150, .062, .111]), cap([-D.shX * .8, D.shY - .004, -.008], [D.shX * .8, D.shY - .004, -.008], .056))
    : mv ? U(.07, ell([0, D.chest + .045, -.002], [.150, .125, .094]), ell([0, D.spine + .0, .002], [.122, .140, .088]), ell([0, D.hipY - .01, 0], [.130, .066, .099]), cap([-D.shX * .84, D.shY - .008, -.008], [D.shX * .84, D.shY - .008, -.008], .054))
    : U(.07, ell([0, D.chest + .04, -.004], [.120, .105, .083]), ell([0, D.spine + .0, .002], [.108, .115, .083]), ell([0, D.hipY - .01, 0], [.124, .060, .096]), cap([-D.shX * .82, D.shY - .008, -.008], [D.shX * .82, D.shY - .008, -.008], .045));
  const fold = p => { const y = p[1] - hemY; return .0042 * sin(p[1] * 46 + p[0] * 34 * (p[2] > 0 ? 1 : -1) + 2 * sin(p[0] * 21)) * exp(-(((y - .085) / .055) ** 2)) + .0028 * sin(atan2(p[0], p[2]) * 9 + y * 9) * exp(-((y / .07) ** 2)); };
  const kappa = p => { const y = p[1], u = ss(D.hipY + .10, hemY, y), rx = mix(.154, .236, u), rz = mix(.118, .196, u); return smin(torso(p) - .015, max((hypot(p[0] / rx, (p[2] + mix(.004, .030, u)) / rz) - 1) * mix(rx, rz, .6), y - D.hipY - .06), .07); }; /* mammas kappa: följer kroppen till midjan och vidgar sig neråt */
  let top = And(.012, mam ? kappa : tv2 ? U(.10, torso, ell([0, hemY + .020, 0], [.172, .200, .142])) : tv1 ? p => torso(p) - .010 : torso, pl([0, -1, 0], [0, hemY, 0]));
  for (const q of [1, -1]) {
    const d = ad(q), S = sh(q), L = el(q), end = add(S, d, sleeveLen), al = p => (p[0] - S[0]) * d[0] + (p[1] - S[1]) * d[1];
    let sl = mam ? U(.018, cap(S, L, .050, .041), cap(L, add(end, d, .02), .041, .038)) : luna ? U(.018, cap(S, L, .055, .046), cap(L, add(S, d, sleeveLen - .045), .046, .048), cap(add(S, d, sleeveLen - .018), end, .034, .032)) : tv1 || tv2 ? U(.02, cap(S, L, .052, .046), cap(L, add(S, d, sleeveLen - .035), .046, .044), cap(add(S, d, sleeveLen - .016), end, .032, .031)) : mv ? U(.02, cap(S, L, .056, .043), ell(add(L, d, .004), [.048, .054, .048]), cap(L, end, .043, .035)) : cap(S, add(end, d, .02), .050, .056);
    const s0 = sl; sl = p => { const t = al(p); return s0(p) + (luna ? .0046 * sin(t * 95 + p[2] * 40) * exp(-(((t - D.up) / .055) ** 2)) + .004 * sin(t * 120 + p[2] * 25) * exp(-(((t - sleeveLen + .06) / .035) ** 2)) : .003 * sin(p[2] * 60 + t * 20) * ss(.03, sleeveLen, t)); };
    sl = And(.008, sl, p => al(p) - sleeveLen); const hol = cap(add(end, d, luna ? .014 : mv ? -.028 : .022) /* grunt hål: annars går det igenom den tunna mudden */, add(end, d, .1), lang ? .0235 : .038, lang ? .0235 : .040); sl = Sub(.006, sl, hol); top = U(luna ? .05 : .035, top, sl);
  }
  top = Sub(.012, top, cap([0, D.neck + .0, .004], [0, D.neck + .12, .01], luna ? .052 : .056, .09));
  if (!mam) top = Sub(.008, top, ell([0, hemY - .045, 0], tv2 ? [.140, .105, .112] : luna ? [.108, .062, .078] : [.098, .060, .072])); if (bror) /* pikékragen */ top = U(.006, top, ...[1, -1].map(q => lock([[q * .012, D.shY + .004, .078], [q * .050, D.shY + .030, .050], [q * .066, D.shY + .046, -.010], [q * .030, D.shY + .052, -.062]], [.012, .015, .015, .013], .01)));
  if (mam) {
    // kappan är lång och öppen: ihålig nedanför höften, uppskuren fram, med breda slag som viks ut från halsen ner till midjan
    const fram = (x, y, ut) => { let z = .26; for (let i = 0; i < 40; i++) z -= kappa([x, y, z]) * .7; return [x, y, z + ut]; }, oppet = y => mix(.056, .092, ss(D.spine, hemY, y)) - .012 * ss(D.chest, D.shY, y);
    top = Sub(.010, top, p => max(kappa(p) + .040, p[1] - D.hipY - .03)); top = Sub(.010, top, p => max(abs(p[0]) - oppet(p[1]), -.02 - p[2]) );
    const slag = q => U(.012, lock([[0, D.shY + .056, -.082], [q * .062, D.shY + .058, -.050], [q * .086, D.shY + .036, .012], fram(q * .088, D.shY - .030, .006)], [.024, .026, .026, .024], .02), lock([fram(q * .066, D.shY - .020, .004), fram(q * .092, D.shY - .070, .004), fram(q * .084, D.chest + .010, .003), fram(q * .064, D.spine + .010, .001)], [.018, .030, .022, .008], .02));
    top = U(.006, top, slag(1), slag(-1));
    // den stickade tröjan under
    const trojan = Sub(.006, U(.012, And(.008, p => max(torso(p), abs(p[0]) - mix(.062, .098, ss(D.shY - .02, D.shY + .02, p[1])) - .03 * ss(D.spine, D.hipY, p[1]), -.05 - p[2]), pl([0, -1, 0], [0, D.hipY - .035, 0])), ell([0, D.shY + .040, .002], [.070, .030, .064])), cap([0, D.shY - .02, .004], [0, D.shY + .14, .010], .041, .050));
    parts.push({ k: 'halsduk', f: trojan, lo: [-.18, D.hipY - .07, -.15], hi: [.18, D.shY + .10, .16], h: .0088, w: p => { const c = ss(D.spine - .02, D.chest + .06, p[1]), h = 1 - ss(D.hipY - .01, D.spine + .04, p[1]); return [[B.chest, c], [B.spine, (1 - c) * (1 - h)], [B.hips, (1 - c) * h]]; } });
    for (const q of [1, -1]) parts.push({ k: 'smycke', f: U(.003, sph([q * .1400, O(.086), .006], .0125), sph([q * .1405, O(.106), .004], .0075)), lo: [q * .14 - .03, O(.06), -.03], hi: [q * .14 + .03, O(.13), .04], h: .0045, w: () => [[B.head, 1]], noAO: 1 });
  } else if (luna) {
    const hoodie = U(.028, ell([0, D.shY + .010, -.098], [.098, .060, .050]), cap([-.074, D.shY + .052, -.052], [.074, D.shY + .052, -.052], .030), ...[1, -1].map(q => lock([[q * .074, D.shY + .054, -.045], [q * .082, D.shY + .046, .010], [q * .058, D.shY + .020, .060], [q * .010, D.shY - .018, .090]], [.028, .024, .020, .014])));
    const pk = And(.01, box([0, D.spine - .025, .102], [.083, .056, .03], .02), p => torso(p) - .0105);
    top = U(.012, U(.018, top, hoodie), pk);
  }
  if (luna && !mam) for (const q of [1, -1]) { const pt = [[q * .030, D.shY - .004], [q * .034, D.shY - .050], [q * .031, D.shY - .105]].map(([x, y]) => { let z = .2; for (let i = 0; i < 40; i++) z -= top([x, y, z]) * .7; return [x, y, z + .004]; }); parts.push({ k: 'lace', f: U(.002, cap(pt[0], pt[1], .0048), cap(pt[1], pt[2], .0048, .0062)), lo: [min(q * .015, q * .05), D.shY - .13, .04], hi: [max(q * .015, q * .05), D.shY + .02, .16], h: .0042, w: () => [[B.chest, 1]], noAO: 1 }); }
  const t0 = top; top = tv1 ? /* luddigt */ p => t0(p) + .0030 * sin(p[0] * 150 + 2 * sin(p[1] * 90)) * sin(p[1] * 165 + 2 * sin(p[2] * 80)) * (1 - ss(sleeveLen - .05, sleeveLen - .03, abs(p[0]) > D.shX ? (abs(p[0]) - D.shX) * sin(A) - (p[1] - D.shY) * cos(A) : 0)) : p => t0(p) + fold(p);
  const topW = p => { const o = [], sideQ = p[0] > 0 ? 1 : -1, E = sideQ > 0 ? 'L' : 'R', S = sh(sideQ), d = ad(sideQ), t = (p[0] - S[0]) * d[0] + (p[1] - S[1]) * d[1], inArm = ss(-.022, .055, t) * ss(D.shX * .62, D.shX * 1.12, abs(p[0])) * ss(mam && t > .15 ? -.078 : -.14, mam && t > .15 ? -.054 : -.05, -abs((p[0] - S[0]) * d[1] - (p[1] - S[1]) * d[0])); let body = 1 - inArm;
    if (inArm > 0) { const e = ss(D.up - .045, D.up + .045, t); o.push([B['arm' + E], inArm * (1 - e)], [B['fore' + E], inArm * e]); }
    if (luna && !mam && p[2] < -.03 && p[1] > D.shY - .06) { const k = ss(-.07, -.115, p[2]) * .8 * body; o.push([B.hood, k]); body -= k; }
    if (mam && p[1] < D.hipY + .06) { /* framstyckena följer benen, ryggen hänger fritt */ const k = knee(1)[1], ner = ss(D.hipY + .06, D.hipY - .10, p[1]) * body, fr = ner * mix(.30, .92, ss(-.05, .07, p[2])), v = ss(k + .07, k - .07, p[1]), rest = ner - fr; o.push([B['thigh' + E], fr * (1 - v)], [B['shin' + E], fr * v], [B.hemB, rest * .5]); body -= fr + rest * .5; o.push([B.hips, body]); return o; }
    const hem = ss(hemY + .16, hemY, p[1]) * .85 * body; if (hem > .01) { const a = atan2(p[0], p[2]), F = max(0, cos(a)) ** 1.5, Bk = max(0, -cos(a)) ** 1.5, l = max(0, sin(a)) ** 1.5, r = max(0, -sin(a)) ** 1.5, s = F + Bk + l + r; o.push([B.hemF, hem * F / s], [B.hemB, hem * Bk / s], [B.hemL, hem * l / s], [B.hemR, hem * r / s]); body -= hem; }
    const c = ss(D.spine - .02, D.chest + .06, p[1]), h = 1 - ss(D.hipY - .01, D.spine + .04, p[1]); o.push([B.chest, body * c], [B.spine, body * (1 - c) * (1 - h)], [B.hips, body * (1 - c) * h]); return o; };
  const ex = abs(wr(1)[0]) + .05; parts.push({ k: 'top', f: top, lo: [lang ? -ex : -.32, lang ? min(hemY, wr(1)[1]) - .05 : hemY - .05, mam ? -.26 : -.17], hi: [lang ? ex : .32, D.shY + .12, mam ? .23 : .16], h: mam ? .0088 : .0098, w: topW });
  // ---- byxor, ben, skor ----
  const legW = p => { const E = p[0] > 0 ? 'L' : 'R', k = knee(1)[1], a = footY, hpY = D.hipY - .03, t = 1 - ss(k - .045, k + .045, p[1]), f = 1 - ss(a - .005, a + .04, p[1]), u = ss(hpY - .085, hpY + .035, p[1]), mid = .5 + .5 * clamp(p[0] / .03, -1, 1), w = []; const L = (1 - u); w.push([B.hips, u + (1 - u) * .0]); w.push([B.thighL, L * (1 - t) * mid], [B.thighR, L * (1 - t) * (1 - mid)], [B['shin' + E], L * t * (1 - f)], [B['foot' + E], L * t * f]); return w; };
  const seat = U(.05, ell([0, D.hipY - .012, -.004], luna ? [.119, .075, .088] : mv ? [.121, .075, .089] : [.112, .070, .083]), ...[1, -1].map(q => ell([q * .050, D.hipY - .035, -.036], [.055, .060, .056])));
  const legs = [1, -1].map(q => mam ? U(.03, cap(add(hp(q), [q * .006, 0, 0]), add(knee(q), [q * .006, 0, 0]), .074, .057), cap(add(knee(q), [q * .006, 0, 0]), add(ank(q), [q * .004, -.02, .004]), .057, .058)) : luna ? U(.020, cap(add(hp(q), [q * .006, 0, 0]), add(knee(q), [q * .014, 0, 0]), .076, .073), cap(add(knee(q), [q * .014, 0, 0]), add(ank(q), [q * .008, .130, .004]), .073, .074), cap(add(ank(q), [0, .085, 0]), add(ank(q), [0, .058, 0]), .0455)) /* baggy: vida ben som samlas i en mudd */ : cap(hp(q), add(knee(q), [q * .008, .085, 0]), mv ? .070 : .064, mv ? .073 : .069));
  let pants = U(.035, seat, ...legs);
  if (bror || tv1) { /* raka långbyxor */ const b2 = [1, -1].map(q => U(.02, cap(hp(q), knee(q), .064, bror ? .056 : .051), cap(knee(q), add(ank(q), [0, .03, 0]), bror ? .056 : .051, bror ? .058 : .047))), P2 = U(.030, seat, ...b2), ky = knee(1)[1]; pants = Sub(.006, And(.008, p => P2(p) + .0026 * sin(p[1] * 92 + p[2] * 45) * exp(-(((p[1] - ky) / .05) ** 2)) + .0030 * sin(p[1] * 110 + p[0] * 30) * exp(-(((p[1] - footY - .055) / .035) ** 2)), pl([0, -1, 0], [0, footY + (bror ? .040 : .026), 0])), ...[1, -1].map(q => cap(add(ank(q), [0, -.05, 0]), add(ank(q), [0, .045, 0]), .038))); }
  else if (tv2) pants = And(.008, U(.035, seat, ...[1, -1].map(q => cap(hp(q), knee(q), .060, .050))), pl([0, -1, 0], [0, D.hipY - .10, 0]));
  else if (luna) { const p0 = pants, ky = knee(1)[1], ay = footY + .05; pants = mam ? p => p0(p) + .0022 * sin(p[1] * 52 + p[0] * 30) * exp(-(((p[1] - ky) / .07) ** 2)) + .0030 * sin(p[1] * 70 + p[2] * 30) * exp(-(((p[1] - ay - .02) / .04) ** 2)) : p => p0(p) + .0020 * sin(p[1] * 88 + p[2] * 45) * exp(-(((p[1] - ky) / .05) ** 2)) + .0050 * sin(p[1] * 78 + p[0] * 34 + 2 * sin(p[2] * 40)) * exp(-(((p[1] - ay - .115) / .060) ** 2)) + .003 * sin((p[1] - abs(p[0]) * 1.2) * 90) * exp(-(((p[1] - D.hipY + .06) / .05) ** 2)); pants = Sub(.006, And(.008, pants, pl([0, -1, 0], [0, footY + (mam ? .012 : .032), 0])), ...[1, -1].map(q => cap(add(ank(q), [0, -.05, 0]), add(ank(q), [0, .028, 0]), mam ? .030 : .037))); }
  else { const cy = knee(1)[1] + .062; pants = Sub(.006, And(.008, p => U(.035, seat, ...legs)(p) + .003 * sin(atan2(p[2], p[0] - (p[0] > 0 ? 1 : -1) * .075) * 5 + p[1] * 30) * ss(D.hipY - .06, cy, p[1]), pl([0, -1, 0], [0, cy, 0])), ...[1, -1].map(q => cap(add(knee(q), [0, 0, 0]), add(knee(q), [0, .075, 0]), .050))); pants = Sub(.014, pants, ell([0, cy - .03, 0], [.013, .135, .30])); }
  parts.push({ k: 'pants', f: pants, lo: [-.20, luna || bror || tv1 ? footY - .02 : knee(1)[1] + .03, -.14], hi: [.20, D.hipY + .08, .14], h: .0092, w: legW });
  for (const q of [1, -1]) {
    const E = q > 0 ? 'L' : 'R', a = ank(q), k = knee(q), x = a[0], side = { lo: [x - .085, 0, -.10], hi: [x + .085, 0, .10] };
    if (!luna && !bror && !tv1) {
      const leg = U(.010, cap(add(k, [0, .16, 0]), k, .0465, .0375), ell(add(k, [0, .004, .012]), [.026, .030, .029]), cap(k, add(k, [0, -.09, -.008]), .0370, .0395), cap(add(k, [0, -.09, -.008]), add(a, [0, .03, 0]), .0395, .0265));
      parts.push({ k: 'skin', f: leg, lo: [x - .08, a[1] + (tv2 ? .035 : mv ? .240 : .070), -.08], hi: [x + .08, k[1] + .15, .08], h: .0088, w: legW });
    }
    const kort = G === 'alma' /* korta strumpor som slutar en bit ovanför skon */, sy = a[1] + (sneak ? .06 : kort ? .112 : .290), vad = [x, sneak ? sy : a[1] + (kort ? .085 : .17), sneak ? -.004 : -.007], vr = sneak ? .031 : kort ? .0335 : .0455, sock = p => U(.02, cap(add(a, [0, -.01, 0]), vad, .0295, vr), cap(vad, [x, sy, -.005], vr, sneak ? .031 : kort ? .0345 : .0450), cap([x, sy - .008, -.004], [x, sy + .004, -.005], sneak ? .032 : kort ? .0365 : .0480))(p) + (sneak ? 0 : (kort ? .0008 : .0016) * sin(p[1] * 260) * ss(sy - .03, sy - .015, p[1]));
    parts.push({ k: 'sock', f: And(.004, sock, pl([0, 1, 0], [x, sy + .010, 0])), lo: [x - .078, a[1] - .03, -.080], hi: [x + .078, sy + .03, .075], h: .0082, w: legW });
    const L = D.foot, b = -.068, t = b + L, ox = q * .006;
    // skorna är 14 % större än foten, men skaftet är kvar så att det ryms i strumpa och byxa
    const SK = luna ? 1.09 : 1.07, stor = (f, dy) => p => { const s = mix(SK, 1, ss(.070, .105, p[1])); return f([x + (p[0] - x) / s, p[1] - dy * (1 - ss(.075, .115, p[1])), p[2] / s]); };
    const outline = p => { const z = p[2], u = clamp((z - b) / L), w = mix(.036, .0495, ss(.15, .72, u)) , cx = x + ox * ss(.3, .9, u), zz = clamp(z, b + .036, t - .047); return hypot(p[0] - cx, z - zz) - w; };
    const sole = p => { const u = clamp((p[2] - b) / L), y0 = .0045 * ss(.72, 1, u) * 3, hal = .0025 * ss(.55, .15, u), dy = abs(p[1] - y0 - .0140 - hal) - .0140 - hal, o = outline(p) - .0035; return min(max(o + .006, dy + .006), 0) + hypot(max(o + .006, 0), max(dy + .006, 0)) - .006; };
    const uf = U(.04, ell([x + ox, .046, t - .062], [.0475, .036, .060]), cap([x, .056, b + .046], [x + ox * .5, .050, .050], .040, .041), cap([x, .062, b + .046], [x, a[1] + (luna ? .038 : .012), -.012], .039, luna ? .041 : .0385), cap([x, .085, .005], [x + ox, .060, .085], .030, .028));
    const upper0 = Sub(.005, And(.006, And(.01, uf, p => outline(p) + .001), pl([0, -1, 0], [0, .020, 0])), cap([x, a[1] + .0, -.010], [x, a[1] + .08, -.012], .024 - (luna ? 0 : .010))); /* trängre än strumpan: då är väggen hel vid hälen */
    const upper = stor(upper0, sneak ? 0 : .009), sula = sneak ? stor(sole, 0) : (() => { // fotbollssko: tunn platta med dobbar under
      const platta = stor(p => { const o = outline(p) - .0015, dy = abs(p[1] - .0215) - .0075; return min(max(o + .004, dy + .004), 0) + hypot(max(o + .004, 0), max(dy + .004, 0)) - .004; }, 0), dobb = [[-.020, -.040], [.020, -.040], [-.019, -.012], [.019, -.012], [-.029, .062], [.029, .062], [-.031, .100], [.031, .100], [0, .132]].map(([dx, z]) => cap([x + dx, .022, z], [x + dx * 1.03, .0085, z], .0115, .0082));
      return U(.006, platta, ...dobb); })(); const footWt = p => { const u = ss(.059, .112, p[2]); return [[B['foot' + E], 1 - u], [B['toe' + E], u]]; };
    const bx = { lo: [x - .085, -.012, b * SK - .02], hi: [x + .085, a[1] + .085, t * SK + .02] };
    parts.push({ k: 'shoe', f: upper, ...bx, h: .0085, w: footWt }, { k: 'sole', f: sula, ...bx, hi: [x + .085, .06, t * SK + .02], h: sneak ? .0068 : .0052, w: footWt });
    const lz = [.025, .048, .071, .094].map((z, i) => { const at = (dx, z2) => { let y = .16; for (let j = 0; j < 30; j++) y -= upper([x + dx, y, z2]) * .7; return [x + dx, y + .001, z2]; }; const m = i % 2 ? 1 : -1; return U(.002, cap(at(-.019, z - m * .005), at(0, z), .0038), cap(at(0, z), at(.019, z + m * .005), .0038)); });
    parts.push({ k: 'lace', f: U(.001, ...lz), lo: [x - .034, .04, .005], hi: [x + .034, .16, .115], h: .0036, w: footWt, noAO: 1 });
  }
  // ---- leder ----
  for (const [n, v] of Object.entries({ hips: [0, D.hipY, 0], spine: [0, D.spine, 0], chest: [0, D.chest, 0], neck: [0, D.neck, -.014], head: [0, D.head + .02, -.008], hemF: [0, hemY + .15, .07], hemB: [0, hemY + .15, -.07], hemL: [.1, hemY + .15, 0], hemR: [-.1, hemY + .15, 0], hood: [0, D.shY + .045, -.05] })) J[n] = v;
  for (const q of [1, -1]) { const E = q > 0 ? 'L' : 'R'; Object.assign(J, { ['arm' + E]: sh(q), ['fore' + E]: el(q), ['hand' + E]: wr(q), ['fing' + E]: kn(q), ['thigh' + E]: hp(q), ['shin' + E]: knee(q), ['foot' + E]: ank(q), ['toe' + E]: [ank(q)[0], .02, .075], ['eye' + E]: eyeC(q), ['lid' + E]: G === 'alma' ? kn(q) : eyeC(q), ['brow' + E]: [q * .06, O(.205), .12] }); }
  // ---- nät + vikter + skugga i veck ----
  const arSko = p => ['shoe', 'sole'].includes(p.k) || p.k === 'lace' && p.hi[1] < .3, gamlaSkor = parts.filter(arSko); if (G === 'alma' || G === 'luna') { const nya = mocka({ D, luna, ank, parts }).delar, kvar = parts.filter(p => !arSko(p)); parts.splice(0, parts.length, ...kvar, ...nya); } // båda börjar med sneakern i svart tyg
  let runt = parts; if (plagg) { const q = plagg({ gamlaSkor, D, luna, J, parts, sh, el, wr, hp, knee, ank, ad, footY, hemY, topW, legW, pants, seat, torso, top }); runt = q.runt; parts.splice(0, parts.length, ...q.delar); }
  const body = runt.filter(p => !p.noAO), pos = [], nor = [], fx = [], si = [], sw = [], idx = []; let stat = '';
  const all = p => { let d = 9; for (const b of body) { if (p[0] < b.lo[0] - .08 || p[0] > b.hi[0] + .08 || p[1] < b.lo[1] - .08 || p[1] > b.hi[1] + .08) continue; d = min(d, b.f(p)); } return d; };
  for (const pt of parts) {
    // Only the two playable sisters need the closer-camera silhouette resolution.
    const detalj = systrar && !plagg ? (pt.k === 'head' || pt.k === 'hair' ? .82 : ['skin','top','pants'].includes(pt.k) ? .90 : 1) : 1;
    const m = nat(pt.f, pt.lo, pt.hi, detalj * (barn ? 1.42 : mv ? 1.22 : mam ? 1.26 : 1) * pt.h * (pt.fin || pt.k === 'lash' || pt.k === 'lace' ? 1 : pt.h < .004 ? 1.1 : pt.k === 'skin' ? 1.22 : pt.k === 'head' ? 1.35 : 1.42)), // samma former, tätare nät i närbild
      o = pos.length / 3; stat += pt.k + ':' + m.P.length + ' ';
    for (const p of m.P) {
      const n = grad(pt.f, p); let ao = 1; if (!pt.noAO) { let s = 0; for (const [h, w] of [[.012, .9], [.03, .7], [.06, .45], [.1, .3]]) s += max(0, h - all(add(p, n, h))) / h * w; ao = clamp(1 - s * .62, .12, 1); }
      let w = pt.w(p).filter(x => x[1] > .004).sort((a, b) => b[1] - a[1]).slice(0, 4); const t = w.reduce((a, b) => a + b[1], 0); while (w.length < 4) w.push([0, 0]);
      const q = w.map(x => Math.round(x[1] / t * 255)); q[0] += 255 - q.reduce((a, b) => a + b, 0);
      pos.push(...p); nor.push(...n); fx.push(Math.round(ao * 255), KIND[pt.k], 0, 0); si.push(...w.map(x => x[0])); sw.push(...q);
    }
    for (const i of m.I) idx.push(i + o);
  }
  console.log(G, pos.length / 3, 'punkter', idx.length / 3, 'trianglar', stat);
  return { J, D: { ...D, A, footY }, hy, partX, eR, pos, nor, fx, si, sw, idx };
}
if (path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
const bufs = []; let off = 0; const put = a => { const b = Buffer.from(a.buffer), o = off, pad = (4 - b.length % 4) % 4; bufs.push(b, Buffer.alloc(pad)); off += b.length + pad; return [o, a.length]; };
const head = {}; for (const g of ['alma', 'luna', 'malvakt', 'mamma']) { const f = figur(g); head[g] = { J: f.J, D: f.D, hy: f.hy, partX: f.partX, pos: put(Int16Array.from(f.pos, v => Math.round(v * 16000))), nor: put(Int8Array.from(f.nor, v => Math.round(v * 127))), fx: put(Uint8Array.from(f.fx)), si: put(Uint8Array.from(f.si)), sw: put(Uint8Array.from(f.sw)), idx: put(Uint16Array.from(f.idx)) }; if (f.pos.length / 3 > 65535) throw new Error('för många punkter'); }
// ---- katten Lo: fasta delar som rör sig var för sig ----
{ const O = {}, del = (n, f, lo, hi, h, piv) => { const m = nat(f, lo, hi, h), pos = [], nor = []; for (const p of m.P) { pos.push(...p); nor.push(...grad(f, p)); } O[n] = { piv, pos: put(Int16Array.from(pos, v => Math.round(v * 16000))), nor: put(Int8Array.from(nor, v => Math.round(v * 127))), idx: put(Uint16Array.from(m.I)) }; };
  // mått efter filmer av den riktiga Lo: lång rygg, djupt bröst, smala ben, stora breda öron och bred ljus nos. Kroppen, benen och halsen är en enda form. Lederna (LEDER) i src/katt.js ligger mitt i benen
  const ben = q => [U(.020, cap([q * .0465, .318, .112], [q * .0465, .165, .104], .0395, .0253), cap([q * .0465, .165, .104], [q * .0435, .040, .117], .02509, .0186), ell([q * .0435, .01935, .132], [.0256, .0192, .0314])),
    U(.020, cap([q * .0455, .325, -.170], [q * .0525, .205, -.132], .0616, .0382), cap([q * .0525, .205, -.132], [q * .0495, .105, -.215], .0325, .0186), cap([q * .0495, .105, -.215], [q * .0485, .032, -.196], .0176, .01696), ell([q * .0485, .01935, -.176], [.0246, .0192, .0324]))];
  del('kropp', U(.034, U(.07, ell([0, .328, .085], [.0744, .0902, .1008]), ell([0, .3284, -.045], [.0695, .0737, .1485]), ell([0, .343, -.165], [.0717, .0765, .0842]), cap([0, .355, .135], [0, .438, .208], .0636, .0525)), ...ben(1), ...ben(-1)), [-.134, -.01, -.287], [.134, .517, .287], .0078, [0, 0, 0]);
  // örat: brett vid huvudet, rundad spets, vinklat utåt och urgröpt framtill
  const ora = q => p => { const x = (p[0] * q - .050) * cos(.48) - (p[1] - .488) * sin(.48), y = (p[0] * q - .050) * sin(.48) + (p[1] - .488) * cos(.48), z = p[2] - .208, t = [x / (1.08 - .42 * max(0, y / .10)), y, z]; return Sub(.004, ell([0, .038, 0], [.035, .066, .017]), ell([0, .044, .019], [.0275, .056, .0165]))(t) * .8; };
  del('huvud', U(.012, U(.026, ell([0, .460, .224], [.071, .060, .070]), sph([.036, .438, .250], .037), sph([-.036, .438, .250], .037), cap([0, .474, .262], [0, .444, .312], .024, .0125)), U(.010, ell([0, .429, .298], [.030, .021, .027]), sph([.0145, .4275, .308], .0185), sph([-.0145, .4275, .308], .0185), sph([0, .412, .299], .0145)), ora(1), ora(-1), ell([0, .441, .326], [.0105, .0070, .0075])), [-.15, .36, .13], [.15, .62, .36], .0058, [0, 0, 0]);
  head.lo = O; }
head.B = B; const hj = Buffer.from(JSON.stringify(head)), hp = Buffer.concat([hj, Buffer.alloc((4 - hj.length % 4) % 4, 32)]), l = Buffer.alloc(4); l.writeUInt32LE(hp.length);
const ut = zlib.deflateRawSync(Buffer.concat([l, hp, ...bufs]), { level: 9 }); fs.writeFileSync(path.join(R, 'src/figurer.bin'), ut); console.log(Math.round(ut.length / 1024), 'kB');
}
export { sph, ell, cap, box, smin, U, Sub, And, pl, add, nat, grad, mix, ss, clamp };
