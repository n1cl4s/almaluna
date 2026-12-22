// Alla rörelser. En pose är en platt lista tal, så vilka poser som helst kan blandas mjukt.
// Alma: studsig, stora armar, höga knän. Luna: långa lugna steg, rak rygg, mjuka händer.
const { sin, cos, PI, max, abs } = Math, TAU = PI * 2; export const clamp = (v, a = 0, b = 1) => max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const F = 'hx hy hz hp hw hr sp sw sr cp cw cr nk hdp hdw hdr fLx fLy fLz fLp fLt kL fRx fRy fRz fRp fRt kR aLx aLy aLz eLx eLy eLz wL cuL aRx aRy aRz eRx eRy eRz wR cuR'.split(' ');
export const N = F.length, ix = Object.fromEntries(F.map((f, i) => [f, i]));
const set = (a, o) => { for (const k in o) a[ix[k]] = o[k]; return a; };
export const pose = o => { const a = new Float32Array(N); for (const q of ['L', 'R']) { const g = q === 'L' ? 1 : -1; set(a, { ['a' + q + 'x']: g * .20, ['a' + q + 'y']: -.94, ['a' + q + 'z']: .10, ['e' + q + 'x']: g * .35, ['e' + q + 'z']: -1, ['cu' + q]: .35 }); } return set(a, o || {}); };

export const vila = (A, t) => { const w = sin(t * (A ? 3.4 : 1.9)), b = sin(t * (A ? 3.4 : 1.9) + .8), lk = sin(t * .43);
  return A ? pose({ hx: .006 * lk, hy: -.030 + .014 * w, hp: .03, hw: .05, hr: .02 * lk, sp: .02, sw: .03, cp: -.04 + .02 * b, cw: -.04, hdp: .02 * w, hdw: .12 * lk, hdr: -.07 + .05 * lk, fLx: .035, fLz: .05, kL: .25, fRx: -.035, fRz: -.05, kR: -.25, aLx: .30, aLy: -.84 + .02 * b, aLz: .16, eLx: .8, eLz: -.8, cuL: .55, aRx: -.30, aRy: -.84 + .02 * b, aRz: .16, eRx: -.9, eRz: -.7, cuR: .55 })
    : pose({ hx: .035, hy: -.012 + .004 * w, hw: -.08, hr: -.07, sr: .05, sp: -.02, cp: -.02 + .018 * b, cr: .05, cw: .06, hdp: .03, hdw: -.06 + .14 * lk, hdr: .08, fLx: .02, fLz: -.02, fRx: -.06, fRz: .10, kL: .1, kR: -.45, aLx: .24, aLy: -.93, aLz: .08 + .01 * w, aRx: -.16, aRy: -.50, aRz: .34, eRx: -1, eRy: -.2, eRz: -.5, cuR: .5, cuL: .3 }); };

