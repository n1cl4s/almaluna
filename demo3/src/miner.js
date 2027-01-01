// Systrarnas miner: båda reagerar på det som händer på banan, också den man inte styr. Sist sagda gäller över det systrar.js har valt.
// Ordning, högst först: träffad > hittat något > fara framför > jagad > systrarna tittar på varandra > det systrar.js säger.
// Hur varje min ser ut står i MINER i flicka.js. Här skapas inga nya objekt medan man spelar.
import { systerblick } from './systerblick.js';
const { abs, max, min, hypot } = Math, clamp = (v, a, b) => max(a, min(b, v));
// NARA: så nära framför dem en fara ska vara, SLAPP: så långt bort den släpps, HALL: så länge minen minst sitter kvar (annars flimrar den)
export const NARA = 4.2, SLAPP = 5.4, HALL = .5, TRAFF = 1.1, FYND = 1.9, SYSKON = .9, VILA = 2;
const PAR = ['alma', 'luna'];

export function miner({ FL, av }) {
  const E = { traff: 0, vem: 'alma', fynd: 0, glim: null, syskon: 0, vila: 0 }, F = { o: null, x: 0, y: 0, hall: 0, d: 0 }, J = { x: 0, y: 0 }, blick = { alma: [0, 0], luna: [0, 0] }; let tid = 0, lop = 0; const social = systerblick();
  const mot = (q, x, y, dir) => { const p = FL[q].pos, b = blick[q]; b[0] = dir * clamp((x - p.x) * dir * .45, -1.7, .8); b[1] = clamp((y - p.y - 1.4) * -.25, -1, .7); av[q].blick = b; };
  const fram = (b, S) => { b[0] = S.dir * .5; b[1] = 0; return b; };
  // den närmaste faran framför dem. Den som redan syns får vara lite längre bort innan den släpps
  const prova = (o, x, y, S) => { const d = (x - S.x) * S.dir, dy = abs(y - S.y - .6); if (d < -.3 || dy > 3 || d > (F.o === o ? SLAPP : NARA) || d >= F.d) return; F.d = d; F.n = o; F.x = x; F.y = y; };
  const leta = (S, bana) => {
    F.d = 99; F.n = null; if (bana.fi) for (const f of bana.fi) { if (f.dod || f.borta || abs(f.x - S.x) > 14) continue; prova(f, f.x, f.y, S); if (f.kula?.pa && !f.kula.vand) prova(f.kula, f.kula.x, f.kula.y, S); }
    if (bana.hot) for (const h of bana.hot) if (!h.borta && !h.nod && !h.flyg && h.typ !== 'boll') /* bollar är inget att vara rädd för */ prova(h, h.x, h.y, S); F.o = F.n; return F.o; };
  // finns en fiende bakom dem är den passerad: då ska de inte se rädda ut längre
  const passerad = (S, bana) => { if (bana.strid?.()) return false; for (const L of [bana.fi, bana.hot]) if (L) for (const f of L) if (!f.dod && !f.borta && abs(f.x - S.x) < 4.3 && abs(f.y - S.y) < 3) return true; return false; };
  return { E, F,
    traff(vem) { E.traff = TRAFF; E.vem = vem; }, fynd(glim) { E.fynd = FYND; E.glim = glim; },
    /** Systrarna tittar på varandra och ler. tvinga: vid systerkast, annars högst varannan sekund */
    syskon(tvinga) { if (E.vila > 0 && !tvinga) return; E.syskon = SYSKON; E.vila = VILA; },
    steg(dt, c) {
      const { S, bana } = c; tid += dt; E.traff = max(0, E.traff - dt); E.fynd = max(0, E.fynd - dt); E.syskon = max(0, E.syskon - dt); E.vila = max(0, E.vila - dt); F.hall = max(0, F.hall - dt); if (!c.spelar) { F.o = null; social.step(dt,c,FL,av,true); return; }
      const fara = S.dod > 0 ? null : leta(S, bana); if (fara) F.hall = HALL; /* springer de på en stund utan fara tittar de på varandra och ler, ungefär var sjunde sekund */ lop = S.mark && abs(S.vx) > 5.5 && !fara && !S.vagn && !S.skate ? lop + dt : max(0, lop - dt * 2); if (lop > 3) { lop = -4; E.syskon = SYSKON; E.vila = VILA; } const jagad = S.dod <= 0 && !!bana.jagare?.(S, J), forbi = !fara && !jagad && F.hall <= 0 && (av.alma.min === 'radd' || av.luna.min === 'radd') && passerad(S, bana);
      for (let i = 0; i < 2; i++) { const q = PAR[i], a = av[q], andra = PAR[1 - i], p = FL[andra].pos; if (a.akt && a.akt !== 'kast' && a.akt !== 'vingla') continue;
        if (E.traff > 0) { const u = TRAFF - E.traff; if (q === E.vem) { a.min = u < .45 ? 'ont' : 'radd'; const b = blick[q]; b[0] = 0; b[1] = u < .45 ? .6 : .2; a.blick = b; } else { a.min = 'radd'; mot(q, p.x, p.y + 1.2, S.dir); } }
        else if (E.fynd > 0) { a.min = FYND - E.fynd < .65 ? 'oj' : 'glad'; if (E.glim) mot(q, E.glim.px ?? E.glim.x, (E.glim.py ?? E.glim.y) + .3, S.dir); }
        else if (F.hall > 0) { a.min = 'radd'; mot(q, F.x, F.y, S.dir); }
        else if (jagad) { /* de springer framåt men kastar en blick bakåt då och då, inte samtidigt */ const k = (tid + i * 1.3) % 2.6; if (k < .8) { a.min = 'radd'; mot(q, J.x, J.y, S.dir); } else { a.min = 'fokus'; a.blick = fram(blick[q], S); } }
        else if (E.syskon > 0 && !c.borta) { a.min = 'glad'; mot(q, p.x, p.y + 1.4, S.dir); a.blick[0] = (p.x > FL[q].pos.x ? 1 : -1) * (p.x > FL[q].pos.x === S.dir > 0 ? .8 : 1.7); }
        else if (forbi && a.min === 'radd' && a.akt !== 'vingla') a.min = S.kedja >= 5 ? 'glad' : null; }
      social.step(dt,c,FL,av,!!(E.traff || E.fynd || F.hall || jagad || E.syskon || bana.strid?.()));
    } };
}
