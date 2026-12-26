// Nära ögat: snuddar man förbi en fara utan att bli träffad kommer ett svisch, en liten stöt i handen och lite kraft tillbaka.
// Det räknas när faran har passerat, och bara om farten var riktig, så att det inte går att stå och nagga på samma fiende.
const { abs, max, hypot, sign } = Math;
export const NARA = { gap: .60, kraft: 8, vila: 5, fart: 3.2 };
export const naraOgat = ({ S, far, traff }) => {
  const M = new Map(); // fara → { min: minsta avståndet, sida, vila }
  return { nolla() { M.clear(); },
    /** oskadd: hon kan bli träffad just nu. Den som nyss blev träffad eller studsade på faran får inget */
    steg(dt, oskadd) {
      for (const f of far()) {
        if (f.dod || f.borta || f.flyg || f.bort > 0) { M.delete(f); continue; }
        const dx = f.x - S.x, nara = abs(dx) < 2.4 && abs(f.y - S.y) < 5; let m = M.get(f); if (!nara && !m) continue; if (!m) M.set(f, m = { min: 9, sida: 0, vila: 0 });
        if (m.vila > 0) { m.vila -= dt; m.min = 9; m.sida = sign(dx); continue; } if (!nara) { M.delete(f); continue; }
        if (!oskadd) { m.vila = 1; continue; }
        const y = Math.max(S.y + .3, Math.min(S.y + 1.45, f.y)), r = f.r ?? .5; m.min = Math.min(m.min, hypot(max(0, abs(dx) - .28), f.y - y) - r); m.sida ||= sign(dx);
        if (sign(dx) !== m.sida && abs(dx) > r + .35) { if (m.min < NARA.gap && abs(S.vx) > NARA.fart) { m.vila = NARA.vila; traff(f, m.min); } else { m.min = 9; m.sida = sign(dx); } }
      }
    } };
};
