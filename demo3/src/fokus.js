// Fokus: hela bilden gungar, vrids och glider lite, som när ögonen inte riktigt hittar skärpan. Bilden är alltid skarp och färgerna är banans egna.
// Introt börjar starkast och lägger sig tills banan ligger still. Senare kommer samma känsla tillbaka svagare i korta inslag.
// Runt flickan är det nästan stilla, så att hoppen går att lita på. Det flyttar bara var bilden hämtas (ingen extra läsning), så det kostar nästan inget på telefonen.
// Inget blinkar. Lugna effekter stänger av det helt.
import * as T from 'three'; import { arLugn } from './rus.js';
const { min, max, exp } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** uFk: styrka och fas. uFkC: flickans plats på skärmen, där det är stillast. */
export const FOKUS = { uFk: { value: new T.Vector2() }, uFkC: { value: new T.Vector2(.4, .45) } };
export const fokusAv = () => { FOKUS.uFk.value.set(0, 0); };
// introt: full styrka så länge, och så lång tid tar det att lägga sig. INSLAG är hur starkt det är längre fram på banan
const HALL = 1.6, LAGG = 5, INSLAG = .55;
/** inslag: [[x där det börjar, sekunder], ...]. Varje inslag kommer en gång per genomspelning. */
export function fokus(inslag) {
  const u = FOKUS.uFk.value, c = FOKUS.uFkC.value, v = new T.Vector3(); let T0 = -1, klart = false, vid = -1, lang = 0, fas = 0, sett = new Set(), direkt = false;
  return {
    nolla() { T0 = -1; klart = direkt = false; vid = -1; sett = new Set(); fokusAv(); },
    /** Kommer man in från en annan bana gungar det redan i första bilden. */
    intro() { this.nolla(); direkt = true; u.x = arLugn() ? 0 : 1; },
    inslag(sek) { vid = 0; lang = sek; },
    steg(dt, S, q) {
      fas += dt; u.y = fas; v.set(S.x, S.y + .9, 0).project(q.kamera); const k = 1 - exp(-6 * dt); c.x += (clamp(v.x * .5 + .5, .05, .95) - c.x) * k; c.y += (clamp(v.y * .5 + .5, .05, .95) - c.y) * k; let s = direkt && !klart ? 1 : 0;
      if (!klart && q.spelar) { if (T0 < 0) { T0 = 0; if (S.x > 12) klart = true; } T0 += dt; s = klart ? 0 : (direkt ? 1 : ss(0, .8, T0)) * (1 - ss(HALL, HALL + LAGG, T0)); if (T0 >= HALL + LAGG) klart = true; }
      if (klart && q.spelar) for (const [x, sek] of inslag) if (!sett.has(x) && S.x > x) { sett.add(x); if (S.x < x + 14) this.inslag(sek); }
      if (vid >= 0) { vid += dt; if (vid >= lang) vid = -1; else s = max(s, INSLAG * ss(0, 1.8, vid) * (1 - ss(lang - 2.2, lang, vid))); } u.x = arLugn() ? 0 : s;
    },
  };
}
/** Koden som film.js lägger in i sista steget. Flyttar bildpunkten: hela bilden vrids och andas, och fläckar i den glider åt olika håll. */
export const FOKUSKOD = `uniform vec2 uFk, uFkC;
  vec2 fokus(vec2 q){ float p = uFk.y, s = uFk.x; vec2 k = vec2(asp, 1.), m = (q - uFkC) * k; float w = s * mix(.22, 1., smoothstep(.10, .75, length(m)));
    float v = s * (.024 * sin(p * .83) + .008 * sin(p * 1.9 + 1.)); m = vec2(m.x - m.y * v, m.y + m.x * v) * (1. - s * (.062 + .012 * sin(p * .61)));
    vec2 b = m * 5.2 + vec2(p * .33, -p * .27); m += w * (.0135 * vec2(sin(b.y + 1.4 * sin(b.x * .7 + p * .5)), sin(b.x * 1.1 + 1.3 * sin(b.y * .8 - p * .6))) + .0032 * vec2(sin(m.y * 21. + p * 1.7), sin(m.x * 17. - p * 1.5)));
    return clamp(uFkC + m / k + s * vec2(.0022 * sin(p * 5.3), .0026 * sin(p * 4.1 + 2.)), .001, .999); }`;
