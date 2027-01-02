import { naturligBlick, blinkForm, landningsblick } from './ansiktsliv.js';
import { motionStep, landingPhase, landingReadiness } from './rorelseovergang.js';
import * as T from 'three'; import { figurMaterial } from './figurmaterial.js'; import { K as KVAL } from './kvalitet.js'; import { arLugn } from './rus.js'; import { skuggLod } from './skugglod.js'; import { hatt, EGNA_SKOR } from './klader.js'; import { luvNat, LUV } from './luva.js'; import { kladNat } from './kladform.js'; import { fred, svimma, trampa, skata, sparka, N, ix, clamp, mix, ss, pose, vila, spegla, spring, stil, KLIV, avstamp, hejda, terrang, YTOR, skrida, luft, landningsbered, personligLop, personligLuft, personligVila, sitta, krypa, glida, jubel, BROMSA, HUKAD, simma, skumma, dyk, kicka, sjung, vingla, kasta, dans, aka, grensla, kanthang, hanga, ihop, rygg } from './poser.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), { sin, cos, PI, max, min, abs, exp, sqrt } = Math, TAU = PI * 2;
const t1 = V(), t2 = V(), t3 = V(), m1 = new T.Matrix4(), m2 = new T.Matrix4(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), eu = new T.Euler(0, 0, 0, 'YXZ'), ETT = V(1, 1, 1);
// Lånade vektorer: de räcker en bild och används om i nästa, så att inget skräp blir kvar att städa. Det som ska sparas till nästa bild måste vara en egen V()
const LAN = []; let lanN = 0; const L_ = (x = 0, y = 0, z = 0) => (LAN[lanN] ||= V(), LAN[lanN++].set(x, y, z));
const bas = (m, d, p) => { t1.copy(d).normalize(); t2.copy(p).addScaledVector(t1, -p.dot(t1)).normalize(); t3.crossVectors(t1, t2); return m.makeBasis(t1, t2, t3); };
const rikta = (q, d0, p0, d, p) => { bas(m1, d, p); bas(m2, d0, p0).transpose(); return q.setFromRotationMatrix(m1.multiply(m2)); };

const RING = Object.fromEntries([8,10,12].map(n=>[n,{cs:Array.from({length:n},(_,j)=>cos(j/n*TAU)),sn:Array.from({length:n},(_,j)=>sin(j/n*TAU))}])), l0 = n => Array.from({ length: n + 1 }, () => V());

