// Rörelsekänsla utan att påverka spelarfysiken. Ett lager mellan den verkliga
// hastigheten och kroppens poser. Fungerar likadant vid 30/60/120 Hz.
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mjuk = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const folj = (v, mal, hz, dt) => v + (mal - v) * -Math.expm1(-hz * dt);

export class Rorelsebild {
  constructor() { this.noll(); }
  noll() {
    this.fart = this.riktning = null;
    this.acc = this.driv = this.avstamp = this.broms = this.vand = this.luft = this.lut = 0;
  }
  steg(dt, s, aktiv = true) {
    if (!aktiv || !Number.isFinite(s.vx) || !(s.max > 0) || !(dt > 0)) { this.noll(); return null; }
    const tid = Math.min(dt, .05), fart = Math.abs(s.vx), norm = fart / s.max;
    // vx är relativ till figurens framåtriktning. Derivera FARTEN, inte
    // den signerade vx: ett riktningsbyte får aldrig se ut som ett farthopp.
    const delta = this.fart === null ? 0 : (fart - this.fart) / dt;
    const byte = this.riktning !== null && s.dir !== this.riktning;
    this.fart = fart; this.riktning = s.dir;
    this.acc = folj(this.acc, clamp(delta, -65, 65), 15, tid);
    this.vand = byte ? 1 : folj(this.vand, 0, 9, tid);
    const fram = Math.max(0, s.vx) / s.max, bak = s.vx < -.2;
    const driv = mjuk(.35, .97, fram);
    const start = s.mark && !s.broms && !bak ? mjuk(4, 36, this.acc) * (1 - mjuk(.76, 1.05, norm)) : 0;
    const stopp = s.mark ? Math.max(s.broms || bak ? 1 : 0, mjuk(6, 32, -this.acc) * mjuk(.04, .35, norm)) : 0;
    this.driv = folj(this.driv, s.mark ? driv : 0, 12, tid);
    this.avstamp = folj(this.avstamp, start, 18, tid);
    this.broms = folj(this.broms, stopp, stopp > this.broms ? 22 : 14, tid);
    // Farten som bars med in i hoppet öppnar posen gradvis. Stående hopp
    // och Lunas paraply behåller sina egna poser.
    this.luft = folj(this.luft, s.mark ? driv : mjuk(.17, 1, fram), 11, tid);
    const lut = s.mark
      ? .065 * this.driv + .16 * this.avstamp - .17 * this.broms
      : .055 * this.luft * (1 - mjuk(7, 16, -s.vy));
    this.lut = folj(this.lut, lut, 16, tid);
    return this;
  }
}
