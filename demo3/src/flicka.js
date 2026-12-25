import * as T from 'three'; import { figurMaterial } from './figurmaterial.js'; import { skuggLod } from './skugglod.js'; import { trampa, skata, sparka, N, ix, clamp, mix, ss, pose, vila, spegla, spring, luft, sitta, krypa, glida, jubel, BROMSA, HUKAD, simma, dyk, kicka, sjung, vingla, kasta, dans, aka, hanga, ihop, rygg } from './poser.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), { sin, cos, PI, max, min, abs, exp, sqrt } = Math, TAU = PI * 2;
const t1 = V(), t2 = V(), t3 = V(), m1 = new T.Matrix4(), m2 = new T.Matrix4(), q1 = new T.Quaternion(), eu = new T.Euler(0, 0, 0, 'YXZ'), ETT = V(1, 1, 1);
const bas = (m, d, p) => { t1.copy(d).normalize(); t2.copy(p).addScaledVector(t1, -p.dot(t1)).normalize(); t3.crossVectors(t1, t2); return m.makeBasis(t1, t2, t3); };
const rikta = (q, d0, p0, d, p) => { bas(m1, d, p); bas(m2, d0, p0).transpose(); return q.setFromRotationMatrix(m1.multiply(m2)); };

const CS = [...Array(8)].map((_, j) => cos(j / 8 * TAU)), SN = [...Array(8)].map((_, j) => sin(j / 8 * TAU)), l0 = n => Array.from({ length: n + 1 }, () => V());

