// Kamerans grunder. Standardprofilen motsvarar den gamla kameran; bred är den nya standardvyn.
export const KAMERAPROFILER = Object.freeze({
  standard: Object.freeze({ fov: 32, grund: 12.6, hojdK: .16, tittK: .07, maxHojd: 5.2, hojdK2: .52, fartK: .20, glid: .9, klar: 10.5, epikSkala: 1, epikMax: 1.5, epikK: .4, kortSkarm: 1, led: 2.1, ledFart: .24, ledMin: -9, ledMax: 12 }),
  bred: Object.freeze({ fov: 34, grund: 16.2, hojdK: .125, tittK: .085, maxHojd: 3.6, hojdK2: .36, fartK: .10, glid: .4, klar: 12.8, epikSkala: .72, epikMax: 1.0, epikK: .30, kortSkarm: 1.05, led: 2.9, ledFart: .32, ledMin: -11, ledMax: 14 }),
});
export function kameraProfil(bredKamera = true) { return bredKamera === false ? KAMERAPROFILER.standard : KAMERAPROFILER.bred; }
// Kort skärm på pekskärm ska aldrig dra kameran närmare. Smala liggande skärmar (t.ex. 1,45:1) ska inte heller råka zoomas in.
export function skarmFaktor(profil, { aspect = 16 / 9, touch = false, innerHeight = 720 } = {}) {
  const kort = touch && innerHeight < 480 ? profil.kortSkarm : 1;
  const smal = aspect < 1.5 ? Math.max(1, 1.5 / aspect * .9) : 1;
  return kort * smal;
}
export function dynamisktUtdrag(profil, { epik = false, epikD = 0, hojd = 0, fart = 0, glid = false, hojdOverGy = 0 } = {}) {
  if (epik) return epikD * profil.epikSkala + Math.min(profil.epikMax, Math.max(0, hojdOverGy) * profil.epikK);
  return Math.min(profil.maxHojd, Math.max(0, (hojd - 1.2) * profil.hojdK2)) + Math.max(0, Math.abs(fart) - 5) * profil.fartK + (glid ? profil.glid : 0);
}
export function blickforeslag(profil, dir = 1, vx = 0) { return dir * profil.led + Math.max(profil.ledMin, Math.min(profil.ledMax, vx)) * profil.ledFart; }
export function malAvstand(profil, utdrag = 0) { return profil.grund + utdrag; }
