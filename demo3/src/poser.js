import { lopfot } from './lopcykel.js';
// Alla rörelser. En pose är en platt lista tal, så vilka poser som helst kan blandas mjukt.
// Var och en har sitt eget sätt att röra sig.
// Alma: låg och bred, rullar axlarna, slänger armarna ut från kroppen, snabba kast och lutande huvud.
// Luna: rak och lång, avslappnade steg med höften, stora mjuka armbågar i luften, spretande fingrar och håret över axeln.
const { sin, cos, PI, max, abs } = Math, TAU = PI * 2; export const clamp = (v, a = 0, b = 1) => max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const F = 'hx hy hz hp hw hr sp sw sr cp cw cr nk hdp hdw hdr fLx fLy fLz fLp fLt kL fRx fRy fRz fRp fRt kR aLx aLy aLz eLx eLy eLz wL cuL aRx aRy aRz eRx eRy eRz wR cuR'.split(' ');
// på skateboarden: fötterna längs brädan, knäna mjuka och armarna ut för balansen. lag = hur djupt hon sitter
export const skata = (t, s) => { const l = s.lag, w = sin(t * 5) * .04, u = s.luft ? 1 : 0, r = s.rail ? 1 : 0; return pose({ hx: -.03, hy: -.07 - .17 * l, hz: -.05 * l, hp: .16 + .30 * l, hw: .22, sp: .08 + .10 * l, cw: .30, cp: .04, hdw: .55, hdp: -.12 - .16 * l, fLx: .20 + .03 * l, fLz: .02, fLy: u * .10 * l, fRx: -.24 - .03 * l, fRz: -.02, fRy: u * .16 * l, kL: .45, kR: -.35, ...arm('L', .78 + .1 * r, -.30 + .30 * u + .22 * r + w, .22, .3, -1, -.3, .1), ...arm('R', .80 + .1 * r, -.22 + .42 * u + .26 * r - w, -.18, .3, -1, -.5, .1) }); };
// på kickbiken: händerna på styret, ena foten bakom den andra. k = en spark i marken
export const sparka = (t, s, k) => { const l = s.lag, u = s.luft ? 1 : 0; return pose({ hy: -.05 - .15 * l, hz: -.10 - .05 * l, hp: .20 + .28 * l, sp: .06, cp: .02, hdp: -.14 - .12 * l, fLx: -.075, fLz: .10, fLy: u * .10 * l, fRx: .075 + .06 * k, fRz: -.20 - .34 * sin(k * PI), fRy: -.07 * k + .10 * sin(k * PI) + u * .14 * l, fRp: .5 * k, kL: .12, kR: -.12, ...arm('L', .06, -.44 + .10 * l, .80, .8, -.5, -.3, 1.4), ...arm('R', .06, -.44 + .10 * l, .80, .8, -.5, -.3, 1.4) }); };
// på cykeln: händerna på styret, fötterna går runt med pedalerna
export const trampa = (t, s) => { const p = s.ped, R = .15, u = s.luft ? .05 : 0; return pose({ hx: 0, hy: -.13 + u, hz: -.17, hp: .30 + u * 2, sp: .10, cp: .04, hdp: -.10, fLx: -.03, fLz: .05 + R * cos(p), fLy: .20 - R * sin(p), fLp: .12 - .22 * cos(p), fRx: .03, fRz: .05 - R * cos(p), fRy: .20 + R * sin(p), fRp: .12 + .22 * cos(p), kL: .10, kR: -.10, ...arm('L', .06, -.44, .80, .8, -.5, -.3, 1.4), ...arm('R', .06, -.44, .80, .8, -.5, -.3, 1.4) }); };
export const N = F.length, ix = Object.fromEntries(F.map((f, i) => [f, i]));
const set = (a, o) => { for (const k in o) a[ix[k]] = o[k]; return a; };
export const pose = o => { const a = new Float32Array(N); for (const q of ['L', 'R']) { const g = q === 'L' ? 1 : -1; set(a, { ['a' + q + 'x']: g * .20, ['a' + q + 'y']: -.94, ['a' + q + 'z']: .10, ['e' + q + 'x']: g * .35, ['e' + q + 'z']: -1, ['cu' + q]: .35 }); } return set(a, o || {}); };

// armar som används ofta: hand i sidan, och knuten hand vid axeln
const hoft = q => ({ ['a' + q + 'x']: (q === 'L' ? 1 : -1) * .30, ['a' + q + 'y']: -.62, ['a' + q + 'z']: .10, ['e' + q + 'x']: q === 'L' ? 1 : -1, ['e' + q + 'y']: 0, ['e' + q + 'z']: -.55, ['cu' + q]: .6 }), arm = (q, x, y, z, ex = .4, ey = -.8, ez = -.4, cu = .15) => { const g = q === 'L' ? 1 : -1; return { ['a' + q + 'x']: g * x, ['a' + q + 'y']: y, ['a' + q + 'z']: z, ['e' + q + 'x']: g * ex, ['e' + q + 'y']: ey, ['e' + q + 'z']: ez, ['cu' + q]: cu }; };
// hjälteposen: ett brett steg med ena foten fram, bröstet upp och blicken mot horisonten. Vinden i håret sköts av flicka.js
// armarna hänger avslappnat nära kroppen, med mjuk armbåge och halvöppen hand. s = hur långt fram eller bak handen är
const ARM = (q, s) => { const g = q === 'L' ? 1 : -1; return { ['a' + q + 'x']: g * .20, ['a' + q + 'y']: -.945, ['a' + q + 'z']: s, ['e' + q + 'x']: g * .5, ['e' + q + 'y']: -.1, ['e' + q + 'z']: -1, ['cu' + q]: .42 }; };
const HJALTE = A => A ? { hx: -.012, hy: -.012, hr: .03, sr: -.02, sp: -.05, cp: -.15, cw: .06, hdp: -.10, hdw: .34, fLx: .105, fLz: .17, kL: .16, fRx: -.125, fRz: -.15, kR: -.42, ...ARM('L', .12), ...ARM('R', .03) } : { hx: -.015, hy: -.012, hr: .04, sr: -.03, sp: -.05, cp: -.14, cw: .06, hdp: -.09, hdw: .36, fLx: .09, fLz: .20, kL: .12, fRx: -.125, fRz: -.17, kR: -.46, ...ARM('L', .12), ...ARM('R', .02) };
// samma pose åt andra hållet: höger och vänster byter plats och allt i sidled vänds
const SPEG = F.map(f => { const m = f.match(/^(a|e|f|k|w|cu)([LR])(.?)$/); return [ix[m ? m[1] + (m[2] === 'L' ? 'R' : 'L') + m[3] : f], (m ? m[3] === 'x' || m[1] === 'k' : /^(hx|hw|hr|sw|sr|cw|cr|hdw|hdr)$/.test(f)) ? -1 : 1]; });
export const spegla = a => a.map((_, i) => a[SPEG[i][0]] * SPEG[i][1]);
// då och då bryter de av och lägger armarna i kors
const KORS = { ...arm('L', -.26, -.30, .40, 1, -.6, -.1, .8), ...arm('R', -.26, -.18, .46, 1, -.6, -.1, .8) };
const GEST = { L: [[12.0, 15.6, { ...KORS, hr: -.06, hdr: .07, hdw: .16 }]], A: [[10.0, 13.2, { ...KORS, hr: .05, hdr: -.07, hdw: -.14 }]] };
const GP = { L: GEST.L.map(([a, b, o]) => [a, b, pose({ ...HJALTE(false), ...o })]), A: GEST.A.map(([a, b, o]) => [a, b, pose({ ...HJALTE(true), ...o })]) };
export const vila = (A, t, stilla = 0) => { const b = vilaBas(A, t), T = stilla % (A ? 15 : 18); for (const [a, s, p] of GP[A ? 'A' : 'L']) { const u = ss(a, a + .42, T) * (1 - ss(s - .1, s + .42, T)); if (u > 0) for (let i = 0; i < N; i++) b[i] = mix(b[i], p[i], u); } return b; };
const VB = { A: null, L: null };
const vilaBas = (A, t) => { const k = A ? 'A' : 'L', P = VB[k] ||= pose(HJALTE(A)), a = P.slice(), lk = sin(t * .43); a[ix.hdw] += .09 * lk; a[ix.hdr] += .025 * sin(t * .7); return a; };

