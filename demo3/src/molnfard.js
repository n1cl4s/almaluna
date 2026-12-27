// Molnfärden: Molnrikets höjdpunkt, regnbågen efter åskan. Först lugnt och dämpat, sedan fortare och fortare. Färgerna vaknar där de far fram, musiken växer, och sist kommer ett jättehopp och en lång svävning.
// Allt styrs av ett enda tal: u = hur långt ner man har åkt (0 till 1). uFr = var färgens framkant är på banan.
import { pose } from './poser.js';
const { sin, max, min, exp, abs } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t, mjuk = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const X0 = 806.6, X1 = 897; /* rutschen börjar och kanten där de flyger ut */
/** banans form: två lugna kullar, ett långt stup och en ramp uppåt */
export const RB = [[X0, 25.45], [812, 24.6], [832, 17.6], [842, 17.0], [862, 10.6], [870, 10.3], [887, 3.5], [890, 3.4], [X1, 5.5]];
/** högsta farten på varje ställe: från en stilla början till dubbla farten */
export const topp = x => mix(7.5, 19, ss(X0, 884, x));
const FARG = ['#ff9ac0', '#ffd88a', '#8fe6e0'];
// armarna ut som vingar, benen bakom sig. n = hur långt svävningen gått: på slutet reser hon sig och sträcker fötterna mot molnet
const vingar = (t, n, luna) => { const g = sin(t * 2.1 + (luna ? 1.4 : 0)), r = ss(.72, .97, n); return pose({ hp: mix(.72, .10, r), cp: mix(-.16, 0, r), hdp: mix(-.42, .06, r), hr: g * .07, aLx: .96, aLy: mix(.16, .42, r) + g * .07, aLz: mix(-.10, .10, r), aRx: -.96, aRy: mix(.16, .42, r) - g * .07, aRz: mix(-.10, .10, r), eLx: 1, eLy: -.3, eRx: -1, eRy: -.3, cuL: .06, cuR: .06, fLy: mix(.30, .05, r), fLz: mix(-.44, .06, r), fLp: mix(1.0, .1, r), fRy: mix(.38, .10, r), fRz: mix(-.58, -.10, r), fRp: mix(1.15, .2, r) }); };

