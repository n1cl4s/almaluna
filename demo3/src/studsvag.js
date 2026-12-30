// Studsvägen: räknar ut hur hårt en perfekt studs ska skjuta iväg för att nästa studshinder ska gå att nå.
// Håller man åt rätt håll drar den lite åt målet (se MAGNET i spelare.js), men man måste fortfarande trycka i tid.
// På banor med rytm är hoppen svävande: lägre tyngdkraft, långt häng i toppen och ett fall som är lika mjukt som uppfarten.
export const G = 24.5;
export const STD = { upp: G, ner: G * 1.04, hang: .56, hangV: 3, max: 17.5, v: 1 };
// Spänst: hopp som på riktigt fast väldigt spänstiga. Hårt avstamp, en ren kastbåge nästan utan häng i toppen, och `kontakt` sekunder då det man landar på trycks ihop innan det skjuter iväg en.
// En bana slår på det med `spanst: SPANST`. v = hur mycket starkare avstampen är (högre hopp på nästan samma tid)
export const SPANST = { upp: 36, ner: 39, hang: .84, hangV: 2, max: 25, v: 1.37, kontakt: .125 };
export const tyngd = (vy, hall, g = STD) => Math.abs(vy) < g.hangV && hall ? g.upp * g.hang : vy > 0 ? g.upp : g.ner;
const DT = 1 / 120;
// höjden efter T sekunder om man hoppar med farten v och håller in hopp
const hojd = (v, T, g, spar) => { let y = 0; for (let t = 0; t < T; t += DT) { v = Math.max(v - tyngd(v, true, g) * DT, -g.max); y += v * DT; spar?.(t / T, y); } return y; };
/** Hur hårt man ska skjuta iväg för att vara på höjden dy efter T sekunder. */
export const kraft = (dy, T, g = STD) => { let a = 0, b = 34, v = 0; for (let k = 0; k < 18; k++) { v = (a + b) / 2; if (hojd(v, T, g) < dy) a = v; else b = v; } return v; };
// lås: på musikbanan ger banan tiden till taktslagen, och studsen väljer den lufttid som landar på ett slag
export function sikte(x, y, n, lås, g = STD) {
  let T = Math.min(1.40, Math.max(.70, (n.x - x) / 8.0)), m, v = 0;
  for (let i = 0; i < 14; i++, T += .05) { m = n.sikt ? n.sikt(T) : [n.x, n.y]; const dy = m[1] - y; let a = 0, b = 40; for (let k = 0; k < 18; k++) { v = (a + b) / 2; if (hojd(v, T, g) < dy) a = v; else b = v; } if (v * v / (2 * g.upp) >= Math.max(dy, 0) + (n.typ === 'kana' || n.x - x < 6.4 ? .5 : .8)) break; /* nära studsar blir låga och snabba hopp i stället för långsamma */ }
  if (lås) { const [forst, S] = lås(), vill = (n.x - x) / 8.0, K = []; for (let k = 0; k < 6; k++) { const q = forst + k * S; if (q > .60 && q < 1.56) K.push(q); } K.sort((a, b) => Math.abs(a - vill) - Math.abs(b - vill)); for (const q of K) { m = n.sikt ? n.sikt(q) : [n.x, n.y]; const dy = m[1] - y; let a = 0, b = 40; for (let k = 0; k < 18; k++) { v = (a + b) / 2; if (hojd(v, q, g) < dy) a = v; else b = v; } T = q; if (v * v / (2 * g.upp) >= Math.max(dy, 0) + .45) break; } }
  return { n, t: 0, T, x, y, mx: m[0], my: m[1], vy: v, fart: (m[0] - x + (lås ? .25 : 1.3)) / T, kvar: T };
}
// tid kvar tills man är nere på höjden dy (relativt fötterna) med nuvarande fart, eller -1 om man inte når dit
export function tidKvar(vy, dy, hall, g = STD, grav = null) { let y = 0; for (let t = 0; t < 2.4; t += DT) { vy = Math.max(vy - (grav ? grav(vy) : tyngd(vy, hall, g)) * DT, -g.max); y += vy * DT; if (vy < 0 && y <= dy) return y - vy * DT < dy ? -1 : t; } return -1; }
export const bana = (x, y, n, us, g = STD) => { const s = sikte(x, y, n, null, g), ut = []; let i = 0; hojd(s.vy, s.T, g, (u, h) => { if (i < us.length && u >= us[i]) { ut.push([x + (s.mx - x) * u, y + h]); i++; } }); return ut; };