// en följd av nyckelposer: [tid, delar]. Varje pose nås med en liten fart in och hålls sedan ett ögonblick
const foljd = (K, bas, slut) => { const P = K.map(([t, o]) => [t, pose({ ...bas, ...o })]); return t => { t %= slut; let i = 0; while (i < P.length - 1 && P[i + 1][0] <= t) i++; const [a, p] = P[i], [b, q] = P[i + 1] || [slut, P[0][1]], u = clamp((t - a) / (b - a) * 1.18), e = u * u * (3 - 2 * u), o = new Float32Array(N); for (let k = 0; k < N; k++) o[k] = mix(p[k], q[k], e); return o; }; };
// Lunas dans: armen sveper ut och upp över huvudet, håret kastas, korsade armar framför ansiktet, armbågarna ut och båda armarna i vädret
const DANSL = foljd([
  [0, { ...arm('R', .86, -.30, .30), ...hoft('L'), hr: -.10, hx: -.03, sr: .08, hdw: -.35, hdr: -.06 }],
  [.32, { ...arm('R', .86, .28, .26), ...hoft('L'), hr: -.06, hdw: -.45, hdp: -.05 }],
  [.64, { ...arm('R', .42, .88, .14, .9, .1, -.3), ...hoft('L'), hr: .10, hx: .04, sr: -.12, hdw: -.40, hdr: -.16, hdp: -.12 }],
  [.98, { ...arm('R', .02, .70, -.12, 1, .5, -.1), ...hoft('L'), hr: .12, hx: .04, sr: -.14, cw: -.12, hdw: -.25, hdr: -.20, hdp: -.20 }],
  [1.26, { ...arm('R', -.10, .08, .62, .8, -.7, 0), ...hoft('L'), hr: -.10, hx: -.03, sr: .12, cw: .30, hdw: .55, hdr: .22, hdp: .10 }],
  [1.58, { ...hoft('R'), ...hoft('L'), hr: .10, cw: -.18, hdw: -.50, hdr: -.16, hdp: -.08 }],
  [1.95, { ...arm('L', .92, .08, .22), ...arm('R', .92, .08, .22), hr: 0, cp: -.18, hdp: -.18, hy: -.03 }],
  [2.28, { ...arm('L', -.18, .30, .60, .9, -.5, .1, .05), ...arm('R', -.18, .38, .56, .9, -.5, .1, .05), hdp: .08, hy: -.08 }],
  [2.62, { ...arm('L', .10, .36, .44, 1, .25, 0, .1), ...arm('R', .10, .36, .44, 1, .25, 0, .1), hr: .10, hx: .03, hdr: -.10 }],
  [3.00, { ...arm('L', .12, .38, .42, 1, .30, 0, .1), ...arm('R', .12, .38, .42, 1, .30, 0, .1), hr: -.10, hx: -.03, hdr: .12 }],
  [3.36, { ...arm('L', .56, .52, .10, 1, -.7, -.1, .9), ...arm('R', .56, .52, .10, 1, -.7, -.1, .9), cp: -.14, hdp: -.08 }],
  [3.70, { ...arm('L', .16, .96, .12, 1, 0, -.1), ...arm('R', .16, .96, .12, 1, 0, -.1), cp: -.16, hdp: -.22, hr: .06 }],
  [4.08, { ...arm('L', .84, .10, .30), ...arm('R', .84, -.20, .30), hr: -.06, hdw: .25, hdp: -.05 }],
], { hy: -.05, cp: -.08, fLx: .11, fRx: -.11, fRz: .04, kL: .40, kR: -.40 }, 4.45);
// Almas dans: armbågarna upp, underarmen tvärs över, ner i ett brett djupt läge med handen på knät, upp med näven och en spark ut
const NER = { hy: -.21, hz: -.03, hp: .24, sp: .06, fLx: .23, fRx: -.23, kL: .95, kR: -.95 };
const DANSA = foljd([
  [0, { ...arm('L', .74, .22, .28, .3, -1, -.2, .7), ...arm('R', .74, .22, .28, .3, -1, -.2, .7) }],
  [.24, { ...arm('L', .34, .24, .42, 1, .45, -.1, 1.2), ...arm('R', .34, .24, .42, 1, .45, -.1, 1.2), hy: -.03 }],
  [.48, { ...arm('L', -.16, -.08, .60, .9, -.4, .2, .9), ...arm('R', .30, -.80, .20), cw: -.32, hdw: .25, hr: .08 }],
  [.80, { ...NER, ...arm('L', .30, -.64, .42, 1, .2, -.3), ...arm('R', .58, .42, .30, .7, -.9, 0, 1.3), hr: -.06, cw: .16, hdr: -.16 }],
  [1.14, { ...NER, ...arm('R', .30, -.64, .42, 1, .2, -.3), ...arm('L', .20, .05, .62, 1, -.2, .1, 1.1), hr: .08, cw: -.20, hdr: .18, hdw: .2 }],
  [1.50, { hy: -.05, fLx: .08, fLz: .26, fRx: -.08, fRz: -.24, fRp: .5, ...arm('L', .52, .52, .36, .6, -.9, 0, 1.4), ...arm('R', .56, -.66, -.20), hr: -.10, cw: .28, hdr: -.12 }],
  [1.84, { hy: -.04, fLx: .05, fRx: -.05, ...arm('L', .34, -.70, .30, .9, 0, -.4, .8), ...arm('R', .34, -.70, .30, .9, 0, -.4, .8), hw: .30, cw: -.35, hdp: .10 }],
  [2.14, { ...arm('L', .96, .10, .10, .2, -1, -.2, .05), ...arm('R', .28, .52, .36, .9, .1, -.2, .1), hr: .10, cw: -.18, hdr: .14 }],
  [2.44, { ...arm('L', .12, .93, .22, .9, 0, -.3, .05), ...arm('R', .10, .90, .30, .9, 0, -.3, .05), cp: -.18, hdp: -.24, hy: -.02 }],
  [2.78, { ...NER, hy: -.23, ...arm('L', -.12, .20, .60, .9, -.4, .1, .1), ...arm('R', -.12, .08, .62, .9, -.4, .1, .1), hdp: .02 }],
  [3.12, { ...NER, hy: -.22, ...arm('L', .74, -.40, .36, .4, -.7, -.3, .05), ...arm('R', -.05, .02, .60, .9, -.4, .1, .4), cw: .18, hdr: -.14 }],
  [3.48, { hy: -.03, ...arm('L', .42, .72, .30, .7, -.7, -.1, 1.5), ...arm('R', .72, -.36, .08, .5, -.6, -.5, 1), hr: -.08, cw: .14, hdr: -.12, hdp: -.10 }],
  [3.80, { hy: -.03, hp: -.10, fLx: .10, fLy: .36, fLz: .44, fLp: -.1, kL: .5, ...arm('L', .50, -.35, .30, .8, -.4, -.4, 1.2), ...arm('R', .40, .10, .48, .8, -.6, 0, 1.4), cw: -.22, hdr: .10 }],
], { hy: -.07, hp: .05, cp: -.04, fLx: .14, fRx: -.14, kL: .6, kR: -.6 }, 4.2);

