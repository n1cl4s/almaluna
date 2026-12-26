// Fokus: Svamptrippens speglade ringar. I introt är hela skogen en tunnel av sig själv, och skärpan öppnar sig som en iris runt flickan tills banan ligger klar.
// Senare kommer samma känsla tillbaka i korta inslag, men då bara i bakgrunden: flickorna och det man studsar på rörs aldrig.
// Bilden görs i sista steget i film.js. Inget blinkar, allt glider långsamt. Lugna effekter ger bara en mjuk oskärpa som klarnar och en svag färgton.
import * as T from 'three'; import { arLugn } from './rus.js';
const { min, max, exp } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** uFk: introts styrka, irisens radie, inslagets styrka, fas. uFkC: irisens mitt på skärmen (x, y) och lugna effekter. */
export const FOKUS = { uFk: { value: new T.Vector4() }, uFkC: { value: new T.Vector3(.4, .45, 0) } };
export const fokusAv = () => { FOKUS.uFk.value.set(0, 0, 0, 0); };
// introt: så länge är allt tunnel, så lång tid tar det för skärpan att öppna sig, och så stor är den från början (flickorna syns hela tiden)
const HALL = 1.1, OPPNA = 4.2, R0 = .17, R1 = 2.5;
/** inslag: [[x där det börjar, sekunder], ...]. Varje inslag kommer en gång per genomspelning. */
export function fokus(inslag) {
  const u = FOKUS.uFk.value, c = FOKUS.uFkC.value, v = new T.Vector3(); let T0 = -1, klart = false, fram = 0, vid = -1, lang = 0, fas = 0, sett = new Set(), direkt = false;
  return {
    nolla() { T0 = -1; klart = direkt = false; vid = -1; sett = new Set(); fokusAv(); },
    /** Kommer man in från en annan bana är tunneln där redan i första bilden. */
    intro() { this.nolla(); direkt = true; u.x = 1; u.y = R0; },
    inslag(sek) { vid = 0; lang = sek; },
    steg(dt, S, q) {
      fas += dt; u.w = fas; c.z = arLugn() ? 1 : 0; v.set(S.x, S.y + .9, 0).project(q.kamera); const k = 1 - exp(-10 * dt); c.x += (clamp(v.x * .5 + .5, .05, .95) - c.x) * k; c.y += (clamp(v.y * .5 + .5, .05, .95) - c.y) * k;
      if (!klart && q.spelar) { if (T0 < 0) { T0 = 0; if (S.x > 12) klart = true; } T0 += dt; fram = clamp((T0 - HALL) / OPPNA); u.x = (direkt ? 1 : ss(0, .5, T0)) * (1 - ss(.75, 1, fram)); u.y = R0 + (R1 - R0) * fram ** 2.2; if (fram >= 1 || klart) { klart = true; u.x = 0; } }
      if (klart && q.spelar) for (const [x, sek] of inslag) if (!sett.has(x) && S.x > x) { sett.add(x); if (S.x < x + 14) this.inslag(sek); }
      if (vid >= 0) { vid += dt; if (vid >= lang) vid = -1; } u.z = vid < 0 ? 0 : ss(0, 1.8, vid) * (1 - ss(lang - 2.2, lang, vid));
    },
  };
}
/** Koden som film.js lägger in i sista steget, efter RUSKOD (använder rz, bak och vrid därifrån). */
export const FOKUSKOD = `uniform vec4 uFk; uniform vec3 uFkC;
  vec3 mattad(vec3 c, float k){ return max(vec3(0.), mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, k)); }
  vec3 fokus(vec3 c, vec2 q){ float p = uFk.w, lugn = uFkC.z;
    if (uFk.x > .002) { vec2 m = (q - uFkC.xy) * vec2(asp, 1.); float r = length(m), a = atan(m.y, m.x); float kant = uFk.y * (1. + .10 * (1. - lugn) * sin(a * 5. + p * .7) * sin(a * 3. - p * .5)); float w = uFk.x * smoothstep(kant, kant * 1.25 + .16, r);
      if (w > .002) { vec3 s = vec3(0.);
        if (lugn > .5) { for (int i = 0; i < 12; i++) { float t = float(i) * 2.39996; s += min(texture2D(tC, clamp(q + vec2(cos(t) / asp, sin(t)) * sqrt((float(i) + .5) / 12.) * .030 * w, .002, .998)).rgb, vec3(3.)); } s /= 12.; }
        else { vec2 n = abs(m) * vec2(.72, 1.); float d = max(.05, pow(pow(n.x, 3.2) + pow(n.y, 3.2), .3125)); float lr = log2(d) * 1.35 - p * .16 + .05 * sin(a * 8. + p * .6);
          for (int i = 0; i < 4; i++) { float f = abs(fract(lr * .5 + (float(i) - 1.5) * .008) * 2. - 1.); f = f * f * (3. - 2. * f); vec2 e = vec2(abs(m.x), m.y) / d * mix(.10, .46, f); e += .010 * vec2(sin(e.y * 24. + p * .9), sin(e.x * 21. - p * .8)); s += min(texture2D(tC, clamp(vec2(.5) + vec2(e.x / asp, e.y) * vec2(1.25, 1.), .002, .998)).rgb, vec3(3.)); } s *= .25;
          s = mattad(vrid(s, .95 * sin(lr * 1.1 + p * .35)), 1.35); float ring = .5 + .5 * cos(lr * 6.2832); s *= .72 + .42 * ring; s += vec3(.10, .12, .42) * exp(-d * d * 14.) * .6; }
        c = mix(c, s, w); } }
    if (uFk.z > .002) { float b = bak(rz(q)) * uFk.z; if (b > .002) { vec2 o = vec2(.5, .60), m = (q - o) * vec2(asp, 1.); float r = length(m), a = atan(m.y, m.x), lr = log2(r + .06) * 2.2 - p * .22;
        if (lugn < .5) { vec3 s = c; float n = 1.; vec2 bo = .006 * vec2(sin(q.y * 17. + p * .8), sin(q.x * 13. - p * .7)); for (int i = 0; i < 4; i++) { float z = 1. - .085 * float(i + 1) - .03 * sin(lr * 6.2832 * .5); vec2 e = o + (q - o) * z * (i > 1 ? vec2(-1., 1.) : vec2(1.)) + bo; e = clamp(e, .002, .998); float w = bak(rz(e)); s += min(texture2D(tC, e).rgb, vec3(3.)) * w; n += w; } c = mix(c, s / n, b * .80); }
        float ut = smoothstep(.04, .34, r); /* mitten hålls lugn, annars ser den ut som ett mål */ float ring = .5 + .5 * ut * cos(lr * 6.2832 + .7 * sin(a * 6. + p * .3)); c = mix(c, mattad(vrid(c, mix(.62, .25, lugn) * sin(lr * 1.3 + p * .3) * (.35 + .65 * ut)), 1.25), b); c *= 1. + b * (1. - lugn) * (.34 * ring - .20); } }
    return c; }`;
