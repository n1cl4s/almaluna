// Mamma: väntar oroligt utanför godisbutiken i Hemresan, och springer dem till mötes. Skulpterad i verktyg/forma.js (mamma), målad i figurmaterial.js.
// läge: orolig (går av och an och vrider händerna) · ser (händerna mot munnen) · mots (lättad, händerna mot hjärtat) · sta
import { Flicka } from './flicka.js'; import { laddaMamma } from './figurdata.js'; import { pose, vila, spring, ix } from './poser.js';
const { sin, abs } = Math;
export const MAMMAPOSER = {
  // händerna knäppta framför bröstet, tyngden vandrar och blicken letar
  orolig: t => pose({ hr: .03 * sin(t * 1.3), hp: .02, sp: .04, cp: .05, hdp: .06, hdw: .42 * sin(t * .9), aLx: -.215, aLy: -.42, aLz: .50, eLx: 1, eLy: -.7, eLz: -.2, aRx: .215, aRy: -.46, aRz: .50, eRx: -1, eRy: -.7, eRz: -.2, cuL: .7 + .2 * sin(t * 5), cuR: .7 - .2 * sin(t * 5), fLx: .02, fRx: -.02 }),
  ser: t => pose({ hy: -.01, sp: -.05, cp: -.06, hdp: -.02, aLx: -.16, aLy: .12, aLz: .36, eLx: 1, eLy: -.9, eLz: 0, aRx: .16, aRy: .10, aRz: .36, eRx: -1, eRy: -.9, eRz: 0, cuL: .25, cuR: .25, fLx: .02, fRx: -.02, fLy: .012 * abs(sin(t * 9)) }),
  // lättad: händerna mot hjärtat och ett stort leende
  lattad: t => pose({ hr: .02 * sin(t * 1.4), hp: .05, sp: .05, cp: .02, hdp: .10, hdr: .07 * sin(t * .9), aLx: -.18, aLy: -.20, aLz: .42, eLx: 1, eLy: -.8, eLz: -.1, aRx: .14, aRy: -.26, aRz: .44, eRx: -1, eRy: -.8, eRz: -.1, cuL: .3, cuR: .3, fLx: .02, fRx: -.02 }),
  // springer med armarna utsträckta framåt
  famn: p => { const a = p.slice(), s = pose({ aLx: .42, aLy: .06, aLz: .78, eLx: 1, eLy: -.6, aRx: -.42, aRy: .06, aRz: .78, eRx: -1, eRy: -.6, cuL: .1, cuR: .1 }); for (const n in ix) if (/^(a|e|cu)[LR]/.test(n)) a[ix[n]] = s[ix[n]]; return a; },
};
export function mamma(scen) {
  const f = new Flicka('mamma', laddaMamma(), scen), S = { mark: true, vx: 0, vy: 0, max: 7, dir: -1, skala: 1.26, titta: .1, vind: 0 }, M = { f, S, lage: 'sta', T: 0, pos: f.pos, dir: -1, vx: 0, sist: '' };
  /** syns: false tar bort henne helt, så att hon inte kostar något på vägen dit */
  M.rita = (dt, t, syns) => { f.mesh.visible = f.hm.visible = syns; if (!syns) { f.nyHar = true; return; } if (M.lage !== M.sist) { M.sist = M.lage; M.T = 0; } M.T += dt; const l = M.lage; S.pose = l === 'mots' ? MAMMAPOSER.lattad(t) : l === 'ser' ? MAMMAPOSER.ser(t) : abs(M.vx) > 2.5 && M.famn ? MAMMAPOSER.famn(spring(false, (M.ph = (M.ph || 0) + dt * abs(M.vx) / (f.leg * 1.26 * 4.22)), .8)) : abs(M.vx) > .15 ? null : l === 'orolig' ? MAMMAPOSER.orolig(t) : vila(false, t); S.snabb = abs(M.vx) > 2.5 ? 26 : 10; S.vx = M.vx; S.dir = M.dir; S.vandMot = l === 'mots' ? -.95 : undefined; S.glad = l === 'mots' || l === 'sta'; S.min = l === 'orolig' || l === 'ser' ? 'radd' : ''; Object.assign(S, { hander: null, blund: 0 }); if (M.kram) { Object.assign(S, M.kram, { vandMot: 0, titta: 0, glad: 1, min: '' }); S.snabb = 12; } if (M.mimik) { S.pose = M.mimik.pose; S.vandMot = -.62; S.min = ''; S.titta = .45; } else if (!M.kram) S.titta = .1; if (M.mimik) f.blink = Math.max(f.blink, .5); /* inga blinkningar mitt i en min */ f.uppdatera(dt, S); if (M.mimik) { /* närbilden: varje min för sig */ const { mun, oga, bryn } = M.mimik; f.uMun.value.set(...mun); f.uOga.value.z = oga * (1 - f.bl); f.uOga.value.w = bryn; } /* oron syns i munnen: inget leende */ if (S.min) f.uMun.value.x = -.55; };
  return M;
}