// Full fart som en fotbollsspelare: få och långa steg med sväv emellan, låg tyngdpunkt, mjuka knän som inte lyfts högt, nästan upprätt överkropp och armarna lite ut från kroppen.
// Inget är stelt: höfterna vrider mot axlarna, bröstet, armarna och händerna kommer lite efter benen, men vänster och höger steg är alltid lika: skillnader mellan sidorna och en höft som sjunker ser ut som hälta.
// Alma är yvigare (mjuka knän, långa lösa armar ut från kroppen, överkroppen gungar i sidled). Luna är lugnare.
// Fotens väg genom ett varv: [fas, fram, upp, fotens vinkel], i benlängder. Marken är fas 0 till STOD
const STOD = .18, VARV = [[0, .26, 0, -.08], [.09, -.12, 0, .06], [.18, -.50, .06, .75], [.28, -.60, .20, 1.20], [.42, -.42, .36, 1.25], [.56, -.06, .34, .90], [.70, .26, .25, .35], [.83, .46, .15, -.05], [.93, .40, .06, -.15]];
const varv = p => { const n = VARV.length, K = i => { const a = VARV[(i % n + n) % n]; return [a[0] + Math.floor(i / n), a[1], a[2], a[3]]; }; let i = n - 1; while (VARV[i][0] > p) i--; const a = K(i - 1), b = K(i), c = K(i + 1), d = K(i + 2), h = c[0] - b[0], u = (p - b[0]) / h, u2 = u * u, u3 = u2 * u; return [1, 2, 3].map(k => (2 * u3 - 3 * u2 + 1) * b[k] + (u3 - 2 * u2 + u) * h * (c[k] - a[k]) / (c[0] - a[0]) + (3 * u2 - 2 * u3) * c[k] + (u3 - u2) * h * (d[k] - b[k]) / (d[0] - b[0])); };
const fotbollslop = (A, ph, k, o) => { const till = (n, v) => { const i = ix[n]; o[i] = mix(o[i], v, k); }, vag = d => cos((ph - d - .74) * TAU) /* 1 när vänster knä är högst, d är hur mycket senare kroppsdelen kommer */;
  const liv = sin(ph * 1.31) * .6 + sin(ph * .47 + 2) * .4; /* långsamma skillnader mellan stegen */
  for (const q of ['L', 'R']) { const g = q === 'L' ? 1 : -1, p = ((ph + (g > 0 ? 0 : .5)) % 1 + 1) % 1, [z, y, pi] = varv(p), st = 1 + (A ? .06 : .04) * liv /* lika på båda sidor, annars ser det ut som att hon haltar */, f0 = .5 - .5 * cos((p - .80) * TAU) /* armen kommer lite efter benet */, f = clamp(.5 + (f0 - .5) * .92 * st), fh = .5 - .5 * cos((p - .89) * TAU) /* underarmen hänger efter, så handen går i en båge och armbågen öppnas */, mitt = sin(f * PI), fram = p > STOD, spark = A && fram ? sin(clamp((p - STOD) / .45) * PI) : 0 /* Almas fot sparkar upp bakåt och lite utåt */;
    till('f' + q + 'x', g * (A ? .020 + .055 * spark : .004)); till('f' + q + 'z', z); till('f' + q + 'y', max(0, y) * (fram ? 1 + .20 * spark : 1)); till('f' + q + 'p', pi); till('f' + q + 't', p > .08 && p < STOD + .07 ? -.60 * ss(.08, STOD, p) * (1 - ss(STOD, STOD + .07, p)) : 0); till('k' + q, g * (A ? .16 : .09));
    /* fram korsar handen mot mitten i brösthöjd, bak hänger armbågen lågt, axlarna är sänkta */ till('a' + q + 'x', g * (mix(A ? .56 : .28, A ? .08 : .02, f) + (A ? .15 : .10) * mitt)); till('a' + q + 'y', mix(-.70, A ? -.28 : -.34, fh) - .26 * mitt); till('a' + q + 'z', mix(A ? -.40 : -.34, A ? .54 : .46, f)); till('e' + q + 'x', g * mix(A ? .50 : .30, .50, f)); till('e' + q + 'y', mix(A ? -.10 : -.30, -.90, f)); till('e' + q + 'z', mix(-1, -.45, f));
    till('w' + q, (A ? .50 : .42) * sin((p - 1.02) * TAU)); till('cu' + q, (A ? .22 : .30) + .15 * mitt); /* lösa handleder och halvöppna händer som svänger med */ }
  till('hy', (A ? -.052 : -.036) - (A ? .058 : .050) * cos((ph - .11) * 2 * TAU)); till('hx', (A ? .018 : .006) * cos((ph - .12) * TAU)); till('hz', -.010 + .010 * cos((ph - .30) * 2 * TAU));
  till('hp', (A ? .16 : .15) + .025 * cos((ph - .20) * 2 * TAU)); till('hw', (A ? -.28 : -.24) * vag(0)); till('hr', (A ? .045 : .010) * cos((ph - .10) * TAU)); /* höften sjunker på sidan där benet är i luften */
  till('sp', (A ? .08 : .10) + .030 * cos((ph - .26) * 2 * TAU)); till('sw', .12 * vag(.03)); till('sr', (A ? -.045 : -.035) * cos((ph - .13) * TAU)); till('cp', .01 + .025 * cos((ph - .32) * 2 * TAU)); till('cw', (A ? .40 : .32) * vag(.06)); till('cr', (A ? -.065 : -.045) * cos((ph - .17) * TAU));
  till('hdp', -.02 - .030 * cos((ph - .36) * 2 * TAU)); till('hdr', A ? .055 * cos((ph - .27) * TAU) : .040 * cos((ph - .24) * TAU)); /* huvudet kommer sist */ till('hdw', (A ? .04 : .03) * liv); };
// på skridskor: ett långt skär per ben. Kroppen ligger över det ben som glider, det andra skjuter ut bakåt åt sidan, och armarna svingar tvärs emot
export const skrida = (A, ph, s) => { const o = {}; for (const q of ['L', 'R']) { const g = q === 'L' ? 1 : -1, p = ((ph + (g > 0 ? 0 : .5)) % 1 + 1) % 1, ut = ss(.42, .74, p), in_ = ss(.76, 1, p), k = ut * (1 - in_), sw = -cos((p - .22) * TAU); Object.assign(o, { ['f' + q + 'x']: g * (.02 + .27 * k * s), ['f' + q + 'y']: .20 * sin(PI * in_) * s + .05 * k, ['f' + q + 'z']: mix(mix(.14, .02, ss(0, .42, p)), -.56 * s, ut) * (1 - in_) + .14 * in_, ['f' + q + 'p']: .55 * k, ['k' + q]: g * (.12 + .25 * k), ['a' + q + 'x']: g * (.34 + .16 * abs(sw)), ['a' + q + 'y']: -.62 + .30 * abs(sw), ['a' + q + 'z']: .62 * sw * (.4 + .6 * s), ['e' + q + 'x']: g * .8, ['e' + q + 'y']: -.3, ['e' + q + 'z']: -.6, ['cu' + q]: A ? .5 : .25 }); }
  const w = cos((ph - .20) * TAU); return set(pose(), { ...o, hx: .055 * w * s, hy: -.10 - .09 * s, hz: -.06 * s, hp: .30 + .22 * s, hw: -.10 * w, hr: .07 * w, sp: .10 * s, sw: .10 * w, sr: -.05 * w, cp: -.04, cw: .20 * w, nk: -.06, hdp: -.26 - .10 * s, hdr: .05 * w }); };