const HL = new T.Matrix4();
// minerna: [bryn (.4 är lugnt), hur stora ögonen är, leende (1 är lugnt), munnens bredd, liten rund öppen mun]. Den lugna minen är godkänd och står inte här
const MINER = { radd: [1.15, 1.20, .15, .84, .16], oj: [1.45, 1.26, .55, .72, .85], fokus: [-.35, .86, .62, .94, 0], ont: [-.80, .35, -.25, .92, .10] }, LUGN = [.4, 1, 1, 1, 0];
// Spelfigurerna växer visuellt; studions modeller och spelarfysiken förblir oförändrade.
export const SPELFIGUR_SKALA = 1.15;
export class Flicka {
  constructor(vem, data, scen, grundskala = 1) {
    this.grundskala = grundskala;
    this.vem = vem; this.A = vem !== 'luna'; this.kort = vem === 'malvakt' || vem === 'lillebror'; /* kort hår: det sitter fast på huvudet */ this.d = data; const D = this.D = data.D, B = this.B = data.B; this.uMun = { value: new T.Vector4(1, 0, 1, 0) }; this.uOga = { value: new T.Vector4(0, 0, 1, 0) }; this.uK0 = { value: new T.Vector4() }; this.uK1 = { value: new T.Vector4() }; this.uK2 = { value: new T.Vector4() }; this.uKF = { value: Array.from({ length: 7 }, () => new T.Vector3(1, 1, 1)) }; if (vem === 'alma' || vem === 'luna') { this.uK2.value.x = 4; ['a', 'b', 'c'].forEach((k, i) => { const c = new T.Color(EGNA_SKOR[vem][k]); this.uKF.value[4 + i].set(c.r, c.g, c.b); }); } this.hatten = null; this.hattId = ''; this.uAnd = { value: 0 }; this.uMoss = { value: 0 }; this.uMH = { value: new T.Matrix4() }; this.uMI = { value: new T.Matrix4() }; this.scen = scen;
    const names = Object.keys(B), bones = this.bones = names.map(() => { const b = new T.Bone(); b.matrixAutoUpdate = b.matrixWorldAutoUpdate = false; return b; });
    this.J = Object.fromEntries(names.map(n => [n, V(...data.J[n])])); this.P = names.map(() => V()); this.Q = names.map(() => new T.Quaternion());
    this.mesh = new T.SkinnedMesh(data.g, figurMaterial(vem, data, this)); this.mesh.bind(new T.Skeleton(bones, names.map(n => new T.Matrix4().makeTranslation(...data.J[n].map(v => -v)))), new T.Matrix4());
    this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; scen.add(this.mesh); skuggLod(this.mesh, .018);
    this.leg = D.thigh + D.shin; this.arm = D.up + D.fo; this.storlek = 1; this.pos = V(); this.last = V(); this.vel = V(); this.root = new T.Matrix4(); this.cur = pose(); this.yaw = .7;
    Object.assign(this, { ph: 0, t: Math.random() * 9, sq: 0, sqv: 0, lut: 0, lutv: 0, hem: [0, 0, 0, 0], hemV: [0, 0, 0, 0], hod: 0, hodV: 0, blink: .6 + Math.random() * 2.6, bl: 0, mun: [1, 0, 1], look: [0, 0], brow: 0, lid: 2, tidLand: 9, tidHopp: 9, tidLuft: 0, landK: 0, fvx: 0, puls: 0, lf: Math.random(), ld: 1, luft: 0, and: 0, mAnd: 0 }); if (!this.kort) this.byggHar(); else this.locks = [];
  }
  // ---------- långt hår: få styrkedjor svänger och släpar efter, och breda vågiga lockar följer dem så att håret rör sig som en massa ----------
  byggHar() {
    const L = this.locks = [], hy = this.d.hy, A = this.A, S = this.SEG = 7, R = this.RAD = (this.vem === 'alma' || this.vem === 'luna') ? (KVAL.figur ? 12 : 10) : 8, rows = this.rows = (this.vem === 'alma' || this.vem === 'luna') ? (KVAL.figur ? 21 : 18) : 17, TV = this.vem.startsWith('tvilling'), L0 = this.vem === 'mamma' ? .600 : TV ? .400 : this.vem === 'alma' ? .560 * .90 : A ? .455 : .560, NB = 9, AL = this.vem === 'alma', LU = this.vem === 'luna', SY = AL || LU /* samma grundform, Almas vågor lite fylligare */, VG = AL ? 1.35 : LU ? 1.12 : 1; this.krus = AL ? 9.6 : LU ? 8.3 : 7.4;
    const rot = (a, h, r) => V(sin(a) * r, hy + h, -.024 - cos(a) * (r + .010)), ut = a => V(sin(a), 0, -cos(a));
    for (let i = 0; i < NB; i++) { const u = i / (NB - 1) * 2 - 1, a = u * 1.66; L.push({ r: rot(a, .150 - .008 * abs(u), .132), out: ut(a), len: L0 * (1 - .07 * abs(u)), s: u * .8 }); }
    for (const q of [1, -1]) L.push({ r: V(q * .132, hy + .180, .034), out: V(q * .85, 0, .30), len: (TV ? .300 : AL ? .400 * .90 : A ? .335 : .400) * (q > 0 ? 1 : .94), s: q * .7, fram: q });
    for (const l of L) { l.p = []; l.o = []; for (let k = 0; k <= S; k++) { l.p.push(V()); l.o.push(V()); } l.seg = l.len / S; }
    // lockarna: g vilka kedjor de följer, lf hur långt ner, w och d halva bredden och djupet, inat vilket lager, vag vågens höjd, flip hur mycket toppen svänger ut
    const K = this.lockar = [], oj = i => .5 + .5 * sin(i * 12.9 + (A ? 1 : 4)), bak = (n, h, r, f) => { for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, a = u * 1.66; K.push({ g: (u + 1) / 2 * (NB - 1), r: rot(a, h - .010 * abs(u), r), out: ut(a), fas: u * .75 + oj(i) * .5, ...f(i, u) }); } };
    // längst ut dras lockarna ihop till fyra stora toppar (KL), så att det inte blir rader av små spetsar
    const KL = [.7, 2.9, 5.0, 7.3], kl = g => KL.reduce((a, b) => abs(b - g) < abs(a - g) ? b : a);
    bak(10, .135, .108, (i, u) => ({ lf: .97 + .03 * oj(i), w: .038, d: .019, lag: -.020, vag: .0175 * VG, flip: .034, ao: .55 }));
    bak(16, .182, .126, (i, u) => ({ lf: .80 + .20 * oj(i * 1.7), w: .030, d: .016, lag: .006, vag: .029 * VG, flip: .052 + .0325 * oj(i + 3), ao: .92 }));
    bak(9, .222, .092, (i, u) => ({ lf: .70 + .22 * oj(i + 9), w: .033, d: .014, lag: .016, vag: .030 * VG, flip: .0585, ao: 1 }));
    // lösa strån utanför massan. ao över 1 talar om för materialet att de ska tona bort på håll, i stället för att flimra
    const NS = SY ? (KVAL.figur ? (AL ? 12 : 10) : 6) : KVAL.figur ? 12 : 6; bak(NS, .186, .132, (i, u) => ({ stra: 1, lf: .60 + .40 * oj(i * 2.3 + 1), w: .0045, d: .0035, lag: .016 + .010 * oj(i + 5), vag: SY ? .050 : .044, flip: .026, ao: 1.3 }));
    for (const l of K) l.gk = l.stra ? l.g : kl(l.g);
    for (const q of [1, -1]) { const g = NB + (q > 0 ? 0 : 1); K.push({ g, gk: g, r: V(q * .131, hy + .206, .040), out: V(q * .85, 0, .30), lf: 1, w: .023, d: .014, lag: .002, vag: AL ? .030 : .015, flip: .018, rak: 1, ao: 1, fas: 2.6 }, { g, gk: g, r: V(q * .139, hy + .200, .006), out: V(q, 0, 0), lf: .88, w: .038, d: .020, lag: .002, vag: AL ? .030 : .014, flip: .020, rak: 1, ao: .85, fas: 2.9 }); }
    const n = K.length, cnt = n * rows * R, g = this.hg = new T.BufferGeometry(), lo = new Float32Array(cnt * 4), idx = []; this.hp = new Float32Array(cnt * 3); this.hn = new Float32Array(cnt * 3); this.gp = new Float64Array(L.length * rows * 3); this.lb = new Float64Array(rows * 3); this.ln = new Float64Array(rows * 3); this.lq = new Float64Array(rows * 3); this.vagF = 0;
    // u längs locken, bredd och djup räknas ut en gång
    this.form = Array.from({ length: rows }, (_, r) => { const u = r / (rows - 1), v = max(0, (u - .50) / .50), t = u < .14 ? mix(.60, 1, sin(u / .14 * PI / 2)) : (1 - v ** 1.35) ** 1.05; /* spetsiga toppar */ return { u, w: max(t, .015), d: max(t ** .8, .02), rotV: 1 - ss(0, .55, u), lag: ss(0, .22, u), vag: u ** 1.15, flip: ss(.62, 1, u) ** 1.7, upp: ss(.78, 1, u) ** 2, kl: (SY ? .76 : .86) * ss(.30, .95, u) }; });
    K.forEach((l, li) => { for (let r = 0; r < rows; r++) for (let j = 0; j < R; j++) { const i = (li * rows + r) * R + j; lo.set([j / R + li * .37, r / (rows - 1), l.ao, RING[R].cs[j]], i * 4); if (r < rows - 1) { const b = (li * rows + r) * R + (j + 1) % R; idx.push(i, i + R, b, b, i + R, b + R); } } });
    g.setAttribute('position', new T.BufferAttribute(this.hp, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('normal', new T.BufferAttribute(this.hn, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('lo', new T.BufferAttribute(lo, 4)); g.setIndex(idx);
    this.hm = new T.Mesh(g, figurMaterial(this.vem, this.d, this, true)); this.hm.material.side = T.DoubleSide; this.hm.frustumCulled = false; this.hm.castShadow = this.hm.receiveShadow = true; this.scen.add(this.hm); this.nyHar = true;
  }
  /** Bildnivån sänktes under spel: byt till den lättare ytan på kropp och hår. */
  nyttMaterial() { for (const [m, slinga] of this.kort ? [[this.mesh, false]] : [[this.mesh, false], [this.hm, true]]) { m.material.dispose(); m.material = figurMaterial(this.vem, this.d, this, slinga); if (slinga) m.material.side = T.DoubleSide; } }
  // flyttar henne och varje hårstrå lika långt, så att inget märks när världen byts runt henne
  flytta(dx, dy) { for (const q of [this.pos, this.last, this.hSist]) if (q) { q.x += dx; q.y += dy; } for (const l of this.locks) for (const q of [...l.p, ...l.o]) { q.x += dx; q.y += dy; } this.nyHar = false; }
  harSteg(dt, vind) {
    const { B, D, SEG, storlek: sc } = this, H = this.bones[B.head].matrixWorld, C = this.bones[B.chest].matrixWorld, hj = this.J.head, cj = this.J.chest, rum = (x, y, z) => L_(x, y - cj.y, z).applyMatrix4(C);
    const c = L_(0, this.d.hy + .165, -.012).sub(hj).applyMatrix4(H), c1 = rum(0, cj.y + .085, -.012), c0 = rum(0, cj.y - .08, 0), ax0 = D.shY + .026 * this.and /* axlarna lyfter när de andas */, sL = rum(D.shX * .7, ax0, -.008), sR = rum(-D.shX * .7, ax0, -.008), nk = rum(0, D.neck, -.02), fr = L_(0, 0, 1).transformDirection(C) /* framåt: utsläppt hår ligger bakom halsen */, hf = L_(0, 0, 1).transformDirection(H), hs = L_(1, 0, 0).transformDirection(H), hfx = hf.x, hfy = hf.y, hfz = hf.z, hsx = hs.x, hsy = hs.y, hsz = hs.z, up = this.ihopkrupen ? L_(0, 1, 0) /* håret faller rakt ner fast huvudet är böjt */ : L_(0, 1, 0).transformDirection(H), tr = this.A ? .118 : .140, root = L_(), out = L_();
    const steg = this.nyHar ? 60 : clamp(Math.round(dt * 120), 1, 2), h = this.nyHar ? 1 / 120 : dt / steg, dr = exp(-h * 3.9), flytt = L_().subVectors(root.setFromMatrixPosition(H), this.hSist || root), hopp = flytt.length() > 1.2; (this.hSist ||= V()).copy(root);
    // luftmotståndet: håret släpar efter när de springer, lyfter när de faller och slår ner när de hoppar
    const fart = hopp || this.nyHar || !(dt > 0) ? L_() : L_().copy(flytt).divideScalar(dt).clampLength(0, 13); const antal = this.antal ||= this.locks.filter(l => !l.fram).length, medLen = this.medLen ||= this.locks.reduce((q, l) => q + (l.fram ? 0 : l.len), 0) / antal;
    const M = this.medel ||= new Float64Array((SEG + 1) * 3); for (const l of this.locks) {
      root.copy(l.r).sub(hj).applyMatrix4(H); out.copy(l.out).transformDirection(H);
      if (this.nyHar) l.p.forEach((p, k) => { p.copy(root).addScaledVector(out, .02 * k); p.y -= k * l.seg; l.o[k].copy(p); }); else if (hopp) l.p.forEach((p, k) => { p.add(flytt); l.o[k].add(flytt); });
      (l.rot ||= V()).copy(root); (l.ut ||= V()).copy(out);
    }
    const blas = clamp((abs(vind) - 2) / 14), minne = 1 - .72 * blas; /* i hård vind släpper formen, så att håret flyger */
    // Räknas med rena tal i stället för vektorer: det här körs tusentals gånger per bild, och varje litet hjälpanrop lämnar skräp som webbläsaren måste städa
    const locks = this.locks, nl = locks.length, tid = this.t, cx = c.x, cy = c.y, cz = c.z, ax = sL.x, ay = sL.y, az = sL.z, abx = sR.x - ax, aby = sR.y - ay, abz = sR.z - az, ab2 = abx * abx + aby * aby + abz * abz, ex = c0.x, ey = c0.y, ez = c0.z, efx = c1.x - ex, efy = c1.y - ey, efz = c1.z - ez, ef2 = efx * efx + efy * efy + efz * efz, nx = nk.x, ny = nk.y, nz = nk.z, fx = fr.x, fy = fr.y, fz = fr.z, ux = up.x, uy = up.y, uz = up.z, gx = fart.x, gy = fart.y, gz = fart.z, hh = h * h, rAxel = .076 * sc, rBal = tr * sc, rHals = .066 * sc;
    // Lugn gravitationsform: långa lockar ska falla mot ryggen när hon står still, inte hålla kvar ett gammalt utslag.
    // Samma styrkedjor, samma kollisioner. Minnet släpps vid rörelse, hård vind och när huvudet ligger ner.
    const systrar = this.vem === 'alma' || this.vem === 'luna', lugnHar = systrar ? .095 * (1 - blas) * (1 - ss(.15, 5, gx * gx + gy * gy + gz * gz)) * ss(.55, .9, uy) : 0, huvudBredd = this.vem === 'alma' ? 1.035 : 1;
    for (let s = 0; s < steg; s++) {
      M.fill(0); for (let i = 0; i < nl; i++) { const l = locks[i]; if (l.fram) continue; const P = l.p, r = P[0]; for (let k = 1; k <= SEG; k++) { const p = P[k]; M[k * 3] += p.x - r.x; M[k * 3 + 1] += p.y - r.y; M[k * 3 + 2] += p.z - r.z; } } for (let i = 0; i < M.length; i++) M[i] /= antal;
      for (let i = 0; i < nl; i++) { const l = locks[i], P = l.p, O = l.o, fram = !!l.fram, ls = l.s, seg = l.seg * sc, rt = l.rot, ox = l.ut.x, oy = l.ut.y, oz = l.ut.z, r = P[0], q = 1 / (steg - s), slap = (fram ? .30 : 1.35) * (1 + .08 * sin(ls * 3)), len = l.len / medLen, rSkalle = (fram ? .150 : .137) * sc * huvudBredd;
        r.x += (rt.x - r.x) * q; r.y += (rt.y - r.y) * q; r.z += (rt.z - r.z) * q; O[0].x = r.x; O[0].y = r.y; O[0].z = r.z;
        for (let k = 1; k <= SEG; k++) { const p = P[k], o = O[k], x = p.x, y = p.y, z = p.z, kk = k / SEG, vx = x - o.x, vy = y - o.y, vz = z - o.z, w = vind * (.85 + .7 * sin(tid * 1.7 + ls + k * .4)) * kk, lm = slap * kk; o.x = x; o.y = y; o.z = z; p.x = x + vx * dr - (w + gx * lm) * hh; p.y = y + vy * dr - (19 - 7 * blas * kk + gy * lm * .8) * hh; p.z = z + vz * dr + (w * .25 - gz * lm) * hh; }
        // formminne: rötterna är styvare än topparna
        for (let k = 1; k <= SEG; k++) { const a = P[k - 1], p = P[k], u = fram ? .12 : k < 3 ? .16 : .06; let x = ox * u - ux * .95, y = oy * u - uy * .95, z = oz * u - uz * .95, L = sqrt(x * x + y * y + z * z) || 1; x /= L; y /= L; z /= L;
          if (k > 2) { const b = P[k - 2]; let vx = a.x - b.x, vy = a.y - b.y, vz = a.z - b.z; L = sqrt(vx * vx + vy * vy + vz * vz) || 1; x += (vx / L - x) * .75; y += (vy / L - y) * .75; z += (vz / L - z) * .75; L = sqrt(x * x + y * y + z * z) || 1; x /= L; y /= L; z /= L; }
          const m = k === 1 ? .22 : fram ? .09 * minne : k === 2 ? .08 * minne : .020 * minne; p.x += (x * seg + a.x - p.x) * m; p.y += (y * seg + a.y - p.y) * m; p.z += (z * seg + a.z - p.z) * m;
          if (!fram && k > 1) { const n = .11 * minne; p.x += (r.x + M[k * 3] * len + ox * .03 - p.x) * n; p.y += (r.y + M[k * 3 + 1] * len + oy * .03 - p.y) * n; p.z += (r.z + M[k * 3 + 2] * len + oz * .03 - p.z) * n; }
          if (lugnHar > 0 && !fram && k > 2) { const ner = lugnHar * k / SEG; p.x += (r.x + ox * .028 - p.x) * ner; p.z += (r.z + oz * .028 - p.z) * ner; }
        }
        for (let it = 0; it < 2; it++) for (let k = 1; k <= SEG; k++) { const a = P[k - 1], b = P[k]; let x = b.x, y = b.y, z = b.z, dx, dy, dz, L, t;
          if (!it) {
            dx = x - cx; dy = y - cy; dz = z - cz; L = sqrt(dx * dx + dy * dy + dz * dz); if (L < rSkalle) { t = (rSkalle - L) / (L || 1); x += dx * t; y += dy * t; z += dz * t; }
            if (fram) { // slingorna fram följer huvudet: aldrig framför ansiktet och aldrig in över kinden eller halsen
              t = (x - cx) * hfx + (y - cy) * hfy + (z - cz) * hfz - .058 * sc; if (t > 0) { x -= hfx * t; y -= hfy * t; z -= hfz * t; }
              t = .118 * sc - ((x - cx) * hsx + (y - cy) * hsy + (z - cz) * hsz) * l.fram; if (t > 0) { t *= l.fram; x += hsx * t; y += hsy * t; z += hsz * t; }
              t = (x - r.x) * ux + (y - r.y) * uy + (z - r.z) * uz + .62 * k * seg; if (t > 0) { t *= .5; x -= ux * t; y -= uy * t; z -= uz * t; } /* de lyfter aldrig som horn */ }
            if (k > 1) { // axlarna, bålen och halsen
              t = ((x - ax) * abx + (y - ay) * aby + (z - az) * abz) / ab2; t = t < 0 ? 0 : t > 1 ? 1 : t; dx = x - ax - abx * t; dy = y - ay - aby * t; dz = z - az - abz * t; L = sqrt(dx * dx + dy * dy + dz * dz); if (L < rAxel) { t = (rAxel - L) / (L || 1); x += dx * t; y += dy * t; z += dz * t; }
              t = ((x - ex) * efx + (y - ey) * efy + (z - ez) * efz) / ef2; t = t < 0 ? 0 : t > 1 ? 1 : t; dx = x - ex - efx * t; dy = y - ey - efy * t; dz = z - ez - efz * t; L = sqrt(dx * dx + dy * dy + dz * dz); if (L < rBal) { t = (rBal - L) / (L || 1); x += dx * t; y += dy * t; z += dz * t; }
              dx = x - nx; dy = y - ny; dz = z - nz; L = sqrt(dx * dx + dy * dy + dz * dz); if (L < rHals) { t = (rHals - L) / (L || 1); x += dx * t; y += dy * t; z += dz * t; }
              t = (x - nx) * fx + (y - ny) * fy + (z - nz) * fz - .040 * sc; if (t > 0 && !fram) { t *= .6; x -= fx * t; y -= fy * t; z -= fz * t; } } }
          dx = x - a.x; dy = y - a.y; dz = z - a.z; L = seg / (sqrt(dx * dx + dy * dy + dz * dz) || 1); b.x = a.x + dx * L; b.y = a.y + dy * L; b.z = a.z + dz * L; }
      }
    }
    this.nyHar = false; this.harForm(sc, dt, fart.length());
  }
  harForm(sc, dt, fart) {
    const { SEG: S, RAD: R, rows, hp, hn, gp, lb: b, ln: N3, lq: P3, form, locks, lockar } = this, H = this.bones[this.B.head].matrixWorld, hj = this.J.head, T1 = rows - 1; let w = 0;
    // kedjorna som mjuka kurvor
    for (let i = 0; i < locks.length; i++) { const P = locks[i].p; for (let r = 0; r < rows; r++) { const f = r / T1 * S, k = min(S - 1, Math.floor(f)), t = f - k, a = P[max(0, k - 1)], c = P[k], e = P[k + 1], g = P[min(S, k + 2)], tt = t * t, w0 = .5 * (-t + 2 * tt - tt * t), w1 = .5 * (2 - 5 * tt + 3 * tt * t), w2 = .5 * (t + 4 * tt - 3 * tt * t), w3 = .5 * (tt * t - tt), o = (i * rows + r) * 3; gp[o] = a.x * w0 + c.x * w1 + e.x * w2 + g.x * w3; gp[o + 1] = a.y * w0 + c.y * w1 + e.y * w2 + g.y * w3; gp[o + 2] = a.z * w0 + c.z * w1 + e.z * w2 + g.z * w3; } }
    this.vagF += dt * min(9, 1.1 + fart * 1.1); const vagF = this.vagF, systrar = this.vem === 'alma' || this.vem === 'luna', mjukTopp = systrar ? mix(.38, 1, ss(.4, 4, fart)) : 1; // vågen vandrar utåt i farten
    for (let li = 0; li < lockar.length; li++) { const l = lockar[li], R0 = rows * 3;
      let g0 = Math.floor(l.g), g1 = l.g > g0 ? g0 + 1 : g0, gf = l.g - g0, A0 = g0 * R0, A1 = g1 * R0;
      const luv = this.luv > 0 && l.g > 8.5 ? this.luv : 0, rt = t1.copy(l.r).add(t3.set(-l.r.x * .16 * luv, 0, .052 * luv)).sub(hj).applyMatrix4(H), ut = t2.copy(l.out).transformDirection(H), dx = rt.x - gp[A0] - (gp[A1] - gp[A0]) * gf, dy = rt.y - gp[A0 + 1] - (gp[A1 + 1] - gp[A0 + 1]) * gf, dz = rt.z - gp[A0 + 2] - (gp[A1 + 2] - gp[A0 + 2]) * gf; let nx = ut.x, ny = ut.y, nz = ut.z;
      for (let r = 0; r < rows; r++) { const f = r * l.lf, k = min(T1 - 1, Math.floor(f)), t = f - k, o = r * 3, q = k * 3, v = max(form[r].rotV, luv), gg = l.g + (l.gk - l.g) * form[r].kl; g0 = Math.floor(gg); g1 = gg > g0 ? g0 + 1 : g0; gf = gg - g0; A0 = g0 * R0; A1 = g1 * R0;
        for (let c = 0; c < 3; c++) { const a = gp[A0 + q + c] + (gp[A0 + q + 3 + c] - gp[A0 + q + c]) * t, e = gp[A1 + q + c] + (gp[A1 + q + 3 + c] - gp[A1 + q + c]) * t; b[o + c] = a + (e - a) * gf + (c === 0 ? dx : c === 1 ? dy : dz) * v; } }
      // utåtriktningen följer med längs kurvan, och vågen och den svängda toppen läggs på åt det hållet
      for (let r = 0; r < rows; r++) { const a = max(0, r - 1) * 3, e = min(T1, r + 1) * 3, o = r * 3, F = form[r]; let x = b[e] - b[a], y = b[e + 1] - b[a + 1], z = b[e + 2] - b[a + 2], L = 1 / (sqrt(x * x + y * y + z * z) || 1); x *= L; y *= L; z *= L; const dn = nx * x + ny * y + nz * z; nx -= x * dn; ny -= y * dn; nz -= z * dn; L = 1 / (sqrt(nx * nx + ny * ny + nz * nz) || 1); nx *= L; ny *= L; nz *= L; N3[o] = nx; N3[o + 1] = ny; N3[o + 2] = nz;
        const fi = F.u * this.krus - vagF * (systrar && l.stra ? 1.6 : 1) + l.fas, pl = this.hatten ? ss(-.06, .26, F.u) : 1 /* håret ligger platt under mössan */, un = pl * (l.lag * F.lag + l.vag * F.vag * (sin(fi) + .30) * (systrar && l.stra ? 1.13 : 1) + l.flip * F.flip * mjukTopp) * sc, us = l.vag * .55 * F.vag * sin(fi * .8 + 1.7) * sc, ub = l.rak ? 0 : -l.flip * .45 * F.upp * sc * mjukTopp, sx = y * nz - z * ny, sy = z * nx - x * nz, sz = x * ny - y * nx; P3[o] = b[o] + nx * un + sx * us + x * ub; P3[o + 1] = b[o + 1] + ny * un + sy * us + y * ub; P3[o + 2] = b[o + 2] + nz * un + sz * us + z * ub; }
      for (let r = 0; r < rows; r++) { const a = max(0, r - 1) * 3, e = min(T1, r + 1) * 3, o = r * 3, F = form[r]; let x = P3[e] - P3[a], y = P3[e + 1] - P3[a + 1], z = P3[e + 2] - P3[a + 2], L = 1 / (sqrt(x * x + y * y + z * z) || 1); x *= L; y *= L; z *= L; let mx = N3[o], my = N3[o + 1], mz = N3[o + 2]; const dn = mx * x + my * y + mz * z; mx -= x * dn; my -= y * dn; mz -= z * dn; L = 1 / (sqrt(mx * mx + my * my + mz * mz) || 1); mx *= L; my *= L; mz *= L; const sx = y * mz - z * my, sy = z * mx - x * mz, sz = x * my - y * mx, IN = this.luv > 0 && (l.g < 8.5 || l.r.z < .02) ? 1 - ss(.35, .85, this.luv) : 1 /* håret bak stoppas in i luvan */, W = l.w * F.w * sc * IN, D = l.d * F.d * sc * IN * (this.hatten ? mix(.45, 1, ss(0, .24, F.u)) : 1);
        for (let j = 0; j < R; j++) { const cs = RING[R].cs[j], sn = RING[R].sn[j], a1 = cs * D, b1 = sn * W, q = 1 / (sqrt(a1 * a1 + b1 * b1) || 1), u1 = cs * W, u2 = sn * D; hp[w] = P3[o] + sx * u1 + mx * u2; hp[w + 1] = P3[o + 1] + sy * u1 + my * u2; hp[w + 2] = P3[o + 2] + sz * u1 + mz * u2; hn[w] = (sx * a1 + mx * b1) * q; hn[w + 1] = (sy * a1 + my * b1) * q; hn[w + 2] = (sz * a1 + mz * b1) * q; w += 3; } } }
    this.hg.attributes.position.needsUpdate = this.hg.attributes.normal.needsUpdate = true; this.hattLage();
  }
  // s: { mark, vx (i färdriktningen), vy, max, dir, broms, glid, kryp, rutsch, jubel, lut, skala, vandMot, blick, volt, vind, titta }
  uppdatera(dt, s) {
    lanN = 0;
    this.t += dt; this.ihopkrupen = s.ihop; const A = this.A, fart = abs(s.vx), n = clamp(fart / s.max); this.storlek = this.grundskala * (s.skala || 1); let m, yaw = .62, snabb = 16, hjalte = 0;
    this.tidLand += dt; this.tidHopp += dt; this.tidLuft = s.mark ? 0 : this.tidLuft + dt;
    const dy = s.dyk;
    const normal = !s.skate && !this.skridskor && !s.pose && !s.rygg && !s.svim && !s.ihop && !dy && !s.simma && !s.akt && !s.kryp && !s.jubel && !s.hang && !s.rutsch && !s.glid;
    const motion = this.motion = motionStep(this.motion, s, dt, normal);
    const syster = this.vem === 'alma' || this.vem === 'luna';
    this.landBered = landingReadiness(this.landBered || 0, s, dt, normal);
    this.skateNu = s.skate ? { ...s.skate, dir: s.dir } : null; if (s.skate) { const K = s.skate; if (K.cykel) { m = trampa(this.t, K); yaw = PI / 2 - .12; } else if (A) { m = skata(this.t, K); yaw = .30; if (s.dir < 0) m = spegla(m); } else { this.sk = K.sparka ? ((this.sk || 0) + dt * 1.7) % 1 : max(0, (this.sk || 0) - dt * 4); m = sparka(this.t, K, clamp(this.sk * 1.6)); yaw = 1.22; } snabb = K.cykel ? 40 : 16; }
    else if (s.pose) { m = s.pose; snabb = s.snabb || 16; } // en färdig pose utifrån
    else if (s.rygg) { m = rygg(this.leg, this.t); yaw = 1.05; snabb = 18; }
    else if (s.svim) { m = svimma(this.t, s.svim, s.reser); yaw = 1.12; snabb = 16; }
    else if (s.ihop) { m = ihop(this.leg, this.t); yaw = 1.05; snabb = 40; }
    else if (dy) { const f = Math.hypot(s.vx, s.vy); this.dn = (this.dn ?? .3) + (ss(.6, 3.2, f) - (this.dn ?? .3)) * (1 - exp(-dt * 6)); this.ds = (this.ds || 0) + ((dy.vrid > 0 ? 1 : 0) - (this.ds || 0)) * (1 - exp(-dt * 18)); this.ph += dt * mix(.45, 1.15, clamp(f / 6)); m = dyk(A, this.ph, this.t, this.dn, this.ds); yaw = mix(.75, 1.32, this.dn); snabb = 18; }
    else if (s.simma) { this.ph += dt * (1.7 + fart * .22); m = s.skum ? skumma(A, this.ph, this.t, n) : simma(A, this.ph, this.t); yaw = 1.05; snabb = 14; }
    else if (s.akt === 'kast') { m = kasta(); yaw = 1; snabb = 30; }
    else if (s.akt && s.mark) { if (s.akt === 'boll') { m = kicka(s.bk, s.typ, this.t); snabb = 34; } else if (s.akt === 'sang') { m = sjung(this.t, s.munK); snabb = 9; } else if (s.akt === 'fred') { m = fred(this.t); yaw = .1; snabb = 15; } else if (s.akt === 'vingla') { m = vingla(this.t, s.kant); yaw = 1.05; snabb = 20; } else { m = dans(A, s.dT, s.sn); snabb = 20; } }
    else if (s.kryp) { this.ph += dt * fart / 1.15; m = krypa(this.leg, this.ph); yaw = 1.25; }
    else if (s.jubel) { m = jubel(A, this.t); yaw = .25; }
    else if (s.hang === 'kant') { m = kanthang(s.arm || 0, this.t); yaw = 1.18; snabb = 26; }
    else if (s.hang) { m = hanga(this.A, s.arm || 0, s.hang === 'ring', this.t); yaw = 1.05; snabb = 20; }
    else if (s.rutsch) { m = s.grensle ? grensla(this.leg, this.t, this.A ? 0 : 2) : s.aker ? aka(this.leg, this.t, this.A ? 0 : 2) : sitta(this.leg); yaw = s.grensle ? 1.36 : s.aker ? 1.02 : 1.15; snabb = 12; }
    else if (s.glid) { m = glida(this.t); yaw = .95; }
    else if (!s.mark) {
      m = luft(A, s.vy, n, this.tidLuft);
      // Let either running foot initiate the jump. Keep the chosen side until landing.
      if (motion.launch) this.airMirror = n > .25 && (this.cur[ix.fLz]-this.cur[ix.fRz])*(m[ix.fLz]-m[ix.fRz]) < 0;
      else if (this.tidLuft <= dt*1.5) this.airMirror = false;
      if (normal && this.airMirror) m = spegla(m);
      if (syster && normal && !s.hand && !s.hander && !s.tryckt && !s.volt && !s.skadad) personligLuft(A,m,s.vy,this.landBered);
      if (this.landBered > .005) landningsbered(m, n, this.landBered);
      yaw = 1; snabb = this.tidHopp < .16 ? mix(18,26,ss(.04,.12,this.tidHopp)) : 11;
    }
    else if (s.broms) { m = BROMSA; yaw = 1.15; snabb = 24; this.ph = .1; }
    else if (this.skridskor && n > .06) { const g = ss(.1, .9, n); this.ph += dt * mix(.75, 1.25, g); m = skrida(A, this.ph, g); if (n < .24) { const v = vila(A, this.t), u = ss(.06, .24, n); for (let i = 0; i < N; i++) m[i] = mix(v[i], m[i], u); } yaw = mix(.85, 1.12, g); snabb = 15; } // skridskor: banan sätter skridskor på flickan när hon står på is
    else if (n > .04) { const g = ss(.1, .95, n); if ((motion.land || this.tidLand <= dt * 1.5) && n > .45) this.ph = landingPhase(this.ph, this.cur[ix.fLz], this.cur[ix.fRz]); /* landar i farten: foten som sätts i är redan nästa steg */ const full = ss(.55, 1, n), a = normal ? motion.acc : (s.vx - this.fvx) / max(dt,.004); this.ph += dt * (fart + (s.yta === 'is' && a > 1.5 ? 3.2 : 0) /* på is snurrar fötterna innan de får fäste */) / mix(mix(1.5, A ? 2.75 : 3.15, g), this.leg * 4.22 * (1 + (KLIV(A) - 1) * full), ss(.35, .85, g)); /* 4,22 = fotens väg i marken genom STOD i poser.js */ m = stil(A, spring(A, this.ph, g), this.ph, full, clamp((fart / s.max - 1) / .22));
      { /* sätter av, stannar och vänder */ this.vandT = motion.turn; const st = this.varB = (this.varB || 0) + ((a > 6 && n < .85 ? 1 : 0) - (this.varB || 0)) * (1 - exp(-dt * 16)), br = this.hejd = (this.hejd || 0) + ((a < -14 ? 1 : 0) - (this.hejd || 0)) * (1 - exp(-dt * 15)); const tr = min(1, st * .8 + ss(0, .16, this.vandT) * .6); if (tr > .02) avstamp(m, tr); if (br > .02) hejda(m, br * ss(.04, .25, n)); const Y = this.yk ||= [0, 0, 0, 0]; let nagot = abs(s.lut || 0) > .06; for (let i = 0; i < 4; i++) { Y[i] += ((s.yta === YTOR[i] ? 1 : 0) - Y[i]) * (1 - exp(-dt * 7)); if (Y[i] > .02) nagot = true; } if (nagot) terrang(m, Y, clamp(s.lut || 0, -.8, .8), n, this.t, this.ph); } if (n < .22) { const v = vila(A, this.t), u = ss(.04, .22, n); for (let i = 0; i < N; i++) m[i] = mix(v[i], m[i], u); } yaw = mix(.62,mix(.85,1.16,g),ss(.04,.22,n)); snabb = mix(30, 46, g);
      if (syster && normal && !s.hand && !s.hander && !s.tryckt && !s.skadad && !s.yta && abs(s.lut || 0)<.1) personligLop(A,m,this.ph,n);
      if (normal && !s.hand && s.vandMot == null && motion.turning > 0) {
        const k = motion.turning * ss(.04,.25,n);
        // Hips initiate the turn; chest and shoulders follow with a small counter-rotation.
        m[ix.hw] += .10*k; m[ix.cw] -= .16*k; m[ix.cr] += .06*k;
      }
      // A cheer during locomotion is additive and never replaces the gait or arm swing.
      if (s.heja > 0 && !s.hand && !s.tryckt) m[ix.hdp] += .11 * ss(0, .15, s.heja) * (1 - ss(.65, .9, s.heja));
    }
    else if (s.heja > 0 && !s.hand && s.mark && !s.tryckt) { m = jubel(A, this.t); yaw = .25; } // heja med hela kroppen bara när hon verkligen står still
    else { this.tv = (this.tv || 0) + dt; m = vila(A, this.t, this.tv); if (syster && normal && !s.hand && !s.hander && !s.skadad && !s.tryckt && s.vandMot == null) personligVila(A,m,this.t,this.tv); if (s.dir < 0) m = spegla(m); yaw = .62; hjalte = 1; }
    if (s.mark && this.tidLand < .34 && !s.rutsch && !s.kryp && !s.simma && !s.skate) { /* ner fort, hålls kvar 0,08–0,16 s efter hur hårt det var, och upp igen */ const kvar = .04 + .08 + .08 * this.landK, vikt = ss(0, .04, this.tidLand) * (1 - ss(kvar, kvar + .12, this.tidLand)) * this.landK * (1 - (.62 + .24 * ss(.5, .9, n)) * n); /* i farten rullar hon vidare i stället för att sätta sig */ if (normal && n > .25 && !s.tryckt) {
      const b = this.landPose ||= pose();
      for (let i=0;i<N;i++) b[i]=mix(m[i],HUKAD[i],vikt*(i >= ix.aLx ? .20 : 1));
      m=b; // legs absorb impact, arms continue the running rhythm
    } else m = this.mot(m, vikt); snabb = 34; }
    if (s.tryckt) { m = this.mot(m, min(1, .25 + s.tryckt * .85)); snabb = 60; } // laddar i studsen: knäna viks ihop
    if (this.ansats) { const T = this.tidHopp, k = 1 - ss(.045, .115, T); if (k <= 0 || s.mark) this.ansats = 0; else { this.ansY += s.vy * dt; m = this.mot(m, .85 * k); snabb = 60; } }
    if (s.orka !== undefined && !s.ihop && !s.svim && !s.skate && !s.dyk && !s.simma && !s.kryp && !s.rutsch) m = this.hallning(m, s.orka, dt, n);
    if (this.tungT > 0) { this.tungT -= dt; m = this.mot(m, .6); snabb = max(snabb, 30); }
    const c = this.cur, e = 1 - exp(-dt * snabb); const footE = this.landBered > .005 ? 1 - exp(-dt * mix(snabb, max(snabb,25), this.landBered)) : e; for (let i = 0; i < N; i++) c[i] += (m[i] - c[i]) * (i >= ix.fLx && i <= ix.kR ? footE : e);
    this.yaw += ((s.vandMot ?? s.dir * yaw) - this.yaw) * (1 - exp(-dt * 13));
    // töj och tryck ihop, med bevarad volym
    this.sqv += (-this.sq * 520 - this.sqv * 24) * dt; this.sq += this.sqv * dt; const sy = 1 + (s.mark || dy ? 0 : clamp(abs(s.vy) / 16 * .13, 0, .125)) + this.sq, sx = 1 / sqrt(sy);
    // luta in i farten, luta bak när hon bromsar
    const acc = clamp((normal ? motion.acc : (s.vx-this.fvx)/max(dt,.004)) / 60, -1, 1), mal = s.mark && !s.kryp && !s.rutsch && !s.skate ? s.broms ? -.17 : acc * .26 - (s.lut || 0) * .35 : 0; this.dirF = s.dir; this.fvx = s.vx; /* glad när det går fort en stund */ this.gladF = s.mark && n > .85 && !s.svim ? (this.gladF || 0) + dt : max(0, min(this.gladF || 0, 1.4) - dt * 1.5); this.lutv += ((mal - this.lut) * 160 - this.lutv * 20) * dt; this.lut += this.lutv * dt;
    const R = this.root.makeRotationY(this.yaw), hh = this.D.hipY; R.multiply(m1.makeRotationX(this.lut)); if (s.volt) R.multiply(m1.makeTranslation(0, hh, 0)).multiply(m2.makeRotationX(s.volt)).multiply(m1.makeTranslation(0, -hh, 0));
    this.dl = (this.dl || 0) + ((dy ? dy.lutar : 0) - (this.dl || 0)) * (1 - exp(-dt * 14)); if (dy || abs(this.dl) > .02) R.multiply(m1.makeTranslation(0, hh, 0)).multiply(m2.makeRotationX(-this.dl)).multiply(m1.makeRotationZ(dy?.vrid || 0)).multiply(m1.makeTranslation(0, -hh, 0));
    // svimmar: hela hon tippar bakåt över hälarna och lägger sig på rygg, med en liten mjuk studs när hon når marken
    this.fall = (this.fall || 0) + ((s.svim ? s.reser ? ss(.42, .95, s.svim) : ss(.46, .80, s.svim) : 0) - (this.fall || 0)) * (1 - exp(-dt * 22)); if (this.fall > .003) { const q = this.fall, st = s.svim > .8 ? sin(clamp((s.svim - .8) / .2) * PI) * .05 : 0; R.multiply(m1.makeTranslation(0, .125 * q + st, hh * .42 * q)).multiply(m2.makeRotationX(-PI / 2 * q)); }
    if (s.rulla) R.multiply(m1.makeRotationY(s.rulla)); /* runt sin egen längdaxel: på mage i ett fall */
    R.scale(t1.set(sx, sy * (1 + .010 * this.and), sx).multiplyScalar(this.storlek)); if (s.skate) { const p = .75; R.premultiply(m1.makeTranslation(0, .12 - p, 0)).premultiply(m2.makeRotationZ(s.skate.roll)).premultiply(m1.makeTranslation(0, p, 0)); } if (s.kast) R.premultiply(m1.makeRotationX(s.kast)); /* målvakten kastar sig åt sidan */ m1.makeTranslation(this.pos.x, this.pos.y + (this.sula || 0) * this.storlek - (this.ansats ? max(0, this.ansY) * (1 - ss(.02, .115, this.tidHopp)) : 0), this.pos.z); /* hög sula lyfter henne */ R.premultiply(m1);
    this.vel.subVectors(this.pos, this.last).divideScalar(max(dt, .004)); if (this.vel.length() > 40) this.vel.setScalar(0); this.last.copy(this.pos);
    this.andas(dt, s, n); this.fr = (this.fr || 0) + ((s.akt === 'fred' && s.mark ? 1 : 0) - (this.fr || 0)) * (1 - exp(-dt * 13)); this.stall(c, dt, s); this.ansikte(dt, s); this.bones.forEach((b, i) => b.matrixWorld.compose(this.P[i], this.Q[i], ETT).premultiply(R)); if (!this.A && this.vem === 'luna') this.luvSteg(dt, s); this.vi = mix(this.vi ?? 1.4, hjalte ? (s.dir < 0 ? -1 : 1) * (19 + 6 * sin(this.t * 1.3)) : 1.4, 1 - exp(-dt * (hjalte ? 2.2 : 8))); if (!hjalte) this.tv = 0; /* vinden tar i när de står i hjälteposen */ if (!this.kort) this.harSteg(min(dt, .04), s.vind ?? this.vi);
  }
  // andningen: lungan fylls snabbt, töms långsamt och vilar lite. Pulsen stiger när de springer och hoppar, så att de flåsar en stund efteråt och sedan lugnar sig
  /** Peace-tecknets två fingrar: gömda mitt i huvudet, och skjuts fram ur handen när fr växer från 0 till 1 */
  fredsHand(E, q, n) {
    const { P, Q, B, J, D, fr } = this, p = P[n('lid')]; if (!(fr > .3)) { p.set(-q * .03, .20, -.02).applyQuaternion(Q[B.head]).add(P[B.head]); Q[n('lid')].copy(Q[B.head]); return; }
    const u = (ss(.3, .95, fr) - 1) * .095; p.subVectors(J['lid' + E], J['hand' + E]); p.x += q * sin(D.A) * u; p.y -= cos(D.A) * u; p.applyQuaternion(Q[n('hand')]).add(P[n('hand')]); Q[n('lid')].copy(Q[n('hand')]);
  }
  andas(dt, s, n) {
    const vatten = s.simma || s.dyk, mal = max(s.mark ? (n > .25 ? .30 + .70 * n : 0) : .9, (s.orka ?? 0) < 0 ? -.62 * s.orka : 0) /* på låg kraft flåsar de också i vila */; this.puls += (mal - this.puls) * (1 - exp(-dt / (mal > this.puls ? 4.5 : 5.5))); const p = this.puls, A = this.A;
    this.lf += dt * (vatten ? .1 : mix(A ? .31 : .27, A ? 1.45 : 1.25, p)); if (this.lf >= 1) { this.lf %= 1; const r = Math.random(); this.ld = p < .25 && r < .17 ? 1.65 : .88 + .24 * r; } /* ibland en djup suck */
    const f = this.lf, vila = .14 * (1 - p), ner = 1 - vila, l = f < .40 ? ss(0, .40, f) : 1 - ss(.42, ner, f), stark = mix(1, 1.35, p) * (s.mark ? 1 - .45 * n : .5) * this.ld;
    this.luft = vatten ? .8 : l * stark; this.and += (this.luft - this.and) * (1 - exp(-dt * 26)); this.uAnd.value = this.and;
    const ut = f > .42 ? sin(clamp((f - .42) / (ner - .42)) * PI) : 0, m = s.akt === 'sang' ? .95 * (s.munK || 0) : vatten || s.ihop ? 0 : mix(.20 * ut * this.ld, .55 + .40 * ut, ss(.25, .60, p)) * (s.jubel ? .4 : 1); this.mAnd += (m - this.mAnd) * (1 - exp(-dt * 14)); // läpparna: på glänt när de andas ut, öppna när de flåsar
  }
  // mellan en pose och hukandet, i en egen lista så att poserna själva inte ändras
  // kraften syns i kroppen: rak rygg och pigga steg med full kraft, hängande axlar och huvud på rött. orka: −1 slut, 0 som vanligt, 1 full
  hallning(m, mal, dt, n) { this.ork = (this.ork ?? mal) + (mal - (this.ork ?? mal)) * (1 - exp(-dt * 3)); const o = this.ork; if (abs(o) < .02) return m; const b = this.hb ||= pose(), l = max(0, -o), h = max(0, o); for (let i = 0; i < N; i++) b[i] = m[i]; b[ix.sp] += .12 * l - .015 * h; b[ix.cp] += .26 * l - .07 * h; b[ix.hdp] += .24 * l - .03 * h; b[ix.hy] += -.03 * l; b[ix.hy] += .014 * h * n * sin(this.ph * PI * 4); for (const q of ['aLy', 'aRy']) b[ix[q]] -= .12 * l; for (const q of ['aLz', 'aRz']) b[ix[q]] *= 1 - .35 * l + .10 * h; return b; }
  mot(m, k) { const b = this.mb ||= pose(); for (let i = 0; i < N; i++) b[i] = mix(m[i], HUKAD[i], k); return b; }
  // mark: hoppet börjar på marken. Då står fötterna kvar ett ögonblick medan knäna böjs och kroppen sträcks ut, fast hoppet redan har börjat
  hopp(mark) { this.tidHopp = 0; this.sq = -.16; this.sqv = 6.8; this.ansats = mark ? 1 : 0; this.ansY = 0; }
  // trycket kom fel: för tidigt lutar hon framåt och trycks ihop, för sent sjunker hon ner i knäna
  fel(tidigt) { if (tidigt) { this.lutv += 7; this.sq = -.14; this.sqv = -1.2; } else this.tungT = .22; }
  landa(v) { this.tidLand = 0; this.landK = clamp((v - 4.5) / 9.5, .04, 1); this.sq = 0; this.sqv = -3.4 * clamp(v / 15, .25, 1) - .6; }
  tryckt(v) { this.sq = -.03; this.sqv = -4.2 * clamp(v / 14, .4, 1.25); }
  studs(k = 1) { this.tidHopp = 0; this.sq = -.2 * k; this.sqv = 9 * k; }
  stall(c, dt, s) {
    const { P, Q, B, J, D } = this, g = k => c[ix[k]], Lg = this.leg, rel = (b, p) => P[B[b]].subVectors(J[b], J[p]).applyQuaternion(Q[B[p]]).add(P[B[p]]), rot = (b, p, x, y, z) => Q[B[b]].copy(Q[B[p]]).multiply(q1.setFromEuler(eu.set(x, y, z)));
    P[B.hips].set(J.hips.x + g('hx'), J.hips.y + g('hy'), J.hips.z + g('hz')); Q[B.hips].setFromEuler(eu.set(g('hp'), g('hw'), g('hr')));
    rel('spine', 'hips'); rot('spine', 'hips', g('sp'), g('sw'), g('sr')); rel('chest', 'spine'); const an = this.and; rot('chest', 'spine', g('cp') - .070 * an, g('cw'), g('cr')); P[B.chest].y += .009 * an;
    const cam = this.cam = s.kryp ? 0 : (s.titta ?? .35), hy = clamp(-this.yaw * cam, -.75, .75) - g('hw') - g('sw') - g('cw') + g('hdw') + this.look[0] * .35, hp = g('hdp') - (g('hp') + g('sp') + g('cp') - .070 * an) * .88 - .045 * an + this.look[1] * .3;
    rel('neck', 'chest'); rot('neck', 'chest', hp * .4 + g('nk'), hy * .4, g('hdr') * .3); rel('head', 'neck'); rot('head', 'neck', hp * .6, hy * .6, g('hdr') * .7);
    for (const E of ['L', 'R']) {
      const q = E === 'L' ? 1 : -1, f = 'f' + E, a = 'a' + E, el = 'e' + E, n = k => B[k + E];
      // ben
      const h = rel('thigh' + E, 'hips'), fp = g(f + 'p'), fy = g(f + 'y'), mal = L_(J['foot' + E].x + g(f + 'x'), D.footY + fy * Lg + (fp > 0 && fy < .12 ? sin(min(fp, 1.3)) * .07 : 0), J['foot' + E].z + g(f + 'z') * Lg);
      this.ik(h, mal, D.thigh, D.shin, L_(g('k' + E), .15, 1).applyQuaternion(q1.setFromEuler(eu.set(g('hp') * .5, g('hw'), 0))), n('thigh'), n('shin'), n('foot'), L_(0, -1, 0), L_(0, 0, 1)); Q[n('foot')].setFromEuler(eu.set(fp, q * .10 + g('k' + E) * .4, 0)); rel('toe' + E, 'foot' + E); rot('toe' + E, 'foot' + E, g(f + 't'), 0, 0);
      // armar
      const ax = rel('arm' + E, 'chest').add(t1.set(q * .008 * an, .027 * an, -.004 * an).applyQuaternion(Q[B.chest])), hd = L_(g(a + 'x'), g(a + 'y'), g(a + 'z')).multiplyScalar(this.arm).applyQuaternion(Q[B.chest]).add(ax); if (s.hand && s.hand.sida === E && s.hand.k > .01) { const h = s.hand, p = L_().copy(h.p).applyMatrix4(m1.copy(this.root).invert()); if (h.peka) p.sub(ax).normalize().multiplyScalar(this.arm * .97).add(ax); hd.lerp(p, h.k); } if (s.greppa?.k > .01) { /* båda händerna runt en boll */ const h = s.greppa; hd.lerp(L_().copy(h.p).applyMatrix4(m1.copy(this.root).invert()).add(t3.set(q * h.b, -.05, .035)).sub(t2.copy(hd).sub(ax).normalize().multiplyScalar(.02)), h.k); } const kt = s.kant?.k > .01 ? s.kant : null; if (kt) /* handen ligger kvar på kanten, var kroppen än är */ hd.lerp(L_().copy(kt[E]).applyMatrix4(m1.copy(this.root).invert()), kt.k); const ep = L_(g(el + 'x'), g(el + 'y'), g(el + 'z')).applyQuaternion(Q[B.chest]); const om = s.hander?.[E]; if (om?.k > .01) { /* handen på någon annans kropp (src/kram.js) */ const b = om.vem.bones[om.vem.B[om.ben]].matrixWorld; m1.copy(this.root).invert(); hd.lerp(L_(...om.o).applyMatrix4(b).applyMatrix4(m1), om.k); ep.normalize().lerp(L_(...om.pol).transformDirection(m1), om.k); } const vz = r => q1.setFromAxisAngle(t3.set(0, 0, 1), r);
      this.ik(ax, hd, D.up, D.fo, ep, n('arm'), n('fore'), n('hand'), L_(q * sin(D.A), -cos(D.A), 0), L_(0, 0, -1)); Q[n('hand')].copy(Q[n('fore')]).multiply(vz(-q * (.12 + g('w' + E)))); if (s.hand?.highfive && s.hand.sida === E && s.hand.k > .01) { const inv=m1.copy(this.root).invert(), up=L_(0,1,0).transformDirection(inv), pal=L_().copy(s.hand.normal).transformDirection(inv), qh=q2.identity(); rikta(qh,L_(q*sin(D.A),-cos(D.A),0),L_(0,0,-1),up,pal); Q[n('hand')].slerp(qh,s.hand.k); } if (kt) { /* handflatan ner och fingrarna in över kanten */ const om = m1.copy(this.root).invert(), in_ = L_(kt.d, -.12, 0).transformDirection(om), qh = q2.identity(); rikta(qh, L_(q * sin(D.A), -cos(D.A), 0), L_(0, 0, -1), in_, L_(0, 0, -q * kt.d).transformDirection(om)); Q[n('hand')].slerp(qh, kt.k); } if (om?.k > .01) { const b = om.vem.bones[om.vem.B[om.ben]].matrixWorld, till = m2.copy(this.root).invert().multiply(b), fi = L_(...om.f).transformDirection(till), ny = L_(...om.n).transformDirection(till), qh = q2.identity(), pi = L_().crossVectors(fi, ny).multiplyScalar(q); rikta(qh, L_(q * sin(D.A), -cos(D.A), 0), L_(0, 0, -1), fi, pi); Q[n('hand')].slerp(qh, om.k); } if (this.fr > .01) { /* handflatan framåt och fingrarna upp */ const fi = L_(q * .30, 1, .06).normalize(), qh = q2.identity(); rikta(qh, L_(q * sin(D.A), -cos(D.A), 0), L_(0, 0, -1), fi, L_().crossVectors(fi, L_(0, 0, 1)).multiplyScalar(q)); Q[n('hand')].slerp(qh, this.fr); } rel('fing' + E, 'hand' + E); Q[n('fing')].copy(Q[n('hand')]).multiply(vz(-q * g('cu' + E) * (s.hand?.highfive && s.hand.sida === E ? 1-s.hand.k : 1)));
      for (const e of ['eye', 'lid', 'brow']) { rel(e + E, 'head'); Q[n(e)].copy(Q[B.head]); } if (this.vem === 'alma') this.fredsHand(E, q, n);
    }
    // tygets fåll och luvan: fjädrar som släpar efter rörelsen
    const v = t1.copy(this.vel).applyAxisAngle(t2.set(0, 1, 0), -this.yaw), vf = clamp(v.z / 8, -1.2, 1.2), vu = clamp(v.y / 9, -1.3, 1.3), fl = sin(this.t * 19) * .05 * abs(vf) + sin(this.t * 27) * .04 * abs(vu), ned = max(0, -vu);
    const mal = [-vf * .10 + ned * .34 + fl, vf * .30 + ned * .40 + fl + g('hp') * .12, ned * .36 + fl, ned * .36 - fl], he = this.hem; for (let i = 0; i < 4; i++) { this.hemV[i] += ((mal[i] - he[i]) * 260 - this.hemV[i] * 15) * dt; he[i] = clamp(he[i] + this.hemV[i] * dt, -.04, .7); }
    [['hemF', -he[0], 0], ['hemB', he[1], 0], ['hemL', 0, he[2]], ['hemR', 0, -he[3]]].forEach(([b, x, z]) => { rel(b, 'spine'); Q[B[b]].copy(Q[B.spine]).slerp(Q[B.hips], .55).multiply(q1.setFromEuler(eu.set(x, 0, z))); });
    this.hodV += ((-vu * .45 + fl * 2 - this.hod) * 240 - this.hodV * 13) * dt; this.hod = clamp(this.hod + this.hodV * dt, -.2, .6); rel('hood', 'chest'); rot('hood', 'chest', this.hod, 0, 0);
  }
  ik(a, b, l1, l2, pole, n1, n2, n3, d0, p0) {
    const { P, Q } = this, d = L_().subVectors(b, a), L = clamp(d.length(), abs(l1 - l2) + .02, (l1 + l2) * .997); d.normalize();
    const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = sqrt(max(0, l1 * l1 - x * x)), p = L_().copy(pole).addScaledVector(d, -pole.dot(d)).normalize(), k = L_().copy(a).addScaledVector(d, x).addScaledVector(p, h), e = L_().copy(a).addScaledVector(d, L);
    rikta(Q[n1], d0, p0, L_().subVectors(k, a), p); rikta(Q[n2], d0, p0, L_().subVectors(e, k), p); P[n2].copy(k); P[n3].copy(e);
  }
  ansikte(dt, s) {
    const syster = this.vem === 'alma' || this.vem === 'luna';
    if (s.mark && this.varMark === false) this.blink = min(this.blink, .16 + Math.random() * .5); this.varMark = !!s.mark; // blinka efter landningen
    this.stilla = s.mark && abs(s.vx) < .3 ? (this.stilla || 0) + dt : 0;
    this.blink -= dt; if (this.blink < 0) this.blink = Math.random() < .18 ? .34 : 1.3 + Math.random() * 2.6; this.bl = syster ? blinkForm(this.blink, this.A) : this.blink < .16 ? sin(this.blink / .16 * PI) : 0;
    // båda ler med stängd mun och ler mer när de hoppar och firar. Det som lever är blicken, blinkningarna och en liten rörelse i brynen
    let blick = s.blick; if (this.stilla > 3 && !blick) { const c = (this.stilla - 3) % 6; if (c > 2.6 && c < 4.6) blick = [c < 3.6 ? .5 : -.5, .05]; }
    // små ögonkast: blicken vilar en stund och flyttar sig sedan, så att den aldrig stirrar
    if ((this.kastT = (this.kastT ?? 1) - dt) < 0) { this.kastT = .7 + Math.random() * 1.9; const r = Math.random; this.kast = r() < .35 ? [0, 0] : [(r() - .5) * .16, (r() - .45) * .10]; } this.kx = (this.kx || 0) + ((this.kast?.[0] || 0) - (this.kx || 0)) * (1 - exp(-dt * 22)); this.ky = (this.ky || 0) + ((this.kast?.[1] || 0) - (this.ky || 0)) * (1 - exp(-dt * 22));
    const focus = syster && !blick ? (s.siktblick ? 1 : landningsblick(s)) : 0, e = 1 - exp(-dt * 9), lo = blick || s.siktblick || (syster ? naturligBlick(s,this.A,this.nBlick ||= [0,0]) : [0,0]), M = MINER[s.min] || LUGN, br = M[0] + (syster && M === LUGN && !s.mark && !s.svim && !s.hang && !s.rygg ? clamp((s.vy || 0)/18,-.08,.12) : 0), em = 1 - exp(-dt * (M === LUGN ? 11 : 20)), el = e * (arLugn() ? .3 : mix(.6,.9,focus)) /* lugna effekter: blicken flyttar sig hälften så fort */, lid = s.ihop || s.svim > (s.reser ? .7 : .42) ? 1.0 : s.svim ? 1.45 : s.skadad ? .7 : 2.1;
    { const v = this.mn ||= [1, 1, 1, 0]; for (let i = 0; i < 4; i++) v[i] += (M[i + 1] - v[i]) * em; } this.brow += (br - this.brow) * em; this.lid += (lid - this.lid) * e; this.le = (this.le ?? 1) + ((s.jubel || s.glad || (s.heja > 0 && !s.skadad && !s.svim && s.min !== 'radd') || s.min === 'glad' || !s.mark && s.vy > 1 && M === LUGN ? 1.7 : this.gladF > .7 && M === LUGN && (s.orka ?? 0) > -.4 ? 1.42 : 1 + (syster && s.mark && !s.svim && !s.skadad && (M === LUGN || s.min === 'forundran') ? .46 * clamp(s.socialSmile || 0) : 0)) - (this.le ?? 1)) * e; /* större leende i hopp och fest */ { const u = (this.le - 1) / .7; this.uMun.value.set(this.mn[1] + u * .25, this.vem === 'alma' ? .72 * ss(.25, .9, u) : 0 /* Alma ler med tänderna när hon är riktigt glad */, this.mn[2] + u * .12, max(this.mAnd, this.mn[3])); } this.look[0] += (lo[0] - this.look[0]) * el; this.look[1] += (lo[1] - this.look[1]) * el;
    const vrid = clamp(this.look[0] * .5 - this.yaw * (1 - (this.cam ?? 0)) * .07 + this.kx * (1-.75*focus), -.28, .28), glad = clamp((this.le - 1) / .7), oppen = clamp(this.lid / 1.9, .35, 1) * (1 - .20 * glad) * this.mn[0]; /* ögonen ler med */ this.bu = (this.bu || 0) + ((s.blund || 0) - (this.bu || 0)) * (1 - exp(-dt * 7)); /* blundar i kramen */ this.uOga.value.set(sin(vrid) * .042, (-sin(this.look[1] * .35) - this.ky * (1-.75*focus)) * .042, oppen * (1 - max(this.bl, this.bu)), this.brow - .4);
  }
  syns(v) { this.mesh.visible = v; if (this.hm) this.hm.visible = v; if (this.hatten) this.hatten.visible = v; if (this.lm) this.lm.visible = v && this.luv > .03; }
  /** Köpta kläder: ett plagg per sort eller null för hennes egna (src/klader.js). Formerna kommer från src/kladform.js. */
  kla({ huvud, troja, byxor, skor }) {
    const F = this.uKF.value, c = new T.Color(), satt = (i, f) => { c.set(f); F[i].set(c.r, c.g, c.b); };
    this.uK0.value.set(troja?.m || 0, troja?.s || 0, troja?.krage || 0, troja?.kort || 0); if (troja) { satt(0, troja.a); satt(1, troja.b); } this.uK1.value.set(byxor?.m || 0, byxor?.rem || 0, byxor?.form === 'lang' || byxor?.form === 'mjuk' ? 1 : 0, 0); if (byxor) { satt(2, byxor.a); satt(3, byxor.b); } { const s = skor || EGNA_SKOR[this.vem] || EGNA_SKOR.alma; this.uK2.value.set(!skor ? 4 : skor.form === 'mocka' ? 3 : skor.id.startsWith('fotboll') ? 2 : 1, 0, 0, 0); satt(4, s.a); satt(5, s.b); satt(6, s.c); }
    const g = kladNat(this.d, this.vem, { troja: troja?.form, byxor: byxor?.form, skor: skor?.form }); if (g !== this.mesh.geometry) { this.mesh.geometry = g; skuggLod(this.mesh, .018); } this.sula = skor?.form === 'hog' ? .034 : 0;
    const id = huvud?.nyckel || ''; if (id === this.hattId) return; this.hattId = id; if (this.hatten) { this.hatten.removeFromParent(); this.hatten.geometry.dispose(); this.hatten = null; } this.uMoss.value = huvud && !huvud.oron ? 1 : 0; if (huvud) { this.hatten = hatt(huvud); this.hatten.visible = this.mesh.visible; (this.mesh.parent || this.scen).add(this.hatten); this.hattLage(); }
  }
  /** Luvan: uppe på vissa banor (s.luva) och när hon sprungit riktigt fort en stund. Inte med mössa, keps eller t-shirt */
  luvSteg(dt, s) {
    const fort = abs(s.vx) > s.max * LUV.fart, lugn = abs(s.vx) < s.max * .75; this.luvT = fort ? min(LUV.efter, (this.luvT || 0) + dt) : lugn ? max(0, (this.luvT || 0) - dt) : this.luvT || 0; if (this.luvT >= LUV.efter) this.luvK = LUV.kvar; else if (lugn) this.luvK = max(0, (this.luvK || 0) - dt);
    const upp = !this.hattId && !(this.uK0.value.x > .5 && this.uK0.value.w > .5) && !s.simma && !s.dyk && (s.luva || this.luvK > 0), k0 = this.luv ?? (s.luva && upp ? 1 : 0); this.luv = clamp(k0 + (upp ? dt / .26 : -dt / .40)); const u = ss(0, 1, this.luv);
    if (u <= .001) { if (this.lm) this.lm.visible = false; return; }
    if (!this.lm) { const o = this.lm = new T.Mesh(luvNat(this.d.hy), this.mesh.material); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.matrixAutoUpdate = o.matrixWorldAutoUpdate = false; (this.mesh.parent || this.scen).add(o); }
    this.lm.visible = this.mesh.visible; const j = this.J.head, M = this.lm.matrix; M.copy(this.bones[this.B.head].matrixWorld); if (u < .999) { const p = .055; M.multiply(HL.makeTranslation(0, p - .10, -.10)).multiply(HL.makeRotationX(-1.75 * (1 - u))).multiply(HL.makeScale(mix(.80, 1, u), mix(.45, 1, u), mix(.70, 1, u))).multiply(HL.makeTranslation(0, .10 - p, .10)); } M.multiply(HL.makeTranslation(-j.x, -j.y, -j.z)); this.lm.matrixWorld.copy(M);
    this.bones[this.B.hood].matrixWorld.scale(t1.setScalar(1 - .45 * u)); // den nedfällda luvan töms
  }
  hattLage() { const h = this.hatten; if (!h) return; const j = this.J.head; h.matrix.copy(this.bones[this.B.head].matrixWorld).multiply(HL.makeTranslation(-j.x, this.d.hy - j.y, -j.z)); h.matrixWorld.copy(h.matrix); if (this.uMoss.value) { this.uMH.value.copy(h.matrix); this.uMI.value.copy(h.matrix).invert(); } }
}
