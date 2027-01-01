// TV-läget: handkontroller (Switch Pro, Joy-Con, PlayStation, Xbox) i stället för knapparna på skärmen.
// Det finns ingen inställning. Rör man en kontroll göms knapparna, så att bara spelet syns när telefonen speglas på en TV.
// Den som trycker först styr Alma, den andra styr Luna, och då börjar två spelare av sig självt. Stängs en kontroll av pausar spelet.
// Knappar: hoppa = A/B, byt tjej = X/Y eller axelknapparna, pausa = HOME, + eller − (Capture på en vänster Joy-Con om webbläsaren mappar den som Home). Med två spelare hoppar alla fyra knapparna.
// I pausen och butikerna flyttar man en ram med spaken: A väljer, B går tillbaka. X/Y i pausen byter vem som har vilken kontroll.
const DOD = .45, TJEJ = ['alma', 'luna'], MINNE = 'alma3d-tv', B = document.body;
/** Läser av en kontroll. Rent räknande, utan skärm, så att det går att prova */
export function las(g) {
  const k = n => !!(g.buttons[n] && (g.buttons[n].pressed || g.buttons[n].value > .5)), a = n => g.axes[n] || 0, std = g.mapping === 'standard'; let x = a(0), y = a(1);
  // en del kontroller utan standardkarta har styrkorset som en enda axel, i åtta steg från upp
  if (!std && g.axes.length > 9 && Math.abs(a(9)) <= 1.01 && a(9) !== 0) { const v = Math.round((a(9) + 1) * 3.5) * Math.PI / 4; x = Math.abs(x) > DOD ? x : Math.sin(v); y = Math.abs(y) > DOD ? y : -Math.cos(v); }
  return { v: x < -DOD || std && k(14), h: x > DOD || std && k(15), u: y < -DOD || std && k(12), n: y > DOD || std && k(13), a: k(0), b: k(1), byt: k(2) || k(3), axel: k(4) || k(5) || k(6) || k(7), paus: k(8) || k(9) || std && k(16) };
}
const TOM = { v: false, h: false, u: false, n: false, a: false, b: false, byt: false, axel: false, paus: false };
export const KONTROLL = { spel: null }; // main.js lägger sin styrning här: { ned, S, DUO, duoPa, byt, hopp, spelar }
const minne = (() => { try { return JSON.parse(sessionStorage.getItem(MINNE)) || {}; } catch { return {}; } })(), plats = [null, null], vemHar = minne.vem || {}, nyckel = g => g.id + '#' + g.index; let bytta = !!minne.bytta, duoSagt = false;
const spara = () => { try { if (B.classList.contains('tv')) sessionStorage.setItem(MINNE, JSON.stringify({ bytta, vem: vemHar })); else sessionStorage.removeItem(MINNE); } catch { /* låst */ } };
const tangent = (key, ner) => dispatchEvent(new KeyboardEvent(ner ? 'keydown' : 'keyup', { key, bubbles: true, cancelable: true })), tryck = key => { tangent(key, true); tangent(key, false); };
// skärmen får inte släckas när ingen rör den
let vaken = null; const hallVaken = () => { if (vaken || document.hidden || !B.classList.contains('tv')) return; vaken = navigator.wakeLock?.request('screen').then(l => l.addEventListener('release', () => { vaken = null; })).catch(() => { vaken = null; }) || null; };
const tv = v => { if (B.classList.contains('tv') !== v) { B.classList.toggle('tv', v); spara(); } if (v) hallVaken(); };

// ---- ramen i pausen och butikerna ----
let vald = null; const meny = () => document.querySelector('#butik.pa') || document.querySelector('#paus.pa'), synlig = e => !e.disabled && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden', mitt = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
const valj = e => { document.querySelectorAll('.tvram').forEach(q => q.classList.remove('tvram')); vald = e ? { e, p: mitt(e) } : null; e?.classList.add('tvram'); };
function menySteg(M, ny) {
  const L = [...M.querySelectorAll('button')].filter(synlig); if (!L.length) return;
  if (!vald || !L.includes(vald.e)) { const p = vald?.p, kvar = p && M.contains(document.querySelector('.tvram')); valj(p && !kvar ? L.reduce((a, b) => Math.hypot(mitt(a)[0] - p[0], mitt(a)[1] - p[1]) <= Math.hypot(mitt(b)[0] - p[0], mitt(b)[1] - p[1]) ? a : b) : L[0]); }
  for (const [k, dx, dy] of [['v', -1, 0], ['h', 1, 0], ['u', 0, -1], ['n', 0, 1]]) if (ny[k]) { const [x, y] = mitt(vald.e); let bast = null, b = 1e9; for (const q of L) { if (q === vald.e) continue; const [X, Y] = mitt(q), fram = (X - x) * dx + (Y - y) * dy, sida = Math.abs((X - x) * dy) + Math.abs((Y - y) * dx); if (fram > 8 && fram + sida * 2 < b) { b = fram + sida * 2; bast = q; } } if (bast) valj(bast); }
  if (ny.paus) tryck('Escape'); else if (ny.a) vald.e.click(); else if (ny.b) tryck('Escape'); else if (ny.byt && M.id === 'paus' && plats[1] !== null) { bytta = !bytta; spara(); tryck('Escape'); }
}