export const spring = (A, ph, s) => { const o = {}, st = .34, bob = cos((ph - .13) * 2 * TAU);
  for (const q of ['L', 'R']) { const g = q === 'L' ? 1 : -1, p = ((ph + (g > 0 ? 0 : .5)) % 1 + 1) % 1, fr = mix(.26, A ? .50 : .56, s), ba = mix(.24, .62, s); let z, y, pi, toe = 0;
    if (p < st) { const u = p / st, v = clamp((u - .55) / .45); z = mix(fr, -ba, u); pi = u < .2 ? mix(-.28 * s, 0, u / .2) : .85 * v; y = .10 * v * v * s + .03 * v * .45; toe = -.7 * v; } // i marken: häl, sula, frånskjut
    else { const u = (p - st) / (1 - st); z = mix(-ba, fr, u * u * (3 - 2 * u)) + .05 * sin(u * PI); y = (.13 * s + .02) * (1 - u) ** 2 + mix(.16, A ? .62 : .54, s) * sin(PI * u ** .82) ** 1.25 * (1 - .32 * u); pi = u < .35 ? mix(.85, 1.25 * s + .2, u / .35) : mix(1.25 * s + .2, -.28 * s, ss(.35, 1, u)); } // i luften
    const sw = -cos((p - .02) * TAU), f = sw * .5 + .5, am = mix(.35, 1, s); // armen går mot benet
    Object.assign(o, { ['f' + q + 'x']: -g * .035 * s, ['f' + q + 'y']: y, ['f' + q + 'z']: z, ['f' + q + 'p']: pi, ['f' + q + 't']: toe, ['k' + q]: g * .08,
      ['a' + q + 'x']: g * mix(.30, f > .5 ? (A ? .12 : .16) : .36, am), ['a' + q + 'y']: mix(-.86, mix(A ? -.52 : -.66, A ? -.14 : -.34, f), am), ['a' + q + 'z']: mix(.05 + sw * .25, mix(A ? -.50 : -.46, A ? .62 : .58, f), am),
      ['e' + q + 'x']: g * mix(.7, .35, f), ['e' + q + 'y']: mix(.35, -.9, f), ['e' + q + 'z']: -1, ['cu' + q]: mix(.4, A ? 1.25 : .75, s), ['w' + q]: -.15 }); }
  const tw = sin((ph + .22) * TAU);
  return set(pose(), { ...o, hy: -.055 * s - .02 - .045 * s * (A ? 1 : .85) * bob, hp: .20 * s, hw: -.22 * s * tw, hr: .05 * s * cos(ph * TAU), sp: (A ? .18 : .14) * s, sw: .10 * s * tw, cp: .06 * s, cw: .40 * s * tw, cr: -.05 * s * cos(ph * TAU), hdp: -.02 - .03 * s * cos((ph - .2) * 2 * TAU), hdr: (A ? .05 : .03) * s * sin(ph * TAU) }); };

const UPP = { true: pose({ hy: .03, hp: .10, sp: -.06, cp: -.10, hdp: -.16, fLy: .05, fLz: -.36, fLp: 1.05, fRy: .46, fRz: .20, fRp: .75, kL: .1, kR: -.25, aLx: .34, aLy: .74, aLz: .40, eLx: 1, eLy: -.2, eLz: -.4, cuL: .25, aRx: -.62, aRy: -.10, aRz: -.50, eRx: -1, eRy: .2, eRz: -.6, cuR: .25 }),
  false: pose({ hy: .02, hp: .12, sp: -.08, cp: -.12, hdp: -.12, fLy: .40, fLz: .40, fLp: .55, fRy: .12, fRz: -.60, fRp: 1.25, kL: .1, kR: -.1, aLx: .72, aLy: .20, aLz: -.42, eLx: .6, eLy: -.6, eLz: -.7, cuL: .15, aRx: -.50, aRy: -.12, aRz: .62, eRx: -1, eRy: -.6, eRz: -.2, cuR: .15 }) };
const TOPP = { true: pose({ hy: -.02, hp: .24, sp: .16, cp: .06, hdp: -.02, fLy: .48, fLz: .10, fLp: .70, fRy: .56, fRz: .26, fRp: .45, kL: .35, kR: -.35, aLx: .88, aLy: .22, aLz: .10, eLx: .3, eLy: -1, eLz: -.4, cuL: .15, aRx: -.88, aRy: .22, aRz: .02, eRx: -.3, eRy: -1, eRz: -.4, cuR: .15 }),
  false: pose({ hp: .16, sp: .04, cp: -.02, hdp: .02, fLy: .40, fLz: .42, fLp: .45, fRy: .36, fRz: -.46, fRp: 1.2, kL: .1, kR: -.1, aLx: .92, aLy: .10, aLz: -.10, eLx: .2, eLy: -1, eLz: -.3, cuL: .1, aRx: -.92, aRy: .14, aRz: .10, eRx: -.2, eRy: -1, eRz: -.3, cuR: .1 }) };
