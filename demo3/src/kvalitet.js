// Ett enda ställe bestämmer bildkvaliteten, och alla filer läser den härifrån.
// Spelaren väljer aldrig något: spelet tar det enheten klarar. 'full' = allt, 'latt' = mobilens bild, lika skarp men utan de dyra delarna, 'av' = sista utvägen.
// För prov går det att tvinga med ?film=av|latt|full i adressen (?film = full, ?film=0 och ?enkel = av).
const NIVAER = {
  av: { film: false, latt: false, ao: false, dof: false, stralSteg: 0, stralDel: 0, bloomNiva: 0, msaa: 0, skuggKarta: 1024, pxTak: 1.45e6, utTak: 1.45e6, dukStorlek: 1024, tat: false },
  latt: { film: true, latt: true, ao: false, dof: false, stralSteg: 20, stralDel: 4, bloomNiva: 3, msaa: 4, skuggKarta: 1536, pxTak: 1.45e6, utTak: 3.1e6, dukStorlek: 2048, tat: false },
  full: { film: true, latt: false, ao: true, dof: true, stralSteg: 40, stralDel: 3, bloomNiva: 5, msaa: 4, skuggKarta: 1536, pxTak: 2.1e6, utTak: 3.8e6, dukStorlek: 2048, tat: true },
}, STEG = ['av', 'latt', 'full'];
const SANKT = 'alma3d-sankt'; // nivån spelet fått sänka till under det här besöket
/** Kameralagret för allt genomskinligt i spelplanet (sken, ljusfrön, maneter, partiklar). Filmen ritar det efter oskärpan, se film.js. */
export const FX = 1;
/** Den valda nivån. Fylls i direkt, och en gång till av valj när grafikkortet är känt. */
export const K = {};

const lagrat = (var_, nyckel) => { try { const v = var_.getItem(nyckel); return v in NIVAER ? v : null; } catch { return null; } };
const franAdress = () => { const q = new URLSearchParams(location.search), v = q.get('film'); if (v !== null) return v in NIVAER ? v : v === '0' ? 'av' : 'full'; return q.has('enkel') ? 'av' : null; };
const franEnhet = () => matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 820 || navigator.deviceMemory <= 4 || navigator.hardwareConcurrency <= 4 ? 'latt' : 'full';
const satt = niva => Object.assign(K, NIVAER[niva], { niva });
const onskad = () => { const a = franAdress(); if (a) return a; const v = franEnhet(), tak = lagrat(sessionStorage, SANKT); return tak && STEG.indexOf(tak) < STEG.indexOf(v) ? tak : v; }; // har enheten inte orkat stannar den lägre nivån hela besöket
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
const enkelt = v => v && typeof v === 'object' && !Array.isArray(v), smalt = (a, b) => { const ut = { ...a }; for (const k in b) ut[k] = enkelt(b[k]) && enkelt(a?.[k]) ? smalt(a[k], b[k]) : b[k]; return ut; };
let anpassat = false;
/** Lägger in varje temas film.over en gång, innan något byggs. */
export function anpassaTeman(TEMAN) {
  if (anpassat) return; anpassat = true;
  for (const t of Object.values(TEMAN)) if (t.film?.over) Object.assign(t, smalt(t, t.film.over));
}