// yvigare löpsteg: mer lutning, längre kliv och större armar i full fart
export const spring = (A, ph, s) => { const o = steget(A, ph, s), k = s * s; o[ix.hp] += .13 * k; o[ix.sp] += .04 * k; o[ix.hdp] -= .05 * k; o[ix.hy] -= .02 * k * (1 + cos((ph - .13) * 2 * TAU)); for (const q of ['L', 'R']) { o[ix['f' + q + 'z']] *= 1 + .10 * k; o[ix['a' + q + 'x']] *= 1 + .3 * k; o[ix['a' + q + 'z']] *= 1 + .12 * k; }
  const lugn = 1 - ss(.35, .85, s); if (lugn < 1) fotbollslop(A, ph, 1 - lugn, o);
  const v = sin((ph + .22) * TAU), l = 1 - .55 * k; if (A) { /* bredare fötter, rullande axlar och armarna ut från kroppen */ o[ix.hy] -= .022 * (.5 + s); o[ix.cr] += .09 * v * (.45 + .55 * l); o[ix.sr] -= .04 * v; o[ix.cw] *= 1.22; o[ix.hdr] += .07 * v; o[ix.hdw] -= .06 * v; for (const q of ['L', 'R']) { const g = q === 'L' ? 1 : -1; o[ix['f' + q + 'x']] += g * .030; o[ix['a' + q + 'x']] += g * (.05 + .10 * lugn) * (.6 + .4 * s); o[ix['e' + q + 'x']] += g * .35 * lugn; o[ix['k' + q]] += g * .14; } }
  else { /* höften följer med i steget, bröstet är öppet, armarna svänger långt och händerna är mjuka */ o[ix.hr] += .060 * l * cos(ph * TAU) + .02 * v; o[ix.hx] += .020 * l * cos(ph * TAU); o[ix.cp] -= .055; o[ix.sp] -= .02; o[ix.hdp] -= .03; for (const q of ['L', 'R']) { const g = q === 'L' ? 1 : -1; o[ix['a' + q + 'x']] += g * (.03 + .07 * lugn); o[ix['a' + q + 'y']] -= .10 * l * lugn; o[ix['cu' + q]] *= 1 - .55 * lugn; o[ix['w' + q]] += .25 * lugn; } } return o; };
// Ny löpcykel för tjejerna: färre, sammanhängande lager. Häl–sula–tå,
// varannan fotisättning, mjuka knän och ett litet motvrid i överkroppen.
export const springMjuk = (A, ph, P, driv = 0, sprint = 0) => {
  const k = P.k, o = {}, x = clamp(sprint), motor = clamp(driv), tw = sin((ph - .06) * TAU), bob = cos((ph - .10) * 2 * TAU);
  for (const q of ['L', 'R']) {
    const g = q === 'L' ? 1 : -1, p = ((ph + (g > 0 ? 0 : .5)) % 1 + 1) % 1, f = lopfot(P, p);
    const sw = -cos((p - .045) * TAU), fram = .5 + .5 * sw, mitt = 1 - sw * sw;
    // Handens båge är kontinuerlig, utan hårt lägesbyte när armen passerar mitten.
    const z = .025 + sw * mix(.18, (A ? .43 : .38) + .055 * motor + .07*x, k);
    Object.assign(o, {
      ['f' + q + 'x']: g * mix(.014, A ? .035 : .026, k),
      ['f' + q + 'z']: f.z, ['f' + q + 'y']: f.y, ['f' + q + 'p']: f.vinkel, ['f' + q + 't']: f.ta,
      ['k' + q]: g * mix(.10, A ? .17 : .12, k),
      ['a' + q + 'x']: g * (mix(.24, A ? .21 : .17, k) + .065 * mitt*k - .045*fram*k),
      ['a' + q + 'y']: mix(-.87, mix(A ? -.68 : -.72, A ? -.38 : -.44, fram) - .07*mitt, k),
      ['a' + q + 'z']: z,
      ['e' + q + 'x']: g * mix(.44, .54, fram), ['e' + q + 'y']: mix(-.24, -.77, fram),
      ['e' + q + 'z']: mix(-.95, -.50, fram), ['cu' + q]: mix(.36, A ? .48 : .33, k),
      ['w' + q]: (A ? .16 : .20) * sin((p - .13) * TAU) * k
    });
  }
  // Två lika stora nedfjädringar per cykel. Håll huvud och lodlinje stabila
  // så att man inte läser sidogunget som att bara ett ben bär tyngden.
  return set(pose(), {...o,
    hy: -mix(.030, A ? .108 : .118, k) - mix(.009, A ? .029 : .025, k) * bob,
    hx: (A ? .009 : .006) * tw*k, hz: -.012*k,
    hp: mix(.035, A ? .22 : .185, k) + .04*motor + .04*x,
    hw: -(A ? .20 : .17)*tw*k, hr: (A ? .022 : .015)*cos((ph-.05)*TAU)*k,
    sp: mix(.025, .09, k) + .025*motor, sw: .075*tw*k, sr: -.018*tw*k,
    cp: -.020*k - .032*motor, cw: (A ? .245 : .20)*sin((ph-.11)*TAU)*k, cr: -.022*tw*k,
    hdp: -.03*k - .018*bob*k, hdr: .014*sin((ph-.17)*TAU)*k
  });
};
// ---- fart i kroppen, ovanpå löpstegen (flicka.js lägger på dem). Allt ändrar i o ----
/** så mycket längre kliv i full fart. Farten i steget räknas med samma tal i flicka.js, annars glider fötterna mot marken */
export const KLIV = A => A ? 1.04 : 1.13;
/** Alma är låg, studsig och pumpar med armarna som en fotbollsspelare. Luna är lång och mjuk, svävar längre och har armarna fria från kroppen. k = 0 till 1 i full fart, x = spurten */
export const stil = (A, o, ph, k, x = 0, driv = null) => { const b = cos((ph - .11) * 2 * TAU), kl = 1 + (KLIV(A) - 1) * k, a = (n, v) => { o[ix[n]] += v * k; };
  a('hp', (A ? .15 : .125) + .07 * x); a('sp', (A ? .07 : .06) + .03 * x); a('cp', A ? .03 : .01); a('hz', -.02); a('hy', (A ? -.030 : -.012) - (A ? .022 : .030) * b); a('hdr', (A ? .035 : .02) * cos((ph - .27) * TAU));
  for (const q of ['L', 'R']) { const g = q === 'L' ? 1 : -1, z = ix['a' + q + 'z'], f = clamp(o[z] * 1.4 + .4); o[ix['f' + q + 'z']] *= kl; o[ix['f' + q + 'y']] *= 1 + (A ? .10 : .06) * k;
    o[z] *= 1 + (A ? .16 : .30) * k; a('a' + q + 'x', g * (A ? .05 : .13 - .05 * f)); a('a' + q + 'y', A ? .10 * f : .04 + .10 * f); a('e' + q + 'x', g * (A ? .15 : .30)); if (!A) { a('cu' + q, -.12); a('w' + q, .12 * sin((ph + (g > 0 ? 0 : .5)) * TAU)); } }
  // Ett tydligt kraftfullt löpsteg även innan Alma når sprint. Luna får en
  // öppnare, mjukare armföring. Förstärk det verkliga motsatta armsvinget
  // (ingen lika-på-båda-armarna-offset). Steglängd och fotplantering är orörda.
  if (driv === null) return o;
  const motor = clamp(driv), sprint = clamp(x);
  a('hp', (A ? .045 : .025) * motor + .04 * sprint);
  a('sp', .035 * motor + .025 * sprint); a('cp', -.035 * motor - .025 * sprint);
  a('hdp', -.025 * motor - .025 * sprint);
  for (const q of ['L', 'R']) { const g = q === 'L' ? 1 : -1;
    o[ix['a' + q + 'z']] *= 1 + (A ? .14 : .10) * motor * k + .15 * sprint * k;
    a('e' + q + 'x', g * (.045 * motor + .06 * sprint)); a('cu' + q, -.045 * sprint);
  }
  return o; };
