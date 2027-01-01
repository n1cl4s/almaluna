// Två spelare på samma skärm: en styr Alma, en styr Luna. Den som är längst fram leder och får kameran.
// Ledaren är spelets vanliga S. Den andra har en egen Spelare här, men i vagnar, vatten och svingar följer hon med av sig själv.
// Hamnar någon efter eller ramlar ner är hon strax tillbaka bredvid den andra. Ingen blir straffad för att hon är långsammast.
import { Spelare } from './spelare.js';
const { abs } = Math, LEDA = 3, EFTER = 10.5, NER = 7.5, FALT = ['x', 'y', 'vx', 'vy', 'dir', 'p', 'mark', 'kant', 'trygg', 'glid', 'hoppat', 'voltT'];
export function duo({ $, bana, S, H, hamta, borta, FL, P, ljud, bytt, spelar }) {
  let pa = false, egen = false, borttid = 0; const tyst = () => {}, I = { alma: { v: 0, h: 0 }, luna: { v: 0, h: 0 } }, andra = () => S.vem === 'alma' ? 'luna' : 'alma';
  const kr = new Proxy({ hopp(s) { FL[s.vem].hopp(); ljud.hopp(s.vem === 'luna'); P.damm(s.x, s.y, 4, .5); }, studs(s, p) { FL[s.vem].studs(); if (p?.klang) p.klang(s); else ljud.studs((p?.studs || 14) / 19); P.ring(s.x, s.y + .1, '#dff6ff', .35, 3.4); }, slag(s) { s.dod = s.dod || .5; }, plask(s, y) { P.plask(s.x, y); ljud.plask(); }, steg(s) { H.steg(s); } }, { get: (o, k) => k in o ? o[k] : tyst, set: (o, k, v) => { o[k] = v; return true; } });
  const S2 = new Spelare(bana, kr);
  const intill = () => { S2.ater(); Object.assign(S2, { x: S.x - S.dir * .7, y: S.y, vx: S.vx * .5, vy: 0, dir: S.dir, mark: S.mark, p: S.p, dod: 0, trygg: S.trygg, buf: 0, kedja: 0, topp: 0, glid: false, las: 0, styr: null }); };
  const fast = () => !!(S.fast || S.vagn || S.kanon || S.hang || S.skate || S.simma || S.styrd || S.kontakt || S.fangad || S.flyT > 0 || S.dod > 0 || bana.simmar || bana.epik || borta.alma || borta.luna);
  const leda = () => { for (const f of FALT) { const q = S[f]; S[f] = S2[f]; S2[f] = q; } const v = S.vem; S.vem = S2.vem; S2.vem = v; S.sikte = S2.sikte = null; bytt(); };
  const tryck = vem => { if (!pa || !spelar()) return; if (vem === S.vem) S.tryck(); else if (egen) S2.tryck(); }, slapp = vem => { if (vem === S.vem) S.slapp(); else S2.slapp(); };
  // ---- knapparna: varsin sida av skärmen ----
  for (const vem of ['alma', 'luna']) {
    const d = $('d' + vem), A = d.children[0], B = d.children[1]; let id = null; const at = e => { const r = A.getBoundingClientRect(), h = e.clientX > r.left + r.width / 2; I[vem].h = +h; I[vem].v = +!h; A.children[0].classList.toggle('ner', !h); A.children[1].classList.toggle('ner', h); }, av = e => { if (id !== e.pointerId) return; id = null; I[vem].h = I[vem].v = 0; A.children[0].classList.remove('ner'); A.children[1].classList.remove('ner'); };
    A.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; try { A.setPointerCapture(id); } catch { /* släppt direkt */ } at(e); }); A.addEventListener('pointermove', e => { if (id === e.pointerId) at(e); }); A.addEventListener('pointerup', av); A.addEventListener('pointercancel', av);
    B.addEventListener('pointerdown', e => { e.preventDefault(); B.classList.add('ner'); tryck(vem); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) B.addEventListener(n, () => { B.classList.remove('ner'); slapp(vem); });
  }
  // tangenterna: Alma på W A D, Luna på pilarna
  const T = { a: ['alma', 'v'], d: ['alma', 'h'], w: ['alma', 'j'], ' ': ['alma', 'j'], arrowleft: ['luna', 'v'], arrowright: ['luna', 'h'], arrowup: ['luna', 'j'], enter: ['luna', 'j'] };
  const tang = ner => e => { if (!pa || !spelar()) return; const k = T[e.key.toLowerCase()]; if (!k) return; e.preventDefault(); e.stopImmediatePropagation(); if (k[1] !== 'j') I[k[0]][k[1]] = ner; else if (ner) { if (!e.repeat) tryck(k[0]); } else slapp(k[0]); }; addEventListener('keydown', tang(1), true); addEventListener('keyup', tang(0), true);
  const stilla = () => { for (const q of ['alma', 'luna']) I[q].v = I[q].h = 0; S2.slapp(); };
  return {
    S2, I, get pa() { return pa; }, get egen() { return pa && egen; }, stilla, inp: () => I[S.vem].h - I[S.vem].v, tryck, slapp,
    vaxla(v = !pa) { pa = v; egen = false; borttid = 0; stilla(); document.body.classList.toggle('duo', pa); return pa; },
    /** Ger sant när den andra styr själv, annars ska hon följa efter som vanligt */
    steg(dt) {
      const foljPos = hamta(); if (!pa || fast()) { egen = false; return false; }
      S2.vem = andra(); if (!egen) { egen = true; S2.ater(); Object.assign(S2, { x: foljPos.x, y: foljPos.y, vx: foljPos.vx || 0, vy: foljPos.vy || 0, mark: false, p: null, dod: 0, trygg: S.trygg, styr: null, las: 0, kedja: 0, topp: 0 }); if (!(abs(S2.x - S.x) < EFTER && abs(S2.y - S.y) < NER)) intill(); }
      kr.dt = dt; const i = I[S2.vem].h - I[S2.vem].v, n = Math.max(1, Math.ceil(dt * 120 - .01)); if (S2.dod <= 0) { S2.folj(); for (let k = 0; k < n; k++) S2.steg1(dt / n, i); }
      // hon försvann ur bild, ramlade eller fastnade i något som bara ledaren kan: tillbaka till den andra så fort den står stadigt
      const bort = S2.dod > 0 || S2.simma || abs(S2.x - S.x) > EFTER || abs(S2.y - S.y) > NER; borttid = bort ? borttid + dt : 0;
      if (borttid > .35 && (S.mark || borttid > 1.6)) { intill(); borttid = 0; FL[S2.vem].nyHar = true; P.ring(S2.x, S2.y + .9, S2.vem === 'alma' ? '#9fdcff' : '#ffb3d4', .5, 7); P.gnistor(S2.x, S2.y + .9, 12, '#ffffff', 4); ljud.byt(); }
      else if (!bort && S2.x > S.x + LEDA && S.mark && S2.mark && !(S.kedja > 0)) leda();
      Object.assign(foljPos, { x: S2.x, y: S2.y, vx: S2.vx, vy: S2.vy, mark: S2.mark, dir: S2.dir, z: foljPos.z + (-.4 - foljPos.z) * Math.min(1, dt * 8), bredvid: 0, h: { glid: S2.glid, rutsch: S2.rutsch, kryp: S2.kryp, p: S2.p, mark: S2.mark, simma: false } }); return true;
    },
    /** Når den andra en stjärna räknas den också */
    tar: (x, y) => pa && egen && abs(S2.x - x) < .62 && y > S2.y - .35 && y < S2.y + 1.85,
  };
}
