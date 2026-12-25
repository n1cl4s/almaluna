// Styrningen till vänster på telefonen. Den följer tummen, så att man slipper titta ner.
// Trycker man på en pil gäller alltid den pilen. Bara mitt emellan pilarna räknas det förra hållet, om man trycker igen strax efteråt.
// Man vänder genom att dra tummen över till den andra pilen, eller med ett snabbt drag bakåt var på skärmen tummen än är.
// Att tummen rullar eller glider lite medan man håller in vänder aldrig. Under vattnet är det en spak, och dess mitt är där tummen landade.
export const VAND = 26; const KVICK = 220, LANGT = 70, SAMMA = 34, MINNE = 1400, MITTEN = 22, RAD = 46;
/** Själva räknandet, utan skärm, så att det går att prova. Tiden är i millisekunder. */
export function tumme() {
  let hall = 0, ytter = 0, ux = 0, ut = -1e9, uh = 0, mx = 0, my = 0, mi = 0, spar = []; const vand = (h, x, t) => { hall = h; ytter = x; spar = [[t, x]]; };
  return {
    ner(x, y, mitt, t) { mi = mitt; mx = x; my = y; vand(uh && t - ut < MINNE && Math.abs(x - ux) < SAMMA && Math.abs(x - mitt) < MITTEN ? uh : x > mitt ? 1 : -1, x, t); return hall; },
    dra(x, t) {
      if (!hall) return 0; spar.push([t, x]); while (spar.length > 2 && spar[1][0] < t - KVICK) spar.shift(); /* den äldsta gäller tills nästa kom */
      ytter = hall > 0 ? Math.max(ytter, x) : Math.min(ytter, x); const kvick = hall > 0 ? Math.max(...spar.map(q => q[1])) - x : x - Math.min(...spar.map(q => q[1])), allt = Math.abs(x - ytter), over = (mi - x) * hall > 8;
      if (kvick > VAND || allt > LANGT || over && allt > 16) vand(-hall, x, t); return hall; },
    upp(x, t) { ux = x; ut = t; uh = hall; hall = 0; },
    get hall() { return hall; },
    // in i vattnet med tummen nere: spaken pekar redan åt det håll man höll, så att farten inte tar slut
    iVatten(x, y) { mx = x - hall * RAD * .9; my = y; },
    urVatten(x, t) { const d = x - mx; if (Math.abs(d) > RAD * .3) hall = d > 0 ? 1 : -1; vand(hall, x, t); mi = x - hall * 60; },
    // drar man längre än spaken räcker följer mitten med, så att det alltid går att vända direkt
    spak(x, y) { let dx = x - mx, dy = y - my; const l = Math.hypot(dx, dy); if (l > RAD) { const k = 1 - RAD / l; mx += dx * k; my += dy * k; dx = x - mx; dy = y - my; } const X = dx / RAD, Y = -dy / RAD; return Math.hypot(X, Y) < .22 ? [0, 0] : [X, Y]; },
  };
}
/** Kopplar in den. simmar() säger om de simmar just nu. Ger en funktion som anropas en gång per bild. */
export function tumstyrning($, ned, simmar) {
  const e = $('v'), T = tumme(); let sist = null, seg = false, var0 = false, visad = 0;
  const visa = h => { ned.h = +(h > 0); ned.v = +(h < 0); if (h === visad) return; visad = h; $('kh').classList.toggle('ner', h > 0); $('kv').classList.toggle('ner', h < 0); };
  const slapp = (x, t) => { if (!sist) return; T.upp(x ?? sist.x, t ?? performance.now()); sist = null; seg = false; ned.x = ned.y = 0; $('spk').style.transform = ''; visa(0); };
  // ett nytt tryck gäller alltid, även om telefonen glömde säga att det förra släpptes. Annars dör pilarna
  e.addEventListener('pointerdown', v => { v.preventDefault(); if (sist) slapp(); try { e.setPointerCapture(v.pointerId); } catch { /* tryckte och släppte direkt */ } sist = { id: v.pointerId, x: v.clientX, y: v.clientY }; const r = e.getBoundingClientRect(); visa(T.ner(v.clientX, v.clientY, r.left + r.width / 2, performance.now())); });
  addEventListener('pointermove', v => { if (sist && v.pointerId === sist.id) { sist.x = v.clientX; sist.y = v.clientY; if (!seg) visa(T.dra(v.clientX, performance.now())); } });
  // släppet lyssnas på överallt, för knapparna kan ha gömts medan tummen låg kvar
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, v => { if (sist && v.pointerId === sist.id) slapp(v.clientX); }, true);
  addEventListener('touchend', v => { if (sist && !v.touches.length) slapp(); }, true); document.addEventListener('visibilitychange', () => { if (document.hidden) slapp(); });
  return () => {
    const nu = simmar(); if (nu !== var0) { var0 = nu; document.body.classList.toggle('simmar', nu); } if (!sist) { ned.x = ned.y = 0; seg = false; return; }
    if (nu && !seg) { seg = true; T.iVatten(sist.x, sist.y); } else if (!nu && seg) { seg = false; T.urVatten(sist.x, performance.now()); ned.x = ned.y = 0; $('spk').style.transform = ''; }
    if (!seg) { visa(T.hall); return; } /* håller man in gäller det, även om något annat nollade knapparna under tiden */
    const [x, y] = T.spak(sist.x, sist.y); ned.x = x; ned.y = y; visad = 0; ned.h = +(x > .35); ned.v = +(x < -.35); $('spk').style.transform = `translate(${x * 34}px,${-y * 34}px)`; };
}
