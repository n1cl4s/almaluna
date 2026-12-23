import * as T from 'three'; import { figurMaterial } from './figurmaterial.js'; import { skata, sparka, N, ix, clamp, mix, ss, pose, vila, spegla, spring, luft, sitta, krypa, glida, jubel, BROMSA, HUKAD, simma, dyk, kicka, sjung, vingla, kasta, dans, aka, hanga, ihop, rygg } from './poser.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), { sin, cos, PI, max, min, abs, exp, sqrt } = Math, TAU = PI * 2;
const t1 = V(), t2 = V(), t3 = V(), m1 = new T.Matrix4(), m2 = new T.Matrix4(), q1 = new T.Quaternion(), eu = new T.Euler(0, 0, 0, 'YXZ'), ETT = V(1, 1, 1);
const bas = (m, d, p) => { t1.copy(d).normalize(); t2.copy(p).addScaledVector(t1, -p.dot(t1)).normalize(); t3.crossVectors(t1, t2); return m.makeBasis(t1, t2, t3); };
const rikta = (q, d0, p0, d, p) => { bas(m1, d, p); bas(m2, d0, p0).transpose(); return q.setFromRotationMatrix(m1.multiply(m2)); };

const CS = [...Array(8)].map((_, j) => cos(j / 8 * TAU)), SN = [...Array(8)].map((_, j) => sin(j / 8 * TAU)), l0 = n => Array.from({ length: n + 1 }, () => V());

