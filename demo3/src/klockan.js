// Klockan i första världen: hinna till skolan (bana.skoltid), hinna till tåget, hinna till Entré innan det stänger.
// Banor med samma grupp delar klocka: tiden till tåget börjar i Skateparken, fortsätter på Fotbollsplanen och tar slut på perrongen.
// Extreme Zone har en egen (bana.stangning), som startar mitt i banan och inte går att hinna med.
export const TIDER = {
  skatepark: { grupp: 'tag', tid: 240, text: 'Tåget går', slut: 'Tåget gick!' },
  planen: { grupp: 'tag', tid: 150, text: 'Tåget går', slut: 'Tåget gick!' },
  emporia: { grupp: 'tag', tid: 45, text: 'Tåget går', slut: 'Tåget gick!', framme: S => S.fast || S.x > 200, hann: 'Vi hann med tåget!' },
  cykel: { grupp: 'entre', tid: 110, text: 'Entré stänger', slut: 'Entré stänger nu!', framme: S => S.x > 657.5, hann: 'Vi hann in!' },
};
/** c: { visa(kvar, text), dolj(), ljud, rop(text, bra), poang(n) } */
export const klockan = c => { let id = '', grupp = '', in0 = 0, kvar = 0, sek = null, klar = 0;
  return {
    get kvar() { return kvar; }, set kvar(v) { kvar = v; }, get klar() { return klar; },
    /** Banan börjar, eller börjar om. Kommer man från förra banan i samma grupp följer tiden med */
    borja(ny) { const T = TIDER[ny]; sek = null; klar = 0; if (!T) { id = grupp = ''; c.dolj(); return; } if (ny !== id) { in0 = T.grupp === grupp ? kvar : T.tid; id = ny; grupp = T.grupp; } kvar = in0; },
    steg(dt, S, bana) { const T = TIDER[id]; bana.kvar = T ? kvar : undefined; if (!T || klar) return; if (T.framme?.(S)) { klar = 1; c.dolj(); if (kvar > 0) { const n = Math.round(kvar) * 10; c.poang(n); c.rop(`${T.hann}  +${n}`, true); c.ljud.heja(); } return; }
      const f = kvar; kvar -= dt; if (f > 0 && kvar <= 0) { c.ljud.ringer(1.4); c.rop(T.slut, false); } const s = Math.ceil(kvar); if (s === sek) return; sek = s; if (s > 0 && s <= 10) c.ljud.tickar(s <= 5); c.visa(s, T.text); },
  }; };
