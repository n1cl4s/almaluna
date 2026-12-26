// Mamma: väntar oroligt utanför godisbutiken i Hemresan, kramar om tjejerna och åker med hem. Skulpterad i verktyg/forma.js (mamma), målad i figurmaterial.js.
// läge: orolig (går av och an och vrider händerna) · ser (händerna mot munnen) · springer · kram (på knä med armarna om dem) · sta · sitter
import { Flicka } from './flicka.js'; import { laddaMamma } from './figurdata.js'; import { pose, vila, sitta } from './poser.js';
const { sin, abs, exp } = Math;
export const MAMMAPOSER = {
  // händerna knäppta framför bröstet, tyngden vandrar och blicken letar
  orolig: t => pose({ hr: .03 * sin(t * 1.3), hp: .02, sp: .04, cp: .05, hdp: .06, hdw: .42 * sin(t * .9), aLx: -.215, aLy: -.42, aLz: .50, eLx: 1, eLy: -.7, eLz: -.2, aRx: .215, aRy: -.46, aRz: .50, eRx: -1, eRy: -.7, eRz: -.2, cuL: .7 + .2 * sin(t * 5), cuR: .7 - .2 * sin(t * 5), fLx: .02, fRx: -.02 }),
  ser: t => pose({ hy: -.01, sp: -.05, cp: -.06, hdp: -.02, aLx: -.16, aLy: .12, aLz: .36, eLx: 1, eLy: -.9, eLz: 0, aRx: .16, aRy: .10, aRz: .36, eRx: -1, eRy: -.9, eRz: 0, cuL: .25, cuR: .25, fLx: .02, fRx: -.02, fLy: .012 * abs(sin(t * 9)) }),
  // nere på ett knä, med vida armar som sluter sig om dem
  kram: (t, k = 1, leg = .895) => pose({ hy: -leg * .50, hz: -.06, hp: .18, sp: .08, cp: .05, hdp: -.02, hdr: .08 + .03 * sin(t * 1.6), fLy: 0, fLz: .34, fLp: 0, fRy: .06, fRz: -.40, fRp: .95, kL: .15, kR: -.15, aLx: .46 - .24 * k, aLy: -.20, aLz: .62 + .12 * k, eLx: 1, eLy: -.5, eLz: .1, aRx: -.46 + .24 * k, aRy: -.20, aRz: .62 + .12 * k, eRx: -1, eRy: -.5, eRz: .1, cuL: .3, cuR: .3 }),
};
export function mamma(scen) {
  const f = new Flicka('mamma', laddaMamma(), scen), S = { mark: true, vx: 0, vy: 0, max: 7, dir: -1, skala: 1.2, titta: .1, vind: 0 }, M = { f, S, lage: 'sta', T: 0, pos: f.pos, dir: -1, vx: 0, sist: '', grepp: 0 };
  /** syns: false tar bort henne helt, så att hon inte kostar något på vägen dit */
  M.rita = (dt, t, syns) => { f.mesh.visible = f.hm.visible = syns; if (!syns) { f.nyHar = true; return; } if (M.lage !== M.sist) { M.sist = M.lage; M.T = 0; } M.T += dt; const l = M.lage; M.grepp += ((l === 'kram' ? 1 : 0) - M.grepp) * (1 - exp(-5 * dt)); S.pose = l === 'kram' ? MAMMAPOSER.kram(t, M.grepp, f.leg) : l === 'sitter' ? sitta(f.leg) : l === 'ser' ? MAMMAPOSER.ser(t) : abs(M.vx) > .15 ? null : l === 'orolig' ? MAMMAPOSER.orolig(t) : vila(false, t); S.snabb = l === 'kram' ? 9 : 10; S.vx = M.vx; S.dir = M.dir; S.vandMot = l === 'sitter' ? M.vand : l === 'kram' ? M.dir * 1.15 : undefined; S.glad = l === 'kram' || l === 'sta' || l === 'sitter'; S.min = l === 'orolig' || l === 'ser' ? 'radd' : ''; f.uppdatera(dt, S); /* oron syns i munnen: inget leende */ if (S.min) f.uMun.value.x = -.55; };
  return M;
}
