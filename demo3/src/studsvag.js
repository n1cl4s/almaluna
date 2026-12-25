// Studsvägen: räknar ut hur hårt en perfekt studs ska skjuta iväg för att nästa studshinder ska gå att nå.
// Håller man åt rätt håll drar den lite åt målet (se MAGNET i spelare.js), men man måste fortfarande trycka i tid.
// På banor med rytm är hoppen svävande: lägre tyngdkraft, långt häng i toppen och ett fall som är lika mjukt som uppfarten.
export const G = 24.5;
export const tyngd = (vy, hall) => Math.abs(vy) < 3 && hall ? G * .56 : vy > 0 ? G : G * 1.04;
const DT = 1 / 120;
// höjden efter T sekunder om man hoppar med farten v och håller in hopp
const hojd = (v, T, spar) => { let y = 0; for (let t = 0; t < T; t += DT) { v = Math.max(v - tyngd(v, true) * DT, -17.5); y += v * DT; spar?.(t / T, y); } return y; };
/** Hur hårt man ska skjuta iväg för att vara på höjden dy efter T sekunder. */
export const kraft = (dy, T) => { let a = 0, b = 34, v = 0; for (let k = 0; k < 18; k++) { v = (a + b) / 2; if (hojd(v, T) < dy) a = v; else b = v; } return v; };
// lås: på musikbanan ger banan tiden till taktslagen, och studsen väljer den lufttid som landar på ett slag
export function sikte(x, y, n, lås) {
  let T = Math.min(1.40, Math.max(.70, (n.x - x) / 8.0)), m, v = 0;
  for (let i = 0; i < 14; i++, T += .05) { m = n.sikt ? n.sikt(T) : [n.x, n.y]; const dy = m[1] - y; let a = 0, b = 34; for (let k = 0; k < 18; k++) { v = (a + b) / 2; if (hojd(v, T) < dy) a = v; else b = v; } if (v * v / (2 * G) >= Math.max(dy, 0) + (n.typ === 'kana' ? .5 : .8)) break; }
  if (lås) { const [forst, S] = lås(), vill = (n.x - x) / 8.0, K = []; for (let k = 0; k < 6; k++) { const q = forst + k * S; if (q > .60 && q < 1.56) K.push(q); } K.sort((a, b) => Math.abs(a - vill) - Math.abs(b - vill)); for (const q of K) { m = n.sikt ? n.sikt(q) : [n.x, n.y]; const dy = m[1] - y; let a = 0, b = 34; for (let k = 0; k < 18; k++) { v = (a + b) / 2; if (hojd(v, q) < dy) a = v; else b = v; } T = q; if (v * v / (2 * G) >= Math.max(dy, 0) + .45) break; } }
  return { n, t: 0, T, x, y, mx: m[0], my: m[1], vy: v, fart: (m[0] - x + (lås ? .25 : 1.3)) / T, kvar: T };
}
// tid kvar tills man är nere på höjden dy (relativt fötterna) med nuvarande fart, eller -1 om man inte når dit
export function tidKvar(vy, dy, hall) { let y = 0; for (let t = 0; t < 2.4; t += DT) { vy = Math.max(vy - tyngd(vy, hall) * DT, -17.5); y += vy * DT; if (vy < 0 && y <= dy) return y - vy * DT < dy ? -1 : t; } return -1; }
export const bana = (x, y, n, us) => { const s = sikte(x, y, n), ut = []; let i = 0; hojd(s.vy, s.T, (u, h) => { if (i < us.length && u >= us[i]) { ut.push([x + (s.mx - x) * u, y + h]); i++; } }); return ut; };