export class Flicka {
  constructor(vem, data, scen) {
    this.vem = vem; this.A = vem === 'alma'; this.d = data; const D = this.D = data.D, B = this.B = data.B; this.uMun = { value: new T.Vector4(1, 0, 1, 0) }; this.uOga = { value: new T.Vector4(0, 0, 1, 0) }; this.uTroja = { value: 0 }; this.scen = scen;
    const names = Object.keys(B), bones = this.bones = names.map(() => { const b = new T.Bone(); b.matrixAutoUpdate = b.matrixWorldAutoUpdate = false; return b; });
    this.J = Object.fromEntries(names.map(n => [n, V(...data.J[n])])); this.P = names.map(() => V()); this.Q = names.map(() => new T.Quaternion());
    this.mesh = new T.SkinnedMesh(data.g, figurMaterial(vem, data, this)); this.mesh.bind(new T.Skeleton(bones, names.map(n => new T.Matrix4().makeTranslation(...data.J[n].map(v => -v)))), new T.Matrix4());
    this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; scen.add(this.mesh); skuggLod(this.mesh, .018);
    this.leg = D.thigh + D.shin; this.arm = D.up + D.fo; this.storlek = 1; this.pos = V(); this.last = V(); this.vel = V(); this.root = new T.Matrix4(); this.cur = pose(); this.yaw = .7;
    Object.assign(this, { ph: 0, t: Math.random() * 9, sq: 0, sqv: 0, lut: 0, lutv: 0, hem: [0, 0, 0, 0], hemV: [0, 0, 0, 0], hod: 0, hodV: 0, blink: 2, bl: 0, mun: [1, 0, 1], look: [0, 0], brow: 0, lid: 2, tidLand: 9, tidHopp: 9, tidLuft: 0, landK: 0, fvx: 0 }); this.byggHar();
  }
  // ---------- långt hår: kedjor som svänger fritt och släpar efter ----------
  byggHar() {
    const L = this.locks = [], hy = this.d.hy, A = this.A, n = 11, S = this.SEG = 7, R = this.RAD = 8;
    // bakåtkammat hår i ett stycke: långa plana slingor som alla växer ut under hjässan. Luna har längre hår än Alma
    { const L0 = A ? .47 : .64, ojamn = i => .5 + .5 * sin(i * 12.9 + (A ? 1 : 4));
      for (let i = 0; i < 19; i++) { const u = i / 18 * 2 - 1, a = u * 1.72; L.push({ r: V(sin(a) * .131, hy + .150 - .008 * abs(u), -.026 - cos(a) * .118), out: V(sin(a), 0, -cos(a)), len: L0 * (1 - .06 * abs(u) + .08 * (ojamn(i) - .5)), w: .062, d: .018, vag: .002 }); }
      for (let i = 0; i < 13; i++) { const u = i / 12 * 2 - 1, a = u * 1.45; L.push({ r: V(sin(a) * .104, hy + .190 - .012 * abs(u), -.028 - cos(a) * .104), out: V(sin(a), 0, -cos(a)), len: L0 * (.88 + .12 * ojamn(i + 31)), w: .060, d: .016, vag: .003 }); }
    }
    // slingor som faller förbi kinderna och ramar in ansiktet
    for (const q of [1, -1]) { L.push({ r: V(q * .127, hy + .165, .046), out: V(q * .75, 0, .42), len: (A ? .34 : .42) * (q > 0 ? 1 : .92), w: .030, d: .012, vag: .010, fram: 1 }); L.push({ r: V(q * .122, hy + .185, .062), out: V(q * .70, 0, .55), len: (A ? .25 : .31) * (q > 0 ? .9 : 1), w: .017, d: .008, vag: .010, fram: 1 }); }
    for (const l of L) { l.p = []; l.o = []; for (let k = 0; k <= S; k++) { l.p.push(V()); l.o.push(V()); } l.seg = l.len / S; l.s = Math.random() * 9; }
    const rows = this.rows = S * 2 + 1, cnt = L.length * rows * R, g = this.hg = new T.BufferGeometry(), lo = new Float32Array(cnt * 2), idx = []; this.hp = new Float32Array(cnt * 3); this.hn = new Float32Array(cnt * 3);
    L.forEach((l, li) => { for (let r = 0; r < rows; r++) for (let j = 0; j < R; j++) { const i = (li * rows + r) * R + j; lo[i * 2] = j / R + li * .37; lo[i * 2 + 1] = r / (rows - 1); if (r < rows - 1) { const b = (li * rows + r) * R + (j + 1) % R; idx.push(i, i + R, b, b, i + R, b + R); } } });
    g.setAttribute('position', new T.BufferAttribute(this.hp, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('normal', new T.BufferAttribute(this.hn, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('lo', new T.BufferAttribute(lo, 2)); g.setIndex(idx);
    this.hm = new T.Mesh(g, figurMaterial(this.vem, this.d, this, true)); this.hm.material.side = T.DoubleSide; this.hm.frustumCulled = false; this.hm.castShadow = this.hm.receiveShadow = true; this.scen.add(this.hm); this.nyHar = true;
  }
  // flyttar henne och varje hårstrå lika långt, så att inget märks när världen byts runt henne
  flytta(dx, dy) { for (const q of [this.pos, this.last, this.hSist]) if (q) { q.x += dx; q.y += dy; } for (const l of this.locks) for (const q of [...l.p, ...l.o]) { q.x += dx; q.y += dy; } this.nyHar = false; }
  harSteg(dt, vind) {
    const { B, D, SEG, storlek: sc } = this, H = this.bones[B.head].matrixWorld, C = this.bones[B.chest].matrixWorld, hj = this.J.head, cj = this.J.chest, rum = (x, y, z) => V(x, y - cj.y, z).applyMatrix4(C);
    const c = V(0, this.d.hy + .165, -.012).sub(hj).applyMatrix4(H), c1 = rum(0, cj.y + .085, -.012), c0 = rum(0, cj.y - .08, 0), sL = rum(D.shX * .7, D.shY, -.008), sR = rum(-D.shX * .7, D.shY, -.008), nk = rum(0, D.neck, -.02), fr = V(0, 0, 1).transformDirection(C) /* framåt: utsläppt hår ligger bakom halsen */, up = this.ihopkrupen ? V(0, 1, 0) /* håret faller rakt ner fast huvudet är böjt */ : V(0, 1, 0).transformDirection(H), tr = this.A ? .118 : .140, root = V(), out = V();
    const steg = this.nyHar ? 60 : clamp(Math.round(dt * 120), 1, 2), h = this.nyHar ? 1 / 120 : dt / steg, dr = exp(-h * 3.9), flytt = V().subVectors(root.setFromMatrixPosition(H), this.hSist || root), hopp = flytt.length() > 1.2; (this.hSist ||= V()).copy(root);
    // luftmotståndet: håret släpar efter när de springer, lyfter när de faller och slår ner när de hoppar
    const fart = hopp || this.nyHar || !(dt > 0) ? V() : flytt.clone().divideScalar(dt).clampLength(0, 13); const antal = this.antal ||= this.locks.filter(l => !l.fram).length, medLen = this.medLen ||= this.locks.reduce((q, l) => q + (l.fram ? 0 : l.len), 0) / antal;
    const M = this.medel ||= new Float64Array((SEG + 1) * 3); for (const l of this.locks) {
      root.copy(l.r).sub(hj).applyMatrix4(H); out.copy(l.out).transformDirection(H);
      if (this.nyHar) l.p.forEach((p, k) => { p.copy(root).addScaledVector(out, .02 * k); p.y -= k * l.seg; l.o[k].copy(p); }); else if (hopp) l.p.forEach((p, k) => { p.add(flytt); l.o[k].add(flytt); });
      (l.rot ||= V()).copy(root); (l.ut ||= V()).copy(out);
    }
    const blas = clamp((abs(vind) - 2) / 14), minne = 1 - .72 * blas; /* i hård vind släpper formen, så att håret flyger */
    // Räknas med rena tal i stället för vektorer: det här körs tusentals gånger per bild, och varje litet hjälpanrop lämnar skräp som webbläsaren måste städa
    const locks = this.locks, nl = locks.length, tid = this.t, cx = c.x, cy = c.y, cz = c.z, ax = sL.x, ay = sL.y, az = sL.z, abx = sR.x - ax, aby = sR.y - ay, abz = sR.z - az, ab2 = abx * abx + aby * aby + abz * abz, ex = c0.x, ey = c0.y, ez = c0.z, efx = c1.x - ex, efy = c1.y - ey, efz = c1.z - ez, ef2 = efx * efx + efy * efy + efz * efz, nx = nk.x, ny = nk.y, nz = nk.z, fx = fr.x, fy = fr.y, fz = fr.z, ux = up.x, uy = up.y, uz = up.z, gx = fart.x, gy = fart.y, gz = fart.z, hh = h * h, rAxel = .076 * sc, rBal = tr * sc, rHals = .066 * sc;
    for (let s = 0; s < steg; s++) {
      M.fill(0); for (let i = 0; i < nl; i++) { const l = locks[i]; if (l.fram) continue; const P = l.p, r = P[0]; for (let k = 1; k <= SEG; k++) { const p = P[k]; M[k * 3] += p.x - r.x; M[k * 3 + 1] += p.y - r.y; M[k * 3 + 2] += p.z - r.z; } } for (let i = 0; i < M.length; i++) M[i] /= antal;
      for (let i = 0; i < nl; i++) { const l = locks[i], P = l.p, O = l.o, fram = !!l.fram, ls = l.s, seg = l.seg * sc, rt = l.rot, ox = l.ut.x, oy = l.ut.y, oz = l.ut.z, r = P[0], q = 1 / (steg - s), slap = (fram ? .45 : 1.45) * (.8 + .4 * sin(ls)), len = l.len / medLen, rSkalle = (fram ? .150 : .137) * sc;
        r.x += (rt.x - r.x) * q; r.y += (rt.y - r.y) * q; r.z += (rt.z - r.z) * q; O[0].x = r.x; O[0].y = r.y; O[0].z = r.z;
        for (let k = 1; k <= SEG; k++) { const p = P[k], o = O[k], x = p.x, y = p.y, z = p.z, kk = k / SEG, vx = x - o.x, vy = y - o.y, vz = z - o.z, w = vind * (1.2 + sin(tid * 2.1 + ls + k * .5)) * kk, lm = slap * kk; o.x = x; o.y = y; o.z = z; p.x = x + vx * dr - (w + gx * lm) * hh; p.y = y + vy * dr - (19 - 7 * blas * kk + gy * lm * .8) * hh; p.z = z + vz * dr + (w * .25 - gz * lm) * hh; }
        // formminne: rötterna är styvare än topparna
        for (let k = 1; k <= SEG; k++) { const a = P[k - 1], p = P[k], u = fram ? .12 : k < 3 ? .16 : .06; let x = ox * u - ux * .95, y = oy * u - uy * .95, z = oz * u - uz * .95, L = sqrt(x * x + y * y + z * z) || 1; x /= L; y /= L; z /= L;
          if (k > 2) { const b = P[k - 2]; let vx = a.x - b.x, vy = a.y - b.y, vz = a.z - b.z; L = sqrt(vx * vx + vy * vy + vz * vz) || 1; x += (vx / L - x) * .75; y += (vy / L - y) * .75; z += (vz / L - z) * .75; L = sqrt(x * x + y * y + z * z) || 1; x /= L; y /= L; z /= L; }
          const m = k === 1 ? .22 : fram ? .09 * minne : k === 2 ? .08 * minne : .020 * minne; p.x += (x * seg + a.x - p.x) * m; p.y += (y * seg + a.y - p.y) * m; p.z += (z * seg + a.z - p.z) * m;
          if (!fram && k > 1) { const n = .035 * minne; p.x += (r.x + M[k * 3] * len + ox * .03 - p.x) * n; p.y += (r.y + M[k * 3 + 1] * len + oy * .03 - p.y) * n; p.z += (r.z + M[k * 3 + 2] * len + oz * .03 - p.z) * n; } }
        for (let it = 0; it < 2; it++) for (let k = 1; k <= SEG; k++) { const a = P[k - 1], b = P[k]; let x = b.x, y = b.y, z = b.z, dx, dy, dz, L, t;
          if (!it) {
            dx = x - cx; dy = y - cy; dz = z - cz; L = sqrt(dx * dx + dy * dy + dz * dz); if (L < rSkalle) { t = (rSkalle - L) / (L || 1); x += dx * t; y += dy * t; z += dz * t; }
            if (fram) { t = (x - cx) * fx + (y - cy) * fy + (z - cz) * fz - .070 * sc; if (t > 0) { x -= fx * t; y -= fy * t; z -= fz * t; } /* aldrig framför ansiktet */ }
            if (k > 1) { // axlarna, bålen och halsen
              t = ((x - ax) * abx + (y - ay) * aby + (z - az) * abz) / ab2; t = t < 0 ? 0 : t > 1 ? 1 : t; dx = x - ax - abx * t; dy = y - ay - aby * t; dz = z - az - abz * t; L = sqrt(dx * dx + dy * dy + dz * dz); if (L < rAxel) { t = (rAxel - L) / (L || 1); x += dx * t; y += dy * t; z += dz * t; }
              t = ((x - ex) * efx + (y - ey) * efy + (z - ez) * efz) / ef2; t = t < 0 ? 0 : t > 1 ? 1 : t; dx = x - ex - efx * t; dy = y - ey - efy * t; dz = z - ez - efz * t; L = sqrt(dx * dx + dy * dy + dz * dz); if (L < rBal) { t = (rBal - L) / (L || 1); x += dx * t; y += dy * t; z += dz * t; }
              dx = x - nx; dy = y - ny; dz = z - nz; L = sqrt(dx * dx + dy * dy + dz * dz); if (L < rHals) { t = (rHals - L) / (L || 1); x += dx * t; y += dy * t; z += dz * t; }
              t = (x - nx) * fx + (y - ny) * fy + (z - nz) * fz - .040 * sc; if (t > 0 && !fram) { t *= .6; x -= fx * t; y -= fy * t; z -= fz * t; } } }
          dx = x - a.x; dy = y - a.y; dz = z - a.z; L = seg / (sqrt(dx * dx + dy * dy + dz * dz) || 1); b.x = a.x + dx * L; b.y = a.y + dy * L; b.z = a.z + dz * L; }
      }
    }
    this.nyHar = false; this.harForm(c, sc);
  }
  harForm(c, sc) {
    const { SEG: S, RAD: R, rows, hp, hn } = this, p = V(), tg = V(), sd = V(), nn = V(); let w = 0;
    for (const l of this.locks) for (let r = 0; r < rows; r++) {
      const u = r / (rows - 1), f = u * S, k = min(S - 1, Math.floor(f)), t = f - k, a = l.p[max(0, k - 1)], b = l.p[k], e = l.p[k + 1], g = l.p[min(S, k + 2)], tt = t * t;
      const w0 = .5 * (-t + 2 * tt - tt * t), w1 = .5 * (2 - 5 * tt + 3 * tt * t), w2 = .5 * (t + 4 * tt - 3 * tt * t), w3 = .5 * (tt * t - tt), v0 = .5 * (-1 + 4 * t - 3 * tt), v1 = .5 * (-10 * t + 9 * tt), v2 = .5 * (1 + 8 * t - 9 * tt), v3 = .5 * (3 * tt - 2 * t);
      p.set(a.x * w0 + b.x * w1 + e.x * w2 + g.x * w3, a.y * w0 + b.y * w1 + e.y * w2 + g.y * w3, a.z * w0 + b.z * w1 + e.z * w2 + g.z * w3); tg.set(a.x * v0 + b.x * v1 + e.x * v2 + g.x * v3, a.y * v0 + b.y * v1 + e.y * v2 + g.y * v3, a.z * v0 + b.z * v1 + e.z * v2 + g.z * v3);
      const vg = (l.vag || 0) * u * sin(u * 8.5 + l.s); tg.normalize(); nn.subVectors(p, c); nn.y *= .15; nn.addScaledVector(tg, -nn.dot(tg)).normalize(); sd.crossVectors(tg, nn).normalize(); p.addScaledVector(sd, vg * sc);
      const tp = u < .12 ? mix(.55, 1, u / .12) : 1 - .93 * ((u - .12) / .88) ** 2.6, W = l.w * tp * sc * (1 + .08 * sin(u * 9 + l.s)), Dp = l.d * (.35 + .65 * tp) * tp ** .4 * sc;
      for (let j = 0; j < R; j++) { const cs = CS[j], sn = SN[j], a1 = cs * Dp, b1 = sn * W, L = 1 / (sqrt(a1 * a1 + b1 * b1) || 1), u1 = cs * W, u2 = sn * Dp; hp[w] = p.x + sd.x * u1 + nn.x * u2; hp[w + 1] = p.y + sd.y * u1 + nn.y * u2; hp[w + 2] = p.z + sd.z * u1 + nn.z * u2; hn[w] = (sd.x * a1 + nn.x * b1) * L; hn[w + 1] = (sd.y * a1 + nn.y * b1) * L; hn[w + 2] = (sd.z * a1 + nn.z * b1) * L; w += 3; }
    }
    this.hg.attributes.position.needsUpdate = this.hg.attributes.normal.needsUpdate = true;
  }
  // s: { mark, vx (i färdriktningen), vy, max, dir, broms, glid, kryp, rutsch, jubel, lut, skala, vandMot, blick, volt, vind, titta }
  uppdatera(dt, s) {
    this.t += dt; this.ihopkrupen = s.ihop; const A = this.A, fart = abs(s.vx), n = clamp(fart / s.max); this.storlek = s.skala || 1; let m, yaw = .62, snabb = 16, hjalte = 0;
    this.tidLand += dt; this.tidHopp += dt; this.tidLuft = s.mark ? 0 : this.tidLuft + dt;
    const dy = s.dyk;
    this.skateNu = s.skate ? { ...s.skate, dir: s.dir } : null; if (s.skate) { const K = s.skate; if (K.cykel) { m = trampa(this.t, K); yaw = PI / 2 - .12; } else if (A) { m = skata(this.t, K); yaw = .30; if (s.dir < 0) m = spegla(m); } else { this.sk = K.sparka ? ((this.sk || 0) + dt * 1.7) % 1 : max(0, (this.sk || 0) - dt * 4); m = sparka(this.t, K, clamp(this.sk * 1.6)); yaw = 1.22; } snabb = K.cykel ? 40 : 16; }
    else if (s.rygg) { m = rygg(this.leg, this.t); yaw = 1.05; snabb = 18; }
    else if (s.ihop) { m = ihop(this.leg, this.t); yaw = 1.05; snabb = 40; }
    else if (dy) { const f = Math.hypot(s.vx, s.vy); this.dn = (this.dn ?? .3) + (ss(.6, 3.2, f) - (this.dn ?? .3)) * (1 - exp(-dt * 6)); this.ds = (this.ds || 0) + ((dy.vrid > 0 ? 1 : 0) - (this.ds || 0)) * (1 - exp(-dt * 18)); this.ph += dt * mix(.45, 1.15, clamp(f / 6)); m = dyk(A, this.ph, this.t, this.dn, this.ds); yaw = mix(.75, 1.32, this.dn); snabb = 18; }
    else if (s.simma) { this.ph += dt * (1.7 + fart * .22); m = simma(A, this.ph, this.t); yaw = 1.05; snabb = 14; }
    else if (s.akt === 'kast') { m = kasta(); yaw = 1; snabb = 30; }
    else if (s.akt && s.mark) { if (s.akt === 'boll') { m = kicka(s.bk, s.typ, this.t); snabb = 34; } else if (s.akt === 'sang') { m = sjung(this.t, s.munK); snabb = 9; } else if (s.akt === 'vingla') { m = vingla(this.t, s.kant); yaw = 1.05; snabb = 20; } else { m = dans(A, s.dT, s.sn); snabb = 20; } }
    else if (s.kryp) { this.ph += dt * fart / 1.15; m = krypa(this.leg, this.ph); yaw = 1.25; }
    else if (s.jubel) { m = jubel(A, this.t); yaw = .25; }
    else if (s.hang) { m = hanga(this.A, s.arm || 0, s.hang === 'ring', this.t); yaw = 1.05; snabb = 20; }
    else if (s.rutsch) { m = s.aker ? aka(this.leg, this.t, this.A ? 0 : 2) : sitta(this.leg); yaw = s.aker ? 1.02 : 1.15; snabb = 12; }
    else if (s.glid) { m = glida(this.t); yaw = .95; }
    else if (!s.mark) { m = luft(A, s.vy, n, this.tidLuft); yaw = 1; snabb = this.tidHopp < .16 ? 26 : 11; }
    else if (s.broms) { m = BROMSA; yaw = 1.15; snabb = 24; this.ph = .1; }
    else if (n > .04) { const g = ss(.1, .95, n); this.ph += dt * fart / mix(1.5, A ? 2.75 : 3.15, g); m = spring(A, this.ph, g); if (n < .22) { const v = vila(A, this.t), u = ss(.04, .22, n); for (let i = 0; i < N; i++) m[i] = mix(v[i], m[i], u); } yaw = mix(.85, 1.16, g); snabb = 30; }
    else { this.tv = (this.tv || 0) + dt; m = vila(A, this.t, this.tv); if (s.dir < 0) m = spegla(m); yaw = .62; hjalte = 1; }
    if (s.mark && this.tidLand < .34 && !s.rutsch && !s.kryp && !s.simma && !s.skate) { /* ner fort, hålls kvar 0,08–0,16 s efter hur hårt det var, och upp igen */ const kvar = .04 + .08 + .08 * this.landK, vikt = ss(0, .04, this.tidLand) * (1 - ss(kvar, kvar + .12, this.tidLand)) * this.landK * (1 - .62 * n); m = m.map((v, i) => mix(v, HUKAD[i], vikt)); snabb = 34; }
    const c = this.cur, e = 1 - exp(-dt * snabb); for (let i = 0; i < N; i++) c[i] += (m[i] - c[i]) * e;
    this.yaw += ((s.vandMot ?? s.dir * yaw) - this.yaw) * (1 - exp(-dt * 13));
    // töj och tryck ihop, med bevarad volym
    this.sqv += (-this.sq * 520 - this.sqv * 24) * dt; this.sq += this.sqv * dt; const sy = 1 + (s.mark || dy ? 0 : clamp(abs(s.vy) / 16 * .13, 0, .125)) + this.sq, sx = 1 / sqrt(sy);
    // luta in i farten, luta bak när hon bromsar
    const acc = clamp((s.vx - this.fvx) / max(dt, .004) / 60, -1, 1), mal = s.mark && !s.kryp && !s.rutsch && !s.skate ? acc * .22 - (s.lut || 0) * .35 : 0; this.fvx = s.vx; this.lutv += ((mal - this.lut) * 160 - this.lutv * 20) * dt; this.lut += this.lutv * dt;
    const R = this.root.makeRotationY(this.yaw), hh = this.D.hipY; R.multiply(m1.makeRotationX(this.lut)); if (s.volt) R.multiply(m1.makeTranslation(0, hh, 0)).multiply(m2.makeRotationX(s.volt)).multiply(m1.makeTranslation(0, -hh, 0));
    this.dl = (this.dl || 0) + ((dy ? dy.lutar : 0) - (this.dl || 0)) * (1 - exp(-dt * 14)); if (dy || abs(this.dl) > .02) R.multiply(m1.makeTranslation(0, hh, 0)).multiply(m2.makeRotationX(-this.dl)).multiply(m1.makeRotationZ(dy?.vrid || 0)).multiply(m1.makeTranslation(0, -hh, 0));
    R.scale(t1.set(sx, sy, sx).multiplyScalar(this.storlek)); if (s.skate) { const p = .75; R.premultiply(m1.makeTranslation(0, .12 - p, 0)).premultiply(m2.makeRotationZ(s.skate.roll)).premultiply(m1.makeTranslation(0, p, 0)); } m1.makeTranslation(this.pos.x, this.pos.y, this.pos.z); R.premultiply(m1);
    this.vel.subVectors(this.pos, this.last).divideScalar(max(dt, .004)); if (this.vel.length() > 40) this.vel.setScalar(0); this.last.copy(this.pos);
    this.stall(c, dt, s); this.ansikte(dt, s); this.bones.forEach((b, i) => b.matrixWorld.compose(this.P[i], this.Q[i], ETT).premultiply(R)); this.vi = mix(this.vi ?? 1.4, hjalte ? (s.dir < 0 ? -1 : 1) * (19 + 6 * sin(this.t * 1.3)) : 1.4, 1 - exp(-dt * (hjalte ? 2.2 : 8))); if (!hjalte) this.tv = 0; /* vinden tar i när de står i hjälteposen */ this.harSteg(min(dt, .04), s.vind ?? this.vi);
  }
  hopp() { this.tidHopp = 0; this.sq = -.16; this.sqv = 6.8; }
  landa(v) { this.tidLand = 0; this.landK = clamp((v - 4.5) / 9.5, .04, 1); this.sq = 0; this.sqv = -3.4 * clamp(v / 15, .25, 1) - .6; }
  studs(k = 1) { this.tidHopp = 0; this.sq = -.2 * k; this.sqv = 9 * k; }
  stall(c, dt, s) {
    const { P, Q, B, J, D } = this, g = k => c[ix[k]], Lg = this.leg, rel = (b, p) => P[B[b]].subVectors(J[b], J[p]).applyQuaternion(Q[B[p]]).add(P[B[p]]), rot = (b, p, x, y, z) => Q[B[b]].copy(Q[B[p]]).multiply(q1.setFromEuler(eu.set(x, y, z)));
    P[B.hips].set(J.hips.x + g('hx'), J.hips.y + g('hy'), J.hips.z + g('hz')); Q[B.hips].setFromEuler(eu.set(g('hp'), g('hw'), g('hr')));
    rel('spine', 'hips'); rot('spine', 'hips', g('sp'), g('sw'), g('sr')); rel('chest', 'spine'); rot('chest', 'spine', g('cp'), g('cw'), g('cr'));
    const cam = this.cam = s.kryp ? 0 : (s.titta ?? .35), hy = clamp(-this.yaw * cam, -.75, .75) - g('hw') - g('sw') - g('cw') + g('hdw') + this.look[0] * .35, hp = g('hdp') - (g('hp') + g('sp') + g('cp')) * .88 + this.look[1] * .3;
    rel('neck', 'chest'); rot('neck', 'chest', hp * .4 + g('nk'), hy * .4, g('hdr') * .3); rel('head', 'neck'); rot('head', 'neck', hp * .6, hy * .6, g('hdr') * .7);
    for (const E of ['L', 'R']) {
      const q = E === 'L' ? 1 : -1, f = 'f' + E, a = 'a' + E, el = 'e' + E, n = k => B[k + E];
      // ben
      const h = rel('thigh' + E, 'hips'), fp = g(f + 'p'), fy = g(f + 'y'), mal = V(J['foot' + E].x + g(f + 'x'), D.footY + fy * Lg + (fp > 0 && fy < .12 ? sin(min(fp, 1.3)) * .07 : 0), J['foot' + E].z + g(f + 'z') * Lg);
      this.ik(h, mal, D.thigh, D.shin, V(g('k' + E), .15, 1).applyQuaternion(q1.setFromEuler(eu.set(g('hp') * .5, g('hw'), 0))), n('thigh'), n('shin'), n('foot'), V(0, -1, 0), V(0, 0, 1)); Q[n('foot')].setFromEuler(eu.set(fp, q * .10 + g('k' + E) * .4, 0)); rel('toe' + E, 'foot' + E); rot('toe' + E, 'foot' + E, g(f + 't'), 0, 0);
      // armar
      const ax = rel('arm' + E, 'chest'), hd = V(g(a + 'x'), g(a + 'y'), g(a + 'z')).multiplyScalar(this.arm).applyQuaternion(Q[B.chest]).add(ax); if (s.hand && s.hand.sida === E && s.hand.k > .01) { const h = s.hand, p = h.p.clone().applyMatrix4(m1.copy(this.root).invert()); if (h.peka) p.sub(ax).normalize().multiplyScalar(this.arm * .97).add(ax); hd.lerp(p, h.k); } const ep = V(g(el + 'x'), g(el + 'y'), g(el + 'z')).applyQuaternion(Q[B.chest]), vz = r => q1.setFromAxisAngle(t3.set(0, 0, 1), r);
      this.ik(ax, hd, D.up, D.fo, ep, n('arm'), n('fore'), n('hand'), V(q * sin(D.A), -cos(D.A), 0), V(0, 0, -1)); Q[n('hand')].copy(Q[n('fore')]).multiply(vz(-q * (.12 + g('w' + E)))); rel('fing' + E, 'hand' + E); Q[n('fing')].copy(Q[n('hand')]).multiply(vz(-q * g('cu' + E)));
      for (const e of ['eye', 'lid', 'brow']) { rel(e + E, 'head'); Q[n(e)].copy(Q[B.head]); }
    }
    // tygets fåll och luvan: fjädrar som släpar efter rörelsen
    const v = t1.copy(this.vel).applyAxisAngle(t2.set(0, 1, 0), -this.yaw), vf = clamp(v.z / 8, -1.2, 1.2), vu = clamp(v.y / 9, -1.3, 1.3), fl = sin(this.t * 19) * .05 * abs(vf) + sin(this.t * 27) * .04 * abs(vu), ned = max(0, -vu);
    const mal = [-vf * .10 + ned * .34 + fl, vf * .30 + ned * .40 + fl + g('hp') * .12, ned * .36 + fl, ned * .36 - fl], he = this.hem; for (let i = 0; i < 4; i++) { this.hemV[i] += ((mal[i] - he[i]) * 260 - this.hemV[i] * 15) * dt; he[i] = clamp(he[i] + this.hemV[i] * dt, -.04, .7); }
    [['hemF', -he[0], 0], ['hemB', he[1], 0], ['hemL', 0, he[2]], ['hemR', 0, -he[3]]].forEach(([b, x, z]) => { rel(b, 'spine'); Q[B[b]].copy(Q[B.spine]).slerp(Q[B.hips], .55).multiply(q1.setFromEuler(eu.set(x, 0, z))); });
    this.hodV += ((-vu * .45 + fl * 2 - this.hod) * 240 - this.hodV * 13) * dt; this.hod = clamp(this.hod + this.hodV * dt, -.2, .6); rel('hood', 'chest'); rot('hood', 'chest', this.hod, 0, 0);
  }
  ik(a, b, l1, l2, pole, n1, n2, n3, d0, p0) {
    const { P, Q } = this, d = V().subVectors(b, a), L = clamp(d.length(), abs(l1 - l2) + .02, (l1 + l2) * .997); d.normalize();
    const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = sqrt(max(0, l1 * l1 - x * x)), p = V().copy(pole).addScaledVector(d, -pole.dot(d)).normalize(), k = V().copy(a).addScaledVector(d, x).addScaledVector(p, h), e = V().copy(a).addScaledVector(d, L);
    rikta(Q[n1], d0, p0, V().subVectors(k, a), p); rikta(Q[n2], d0, p0, V().subVectors(e, k), p); P[n2].copy(k); P[n3].copy(e);
  }
  ansikte(dt, s) {
    if (s.mark && this.varMark === false) this.blink = min(this.blink, .16); this.varMark = !!s.mark; // blinka efter landningen
    this.stilla = s.mark && abs(s.vx) < .3 ? (this.stilla || 0) + dt : 0;
    this.blink -= dt; if (this.blink < 0) this.blink = 1.6 + Math.random() * 3.4; this.bl = this.blink < .16 ? sin(this.blink / .16 * PI) : 0;
    // Alma skrattar, Luna ler med stängd mun, och båda ler mer när de hoppar och firar. Det som lever är blicken, blinkningarna och en liten rörelse i brynen
    let blick = s.blick; if (this.stilla > 3 && !blick) { const c = (this.stilla - 3) % 6; if (c > 2.6 && c < 4.6) blick = [c < 3.6 ? .5 : -.5, .05]; }
    const e = 1 - exp(-dt * 9), lo = blick || s.siktblick || [0, 0], br = s.min === 'radd' || s.min === 'oj' ? .7 : s.min === 'fokus' ? .1 : .4, lid = s.ihop ? 1.0 : s.skadad ? .7 : 2.1;
    this.brow += (br - this.brow) * e; this.lid += (lid - this.lid) * e; this.le = (this.le ?? 1) + ((s.jubel || s.glad || s.min === 'glad' || !s.mark && s.vy > 1 ? 1.7 : 1) - (this.le ?? 1)) * e; /* större leende i hopp och fest */ { const u = (this.le - 1) / .7; this.uMun.value.set(1 + u * .25, this.A ? .62 + .38 * u : 0, 1 + u * .12, 0); } /* Alma skrattar med tänderna, Luna ler med stängd mun */ this.look[0] += (lo[0] - this.look[0]) * e * .6; this.look[1] += (lo[1] - this.look[1]) * e * .6;
    const vrid = clamp(this.look[0] * .5 - this.yaw * (1 - (this.cam ?? 0)) * .20, -.28, .28), oppen = clamp(this.lid / 1.9, .35, 1); this.uOga.value.set(sin(vrid) * .042, -sin(this.look[1] * .35) * .042, oppen * (1 - this.bl), this.brow - .4);
  }
  syns(v) { this.mesh.visible = this.hm.visible = v; }
}