/** trycker ifrån: låg, framåtlutad och armarna hugger tag. Används när de sätter av och när de vänder */
export const avstamp = (o, k) => { const a = (n, v) => { o[ix[n]] += v * k; }; a('hp', .26); a('sp', .08); a('hy', -.075); a('hdp', -.04); for (const q of ['L', 'R']) { a('a' + q + 'y', .10); o[ix['a' + q + 'z']] *= 1 + .35 * k; o[ix['f' + q + 'z']] *= 1 + .10 * k; } return o; };
/** skjuter på något som är i vägen: båda händerna mot det, ena foten långt bak */
export const skjuter = (t, A) => { const v = sin(t * 5.2); return pose({ hy: -.10 + .010 * v, hz: -.12, hp: .30 + .03 * v, sp: .12, cp: .04, hdp: -.02, fLx: .03, fLz: .10, fRx: -.05, fRz: -.52, fRp: .55, kL: .2, kR: -.2, aLx: .22, aLy: .06, aLz: .62 + .03 * v, eLx: .9, eLy: -.6, cuL: .1, aRx: -.22, aRy: .10, aRz: .62 + .03 * v, eRx: -.9, eRy: -.6, cuR: .1, hdr: A ? .06 : -.05 }); };
/** Underlaget känns i kroppen. v = hur mycket det är av varje: is (halt), mjuk (vadd och grädde), djup (vatten till knäna), smal (en smal gren). lut = uppför (+) eller nedför (-) */
export const YTOR = ['is', 'mjuk', 'djup', 'smal']; export const terrang = (o, v, lut, n, t, ph) => { const a = (q, x) => { o[ix[q]] += x; }, [is, mjuk, djup, smal] = v, ut = max(is, djup * .7, smal), v1 = sin(t * 9.7) * is + sin(t * 4.3) * smal * .8, upp = max(0, lut) * n, ner = max(0, -lut) * n;
  a('hy', -.06 * is - .035 * mjuk - .03 * smal - .05 * ner - .03 * upp); a('hr', .09 * v1); a('cr', -.12 * v1); a('hp', .10 * is + .08 * djup + .55 * upp - .20 * ner); a('sp', .14 * upp); a('hdp', .10 * smal - .05 * upp);
  for (const q of ['L', 'R']) { const g = q === 'L' ? 1 : -1; a('a' + q + 'x', g * (.42 * ut + .22 * ner)); a('a' + q + 'y', .52 * ut + g * .22 * v1 + .22 * ner + .10 * upp); o[ix['a' + q + 'z']] *= (1 - .65 * ut) * (1 + .3 * upp); a('cu' + q, -.2 * ut); o[ix['f' + q + 'y']] *= 1 + .30 * mjuk + .60 * djup + .25 * upp; a('f' + q + 'x', g * (.05 * is - .045 * smal)); } return o; };
