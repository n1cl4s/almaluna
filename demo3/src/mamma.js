// Mamma: väntar oroligt utanför godisbutiken i Hemresan, kramar om tjejerna och åker med hem. Skulpterad i verktyg/forma.js (mamma), målad i figurmaterial.js.
// läge: orolig (går av och an och vrider händerna) · ser (händerna mot munnen) · springer · kram (på knä med armarna om dem) · sta · sitter
import { Flicka } from './flicka.js'; import { laddaMamma } from './figurdata.js'; import { pose, vila, sitta, spring, ix } from './poser.js';
const { sin, abs, exp } = Math;
export const MAMMAPOSER = {
  // händerna knäppta framför bröstet, tyngden vandrar och blicken letar
  orolig: t => pose({ hr: .03 * sin(t * 1.3), hp: .02, sp: .04, cp: .05, hdp: .06, hdw: .42 * sin(t * .9), aLx: -.215, aLy: -.42, aLz: .50, eLx: 1, eLy: -.7, eLz: -.2, aRx: .215, aRy: -.46, aRz: .50, eRx: -1, eRy: -.7, eRz: -.2, cuL: .7 + .2 * sin(t * 5), cuR: .7 - .2 * sin(t * 5), fLx: .02, fRx: -.02 }),
  ser: t => pose({ hy: -.01, sp: -.05, cp: -.06, hdp: -.02, aLx: -.16, aLy: .12, aLz: .36, eLx: 1, eLy: -.9, eLz: 0, aRx: .16, aRy: .10, aRz: .36, eRx: -1, eRy: -.9, eRz: 0, cuL: .25, cuR: .25, fLx: .02, fRx: -.02, fLy: .012 * abs(sin(t * 9)) }),
  // nere på knä med ansiktet mot oss och en flicka i varje arm. k: 0 öppen famn, 1 armarna runt dem
  kram: (t, k = 1, leg = .895) => pose({ hy: -leg * .46, hz: -.02, hp: .06, hr: .025 * sin(t * 1.5), sp: .04, cp: .04, hdp: .08, hdr: .13 * sin(t * .75), fLx: .09, fLz: -.30, fLp: .95, fRx: -.09, fRz: -.30, fRp: .95, kL: .2, kR: -.2, aLx: .88 - .12 * k, aLy: .16 - .20 * k, aLz: .12 + .30 * k, eLx: .5, eLy: -1, eLz: -.2, aRx: -.88 + .12 * k, aRy: .16 - .20 * k, aRz: .12 + .30 * k, eRx: -.5, eRy: -1, eRz: -.2, cuL: .35, cuR: .35 }),
  // springer med armarna utsträckta framåt
  famn: p => { const a = p.slice(), s = pose({ aLx: .42, aLy: .06, aLz: .78, eLx: 1, eLy: -.6, aRx: -.42, aRy: .06, aRz: .78, eRx: -1, eRy: -.6, cuL: .1, cuR: .1 }); for (const n in ix) if (/^(a|e|cu)[LR]/.test(n)) a[ix[n]] = s[ix[n]]; return a; },
  // en flicka som kramar mamma: den bortre armen bakom hennes rygg, den närmre runt magen, och huvudet lutat mot hennes. sida: 1 om hon står till vänster i bild, -1 till höger
  flicka: (t, sida, hojd = 0) => { const B = sida > 0 ? 'L' : 'R', N = sida > 0 ? 'R' : 'L', b = sida, n = -sida; return pose({ hy: -hojd, hp: .15, sp: .10, cp: .06, hdp: .02, hdr: .20 * sida, hr: .03 * sin(t * 1.5), fLx: .02, fRx: -.02, fLz: -.04, fRz: .05, ['a' + B + 'x']: b * .34, ['a' + B + 'y']: -.12 + hojd, ['a' + B + 'z']: .80, ['e' + B + 'x']: b, ['e' + B + 'y']: -.4, ['e' + B + 'z']: 0, ['a' + N + 'x']: n * .16, ['a' + N + 'y']: -.56 + hojd, ['a' + N + 'z']: .58, ['e' + N + 'x']: n, ['e' + N + 'y']: -.9, ['e' + N + 'z']: -.2, cuL: .45, cuR: .45 }); },
};
export function mamma(scen) {
  const f = new Flicka('mamma', laddaMamma(), scen), S = { mark: true, vx: 0, vy: 0, max: 7, dir: -1, skala: 1.2, titta: .1, vind: 0 }, M = { f, S, lage: 'sta', T: 0, pos: f.pos, dir: -1, vx: 0, sist: '', grepp: 0 };
  /** syns: false tar bort henne helt, så att hon inte kostar något på vägen dit */
  M.rita = (dt, t, syns) => { f.mesh.visible = f.hm.visible = syns; if (!syns) { f.nyHar = true; return; } if (M.lage !== M.sist) { M.sist = M.lage; M.T = 0; } M.T += dt; const l = M.lage; M.grepp += ((l === 'kram' ? 1 : 0) - M.grepp) * (1 - exp(-5 * dt)); S.pose = l === 'kram' ? MAMMAPOSER.kram(t, M.grepp, f.leg) : l === 'sitter' ? sitta(f.leg) : l === 'ser' ? MAMMAPOSER.ser(t) : abs(M.vx) > 2.5 && M.famn ? MAMMAPOSER.famn(spring(false, (M.ph = (M.ph || 0) + dt * abs(M.vx) / 2.6), .8)) : abs(M.vx) > .15 ? null : l === 'orolig' ? MAMMAPOSER.orolig(t) : vila(false, t); S.snabb = l === 'kram' ? 11 : abs(M.vx) > 2.5 ? 26 : 10; S.vx = M.vx; S.dir = M.dir; S.vandMot = l === 'sitter' ? M.vand : l === 'kram' ? .06 : undefined; S.glad = l === 'kram' || l === 'sta' || l === 'sitter'; S.min = l === 'orolig' || l === 'ser' ? 'radd' : ''; f.uppdatera(dt, S); /* oron syns i munnen: inget leende */ if (S.min) f.uMun.value.x = -.55; };
  return M;
}