export function molnfard(G, OAR, YB) {
  const A = { lage: 'vila', u: 0, T: 0, fr: X0 - 4, v: 0, uFr: G.uFr }; let sn = 0, pf = 0, sist = -1;
  const borjan = () => { Object.assign(A, { lage: 'vila', u: 0, T: 0, fr: X0 - 4 }); sist = -1; };
  return Object.assign(A, {
    nolla(c) { if (A.lage !== 'vila') c?.ljud.resa(null); borjan(); },
    /** färgen har vaknat så här mycket: 0 dämpat, 1 allt lyser */
    ljus: () => A.lage === 'klar' || A.lage === 'flyger' ? 1 : .92 * ss(X0 + 8, 892, A.fr),
    pagar: () => A.lage === 'aker' || A.lage === 'flyger',
    // den långa svävningen: upp i en båge, och sedan faller man så långsamt att man hinner titta
    styr(S, dt, inp) { if (A.lage !== 'flyger') return false; A.T += dt; A.v = mjuk(A.v, 3.1 + inp * .6, 1.15, dt); const sjunk = S.hall ? -2.1 : -2.7; S.vy = S.vy > 0 ? S.vy - 9.5 * dt : mjuk(S.vy, sjunk, 1.7, dt); S.x += A.v * dt; S.y += S.vy * dt; Object.assign(S, { vx: A.v, mark: false, dir: 1, p: null, glid: false, hoppat: false, sikte: null, voltT: 0, kant: 0, rutsch: false, kryp: false, trygg: S.x, sedanLand: 9, buf: 0 }); S.hojd = 0; return S.y > YB + .75; },
    steg(dt, t, S, c) {
      const pa = S.mark && S.p?.fard;
      if (A.lage === 'vila' || A.lage === 'klar') { if (pa && S.x > X0 + .6 && S.x < 830 && c.spelar) { borjan(); A.lage = 'aker'; } else if (A.lage === 'vila' && S.x > X1 + 4 && c.spelar) { A.lage = 'klar'; } }
      if (A.lage === 'aker') {
        A.u = clamp((S.x - X0) / (X1 - X0)); A.fr = max(A.fr, S.x + 1.5); if (abs(A.u - sist) > .03) { sist = A.u; c.ljud.resa(A.u); }
        /* små molntussar i vaknande färger bakom dem, fler ju fortare det går */ if (pa && Math.random() < dt * (6 + 22 * A.u)) c.P.ny({ x: S.x - .5, y: S.y + .15, z: .5 * (Math.random() - .5) + .2, vx: -1.5 - Math.random() * 2, vy: 1 + Math.random() * 1.8, g: 1.2, dr: 1.2, s: .16 + .16 * Math.random(), vs: .3, a: .8, T: .9, f: FARG[pf++ % 3] });
        if (S.x >= X1 - .35 && (pa || S.y < 9) && c.spelar && S.dod <= 0) { A.lage = 'flyger'; A.T = 0; A.v = max(S.vx, 14); S.vy = 11.6; S.mark = false; S.p = null; c.ljud.svav(); c.ljud.lyft(); for (let i = 0; i < 26; i++) c.P.ny({ x: S.x, y: S.y + .3, z: (Math.random() - .5) * 1.4, vx: 2 + Math.random() * 9, vy: 1 + Math.random() * 8, g: 4, dr: 1.4, s: .2 + .22 * Math.random(), vs: .4, a: .85, T: 1.5, f: FARG[i % 3] }); }
        else if (S.dod > 0 || S.x < X0 - 1 || S.y < -4) { c.ljud.resa(null); borjan(); }
      } else if (A.lage === 'flyger') { A.fr += dt * 60; if (S.mark || S.dod > 0 || A.T > 9) { A.lage = 'klar'; c.ljud.resa(null); if (S.mark) for (let i = 0; i < 14; i++) c.P.ny({ x: S.x + (Math.random() - .5), y: S.y + .1, z: .4, vx: (i - 6.5) * .5, vy: .6 + Math.random(), g: 1, dr: 2, s: .24, vs: .5, a: .8, T: 1.1, f: '#ffffff' }); } }
      if (A.lage === 'klar') A.fr = max(A.fr, 1100);
      G.uFr.value = A.fr;
      /* öarna med minnen från resan studsar till när färgen når dem */ for (const [g] of OAR) { const d = clamp((A.fr - g.position.x) / 9); g.scale.setScalar(d > 0 && d < 1 ? 1 + .16 * sin(d * 9.4) * (1 - d) : 1); }
    },
    akt(vem, f, S) { if (A.lage !== 'flyger') return null; const led = vem === S.vem, y = f.pos.y; if (!led && f.pos.x < X1 - .5) return null; const n = clamp(1 - (y - YB - .4) / 7) * (A.T > 1.6 ? 1 : 0); return { pose: vingar(A.T, n, vem === 'luna'), snabb: 9, glad: 1, vand: 1.05, volt: .62 * ss(.1, .9, A.T - (led ? 0 : .3)) * (1 - ss(.62, .95, n)) }; },
    kamera: S => A.lage === 'aker' ? { x: S.x + mix(2.6, 5.4, A.u), d: mix(.4, 3.2, A.u), upp: mix(.2, -.5, A.u), k: 7 } : A.lage === 'flyger' ? { x: S.x + mix(5.4, 2.2, ss(0, 3.5, A.T)), d: mix(3.2, 4.4, ss(0, 1.4, A.T)) - 2.8 * ss(2.6, 5, A.T), upp: -.6 * ss(0, 1.2, A.T) + .4 * ss(2.8, 4.8, A.T), k: 7 } : null });
}
