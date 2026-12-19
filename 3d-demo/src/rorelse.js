// Rörelsen: springa, hoppa, dubbelhoppa, dra sig upp, klättra, svinga och glida. Ren matematik, inget grafiskt.
const { sin, cos, hypot, min, max, abs, atan2, PI, sqrt, sign } = Math;
export const TYNGD = 27, KROPP = 1.65, RAD = .34;
export const TJEJ = [
  { namn: 'Alma', fart: 8.5, hopp: 10.6, dubbel: 10.9, fall: 1.75, rep: 15, kraft: 8 },        // lätt: högre dubbelhopp och glider längst
  { namn: 'Luna', fart: 9.1, hopp: 10.9, dubbel: 9.5, fall: 2.5, rep: 19, kraft: 12.5 },       // stark: når längre och svingar kraftigare
];
export const vrid = (a, b, k) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return a + d * k; };
export class Rorelse {
  constructor(V) { this.V = V; this.nollstall(V.start); this.vem = 0; this.paraply = false; }
  nollstall([x, y, z]) { Object.assign(this, { x, y, z, vx: 0, vy: 0, vz: 0, yaw: PI, lage: 'luft', mark: false, coyote: 0, buffert: 0, dubbel: true, t: 0, fas: 0, krok: null, snurr: 0, under: null, landT: 9, glid: false, spark: 9, klattning: null, luftT: 0 }); }
  // högsta golvet under (eller strax ovanför) fötterna
  golv(x, z, y, steg = .55) {
    let b = -999, u = null; const V = this.V, g = y + steg;
    for (const o of V.oar) { if (abs(x - o.x) > o.R * 1.4 || abs(z - o.z) > o.R * 1.4) continue; const h = o.topp(x, z); if (h > b && h < g + .25) { b = h; u = o; } }
    for (const k of V.lador) { if (k.av) continue; const t = k.y + k.hy; if (t <= b || t > g) continue; const dx = x - k.x, dz = z - k.z, lx = dx * k.c - dz * k.s, lz = dx * k.s + dz * k.c; if (abs(lx) < k.hx + .16 && abs(lz) < k.hz + .16) { b = t; u = k; } }
    for (const c of V.ror) { if (c.y1 <= b || c.y1 > g) continue; const dx = x - c.x, dz = z - c.z, r = c.r + .14; if (dx * dx + dz * dz < r * r) { b = c.y1; u = c; } }
    return [b, u];
  }
  // knuffar ut kroppen ur väggar. Ger tillbaka sidan man tryckte mot
  vaggar() {
    const V = this.V; let traff = null; const fot = this.y + .5, hu = this.y + KROPP;
    for (const k of V.lador) {
      if (k.av || k.upp || k.y + k.hy < fot || k.y - k.hy > hu) continue; const dx = this.x - k.x, dz = this.z - k.z, ax = k.hx + RAD, az = k.hz + RAD, lx = dx * k.c - dz * k.s, lz = dx * k.s + dz * k.c; if (abs(lx) >= ax || abs(lz) >= az) continue;
      let nx = 0, nz = 0, px = ax - abs(lx), pz = az - abs(lz); if (k.y - k.hy > this.y + 1.2 && this.vy > 0 && min(px, pz) > .3) { this.vy = 0; this.y = k.y - k.hy - KROPP - .01; continue; } if (px < pz) nx = sign(lx) || 1; else nz = sign(lz) || 1; const p = min(px, pz), wx = nx * k.c + nz * k.s, wz = -nx * k.s + nz * k.c; this.x += wx * p; this.z += wz * p; traff = { nx: wx, nz: wz, topp: k.y + k.hy, k };
    }
    for (const c of V.ror) {
      if (c.upp || c.y1 < fot || c.y0 > hu) continue; const dx = this.x - c.x, dz = this.z - c.z, d = hypot(dx, dz), r = c.r + RAD; if (d >= r) continue; if (c.y0 > this.y + 1.2 && this.vy > 0 && r - d > .3) { this.vy = 0; this.y = c.y0 - KROPP - .01; continue; } const nx = d ? dx / d : 1, nz = d ? dz / d : 0; this.x = c.x + nx * r; this.z = c.z + nz * r; traff = { nx, nz, topp: c.y1, k: c };
    }
    for (const o of V.oar) { const dx = this.x - o.x, dz = this.z - o.z; if (abs(dx) > o.R * 1.4 || abs(dz) > o.R * 1.4) continue; const h = o.topp(this.x, this.z); if (h < -900 || this.y > h - .75 || this.y < h - 9) continue; const a = atan2(dz, dx), d = hypot(dx, dz), R = o.kant(a) * (this.y > h - 3 ? 1 : 1 - (h - 3 - this.y) * .04) + RAD; if (d < R && d > R - 4) { this.x = o.x + cos(a) * R; this.z = o.z + sin(a) * R; traff = { nx: cos(a), nz: sin(a), topp: o.topp(o.x + cos(a) * (R - RAD - .7), o.z + sin(a) * (R - RAD - .7)), k: o }; } }
    if (traff) { const v = this.vx * traff.nx + this.vz * traff.nz; if (v < 0) { this.vx -= traff.nx * v; this.vz -= traff.nz * v; } }
    return traff;
  }
  narmasteKrok(kx, kz) {                                                          // ljusblomman man siktar mot
    let b = null, s = 1e9; const r = TJEJ[this.vem].rep;
    for (const k of this.V.krokar) { const dx = k.x - this.x, dy = k.y - this.y - 1.6, dz = k.z - this.z, d = hypot(dx, dy, dz), h = hypot(dx, dz) || 1; if (d > r || dy < 1.5) continue; const fram = (dx * kx + dz * kz) / h, q = d * (1.6 - fram) + (fram < -.3 ? 9 : 0); if (q < s) { s = q; b = k; } }
    return b;
  }
  // in: {x, z (riktning i världen, längd 0..1), hopp, hoppNy, sving, svingNy}. ut(händelse, data) för ljud och damm
  steg(dt, inn, ut) {
    const T = TJEJ[this.vem], il = min(1, hypot(inn.x, inn.z)), ix = inn.x, iz = inn.z; this.t += dt; this.landT += dt; this.spark += dt; this.buffert = inn.hoppNy ? .14 : this.buffert - dt; this.coyote -= dt; this.snurr = max(0, this.snurr - dt * 2.1);
    if (this.under && this.under.dx !== undefined && this.mark) { this.x += this.under.dx; this.y += this.under.dy; this.z += this.under.dz; }        // åker med på det flygande lövet

    if (this.lage === 'kant') {                                                   // drar sig upp över en kant
      const k = this.kant; k.t += dt / .3; const u = min(1, k.t), e = u * u * (3 - 2 * u); this.y = k.y0 + (k.y1 - k.y0) * min(1, e * 1.35); const f = max(0, (u - .45) / .55); this.x = k.x0 + (k.x1 - k.x0) * f; this.z = k.z0 + (k.z1 - k.z0) * f; this.fas = u * .4; if (u >= 1) { this.lage = 'mark'; this.mark = true; this.vy = 0; this.vx = -k.nx * 3; this.vz = -k.nz * 3; this.dubbel = true; this.coyote = .12; } return;
    }
    if (this.lage === 'klatt') {                                                  // murgröna: upp, ner och åt sidan
      const K = this.klattning, a0 = atan2(this.z - K.z, this.x - K.x), nx = cos(a0), nz = sin(a0), upp = -(ix * nx + iz * nz), sid = -ix * nz + iz * nx; this.yaw = vrid(this.yaw, atan2(-nx, -nz), 1 - Math.exp(-14 * dt)); const v = upp * 4.3; this.y += v * dt; let a = a0 + sid * 2.6 * dt / K.r; const d = vrid(0, a - K.a, 1); a = K.a + max(-K.b, min(K.b, d)); const R = K.r + .78; this.x = K.x + cos(a) * R; this.z = K.z + sin(a) * R; this.fas += (abs(v) + abs(sid) * 2) * dt * .26; this.vx = this.vz = 0; this.vy = v;
      if (this.y > K.y1 - 1.1) return this.dra({ nx, nz, topp: K.y1 }, ut, 1.5); if (this.buffert > 0) { this.lage = 'luft'; this.buffert = 0; this.vx = nx * 6; this.vz = nz * 6; this.vy = T.hopp * .9; this.yaw = atan2(nx, nz); this.dubbel = true; this.klattT = .45; ut('hopp'); } else if (this.y < K.y0 + .1 && upp < 0) { this.lage = 'luft'; this.klattT = .3; } return;
    }
    if (this.lage === 'sving') {                                                  // pendel i rep från ljusblomman
      const k = this.krok; this.vy -= TYNGD * .86 * dt; this.vx += ix * T.kraft * dt; this.vz += iz * T.kraft * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.z += this.vz * dt; this.langd += (this.mal - this.langd) * min(1, dt * 5);
      const dx = this.x - k.x, dy = this.y + 1.9 - k.y, dz = this.z - k.z, d = hypot(dx, dy, dz) || 1; if (d > this.langd) { const nx = dx / d, ny = dy / d, nz = dz / d; this.x = k.x + nx * this.langd; this.y = k.y + ny * this.langd - 1.9; this.z = k.z + nz * this.langd; const v = this.vx * nx + this.vy * ny + this.vz * nz; if (v > 0) { this.vx -= nx * v; this.vy -= ny * v; this.vz -= nz * v; } }
      this.vaggar(); const [g] = this.golv(this.x, this.z, this.y, .8); if (this.y < g) { this.y = g; if (this.vy < 0) this.vy = 0; } const h = hypot(this.vx, this.vz); if (h > 1.5) this.yaw = vrid(this.yaw, atan2(this.vx, this.vz), 1 - Math.exp(-5 * dt)); this.fas = .5 + max(-.5, min(.5, (this.vx * sin(this.yaw) + this.vz * cos(this.yaw)) * .05 * (this.vy < 0 ? 1 : -1) + .1));
      if (!inn.sving || this.buffert > 0) { this.lage = 'luft'; this.krok = null; this.buffert = 0; this.vx *= 1.1; this.vz *= 1.1; this.vy = max(this.vy, 0) * 1.02 + 5.4; this.dubbel = true; this.luftT = 0; ut('slapp'); } return;
    }

    /* ---- mark och luft ---- */
    const glid = this.glid = !this.mark && this.paraply && inn.hopp && this.vy < 1.5 && this.luftT > .22 && this.coyote < 0, acc = this.mark ? (il > .1 ? 13 : 16) : glid ? 3.2 : 5.6, v = T.fart * (glid ? 1.08 : 1);
    const k = 1 - Math.exp(-acc * dt), h0 = hypot(this.vx, this.vz); if (this.mark || il > .1 || glid) { const snabb = !this.mark && h0 > v && (this.vx * ix + this.vz * iz) > 0 ? h0 / v : 1; this.vx += (ix * v * snabb - this.vx) * k * (this.mark ? 1 : il > .1 ? 1 : .3); this.vz += (iz * v * snabb - this.vz) * k * (this.mark ? 1 : il > .1 ? 1 : .3); }
    if (il > .12) this.yaw = vrid(this.yaw, atan2(ix, iz), 1 - Math.exp(-(this.mark ? 15 : 8) * dt));
    if (this.buffert > 0 && (this.mark || this.coyote > 0)) { this.vy = T.hopp; this.mark = false; this.coyote = this.buffert = 0; this.hallhopp = true; this.dubbel = true; this.luftT = 0; ut('hopp'); }
    else if (this.buffert > 0 && !this.mark && this.dubbel && inn.hoppNy) { this.vy = T.dubbel; this.dubbel = false; this.buffert = 0; this.snurr = 1; this.luftT = 0; this.hallhopp = true; if (il > .1) { const f = max(hypot(this.vx, this.vz), v * .8); this.vx = ix / il * f; this.vz = iz / il * f; } ut('dubbel'); }
    if (inn.svingNy) { const q = this.narmasteKrok(inn.kx, inn.kz); if (q) { const d = hypot(this.x - q.x, this.y + 1.9 - q.y, this.z - q.z); this.lage = 'sving'; this.krok = q; this.langd = d; this.mal = max(4.2, min(d * .86, q.y - 3)); this.mark = false; this.snurr = 0; const dx = q.x - this.x, dz = q.z - this.z, h = hypot(dx, dz) || 1, s = max(0, 7 - hypot(this.vx, this.vz)); this.vx += dx / h * s; this.vz += dz / h * s; ut('krok'); return; } }
    let g = TYNGD; if (!this.mark) { this.luftT += dt; if (this.hallhopp && this.vy > 0 && !inn.hopp) g *= 2.1; if (abs(this.vy) < 2 && inn.hopp) g *= .62; } this.vy -= g * dt; if (glid) { this.vy = max(this.vy, -T.fall); } this.vy = max(this.vy, -27);
    for (const w of this.V.vindar) if (hypot(this.x - w.x, this.z - w.z) < w.r && this.y > w.y - 1 && this.y < w.y + w.h && glid) this.vy = min(9, this.vy + 46 * dt);
    this.x += this.vx * dt; this.z += this.vz * dt; this.y += this.vy * dt; const tr = this.vaggar(); this.klattT = (this.klattT || 0) - dt;
    if (tr && !tr.k.tr && il > .2 && ix * tr.nx + iz * tr.nz < -.25 * il) {
      const up = tr.topp - this.y; if (!tr.k.inga && up > .3 && up < 1.75 && this.vy < 5 && (!this.mark || up < 1.3) && this.golv(this.x - tr.nx * .9, this.z - tr.nz * .9, tr.topp + .1, .3)[0] > tr.topp - .5) return this.dra(tr, ut);
    }
    if (this.klattT < 0 && il > .15) for (const K of this.V.klatt) { const d = hypot(this.x - K.x, this.z - K.z) - K.r, a = atan2(this.z - K.z, this.x - K.x); if (d < 1.15 && abs(vrid(0, a - K.a, 1)) < K.b + .05 && this.y > K.y0 - 1 && this.y < K.y1 - 1.2 && -(ix * cos(a) + iz * sin(a)) > .3 * il) { this.lage = 'klatt'; this.klattning = K; this.mark = false; this.y = max(this.y, K.y0 + .15); ut('grepp'); return; } }
    const [gy, u] = this.golv(this.x, this.z, max(this.y, this.y - this.vy * dt), this.mark ? .6 : .3), fore = this.mark;
    if (this.vy <= 0 && (this.y <= gy || (fore && this.y - gy < .42 && gy > -900))) { const fart = -this.vy; this.y = gy; this.under = u; this.vy = 0; if (!fore) { this.mark = true; this.landT = fart > 9 ? 0 : .12; this.dubbel = true; this.glid = false; ut('land', fart); } this.mark = true; this.coyote = .13; this.hallhopp = false; this.luftT = 0; }
    else { this.mark = false; this.under = null; }
    this.lage = this.mark ? 'mark' : 'luft'; if (this.mark) this.fas += hypot(this.vx, this.vz) * dt * .212;
    if (this.mark) for (const s of this.V.studs) if (hypot(this.x - s.x, this.z - s.z) < s.r + .2 && abs(this.y - s.y) < .6) { this.vy = 17; this.mark = false; this.lage = 'luft'; this.dubbel = true; this.coyote = 0; s.t = 0; this.hallhopp = false; this.snurr = 1; ut('studs'); }
  }
  dra(tr, ut, in2 = .95) { this.lage = 'kant'; this.glid = false; this.mark = false; this.kant = { t: 0, y0: this.y, y1: tr.topp + .02, x0: this.x, z0: this.z, x1: this.x - tr.nx * in2, z1: this.z - tr.nz * in2, nx: tr.nx, nz: tr.nz }; this.yaw = atan2(-tr.nx, -tr.nz); this.vx = this.vz = this.vy = 0; ut('grepp'); }
}