/** tar emot farten när de stannar: tyngden bak, mjuka knän och armarna lite ut */
export const hejda = (o, k) => { const a = (n, v) => { o[ix[n]] += v * k; }; a('hp', -.20); a('sp', -.05); a('hy', -.065); a('hz', -.04); a('hdp', .05); for (const q of ['L', 'R']) { const g = q === 'L' ? 1 : -1; a('a' + q + 'x', g * .20); a('a' + q + 'y', .16); a('f' + q + 'z', .07); } return o; };
const steget = (A, ph, s) => { const o = {}, st = .34, bob = cos((ph - .13) * 2 * TAU);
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
export const luft = (A, vy, s, tid, flow = null) => { const u = clamp(-vy / 11, -1, 1), up = clamp(-u * 1.25), dn = clamp(u * 1.25), R = UPP[A], M = TOPP[A], w = sin(tid * 17) * .06, ay = A ? .52 : .34, o = new Float32Array(N);
  const D = pose({ hp: .04, sp: .12, cp: .05, hdp: .16, fLy: .20, fLz: .24, fLp: .18, fRy: .13, fRz: -.10, fRp: .40, kL: .3, kR: -.3, aLx: .80, aLy: ay + w, aLz: .02, eLx: .5, eLy: -1, eLz: -.5, cuL: .1, aRx: A ? -.80 : -.90, aRy: A ? ay - w : .06 - w, aRz: A ? .08 : -.15, eRx: -.5, eRy: -1, eRz: -.5, cuR: .1 });
  for (let i = 0; i < N; i++) o[i] = M[i] * (1 - up - dn) + R[i] * up + D[i] * dn; o[ix.hp] += .12 * s;
  if (flow) {
    // Mjuk båge: en löpande figur bär med sig rörelseriktningen även över
    // hoppets topp. Mot marken går posen gradvis tillbaka inför landning.
    const fram = clamp(flow.luft), svav = 1 - ss(2, 8, abs(vy)), ned = ss(4, 13, -vy);
    const strack = fram * (1 - .7 * ned), oppen = fram * (.30 + .70 * svav);
    o[ix.hp] += (A ? .085 : .055) * strack; o[ix.sp] += .035 * strack;
    o[ix.cp] -= .035 * oppen; o[ix.hdp] -= .035 * strack;
    for (const q of ['L', 'R']) { const g = q === 'L' ? 1 : -1;
      o[ix['a' + q + 'x']] += g * (A ? .06 : .105) * oppen;
      o[ix['a' + q + 'y']] += .12 * oppen;
      o[ix['f' + q + 'z']] -= (A ? .07 : .10) * strack;
    }
  }
  return o; };


export const sitta = leg => pose({ hy: -leg * .88, hp: -.35, sp: .10, cp: .12, hdp: .12, fLy: .10, fLz: .92, fLp: -.5, fRy: .14, fRz: .88, fRp: -.55, kL: .3, kR: -.3, aLx: .85, aLy: .45, aLz: 0, eLx: .4, eLy: -1, aRx: -.80, aRy: .55, aRz: .05, eRx: -.4, eRy: -1, cuL: .1, cuR: .1 });
export const krypa = (leg, ph) => { const a = pose({ hy: -leg * .50, hz: -.18, hp: 1.12, sp: .28, cp: .10, hdp: -.25 }); for (const q of ['L', 'R']) { const g = q === 'L' ? 1 : -1, v = (ph + (g > 0 ? 0 : .5)) * TAU, s = sin(v); set(a, { ['f' + q + 'y']: .07 + max(0, cos(v)) * .05, ['f' + q + 'z']: -.82 + s * .16, ['f' + q + 'p']: 1.5, ['k' + q]: g * .15, ['a' + q + 'x']: g * .12, ['a' + q + 'y']: -.42, ['a' + q + 'z']: .80 - s * .14, ['e' + q + 'x']: g, ['e' + q + 'z']: -.2, ['cu' + q]: 0, ['w' + q]: 1.1 }); } return a; };
export const glida = t => { const w = sin(t * 3); return pose({ hp: .10 + .05 * w, sp: -.05, cp: -.06, hdp: -.12, hr: .03 * w, fLy: .16, fLz: -.18 + .06 * w, fLp: .9, fRy: .30, fRz: .08 + .05 * w, fRp: .8, kL: .1, kR: -.2, aLx: -.02, aLy: .94, aLz: .18, eLx: 1, eLz: .1, cuL: 1.5, aRx: -.30, aRy: .90, aRz: .18, eRx: -1, eRz: .1, cuR: 1.5 }); };
// Almas segergest: två peace-tecken bredvid ansiktet, med ett litet gung. Fingrarna sköts av s.fred i flicka.js
export const fred = t => { const g = sin(t * 5.2), w = abs(g); return pose({ hy: -.045 + .035 * w, hr: .05 * g, hx: .012 * g, sr: -.05 * g, sp: -.03, cp: -.08, hdp: -.05, hdr: .11 + .06 * g, fLx: .07, fRx: -.07, kL: .28, kR: -.28, ...arm('L', .58, .30 + .03 * w, .34, .7, -1, -.25, 2.5), ...arm('R', .58, .36 + .03 * w, .34, .7, -1, -.25, 2.5) }); };
export const jubel = (A, t) => { const w = abs(sin(t * 6)), v = sin(t * 12); return pose({ hy: -.10 + .13 * w, hr: .05 * sin(t * 6), sp: -.05, cp: -.1, hdp: -.1, hdr: .12 * sin(t * 6), fLy: .12 * w * w, fRy: .12 * w * w, fLx: .06, fRx: -.06, fLp: .5 * w, fRp: .5 * w, kL: .35, kR: -.35, aLx: .42, aLy: .82 + .06 * v, aLz: .15, eLx: 1, eLy: -.4, eLz: -.1, cuL: .15, aRx: A ? -.42 : -.62, aRy: A ? .82 - .06 * v : -.35, aRz: A ? .15 : .25, eRx: -1, eRy: A ? -.4 : 0, eRz: -.3, cuR: A ? .15 : 1 }); };
export const BROMSA = pose({ hy: -.13, hz: -.08, hp: -.32, sp: -.06, cp: .12, hdp: .18, fLx: .03, fLy: .02, fLz: .52, fLp: -.32, fRz: .10, kL: .25, kR: -.5, aLx: .72, aLy: -.10, aLz: .42, eLx: .6, eLy: -.8, aRx: -.80, aRy: .05, aRz: -.25, eRx: -.4, eRy: -.8, cuL: .1, cuR: .1 });
export const HUKAD = pose({ hy: -.30, hz: -.07, hp: .50, sp: .22, cp: .08, hdp: -.28, fLx: .05, fRx: -.05, fLz: .12, fRz: -.10, kL: .4, kR: -.4, aLx: .58, aLy: -.50, aLz: -.48, eLx: .8, eLy: .6, aRx: -.58, aRy: -.50, aRz: -.40, eRx: -.8, eRy: .6, cuL: .2, cuR: .2 });

// simning: kroppen nästan vågrät, lugna paddeltag och fladdrande ben
export const simma = (A, ph, t) => { const a = pose({ hy: -.06, hz: -.04, hp: 1.04 + .04 * sin(t * 2.4), hw: .05 * sin(ph * TAU), sp: .10, sw: .08 * sin(ph * TAU), cp: -.24, cw: .10 * sin(ph * TAU), cr: .06 * cos(ph * TAU), nk: -.16, hdp: -.52, hdw: .08 * sin(ph * TAU), hdr: .06 }); for (const q of ['L', 'R']) { const g = q === 'L' ? 1 : -1, p = ((ph + (g > 0 ? 0 : .5)) % 1 + 1) % 1, v = p * TAU, s = sin(v), c = cos(v); set(a, { ['f' + q + 'x']: -g * .04, ['f' + q + 'y']: .04 + .10 * max(0, s), ['f' + q + 'z']: -.80 + .09 * s, ['f' + q + 'p']: 1.15 + .24 * s, ['f' + q + 't']: -.35, ['k' + q]: g * .10, ['a' + q + 'x']: g * (.18 + .12 * c), ['a' + q + 'y']: .10 + .46 * c, ['a' + q + 'z']: .60 + .30 * s, ['e' + q + 'x']: g * (.50 - .24 * c), ['e' + q + 'y']: -.30 * s, ['e' + q + 'z']: -.50, ['cu' + q]: .15, ['w' + q]: .3 }); } return a; };

// dyka och simma fritt under vattnet: kroppen ligger sträckt längs färdriktningen, armarna tar stora simtag och benen fladdrar. n = fart 0–1, s = snurr
const TAG = [[0, .10, 1.0, .12, .25], [.26, .16, .98, .08, .3], [.44, .82, .52, .06, -.3], [.60, .72, -.34, .02, -.6], [.72, .26, -.72, .12, -.6], [.86, .20, .10, .46, -.9], [1, .10, 1.0, .12, .25]];
export const dyk = (A, ph, t, n, snurr) => { const vag = sin(ph * TAU + 1.2), a = pose({ hy: -.02, hp: mix(.42, 1.42, n) + .05 * vag * n, sp: .02 - .07 * vag * n, cp: -.10 + .09 * vag * n, nk: -.12, hdp: -.30 * n - .08, hdr: .05 * sin(t * 1.7), cw: .06 * sin(ph * TAU) * (1 - n) }), p = ((ph % 1) + 1) % 1; let i = 0; while (i < TAG.length - 2 && TAG[i + 1][0] < p) i++; const P0 = TAG[i], P1 = TAG[i + 1], u = ss(P0[0], P1[0], p), w = k => mix(P0[k], P1[k], u); for (const q of ['L', 'R']) { const g = q === 'L' ? 1 : -1, f = sin(t * mix(4.5, 15, n) + (g > 0 ? 0 : PI)), tr = 1 - n, st = snurr; set(a, { ['f' + q + 'x']: g * .03 * tr, ['f' + q + 'y']: mix(.16 + .10 * f, .80 + .13 * f, n), ['f' + q + 'z']: mix(-.22 + .20 * f, -.90, n), ['f' + q + 'p']: mix(.75, 1.75, n) + .22 * f, ['f' + q + 't']: -.3, ['k' + q]: g * .10,
  ['a' + q + 'x']: g * mix(mix(.74 + .10 * sin(t * 2.6), w(1), n), .06, st), ['a' + q + 'y']: mix(mix(-.05 + .22 * cos(t * 2.6), w(2), n), 1, st), ['a' + q + 'z']: mix(mix(.34 + .16 * sin(t * 2.6), w(3), n), .06, st), ['e' + q + 'x']: g * .9, ['e' + q + 'y']: -.35, ['e' + q + 'z']: w(4), ['cu' + q]: .12, ['w' + q]: .15 }); } return a; };

// Alma jonglerar: b = var i bågen bollen är, typ(k) = 0 höger fot, 1 vänster fot, 2 knä, 3 huvud
// straffsparken med höger fot. t = sekunder från träffen: benet svingas bakåt, stödfoten sätts bredvid bollen, vristen träffar och benet följer med upp
const SKOTT = [[-.30, { hy: -.06, hp: .10, sp: .06, hw: -.10, cw: .16, fLy: .16, fLz: .16, fLp: -.1, fRz: -.30, fRy: .10, fRp: .7, kL: .1, kR: -.1, aLx: .50, aLy: -.35, aLz: .20, aRx: -.40, aRy: -.55, aRz: .15, eLx: .6, eLy: -.6, eLz: -.6, eRx: -.6, eRy: -.6, eRz: -.7 }],
  [-.12, { hx: .05, hy: -.11, hz: -.06, hp: -.06, sp: -.10, cp: -.06, hdp: .22, hw: -.42, cw: .55, hr: -.10, fLx: .04, fLz: .10, fRx: -.05, fRz: -.50, fRy: .36, fRp: 1.3, kL: .15, kR: -.25, aLx: .82, aLy: .10, aLz: .10, aRx: -.42, aRy: -.62, aRz: -.30, eLx: .5, eLy: -.7, eLz: -.5, eRx: -.7, eRy: -.4, eRz: -.6 }],
  [0, { hx: .06, hy: -.09, hz: .02, hp: .08, sp: .08, cp: .06, hdp: .26, hw: .10, cw: -.10, hr: -.12, fLx: .04, fLz: .02, fRx: .02, fRz: .30, fRy: .07, fRp: .55, kL: .15, kR: -.10, aLx: .74, aLy: -.20, aLz: .34, aRx: -.56, aRy: -.50, aRz: -.30, eLx: .5, eLy: -.7, eLz: -.5, eRx: -.7, eRy: -.4, eRz: -.6 }],
  [.16, { hx: .05, hy: -.02, hz: .06, hp: -.04, sp: .14, cp: .10, hdp: -.06, hw: .40, cw: -.52, hr: -.10, fLx: .04, fLy: .02, fLz: -.04, fLp: .35, fRx: .16, fRz: .62, fRy: .52, fRp: -.1, kL: .1, kR: 0, aLx: .46, aLy: -.36, aLz: .52, aRx: -.72, aRy: -.30, aRz: -.34, eLx: .7, eLy: -.6, eLz: -.2, eRx: -.6, eRy: -.6, eRz: -.5 }],
  [.55, { hy: -.05, hp: .08, sp: .08, hdp: -.08, hw: .10, cw: -.10, fLx: .02, fLz: -.10, fLp: .3, fRx: -.02, fRz: .22, kL: .1, kR: -.1, aLx: .40, aLy: -.60, aLz: .12, aRx: -.42, aRy: -.60, aRz: .06, eLx: .6, eLy: -.6, eLz: -.6, eRx: -.6, eRy: -.6, eRz: -.6 }]].map(([t, p]) => [t, pose(p)]);
export const skott = t => { let i = 0; while (i < SKOTT.length - 2 && t > SKOTT[i + 1][0]) i++; const [a, p] = SKOTT[i], [b, r] = SKOTT[i + 1], u = ss(a, b, t); return p.map((v, k) => mix(v, r[k], u)); };
export const kicka = (b, typ, t) => { const k = Math.floor(b), u = b - k, efter = u < .34, slag = typ(efter ? k : k + 1), w = efter ? 1 - ss(0, .34, u) : ss(.62, 1, u), a = pose({ hy: -.05 + .02 * cos(u * TAU), hp: .02, sp: .06, cp: .02, hdp: .30 - .75 * sin(u * PI), hr: .02 * sin(t * 2), aLx: .74, aLy: -.18 + .10 * sin(b * PI), aLz: .16, eLx: .5, eLy: -.7, eLz: -.5, aRx: -.74, aRy: -.18 - .10 * sin(b * PI), aRz: .16, eRx: -.5, eRy: -.7, eRz: -.5, cuL: .15, cuR: .15, kL: .25, kR: -.25 });
  if (slag < 2) { const q = slag ? 'L' : 'R', g = slag ? 1 : -1; set(a, { ['f' + q + 'x']: -g * .03 * w, ['f' + q + 'y']: .30 * w, ['f' + q + 'z']: .46 * w, ['f' + q + 'p']: -.25 * w, hr: -g * .06 * w, sr: g * .08 * w, hp: -.08 * w, ['a' + q + 'z']: mix(.16, -.35, w) }); } else if (slag === 2) set(a, { fRx: 0, fRy: .52 * w, fRz: .12 * w, fRp: .5 * w, kR: -.05, hp: -.06 * w, aLy: mix(-.18, .15, w), aRy: mix(-.18, .15, w) }); else set(a, { hy: -.05 - .10 * sin(w * PI) + .05 * w, hp: -.05, cp: -.16 * w, nk: .10 * w, hdp: -.32, aLy: mix(-.18, -.45, w), aRy: mix(-.18, -.45, w), aLz: -.2 * w, aRz: -.2 * w }); return a; };
// Luna sjunger: ena handen på hjärtat, den andra målar tonerna i luften, hela kroppen vaggar. o = hur öppen munnen är
export const sjung = (t, o) => { const v = sin(t * 1.7), w = sin(t * .85), l = cos(t * 1.7); return pose({ hx: .035 * v, hy: -.02 + .012 * l, hr: -.05 * v, sr: .05 * v, cr: .05 * v, hp: -.03, sp: -.03, cp: -.10 - .05 * o, cw: .10 * w, hdp: -.10 - .10 * o, hdr: .13 * v, hdw: .12 * w, fLx: .05, fRx: -.07, fRz: .09, kL: .15, kR: -.35, aLx: -.10, aLy: -.34, aLz: .40, eLx: 1, eLy: -.55, eLz: .1, cuL: .25, aRx: -.60 - .16 * w, aRy: .02 + .30 * v + .10 * o, aRz: .46 + .12 * w, eRx: -.8, eRy: -.8, eRz: -.1, cuR: .12, wR: -.2 + .3 * l }); };
// vinglar på kanten: armarna snurrar och hon tar emot med överkroppen. k = 1 kanten framför, -1 bakom
export const vingla = (t, k) => { const v = sin(t * 7.5), a = t * 11; return pose({ hy: -.09, hz: -.05 * k, hp: k * (.16 + .15 * v), sp: k * -.10 * v, cp: -.05, hr: .06 * sin(t * 5), hdp: k * .10, fLz: .07, fRz: -.05, fRy: .08 * max(0, v), fRp: .3 * max(0, v), kL: .35, kR: -.35, aLx: .72, aLy: .34 * sin(a), aLz: .50 * cos(a), eLx: .4, eLy: -.6, eLz: -.6, aRx: -.72, aRy: .34 * sin(a + PI), aRz: .50 * cos(a + PI), eRx: -.4, eRy: -.6, eRz: -.6, cuL: .05, cuR: .05 }); };
// kastaren: ett djupt tag som slungar upp armarna
export const kasta = () => pose({ hy: .02, hp: -.12, sp: -.10, cp: -.22, hdp: -.35, fLx: .05, fLz: .30, fLy: .06, fRz: -.34, fRy: .10, fRp: .7, kL: .2, kR: -.2, aLx: .22, aLy: .92, aLz: .34, eLx: .8, eLy: -.3, eLz: -.4, aRx: -.22, aRy: .92, aRz: .34, eRx: -.8, eRy: -.3, eRz: -.4, cuL: .02, cuR: .02 });
// dansen, med en snurr då och då. s = hur långt in i snurren
export const dans = (A, t, s) => { const a = (A ? DANSA : DANSL)(t), b = abs(sin(t * PI * 2.1)); a[ix.hy] += .018 * b; a[ix.hdp] += .03 * b;
  if (s > 0) { const p = A ? pose({ hy: .05, cp: -.12, hdp: -.12, fRy: .34, fRz: -.10, fRp: .8, kL: .1, kR: -.4, aLx: .80, aLy: .30, aLz: .1, eLx: .3, eLy: -1, aRx: -.80, aRy: .30, aRz: .1, eRx: -.3, eRy: -1, cuL: 1.2, cuR: 1.2 }) : pose({ hy: .06, cp: -.12, hdp: -.10, fRx: .02, fRy: .38, fRz: .06, fRp: .9, kL: .05, kR: -1.2, aLx: .16, aLy: .94, aLz: .16, eLx: 1, eLy: 0, eLz: -.2, aRx: -.16, aRy: .94, aRz: .16, eRx: -1, eRy: 0, eRz: -.2, cuL: .3, cuR: .3 }); for (let i = 0; i < N; i++) a[i] = mix(a[i], p[i], ss(0, .6, s)); } return a; };

// i åkvagnen: knäna böjda innanför kanten, armarna i luften
export const hanga = (A, a, ring, t) => { const w = sin(a), c = cos(a), v = sin(t * 3), o = pose({ hy: .10, hp: ring ? -.10 : .06, hw: ring ? 0 : w * .28, hr: ring ? 0 : c * .07, sp: .05, cp: -.05, cw: ring ? 0 : -w * .2, hdp: -.12, fLy: .16 + (ring ? .1 : .05 * w), fLz: ring ? .16 : -.10 - w * .20, fLp: .6, fRy: .22 - (ring ? 0 : .05 * w), fRz: ring ? .02 : -.10 + w * .20, fRp: .8, kL: .1, kR: -.1 });
  return set(o, ring ? { aLx: .12, aLy: 1, aLz: .08, eLx: .5, eLy: -.3, eLz: -.6, cuL: 1.3, aRx: -.12, aRy: 1, aRz: .08, eRx: -.5, eRy: -.3, eRz: -.6, cuR: 1.3, hw: .1 * v } : { aLx: .16, aLy: .98 - max(0, c) * .12, aLz: w * .42, eLx: .7, eLy: -.3, eLz: -.6, cuL: 1.3, aRx: -.16, aRy: .98 - max(0, -c) * .12, aRz: -w * .42, eRx: -.7, eRy: -.3, eRz: -.6, cuR: 1.3 }); };
// grensle, med ett ben på varje sida om det hon rider på
export const grensla = (leg, t, i) => { const a = aka(leg, t, i), g = .03 * sin(t * 6 + i); return set(a, { hp: -.04, fLx: .27, fRx: -.27, fLy: -.24 + g, fRy: -.24 - g, fLz: .10, fRz: .10, fLp: .25, fRp: .25, kL: .55, kR: -.55 }); };
export const aka = (leg, t, i) => pose({ hy: -leg * .88, hp: -.12, sp: .04, cp: .08, hdp: .04 + .05 * sin(t * 5 + i), hdr: .06 * sin(t * 3.1 + i), fLy: .16, fLz: .40, fRy: .16, fRz: .36, kL: .05, kR: -.05, aLx: .42, aLy: .86 + .08 * sin(t * 9 + i), aLz: .2, eLx: .4, eLy: -1, aRx: -.42, aRy: .86 + .08 * sin(t * 8 + i), aRz: .2, eRx: -.4, eRy: -1, cuL: .1, cuR: .1 });

// i glaslådan: sitter på golvet, knäna uppdragna, armarna om dem och huvudet nedböjt
// svimma. u går från 0 till 1: hon vinglar med handen mot pannan, knäna viker sig och hon lägger sig mjukt ner. Själva fallet bakåt sköts av flicka.js
const SV1 = pose({ hr: .07, hy: -.02, sp: -.10, cp: -.16, hdp: -.34, hdr: .16, fLx: .05, fRx: -.05, fLz: .07, fRz: -.08, kL: .2, kR: -.2, ...arm('R', -.02, .36, .44, .9, .1, .1, .5), ...arm('L', .42, -.80, -.06, .5, -.2, -.8, .1) }), SV2 = pose({ hy: -.30, hz: .02, hp: -.10, sp: -.12, cp: -.12, hdp: -.30, hdr: .22, fLx: .03, fRx: -.03, fLz: .02, fRz: -.02, kL: .35, kR: -.35, ...arm('R', .10, .22, .50, .9, .1, .1, .4), ...arm('L', .62, -.62, .10, .5, -.4, -.6, .1) }),
  SV3 = pose({ hy: -.02, sp: .04, cp: .05, cw: -.18, hdp: .04, hdw: -.95, hdr: -.12, fLx: .06, fRx: -.03, fLz: .20, fLy: .10, fRz: .02, fRy: .02, kL: .35, kR: -.25, ...arm('R', .62, .42, .10, .4, -.5, -.6, .25), ...arm('L', .72, -.60, .12, .5, -.5, -.6, .25) });
// upp: reser sig genom att sätta sig på huk först
export const svimma = (t, u, upp) => { if (upp) { const a = ss(.0, .42, u), b = ss(.62, .95, u), S = pose({}); return S.map((q, i) => mix(mix(q, HUKAD[i], a), SV3[i], b)); }  const v = sin(t * 7.5) * (1 - ss(.30, .42, u)), a = ss(.36, .52, u), b = ss(.50, .74, u), p = SV1.map((q, i) => mix(mix(q, SV2[i], a), SV3[i], b)); p[ix.hx] += .035 * v; p[ix.hr] += .06 * v; p[ix.hdr] -= .10 * v; p[ix.cp] += .02 * sin(t * 2.4) * b; return p; };
export const ihop = (leg, t) => { const a = sin(t * 2.1); return pose({ hy: -leg * .84, hz: -.20, hp: .22, sp: .34 + .025 * a, cp: .28 + .02 * a, nk: .20, hdp: .80, hdr: .05, fLx: -.02, fLy: .02, fLz: .40, fRx: .02, fRy: .02, fRz: .36, kL: .12, kR: -.12, aLx: -.46, aLy: .12, aLz: .66, eLx: 1, eLy: -.15, eLz: .2, aRx: .46, aRy: .02, aRz: .70, eRx: -1, eRy: -.25, eRz: .2, cuL: .9, cuR: .9 }); };

// hänger i en kant med händerna framför sig (u = 0) och häver sig upp: armarna trycks ner, ena knät kommer upp på kanten
export const kanthang = (u, t) => { const h = ss(0, .50, u), k = ss(.42, .72, u) * (1 - ss(.84, 1, u)), g = .05 * sin(t * 2.6) * (1 - h), a = { y: mix(.90, -.42, h), z: mix(.40, .46, h) };
  return pose({ hy: .06 * (1 - h) - .10 * k, hp: mix(-.06, .34, h) * (1 - ss(.8, 1, u)), sp: .05 + .16 * k, cp: -.05, hdp: mix(-.30, -.10, h), fLy: mix(.14, .52, k), fLz: mix(-.10 + g, .30, k), fLp: mix(.7, .1, k), fRy: .08, fRz: -.14 - g - .10 * k, fRp: .8 * (1 - ss(.8, 1, u)), kL: .15, kR: -.12, aLx: .17, aLy: a.y, aLz: a.z, eLx: .6, eLy: -.3, eLz: -.6, cuL: 1.2, aRx: -.17, aRy: a.y, aRz: a.z, eRx: -.6, eRy: -.3, eRz: -.6, cuR: 1.2 }); };
// på ryggen: armarna om halsen på den framför och benen om midjan
export const rygg = (leg, t) => { const w = sin(t * 4.3); return pose({ hp: .22, sp: .08, cp: .02, hdp: -.10, hdr: .10, fLx: .10, fLy: .46, fLz: .50 + .02 * w, fLp: .5, fRx: -.10, fRy: .46, fRz: .50 - .02 * w, fRp: .5, kL: .85, kR: -.85, aLx: -.12, aLy: .06, aLz: .86, eLx: 1, eLy: -.3, eLz: 0, aRx: .12, aRy: -.02, aRz: .86, eRx: -1, eRy: -.3, eRz: 0, cuL: .9, cuR: .9 }); };