export const luft = (A, vy, s, tid) => { const u = clamp(-vy / 11, -1, 1), up = clamp(-u * 1.25), dn = clamp(u * 1.25), R = UPP[A], M = TOPP[A], w = sin(tid * 17) * .06, ay = A ? .52 : .34, o = new Float32Array(N);
  const D = pose({ hp: .04, sp: .12, cp: .05, hdp: .16, fLy: .20, fLz: .24, fLp: .18, fRy: .13, fRz: -.10, fRp: .40, kL: .3, kR: -.3, aLx: .80, aLy: ay + w, aLz: .02, eLx: .5, eLy: -1, eLz: -.5, cuL: .1, aRx: A ? -.80 : -.90, aRy: A ? ay - w : .06 - w, aRz: A ? .08 : -.15, eRx: -.5, eRy: -1, eRz: -.5, cuR: .1 });
  for (let i = 0; i < N; i++) o[i] = M[i] * (1 - up - dn) + R[i] * up + D[i] * dn; o[ix.hp] += .12 * s; return o; };

export const sitta = leg => pose({ hy: -leg * .88, hp: -.35, sp: .10, cp: .12, hdp: .12, fLy: .10, fLz: .92, fLp: -.5, fRy: .14, fRz: .88, fRp: -.55, kL: .3, kR: -.3, aLx: .85, aLy: .45, aLz: 0, eLx: .4, eLy: -1, aRx: -.80, aRy: .55, aRz: .05, eRx: -.4, eRy: -1, cuL: .1, cuR: .1 });
export const krypa = (leg, ph) => { const a = pose({ hy: -leg * .50, hz: -.18, hp: 1.12, sp: .28, cp: .10, hdp: -.25 }); for (const q of ['L', 'R']) { const g = q === 'L' ? 1 : -1, v = (ph + (g > 0 ? 0 : .5)) * TAU, s = sin(v); set(a, { ['f' + q + 'y']: .07 + max(0, cos(v)) * .05, ['f' + q + 'z']: -.82 + s * .16, ['f' + q + 'p']: 1.5, ['k' + q]: g * .15, ['a' + q + 'x']: g * .12, ['a' + q + 'y']: -.42, ['a' + q + 'z']: .80 - s * .14, ['e' + q + 'x']: g, ['e' + q + 'z']: -.2, ['cu' + q]: 0, ['w' + q]: 1.1 }); } return a; };
export const glida = t => { const w = sin(t * 3); return pose({ hp: .10 + .05 * w, sp: -.05, cp: -.06, hdp: -.12, hr: .03 * w, fLy: .16, fLz: -.18 + .06 * w, fLp: .9, fRy: .30, fRz: .08 + .05 * w, fRp: .8, kL: .1, kR: -.2, aLx: -.02, aLy: .94, aLz: .18, eLx: 1, eLz: .1, cuL: 1.5, aRx: -.30, aRy: .90, aRz: .18, eRx: -1, eRz: .1, cuR: 1.5 }); };
export const jubel = (A, t) => { const w = abs(sin(t * 6)), v = sin(t * 12); return pose({ hy: -.10 + .13 * w, hr: .05 * sin(t * 6), sp: -.05, cp: -.1, hdp: -.1, hdr: .12 * sin(t * 6), fLy: .12 * w * w, fRy: .12 * w * w, fLx: .06, fRx: -.06, fLp: .5 * w, fRp: .5 * w, kL: .35, kR: -.35, aLx: .42, aLy: .82 + .06 * v, aLz: .15, eLx: 1, eLy: -.4, eLz: -.1, cuL: .15, aRx: A ? -.42 : -.62, aRy: A ? .82 - .06 * v : -.35, aRz: A ? .15 : .25, eRx: -1, eRy: A ? -.4 : 0, eRz: -.3, cuR: A ? .15 : 1 }); };
export const BROMSA = pose({ hy: -.13, hz: -.08, hp: -.32, sp: -.06, cp: .12, hdp: .18, fLx: .03, fLy: .02, fLz: .52, fLp: -.32, fRz: .10, kL: .25, kR: -.5, aLx: .72, aLy: -.10, aLz: .42, eLx: .6, eLy: -.8, aRx: -.80, aRy: .05, aRz: -.25, eRx: -.4, eRy: -.8, cuL: .1, cuR: .1 });
export const HUKAD = pose({ hy: -.30, hz: -.07, hp: .50, sp: .22, cp: .08, hdp: -.28, fLx: .05, fRx: -.05, fLz: .12, fRz: -.10, kL: .4, kR: -.4, aLx: .58, aLy: -.50, aLz: -.48, eLx: .8, eLy: .6, aRx: -.58, aRy: -.50, aRz: -.40, eRx: -.8, eRy: .6, cuL: .2, cuR: .2 });

