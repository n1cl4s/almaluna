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
const KIND = { head: 0, skin: 1, top: 2, pants: 3, sock: 4, shoe: 5, sole: 6, hair: 7, eye: 8, lid: 9, lash: 10, lace: 11 };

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
  const EY = .143, EX = .0615, eyeC = q => [q * (EX - .0005), O(EY), .0755], eR = .0465;
  const face = U(.06, ell([0, O(.185), -.012], [.137, .135, .142]), ell([0, O(.115), .028], luna ? [.095, .092, .096] : [.104, .088, .098]), sph([0, O(luna ? .036 : .046), .070], luna ? .027 : .028));
  const cheeks = U(.05, face, ...[1, -1].map(q => ell([q * .062, O(.097), .078], luna ? [.031, .030, .031] : [.037, .034, .034])));
  const nose = U(.013, cheeks, ell([0, O(.1100), .1295], [.0098, .0078, .0102]), ell([0, O(.134), .1200], [.0048, .022, .0072]), ...[1, -1].map(q => sph([q * .0086, O(.1072), .1255], .0052))); // liten och mjuk
  const lips = U(.012, nose, ell([0, O(.0765), .1125], [.0265, .0066, .0130]), ell([0, O(.0655), .1095], [.0215, .0080, .0130]));
  const ears = U(.02, lips, ...[1, -1].map(q => Sub(.01, ell([q * .122, O(.135), -.012], [.013, .033, .023]), ell([q * .135, O(.137), -.004], [.008, .019, .012]))));
  // ögonspringan: mandelform av två bågar, högre upptill och med yttre vrån lite uppåt. Samma mått som OGA i figurmaterial.js
  const oW = .0400, oU = luna ? .0225 : .0250, oN = luna ? .0185 : .0200, oT = .14, bage = (h, x) => { const R = (oW * oW + h * h) / (2 * h); return Math.sqrt(max(0, R * R - x * x)) - (R - h); };
  const cut = q => p => { const x = p[0] * q - EX, y = p[1] - O(EY) - oT * x, R1 = (oW * oW + oU * oU) / (2 * oU), R2 = (oW * oW + oN * oN) / (2 * oN); return max(Math.hypot(x, y - (oU - R1)) - R1, Math.hypot(x, y + (oN - R2)) - R2, .068 - p[2]); };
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
    const pts = [onFace(q * (EX + oW * 1.24), O(EY) + oT * oW * 1.24 + .0095, .0006)]; for (let i = 0; i <= 8; i++) { const x = mix(oW * 1.02, -oW * .95, i / 8); pts.push(onFace(q * (EX + x), O(EY) + oT * x + bage(oU, min(x, oW)) + .0008, .0006)); }
    const lash = U(.003, ...pts.slice(1).map((p, i) => cap(pts[i], p, i ? mix(.0050, .0018, (i - 1) / 8) : .0012, mix(.0050, .0016, i / 8))));
    parts.push({ k: 'lash', f: lash, lo: [min(q * .005, q * .14), O(.11), .03], hi: [max(q * .005, q * .14), O(.20), .16], h: .0021, w: () => [[B.head, 1]], noAO: 1 });
    const bp = []; for (let i = 0; i <= 8; i++) { const t = i / 8; bp.push(onFace(q * mix(.0215, .0930, t), O(luna ? .1835 : .1865) + .0175 * sin(t ** .85 * PI * .80) - .003 * t, .0002)); } // mjukt böjda, tjockast innerst
    parts.push({ k: 'hair', f: U(.004, ...bp.slice(1).map((p, i) => cap(bp[i], p, mix(.0064, .0016, (i / 8) ** 1.1), mix(.0064, .0016, ((i + 1) / 8) ** 1.1)))), lo: [min(q * .01, q * .12), O(.18), .02], hi: [max(q * .01, q * .12), O(.24), .16], h: .0024, w: () => [[B['brow' + E], 1]], noAO: 1 });
  }
  // ---- hår på huvudet ----
  const partX = luna ? .002 : .022;
  const strand = p => { const x = p[0] - partX, y = p[1] - O(.31), z = p[2] + .02, a = atan2(z, .05 + abs(x) + max(0, -y) * .75); return .0009 * sin(a * 9 + (x > 0 ? 1.3 : 0)) * ss(.02, .09, abs(x) + max(0, -y)) * ss(.08, -.02, p[2]) + .0060 * exp(-((x / .0075) ** 2)) * ss(.20, .27, p[1] - hy) * ss(-.14, -.04, p[2]); };
  const capF = U(.03, ell([0, O(.190), -.020], [.1460, .1495, .155]), ell([0, O(.128), -.044], [.140, .100, .098]));
  const line = ell([0, O(.085), .165], [luna ? .108 : .112, luna ? .172 : .170, .135]);
  let hair = Sub(.016, capF, line, pl([0, 1, .55], [0, O(-.005), -.03]));
  const lock = (pts, r, k = .02) => U(k, ...pts.slice(1).map((p, i) => cap(pts[i], p, r[i], r[i + 1])));
  // luggen delar sig i mittbenan och sveper ut förbi tinningarna, tunn så att den hör ihop med resten
  const sv = q => lock([[.012, .316, .058], [.042, .300, .082], [.074, .270, .088], [.102, .232, .078], [.120, .192, .058]].map(([x, y, z]) => [q * x + partX * max(0, 1 - x * 9), O(y), z]), [.006, .0075, .0085, .009, .008], .03);
  hair = U(.045, hair, sv(1), sv(-1)); const h0 = hair; hair = p => h0(p) + strand(p);
  parts.push({ k: 'hair', f: hair, lo: [-.19, O(-.06), -.20], hi: [.19, O(.36), .17], h: .0075, w: () => [[B.head, 1]] });
  // ---- armar och händer ----
  for (const q of [1, -1]) {
    const E = q > 0 ? 'L' : 'R', d = ad(q), n = an(q), S = sh(q), L = el(q), W = wr(q), K = kn(q), at = (a, b, c) => add(add(add(W, d, a), n, b), [0, 0, 1], c), s = 1.1;
    const fing = [[-.0285, .046, .0103], [-.0098, .056, .0112], [.0095, .059, .0115], [.0285, .052, .0112]].map(([z, l, r]) => { const a = at(.060 * s, .002, z * s), b = at((.060 + l * .55) * s, .007, z * 1.06 * s), c = at((.060 + l) * s, .019, z * 1.08 * s); return U(.004, cap(a, b, r * s, r * .97 * s), cap(b, c, r * .97 * s, r * .84 * s)); });
    const thumb = U(.008, cap(at(.016 * s, .006, .022 * s), at(.046 * s, .014, .046 * s), .0155 * s, .0125 * s), cap(at(.046 * s, .014, .046 * s), at(.072 * s, .018, .050 * s), .0125 * s, .0105 * s));
    const palm = U(.02, cap(at(.022, 0, -.014), at(.056 * s, 0, -.019), .0185, .0165), cap(at(.022, 0, .012), at(.056 * s, 0, .018), .0195, .0165));
    const hand = U(.010, U(.018, palm, thumb), ...fing);
    const arm = luna ? cap(add(L, d, .1), W, .027, .0205) : U(.008, cap(add(S, d, .03), L, .0325, .0275), cap(L, add(L, d, D.fo * .40), .0275, .0275), cap(add(L, d, D.fo * .40), W, .0275, .0205));
    const f = U(.02, arm, hand), along = p => (p[0] - S[0]) * d[0] + (p[1] - S[1]) * d[1];
    const aW = p => { const t = along(p), e = ss(D.up - .035, D.up + .035, t), h = ss(D.up + D.fo - .025, D.up + D.fo + .022, t), zt = p[2] - .032, fi = ss(D.up + D.fo + .058, D.up + D.fo + .078, t) * (1 - ss(.0, .012, zt)); return [[B['arm' + E], 1 - e], [B['fore' + E], e * (1 - h)], [B['hand' + E], h * (1 - fi)], [B['fing' + E], h * fi]]; };
    const far = add(W, d, .16), lo = [0, 1, 2].map(i => min(S[i], far[i]) - .075), hi = [0, 1, 2].map(i => max(S[i], far[i]) + .075); if (luna) { if (q > 0) lo[0] = L[0]; else hi[0] = L[0]; }
    parts.push({ k: 'skin', f, lo, hi, h: .0072, w: aW });
  }
  // ---- överdel ----
  const sleeveLen = luna ? D.up + D.fo + .004 : D.up * .66, hemY = luna ? D.hipY - .045 : D.hipY - .035, cw = luna ? 1.1 : 1;
  const torso = luna ? U(.07, ell([0, D.chest + .045, -.004], [.142, .118, .100]), ell([0, D.spine + .01, .004], [.136, .120, .104]), ell([0, D.hipY + .005, 0], [.142, .062, .108]), cap([-D.shX * .8, D.shY - .004, -.008], [D.shX * .8, D.shY - .004, -.008], .056))
    : U(.07, ell([0, D.chest + .04, -.004], [.120, .105, .083]), ell([0, D.spine + .0, .002], [.108, .115, .083]), ell([0, D.hipY - .01, 0], [.124, .060, .096]), cap([-D.shX * .82, D.shY - .008, -.008], [D.shX * .82, D.shY - .008, -.008], .045));
  const fold = p => { const y = p[1] - hemY; return .0042 * sin(p[1] * 46 + p[0] * 34 * (p[2] > 0 ? 1 : -1) + 2 * sin(p[0] * 21)) * exp(-(((y - .085) / .055) ** 2)) + .0028 * sin(atan2(p[0], p[2]) * 9 + y * 9) * exp(-((y / .07) ** 2)); };
  let top = And(.012, torso, pl([0, -1, 0], [0, hemY, 0]));
  for (const q of [1, -1]) {
    const d = ad(q), S = sh(q), L = el(q), end = add(S, d, sleeveLen), al = p => (p[0] - S[0]) * d[0] + (p[1] - S[1]) * d[1];
    let sl = luna ? U(.018, cap(S, L, .055, .046), cap(L, add(S, d, sleeveLen - .045), .046, .048), cap(add(S, d, sleeveLen - .018), end, .034, .032)) : cap(S, add(end, d, .02), .050, .056);
    const s0 = sl; sl = p => { const t = al(p); return s0(p) + (luna ? .0046 * sin(t * 95 + p[2] * 40) * exp(-(((t - D.up) / .055) ** 2)) + .004 * sin(t * 120 + p[2] * 25) * exp(-(((t - sleeveLen + .06) / .035) ** 2)) : .003 * sin(p[2] * 60 + t * 20) * ss(.03, sleeveLen, t)); };
    sl = And(.008, sl, p => al(p) - sleeveLen); const hol = cap(add(end, d, -.028), add(end, d, .1), luna ? .0235 : .038, luna ? .0235 : .040); sl = Sub(.006, sl, hol); top = U(luna ? .05 : .035, top, sl);
  }
  top = Sub(.012, top, cap([0, D.neck + .0, .004], [0, D.neck + .12, .01], luna ? .052 : .056, .09));
  top = Sub(.008, top, ell([0, hemY - .045, 0], luna ? [.108, .062, .078] : [.098, .060, .072]));
  if (luna) {
    const hoodie = U(.028, ell([0, D.shY + .010, -.098], [.098, .060, .050]), cap([-.074, D.shY + .052, -.052], [.074, D.shY + .052, -.052], .030), ...[1, -1].map(q => lock([[q * .074, D.shY + .054, -.045], [q * .082, D.shY + .046, .010], [q * .058, D.shY + .020, .060], [q * .010, D.shY - .018, .090]], [.028, .024, .020, .014])));
    const pk = And(.01, box([0, D.spine - .025, .098], [.083, .056, .03], .02), p => torso(p) - .0105);
    top = U(.012, U(.018, top, hoodie), pk);
  }
  if (luna) for (const q of [1, -1]) { const pt = [[q * .030, D.shY - .004], [q * .034, D.shY - .050], [q * .031, D.shY - .105]].map(([x, y]) => { let z = .2; for (let i = 0; i < 40; i++) z -= top([x, y, z]) * .7; return [x, y, z + .004]; }); parts.push({ k: 'lace', f: U(.002, cap(pt[0], pt[1], .0048), cap(pt[1], pt[2], .0048, .0062)), lo: [min(q * .015, q * .05), D.shY - .13, .04], hi: [max(q * .015, q * .05), D.shY + .02, .16], h: .0042, w: () => [[B.chest, 1]], noAO: 1 }); }
  const t0 = top; top = p => t0(p) + fold(p);
  const topW = p => { const o = [], sideQ = p[0] > 0 ? 1 : -1, E = sideQ > 0 ? 'L' : 'R', S = sh(sideQ), d = ad(sideQ), t = (p[0] - S[0]) * d[0] + (p[1] - S[1]) * d[1], inArm = ss(-.022, .055, t) * ss(D.shX * .62, D.shX * 1.12, abs(p[0])) * ss(-.14, -.05, -abs((p[0] - S[0]) * d[1] - (p[1] - S[1]) * d[0])); let body = 1 - inArm;
    if (inArm > 0) { const e = ss(D.up - .045, D.up + .045, t); o.push([B['arm' + E], inArm * (1 - e)], [B['fore' + E], inArm * e]); }
    if (luna && p[2] < -.03 && p[1] > D.shY - .06) { const k = ss(-.07, -.115, p[2]) * .8 * body; o.push([B.hood, k]); body -= k; }
    const hem = ss(hemY + .16, hemY, p[1]) * .85 * body; if (hem > .01) { const a = atan2(p[0], p[2]), F = max(0, cos(a)) ** 1.5, Bk = max(0, -cos(a)) ** 1.5, l = max(0, sin(a)) ** 1.5, r = max(0, -sin(a)) ** 1.5, s = F + Bk + l + r; o.push([B.hemF, hem * F / s], [B.hemB, hem * Bk / s], [B.hemL, hem * l / s], [B.hemR, hem * r / s]); body -= hem; }
    const c = ss(D.spine - .02, D.chest + .06, p[1]), h = 1 - ss(D.hipY - .01, D.spine + .04, p[1]); o.push([B.chest, body * c], [B.spine, body * (1 - c) * (1 - h)], [B.hips, body * (1 - c) * h]); return o; };
  const ex = abs(wr(1)[0]) + .05; parts.push({ k: 'top', f: top, lo: [luna ? -ex : -.32, luna ? min(hemY, wr(1)[1]) - .05 : hemY - .05, -.17], hi: [luna ? ex : .32, D.shY + .12, .16], h: .0098, w: topW });
  // ---- byxor, ben, skor ----
  const legW = p => { const E = p[0] > 0 ? 'L' : 'R', k = knee(1)[1], a = footY, hpY = D.hipY - .03, t = 1 - ss(k - .045, k + .045, p[1]), f = 1 - ss(a - .005, a + .04, p[1]), u = ss(hpY - .085, hpY + .035, p[1]), mid = .5 + .5 * clamp(p[0] / .03, -1, 1), w = []; const L = (1 - u); w.push([B.hips, u + (1 - u) * .0]); w.push([B.thighL, L * (1 - t) * mid], [B.thighR, L * (1 - t) * (1 - mid)], [B['shin' + E], L * t * (1 - f)], [B['foot' + E], L * t * f]); return w; };
  const seat = U(.05, ell([0, D.hipY - .012, -.004], luna ? [.119, .075, .088] : [.112, .070, .083]), ...[1, -1].map(q => ell([q * .050, D.hipY - .035, -.036], [.055, .060, .056])));
  const legs = [1, -1].map(q => luna ? U(.004, cap(hp(q), knee(q), .070, .050), cap(knee(q), add(ank(q), [0, .045, 0]), .050, .046)) : cap(hp(q), add(knee(q), [q * .008, .085, 0]), .064, .069));
  let pants = U(.035, seat, ...legs);
  if (luna) { const p0 = pants, ky = knee(1)[1], ay = footY + .05; pants = p => p0(p) + .0020 * sin(p[1] * 88 + p[2] * 45) * exp(-(((p[1] - ky) / .05) ** 2)) + .0036 * sin(p[1] * 105 + p[0] * 30) * exp(-(((p[1] - ay) / .045) ** 2)) + .003 * sin((p[1] - abs(p[0]) * 1.2) * 90) * exp(-(((p[1] - D.hipY + .06) / .05) ** 2)); pants = Sub(.006, And(.008, pants, pl([0, -1, 0], [0, footY + .012, 0])), ...[1, -1].map(q => cap(add(ank(q), [0, -.05, 0]), add(ank(q), [0, .028, 0]), .037))); }
  else { const cy = knee(1)[1] + .062; pants = Sub(.006, And(.008, p => U(.035, seat, ...legs)(p) + .003 * sin(atan2(p[2], p[0] - (p[0] > 0 ? 1 : -1) * .075) * 5 + p[1] * 30) * ss(D.hipY - .06, cy, p[1]), pl([0, -1, 0], [0, cy, 0])), ...[1, -1].map(q => cap(add(knee(q), [0, 0, 0]), add(knee(q), [0, .075, 0]), .050))); pants = Sub(.014, pants, ell([0, cy - .03, 0], [.013, .135, .30])); }
  parts.push({ k: 'pants', f: pants, lo: [-.18, luna ? footY - .02 : knee(1)[1] + .03, -.14], hi: [.18, D.hipY + .08, .14], h: .0092, w: legW });
  for (const q of [1, -1]) {
    const E = q > 0 ? 'L' : 'R', a = ank(q), k = knee(q), x = a[0], side = { lo: [x - .085, 0, -.10], hi: [x + .085, 0, .10] };
    if (!luna) {
      const leg = U(.010, cap(add(k, [0, .16, 0]), k, .0465, .0375), ell(add(k, [0, .004, .012]), [.026, .030, .029]), cap(k, add(k, [0, -.09, -.008]), .0370, .0395), cap(add(k, [0, -.09, -.008]), add(a, [0, .03, 0]), .0395, .0265));
      parts.push({ k: 'skin', f: leg, lo: [x - .08, a[1] + .065, -.08], hi: [x + .08, k[1] + .15, .08], h: .0088, w: legW });
    }
    const sy = a[1] + (luna ? .06 : .105), sock = p => U(.02, cap(add(a, [0, -.01, 0]), [x, sy, -.004], .0295, luna ? .031 : .0345), cap([x, sy - .008, -.004], [x, sy + .004, -.005], luna ? .032 : .0375))(p) + (luna ? 0 : .0016 * sin(p[1] * 260) * ss(sy - .03, sy - .015, p[1]));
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
  // mått efter en film av den riktiga Lo: höga smala ben, lång rygg, stora breda öron och kilformad nos
  del('kropp', U(.06, ell([0, .325, .10], [.066, .078, .092]), ell([0, .322, -.04], [.057, .062, .135]), ell([0, .334, -.17], [.064, .072, .078]), cap([0, .35, .13], [0, .425, .195], .050, .043)), [-.11, .20, -.29], [.11, .50, .28], .009, [0, .32, 0]);
  const ora = q => Sub(.004, U(.012, ell([q * .062, .505, .214], [.031, .042, .014]), cap([q * .068, .525, .213], [q * .088, .572, .206], .021, .007)), ell([q * .070, .524, .230], [.021, .044, .015]));
  del('huvud', U(.012, U(.028, ell([0, .458, .230], [.074, .064, .070]), sph([.032, .436, .262], .036), sph([-.032, .436, .262], .036), ell([0, .430, .296], [.031, .023, .030])), ora(1), ora(-1), ell([0, .441, .325], [.010, .007, .008])), [-.13, .36, .13], [.13, .60, .36], .0060, [0, .42, .19]);
  for (const [n, q, z, x] of [['fv', 1, .12, .038], ['fh', -1, .12, .038], ['bv', 1, -.17, .042], ['bh', -1, -.17, .042]]) del(n, U(.022, cap([q * x, .30, z], [q * x, .155, z - (z < 0 ? .035 : 0)], z < 0 ? .044 : .029, .019), cap([q * x, .155, z - (z < 0 ? .035 : 0)], [q * x, .03, z], .019, .016), ell([q * x, .019, z + .016], [.021, .018, .031])), [q * x - .07, -.01, z - .11], [q * x + .07, .37, z + .1], .0078, [q * x, .30, z]);
  head.lo = O; }
head.B = B; const hj = Buffer.from(JSON.stringify(head)), hp = Buffer.concat([hj, Buffer.alloc((4 - hj.length % 4) % 4, 32)]), l = Buffer.alloc(4); l.writeUInt32LE(hp.length);
const ut = zlib.deflateRawSync(Buffer.concat([l, hp, ...bufs]), { level: 9 }); fs.writeFileSync(path.join(R, 'src/figurer.bin'), ut); console.log(Math.round(ut.length / 1024), 'kB');
