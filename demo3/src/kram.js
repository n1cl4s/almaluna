// Gruppkramen i slutet: mamma på knä med en dotter på var sida, armarna om varandras ryggar och kind mot kind.
// Händerna styrs inte av poser utan av punkter på den andras kropp (hander i flicka.js). Därför ligger de alltid rätt, hur någon än gungar eller lutar sig.
// k = hur långt in i kramen (0 öppen famn, 1 tätt intill), slapp = hur mycket de lättar för att se på varandra
import { pose, mix, clamp } from './poser.js';
const { sin } = Math;
// en hand på någon annans kropp. ben: vilken del, o: var på den, f: åt vilket håll fingrarna pekar, n: åt vilket håll handflatan trycker, pol: vart armbågen vill
const pa = (vem, ben, o, f, n, pol, k) => ({ vem, ben, o, f, n, pol, k });
/** mammas pose: på ett knä, det andra benet fram som stöd. t gungar kramen */
export const mammaKram = (t, kv, kh, slapp, knan = 1, F = {}) => {
  const k = (kv + kh) / 2, g = sin(t * 1.7) * .022 * k, u = 1 - k; /* kv och kh: dottern till vänster och till höger, de kommer fram i tur och ordning */
  return { pose: pose({ hy: -.475 * knan, hz: -.02, hr: g, sr: g, sp: .03 + .03 * k, cp: .02 + .03 * k - .05 * u, hdp: mix(.10, -.02, slapp) * k - .08 * u, hdr: .05 * k * (1 - slapp) + sin(t * 1.7) * .03, hdw: .55 * slapp * sin(t * .8),
      fRx: -.03, fRz: .40 * knan, kR: -.42, fLx: .02, fLy: .075 * knan, fLz: -.48 * knan, fLp: 1.25 * knan, kL: .04,
      aLx: .80, aLy: -.10, aLz: .46, eLx: .4, eLy: -1, eLz: -.4, aRx: -.80, aRy: -.10, aRz: .46, eRx: -.4, eRy: -1, eRz: -.4, cuL: mix(.05, .28, kh), cuR: mix(.05, .28, kv) }),
    hander: F.v && k > .01 ? { R: pa(F.v, 'chest', [-.070, -.080, -.104], [-.85, -.10, .52], [.50, 0, .87], [-1, -.35, -.8], kv), L: pa(F.h, 'chest', [.070, -.080, -.104], [.85, -.10, .52], [-.50, 0, .87], [1, -.35, -.8], kh) } : null };
};
/** en dotter i famnen. sida -1 = till vänster i bild, 1 = till höger. alma: hon är kortare och står på tå, Luna böjer sig ner */
export const barnKram = (t, k, slapp, sida, alma, mor) => {
  const q = sida, g = sin(t * 1.7) * .02 * k, nara = q < 0 ? 'R' : 'L', bort = q < 0 ? 'L' : 'R', ned = alma ? .02 : .165;
  const P = { hy: -ned * k, hz: alma ? 0 : -.05 * k, hp: (alma ? .16 : .30) * k, sp: .06 * k, cp: .05 * k, hdp: mix(.02, -.10, slapp) * k, hdr: q * (.26 * (1 - slapp) + .10) * k, hdw: -q * .10 * slapp * k, hr: q * g, fLx: .02, fRx: -.02, fLz: .05, fRz: -.10 };
  if (alma) Object.assign(P, { ['f' + nara + 'y']: .10 * k, ['f' + nara + 'z']: -.30 * k, ['f' + nara + 'p']: .9 * k }); /* ena foten i luften av glädje */
  for (const E of ['L', 'R']) { const e = E === 'L' ? 1 : -1; Object.assign(P, { ['a' + E + 'x']: e * .36, ['a' + E + 'y']: .10, ['a' + E + 'z']: .80, ['e' + E + 'x']: e, ['e' + E + 'y']: -.6, ['cu' + E]: .25 }); }
  return { pose: pose(P), vand: -q * mix(1.25, 1.02, k), dx: q * mix(.62, alma ? .335 : .365, clamp(k)), dz: mix(.10, .02, k),
    hander: mor && k > .01 ? { [nara]: pa(mor, 'chest', q < 0 ? [.060, .118, .104] : [.052, -.012, .138], q < 0 ? [1, .5, -.2] : [-1, .15, .1], [0, 0, -1], [q * .3, -1, .5], k), [bort]: pa(mor, 'chest', [q * -.03, .10, -.112], [-q, .1, 0], [0, 0, 1], [q * .3, -.5, -1], k) } : null};
};
