// Ett enda ställe bestämmer bildkvaliteten, och alla filer läser den härifrån.
// Spelaren väljer aldrig något: spelet tar det enheten klarar. 'full' = allt, 'mellan' = starka telefoner: datorns tjejer, kontaktskuggor och djup i bakgrunden men uträknat på ett billigare sätt, 'latt' = för enklare telefoner, lika skarp men utan de dyra delarna, 'av' = sista utvägen.
// För prov går det att tvinga med ?film=av|latt|mellan|full i adressen (?film = full, ?film=0 och ?enkel = av).
const NIVAER = {
  av: { film: false, latt: false, ao: false, dof: false, stralSteg: 0, stralDel: 0, bloomNiva: 0, msaa: 0, skuggKarta: 1024, pxTak: 1.45e6, utTak: 1.45e6, dukStorlek: 1024, tat: false },
  latt: { film: true, latt: true, ao: false, dof: false, stralSteg: 20, stralDel: 4, bloomNiva: 3, msaa: 4, skuggKarta: 1536, pxTak: 1.45e6, utTak: 3.1e6, dukStorlek: 2048, tat: false },
  mellan: { film: true, latt: true, figur: true, ao: true, aoSteg: 7, aoSud: 1, djup: true, dof: false, stralSteg: 20, stralDel: 4, bloomNiva: 4, msaa: 4, skuggKarta: 1536, pxTak: 1.45e6, utTak: 3.1e6, dukStorlek: 2048, tat: 1.6 },
  full: { film: true, latt: false, figur: true, ao: true, aoSteg: 14, aoSud: 2, dof: true, stralSteg: 40, stralDel: 3, bloomNiva: 5, msaa: 4, skuggKarta: 1536, pxTak: 2.1e6, utTak: 3.8e6, dukStorlek: 2048, tat: true },
}, STEG = ['av', 'latt', 'mellan', 'full'];
const SANKT = 'alma3d-sankt2'; // nivån spelet fått sänka till under det här besöket
/** Kameralagret för allt genomskinligt i spelplanet (sken, ljusfrön, maneter, partiklar). Filmen ritar det efter oskärpan, se film.js. */
export const FX = 1;
/** Den valda nivån. Fylls i direkt, och en gång till av valj när grafikkortet är känt. */
export const K = {};

const lagrat = (var_, nyckel) => { try { const v = var_.getItem(nyckel); return v in NIVAER ? v : null; } catch { return null; } };
const franAdress = () => { const q = new URLSearchParams(location.search), v = q.get('film'); if (v !== null) return v in NIVAER ? v : v === '0' ? 'av' : 'full'; return q.has('enkel') ? 'av' : null; };
// telefoner börjar på mellan om de inte säger att de har lite minne. Orkar de inte går spelet ner till latt av sig självt och minns det i ett dygn
const ORKAR = 'alma3d-orkar', DAGAR = 864e5, orkarInte = () => { try { return Date.now() - (+localStorage.getItem(ORKAR) || 0) < DAGAR; } catch { return false; } };
const franEnhet = () => { const tel = matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 820; return navigator.deviceMemory <= 4 ? 'latt' : tel ? orkarInte() ? 'latt' : 'mellan' : navigator.hardwareConcurrency <= 4 ? 'latt' : 'full'; };
const max0 = v => Math.max(1, v), satt = niva => Object.assign(K, NIVAER[niva], { niva });
const onskad = () => { const a = franAdress(); if (a) return a; const v = franEnhet(), tak = lagrat(sessionStorage, SANKT); return tak && STEG.indexOf(tak) < STEG.indexOf(v) ? tak : v; }; // har enheten inte orkat stannar den lägre nivån hela besöket
satt(onskad());
/** Provet har valt nivån i adressen */
export const tvingad = () => franAdress() !== null;
/** Nivåerna spelet kan behöva gå ner till, den närmaste först. 'av' är sista utvägen och görs inte klar i förväg, så dit byts det bara när en bana laddas (se sank). */
export const lagre = () => STEG.slice(1, max0(STEG.indexOf(K.niva))).reverse();
/** Byter nivå en stund utan att minnas det, medan den lättare bilden görs klar bakom laddbilden. */
export const lana = niva => satt(niva);

/** Klarar grafikkortet filmens bildformat? Frågas innan R skapas, för kantutjämningen går bara att välja då. */
export const kanFilm = () => { try { const g = document.createElement('canvas').getContext('webgl2'), ja = !!g && !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float')); g?.getExtension('WEBGL_lose_context')?.loseContext(); return ja; } catch { return true; } };
/** Anropas direkt efter att R skapats, innan något byggs. Kan grafikkortet inte rita filmens format blir det 'av'. */
export function valj(R) {
  const kan = R.capabilities.isWebGL2 !== false && (R.extensions.has('EXT_color_buffer_float') || R.extensions.has('EXT_color_buffer_half_float'));
  satt(kan ? onskad() : 'av'); return K;
}
/** Ett steg ner, när bildtakten inte räcker. Ger true om nivån ändrades. Från 'latt' byts inget mitt i en bana, för 'av' är inte gjord i förväg och bilden skulle frysa. Då sparas 'av' till nästa gång en bana laddas under besöket. */
export function sank() {
  const i = STEG.indexOf(K.niva); if (i <= 0) return false;
  if (K.niva === 'latt') { try { sessionStorage.setItem(SANKT, 'av'); } catch { /* lagringen är låst */ } return false; }
  if (K.niva === 'mellan') try { localStorage.setItem(ORKAR, Date.now()); } catch { /* lagringen är låst */ }
  satt(STEG[i - 1]); try { sessionStorage.setItem(SANKT, K.niva); } catch { /* lagringen är låst */ } return true;
}
const enkelt = v => v && typeof v === 'object' && !Array.isArray(v), smalt = (a, b) => { const ut = { ...a }; for (const k in b) ut[k] = enkelt(b[k]) && enkelt(a?.[k]) ? smalt(a[k], b[k]) : b[k]; return ut; };
let anpassat = false;
/** Lägger in varje temas film.over en gång, innan något byggs. */
export function anpassaTeman(TEMAN) {
  if (anpassat) return; anpassat = true;
  for (const t of Object.values(TEMAN)) if (t.film?.over) Object.assign(t, smalt(t, t.film.over));
}
