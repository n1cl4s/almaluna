import { FEEL, friTyngd, trickTyngd, snabbNer, trickAvstamp } from './feel.js';
// Styrningen. Förlåtande som i Rayman: hoppbuffert, hopp strax efter kanten, hjälp upp på kanter, häng i toppen av hoppet.
import { lopaccel } from './lopfart.js'; import { ljud } from './ljud.js'; import { sikte, tidKvar, tyngd, kraft, STD } from './studsvag.js';
const { abs, max, min, sign, atan, hypot, sin, PI, atan2, exp, sqrt } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v));
export const KAN = {
  alma: { max: 7.7, acc: 53, hopp: 12.45, luft: 42, namn: 'Alma' },          // snabbast, kryper genom tunneln
  luna: { max: 7.0, acc: 44, hopp: 12.75, luft: 38, namn: 'Luna', glid: 1 }, // hoppar högst, svävar när man håller in hopp
};
const SPRINT = .24; // så mycket snabbare blir hon
const RESPONS = 1.10, G = 29.5, KANTTID = .14 * RESPONS, NIVA = .26;
const MARKBROMS = [24, 38, 46], LUFTBROMS = 12, LUFTVAND = 1.6;
const FART = 1.2; // så länge behåller man extra fart efter en rutschkana, en studs eller en gunga
const MAGNET = 2.0, VILA = .9; // hur fort farten rättas mot nästa studs, och hur länge man får stå på marken innan kombon räknas in
const ANSATS = 2.8; // meter att springa på innan kanten, efter ett fall
export const PERFEKT = .16; // så här många sekunder före eller efter nedslaget räknas trycket som perfekt
const SMAL = .045, SVAR = 5.5;
// Nästan i tid är "bra": kombon lever vidare men växer inte, och studsen är en vanlig studs. BRA är hur många sekunder utanför det perfekta som räknas, och BRARAD hur många bra i rad kombon tål.
// Efter det är det en miss, som räknar in kombon. TUMME: på pekskärm kommer trycket fram lite sent, så där får det vara det
const BRA = .07, BRARAD = 2, TUMME = typeof matchMedia !== 'undefined' && matchMedia('(pointer:coarse)').matches ? .02 : 0;
// Tröttheten, som i Tony Hawk 2: varje perfekt studs tar på krafterna hos den som hoppar, och hoppen blir kortare. Systern vilar så länge, så ett systerkast ger nya krafter.
// KORT är hur många meter för kort den tröttaste studsen blir, ORK vad en studs kostar, VILAR vad den andra får tillbaka per studs, och HAMTA hur många sekunder det tar att hämta sig när kombon är slut.
const LAGST = .93; // hoppets fart när benen är som tröttast: 14 % lägre hopp
const ORK = .1, VILAR = .035, HAMTA = 2.2, KORT = 2.2, FRISK = .2;
// Kanthäng: hinner händerna precis upp på kanten hänger hon kvar, och framåt (eller hopp) klättrar upp. KROPP är hur långt fötterna hänger under kanten,
// GREPP hur mycket för lågt och hur långt utanför kanten hon får vara, VANTA hur länge hon hänger innan hon kan klättra och KLATTRA hur lång tid det tar
const KROPP = 1.58, GREPP = [.26, 1.5, .42], VANTA = .26, KLATTRA = .54, NER = .46;
export class Spelare {
  constructor(bana, h) { this.b = bana; this.h = h; this.vem = 'alma'; Object.assign(this, { x: .35, y: bana.mark(.35), vx: 0, vy: 0, dir: 1, mark: true, p: null, kant: 0, buf: 0, hall: false, glid: false, kryp: false, rutsch: false, broms: 0, volt: 0, voltT: 0, snurr: 0, dod: 0, trygg: .35, steg: 0, klar: false, hojd: 0, kedja: 0, sedanLand: 9, sedanStuds: 9, studsV: 0, sedanTryck: 9, spam: false, sikte: null, topp: 0, vilat: 0, markhopp: 0, braRad: 0, slit: { alma: 0, luna: 0 } }); }
  get g() { return this.b.spanst || STD; }
  friHopp() { return !this.mark && this.hoppat && !this.sikte?.perfekt && !this.g.kontakt && !this.dyk && !this.kastad && !this.egenT && !this.skate && !this.vatten && !this.las && !this.trickAktiv; }
  friStuds() { return !this.mark && this.studsFri && !this.trickAktiv && !this.sikte?.perfekt && !this.b.takt && !this.g.kontakt && !this.dyk && !this.skate && !this.vatten && !this.las; }
  trickPa() { return !this.mark && this.trickAktiv && !this.sikte?.perfekt && !this.g.kontakt && !this.dyk && !this.skate && !this.vatten; }
  fallHojd(prognos = false) {
    const start = this.hoppY ?? this.y;
    const topp = max(this.luftTopp ?? this.y, this.y);
    // Forecast an apex only for the existing landing-assist estimate; the actual gravity uses the measured peak.
    const extra = prognos && this.vy > 0 ? this.vy*this.vy/(2*friTyngd(this.vy,this.hall,this.b.rytm,this.g,G)) : 0;
    return max(0,topp-start,topp-this.y,this.y-start+extra);
  }
  snabbFall(v,hojd) { return this.vem === 'luna' && this.hall || this.glid ? 1 : snabbNer(v,hojd); }
  friGrav(prognos = false) {
    const hopp = this.friHopp(), studs = this.friStuds();
    if (!hopp && !studs) return null;
    const hojd = this.fallHojd(prognos);
    return v => {
      const bas = hopp ? friTyngd(v,this.hall,this.b.rytm,this.g,G) : this.b.rytm ? tyngd(v,this.hall,this.g) :
        abs(v)<2.5 && this.hall ? G*(v>0 ? .52 : .58) : v>0?G:G*1.28;
      return bas*this.snabbFall(v,hojd);
    };
  }
  trickLuft() { if (!this.g.kontakt && !this.sikte?.perfekt) { this.trickT = 1.15; this.trickAktiv = true; this.luftTopp=max(this.luftTopp ?? this.y,this.y); } }

  vaggStudsa(w, d) {
    if (!w.studsVagg || this.mark || this.buf <= 0 || this.vaggStudsad || this.dyk || this.vatten || this.skate || this.styrd || this.sikte?.perfekt || this.g.kontakt) return false;
    this.vaggStudsad = true; this.sikte = null; this.buf = this.kant = 0;
    this.dir = d; this.vx = d * 7.5; this.vy = Math.min(14,Math.max(11.5,9.5+Math.max(0,this.vy)*.35));
    this.hoppat = false; this.glid = false; this.fartT = FART; this.las = .14;
    this.trickLuft(); this.h.vaggstuds?.(this); return true;
  }

