// Styrningen. Förlåtande som i Rayman: hoppbuffert, hopp strax efter kanten, hjälp upp på kanter, häng i toppen av hoppet.
import { ljud } from './ljud.js'; import { sikte, tidKvar, tyngd } from './studsvag.js';
const { abs, max, min, sign, atan, hypot } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v));
export const KAN = {
  alma: { max: 7.7, acc: 53, hopp: 12.45, luft: 35, namn: 'Alma' },          // snabbast, kryper genom tunneln
  luna: { max: 7.0, acc: 44, hopp: 12.75, luft: 30, namn: 'Luna', glid: 1 }, // hoppar högst, svävar när man håller in hopp
};
const G = 29.5, KANTTID = .14, NIVA = .26;
const FART = .8; // så länge behåller man extra fart efter en rutschkana, en studs eller en gunga
const MAGNET = 2.0, VILA = .9; // hur fort farten rättas mot nästa studs, och hur länge man får stå på marken innan kombon räknas in
export const PERFEKT = .18; // så här många sekunder före eller efter nedslaget räknas trycket som perfekt
const SMAL = .085, SVAR = 25;
export class Spelare {
  constructor(bana, h) { this.b = bana; this.h = h; this.vem = 'alma'; Object.assign(this, { x: .35, y: bana.mark(.35), vx: 0, vy: 0, dir: 1, mark: true, p: null, kant: 0, buf: 0, hall: false, glid: false, kryp: false, rutsch: false, broms: 0, volt: 0, voltT: 0, snurr: 0, dod: 0, trygg: .35, steg: 0, klar: false, hojd: 0, kedja: 0, sedanLand: 9, sedanStuds: 9, studsV: 0, sedanTryck: 9, spam: false, sikte: null, topp: 0, vilat: 0, markhopp: 0 }); }
  get buffert() { return this.b.rytm ? .22 : .16; }
  // Som i Tony Hawk: ju längre kombo, desto snävare tajming. SMAL är fönstret när kombon är SVAR studsar lång
  get fonster() { return PERFEKT - (PERFEKT - SMAL) * min(1, max(0, this.kedja - 3) / (SVAR - 3)); }
  // perfekt timing: hopp precis vid nedslaget. Varje i rad ger lite högre hopp (bara på banor med rytm)
  itid() { return !!this.b.rytm && !this.spam && this.buf > 0 && this.buffert - this.buf <= this.fonster; }
  perfekt() { const ny = ++this.kedja > this.topp; if (ny) this.topp = this.kedja; this.sikta(true); this.h.perfekt?.(this, this.kedja, ny); }
  // kombon är slut och räknas in, som när man landar ett trick
  inkassera() { const n = this.topp; this.topp = this.kedja = 0; if (n >= 3) this.h.inkassera?.(this, n); }
  // studsvägen: sikta på nästa studshinder. Perfekt studs ger rätt kraft och lite högre toppfart, men styra och träffa gör man själv
  sikta(perfekt) {
    this.sikte = null; const st = perfekt && this.b.stjarnvag?.find(q => !q.tagen && q.x > this.x + 2); if (st && st.x - this.x < 13.8) { this.nodInnan = this.sistNod; this.sikte = sikte(this.x, this.y, st, this.b.takt); this.sikte.perfekt = true; return; } const V = this.b.studsvag; if (!V || this.y > 30 && !this.b.torn || this.vx < -1) return;
    const i0 = V.indexOf(this.sistNod), nyss = i0 >= 0 && abs(V[i0].x - this.x) < 2.6, n = V.find((q, i) => (nyss ? i > i0 : q.x > this.x + 2) && !(q.h && q.h.borta)); if (!n || n.x - this.x > 13.8) return;
    this.nodInnan = this.sistNod; this.sistNod = n; this.sikte = sikte(this.x, this.y, n, this.b.takt); this.sikte.perfekt = perfekt;
  }
  foljSikte(dt) {
    const g = this.sikte, n = g.n; g.t += dt; if (n.sikt) { const m = n.sikt(max(0, g.kvar)); g.mx = m[0]; g.my = m[1]; } else if (n.h) g.mx = n.h.x;
    g.kvar = tidKvar(this.vy, g.my - this.y, this.hall || g.perfekt); if (this.mark && this.sedanLand > this.fonster || this.x > g.mx + 3 || n.h && n.h.borta || g.t > 3) this.sikte = null;
  }
  // systerkastet: den ena slänger upp den andra i luften. En gång per lufttur, och en levande kombo fortsätter
  kast() { const r = this.b.rytm; this.kastad = true; this.sikte = null; if (r) this.sikta(this.kedja > 0); this.vy = this.sikte?.perfekt ? max(9.5, this.sikte.vy) : r ? 11.6 : 12.6; if (abs(this.vx) < 8.5) this.vx += this.dir * 1.4; this.sedanStuds = 9; this.buf = 0; this.kant = 0; this.hoppat = false; this.glid = false; this.voltT = .78; }
  // systrarnas egna konster, en gång per lufttur. Alma dyker rakt ner: tung träff på marken, och en riktigt hög studs på det som studsar. Luna får en vindpuff under paraplyet
  egen() { if (this.mark || this.egenT || this.styr || this.simma || this.vatten || this.dod > 0) return false; this.egenT = 1; this.sikte = null; this.buf = 0; if (this.vem === 'alma') { this.dyk = 1; this.vy = -13; this.vx *= .35; this.voltT = 0; this.glid = false; } else { this.vy = max(this.vy, 0) * .3 + 8.6; this.hoppat = false; this.vx += this.dir * 1.2; this.fartT = FART; } this.h.egen?.(this); return true; }
  // bara ett hopp från marken mellan två studsar. Det andra avslutar kombon (den räknas in, som när man landar i Tony Hawk), och nästa börjar först när man studsat på något (eller stått stilla en stund)
  frånMarken() { if (this.p && (this.p.typ === 'gunga' || this.p.rutsch || this.b.studsvag?.some(n => n.p === this.p))) { this.markhopp = 0; return true; } if (++this.markhopp < 2) return true; this.inkassera(); this.sikte = null; return false; }
  // ett missat tryck sänker kombon ett steg
  miss() { if (this.kedja > 1) this.kedja--; else this.inkassera(); }
  bonus() { return 1 + min(this.kedja, 5) * .03; }
  // studsa på något som inte är en platta, till exempel en rullande boll
  studsa(vy) { this.markhopp = 0; this.kastad = false; this.egenT = 0; const dyk = this.dyk; this.dyk = 0; if (dyk) { this.h.dyk?.(this, true); vy = min(vy * 1.5, max(vy, 21)); } this.fartT = FART; this.studsV = vy; this.sedanStuds = 0; if (this.itid()) { this.buf = 0; this.sedanStuds = 9; this.perfekt(); vy = this.sikte ? this.sikte.vy : vy * 1.08 * this.bonus(); } else { if (this.b.rytm && this.sedanTryck > this.fonster && this.sedanTryck < .45) this.h.miss?.('För tidigt!'); this.sikta(false); } this.vy = vy; }
  yta(x) { return this.b.mark(x); }
  // hamrar man på knappen räknas det inte som perfekt
  tryck() { if (!this.mark && this.sedanStuds > this.fonster && this.sedanStuds < .4) { this.sedanStuds = 9; this.h.miss?.('För sent!'); } this.spam = this.sedanTryck < .15; this.sedanTryck = 0; this.luftT = this.mark ? 9 : 0; this.buf = this.buffert; this.hall = true; } slapp() { this.hall = false; }
  // körs en gång per bild, efter att banan har flyttat sina plattformar
  folj() { const p = this.p; if (this.mark && p) { if (p.typ === 'gunga') this.x += p.vx; this.y = p.yAt(this.x); } }
  lut() { const e = .12, f = this.p ? this.p.yAt : this.b.mark; if (this.p && this.p.typ === 'gunga') return 0; return this.mark ? clamp((f(this.x + e) - f(this.x - e)) / (2 * e), -1.2, 1.2) : 0; }
  landa(p, y) {
    const v = -this.vy; this.y = y; this.kastad = false; this.egenT = 0; if (this.dyk && !(p && p.studs)) { this.dyk = 0; this.h.dyk?.(this, false); } if (abs(this.vx) > KAN[this.vem].max) this.fartT = FART;
    if (p && p.studs) { const f = this.hall ? 1 : .86; this.studsa(p.studs * f * (this.b.rytm ? .95 : 1)); this.mark = false; this.p = null; p.dv += 6 + v * .3; this.kant = 0; this.hoppat = !!this.sikte?.perfekt; this.voltT = this.vy > 13.5 ? .78 : 0; if (p.kast) { this.vy = p.studs; this.vx = p.kast; this.dir = sign(p.kast); this.las = 1.3; } this.h.studs(this, p, f); return true; }
    if (!this.mark && v > 5) this.sedanLand = 0; if (p && p.rutsch && this.kedja > 0) this.buf = 0; if (!this.mark && v > 1.2) { this.h.land(this, v, p); if (p && p.dv !== undefined) p.dv += min(5, v * .28); } this.mark = true; this.p = p; this.vy = 0; this.glid = false; this.hoppat = false; this.voltT = 0; return false;
  }
  steg1(dt, inp) {
    const K = KAN[this.vem], b = this.b, tn = b.tunnel, x0 = this.x, yf = this.y; if (this.dod > 0) { this.sikte = null; return; } this.sedanTryck += dt; this.luftT = (this.luftT ?? 9) + dt; this.fartT = max(0, (this.fartT || 0) - dt); if (this.sikte) this.foljSikte(dt); if (this.styr && this.styr(dt, inp)) { this.buf -= dt; return; } if (this.las > 0) { this.las -= dt; inp = sign(this.vx); if (this.mark) this.las = 0; } const vatten = (b.vatten || []).find(d => this.x > d.x0 && this.x < d.x1 && this.y < d.y + .05) || null; this.vatten = vatten; const simma = !!vatten && vatten.y - b.mark(this.x) > .40; this.buf -= dt; this.kant = this.mark ? KANTTID : this.kant - dt; this.broms = max(0, this.broms - dt);
    const iTunnel = this.x > tn.x0 - .22 && this.x < tn.x1 + .22 && this.y < this.b.mark(this.x) + tn.h - .3; this.kryp = iTunnel && this.vem === 'alma' && this.mark; this.rutsch = !!(this.mark && this.p && this.p.rutsch);
    const lut = this.lut();
    // ---- i sidled ----
    if (this.rutsch) { this.vx += (-lut * 21 + 3) * dt; this.vx = clamp(this.vx, 4.5, 12.5); this.dir = 1; }
    else {
      const mx = !this.mark && inp > 0 && this.sikte?.perfekt ? max(K.max, this.sikte.fart) : (this.kryp ? 3.3 : K.max) * (simma ? .58 : vatten ? .74 : 1) * (this.mark ? 1 - .14 * lut * sign(this.vx) : 1), a = this.mark ? K.acc : K.luft;
      if (inp) { if (sign(inp) !== sign(this.vx) && abs(this.vx) > 2.6 && this.mark && !this.kryp) { if (this.broms <= 0) this.h.broms(this); this.broms = .12; this.vx += inp * a * 1.65 * dt; } else if (abs(this.vx) > mx && sign(this.vx) === sign(inp)) this.vx -= sign(this.vx) * min(abs(this.vx) - mx, (this.kryp ? 40 : this.fartT > 0 ? 3.5 : 7) * dt); else this.vx = clamp(this.vx + inp * a * dt, -max(mx, abs(this.vx)), max(mx, abs(this.vx))); if (!this.broms) this.dir = sign(inp); }
      else { const br = (this.mark ? (abs(this.vx) > K.max ? 16 : abs(this.vx) > 3 ? 24 : 30) : 9) * dt; this.vx = abs(this.vx) <= br ? 0 : this.vx - sign(this.vx) * br; }
    }
    if (!this.mark && inp > 0 && this.sikte?.perfekt && this.sikte.kvar > .05 && this.x < this.sikte.mx) this.vx += (clamp((this.sikte.mx - this.x) / this.sikte.kvar, 3, 12) - this.vx) * min(1, (this.sikte.n.tagen === undefined ? MAGNET : 4.5) * dt);
    // ---- hopp ----
    this.sedanLand += dt; if (this.sedanStuds <= this.fonster && this.sedanStuds + dt > this.fonster) this.miss(); /* studsade utan att trycka i tid */ this.sedanStuds += dt; this.vilat = this.mark && !this.rutsch ? (this.vilat || 0) + dt : 0; if (this.vilat > VILA) { this.markhopp = 0; if (this.topp) this.inkassera(); }
    if (!this.mark && this.sedanStuds < this.fonster && this.buf > this.buffert - this.fonster && this.b.rytm && !this.spam && this.vy > 0) { this.sedanStuds = 9; this.buf = 0; this.sistNod = this.nodInnan; this.perfekt(); if (this.sikte) { this.vy = this.sikte.vy; this.hoppat = true; } else this.vy += this.studsV * (1.08 * this.bonus() - 1); }
    if (this.buf > 0 && this.kant > 0 && !this.kryp && !(this.rutsch && this.kedja > 0 && this.p.rutsch)) { if (this.p && (this.p.typ === 'gunga' || this.rutsch)) this.fartT = FART; const pv = this.p && this.p.typ === 'gunga' ? this.p.vx / max(this.h.dt, .004) : 0; this.vx += clamp(pv * .7, -2.5, 2.5); if (this.b.rytm && !this.frånMarken()) this.sikta(false); else if (this.sedanLand <= this.fonster && this.itid()) this.perfekt(); else if (this.b.rytm) this.sikta(false); /* ett vanligt hopp från marken håller kombon vid liv */ else this.sikte = null; this.sedanLand = 9; this.vy = this.sikte?.perfekt && this.kedja ? this.sikte.vy : K.hopp * (this.b.rytm ? .95 : 1) * this.bonus() + (this.rutsch ? 1.5 : 0) + min(1.5, max(0, abs(this.vx) - K.max) * .35) + (this.simma && this.vatten ? b.simHopp || 0 : 0); this.mark = false; if (this.p && this.p.dv !== undefined) this.p.dv += 1.6; this.p = null; this.kant = 0; this.buf = 0; this.hoppat = true; this.h.hopp(this); }
    // ---- i luften ----
    if (!this.mark) {
      const fri = this.sikte?.perfekt && this.x < this.sikte.mx + .5, upp = this.vy > 0, g = this.b.rytm ? (upp && this.hoppat && !this.hall && !fri ? G * 1.5 : tyngd(this.vy, this.hall || fri)) : upp ? (this.hoppat && !this.hall ? G * 2.15 : abs(this.vy) < 2.5 && this.hall ? G * .52 : G) : abs(this.vy) < 2.5 && this.hall ? G * .58 : G * 1.28; this.vy = max(this.vy - (this.dyk ? 95 : g) * dt, this.dyk ? -25 : -17.5);
      const gl = K.glid && !this.dyk && this.hall && this.vy < 0 && !fri && !(this.sikte && this.sedanTryck < this.buffert); /* trycker man strax före en studs ska paraplyet inte bromsa */ if (gl && this.vy < -2.3) this.vy = min(-2.3, this.vy + 75 * dt); if (gl !== this.glid) this.glid = gl && this.vy < -.6;
      if (this.voltT > 0) { this.voltT -= dt; }
    } else this.vy = 0;
    this.x = clamp(this.x + this.vx * dt, b.minX, b.maxX); this.y += this.vy * dt;
    // stängsel och lanterniner går inte att springa igenom
    if (b.vaggar) for (const w of b.vaggar) if (this.x > w.x0 - .24 && this.x < w.x1 + .24 && this.y < w.y - .30 && this.y > (w.y0 ?? -9) && !(x0 > w.x0 - .23 && x0 < w.x1 + .23)) { this.x = x0 < w.x0 ? w.x0 - .24 : w.x1 + .24; this.vx = 0; }
    // tunnelns väggar
    if (this.y < this.b.mark(this.x) + tn.h - .06) { const inne = this.x > tn.x0 - .25 && this.x < tn.x1 + .25; if (inne && (this.vem === 'luna' || (!this.mark && this.y > this.b.mark(this.x) + .35)) && !(x0 > tn.x0 - .24 && x0 < tn.x1 + .24)) { this.x = x0 < tn.x0 ? tn.x0 - .25 : tn.x1 + .25; this.vx = 0; } }
    const my = b.mark(this.x);
    // ---- landa och följa marken ----
    if (this.mark) {
      if (simma) { const ys = vatten.y - .80; this.y += (ys - this.y) * min(1, dt * 10); this.vy = 0; this.p = null; this.hoppat = false; this.voltT = 0; this.glid = false; }
      else {
      const p = this.p; let y = p && this.x >= p.x0 - .12 && this.x <= p.x1 + .12 ? p.yAt(clamp(this.x, p.x0, p.x1)) : null, ny = p;
      if (p && y === null) { for (const q of b.plattor) if (q !== p && !q.studs && this.x >= q.x0 - .05 && this.x <= q.x1 + .05 && abs(q.yAt(this.x) - this.y) < NIVA) { y = q.yAt(this.x); ny = q; break; } if (y === null && abs(my - this.y) < NIVA) { y = my; ny = null; } if (y === null) { this.mark = false; this.kant = KANTTID; if (p.typ === 'gunga') this.fartT = FART; if (p.rutsch && this.vx > 4) { this.fartT = FART; this.vy = clamp(this.vx * .55, 0, 6.4); this.h.flyg(this); if (this.kedja > 0) { this.sikta(true); if (this.sikte) { this.vy = this.sikte.vy; this.vx = min(this.vx, this.sikte.fart); this.hoppat = false; } } } this.p = null; } }
      else if (!p) { if (my > this.y + .5) { this.x = x0; this.vx = 0; y = this.y; } else if (my < this.y - .05 - abs(this.vx) * dt * 1.5) { this.mark = false; this.kant = KANTTID; } else y = my; }
      if (this.mark) { this.y = y; this.p = ny; if (ny) { ny.last = 1; if (ny.bro) ny.lx = this.x; } }
      }
    } else if (this.vy <= 0) {
      const ys = simma ? vatten.y - .80 : 1e9;
      if (simma && this.y <= ys) { this.y = ys; this.vy = 0; this.mark = true; this.p = null; this.glid = false; this.hoppat = false; this.voltT = 0; this.kryp = false; this.h.dopp(this, vatten.y); }
      else {
      let bast = null, by = -99; for (const p of b.plattor) { const extra = p.studs ? (b.rytm ? .45 : .32) : .14; if (this.x < p.x0 - extra || this.x > p.x1 + extra) continue; const y = p.yAt(clamp(this.x, p.x0, p.x1)), ny = (x0 < p.x0 - .14 || x0 > p.x1 + .14) && !p.studs ? .30 : .03; if (yf >= y - ny - max(0, p.vy || 0) && this.y <= y && y > by) { bast = p; by = y; } }
      if (bast && by > my) this.landa(bast, by); else if (this.y <= my) this.landa(null, my);
      }
    } else if (this.y < my - .6) { this.x = x0; this.vx = 0; }
    this.simma = simma && this.mark;
    this.hojd = this.y > 30 && !this.b.torn ? 0 : this.y - max(my, -.15);

    if (this.mark && !this.p && !vatten) this.trygg = this.x; else if (this.mark && this.p && !this.p.stock && this.p.typ !== 'gunga' && !vatten) this.trygg = this.x;
    if (this.mark && !this.rutsch && !(simma && this.simma)) { this.steg += abs(this.vx) * dt; if (this.steg > (this.kryp ? .6 : 1.42)) { this.steg = 0; if (abs(this.vx) > 1) this.h.steg(this); } }
  }
  ater() { this.sikte = null; this.x = this.trygg; this.y = this.b.mark(this.x); this.p = null; let b = null; for (const p of this.b.plattor) if (!p.studs && this.x >= p.x0 && this.x <= p.x1 && p.yAt(this.x) > this.y && p.tryggY === undefined && this.b.tunnel.x0 > this.x | this.b.tunnel.x1 < this.x) b = p; this.vx = this.vy = 0; this.mark = true; this.dod = 0; }
}
