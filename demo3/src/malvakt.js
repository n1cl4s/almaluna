// Målvakten på Fotbollsplanen: en 15-åring skulpterad i samma stil som tjejerna (malvakt i verktyg/forma.js), med egna poser.
// läge: sta · redo (studsar på tårna och följer bollen) · stor (vevar med armarna) · beredd (skytten laddar) · hopp · haller (bollen mot bröstet) · ledsen · jubel
import * as T from 'three'; import { Flicka } from './flicka.js'; import { laddaMalvakt } from './figurdata.js'; import { pose, vila, jubel, sitta, ix } from './poser.js';
const { sin, cos, PI, abs, max, min } = Math, SKALA = 1.05, BREDD = .165;
/** Hur högt handskarna når med sträckta armar, i meter */
export const RACK = 2.02;
export function malvakt(scen) {
  const f = new Flicka('malvakt', laddaMalvakt(), scen), G = new T.Vector3(), HL = f.B.handL, HR = f.B.handR, S = { mark: true, vx: 0, vy: 0, max: 5, dir: -1, skala: SKALA, titta: 0, vind: 0, greppa: { p: new T.Vector3(), k: 0, b: BREDD } }; f.g = null;
  const handskar = { ...{ aLx: .46, aLy: -.50, aLz: .46, eLx: 1, eLy: -.5, eLz: -.5, cuL: -.1, wL: -.2, aRx: -.46, aRy: -.50, aRz: .46, eRx: -1, eRy: -.5, eRz: -.5, cuR: -.1, wR: -.2 } };
  const M = { f, S, lage: 'sta', T: 0, sist: '', vz: 0, ph: 0, boll: null, k: 0,
    /** mitten mellan handskarna, i världen */
    grepp(ut) { G.setFromMatrixPosition(f.bones[HL].matrixWorld); ut.setFromMatrixPosition(f.bones[HR].matrixWorld).add(G).multiplyScalar(.5); return ut; },
    rita(dt, t, x, y, z, vill, lut = 0) {
      const l = M.lage; if (l !== M.sist) { M.sist = l; M.T = 0; } M.T += dt; const v = dt > 0 ? (z - (M.z0 ?? z)) / dt : 0; M.z0 = z; M.vz += ((abs(v) > 6 ? 0 : v) - M.vz) * (1 - Math.exp(-10 * dt)); const tr = .0125 * sin(t * 4 * PI); let p, snabb = 14;
      if (l === 'redo') { /* sidosteg utan att korsa fötterna: den ena går ut, den andra följer efter */ M.ph += dt * (3 + abs(M.vz) * 3); const g = min(1, abs(M.vz) * 1.4), w = sin(M.ph * PI), a = max(0, w) * g, b = max(0, -w) * g; p = pose({ ...handskar, hy: -.085 + tr * (1 - g), hz: -.05, hp: .17, sp: .10, cp: .02, hdp: -.10, fLx: .10 + .05 * w * g, fRx: -.10 + .05 * w * g, fLy: a * .11, fRy: b * .11, fLp: .10 + tr * 8, fRp: .10 + tr * 8, kL: .35, kR: -.35 }); }
      else if (l === 'stor') { /* gör sig stor: hoppar på stället och vevar med armarna för att störa skytten */ const w = sin(M.T * 5.2), hopp = abs(sin(M.T * 5.2)); p = pose({ ...handskar, hy: -.06 + .05 * hopp, hz: -.03, hp: .08, sp: .04, hdp: -.08, sr: .05 * w, aLx: .80, aRx: -.80, aLy: .24 + .42 * w, aRy: .24 + .42 * w, aLz: .20, aRz: .20, cuL: -.1, cuR: -.1, fLx: .13, fRx: -.13, fLy: .05 * hopp, fRy: .05 * hopp, fLp: .3, fRp: .3, kL: .4, kR: -.4 }); snabb = 16; }
      else if (l === 'beredd') { p = pose({ ...handskar, aLx: .56, aRx: -.56, aLy: -.42, aRy: -.42, hy: -.145 + tr * .5, hz: -.07, hp: .24, sp: .10, hdp: -.14, fLx: .17, fRx: -.17, fLp: .16, fRp: .16, kL: .5, kR: -.5 }); snabb = 18; }
      else if (l === 'hopp') { const h = lut < 0 ? 1 : -1; /* underbenet sträcks, det övre dras upp */ p = pose({ hp: -.04, sp: -.06, cp: -.08, hdp: -.10, aLx: .10, aLy: .96, aLz: .20, eLx: 1, eLz: -.3, aRx: -.10, aRy: .96, aRz: .20, eRx: -1, eRz: -.3, cuL: 0, cuR: 0, fLx: .02, fRx: -.02, fLy: h > 0 ? .02 : .26, fRy: h > 0 ? .26 : .02, fLz: h > 0 ? -.05 : .10, fRz: h > 0 ? .10 : -.05, fLp: .7, fRp: .7, kL: .3, kR: -.3 }); snabb = 22; }
      else if (l === 'haller') p = pose({ hy: -.01 + tr * .4, cp: -.12, hdp: -.06, hdr: .05 * sin(t * 2), aLx: .16, aLy: -.34, aLz: .42, eLx: 1, eLy: -.4, eLz: -.2, aRx: -.16, aRy: -.34, aRz: .42, eRx: -1, eRy: -.4, eRz: -.2, cuL: .5, cuR: .5, fLx: .05, fRx: -.05 });
      else if (l === 'ledsen') { const upp = M.T > 1.2; if (upp) p = pose({ hp: .10, sp: .08, hdp: .20, hdw: .42 * sin((M.T - 1.2) * 11), aLx: .16, aRx: -.16 }); else { p = sitta(f.leg); Object.entries({ hp: -.05, sp: .16, cp: .12, hdp: .34, fLx: .10, fRx: -.10, fLy: .12, fRy: .12, fLz: .52, fRz: .52, kL: .35, kR: -.35, aLx: .30, aLy: .66, aLz: .16, eLx: 1, eLy: .1, eLz: .35, aRx: -.30, aRy: .66, aRz: .16, eRx: -1, eRy: .1, eRz: .35, cuL: .5, cuR: .5 }).forEach(([k, q]) => { p[ix[k]] = q; }); } snabb = 9; }
      else if (l === 'jubel') p = jubel(true, t); else p = vila(true, t);
      M.k += ((M.boll ? 1 : 0) - M.k) * (1 - Math.exp(-(M.boll ? 26 : 12) * dt)); if (M.boll) S.greppa.p.copy(M.boll); S.greppa.k = M.k;
      S.pose = p; S.snabb = snabb; S.vandMot = vill; S.kast = lut; S.glad = l === 'haller' || l === 'jubel'; S.min = l === 'ledsen' ? 'radd' : l === 'beredd' || l === 'hopp' ? 'fokus' : ''; f.pos.set(x, y, z); f.uppdatera(dt, S); } };
  return M;
}