// ---- en gång per bild ----
let fore = [TOM, TOM], iMeny = false; const halls = { v: 0, h: 0, u: 0, n: 0 };
const pilar = { v: 'ArrowLeft', h: 'ArrowRight', u: 'ArrowUp', n: 'ArrowDown' };
function steg() {
  const alla = [...(navigator.getGamepads?.() || [])].filter(g => g && g.connected !== false);
  let borta = false; plats.forEach((ix, i) => { if (ix !== null && !alla.some(g => g.index === ix)) { plats[i] = null; borta = true; } });
  if (borta) { if (plats[0] === null && plats[1] !== null) { plats[0] = plats[1]; plats[1] = null; fore = [fore[1], TOM]; bytta = !bytta; } const s = KONTROLL.spel; duoSagt = false; if (s?.spelar()) s.pausa(); if (s?.DUO.pa) s.duoPa(false); if (plats[0] === null) { bytta = false; tv(false); } slappAllt(); }
  // en ny kontroll räknas först när någon trycker på den
  for (const g of alla) if (!plats.includes(g.index) && Object.values(las(g)).some(Boolean)) { const i = plats.indexOf(null); if (i < 0) break; plats[i] = g.index; fore[i] = i === 1 ? { ...las(g), paus: false } : { ...TOM }; if (i === 0 && vemHar[nyckel(g)]) bytta = vemHar[nyckel(g)] === 'luna'; /* samma tjej som före omladdningen, vem som än trycker först */ tv(true); }
  if (plats[0] === null) return; if (!B.classList.contains('tv')) tv(true); /* banan byter ut sidans klasser när den startar */
  if (plats[1] !== null) { let nytt = false; plats.forEach((ix, i) => { const k = nyckel(alla.find(g => g.index === ix)), v = TJEJ[+(!!i !== bytta)]; if (vemHar[k] !== v) { vemHar[k] = v; nytt = true; } }); if (nytt) spara(); if (!duoSagt && KONTROLL.spel) { duoSagt = true; if (!KONTROLL.spel.DUO.pa) KONTROLL.spel.duoPa(true); } }
  const nu = plats.map(ix => ix === null ? TOM : las(alla.find(g => g.index === ix))), ny = nu.map((q, i) => Object.fromEntries(Object.keys(TOM).map(k => [k, q[k] && !fore[i][k]]))), upp = nu.map((q, i) => Object.fromEntries(Object.keys(TOM).map(k => [k, !q[k] && fore[i][k]])));
  const nagon = L => Object.fromEntries(Object.keys(TOM).map(k => [k, L.some(q => q[k])])); fore = nu;
  if (borta) return; // registrera nya kontroller, men låt frånkopplingspausen vara kvar
  const M = meny(); if (M) { if (!iMeny) { iMeny = true; slappAllt(); valj(null); } menySteg(M, nagon(ny)); return; } if (iMeny) { iMeny = false; valj(null); return; }
  const s = KONTROLL.spel, N = nagon(ny), H = nagon(nu), U = nagon(upp);
  if (N.paus && s) { tryck('Escape'); return; }
  // kartan, startbilden och resultatet går på samma tangenter som på datorn
  if (!s || !s.spelar()) { if (!s) for (const k in pilar) if (!!halls[k] !== H[k]) { halls[k] = +H[k]; tangent(pilar[k], H[k]); } if (N.a || N.b) tryck('Enter'); else if (!s && (N.byt || N.axel)) tryck('c'); return; }
  if (s.DUO.pa) {
    if (N.u && s.dorr()) { tryck('k'); return; }
    nu.forEach((q, i) => { if (plats[i] === null) return; const vem = TJEJ[+(!!i !== bytta)], I = s.DUO.I[vem], hopp = o => o.a || o.b || o.byt || o.axel; for (const k of ['v', 'h']) if (q[k]) I[k] = 1; else if (upp[i][k]) I[k] = 0; if (hopp(ny[i])) s.DUO.tryck(vem); else if (hopp(upp[i]) && !hopp(q)) s.DUO.slapp(vem); });
  } else {
    if (N.u && s.dorr()) { tryck('k'); return; }
    if (N.v) s.ned.sen = -1; if (N.h) s.ned.sen = 1; if (N.a || N.b) s.hopp(); else if ((U.a || U.b) && !H.a && !H.b) s.S.slapp(); if (N.byt || N.axel) s.byt();
  }
  // simning och liknande banor använder också upp och ner, även med två spelare
  for (const k of ['v', 'h', 'u', 'n']) if (H[k]) { s.ned[k] = 1; halls[k] = 1; } else if (halls[k]) { s.ned[k] = 0; halls[k] = 0; }
}
function slappAllt() { const s = KONTROLL.spel; for (const k in halls) { if (halls[k] && !s) tangent(pilar[k], false); if (s && halls[k]) s.ned[k] = 0; halls[k] = 0; } s?.DUO.stilla(); if (s) s.S.slapp(); }
if (navigator.getGamepads) {
  // tillbaka från en bana laddas sidan om, och kontrollen syns först när man trycker på den. Knapparna ska vara gömda ändå
  if (sessionStorage.getItem(MINNE)) tv(true);
  const loop = () => { requestAnimationFrame(loop); if (!window.SPEL?.hand) steg(); }; requestAnimationFrame(loop);
  // ingen kontroll ansluten men man trycker på skärmen: då behövs knapparna igen
  addEventListener('pointerdown', e => { if (!e.isTrusted) return; if (B.classList.contains('spelar') && ![...navigator.getGamepads()].some(Boolean)) tv(false); hallVaken(); }, true);
  const fokusBorta = () => { if (!B.classList.contains('tv')) return; slappAllt(); if (KONTROLL.spel?.spelar()) KONTROLL.spel.pausa(); };
  addEventListener('blur', fokusBorta); // HOME kan öppna systemmenyn i stället för att leverera knapp 16
  document.addEventListener('visibilitychange', () => { if (document.hidden) fokusBorta(); vaken = null; hallVaken(); });
}
KONTROLL.steg = steg; window.TVLAGE = KONTROLL; // för proven
