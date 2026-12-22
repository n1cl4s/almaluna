// Styrningen. Förlåtande som i Rayman: hoppbuffert, hopp strax efter kanten, hjälp upp på kanter, häng i toppen av hoppet.
import { mark } from './bana.js'; import { ljud } from './ljud.js';
const { abs, max, min, sign, atan, hypot } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v));
export const KAN = {
  alma: { max: 7.7, acc: 53, hopp: 12.45, luft: 35, namn: 'Alma' },          // snabbast, kryper genom tunneln
  luna: { max: 7.0, acc: 44, hopp: 12.75, luft: 30, namn: 'Luna', glid: 1 }, // hoppar högst, svävar när man håller in hopp
};
const G = 29.5, BUFFERT = .16, KANTTID = .14, NIVA = .26;
export class Spelare {
  constructor(bana, h) { this.b = bana; this.h = h; this.vem = 'alma'; Object.assign(this, { x: .35, y: bana.mark(.35), vx: 0, vy: 0, dir: 1, mark: true, p: null, kant: 0, buf: 0, hall: false, glid: false, kryp: false, rutsch: false, broms: 0, volt: 0, voltT: 0, snurr: 0, dod: 0, trygg: .35, steg: 0, klar: false, hojd: 0, klattra: false, klattraTrad: null, klattraSida: 1, klattraVel: 0, klattraFas: 0, klattraSparr: 0, treHopp: 0 }); }
  yta(x) { return this.b.mark(x); }
  tryck() { this.buf = BUFFERT; this.hall = true; } slapp() { this.hall = false; }
  // körs en gång per bild, efter att banan har flyttat sina plattformar
  folj() { const p = this.p; if (this.mark && p) { if (p.typ === 'gunga') this.x += p.vx; this.y = p.yAt(this.x); } }
  lut() { const e = .12, f = this.p ? this.p.yAt : mark; if (this.p && this.p.typ === 'gunga') return 0; return this.mark ? clamp((f(this.x + e) - f(this.x - e)) / (2 * e), -1.2, 1.2) : 0; }
  landa(p, y) {
    const v = -this.vy; this.y = y;
    if (p && p.studs) { const f = this.hall ? 1 : .86; this.vy = p.studs * f; this.mark = false; this.p = null; p.dv += 6 + v * .3; this.kant = 0; this.hoppat = false; this.voltT = this.vy > 13.5 ? .78 : 0; if (p.kast) { this.vy = p.studs; this.vx = p.kast; this.dir = sign(p.kast); this.las = 1.3; } this.h.studs(this, p, f); return true; }
    if (!this.mark && v > 1.2) { this.h.land(this, v, p); if (p && p.dv !== undefined) p.dv += min(5, v * .28); } this.mark = true; this.p = p; this.vy = 0; this.glid = false; this.hoppat = false; this.voltT = 0; return false;
  }
  steg1(dt, inp) {
    const K = KAN[this.vem], b = this.b, tn = b.tunnel, x0 = this.x, yf = this.y; if (this.dod > 0) { this.klattra = false; this.klattraTrad = null; return; }
    // ---- klättra på trädstam: håll in mot stammen för att klättra upp, ut från den för att klättra ner, hoppa för att kasta dig ut ----
    if (this.klattra && this.klattraTrad) {
      const t = this.klattraTrad, sida = this.klattraSida, mot = inp === sida ? 1 : inp === -sida ? -1 : 0;
      this.buf -= dt; this.klattraSparr = 0;
      const mal = mot > 0 ? 2.75 : mot < 0 ? -3.35 : 0;
      this.klattraVel += (mal - this.klattraVel) * (1 - Math.exp(-15 * dt));
      if (mot) this.klattraFas += dt * (mot > 0 ? 1.38 : 1.02);
      this.x = t.x - sida * .28; this.y = clamp(this.y + this.klattraVel * dt, t.bas, t.topp);
      this.vx = 0; this.vy = 0; this.dir = sida; this.mark = false; this.p = null; this.glid = false; this.rutsch = false; this.kryp = false; this.broms = 0; this.simma = false; this.hojd = this.y - max(mark(this.x), -.15);
      if (this.buf > 0) {
        const bort = -sida, extra = inp === bort ? 1.25 : 0;
        Object.assign(this, { klattra: false, klattraTrad: null, klattraVel: 0, klattraSparr: .32, buf: 0, treHopp: 1, vx: bort * (5.1 + extra), vy: inp === sida ? 11.25 : 10.6, dir: bort, mark: false, p: null, hoppat: true, kant: 0 });
        this.h.hopp(this); return;
      }
      if (this.y >= t.topp - .002) {
        Object.assign(this, { y: t.topp, x: t.x + sida * .56, klattra: false, klattraTrad: null, klattraVel: 0, klattraSparr: .28, mark: true, p: t.platta, vx: 0, vy: 0, dir: sida, treHopp: 0, klattraFas: 0 });
        this.h.topp?.(this, t); return;
      }
      if (this.y <= t.bas + .002) {
        Object.assign(this, { y: t.bas, x: t.x - sida * .62, klattra: false, klattraTrad: null, klattraVel: 0, klattraSparr: .25, mark: true, p: null, vx: 0, vy: 0 });
        this.h.klattraNer?.(this, t); return;
      }
      return;
    }
    this.klattraSparr = max(0, this.klattraSparr - dt);
    if (this.klattraSparr <= 0 && this.b.klattra?.length && this.dod <= 0) {
      for (const t of this.b.klattra) { const dx = t.x - this.x; if (abs(dx) < .72 && dx * inp > .001 && this.y >= t.bas - .12 && this.y <= t.topp - .3 && this.p?.typ !== 'gren' && !this.simma) { Object.assign(this, { klattra: true, klattraTrad: t, klattraSida: sign(dx) || inp, klattraVel: 0, klattraFas: 0, x: t.x - (sign(dx) || inp) * .28, y: max(this.y, t.bas), vx: 0, vy: 0, mark: false, p: null, kant: 0, buf: 0, glid: false, rutsch: false, kryp: false, broms: 0, treHopp: 0 }); this.h.grepp?.(this, t); return; } }
    }
    if (this.styr && this.styr(dt)) { this.buf -= dt; return; } if (this.las > 0) { this.las -= dt; inp = sign(this.vx); if (this.mark) this.las = 0; } const vatten = (b.vatten || []).find(d => this.x > d.x0 && this.x < d.x1 && this.y < d.y + .05) || null; this.vatten = vatten; const simma = !!vatten && vatten.y - b.mark(this.x) > .40; this.buf -= dt; this.kant = this.mark ? KANTTID : this.kant - dt; this.broms = max(0, this.broms - dt);
    const iTunnel = this.x > tn.x0 - .22 && this.x < tn.x1 + .22 && this.y < this.b.mark(this.x) + tn.h - .3; this.kryp = iTunnel && this.vem === 'alma' && this.mark; this.rutsch = !!(this.mark && this.p && this.p.rutsch);
    const lut = this.lut();
    // ---- i sidled ----
    if (this.rutsch) { this.vx += (-lut * 21 + 3) * dt; this.vx = clamp(this.vx, 4.5, 12.5); this.dir = 1; }
    else {
      const mx = (this.kryp ? 3.3 : K.max) * (simma ? .58 : vatten ? .74 : 1) * (this.mark ? 1 - .14 * lut * sign(this.vx) : 1), a = this.mark ? K.acc : K.luft * (this.treHopp ? 1.42 : 1);
      if (inp) { if (sign(inp) !== sign(this.vx) && abs(this.vx) > 2.6 && this.mark && !this.kryp) { if (this.broms <= 0) this.h.broms(this); this.broms = .12; this.vx += inp * a * 1.65 * dt; } else if (abs(this.vx) > mx && sign(this.vx) === sign(inp)) this.vx -= sign(this.vx) * min(abs(this.vx) - mx, (this.kryp ? 40 : 7) * dt); else this.vx = clamp(this.vx + inp * a * dt, -max(mx, abs(this.vx)), max(mx, abs(this.vx))); if (!this.broms) this.dir = sign(inp); }
      else { const br = (this.mark ? (abs(this.vx) > 3 ? 24 : 30) : 9) * dt; this.vx = abs(this.vx) <= br ? 0 : this.vx - sign(this.vx) * br; }
    }
    // ---- hopp ----
    if (this.buf > 0 && this.kant > 0 && !this.kryp) { const pv = this.p && this.p.typ === 'gunga' ? this.p.vx / max(this.h.dt, .004) : 0; this.vx += clamp(pv * .7, -2.5, 2.5); if (this.p?.typ === 'gren') { this.treHopp = 1; this.vx += this.dir * 1.05; } this.vy = K.hopp + (this.rutsch ? 1.5 : 0) + (this.p?.typ === 'gren' ? .6 : 0); this.mark = false; if (this.p && this.p.dv !== undefined) this.p.dv += 1.6; this.p = null; this.kant = 0; this.buf = 0; this.hoppat = true; this.h.hopp(this); }
    // ---- i luften ----
    if (!this.mark) {
      const upp = this.vy > 0; let g = upp ? (this.hoppat && !this.hall ? G * 2.15 : abs(this.vy) < 2.5 && this.hall ? G * .52 : G) : abs(this.vy) < 2.5 && this.hall ? G * .58 : G * 1.28; if (this.treHopp) g *= upp ? .92 : .84; this.vy = max(this.vy - g * dt, -17.5);
      const gl = K.glid && this.hall && this.vy < 0; if (gl && this.vy < -2.3) this.vy = min(-2.3, this.vy + 75 * dt); if (gl !== this.glid) this.glid = gl && this.vy < -.6;
      if (this.voltT > 0) { this.voltT -= dt; }
    } else this.vy = 0;
    this.x = clamp(this.x + this.vx * dt, b.minX, b.maxX); this.y += this.vy * dt;
    // tunnelns väggar
    if (this.y < this.b.mark(this.x) + tn.h - .06) { const inne = this.x > tn.x0 - .25 && this.x < tn.x1 + .25; if (inne && (this.vem === 'luna' || (!this.mark && this.y > this.b.mark(this.x) + .35)) && !(x0 > tn.x0 - .24 && x0 < tn.x1 + .24)) { this.x = x0 < tn.x0 ? tn.x0 - .25 : tn.x1 + .25; this.vx = 0; } }
    const my = b.mark(this.x);
    // ---- landa och följa marken ----
    if (this.mark) {
      if (simma) { const ys = vatten.y - .80; this.y += (ys - this.y) * min(1, dt * 10); this.vy = 0; this.p = null; this.hoppat = false; this.voltT = 0; this.glid = false; }
      else {
      const p = this.p; let y = p && this.x >= p.x0 - .12 && this.x <= p.x1 + .12 ? p.yAt(clamp(this.x, p.x0, p.x1)) : null, ny = p;
      if (p && y === null) { for (const q of b.plattor) if (q !== p && !q.studs && this.x >= q.x0 - .05 && this.x <= q.x1 + .05 && abs(q.yAt(this.x) - this.y) < NIVA) { y = q.yAt(this.x); ny = q; break; } if (y === null && abs(my - this.y) < NIVA) { y = my; ny = null; } if (y === null) { this.mark = false; this.kant = KANTTID; if (p.typ === 'gren') this.treHopp = 1; if (p.rutsch && this.vx > 4) { this.vy = clamp(this.vx * .55, 0, 6.4); this.h.flyg(this); } this.p = null; } }
      else if (!p) { if (my > this.y + .5) { this.x = x0; this.vx = 0; y = this.y; } else if (my < this.y - .05 - abs(this.vx) * dt * 1.5) { this.mark = false; this.kant = KANTTID; } else y = my; }
      if (this.mark) { this.y = y; this.p = ny; if (ny) { ny.last = 1; if (ny.bro) ny.lx = this.x; } }
      }
    } else if (this.vy <= 0) {
      const ys = simma ? vatten.y - .80 : 1e9;
      if (simma && this.y <= ys) { this.y = ys; this.vy = 0; this.mark = true; this.p = null; this.glid = false; this.hoppat = false; this.voltT = 0; this.kryp = false; this.h.dopp(this, vatten.y); }
      else {
      let bast = null, by = -99; for (const p of b.plattor) { if (this.x < p.x0 - .14 || this.x > p.x1 + .14) continue; const y = p.yAt(clamp(this.x, p.x0, p.x1)), ny = (x0 < p.x0 - .14 || x0 > p.x1 + .14) && !p.studs ? .30 : .03; if (yf >= y - ny - max(0, p.vy || 0) && this.y <= y && y > by) { bast = p; by = y; } }
      if (bast && by > my) this.landa(bast, by); else if (this.y <= my) this.landa(null, my);
      }
    } else if (this.y < my - .6) { this.x = x0; this.vx = 0; }
    this.simma = simma && this.mark;
    this.hojd = this.y - max(my, -.15);

    if (this.mark && !this.p && !vatten) this.trygg = this.x; else if (this.mark && this.p && !this.p.stock && this.p.typ !== 'gunga' && !vatten) this.trygg = this.x;
    if (this.mark && !this.rutsch && !(simma && this.simma)) { this.steg += abs(this.vx) * dt; if (this.steg > (this.kryp ? .6 : 1.42)) { this.steg = 0; if (abs(this.vx) > 1) this.h.steg(this); } }
  }
  ater() { this.x = this.trygg; this.y = this.b.mark(this.x); this.p = null; let b = null; for (const p of this.b.plattor) if (!p.studs && this.x >= p.x0 && this.x <= p.x1 && p.yAt(this.x) > this.y && p.tryggY === undefined && this.b.tunnel.x0 > this.x | this.b.tunnel.x1 < this.x) b = p; this.vx = this.vy = 0; this.mark = true; this.dod = 0; this.treHopp = 0; this.klattra = false; this.klattraTrad = null; this.klattraVel = 0; this.klattraSparr = .2; }
}
