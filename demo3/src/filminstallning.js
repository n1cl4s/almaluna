// Kvalitetsnivåer för den valfria filmrenderingen. Ren logik så att nivåer och automatisk nedgradering kan testas utan webbläsare.
export const FILM_KVALITETER = Object.freeze({
  hog: Object.freeze({ namn: 'Hög', ao: 14, skarpAo: true, dof: 28, stralar: 40, bloom: true }),
  balanserad: Object.freeze({ namn: 'Balanserad', ao: 8, skarpAo: true, dof: 0, stralar: 16, bloom: true }),
  prestanda: Object.freeze({ namn: 'Prestanda', ao: 4, skarpAo: false, dof: 0, stralar: 0, bloom: false }),
});
export const FILMORDNING = Object.freeze(['hog', 'balanserad', 'prestanda']);
export function filmprofil(niva) { return FILM_KVALITETER[niva] || FILM_KVALITETER.hog; }
// ?film saknas = av. ?film eller ?film=auto/hog = hög med automatisk nedgradering. Övriga namn är låsta nivåer.
export function filmlage(sok = '') {
  const q = new URLSearchParams(sok); if (!q.has('film')) return { niva: 'av', auto: false };
  const v = String(q.get('film') || '').toLowerCase();
  if (['av', 'off', '0', 'false', 'nej'].includes(v)) return { niva: 'av', auto: false };
  if (['balanserad', 'balanced', 'medel'].includes(v)) return { niva: 'balanserad', auto: false };
  if (['prestanda', 'performance', 'low', 'lag'].includes(v)) return { niva: 'prestanda', auto: false };
  return { niva: 'hog', auto: true };
}
export function lagreNiva(niva) { const i = FILMORDNING.indexOf(niva); return i < 0 || i >= FILMORDNING.length - 1 ? null : FILMORDNING[i + 1]; }
export function autoNedgradera(niva, antalDåliga, gräns = 20.5, krävs = 12) { if (antalDåliga < krävs) return niva; return lagreNiva(niva) || niva; }
