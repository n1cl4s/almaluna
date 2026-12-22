// Skolgårdens små evenemang: hopphage, studskedjor, klockrusning och musikenergi. Ren logik för tester.
export function nySkolgard() { return { hage: { nasta: 0, klar: false, tog: 0 }, studs: { kedja: 0, senast: null }, rusning: false, pulsT: 0, trailT: 0 }; }
export function hageKliva(s, i) {
  if (s.hage.klar || !Number.isInteger(i) || i < 0 || i > 8) return null;
  if (i !== s.hage.nasta) { if (i > s.hage.nasta) s.hage.nasta = 0; return null; }
  s.hage.nasta++; s.hage.tog++;
  if (s.hage.nasta >= 9) { s.hage.klar = true; return { typ: 'klar', antal: 9, poang: 300 }; }
  return { typ: 'steg', antal: s.hage.nasta, poang: 0 };
}
export function studsPunkt(antal) { return antal >= 3 ? 50 * antal : 0; }
export function studsLand(s, id) {
  if (s.studs.senast === id) return null;
  s.studs.senast = id; s.studs.kedja++;
  return { typ: 'kedja', antal: s.studs.kedja, poang: studsPunkt(s.studs.kedja) };
}
export function studsNer(s) { s.studs.kedja = 0; s.studs.senast = null; }
export function skolgardsEnergi({ hastighet = 0, mark = true, kombo = 0, x = 0, lage = 'start', pausad = false } = {}) {
  if (lage !== 'spel' || pausad) return 0;
  const k = Math.max(0, Math.min(1, .08 + Math.max(0, Math.min(.38, (Math.abs(hastighet) - 1) / 6 * .38)) + (mark ? 0 : .10) + Math.min(.24, Math.max(0, kombo) * .07) + (x > 174 ? .28 : 0)));
  return k;
}
