// Spelets stora data ligger i egna filer i mappen del/ (se verktyg/packa.js), så att starten inte väntar på det som behövs senare.
// Tjejerna hämtas samtidigt som sidan. Resten hämtas i bakgrunden medan startbilden och kartan visas, och är alltid på plats innan en bana byggs.
const V = window.DELV || {}, PA = new Map(), KLAR = new Map(), vila = ms => new Promise(r => setTimeout(r, ms));
const skript = (namn, n) => new Promise(r => { const s = document.createElement('script'); s.src = `del/${namn}.js?v=${V[namn]}` + (n ? '&n=' + n : ''); s.onload = s.onerror = () => { s.remove(); r(); }; document.head.append(s); });
const finns = namn => KLAR.has(namn) || !!window.DEL?.[namn];
// Packas upp först när den behövs, alltså när en bana byggs. Görs det när den kommer hackar kartan till
const oppna = namn => { if (KLAR.has(namn)) return; const t = window.DEL[namn], b = atob(t), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); KLAR.set(namn, u); delete window.DEL[namn]; };
/** Delens data, eller null om den inte har kommit än */
export const del = namn => finns(namn) ? (oppna(namn), KLAR.get(namn)) : null;
/** Hämtar en del. Bryts nätet görs nya försök tills den är här. */
export const hamta = namn => { if (!PA.has(namn)) PA.set(namn, (async () => { const forst = document.getElementById('del-' + namn); if (forst && !finns(namn) && !forst.dataset.klar) await new Promise(r => { forst.addEventListener('load', r); forst.addEventListener('error', r); }); for (let n = 0; !finns(namn); n++) { if (n) await vila(Math.min(8000, 500 * 2 ** n)); await skript(namn, n); } })()); return PA.get(namn); };
/** Allt som en bana kan behöva */
export const hamtaAllt = () => Promise.all(['tjejer', 'gaster', 'klader', 'syskon'].map(hamta));