export class Flicka {
  constructor(vem, data, scen) {
    this.vem = vem; this.A = vem === 'alma'; this.d = data; const D = this.D = data.D, B = this.B = data.B; this.uMun = { value: new T.Vector4(1, 0, 1, 0) }; this.uTroja = { value: 0 }; this.scen = scen;
    const names = Object.keys(B), bones = this.bones = names.map(() => { const b = new T.Bone(); b.matrixAutoUpdate = b.matrixWorldAutoUpdate = false; return b; });
    this.J = Object.fromEntries(names.map(n => [n, V(...data.J[n])])); this.P = names.map(() => V()); this.Q = names.map(() => new T.Quaternion());
    this.mesh = new T.SkinnedMesh(data.g, figurMaterial(vem, data, this)); this.mesh.bind(new T.Skeleton(bones, names.map(n => new T.Matrix4().makeTranslation(...data.J[n].map(v => -v)))), new T.Matrix4());
    this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; scen.add(this.mesh);
    this.leg = D.thigh + D.shin; this.arm = D.up + D.fo; this.storlek = 1; this.pos = V(); this.last = V(); this.vel = V(); this.root = new T.Matrix4(); this.cur = pose(); this.yaw = .7;
    Object.assign(this, { ph: 0, t: Math.random() * 9, sq: 0, sqv: 0, lut: 0, lutv: 0, hem: [0, 0, 0, 0], hemV: [0, 0, 0, 0], hod: 0, hodV: 0, blink: 2, bl: 0, mun: [1, 0, 1], look: [0, 0], brow: 0, lid: 2, tidLand: 9, tidHopp: 9, tidLuft: 0, landK: 0, fvx: 0 }); this.byggHar();
  }
  // ---------- långt hår: kedjor som svänger fritt och släpar efter ----------
  byggHar() {
    const L = this.locks = [], hy = this.d.hy, A = this.A, n = 11, S = this.SEG = 7, R = this.RAD = 8;
    // utsläppt hår i lager: långa plana slingor underst, kortare ovanpå och några lösa vid ansiktet. Luna har längre hår än Alma
    { const L0 = A ? .47 : .64, ojamn = i => .5 + .5 * sin(i * 12.9 + (A ? 1 : 4));
      for (let i = 0; i < 19; i++) { const u = i / 18 * 2 - 1, a = u * 1.92; L.push({ r: V(sin(a) * .125, hy + .166 - .016 * abs(u), -.024 - cos(a) * .099), out: V(sin(a), 0, -cos(a)), len: L0 * (1 - .06 * abs(u) + .10 * (ojamn(i) - .5)), w: .058, d: .014, vag: .002 }); }
      for (let i = 0; i < 15; i++) { const u = i / 14 * 2 - 1, a = u * 1.55; L.push({ r: V(sin(a) * .112, hy + .208 - .012 * abs(u), -.030 - cos(a) * .108), out: V(sin(a) * 1.05, 0, -cos(a) * 1.1), len: L0 * (.62 + .24 * ojamn(i + 31)), w: .052, d: .012, vag: .005 }); }
      for (const q of [1, -1]) { L.push({ r: V(q * .127, hy + .10, .034), out: V(q * .55, 0, .55), len: A ? .31 : .38, w: .028, d: .012, vag: .004, fram: 1 }); L.push({ r: V(q * .112, hy + .17, .070), out: V(q * .80, 0, .45), len: (A ? .22 : .27) * (q > 0 ? 1 : .86), w: .014, d: .007, vag: .004, fram: 1 }); }
    }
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
    const c = V(0, this.d.hy + .165, -.012).sub(hj).applyMatrix4(H), c1 = rum(0, cj.y + .085, -.012), c0 = rum(0, cj.y - .08, 0), sL = rum(D.shX * .7, D.shY, -.008), sR = rum(-D.shX * .7, D.shY, -.008), nk = rum(0, D.neck, -.02), up = this.ihopkrupen ? V(0, 1, 0) /* håret faller rakt ner fast huvudet är böjt */ : V(0, 1, 0).transformDirection(H), tr = this.A ? .118 : .140, d = V(), root = V(), out = V();
    const kula = (p, c, r) => { d.subVectors(p, c); const l = d.length(); if (l < r) p.addScaledVector(d, (r - l) / (l || 1)); }, kaps = (p, a, b, r) => { d.subVectors(b, a); const t = clamp(t1.subVectors(p, a).dot(d) / d.lengthSq()); t2.copy(a).addScaledVector(d, t); kula(p, t2, r); };
    const steg = this.nyHar ? 60 : clamp(Math.round(dt * 120), 1, 2), h = this.nyHar ? 1 / 120 : dt / steg, dr = exp(-h * 3.9), flytt = V().subVectors(root.setFromMatrixPosition(H), this.hSist || root), hopp = flytt.length() > 1.2; (this.hSist ||= V()).copy(root);
    // luftmotståndet: håret släpar efter när de springer, lyfter när de faller och slår ner när de hoppar
    const fart = hopp || this.nyHar || !(dt > 0) ? V() : flytt.clone().divideScalar(dt).clampLength(0, 13); const samlade = this.locks.filter(l => !l.fram), medLen = samlade.reduce((q, l) => q + l.len, 0) / samlade.length;
    const M = this.medel ||= l0(SEG); for (const l of this.locks) {
      root.copy(l.r).sub(hj).applyMatrix4(H); out.copy(l.out).transformDirection(H);
      if (this.nyHar) l.p.forEach((p, k) => { p.copy(root).addScaledVector(out, .02 * k); p.y -= k * l.seg; l.o[k].copy(p); }); else if (hopp) l.p.forEach((p, k) => { p.add(flytt); l.o[k].add(flytt); });
      (l.rot ||= V()).copy(root); (l.ut ||= V()).copy(out);
    }
    const blas = clamp((abs(vind) - 2) / 14), minne = 1 - .72 * blas; /* i hård vind släpper formen, så att håret flyger */
    for (let s = 0; s < steg; s++) {
      for (const m of M) m.set(0, 0, 0); for (const l of this.locks) if (!l.fram) for (let k = 1; k <= SEG; k++) M[k].add(l.p[k]).sub(l.p[0]); for (const m of M) m.divideScalar(samlade.length);
      for (const l of this.locks) { root.copy(l.rot); out.copy(l.ut);
        l.p[0].lerp(root, 1 / (steg - s)); l.o[0].copy(l.p[0]);
        for (let k = 1; k <= SEG; k++) { const p = l.p[k], o = l.o[k], vx = p.x - o.x, vy = p.y - o.y, vz = p.z - o.z, w = vind * (1.2 + sin(this.t * 2.1 + l.s + k * .5)) * (k / SEG); o.copy(p); const lm = 1.45 * (k / SEG) * (.8 + .4 * sin(l.s)); p.x += vx * dr - (w + fart.x * lm) * h * h; p.y += vy * dr - (19 - 7 * blas * k / SEG + fart.y * lm * .8) * h * h; p.z += vz * dr + (w * .25 - fart.z * lm) * h * h; }
        // formminne: rötterna är styvare än topparna
        for (let k = 1; k <= SEG; k++) { const a = l.p[k - 1]; t3.copy(out).multiplyScalar(l.fram ? .12 : k < 3 ? .32 : .10).addScaledVector(up, -.95).normalize(); if (k > 2) { t2.subVectors(a, l.p[k - 2]).normalize(); t3.lerp(t2, .75).normalize(); } t3.multiplyScalar(l.seg * sc).add(a); l.p[k].lerp(t3, k === 1 ? .22 : k === 2 ? .08 * minne : .020 * minne); if (!l.fram && k > 1) l.p[k].lerp(t3.copy(l.p[0]).addScaledVector(M[k], l.len / medLen).addScaledVector(out, .03), .035 * minne); }
        for (let it = 0; it < 2; it++) for (let k = 1; k <= SEG; k++) { const a = l.p[k - 1], b = l.p[k]; if (!it) kula(b, c, .150 * sc); if (k > 1 && !it) { kaps(b, sL, sR, .076 * sc); kaps(b, c0, c1, tr * sc); kula(b, nk, .066 * sc); } d.subVectors(b, a); b.copy(a).addScaledVector(d, l.seg * sc / (d.length() || 1)); }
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
    this.skateNu = s.skate ? { ...s.skate, dir: s.dir } : null; if (s.skate) { const K = s.skate; if (A) { m = skata(this.t, K); yaw = .30; if (s.dir < 0) m = spegla(m); } else { this.sk = K.sparka ? ((this.sk || 0) + dt * 1.7) % 1 : max(0, (this.sk || 0) - dt * 4); m = sparka(this.t, K, clamp(this.sk * 1.6)); yaw = 1.22; } snabb = 16; }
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
  studs() { this.tidHopp = 0; this.sq = -.2; this.sqv = 9; }
  stall(c, dt, s) {
    const { P, Q, B, J, D } = this, g = k => c[ix[k]], Lg = this.leg, rel = (b, p) => P[B[b]].subVectors(J[b], J[p]).applyQuaternion(Q[B[p]]).add(P[B[p]]), rot = (b, p, x, y, z) => Q[B[b]].copy(Q[B[p]]).multiply(q1.setFromEuler(eu.set(x, y, z)));
    P[B.hips].set(J.hips.x + g('hx'), J.hips.y + g('hy'), J.hips.z + g('hz')); Q[B.hips].setFromEuler(eu.set(g('hp'), g('hw'), g('hr')));
    rel('spine', 'hips'); rot('spine', 'hips', g('sp'), g('sw'), g('sr')); rel('chest', 'spine'); rot('chest', 'spine', g('cp'), g('cw'), g('cr'));
    const cam = s.kryp ? 0 : (s.titta ?? .35), hy = clamp(-this.yaw * cam, -.75, .75) - g('hw') - g('sw') - g('cw') + g('hdw') + this.look[0] * .35, hp = g('hdp') - (g('hp') + g('sp') + g('cp')) * .88 + this.look[1] * .3;
    rel('neck', 'chest'); rot('neck', 'chest', hp * .4 + g('nk'), hy * .4, g('hdr') * .3); rel('head', 'neck'); rot('head', 'neck', hp * .6, hy * .6, g('hdr') * .7);
    for (const E of ['L', 'R']) {
      const q = E === 'L' ? 1 : -1, f = 'f' + E, a = 'a' + E, el = 'e' + E, n = k => B[k + E];
      // ben
      const h = rel('thigh' + E, 'hips'), fp = g(f + 'p'), fy = g(f + 'y'), mal = V(J['foot' + E].x + g(f + 'x'), D.footY + fy * Lg + (fp > 0 && fy < .12 ? sin(min(fp, 1.3)) * .07 : 0), J['foot' + E].z + g(f + 'z') * Lg);
      this.ik(h, mal, D.thigh, D.shin, V(g('k' + E), .15, 1).applyQuaternion(q1.setFromEuler(eu.set(g('hp') * .5, g('hw'), 0))), n('thigh'), n('shin'), n('foot'), V(0, -1, 0), V(0, 0, 1)); Q[n('foot')].setFromEuler(eu.set(fp, q * .10 + g('k' + E) * .4, 0)); rel('toe' + E, 'foot' + E); rot('toe' + E, 'foot' + E, g(f + 't'), 0, 0);
      // armar
      const ax = rel('arm' + E, 'chest'), hd = V(g(a + 'x'), g(a + 'y'), g(a + 'z')).multiplyScalar(this.arm).applyQuaternion(Q[B.chest]).add(ax); if (s.hand && s.hand.sida === E && s.hand.k > .01) { const h = s.hand, p = h.p.clone().applyMatrix4(m1.copy(this.root).invert()); if (h.peka) p.sub(ax).normalize().multiplyScalar(this.arm * .97).add(ax); hd.lerp(p, h.k); } const ep = V(g(el + 'x'), g(el + 'y'), g(el + 'z')).applyQuaternion(Q[B.chest]), vz = r => q1.setFromAxisAngle(t3.set(0, 0, 1), r);
      this.ik(ax, hd, D.up, D.fo, ep, n('arm'), n('fore'), n('hand'), V(q * sin(D.A), -cos(D.A), 0), V(0, 0, -1)); Q[n('hand')].copy(Q[n('fore')]).multiply(vz(-q * (.12 + g('w' + E)))); rel('fing' + E, 'hand' + E); Q[n('fing')].copy(Q[n('hand')]).multiply(vz(-q * g('cu' + E)));
      // ögon, ögonlock och bryn
      rel('eye' + E, 'head'); rot('eye' + E, 'head', this.look[1] * .35, clamp(this.look[0] * .5 - this.yaw * (1 - cam) * .28, -.42, .42), 0); rel('lid' + E, 'head'); rot('lid' + E, 'head', -mix(this.lid, .62, this.bl), 0, 0); rel('brow' + E, 'head').add(t1.set(0, this.brow * .008, 0).applyQuaternion(Q[B.head])); rot('brow' + E, 'head', 0, 0, -q * (.20 + this.brow * .08));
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
    this.festT = max(0, (this.festT || 0) - dt); // main.js sätter festT vid kombo och perfekt studs
    this.stilla = s.mark && abs(s.vx) < .3 ? (this.stilla || 0) + dt : 0;
    this.blink -= dt; if (this.blink < 0) this.blink = 1.6 + Math.random() * 3.4; this.bl = this.blink < .16 ? sin(this.blink / .16 * PI) : 0; const A = this.A;
    let m = s.dyk ? [1, .04, .9] : s.mark ? [1, abs(s.vx) > 2 ? (A ? .42 : .12) : (A ? .10 : 0), 1] : s.vy > 1 ? [1, A ? .75 : .45, 1] : [.5, .62, .78], br = s.mark ? (A ? .35 : .1) : s.vy > 0 ? 1 : 1.3, lid = s.mark ? (A ? 2.10 : 1.98) : 2.24;
    if (s.jubel || s.glad) { m = [1.15, A ? .9 : .65, 1.1]; br = .9; lid = 2; } if (s.broms) { m = [-.3, .35, .7]; br = 1.1; }
    let blick = s.blick;
    if (s.mark && !s.broms && abs(s.vx) > .85 * s.max) { m = [.1, 0, .86]; br = -.3; } // anstränger sig
    if (!s.mark && !s.simma && !s.hang && abs(s.vy) > 9) { m = [.3, .9, .68]; br = 1.45; lid = 2.3; } // stort hopp eller långt fall
    if (this.stilla > 3) { const c = (this.stilla - 3) % 6; if (c < 1.6) { m = [1.15, .12, 1.05]; br = .6; } if (!blick && c > 2.6 && c < 4.6) blick = [c < 3.6 ? .6 : -.6, .05]; }
    const e = 1 - exp(-dt * 14), lo = blick || s.siktblick || [0, 0]; if (s.min && !s.dyk) { const M = { radd: [[-.35, .30, .82], 1.35, 2.35], glad: [[1.2, A ? .85 : .6, 1.12], .9, 1.95], forundran: [[.75, .16, .88], .85, 2.32], oj: [[.35, .85, .62], 1.3, 2.42], fokus: [[.7, .10, .9], -.2, 2.0] }[s.min]; if (M) [m, br, lid] = M; else if (s.min === 'sjung') { m = [.45, s.munK * .95, .74]; br = .7 + s.munK * .5; lid = 1.05; } }
    if (s.ihop) { m = [.6, -.2, .9]; br = 1.2; lid = .7; }
    if (this.festT > 0 && !s.dyk) { m = [1.25, .9, 1.15]; br = .9; lid = 1.85; } // fest, också mitt i en dans
    if (s.skadad) { m = [-.45, .2, .72]; br = -.25; lid = .62; } /* träffad: kniper ihop ögonen */ for (let i = 0; i < 3; i++) this.mun[i] += (m[i] - this.mun[i]) * e; this.brow += (br - this.brow) * e; this.lid += (lid - this.lid) * e; this.uMun.value.set(...this.mun, 0); this.look[0] += (lo[0] - this.look[0]) * e * .6; this.look[1] += (lo[1] - this.look[1]) * e * .6;
  }
  syns(v) { this.mesh.visible = this.hm.visible = v; }
}
