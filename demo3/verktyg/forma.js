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
// ögonlock: ett tunt halvklot
function halv(c, r) { const P = [], I = [], N = 20, M = 12; for (let i = 0; i <= M; i++) for (let j = 0; j <= N; j++) { const a = i / M * PI / 2, b = j / N * 2 * PI; P.push([c[0] + r * cos(a) * cos(b), c[1] + r * cos(a) * sin(b), c[2] + r * sin(a)]); } for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } return { P, I }; }
export const B = Object.fromEntries('hips spine chest neck head armL armR foreL foreR handL handR fingL fingR thighL thighR shinL shinR footL footR toeL toeR eyeL eyeR lidL lidR browL browR hemF hemB hemL hemR hood'.split(' ').map((n, i) => [n, i]));
const KIND = { head: 0, skin: 1, top: 2, pants: 3, sock: 4, shoe: 5, sole: 6, hair: 7, eye: 8, lid: 9, lash: 10, lace: 11, spanne: 12, guld: 13 };

function figur(G) {
  const luna = G === 'luna', parts = [], solids = [];
  // Mått: 4,4 huvuden (Alma) och 4,7 huvuden (Luna)
  const D = luna ? { hipY: .845, hipX: .078, thigh: .39, shin: .365, spine: .94, chest: 1.07, neck: 1.262, head: 1.305, shX: .132, shY: 1.205, up: .24, fo: .215, hs: 1.0, foot: .25 }
    : { hipY: .74, hipX: .072, thigh: .335, shin: .318, spine: .83, chest: .95, neck: 1.122, head: 1.163, shX: .118, shY: 1.072, up: .205, fo: .185, hs: 1.0, foot: .238 };
  const A = .70, ad = q => [q * sin(A), -cos(A), 0], an = q => [-q * cos(A), -sin(A), 0];
  const sh = q => [q * D.shX, D.shY, -.005], el = q => add(sh(q), ad(q), D.up), wr = q => add(el(q), ad(q), D.fo), kn = q => add(wr(q), ad(q), .062);
  const hp = q => [q * D.hipX, D.hipY - .03, 0], knee = q => [q * (D.hipX + .004), D.hipY - .03 - D.thigh, .004], ank = q => [q * (D.hipX + .006), D.hipY - .03 - D.thigh - D.shin, 0];
  const footY = ank(1)[1], J = {};
  const hy = D.head, O = y => hy + y; // y inne i huvudet
  // ---- huvud ----
  const eyeC = q => [q * .060, O(.150), .0755], eR = .0465;
  const face = U(.06, ell([0, O(.185), -.012], [.137, .135, .142]), ell([0, O(.115), .028], luna ? [.101, .090, .097] : [.107, .088, .098]), sph([0, O(luna ? .046 : .050), .070], luna ? .031 : .033));
  const cheeks = U(.05, face, ...[1, -1].map(q => ell([q * .062, O(.100), .078], luna ? [.034, .032, .032] : [.038, .034, .034])));
  const nose = U(.022, cheeks, ell([0, O(.114), .129], [.0115, .0100, .0145]), ell([0, O(.145), .121], [.007, .026, .009]), ...[1, -1].map(q => sph([q * .0090, O(.1095), .125], .0070)));
  const lips = U(.012, nose, ell([0, O(.0735), .1115], [.021, .0055, .012]), ell([0, O(.0625), .108], [.016, .006, .011]));
  const ears = U(.02, lips, ...[1, -1].map(q => Sub(.01, ell([q * .139, O(.135), -.012], [.013, .033, .023]), ell([q * .152, O(.137), -.004], [.008, .019, .012]))));
  const cut = q => ell([q * .0605, O(.150), .128], luna ? [.0365, .0300, .060] : [.0375, .0335, .060]);
  const sockets = Sub(.010, ears, cut(1), cut(-1));
  const neck = cap([0, D.neck - .05, -.018], [0, O(.06), -.008], luna ? .047 : .044, .046);
  const head = U(.03, sockets, neck);
  const headW = p => { const t = ss(D.neck - .03, O(.035), p[1]); return [[B.chest, (1 - t) * (1 - t)], [B.neck, 2 * t * (1 - t)], [B.head, t * t + (p[1] > O(.05) ? 1 : 0)]]; };
  const onFace = (x, y, off = 0) => { let z = .2; for (let i = 0; i < 30; i++) z -= lips([x, y, z]) * .8; return [x, y, z + off]; };
  parts.push({ k: 'head', f: head, lo: [-.18, D.neck - .06, -.18], hi: [.18, O(.35), .18], h: .0068, w: headW });
  for (const q of [1, -1]) {
    const c = eyeC(q), E = q > 0 ? 'L' : 'R';
    parts.push({ k: 'eye', f: sph(c, eR), lo: add(c, [-.06, -.06, -.06]), hi: add(c, [.06, .06, .06]), h: .0062, w: () => [[B['eye' + E], 1]], noAO: 1 });
    parts.push({ k: 'lid', half: [c, eR + .0026], w: () => [[B['lid' + E], 1]], noAO: 1 });
    // fransar längs ögats övre kant
    const pts = []; for (let i = 0; i <= 8; i++) { const a = mix(.16 * PI, 1.0 * PI, i / 8), r = i < 2 ? 1.10 : 1.0; const aa = i === 0 ? .10 * PI : a; pts.push(onFace(q * (.0605 + cos(aa) * .0385 * (i === 0 ? 1.28 : r)), O(.150) + sin(aa) * (luna ? .0318 : .0350) * (i === 0 ? 1.15 : 1), .0005)); }
    const lash = U(.003, ...pts.slice(1).map((p, i) => cap(pts[i], p, i === 0 ? .0014 : mix(.0042, .0022, i / 7), mix(.0042, .0020, (i + 1) / 8))));
    parts.push({ k: 'lash', f: lash, lo: [min(q * .005, q * .13), O(.12), .03], hi: [max(q * .005, q * .13), O(.20), .16], h: .0032, w: () => [[B.head, 1]], noAO: 1 });
    const bp = []; for (let i = 0; i <= 6; i++) { const t = i / 6; bp.push(onFace(q * mix(.026, .098, t), O(luna ? .2035 : .206) + sin(t * PI * .78) * .0125 - t * .002, .001)); }
    parts.push({ k: 'hair', f: U(.004, ...bp.slice(1).map((p, i) => cap(bp[i], p, mix(.0062, .0030, (i / 6) ** 1.4), mix(.0062, .0030, ((i + 1) / 6) ** 1.4)))), lo: [min(q * .01, q * .12), O(.18), .02], hi: [max(q * .01, q * .12), O(.24), .16], h: .0036, w: () => [[B['brow' + E], 1]], noAO: 1 });
  }
  // ---- hår på huvudet ----
  // Luna har mittbena och långt utsläppt hår. Alma har håret uppsatt i en knut med spänne och fria slingor vid ansiktet
  const partX = luna ? .002 : .026;
  const strand = p => { const x = p[0] - partX, y = p[1] - O(.31), z = p[2] + .02, a = atan2(z, .05 + abs(x) + max(0, -y) * .75); return .0011 * sin(a * 17 + (x > 0 ? 1.3 : 0)) * ss(.02, .09, abs(x) + max(0, -y)) + .0060 * exp(-((x / .0085) ** 2)) * ss(.20, .27, p[1] - hy) * ss(-.12, -.02, p[2]); };
  const capF = luna ? U(.03, ell([0, O(.192), -.018], [.1545, .1535, .158]), ell([0, O(.09), -.058], [.137, .12, .105])) : U(.03, ell([0, O(.192), -.018], [.1500, .1485, .155]), ell([0, O(.130), -.060], [.128, .098, .098]));
  const line = luna ? ell([0, O(.085), .165], [.106, .168, .135]) : U(.05, ell([0, O(.085), .165], [.116, .172, .140]), ...[1, -1].map(q => ell([q * .150, O(.120), .030], [.045, .070, .062])));
  let hair = Sub(.016, capF, line, pl([0, 1, .55], [0, O(-.005), -.03]));
  const lock = (pts, r, k = .02) => U(k, ...pts.slice(1).map((p, i) => cap(pts[i], p, r[i], r[i + 1])));
  const sk = !luna ? [[partX, .322, .050], [.052, .314, .076], [.090, .290, .074], [.119, .254, .050], [.136, .216, .012], [.140, .186, -.036], [.128, .170, -.090], [.090, .172, -.140]] : [[partX, .322, .052], [.034, .312, .088], [.066, .288, .101], [.094, .253, .099], [.113, .212, .089], [.126, .165, .075], [.133, .115, .060], [.132, .060, .044]], sv = q => lock(sk.map(([x, y, z], i) => [i ? q * x + partX * (1 - i / 7) : x, O(y), z]), luna ? [.016, .019, .0205, .021, .021, .0195, .016, .009] : [.012, .015, .0165, .0175, .018, .018, .019, .018], .03);
  hair = U(luna ? .040 : .055, hair, sv(1), sv(-1));
  if (!luna) { // knuten: tre varv som ligger om varandra
    const K0 = [0, O(.212), -.196], varv = Array.from({ length: 15 }, (_, i) => { const a = i / 14 * PI * 2.9, R0 = mix(.046, .014, i / 14); return [K0[0] + cos(a) * R0 * 1.12, K0[1] + sin(a) * R0, K0[2] - i / 14 * .030]; }); hair = U(.012, hair, ell(add(K0, [0, 0, .010]), [.052, .046, .042]), lock(varv, varv.map((_, i) => mix(.024, .017, i / 14)), .006));
    const kl = [1, -1].flatMap(q => [-.026, 0, .026].map(x => lock([[x, K0[1] + q * .020, K0[2] - .058], [x * 1.1, K0[1] + q * .047, K0[2] - .040], [x * 1.15, K0[1] + q * .058, K0[2] - .006], [x * 1.1, K0[1] + q * .046, K0[2] + .024]], [.0085, .0080, .0070, .0050], .004)));
    parts.push({ k: 'spanne', f: U(.006, box([0, K0[1], K0[2] - .060], [.040, .021, .0095], .009), ...kl), lo: [-.07, K0[1] - .08, K0[2] - .09], hi: [.07, K0[1] + .08, K0[2] + .05], h: .0052, w: () => [[B.head, 1]] });
    for (const q of [1, -1]) parts.push({ k: 'guld', f: sph([q * .1495, O(.106), .000], .0085), lo: [q * .1495 - .014, O(.09), -.014], hi: [q * .1495 + .014, O(.122), .014], h: .0045, w: () => [[B.head, 1]], noAO: 1 }); }
  const h0 = hair; hair = p => h0(p) + strand(p);
  parts.push({ k: 'hair', f: hair, lo: [-.19, O(-.06), luna ? -.20 : -.28], hi: [.19, O(.36), .17], h: .0075, w: () => [[B.head, 1]] });
  // ---- armar och händer ----
  for (const q of [1, -1]) {
    const E = q > 0 ? 'L' : 'R', d = ad(q), n = an(q), S = sh(q), L = el(q), W = wr(q), K = kn(q), at = (a, b, c) => add(add(add(W, d, a), n, b), [0, 0, 1], c), s = 1.1;
    const fing = [[-.0285, .046, .0103], [-.0098, .056, .0112], [.0095, .059, .0115], [.0285, .052, .0112]].map(([z, l, r]) => { const a = at(.060 * s, .002, z * s), b = at((.060 + l * .55) * s, .007, z * 1.06 * s), c = at((.060 + l) * s, .019, z * 1.08 * s); return U(.004, cap(a, b, r * s, r * .97 * s), cap(b, c, r * .97 * s, r * .84 * s)); });
    const thumb = U(.008, cap(at(.016 * s, .006, .022 * s), at(.046 * s, .014, .046 * s), .0155 * s, .0125 * s), cap(at(.046 * s, .014, .046 * s), at(.072 * s, .018, .050 * s), .0125 * s, .0105 * s));
    const palm = U(.02, cap(at(.022, 0, -.014), at(.056 * s, 0, -.019), .0185, .0165), cap(at(.022, 0, .012), at(.056 * s, 0, .018), .0195, .0165));
    const hand = U(.010, U(.018, palm, thumb), ...fing);
    const arm = U(.008, cap(add(S, d, .03), L, .0325, .0275), cap(L, add(L, d, D.fo * .40), .0275, .0275), cap(add(L, d, D.fo * .40), W, .0275, .0205));
    const f = U(.02, arm, hand), along = p => (p[0] - S[0]) * d[0] + (p[1] - S[1]) * d[1];
    const aW = p => { const t = along(p), e = ss(D.up - .035, D.up + .035, t), h = ss(D.up + D.fo - .025, D.up + D.fo + .022, t), zt = p[2] - .032, fi = ss(D.up + D.fo + .058, D.up + D.fo + .078, t) * (1 - ss(.0, .012, zt)); return [[B['arm' + E], 1 - e], [B['fore' + E], e * (1 - h)], [B['hand' + E], h * (1 - fi)], [B['fing' + E], h * fi]]; };
    const far = add(W, d, .16), lo = [0, 1, 2].map(i => min(S[i], far[i]) - .075), hi = [0, 1, 2].map(i => max(S[i], far[i]) + .075);
    parts.push({ k: 'skin', f, lo, hi, h: .0072, w: aW });
  }
  // ---- överdel ----
  const sleeveLen = luna ? D.up * .50 : D.up * .82, hemY = luna ? D.hipY - .010 : D.hipY - .070; // Luna: smal t-shirt. Alma: stor fotbollströja
  const torso = luna ? U(.07, ell([0, D.chest + .045, -.004], [.126, .112, .086]), ell([0, D.spine + .01, .002], [.106, .122, .082]), ell([0, D.hipY + .010, 0], [.119, .060, .090]), cap([-D.shX * .82, D.shY - .008, -.008], [D.shX * .82, D.shY - .008, -.008], .045))
    : U(.07, ell([0, D.chest + .04, -.004], [.132, .110, .095]), ell([0, D.spine + .0, .002], [.128, .118, .097]), ell([0, D.hipY - .03, 0], [.136, .070, .108]), cap([-D.shX * .86, D.shY - .008, -.008], [D.shX * .86, D.shY - .008, -.008], .049));
  const fold = p => { const y = p[1] - hemY; return .0042 * sin(p[1] * 46 + p[0] * 34 * (p[2] > 0 ? 1 : -1) + 2 * sin(p[0] * 21)) * exp(-(((y - .085) / .055) ** 2)) + .0028 * sin(atan2(p[0], p[2]) * 9 + y * 9) * exp(-((y / .07) ** 2)); };
  let top = And(.012, torso, pl([0, -1, 0], [0, hemY, 0]));
  for (const q of [1, -1]) {
    const d = ad(q), S = sh(q), L = el(q), end = add(S, d, sleeveLen), al = p => (p[0] - S[0]) * d[0] + (p[1] - S[1]) * d[1];
    let sl = luna ? cap(S, add(end, d, .02), .048, .052) : cap(S, add(end, d, .02), .054, .066);
    const s0 = sl; sl = p => { const t = al(p); return s0(p) + (luna ? .0018 : .0034) * sin(p[2] * 60 + t * 20) * ss(.03, sleeveLen, t); };
    sl = And(.008, sl, p => al(p) - sleeveLen); const hol = cap(add(end, d, -.028), add(end, d, .1), luna ? .0355 : .040, luna ? .0365 : .043); sl = Sub(.006, sl, hol); top = U(.035, top, sl);
  }
  top = Sub(.012, top, cap([0, D.neck + .0, .004], [0, D.neck + .12, .01], luna ? .054 : .057, .09));
  top = Sub(.008, top, ell([0, hemY - .045, 0], luna ? [.100, .058, .074] : [.116, .066, .088]));
  const t0 = top; top = p => t0(p) + fold(p);
  const topW = p => { const o = [], sideQ = p[0] > 0 ? 1 : -1, E = sideQ > 0 ? 'L' : 'R', S = sh(sideQ), d = ad(sideQ), t = (p[0] - S[0]) * d[0] + (p[1] - S[1]) * d[1], inArm = ss(-.022, .055, t) * ss(D.shX * .62, D.shX * 1.12, abs(p[0])) * ss(-.14, -.05, -abs((p[0] - S[0]) * d[1] - (p[1] - S[1]) * d[0])); let body = 1 - inArm;
    if (inArm > 0) { const e = ss(D.up - .045, D.up + .045, t); o.push([B['arm' + E], inArm * (1 - e)], [B['fore' + E], inArm * e]); }
    const hem = ss(hemY + .16, hemY, p[1]) * .85 * body; if (hem > .01) { const a = atan2(p[0], p[2]), F = max(0, cos(a)) ** 1.5, Bk = max(0, -cos(a)) ** 1.5, l = max(0, sin(a)) ** 1.5, r = max(0, -sin(a)) ** 1.5, s = F + Bk + l + r; o.push([B.hemF, hem * F / s], [B.hemB, hem * Bk / s], [B.hemL, hem * l / s], [B.hemR, hem * r / s]); body -= hem; }
    const c = ss(D.spine - .02, D.chest + .06, p[1]), h = 1 - ss(D.hipY - .01, D.spine + .04, p[1]); o.push([B.chest, body * c], [B.spine, body * (1 - c) * (1 - h)], [B.hips, body * (1 - c) * h]); return o; };
  parts.push({ k: 'top', f: top, lo: [-.36, hemY - .05, -.17], hi: [.36, D.shY + .12, .16], h: .0084, w: topW });
  // ---- byxor, ben, skor ----
  const legW = p => { const E = p[0] > 0 ? 'L' : 'R', k = knee(1)[1], a = footY, hpY = D.hipY - .03, t = 1 - ss(k - .045, k + .045, p[1]), f = 1 - ss(a - .005, a + .04, p[1]), u = ss(hpY - .085, hpY + .035, p[1]), mid = .5 + .5 * clamp(p[0] / .03, -1, 1), w = []; const L = (1 - u); w.push([B.hips, u + (1 - u) * .0]); w.push([B.thighL, L * (1 - t) * mid], [B.thighR, L * (1 - t) * (1 - mid)], [B['shin' + E], L * t * (1 - f)], [B['foot' + E], L * t * f]); return w; };
  const seat = U(.05, ell([0, D.hipY - .012, -.004], luna ? [.119, .075, .088] : [.112, .070, .083]), ...[1, -1].map(q => ell([q * .050, D.hipY - .035, -.036], [.055, .060, .056])));
  const vid = luna ? .0815 : .0755, legs = [1, -1].map(q => U(.03, cap(hp(q), knee(q), luna ? .072 : .068, vid - .006), cap(knee(q), add(ank(q), [q * .004, .015, 0]), vid - .006, vid + .003)));
  let pants = U(.035, seat, ...legs);
  { const p0 = pants, ky = knee(1)[1], ay = footY + .035; pants = p => { const sx = p[0] > 0 ? 1 : -1, v = atan2(p[2], p[0] - sx * (D.hipX + .006)); return p0(p) + .0032 * sin(v * 5 + sx + p[1] * 9) * ss(D.hipY - .06, ay, p[1]) + .0026 * sin(p[1] * 62 + p[2] * 40) * exp(-(((p[1] - ky) / .06) ** 2)) + .0046 * sin(p[1] * 92 + p[0] * 30 + p[2] * 20) * exp(-(((p[1] - ay - .02) / .05) ** 2)); };
    pants = Sub(.006, And(.008, pants, pl([0, -1, 0], [0, footY - .030, 0])), ...[1, -1].map(q => cap(add(ank(q), [q * .004, -.09, 0]), add(ank(q), [q * .004, .024, 0]), vid - .027))); pants = Sub(.012, pants, ell([0, footY + .10, 0], [.011, D.thigh + D.shin - .20, .30])); }
  parts.push({ k: 'pants', f: pants, lo: [-.21, footY - .06, -.14], hi: [.21, D.hipY + .08, .14], h: .0092, w: legW });
  for (const q of [1, -1]) {
    const E = q > 0 ? 'L' : 'R', a = ank(q), k = knee(q), x = a[0], side = { lo: [x - .085, 0, -.10], hi: [x + .085, 0, .10] };
    const sy = a[1] + .06, sock = p => U(.02, cap(add(a, [0, -.01, 0]), [x, sy, -.004], .0295, luna ? .031 : .0345), cap([x, sy - .008, -.004], [x, sy + .004, -.005], luna ? .032 : .0375))(p) + (luna ? 0 : .0016 * sin(p[1] * 260) * ss(sy - .03, sy - .015, p[1]));
    parts.push({ k: 'sock', f: And(.004, sock, pl([0, 1, 0], [x, sy + .010, 0])), lo: [x - .06, a[1] - .03, -.06], hi: [x + .06, sy + .03, .06], h: .0082, w: legW });
    const L = D.foot, b = -.068, t = b + L, ox = q * .006;
    const outline = p => { const z = p[2], u = clamp((z - b) / L), w = mix(.036, .0495, ss(.15, .72, u)) , cx = x + ox * ss(.3, .9, u), zz = clamp(z, b + .036, t - .047); return hypot(p[0] - cx, z - zz) - w; };
    const sole = p => { const u = clamp((p[2] - b) / L), y0 = .0045 * ss(.72, 1, u) * 3, dy = abs(p[1] - y0 - .016) - .016, o = outline(p) - .0035; return min(max(o + .006, dy + .006), 0) + hypot(max(o + .006, 0), max(dy + .006, 0)) - .006; };
    const uf = U(.04, ell([x + ox, .046, t - .062], [.0475, .036, .060]), cap([x, .056, b + .046], [x + ox * .5, .050, .050], .040, .041), cap([x, .062, b + .046], [x, a[1] + (luna ? .038 : .012), -.012], .039, luna ? .041 : .0385), cap([x, .085, .005], [x + ox, .060, .085], .030, .028));
    const upper = Sub(.005, And(.006, And(.01, uf, p => outline(p) + .001), pl([0, -1, 0], [0, .022, 0])), cap([x, a[1] + .0, -.010], [x, a[1] + .08, -.012], .033));
    const footWt = p => { const u = ss(.052, .098, p[2]); return [[B['foot' + E], 1 - u], [B['toe' + E], u]]; };
    const bx = { lo: [x - .075, -.012, b - .02], hi: [x + .075, a[1] + .085, t + .02] };
    parts.push({ k: 'shoe', f: upper, ...bx, h: .0085, w: footWt }, { k: 'sole', f: sole, ...bx, hi: [x + .075, .05, t + .02], h: .0080, w: footWt });
    const lz = [.022, .042, .062, .082].map((z, i) => { const at = (dx, z2) => { let y = .16; for (let j = 0; j < 30; j++) y -= upper([x + dx, y, z2]) * .7; return [x + dx, y + .001, z2]; }; const m = i % 2 ? 1 : -1; return U(.002, cap(at(-.019, z - m * .005), at(0, z), .0038), cap(at(0, z), at(.019, z + m * .005), .0038)); });
    parts.push({ k: 'lace', f: U(.001, ...lz), lo: [x - .03, .04, .005], hi: [x + .03, .15, .10], h: .0036, w: footWt, noAO: 1 });
  }
  // ---- leder ----
  for (const [n, v] of Object.entries({ hips: [0, D.hipY, 0], spine: [0, D.spine, 0], chest: [0, D.chest, 0], neck: [0, D.neck, -.014], head: [0, D.head + .02, -.008], hemF: [0, hemY + .15, .07], hemB: [0, hemY + .15, -.07], hemL: [.1, hemY + .15, 0], hemR: [-.1, hemY + .15, 0], hood: [0, D.shY + .045, -.05] })) J[n] = v;
  for (const q of [1, -1]) { const E = q > 0 ? 'L' : 'R'; Object.assign(J, { ['arm' + E]: sh(q), ['fore' + E]: el(q), ['hand' + E]: wr(q), ['fing' + E]: kn(q), ['thigh' + E]: hp(q), ['shin' + E]: knee(q), ['foot' + E]: ank(q), ['toe' + E]: [ank(q)[0], .02, .075], ['eye' + E]: eyeC(q), ['lid' + E]: eyeC(q), ['brow' + E]: [q * .06, O(.205), .12] }); }
  // ---- nät + vikter + skugga i veck ----
  const body = parts.filter(p => !p.noAO), pos = [], nor = [], fx = [], si = [], sw = [], idx = []; let stat = '';
  const all = p => { let d = 9; for (const b of body) { if (p[0] < b.lo[0] - .08 || p[0] > b.hi[0] + .08 || p[1] < b.lo[1] - .08 || p[1] > b.hi[1] + .08) continue; d = min(d, b.f(p)); } return d; };
  for (const pt of parts) {
    const m = pt.half ? halv(...pt.half) : nat(pt.f, pt.lo, pt.hi, pt.h * (pt.k === 'lash' || pt.k === 'lace' ? 1 : pt.h < .004 ? 1.1 : pt.k === 'skin' ? 1.22 : pt.k === 'head' ? 1.35 : 1.42)), // grövre nät, släta normaler
      o = pos.length / 3; stat += pt.k + ':' + m.P.length + ' ';
    for (const p of m.P) {
      const n = pt.half ? add(p, pt.half[0], -1).map(v => v / pt.half[1]) : grad(pt.f, p); let ao = 1; if (!pt.noAO) { let s = 0; for (const [h, w] of [[.012, .9], [.03, .7], [.06, .45], [.1, .3]]) s += max(0, h - all(add(p, n, h))) / h * w; ao = clamp(1 - s * .62, .12, 1); }
      let w = pt.w(p).filter(x => x[1] > .004).sort((a, b) => b[1] - a[1]).slice(0, 4); const t = w.reduce((a, b) => a + b[1], 0); while (w.length < 4) w.push([0, 0]);
      const q = w.map(x => Math.round(x[1] / t * 255)); q[0] += 255 - q.reduce((a, b) => a + b, 0);
      pos.push(...p); nor.push(...n); fx.push(Math.round(ao * 255), KIND[pt.k], 0, 0); si.push(...w.map(x => x[0])); sw.push(...q);
    }
    for (const i of m.I) idx.push(i + o);
  }
  console.log(G, pos.length / 3, 'punkter', idx.length / 3, 'trianglar', stat);
  return { J, D: { ...D, A, footY }, hy, partX, eR, pos, nor, fx, si, sw, idx };
}
const bufs = []; let off = 0; const put = a => { const b = Buffer.from(a.buffer), o = off, pad = (4 - b.length % 4) % 4; bufs.push(b, Buffer.alloc(pad)); off += b.length + pad; return [o, a.length]; };
const head = {}; for (const g of ['alma', 'luna']) { const f = figur(g); head[g] = { J: f.J, D: f.D, hy: f.hy, partX: f.partX, pos: put(Int16Array.from(f.pos, v => Math.round(v * 16000))), nor: put(Int8Array.from(f.nor, v => Math.round(v * 127))), fx: put(Uint8Array.from(f.fx)), si: put(Uint8Array.from(f.si)), sw: put(Uint8Array.from(f.sw)), idx: put(Uint16Array.from(f.idx)) }; if (f.pos.length / 3 > 65535) throw new Error('för många punkter'); }
// ---- katten Lo: fasta delar som rör sig var för sig ----
{ const O = {}, del = (n, f, lo, hi, h, piv) => { const m = nat(f, lo, hi, h), pos = [], nor = []; for (const p of m.P) { pos.push(...p); nor.push(...grad(f, p)); } O[n] = { piv, pos: put(Int16Array.from(pos, v => Math.round(v * 16000))), nor: put(Int8Array.from(nor, v => Math.round(v * 127))), idx: put(Uint16Array.from(m.I)) }; };
  del('kropp', U(.07, ell([0, .275, .10], [.072, .082, .095]), ell([0, .268, -.03], [.064, .070, .13]), ell([0, .280, -.15], [.070, .078, .080]), cap([0, .30, .13], [0, .375, .20], .052, .045)), [-.11, .15, -.27], [.11, .44, .28], .009, [0, .27, 0]);
  const ora = q => Sub(.004, U(.006, cap([q * .048, .455, .225], [q * .066, .515, .215], .026, .005)), ell([q * .058, .480, .246], [.014, .030, .014]));
  del('huvud', U(.014, U(.03, ell([0, .405, .235], [.083, .072, .072]), ell([0, .385, .290], [.036, .027, .030])), ora(1), ora(-1), ell([0, .396, .317], [.010, .007, .008])), [-.12, .31, .13], [.12, .54, .36], .0062, [0, .37, .19]);
  for (const [n, q, z, x] of [['fv', 1, .12, .042], ['fh', -1, .12, .042], ['bv', 1, -.15, .045], ['bh', -1, -.15, .045]]) del(n, U(.025, cap([q * x, .25, z], [q * x, .13, z - (z < 0 ? .03 : 0)], z < 0 ? .046 : .032, .022), cap([q * x, .13, z - (z < 0 ? .03 : 0)], [q * x, .03, z], .022, .019), ell([q * x, .020, z + .016], [.023, .019, .032])), [q * x - .07, -.01, z - .1], [q * x + .07, .32, z + .1], .0082, [q * x, .25, z]);
  head.lo = O; }
head.B = B; const hj = Buffer.from(JSON.stringify(head)), hp = Buffer.concat([hj, Buffer.alloc((4 - hj.length % 4) % 4, 32)]), l = Buffer.alloc(4); l.writeUInt32LE(hp.length);
const ut = zlib.deflateRawSync(Buffer.concat([l, hp, ...bufs]), { level: 9 }); fs.writeFileSync(path.join(R, 'src/figurer.bin'), ut); console.log(Math.round(ut.length / 1024), 'kB');