  // hur trött den som hoppar är: 0 de första studsarna, 1 när benen är helt slut
  get trott() { const u = clamp((this.slit[this.vem] - FRISK) / (1 - FRISK)); return u * u * (3 - 2 * u) * .5 + u * .5; }
  get buffert() { return (this.b.rytm ? .22 : .16) * RESPONS; }
  // Som i Tony Hawk: ju längre kombo, desto snävare tajming. Fönstret krymper mot SMAL, fortast i början: efter SVAR studsar är två tredjedelar av vägen gången
  get fonster() { return this.snall ? .30 : SMAL + (PERFEKT - SMAL) * Math.exp(-this.kedja / SVAR); }
  // samma sak efter nedslaget
  get sent() { return this.fonster + TUMME; }
  // nästan i tid. Ger false när kombon redan har räddats så många gånger den tål
  bra() { if (this.spam || this.kedja && this.braRad >= BRARAD) return false; if (this.kedja) this.braRad++; this.sedanStuds = 9; this.h.bra?.(this, this.kedja); return true; }
  // perfekt timing: hopp precis vid nedslaget. Varje i rad ger lite högre hopp (bara på banor med rytm)
  itid() { return !!this.b.rytm && !this.spam && this.buf > 0 && this.buffert - this.buf <= this.fonster; }
  // simma under ytan: hon dyker ner med farten hon hade, vänder mjukt och glider sedan i långa vågor en bit under ytan. Hopp nära ytan tar henne ut igen
  // skumgropen: fritt åt alla håll som i Månsjön, med samma tröghet och glid. Hon ligger precis under kuberna, och hopp tar henne alltid upp ur gropen
  skumsteg(dt, inp, v) { const vk = this.vek || [inp, 0], L = min(1, Math.hypot(vk[0], vk[1])), pa = L > .1, k = 1 - exp(-(pa ? 3.6 : 1.25) * dt), upp = v.y - .95, ner = v.y - 1.85; this.simF = (this.simF || 0) + dt * 2;
    this.vx += ((pa ? vk[0] * 6.1 : 0) - this.vx) * k; this.simV = (this.simV || 0) + ((pa && abs(vk[1]) > .15 ? vk[1] * 4.4 : (v.y - 1.38 - this.y) * 1.6 + .12 * sin(this.simF)) - (this.simV || 0)) * k; this.y += this.simV * dt; if (this.y < ner) { this.y += (ner - this.y) * (1 - exp(-14 * dt)); this.simV = max(this.simV, 0); } else if (this.y > upp) { this.y = upp; this.simV = min(0, this.simV); }
    const x = this.x + this.vx * dt; if (x < v.x0 + .4 || x > v.x1 - .4) { this.x = clamp(this.x, v.x0 + .4, v.x1 - .4); this.vx = 0; } if (abs(this.vx) > .5) this.dir = sign(this.vx); this.broms = 0;
    this.lutar = (this.lutar || 0) + (clamp(atan2(this.simV, max(1.5, abs(this.vx))), -.9, .9) - (this.lutar || 0)) * (1 - exp(-9 * dt)); this.vrid = 0; Object.assign(this, { vy: 0, p: null, hoppat: false, voltT: 0, glid: false, kryp: false }); }
  dyksteg(dt, v) { const f = abs(this.vx), bo = this.b.mark(this.x) + .30; this.simF = (this.simF || 0) + dt * (1.6 + f * .52); const mal = v.y - 1.62 + (.05 + .035 * min(5, f)) * sin(this.simF); this.simV = (this.simV || 0) + ((mal - this.y) * 19 - (this.simV || 0) * 4.6) * dt; this.y += this.simV * dt; if (this.y < bo) { this.y = bo; this.simV = max(0, this.simV); }
    this.lutar = (this.lutar || 0) + (clamp(atan2(this.simV, max(1.5, f)), -1.15, .8) - (this.lutar || 0)) * (1 - exp(-9 * dt)); this.vrid = 0; Object.assign(this, { vy: 0, p: null, hoppat: false, voltT: 0, glid: false, kryp: false }); }
  /** namn och bas: vad tricket heter och är värt, se poang.js. Utan namn är det en vanlig studs, bas 0 är inget trick alls */
  perfekt(namn, bas) { this.studsFri = false; this.trickAktiv = false; this.trickT = 0; this.braRad = 0; const ny = ++this.kedja > this.topp; if (ny) this.topp = this.kedja; const a = this.vem === 'alma' ? 'luna' : 'alma'; this.slit[this.vem] = min(1, this.slit[this.vem] + ORK); this.slit[a] = max(0, this.slit[a] - VILAR); this.sikta(true); this.h.perfekt?.(this, this.kedja, ny, namn, bas); }
  // kombon är slut och räknas in, som när man landar ett trick
  inkassera() { const n = this.topp; this.topp = this.kedja = this.braRad = 0; if (n) this.h.inkassera?.(this, n); }
  // kombon tappas: man ramlade innan den landade
  tappa() { this.topp = this.kedja = this.braRad = 0; }
  // studsvägen: sikta på nästa studshinder. Perfekt studs ger rätt kraft och lite högre toppfart, men styra och träffa gör man själv
  sikta(perfekt, minst = 2) {
    this.sikte = null; const V = this.b.studsvag; if (!V || this.y > 30 && !this.b.torn || this.vx < -1) return;
    const i0 = V.indexOf(this.sistNod), nyss = i0 >= 0 && abs(V[i0].x - this.x) < 2.6, n0 = V.find((q, i) => (nyss ? i > i0 : q.x > this.x + 2) && q.x > this.x + minst && !(q.h && q.h.borta)), hy = perfekt && !this.mark && this.b.nat !== undefined ? this.hylla(n0) : null; if (hy) { this.nodInnan = this.sistNod; this.sikte = sikte(this.x, this.y, hy, this.b.takt, this.g); this.sikte.perfekt = true; this.sikte.u = this.sikte.kort = 0; return; } let n = n0; if (!n || n.x - this.x > 13.8) return; /* ligger nästa studs för nära skulle hon få bromsa in: då flyter hoppet vidare till den efter */ if (perfekt && n.x - this.x < 4.8 && !n.h) { const m = V[V.indexOf(n) + 1]; if (m && !m.h && m.typ !== 'mal' && m.typ !== 'kana' && m.x - this.x < 12.6 && m.y - this.y < 4.5) n = m; }
    this.nodInnan = this.sistNod; this.sistNod = n; this.sikte = sikte(this.x, this.y, n, this.b.takt, this.g); this.sikte.perfekt = perfekt; this.sikte.u = this.sikte.kort = 0; if (perfekt) this.trotta(this.sikte);
  }
  // ligger det en hylla eller mark före nästa studs? Då bär en studs i rätt tid dit, även från stillastående, så att ingen kan köra fast
  hylla(n) {
    const b = this.b; let x = n && n.x - this.x < 13.8 ? n.x - 1.2 : this.x + 12.8, h = null; const grop = b.mark(this.x) < this.y - 2.5 && b.mark(this.x) < -2.5; if (!grop && b.mark(this.x) > this.y - 2.5) return null;
    for (const p of b.plattor) if (!p.studs && p.typ !== 'gunga' && p.x1 - p.x0 > 2.4 && p.x0 > this.x + 1 && p.x0 < x && p.yAt(p.x0 + .1) < this.y + 5) { x = p.x0; h = { x: p.x0 + 1.1, y: p.yAt(p.x0 + 1.1), typ: 'hylla', p }; }
    if (grop) for (let q = this.x + 1.5; q < x; q += .5) if (b.mark(q) > -2.5 && b.mark(q) < this.y + 5) return { x: q + 1.2, y: b.mark(q + 1.2), typ: 'hylla', p: { yAt: b.mark } };
    return h;
  }
  // En trött studs är lägre och kortare, men farten framåt är densamma: det är höjden som tar slut, aldrig flytet. Över stup och vatten når den precis till kanten, ända tills benen är helt slut.
  // Då måste systern ta över, eller så låter man bli att trycka: kombon räknas in och studsen blir vanlig igen.
  // På banor med nät når den alltid kanten: där kostar ett fall redan både kraft och väg
  trotta(g) { const b = this.b, n = g.n; let u = this.trott; if (!u || this.snall) return; /* den som just slungats tillbaka av nätet får vila */ const dy = g.my - this.y, d = g.mx - this.x, stup = [.55, .7, .85].some(q => { const x = this.x + d * q; return b.mark(x) < min(this.y, g.my) - 2.6 || (b.vatten || []).some(w => x > w.x0 && x < w.x1); });
    u = min(u, dy > 1 || n.typ === 'kana' ? .4 : n.sikt || n.h ? .75 : 1); g.u = u; g.kort = min(stup ? min(b.nat !== undefined ? .9 : u < .93 ? 1.35 : 9, KORT * u) : KORT * u, d * .35); /* på musikbanorna är det längden som krymper och inte tiden, så att varje studs fortfarande landar på taktslaget */ if (b.takt) { g.kort = min(g.kort, 1.3); return; } g.vy = max(kraft(dy, g.T * (1 - g.kort / d), this.g), Math.sqrt(2 * this.g.upp * (max(dy, 0) + .8))); }
  foljSikte(dt) {
    const g = this.sikte, n = g.n; g.t += dt; if (n.sikt) { const m = n.sikt(max(0, g.kvar)); g.mx = m[0]; g.my = m[1]; } else if (n.h) g.mx = n.h.x;
    g.kvar = tidKvar(this.vy, g.my - this.y, this.hall || g.perfekt, this.g, this.friGrav(true)); if (this.mark && this.sedanLand > this.fonster || this.x > g.mx + 3 || n.h && n.h.borta || g.t > 3) this.sikte = null;
  }
  // systerkastet: den ena slänger upp den andra i luften. En gång per lufttur, och en levande kombo fortsätter
  kast() { const r = this.b.rytm; this.kontakt = null; this.kastad = true; this.sikte = null; /* är nästa studs för nära siktar kastet på den efter */ if (r) { this.sikta(this.kedja > 0, 5.2); if (!this.sikte) this.sikta(this.kedja > 0); } const g = this.sikte; this.vy = g?.perfekt ? max(g.mx - this.x < 5.2 ? 6.5 : 9.5, g.vy) : r ? 11.6 * this.g.v : 12.6; if (abs(this.vx) < 8.5) this.vx += this.dir * 1.4; this.sedanStuds = 9; this.buf = 0; this.kant = 0; this.hoppat = false; this.glid = false; this.voltT = .78; this.trickLuft(); }
  // systrarnas egna konster, en gång per lufttur. Alma dyker rakt ner: tung träff på marken, och en riktigt hög studs på det som studsar. Luna får en vindpuff under paraplyet
  egen() { if (this.mark || this.kontakt || this.egenT || this.styr || this.simma || this.vatten || this.dod > 0) return false; this.egenT = 1; this.sikte = null; this.buf = 0; if (this.vem === 'alma') { this.dyk = 1; this.vy = -13; this.vx *= .35; this.voltT = 0; this.glid = false; } else { this.vy = max(this.vy, 0) * .3 + 8.6 * this.g.v * (!this.g.kontakt ? trickAvstamp() : 1); this.trickLuft(); this.hoppat = false; this.vx += this.dir * 1.2; this.fartT = FART; } this.h.egen?.(this); return true; }
  // bara ett hopp från marken mellan två studsar. Det andra avslutar kombon (den räknas in, som när man landar i Tony Hawk), och nästa börjar först när man studsat på något (eller stått stilla en stund)
  frånMarken() { if (this.p && (this.p.typ === 'gunga' || this.p.rutsch || this.b.studsvag?.some(n => n.p === this.p))) { this.markhopp = 0; return true; } if (++this.markhopp < 2) return true; this.inkassera(); this.sikte = null; return false; }
  // ett missat tryck avslutar kombon, och det man samlat räknas in
  miss() { this.inkassera(); }
  bonus() { return this.kedja ? 1.05 - .12 * this.trott : 1; }
  // kraften i mätaren känns i benen: höjden ändras, aldrig farten. Trötthet från kombon och låg kraft får tillsammans aldrig ta mer än LAGST
  ben(b = 1) { const k = sqrt(this.h.hojd?.(this.vem) ?? 1); return k > 1 ? b * k : max(min(b, LAGST), b * k); }
  // studsa på något som inte är en platta, till exempel en rullande boll
  studsa(vy) { this.trickT = 0; this.trickAktiv = false; this.studsFri = false; this.luftTopp = this.y; this.vaggStudsad = false; vy *= this.g.v; this.markhopp = 0; this.kastad = false; this.egenT = 0; const dyk = this.dyk; this.dyk = 0; if (dyk) { this.h.dyk?.(this, true); vy = min(vy * 1.5, max(vy, 21 * this.g.v ** .7)); } this.fartT = FART; this.studsV = vy; this.hoppY = this.y; this.sedanStuds = 0; if (this.itid()) { this.buf = 0; this.sedanStuds = 9; this.perfekt(); vy = this.sikte ? this.sikte.vy : vy * 1.08 * this.bonus(); } else { if (!this.b.takt) vy *= max(1, this.ben()); /* en vanlig studs blir högre med full kraft men aldrig lägre: då skulle man kunna fastna */ if (this.b.rytm && this.sedanTryck > this.fonster && this.sedanTryck < .45 && !(this.sedanTryck <= this.fonster + BRA && this.bra())) this.h.miss?.('För tidigt!'); this.sikta(false); this.studsFri = !this.b.takt && !this.g.kontakt; if (dyk && !this.b.takt) this.trickLuft(); } this.vy = vy; }
  yta(x) { return this.b.mark(x); }
  // hamrar man på knappen räknas det inte som perfekt
  tryck() { this.spam = this.sedanTryck < .15; if (!this.mark && this.sedanStuds > this.sent && this.sedanStuds < .4 && !(this.b.rytm && this.sedanStuds <= this.sent + BRA && this.bra())) { this.sedanStuds = 9; this.h.miss?.('För sent!'); } this.sedanTryck = 0; this.luftT = this.mark ? 9 : 0; this.buf = this.buffert; this.hall = true; } slapp() { this.hall = false; }
  // körs en gång per bild, efter att banan har flyttat sina plattformar
  folj() { const p = this.p; if (this.mark && p) { if (p.typ === 'gunga') this.x += p.vx; this.y = p.yAt(this.x); } }
  lut() { const e = .12, f = this.p ? this.p.yAt : this.b.mark; if (this.p && this.p.typ === 'gunga') return 0; return this.mark ? clamp((f(this.x + e) - f(this.x - e)) / (2 * e), -1.2, 1.2) : 0; }
  // Skyddsnätet (en bred studsyta som inte hör till studsvägen) bär ingen framåt: det slungar tillbaka dem till det de senast stod på. Missar man får man alltså försöka igen precis där man var
  borta(f) { return !!f.p && !(f.p.vantar > 0) && abs(f.p.x0) > 1e4; }
  // närmaste fasta ställe ovanför nätet (y0), om allt annat är borta. Helst bakåt. Marken räknas bara om den ligger högre än nätet: annars kastas man tillbaka ner i samma nät, om och om igen
  narmastMark(y0 = -2.9) {
    const b = this.b; let f = null, bast = 1e9; for (const p of b.plattor) { if (p.flyktig || p.typ === 'gunga' || abs(p.x0) > 1e4 || p.x1 - p.x0 > 1e3 || p.studs && p.x1 - p.x0 > 12) continue; const x = clamp(this.x, p.x0 + min(2, (p.x1 - p.x0) / 2), p.x1 - min(2, (p.x1 - p.x0) / 2)), y = p.yAt(x); if (y < y0 + .6 || y > this.y + 40) continue; const d = abs(x - this.x) + (x > this.x + 1 ? 8 : 0) + max(0, y - y0 - 8) * .5; if (d < bast) { bast = d; f = { p, x }; } }
    for (let x = this.x; x > b.minX && this.x - x < bast; x -= .5) if (b.mark(x) > max(-2.5, y0 + .3) && b.mark(x) < this.y + 40) return { p: null, x: x - 2 }; return f || { p: null, x: this.trygg };
  }
  arNat(p) { return this.b.nat !== undefined && !!p && !!p.studs && p.x1 - p.x0 > 12; }
  // stodPa = det senaste man stod eller studsade på, stodFast = det senaste som inte rör sig. `flyktig` på en platta (hissar som byter plats) betyder att den aldrig är värd att kastas tillbaka till
  minnsFast(p) {
    if (this.snall && p !== this.snall.p) this.snall = null; if (p?.flyktig) return; const m = this.b.mark;
    if (p) { const inre = min(2, (p.x1 - p.x0) / 2); this.stodPa = { p, x: clamp(this.x, p.x0 + inre, p.x1 - inre) }; /* en bit in, så att det finns plats att ta sats */ }
    else if (m(this.x) > this.y - 1) this.stodPa = { p: null, x: this.x + (m(this.x + 2.2) < this.y - 1 ? -2.2 : m(this.x - 2.2) < this.y - 1 ? 2.2 : 0) }; else return;
    if (p?.typ !== 'gunga') this.stodFast = this.stodPa;
  }
  // finns det en klippkant precis framför händerna? Bara markens kanter vid stup som man dör av. Aldrig svampar, moln och andra plattor, och aldrig över vatten
  kantNara(inp) {
    const b = this.b; if (!this.kanHanga || this.hangVila > 0 || this.vy > 1.5 || this.dyk || this.skate || this.simma || this.vatten || this.las > 0 || b.simmar || this.sikte?.perfekt) return null; const d = sign(inp || (abs(this.vx) > 1 ? this.vx : 0)); if (!d || d * this.vx < -1) return null;
    const ok = (e, topp) => topp - this.y > GREPP[0] && topp - this.y < GREPP[1] && (e - this.x) * d > -.12 && (e - this.x) * d < GREPP[2] && b.mark(e - d * .6) < -2.5 && !(b.vatten || []).some(w => e - d * .6 > w.x0 && e - d * .6 < w.x1) && !(b.vaggar || []).some(w => e + d * .5 > w.x0 - .3 && e + d * .5 < w.x1 + .3 && topp < w.y - .3 && topp > (w.y0 ?? -9));
    let a = this.x - d * .15, c = this.x + d * GREPP[2]; if (b.mark(c) - b.mark(a) < 2.3) return null; for (let i = 0; i < 9; i++) { const m = (a + c) / 2; if (b.mark(c) - b.mark(m) > 2.3) a = m; else c = m; } return ok(c, b.mark(c + d * .3)) ? { typ: 'kant', p: null, e: c, d } : null;
  }
  grip(H) { this.inkassera(); Object.assign(this, { hang: H, arm: 0, vx: 0, vy: 0, mark: false, p: null, sikte: null, glid: false, dyk: 0, voltT: 0, volt: 0, hoppat: false, buf: 0, kant: 0, dir: H.d }); H.t = H.u = 0; H.fx = H.p ? H.e - (H.p.cx ?? H.p.x0) : 0; H.x = this.x; H.y = this.y; this.h.grip?.(this); }
  hangSteg(dt, inp) {
    const H = this.hang, p = H.p, slapp = () => { this.hang = null; this.hangVila = .4; this.arm = 0; this.vy = 0; }; H.t += dt; if (p && (!this.b.plattor.includes(p) || this.borta({ p }))) return slapp(); const e = p ? H.d > 0 ? p.x0 : p.x1 : H.e, topp = p ? p.yAt(e) : this.b.mark(e + H.d * .3), k = min(1, H.t / .09);
    const x = e + H.d * ((H.in ?? .1) - .41), y = topp + (H.ner ?? 0) - KROPP; H.ex = e; H.topp = topp; /* in och ner: var händerna fick tag, se grip i main.js */ this.vx = this.vy = 0; this.mark = false; this.p = null; this.dir = H.d;
    if (!H.u) { this.x = H.x + (x - H.x) * k; this.y = H.y + (y - H.y) * k; H.bak = inp && sign(inp) !== H.d ? (H.bak || 0) + dt : 0; if (H.bak > .14) { slapp(); this.vx = -H.d * 2; return; } if (H.t > VANTA && (sign(inp) === H.d || this.buf > 0)) { H.u = .001; this.buf = 0; this.h.klattra?.(this); } return; }
    H.u = min(1, H.u + dt / KLATTRA); const ss = (a, b) => { const t = clamp((H.u - a) / (b - a)); return t * t * (3 - 2 * t); }; this.arm = H.u; /* först häver hon sig på händerna, sedan kommer benen upp */ const hav = KROPP - .80; this.y = y + hav * ss(0, .52) + (topp - y - hav) * ss(.56, .96); this.x = x + (e + H.d * .5 - x) * ss(.36, .94);
    if (H.u >= 1) { this.hang = null; this.arm = 0; this.hangVila = .2; this.mark = true; this.p = p; this.y = p ? p.yAt(clamp(this.x, p.x0, p.x1)) : this.b.mark(this.x); this.vx = sign(inp) === H.d ? H.d * 3 : 0; this.markhopp = 0; this.sedanLand = 9; this.buf = 0; this.minnsFast(p); }
  }
  // Hur långt in från kanten hon landar när hon kastas tillbaka. På själva kanten gled den som höll åt höger rakt ut igen, innan hon hann trycka
  enBitIn(f) {
    const p = f.p, m = this.b.mark; if (p) { if (!p.studs && p.typ !== 'gunga' && p.x1 - p.x0 < 1e3) f.x = max(min(f.x, p.x1 - ANSATS), min(f.x, (p.x0 + p.x1) / 2)); return f; }
    const y = m(f.x); for (let d = .2; d <= ANSATS; d += .2) if (m(f.x + d) < y - 1.5) { const x = f.x - (ANSATS - d); if (abs(m(x) - y) < 1 && x > this.b.minX) f.x = x; break; } return f;
  }
  // Ett fall: hon försvinner ut ur bild (NER sekunder) och slungas sedan upp igen dit hon senast stod
  fanga(p) {
    const ner = this.b.mjuktNat ? -11 : min(this.vy, -11), sid = this.vx * .5;
    let f = this.stodPa || this.narmastMark(p.y0); if (f.p && f.p.vantar !== undefined) f.p.vantar = 3; /* skyltar som slocknar håller sig tända tills man är tillbaka */ if (this.borta(f)) f = this.stodFast && !this.borta(this.stodFast) ? this.stodFast : this.narmastMark(p.y0); if (!f.p && this.b.mark(f.x) < max(-2.5, p.y0 + .3)) f = this.narmastMark(p.y0); const hojd = q => q.p ? q.p.yAt(clamp(q.x, q.p.x0, q.p.x1)) : this.b.mark(q.x);
    // plattan kan ha försvunnit eller dränkts sedan sist: ta då närmaste i studsvägen som går att nå
    if (f.p && (f.p.x1 - f.p.x0 > 1e3 || abs(f.p.x0) > 1e4 || hojd(f) < p.y0 + .4)) { const n = (this.b.studsvag || []).filter(q => q.p && q.p.studs && q.y > p.y0 + .6 && q.x < this.x + 6).at(-1); f = n ? { p: n.p, x: n.x } : this.narmastMark(p.y0); }
    // studsande mark räknas inte som något man stått på, så det senaste kan ligga långt bak: ta då det närmaste
    if (abs(f.x - this.x) > 18) { const n = this.narmastMark(p.y0); if (abs(n.x - this.x) < abs(f.x - this.x) - 6) f = n; }
    if (f.p && f.p.studs) f.x = (f.p.x0 + f.p.x1) / 2; f = this.enBitIn({ p: f.p, x: f.x }); const lang = abs(f.x - this.x); this.fangad = { f, t: 0, T: clamp(.55 + lang * .035, .6, 1.1), x: this.x, y: p.y0, hojd };
    this.trickT = 0; this.trickAktiv = this.studsFri = false; this.luftTopp = this.y; this.sikte = null; this.kontakt = null; this.topp = this.kedja = this.markhopp = this.slit.alma = this.slit.luna = 0; /* i nätet hinner de vila */ this.hoppat = this.glid = false; this.dyk = 0; this.vx = this.vy = 0; this.mark = false; this.p = null; this.buf = 0; this.voltT = 0; this.kastad = false; this.egenT = 0; this.sistNod = null;
    Object.assign(this.fangad, { ner: NER, sid, y0: p.y0, plan: p, T: this.fangad.T + .15 }); this.vy = ner; this.h.faller?.(this);
  }
  /** Från ett fall som banan själv märkt: upp ur djupet (x, y) till där hon står nu */
  kastUpp(x, y) { const f = this.enBitIn({ p: this.p, x: this.x }), m = this.b.mark, y1 = this.y; this.fangad = { f, t: 0, T: clamp(.72 + abs(f.x - x) * .03, .75, 1.35), x, y: min(y1 - 5, max(y, y1 - 9)), y0: -2.9, hojd: q => q.p ? q.p.yAt(clamp(q.x, q.p.x0, q.p.x1)) : m(q.x) }; Object.assign(this, { x, y: this.fangad.y, vy: 5, mark: false, p: null }); }
  aterkast(dt) {
    const F = this.fangad; if (F.ner > 0) { F.ner -= dt; this.vy = this.b.mjuktNat ? min(0, this.vy + 90 * dt) /* molnet bromsar: hon sjunker ner till knäna och syns hela tiden */ : max(this.vy - 34 * dt, -24); this.y += this.vy * dt; this.x += F.sid * dt; this.mark = false; this.p = null; if (F.ner <= 0) { F.x = this.x; F.y = this.y; this.h.fangad?.(this, F.plan); } return; } if (this.borta(F.f)) F.f = this.stodFast && !this.borta(this.stodFast) ? this.stodFast : this.narmastMark(F.y0); const f = F.f; F.t += dt; const u = clamp((F.t - .10) / F.T), y1 = F.hojd(f) + .55, x1 = f.p && f.p.typ === 'gunga' ? (f.p.x0 + f.p.x1) / 2 : f.x, topp = max(F.y, y1) + 1.6, h = topp - (F.y + (y1 - F.y) * .5);
    this.dir = x1 < this.x - .05 ? -1 : this.dir; this.x = F.x + (x1 - F.x) * u; this.y = F.y + (y1 - F.y) * u + 4 * h * u * (1 - u) * .9; this.vx = 0; this.vy = u < .5 ? 5 : -5; this.volt = -u * 6.283; this.mark = false; this.p = null;
    if (u >= 1) { this.fangad = null; this.snall = f; /* snällare tajming tills man kommit vidare */ this.volt = 0; this.vy = -2; this.dir = 1; this.sedanTryck = 9; this.buf = 0; this.trygg = x1; }
  }
  landa(p, y) {
    if (this.arNat(p)) return this.fanga(p), p.dv += 6, true; if (!p && y < -2.5 && this.b.nat !== undefined) return this.fanga({ y0: y }), true; /* föll förbi nätet */ this.minnsFast(p);
    this.trickT = 0; this.trickAktiv = this.studsFri = false; this.luftTopp = y; this.vaggStudsad = false; const v = -this.vy; this.y = y; this.kastad = false; this.egenT = 0; if (this.dyk && !(p && p.studs)) { this.dyk = 0; this.h.dyk?.(this, false); } if (abs(this.vx) > KAN[this.vem].max) this.fartT = FART;
    if (p && p.studs) { if (this.g.kontakt && !this.kontakt) return this.tryckNer(p, v); const f = this.hall ? 1 : .86; this.studsa(p.studs * f * (this.b.rytm ? .95 : 1)); this.mark = false; this.p = null; p.dv += 6 + v * .3; this.kant = 0; this.hoppat = !!this.sikte?.perfekt; this.voltT = this.vy > 13.5 ? .78 : 0; if (p.kast) { this.vy = p.studs; this.vx = p.kast; this.dir = sign(p.kast); this.las = 1.3; } this.h.studs(this, p, f); return true; }
    if (!this.mark && v > 5) this.sedanLand = 0; if (p && p.rutsch && this.kedja > 0) this.buf = 0; if (!this.mark && v > 1.2) { this.h.land(this, v, p); if (p && p.dv !== undefined) p.dv += min(5, v * .28); } this.mark = true; this.p = p; this.vy = 0; this.glid = false; this.hoppat = false; this.voltT = 0; return false;
  }
  // Spänst: godiset ger efter under fötterna, laddar och skjuter iväg. Man kan trycka hopp ända tills det släpper
  tryckNer(p, v) { this.kontakt = { p, v, t: 0, T: this.g.kontakt * (.8 + .35 * min(1, v / 18)), djup: clamp(.12 + v * .026, .16, .55) * (p.mjuk || 1) }; this.vy = 0; this.mark = false; this.p = null; this.sikte = null; this.glid = false; this.kant = 0; this.voltT = 0; p.slag = 1; this.h.tryckt?.(this, p, v); return true; }
  fjadra(dt) {
    const k = this.kontakt, p = k.p; k.t += dt; this.sedanTryck += dt; const u = min(1, k.t / k.T); k.u = sin(PI * u ** .82); p.dip = k.djup * k.u; p.dv = 0; this.x = clamp(this.x + this.vx * dt * .85, p.x0 - .4, p.x1 + .4); this.y = p.yAt(clamp(this.x, p.x0, p.x1)); this.vy = 0; this.mark = false;
    if (u >= 1) { this.vy = -k.v; this.landa(p, this.y); this.kontakt = null; p.slag = 0; p.dv = -(3 + k.v * .22); /* det sprätter upp efter dem och dallrar */ }
  }
  // Alma tar ny fart när hon sprungit två sekunder i sträck. Vänder eller stannar hon börjar det om
  loptakt(dt, inp, K) { const pa = this.vem === 'alma' && inp && sign(inp) === sign(this.vx) && abs(this.vx) > K.max * .72 && !this.kryp && !this.vatten && !this.styrd && !this.skate && this.dod <= 0, q = this.p, mark = this.mark && (!q || q.typ !== 'gunga' && !q.studs && q.x1 - q.x0 > 6); /* bara på riktig mark: på små och rörliga plattformar är hoppen alltid lika långa */ if (this.mark && !mark || this.sedanStuds < .1) this.lopT = 0; this.lopT = pa ? (this.lopT || 0) + (mark ? dt : 0) : max(0, min(this.lopT || 0, 2.6) - dt * 9); this.sprint = clamp((this.lopT - 2) / .8); }
  steg1(dt, inp) {
    const K = KAN[this.vem], b = this.b, tn = b.tunnel, x0 = this.x, yf = this.y; this.trickT = this.mark || this.dod > 0 ? 0 : max(0,(this.trickT || 0)-dt); if (this.mark || this.dod > 0) { this.vaggStudsad = false; this.trickAktiv = this.studsFri = false; this.luftTopp = this.y; } this.loptakt(dt, inp, K); if (this.dod > 0) { this.sikte = null; this.fangad = this.kontakt = null; return; } if (this.fangad) { this.aterkast(dt); return; } if (this.kontakt) { this.fjadra(dt); return; } this.hangVila = max(0, (this.hangVila || 0) - dt); if (this.hang?.typ === 'kant') { this.sedanTryck += dt; this.hangSteg(dt, inp); return; } this.sedanTryck += dt; this.luftT = (this.luftT ?? 9) + dt; this.fartT = max(0, (this.fartT || 0) - dt); if (this.sikte) this.foljSikte(dt); if (this.styrd = !!(this.styr && this.styr(dt, inp))) { this.buf -= dt; return; } if (this.las > 0) { this.las -= dt; inp = sign(this.vx); if (this.mark) this.las = 0; } const vatten = (b.vatten || []).find(d => this.x > d.x0 && this.x < d.x1 && this.y < d.y + .05) || null; this.vatten = vatten; const vdj = vatten ? vatten.y - b.mark(this.x) : 0, simma = vdj > .40; /* djupt vatten: hon dyker och simmar under ytan, annars kravlar hon */ const djupt = this.under = vdj > 1.9; this.buf -= dt; this.kant = this.mark ? KANTTID : this.kant - dt; this.broms = max(0, this.broms - dt);
    const iTunnel = this.x > tn.x0 - .22 && this.x < tn.x1 + .22 && this.y < this.b.mark(this.x) + tn.h - .3; this.kryp = iTunnel && this.vem === 'alma' && this.mark; this.rutsch = !!(this.mark && this.p && this.p.rutsch);
    const lut = this.lut();
    // ---- i sidled ----
    if (djupt && b.skum && this.mark) this.skumsteg(dt, inp, vatten);
    else if (this.rutsch) { this.vx += (-lut * 21 + 3) * dt; this.vx = clamp(this.vx, 4.5, this.p.topp ? this.p.topp(this.x) : 12.5); this.dir = 1; }
    else {
      const g0 = !this.mark && inp > 0 && this.sikte?.perfekt ? this.sikte : null, behov = g0 && g0.kvar > .08 && this.x < g0.mx ? (g0.mx - g0.kort - this.x) / g0.kvar : 99, mx = g0 ? behov < 90 ? clamp(behov * 1.03, 5.6, max(K.max, g0.fart)) /* farten anpassas mjukt över hela hoppet, så att en perfekt studs landar där den siktar i stället för allt längre fram */ : max(K.max, g0.fart) : (this.kryp ? 3.3 : K.max * (1 + SPRINT * (this.sprint || 0))) * (djupt ? .82 : simma ? .58 : vatten ? .74 : 1) * (this.mark ? 1 - .14 * lut * sign(this.vx) : 1), a0 = this.mark ? K.acc : K.luft * (inp && abs(this.vx) > 1.2 && sign(inp) !== sign(this.vx) ? LUFTVAND : 1);
      // Bara vanlig löpning på riktig mark; behåll vändningar, korta plattformar och specialfysik.
      const q = this.p, friMark = this.mark && !this.kryp && !vatten && !this.skate && !this.las && !b.halt?.(this.x, q) && (!q || q.typ !== 'gunga' && !q.studs && q.x1 - q.x0 > 6),
        vanlig = friMark && !this.broms && (!this.vx || sign(inp) === sign(this.vx)),
        friLuft = !this.mark && !vatten && !this.skate && !this.las && !this.dyk && !this.kastad && !this.egenT && !this.glid && !this.sikte?.perfekt && !this.g.kontakt;
      const a = vanlig ? lopaccel(a0 * RESPONS * FEEL.acc, abs(this.vx), mx) : friMark ? a0 * RESPONS * FEEL.acc : friLuft ? a0 * RESPONS : a0;
      if (inp) { if (sign(inp) !== sign(this.vx) && abs(this.vx) > 2.6 && this.mark && !this.kryp) { if (this.broms <= 0) this.h.broms(this); this.broms = .12; this.vx += inp * a * 1.65 * dt; } else if (abs(this.vx) > mx && sign(this.vx) === sign(inp)) this.vx -= sign(this.vx) * min(abs(this.vx) - mx, (this.kryp ? 40 : this.fartT > 0 ? 3.5 : 7) * dt); else this.vx = clamp(this.vx + inp * a * dt, -max(mx, abs(this.vx)), max(mx, abs(this.vx))); if (!this.broms) this.dir = sign(inp); }
      else { const br = (this.mark ? (abs(this.vx) > K.max ? MARKBROMS[0] : abs(this.vx) > 3 ? MARKBROMS[1] : MARKBROMS[2]) : LUFTBROMS) * (friMark ? FEEL.brake : 1) * dt; this.vx = abs(this.vx) <= br ? 0 : this.vx - sign(this.vx) * br; }
    }
    if (!this.mark && inp > 0 && this.sikte?.perfekt && this.sikte.kvar > .05 && this.x < this.sikte.mx - this.sikte.kort) this.vx += (clamp((this.sikte.mx - this.sikte.kort - this.x) / this.sikte.kvar, 3, this.sikte.u > 0 ? 9.2 : 12) - this.vx) * min(1, MAGNET * (1 - this.sikte.u * .7) * dt);
    // på banor med krav: den som själv hoppat får lite hjälp att landa på nästa studs, så att ett vanligt hopp inte flyger förbi. Den som bara håller åt höger får ingen
    const hjalp = b.nat !== undefined && this.sikte && !this.sikte.perfekt && !this.mark && this.hoppat && inp > 0; if (hjalp && this.x < this.sikte.mx + .4) { const kv = max(.10, tidKvar(this.vy, this.sikte.my - this.y, this.hall, this.g, this.friGrav(true))); /* hjälpen styr mjukt och bromsar aldrig in ett hopp, så att det flyter */ this.vx += (clamp((this.sikte.mx - this.x) / kv, this.g.kontakt ? 3.6 : 5.6, K.max + 1.2) - this.vx) * min(1, (this.g.kontakt ? 14 : 7) * dt); }
    // ---- hopp ----
    this.sedanLand += dt; if (this.sedanStuds <= this.sent + BRA && this.sedanStuds + dt > this.sent + BRA) this.miss(); /* studsade utan att trycka i tid */ this.sedanStuds += dt; this.vilat = this.mark && !this.rutsch ? (this.vilat || 0) + dt : 0; if (!this.kedja) for (const q in this.slit) this.slit[q] = max(0, this.slit[q] - dt / HAMTA); if (this.vilat > VILA) { this.markhopp = 0; if (this.topp) this.inkassera(); }
    if (!this.mark && this.sedanStuds < this.sent && this.buf > this.buffert - this.sent && this.b.rytm && !this.spam && this.vy > 0) { this.sedanStuds = 9; this.buf = 0; this.sistNod = this.nodInnan; this.perfekt(); if (this.sikte) { this.vy = this.sikte.vy; this.hoppat = true; } else this.vy += this.studsV * (1.08 * this.bonus() - 1); }
    if (this.buf > 0 && this.kant > 0 && !this.kryp && !(this.rutsch && this.kedja > 0 && this.p.rutsch)) { if (this.p && (this.p.typ === 'gunga' || this.rutsch)) this.fartT = FART; const pv = this.p && this.p.typ === 'gunga' ? this.p.vx / max(this.h.dt, .004) : 0; this.vx += clamp(pv * .7, -2.5, 2.5); if (this.b.rytm && !this.frånMarken()) this.sikta(false); else if (this.sedanLand <= this.fonster && this.itid()) this.perfekt(); else if (this.b.rytm) this.sikta(false); /* ett vanligt hopp från marken håller kombon vid liv */ else this.sikte = null; this.sedanLand = 9; this.vy = this.sikte?.perfekt && this.kedja ? this.sikte.vy : K.hopp * this.g.v * (this.b.rytm ? .95 : 1) * this.ben(this.bonus()) + (this.rutsch ? 1.5 : 0) + min(1.5, max(0, abs(this.vx) - K.max) * .35) + (this.simma && this.vatten ? b.simHopp || 0 : 0); if (this.under && this.vatten) { const ner = this.vatten.y - .80 - this.y; if (ner > 0) this.vy = sqrt(this.vy * this.vy + 50 * ner); } /* djupare ner: samma höjd ovanför ytan som förr */ this.luftTopp = this.hoppY = this.y; this.mark = false; if (this.p && this.p.dv !== undefined) this.p.dv += 1.6; this.p = null; this.kant = 0; this.buf = 0; this.hoppat = true; this.h.hopp(this); }
    // ---- i luften ----
    const vyF = this.vy; // farten före tyngden: höjden räknas på medelfarten, så att hoppen blir lika höga i 60, 90 och 120 Hz
    if (!this.mark) {
      const fri = this.sikte?.perfekt && this.x < this.sikte.mx + .5, upp = this.vy > 0, g = this.b.rytm ? (upp && this.hoppat && !this.hall && !fri ? (this.g.kontakt ? this.g.upp * 2.1 : G * 1.5) : tyngd(this.vy, this.hall || fri, this.g)) : upp ? (this.hoppat && !this.hall ? G * 2.15 : abs(this.vy) < 2.5 && this.hall ? G * .52 : G) : abs(this.vy) < 2.5 && this.hall ? G * .58 : G * 1.28; // Free jumps and special airtime are separate from authored/perfect bounce timing.
      this.luftTopp = max(this.luftTopp ?? this.y,this.y);
      const grav = this.friGrav(), trick = this.trickPa() && !vatten ? trickTyngd(this.trickT || 0,this.vy)*this.snabbFall(this.vy,this.fallHojd()) : 1;
      this.vy = max(this.vy - (this.dyk ? 95 : (grav ? grav(this.vy) : g) * trick) * dt, this.dyk ? -25 : -this.g.max);
      if (this.vy > 0 || this.hoppY === undefined) this.hoppY = min(this.hoppY ?? 99, this.y); /* med spänst fälls paraplyet ut först när hon fallit förbi det hon hoppade från, så att ett vanligt hopp är ett rent hopp */ const gl = K.glid && !(this.g.kontakt && this.y > this.hoppY - .8) && !this.dyk && this.hall && this.vy < 0 && !fri && !(hjalp && this.x > this.sikte.mx - 1.8 && this.y > this.sikte.my) && !(this.sikte && this.sedanTryck < this.buffert); /* trycker man strax före en studs ska paraplyet inte bromsa */ if (gl && this.vy < -2.3) this.vy = min(-2.3, this.vy + 75 * dt); if (gl !== this.glid) this.glid = gl && this.vy < -.6;
      if (this.voltT > 0) { this.voltT -= dt; }
    } else { this.vy = 0; this.hoppY = this.y; }
    this.x = clamp(this.x + this.vx * dt, b.minX, b.maxX); this.y += (this.mark ? this.vy : (vyF + this.vy) / 2) * dt;
    if (!this.mark) { const H = this.kantNara(inp); if (H) return this.grip(H); /* långt nere i ett stup är kanten en vägg, inte en hiss upp */ if (this.kanHanga && this.vy < 0 && b.mark(x0) < -2.5 && b.mark(this.x) - this.y > GREPP[1]) { this.x = x0; this.vx = 0; } }
    // stängsel och lanterniner går inte att springa igenom
    if (b.vaggar) for (const w of b.vaggar) if (this.x > w.x0 - .24 && this.x < w.x1 + .24 && this.y < w.y - .30 && this.y > (w.y0 ?? -9) && !(x0 > w.x0 - .23 && x0 < w.x1 + .23)) { const d = x0 < w.x0 ? -1 : 1; this.x = d < 0 ? w.x0 - .24 : w.x1 + .24; if (!this.vaggStudsa(w,d)) this.vx = 0; }
    // tunnelns väggar
    if (this.y < this.b.mark(this.x) + tn.h - .06) { const inne = this.x > tn.x0 - .25 && this.x < tn.x1 + .25; if (inne && (this.vem === 'luna' || (!this.mark && this.y > this.b.mark(this.x) + .35)) && !(x0 > tn.x0 - .24 && x0 < tn.x1 + .24)) { this.x = x0 < tn.x0 ? tn.x0 - .25 : tn.x1 + .25; this.vx = 0; } }
    const my = b.mark(this.x);
    // ---- landa och följa marken ----
    if (this.mark) {
      if (djupt) { if (!b.skum) this.dyksteg(dt, vatten); } else if (simma) { const ys = vatten.y - .80; this.y += (ys - this.y) * min(1, dt * 10); this.vy = 0; this.p = null; this.hoppat = false; this.voltT = 0; this.glid = false; }
      else {
      const p = this.p; let y = p && this.x >= p.x0 - .12 && this.x <= p.x1 + .12 ? p.yAt(clamp(this.x, p.x0, p.x1)) : null, ny = p;
      if (p && y === null) { for (const q of b.plattor) if (q !== p && !q.studs && this.x >= q.x0 - .05 && this.x <= q.x1 + .05 && abs(q.yAt(this.x) - this.y) < NIVA) { y = q.yAt(this.x); ny = q; break; } if (y === null && abs(my - this.y) < NIVA) { y = my; ny = null; } if (y === null) { this.mark = false; this.kant = KANTTID; if (p.typ === 'gunga') this.fartT = FART; if (p.rutsch && this.vx > 4) { this.fartT = FART; this.vy = clamp(this.vx * .55, 0, 6.4) * (this.g.kontakt ? 1.25 : 1); this.h.flyg(this); if (this.kedja > 0) { this.sikta(true); if (this.sikte) { this.vy = this.sikte.vy; this.vx = min(this.vx, this.sikte.fart); this.hoppat = false; } } } this.p = null; } }
      else if (!p) { if (my > this.y + .5) { this.x = x0; this.vx = 0; y = this.y; } else if (my < this.y - .05 - abs(this.vx) * dt * 1.5) { this.mark = false; this.kant = KANTTID; } else y = my; }
      if (this.mark) { this.y = y; this.p = ny; if (ny) { ny.last = 1; if (ny.bro) ny.lx = this.x; } }
      }
    } else if (this.vy <= 0) {
      const ys = simma ? vatten.y - (djupt ? .55 : .80) : 1e9;
      if (simma && this.y <= ys) { if (djupt) { this.simV = clamp(this.vy * .62, -7.5, -1.5); this.simF = 0; } else this.y = ys; this.vy = 0; this.mark = true; this.p = null; this.glid = false; this.hoppat = false; this.voltT = 0; this.kryp = false; this.h.dopp(this, vatten.y); }
      else {
      let bast = null, by = -99; for (const p of b.plattor) { const extra = p.studs ? (b.rytm ? .45 : .32) : .14; if (this.x < p.x0 - extra || this.x > p.x1 + extra) continue; const y = p.yAt(clamp(this.x, p.x0, p.x1)), ny = (x0 < p.x0 - .14 || x0 > p.x1 + .14) && !p.studs ? .30 : .03; if (yf >= y - ny - max(0, p.vy || 0) && this.y <= y && y > by) { bast = p; by = y; } }
      if (bast && by > my) this.landa(bast, by); else if (this.y <= my) this.landa(null, my);
      }
    } else if (this.y < my - .6) { this.x = x0; this.vx = 0; }
    this.simma = simma && this.mark; if (!this.simma && !b.simmar) { this.under = false; this.simV = 0; }
    this.hojd = this.y > 30 && !this.b.torn ? 0 : this.y - max(my, -.15);

    if (this.mark && this.b.nat !== undefined) this.minnsFast(this.p);
    if (this.mark && !vatten && (!this.p || !this.p.stock && this.p.typ !== 'gunga')) { this.trygg = this.tryggX = this.x; this.tryggP = this.p; }
    if (this.mark && !this.rutsch && !(simma && this.simma)) { this.steg += abs(this.vx) * dt; if (this.steg > (this.kryp ? .6 : this.vem === 'luna' && abs(this.vx) > 5.5 ? 1.58 : 1.42)) { this.steg = 0; if (abs(this.vx) > 1) this.h.steg(this); } }
  }
  ater() { this.trickT = 0; this.trickAktiv = this.studsFri = false; this.luftTopp = undefined; this.vaggStudsad = false; this.sikte = null; this.fangad = this.snall = this.kontakt = null; this.x = this.trygg; const p = this.tryggX === this.x ? this.tryggP : null, pa = p && !p.studs && !p.flyktig && this.x >= p.x0 && this.x <= p.x1 && this.b.plattor.includes(p); this.p = pa ? p : null; this.y = pa ? p.yAt(this.x) : this.b.mark(this.x); /* tillbaka där man stod: på taket om man stod på taket */ this.vx = this.vy = 0; this.mark = true; this.dod = 0; }
}
