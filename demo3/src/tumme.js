// Styrningen till vänster på telefonen. Den följer tummen, så att man slipper titta ner.
// Första trycket gäller den sida man träffar. Sedan räknas bara åt vilket håll tummen drar: VAND bildpunkter tillbaka vänder, var på skärmen tummen än är.
// Trycker man igen nära samma ställe strax efteråt menar man samma håll, även om tummen har glidit över mitten.
// Under vattnet är det en spak, och dess mitt är där tummen landade.
export const VAND = 20; const SAMMA = 34, MINNE = 1400, RAD = 46;
/** Själva räknandet, utan skärm, så att det går att prova. */
export function tumme() {
  let hall = 0, ytter = 0, ux = 0, ut = -1e9, uh = 0, mx = 0, my = 0;
  return {
    ner(x, y, mitt, t) { hall = t - ut < MINNE && Math.abs(x - ux) < SAMMA ? uh : x > mitt ? 1 : -1; ytter = x; mx = x; my = y; return hall; },
    dra(x) { if (hall > 0) { ytter = Math.max(ytter, x); if (x < ytter - VAND) { hall = -1; ytter = x; } } else if (hall < 0) { ytter = Math.min(ytter, x); if (x > ytter + VAND) { hall = 1; ytter = x; } } return hall; },
    upp(x, t) { ux = x; ut = t; uh = hall; hall = 0; },
    // drar man längre än spaken räcker följer mitten med, så att det alltid går att vända direkt
    spak(x, y) { let dx = x - mx, dy = y - my; const l = Math.hypot(dx, dy); if (l > RAD) { const k = 1 - RAD / l; mx += dx * k; my += dy * k; dx = x - mx; dy = y - my; } const X = dx / RAD, Y = -dy / RAD; return Math.hypot(X, Y) < .22 ? [0, 0] : [X, Y]; },
  };
}
/** Kopplar in den. simmar() säger om de simmar just nu. Ger en funktion som anropas en gång per bild. */
export function tumstyrning($, ned, simmar) {
  const e = $('v'), T = tumme(); let sist = null, seg = false, var0 = false;
  const visa = h => { ned.h = +(h > 0); ned.v = +(h < 0); $('kh').classList.toggle('ner', h > 0); $('kv').classList.toggle('ner', h < 0); };
  e.addEventListener('pointerdown', v => { v.preventDefault(); if (sist) return; e.setPointerCapture(v.pointerId); sist = v; const r = e.getBoundingClientRect(); visa(T.ner(v.clientX, v.clientY, r.left + r.width / 2, v.timeStamp)); });
  e.addEventListener('pointermove', v => { if (sist && v.pointerId === sist.pointerId) { sist = v; if (!seg) visa(T.dra(v.clientX)); } });
  for (const n of ['pointerup', 'pointercancel']) e.addEventListener(n, v => { if (!sist || v.pointerId !== sist.pointerId) return; T.upp(v.clientX, v.timeStamp); sist = null; $('spk').style.transform = ''; visa(0); });
  return () => { const nu = simmar(); if (nu !== var0) { var0 = nu; document.body.classList.toggle('simmar', nu); } if (!sist) { ned.x = ned.y = 0; seg = false; return; } if (nu) seg = true; if (!seg) return; const [x, y] = T.spak(sist.clientX, sist.clientY); ned.x = nu ? x : 0; ned.y = nu ? y : 0; ned.h = +(x > .35); ned.v = +(x < -.35); $('spk').style.transform = `translate(${x * 34}px,${-y * 34}px)`; };
}
