// Ett enda ställe bestämmer bildkvaliteten, och alla filer läser den härifrån.
// 'av' = vanlig ritning, 'latt' = filmbilden utan de dyra delarna, 'full' = allt.
// Ordning: ?film=av|latt|full i adressen (?film = full, ?film=0 och ?enkel = av), sedan valet i pausmenyn, sedan det enheten klarar.
const NIVAER = {
  av: { film: false, latt: false, ao: false, dof: false, stralSteg: 0, stralDel: 0, bloomNiva: 0, msaa: 0, skuggKarta: 1024, pxTak: 1.45e6, dukStorlek: 1024, tat: false },
  latt: { film: true, latt: true, ao: false, dof: false, stralSteg: 20, stralDel: 4, bloomNiva: 3, msaa: 0, skuggKarta: 1024, pxTak: 1.0e6, dukStorlek: 1024, tat: false },
  full: { film: true, latt: false, ao: true, dof: true, stralSteg: 40, stralDel: 3, bloomNiva: 5, msaa: 4, skuggKarta: 1536, pxTak: 1.45e6, dukStorlek: 2048, tat: true },
}, STEG = ['av', 'latt', 'full'];
export const NYCKEL = 'alma3d-kvalitet', SANKT = 'alma3d-sankt'; // valet i pausmenyn, och nivån spelet fått sänka till under det här besöket
/** Kameralagret för allt genomskinligt i spelplanet (sken, ljusfrön, maneter, partiklar). Filmen ritar det efter oskärpan, se film.js. */
export const FX = 1;
/** Den valda nivån. Fylls i direkt, och en gång till av valj när grafikkortet är känt. */
export const K = {};

const lagrat = (var_, nyckel) => { try { const v = var_.getItem(nyckel); return v in NIVAER ? v : null; } catch { return null; } };
const franAdress = () => { const q = new URLSearchParams(location.search), v = q.get('film'); if (v !== null) return v in NIVAER ? v : v === '0' ? 'av' : 'full'; return q.has('enkel') ? 'av' : null; };
const franEnhet = () => matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 820 || navigator.deviceMemory <= 4 || navigator.hardwareConcurrency <= 4 ? 'latt' : 'full';
const satt = niva => Object.assign(K, NIVAER[niva], { niva });
const onskad = () => { const a = franAdress(); if (a) return a; const v = lagrat(localStorage, NYCKEL) || franEnhet(), tak = lagrat(sessionStorage, SANKT); return tak && STEG.indexOf(tak) < STEG.indexOf(v) ? tak : v; }; // har enheten inte orkat stannar den lägre nivån hela besöket
satt(onskad());

/** Anropas direkt efter att R skapats, innan något byggs. Kan grafikkortet inte rita filmens format blir det 'av'. */
export function valj(R) {
  const kan = R.capabilities.isWebGL2 !== false && (R.extensions.has('EXT_color_buffer_float') || R.extensions.has('EXT_color_buffer_half_float'));
  satt(kan ? onskad() : 'av'); return K;
}
/** Ett steg ner, när bildtakten inte räcker. Ger true om nivån ändrades. */
export function sank() {
  const i = STEG.indexOf(K.niva); if (i <= 0) return false;
  satt(STEG[i - 1]); try { sessionStorage.setItem(SANKT, K.niva); } catch { /* lagringen är låst */ } return true;
}
/** Nivån efter den nuvarande i pausmenyn: Full, Lätt, Av och runt igen. */
export const nastaNiva = () => STEG[(STEG.indexOf(K.niva) + STEG.length - 1) % STEG.length];
/** Sparar valet från pausmenyn. Det gäller före både ett tidigare byte i adressen och en sänkning. */
export function sparaNiva(niva) {
  try { localStorage.setItem(NYCKEL, niva); sessionStorage.removeItem(SANKT); } catch { /* lagringen är låst */ }
  try { const u = new URL(location.href); u.searchParams.delete('film'); u.searchParams.delete('enkel'); history.replaceState(null, '', u); } catch { /* inbäddad */ }
}

const enkelt = v => v && typeof v === 'object' && !Array.isArray(v), smalt = (a, b) => { const ut = { ...a }; for (const k in b) ut[k] = enkelt(b[k]) && enkelt(a?.[k]) ? smalt(a[k], b[k]) : b[k]; return ut; };
let anpassat = false;
/** Lägger in varje temas film.over (färger som bara gäller med filmbilden) en gång, innan något byggs. */
export function anpassaTeman(TEMAN) {
  if (anpassat || !K.film) return; anpassat = true;
  for (const t of Object.values(TEMAN)) if (t.film?.over) Object.assign(t, smalt(t, t.film.over));
}