// klättra: kroppen tätt mot stammen, armarna växlar grepp med benen och rörelsen stannar mjukt när man håller still.
export const klattra = (A, ph, fart = 0) => {
  const tempo = clamp(abs(fart) / 2.75), v = ph * TAU, a = pose({ hy: -.055 + .018 * sin(v * 2), hz: .02, hp: -.10 + .035 * sin(v * 2), hw: .045 * sin(v), hr: .035 * cos(v), sp: .23, sw: .09 * sin(v), cp: .08, cw: -.11 * sin(v), cr: -.035 * cos(v), hdp: -.21, hdw: .09 * sin(v), hdr: .055 * sin(v + .6), nk: .03 });
  for (const q of ['L', 'R']) {
    const g = q === 'L' ? 1 : -1, p = ((ph + (g > 0 ? 0 : .5)) % 1 + 1) % 1, s = sin(p * TAU), c = cos(p * TAU), ga = -s;
    set(a, {
      ['f' + q + 'x']: -g * .08, ['f' + q + 'y']: .18 + max(0, s) * .31 * tempo + .045, ['f' + q + 'z']: .20 + c * .13, ['f' + q + 'p']: .80 - s * .32, ['f' + q + 't']: -.22 - s * .18, ['k' + q]: g * (.34 + .19 * s),
      ['a' + q + 'x']: g * (.36 + .10 * c), ['a' + q + 'y']: .34 + .44 * max(0, ga) * tempo + .10 * max(0, -ga) * tempo, ['a' + q + 'z']: .18 + .16 * c,
      ['e' + q + 'x']: g * .55, ['e' + q + 'y']: -.46 - .34 * max(0, ga) * tempo, ['e' + q + 'z']: -.44 + .18 * ga, ['cu' + q]: 1.0, ['w' + q]: .62,
    });
  }
  return a;
};

// simning: kroppen nästan vågrät, lugna paddeltag och fladdrande ben
export const simma = (A, ph, t) => { const a = pose({ hy: -.06, hz: -.04, hp: 1.04 + .04 * sin(t * 2.4), hw: .05 * sin(ph * TAU), sp: .10, sw: .08 * sin(ph * TAU), cp: -.24, cw: .10 * sin(ph * TAU), cr: .06 * cos(ph * TAU), nk: -.16, hdp: -.52, hdw: .08 * sin(ph * TAU), hdr: .06 }); for (const q of ['L', 'R']) { const g = q === 'L' ? 1 : -1, p = ((ph + (g > 0 ? 0 : .5)) % 1 + 1) % 1, v = p * TAU, s = sin(v), c = cos(v); set(a, { ['f' + q + 'x']: -g * .04, ['f' + q + 'y']: .04 + .10 * max(0, s), ['f' + q + 'z']: -.80 + .09 * s, ['f' + q + 'p']: 1.15 + .24 * s, ['f' + q + 't']: -.35, ['k' + q]: g * .10, ['a' + q + 'x']: g * (.18 + .12 * c), ['a' + q + 'y']: .10 + .46 * c, ['a' + q + 'z']: .60 + .30 * s, ['e' + q + 'x']: g * (.50 - .24 * c), ['e' + q + 'y']: -.30 * s, ['e' + q + 'z']: -.50, ['cu' + q]: .15, ['w' + q]: .3 }); } return a; };
