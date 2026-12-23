import { MUSIK } from './musik.js';
// Allt ljud räknas fram i webbläsaren: knäppta strängar, visselmelodi och mjuka effekter.
let tystad = false; let A, ut, mus, brusB, pa = true; const plock = new Map(), f = n => 440 * 2 ** ((n - 69) / 12), { sin, PI, random, exp, floor, max, min } = Math;
const strang = n => { if (plock.has(n)) return plock.get(n); const sr = A.sampleRate, L = floor(sr * 1.3), b = A.createBuffer(1, L, sr), d = b.getChannelData(0), N = floor(sr / f(n)), r = new Float32Array(N); let q = 0; for (let i = 0; i < N; i++) { q += (random() * 2 - 1 - q) * .55; r[i] = q; } for (let i = 0, k = 0; i < L; i++) { const j = (k + 1) % N, v = r[k]; d[i] = v * min(1, (L - i) / 2000); r[k] = (v + r[j]) * .4975; k = j; } plock.set(n, b); return b; };
const spela = (b, t, v, till, rate = 1) => { const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; s.connect(g).connect(till); s.start(t); };
const ton = (fr, t, l, v, typ = 'sine', till = ut, fr2) => { const o = A.createOscillator(), g = A.createGain(); o.type = typ; o.frequency.setValueAtTime(fr, t); if (fr2) o.frequency.exponentialRampToValueAtTime(fr2, t + l); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + l); o.connect(g).connect(till); o.start(t); o.stop(t + l + .05); return o; };
const sus = (t, l, v, f1, f2, q = 1, typ = 'bandpass', till = ut) => { const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = brusB; s.loop = true; b.type = typ; b.Q.value = q; b.frequency.setValueAtTime(f1, t); b.frequency.exponentialRampToValueAtTime(f2, t + l); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + l * .15); g.gain.exponentialRampToValueAtTime(.0001, t + l); s.connect(b).connect(g).connect(till); s.start(t, random()); s.stop(t + l + .05); };
// djungelslagverk för plock och studs: träspel (kort klang med klubbslag) och bongo (ton som faller snabbt)
const marimba = (n, t, v, l = .28) => { const F = f(n); ton(F, t, l, v, 'sine'); ton(F * 3.93, t, l * .32, v * .34, 'sine'); ton(F * 9.4, t, .035, v * .12, 'sine'); sus(t, .018, v * .35, 2600, 1400, .9); };
const bongo = (t, fr, v) => { const o = ton(fr * 1.55, t, .17, v, 'sine', ut, fr); o.frequency.exponentialRampToValueAtTime(fr, t + .045); sus(t, .022, v * .45, 1800, 700, 1); };
// brädan i marken: hårt träklick, kort kropp
const smack = (t, v) => { sus(t, .016, v * 1.5, 4200, 1900, .8); sus(t + .004, .05, v * .8, 1250, 620, 2.2); ton(235, t, .075, v * .8, 'triangle', ut, 95); };
const scratch = t => { for (const [d, l, a, b, v] of [[0, .055, 500, 2900, .26], [.06, .05, 2600, 600, .22], [.115, .045, 700, 3600, .26]]) { sus(t + d, l, v, a, b, 3.2); ton(a * .32, t + d, l, v * .28, 'sawtooth', ut, b * .32); } };
// publik: brus i två rösthöjder och några glada rop
const publik = (t, l, v) => { sus(t, l, v, 900, 1250, .9); sus(t + .03, l * .9, v * .7, 2100, 2500, 1.1); for (let i = 0; i < 7; i++) { const F = 480 + random() * 420; ton(F, t + random() * .3, .3 + random() * .35, v * .13, 'triangle', ut, F * (1.25 + random() * .35)); } };
// ---- musiken: ett eget tema per bana (musik.js), med bleckblås, stråkar, flöjt, slagverk och rumsklang ----
let M = MUSIK.skolgard, TAKT = 2, S16 = .125, lager = [], niva = 0, nasta = 0, tk = 0, fas = 0, dist = null, rum = null, eko = null, klangTill = null; const filt = (typ, fr, q) => { const b = A.createBiquadFilter(); b.type = typ; b.frequency.value = fr; b.Q.value = q; return b; };
const takta = () => { TAKT = 240 / M.bpm; S16 = TAKT / M.steg; if (eko) eko.delayTime.value = min(.49, TAKT * 3 / 16); if (rum) rum.gain.value = M.rum || .28; };
// förstärkaren: mjukt sprucken ton och en låda som tar bort det vassa
const forst = () => { const w = A.createWaveShaper(), c = new Float32Array(1024), hp = filt('highpass', 55, .7), l = filt('lowpass', 3400, .8), g = A.createGain(); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; c[i] = Math.tanh(x * 5.5 + .25) - .245; } w.curve = c; w.oversample = '2x'; g.gain.value = .15; w.connect(hp).connect(l).connect(g).connect(mus); return w; };
const strat = (n, t, l, v, o = {}) => { const g = A.createGain(), osc = [[-6, 0], [6, 0], ...(o.kvint ? [[0, 7]] : [])].map(([c, d]) => { const q = A.createOscillator(); q.type = o.typ || 'sawtooth'; q.detune.value = c; const F = f(n + d); if (o.boj) { q.frequency.setValueAtTime(F * .9, t); q.frequency.exponentialRampToValueAtTime(F, t + .09); } else q.frequency.value = F; q.connect(g); q.start(t); q.stop(t + l + .04); return q; }); if (l > .3) { const lf = A.createOscillator(), lg = A.createGain(); lf.frequency.value = 5.8; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(28, t + .3); lf.connect(lg); for (const q of osc) lg.connect(q.detune); lf.start(t); lf.stop(t + l); } g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .005); g.gain.setValueAtTime(v * .85, t + l * .75); g.gain.linearRampToValueAtTime(0, t + l + .02); g.connect(o.ren ? mus : dist); };
const kick = (t, v) => { const o = ton(165, t, .22, v, 'sine', mus, 45); o.frequency.exponentialRampToValueAtTime(45, t + .08); sus(t, .018, v * .3, 3800, 1500, .7, 'bandpass', mus); }, virvel = (t, v) => { ton(215, t, .11, v * .8, 'triangle', mus, 150); sus(t, .16, v, 2600, 1500, .6, 'highpass', mus); }, hatt = (t, v, l = .04) => sus(t, l, v, 8800, 7600, .8, 'highpass', mus), pukor = (t, fr, v) => { ton(fr * 1.5, t, .2, v, 'sine', mus, fr); sus(t, .04, v * .3, 900, 400, 1, 'bandpass', mus); };
const orgel = (n, t, l, v) => { const g = A.createGain(), lf = A.createOscillator(), lg = A.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .03); g.gain.setValueAtTime(v, t + l - .05); g.gain.linearRampToValueAtTime(0, t + l); lf.frequency.value = 6.6; lg.gain.value = v * .3; lf.connect(lg).connect(g.gain); lf.start(t); lf.stop(t + l); for (const [m, a] of [[1, 1], [2, .6], [3, .35], [6, .12]]) { const o = A.createOscillator(), q = A.createGain(); o.frequency.value = f(n) * m; q.gain.value = a; o.connect(q).connect(g); o.start(t); o.stop(t + l + .01); } g.connect(mus); };
// en ton med mjuk ansats; filtret öppnar sig (bleck) eller ligger stilla (stråkar, cello)
const synt = (n, t, l, v, { typ = 'sawtooth', d = [-9, 0, 9], a = .02, slapp = .12, f0 = 700, f1 = 3200, f2 = 1800, vib = 0, till = mus, send = 0 } = {}) => { const g = A.createGain(), lp = filt('lowpass', f0, .8); lp.frequency.setValueAtTime(f0, t); lp.frequency.linearRampToValueAtTime(f1, t + a + .04); lp.frequency.linearRampToValueAtTime(f2, t + l); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v * .85, t + max(a, l - .02)); g.gain.linearRampToValueAtTime(0, t + l + slapp); let lg = null; if (vib && l > .3) { const lf = A.createOscillator(); lg = A.createGain(); lf.frequency.value = 5.4; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(vib, t + .35); lf.connect(lg); lf.start(t); lf.stop(t + l + slapp); } for (const c of d) { const o = A.createOscillator(); o.type = typ; o.frequency.value = f(n); o.detune.value = c; lg?.connect(o.detune); o.connect(lp); o.start(t); o.stop(t + l + slapp + .02); } lp.connect(g).connect(till); if (send) { const q = A.createGain(); q.gain.value = send; g.connect(q).connect(klangTill); } };
const INSTR = {
  brass: (n, t, l, v) => synt(n, t, l * .92, v * .11, { a: .035, f0: 500, f1: 4200, f2: 2000, vib: 9, send: .5 }),
  git: (n, t, l, v) => strat(n, t, l * .92, v * .26, { boj: l > S16 * 5 }),
  strak: (n, t, l, v) => synt(n, t, l, v * .085, { d: [-14, -4, 6, 13], a: .09, slapp: .3, f0: 1200, f1: 3400, f2: 2600, vib: 11, send: .8 }),
  flojt: (n, t, l, v) => { synt(n + 12, t, l * .9, v * .12, { typ: 'sine', d: [0], a: .05, f0: 6000, f1: 6000, f2: 6000, vib: 16, send: .8 }); synt(n + 24, t, l * .8, v * .015, { typ: 'triangle', d: [3], a: .06, send: .4 }); sus(t, .09, v * .025, 3200, 2400, 2, 'bandpass', mus); },
  vissla: (n, t, l, v) => { synt(n + 12, t, l * .8, v * .12, { typ: 'sine', d: [0], a: .025, f0: 7000, f1: 7000, f2: 7000, vib: 22, send: .6 }); },
  klocka: (n, t, l, v) => { for (const [m, a, d] of [[1, 1, 1], [2, .4, .6], [4.01, .16, .3]]) { const F = f(n + 12) * m; ton(F, t, max(.5, l * 1.4) * d, v * .12 * a, 'sine', klangTill); ton(F, t, max(.4, l) * d, v * .09 * a, 'sine', mus); } },
  marimba: (n, t, l, v) => marimba(n, t, v * .3, min(.6, max(.2, l))),
  plock: (n, t, l, v) => { const b = strang(n); spela(b, t, v * .5, mus, 1); spela(b, t + .004, v * .22, klangTill, 1.002); },
  orgel: (n, t, l, v) => orgel(n, t, l * .92, v * .06),
};
const PAD = {
  strak: (n, t, l) => synt(n, t, l * .96, .022, { d: [-12, 3, 11], a: l * .25, slapp: .35, f0: 700, f1: 2200, f2: 1500, send: .9 }),
  cello: (n, t, l) => synt(n - 12, t, l * .96, .045, { d: [-7, 6], a: l * .35, slapp: .6, f0: 250, f1: 900, f2: 500, vib: 8, send: .9 }),
  orgel: (n, t, l) => orgel(n, t, l * .96, .010),
};
const slag = { k: (t, v) => kick(t, .5 * v), s: (t, v) => virvel(t, .14 * v), h: (t, v) => hatt(t, .03 * v, .04), c: (t, v) => { for (const d of [0, .011, .022]) sus(t + d, .05, .08 * v, 1500, 1200, 1.4, 'bandpass', mus); }, p: (t, v, i) => pukor(t, [96, 128, 160][i % 3], .2 * v) };
// varven: A, B, A med andra instrumentet, ett andrum utan melodi, B en gång till
const FORM = [['a', 0], ['b', 0], ['a', 1], ['a', -1], ['b', 1]];
let dov = null, dovt = 0; const SACK = [[0, 7, 12, 16], [-3, 9, 12, 16], [5, 9, 12, 17], [-5, 7, 11, 14]], SMEL = [[[0, 28, 2], [2, 31, 1], [3, 33, 3]], [[0, 31, 3], [4, 28, 2], [6, 24, 2]], [[0, 29, 2], [2, 33, 2], [4, 36, 3]], [[0, 35, 3], [4, 31, 1], [5, 26, 3]]];
const klang = (n, t, l, v) => { for (const [m, a] of [[1, 1], [2, .35], [3.01, .12]]) { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = f(n) * m; o.detune.value = 5 * sin(n * m); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + l * .35); g.gain.linearRampToValueAtTime(0, t + l * 1.25); o.connect(g).connect(mus); o.start(t); o.stop(t + l * 1.3); } };
// Månsjöns musik: vaggande harpa i dur, långa toner och droppar
const sjoTakt = t => { const TAKT = 240 / 152, S8 = TAKT / 8; const rot = 41 + fas, k = tk % 4, varv = floor(tk / 8) % 4, C = SACK[k]; minns(t, rot + C[0], C.map(n => n - C[0]), TAKT / 16); for (const n of C) klang(rot + n + 12, t, TAKT, .06); ton(f(rot + C[0]), t, TAKT * .95, .24, 'sine', mus); const H = [C[0], C[1], C[2], C[3], C[2] + 12, C[3], C[2], C[1]]; for (let q = 0; q < 8; q++) { const T0 = t + q * S8, n = rot + 12 + H[q]; spela(strang(n), T0, .30, mus); if (varv > 1 && q % 2) ton(f(n + 24), T0, .35, .03, 'sine', mus); } if (varv) for (const [q, n, l] of SMEL[k]) { ton(f(rot + n), t + q * S8, S8 * l * 1.3, .15, 'sine', mus); ton(f(rot + n) * 2.01, t + q * S8, S8 * l, .03, 'sine', mus); } if (varv === 3) { kick(t, .24); kick(t + S8 * 4, .16); } if (k % 2) ton(1200 + random() * 900, t + S8 * (1 + floor(random() * 6)), .12, .03, 'sine', mus, 2600);
  for (let q = 0; q < 16; q++) { const T0 = t + q * S8 / 2; sus(T0, .035, q % 4 === 2 ? .10 : .05, 7200, 6000, 1, 'highpass', lager[0]); if (q % 4 === 0) ton(120, T0, .12, .22, 'sine', lager[0], 50); const n = rot + 36 + C[q % 4]; ton(f(n), T0, .13, .05, 'triangle', lager[1]); ton(f(n + 12), T0, .06, .015, 'sine', lager[1]); } tk++; };
// belöningsljuden följer musiken: varje takt antecknar sitt ackord (grundton r, toner T) så att mynt och kombor spelar rätt toner i takt
let ackord_ = [];
const minns = (t, r, T, s) => { ackord_.push({ t, r, T, s }); if (ackord_.length > 80) ackord_.shift(); };
const nu = t => { for (let i = ackord_.length - 1; i >= 0; i--) if (ackord_[i].t <= t + .001) return ackord_[i]; return { t, r: (M.rot || 41) + fas, T: [0, 4, 7], s: S16 }; };
// närmaste sextondel framåt, men aldrig så sent att det känns segt
const rytm = t => { const a = nu(t), q = a.t + Math.ceil((t - a.t) / a.s - .001) * a.s; return q - t > .09 ? t : q; };
// ackordets toner uppåt från en viss tonhöjd
const stege = (t, fran) => { const a = nu(t), L = []; for (let n = fran; L.length < 16; n++) if (a.T.some(x => (((n - a.r - x) % 12) + 12) % 12 === 0)) L.push(n > 96 ? n - 12 : n); return L; /* aldrig vassare än så */ };
const takt = t => { if (M.sjo) return sjoTakt(t); const [del, li] = FORM[floor(tk / 8) % FORM.length], D = M[del], k = tk % 8, C = D.ch[k], rot = M.rot + fas, r = rot + C.r, N = M.steg, tunn = li < 0, at = q => t + q * S16 + (q % 2 ? M.sving * S16 : 0), ackord = i => r + 24 + C.t[i % C.t.length] + 12 * floor(i / C.t.length);
  minns(t, r, C.t, S16);
  for (const i of C.t) PAD[M.pad](r + 24 + i, t, TAKT);
  for (let q = 0; q < N; q++) { const b = M.bas[q]; if (b === 'x' || b === 'o' || b === '5' || b === '7') { const n = r + (b === 'o' ? 12 : b === '5' ? 7 : b === '7' ? 10 : 0); let l = 1; while (q + l < N && M.bas[q + l] === '-') l++; l = min(l, M.bpm < 90 ? N : 3); synt(n, at(q), S16 * l * .85, .13, { d: [-5, 5], a: .006, slapp: .05, f0: 1400, f1: 900, f2: 280 }); ton(f(n), at(q), S16 * l * .9, .2, 'sine', mus); } }
  for (const namn of ['k', 's', 'h', 'c', 'p']) { const m = M[namn]; if (!m || (tunn && (namn === 's' || namn === 'c'))) continue; for (let q = 0; q < N; q++) if (m[q] === 'x' || m[q] === 'o') slag[namn](at(q), m[q] === 'o' ? .45 : 1, q); }
  if (M.ostinat) M.ostinat.forEach((i, q) => { if (i >= 0 && q < N) marimba(ackord(i), at(q), .06, .18); });
  if (M.plockar) M.plockar.forEach((q, j) => INSTR.plock(ackord([0, 2, 3, 1, 4, 2][j]), at(q), .5, .5));
  // fyllning och cymbal mellan delarna
  if (M.bpm > 100 && k === 7) for (let q = 0; q < 4; q++) pukor(t + TAKT * (.75 + q / 16), 190 - q * 28, .17);
  if (k === 0 && tk) sus(t, 1.4, M.bpm > 100 ? .05 : .025, 6800, 3800, .6, 'highpass', klangTill);
  if (!tunn) for (const [q, n, l] of D.mel[k]) INSTR[M.lead[li]](rot + 24 + n - (rot + n > 64 ? 12 : 0), at(q), S16 * l, 1);
  // kombolagren spelas alltid men hörs bara när niva() har dragit upp dem
  const s16 = TAKT / 16; for (let q = 0; q < 16; q++) { const T0 = t + q * s16; sus(T0, .035, q % 4 === 2 ? .10 : .05, 7200, 6000, 1, 'highpass', lager[0]); if (q % 4 === 2) ton(190, T0, .09, .16, 'triangle', lager[0], 90); if (q === 4 || q === 12) sus(T0, .12, .17, 1800, 1300, .8, 'bandpass', lager[0]); const n = ackord([0, 1, 2, 3, 4, 3, 2, 1][q % 8]) + 12; ton(f(n), T0, .13, .05, 'triangle', lager[1]); ton(f(n + 12), T0, .06, .015, 'sine', lager[1]); }
  tk++; };
export const ljud = {
  // banan (eller kartan) väljer sitt tema; samma tema igen fortsätter där det var
  tema(id) { const ny = MUSIK[id] || MUSIK.skolgard; fas = 0; if (ny === M && tk) return; M = ny; tk = 0; ackord_ = []; takta(); if (A) nasta = A.currentTime + .15; },
  // under ytan blir allt dovt
  under(pa) { if (pa === dovt || !dov) return; dovt = pa; dov.frequency.setTargetAtTime(pa ? 1500 : 20000, A.currentTime, pa ? .12 : .18); },
  simtag() { this.sp(t => { sus(t, .22, .10, 500, 1300, .9); ton(300, t, .16, .05, 'sine', ut, 620); }); },
  virvel() { this.sp(t => { sus(t, 1.6, .22, 300, 3600, 1.6); ton(180, t, 1.5, .10, 'sine', ut, 1100); ton(90, t, 1.5, .16, 'triangle', ut, 320); for (let i = 0; i < 12; i++) marimba(60 + i * 2, t + .2 + i * .1, .08); }); },
  start(prov) { if (A) { A.resume(); return; } A = prov || new (window.AudioContext || window.webkitAudioContext)(); const k = A.createDynamicsCompressor(); ut = A.createGain(); ut.gain.value = .9; dov = filt('lowpass', 20000, .5); ut.connect(dov).connect(k).connect(A.destination); mus = A.createGain(); mus.gain.value = .42; mus.connect(ut); dist = forst(); lager = [0, 1].map(() => { const g = A.createGain(); g.gain.value = 0; g.connect(ut); return g; }); niva = 0; klangTill = A.createConvolver(); { const L = floor(A.sampleRate * 2.4), ir = A.createBuffer(2, L, A.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let q = 0; for (let i = 0; i < L; i++) { q += (random() * 2 - 1 - q) * .45; d[i] = q * (1 - i / L) ** 3; } } klangTill.buffer = ir; } rum = A.createGain(); klangTill.connect(rum).connect(mus); const r = eko = A.createDelay(.5), rg = A.createGain(), rf = A.createBiquadFilter(); rg.gain.value = .11; rf.frequency.value = 2600; mus.connect(r).connect(rf).connect(rg).connect(ut); rg.connect(r); brusB = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = brusB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1; takta(); nasta = A.currentTime + .15; },
  // räknar fram musiken utan högtalare, för provet
  async rendera(id, fran, n, bel = []) { ackord_ = []; M = MUSIK[id]; takta(); const C = new OfflineAudioContext(1, Math.round(44100 * TAKT * n), 44100); A = null; plock.clear(); this.start(C); mus.gain.value = .5; tk = fran; for (let i = 0; i < n; i++) takt(i * TAKT); const sp = this.sp; for (const [tid, namn, arg] of bel) { this.sp = g => g(tid); this[namn](arg); } this.sp = sp; return (await C.startRendering()).getChannelData(0); },
  tick(fram = .35) { if (!A) return; if (nasta < A.currentTime - .05) nasta = A.currentTime + .1; while (nasta < A.currentTime + fram) { takt(nasta); nasta += TAKT; } },
  // sekvenserna byter tonhöjd en stund
  zon(n) { fas = n; },
  toner(t) { const a = nu(t); return { r: a.r, T: a.T, stege: stege(t, 67), rytm: rytm(t) }; },
  niva(n) { if (!A || n === niva) return; lager.forEach((g, i) => g.gain.setTargetAtTime(n > i ? [1.7, 2.2][i] : 0, A.currentTime, n > niva ? .08 : .3)); mus.gain.setTargetAtTime([.42, .5, .52][n], A.currentTime, .15); niva = n; },
  // Luna sjunger: en mjuk röst med vibrato och två vokalfilter, i samma tonart som banans musik
  attondel() { const s = 30 / M.bpm; return s < .30 ? s * 2 : s; },
  sjung(i, sek) { this.sp(t => { const moll = M.a ? M.a.ch[0].t[1] === 3 : false, S = moll ? [0, 3, 5, 7, 10, 12, 15] : [0, 2, 4, 7, 9, 12, 14]; let n = (M.rot || 41) + fas + S[i]; while (n < 67) n += 12; const F = f(n), l = min(sek * .96, 2.4), g = A.createGain(), vib = A.createOscillator(), vg = A.createGain(); vib.frequency.value = 5.4; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(F * .011, t + min(.4, l * .7)); vib.connect(vg); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.17, t + .07); g.gain.setValueAtTime(.17, t + max(.08, l - .12)); g.gain.linearRampToValueAtTime(0, t + l); const o1 = filt('bandpass', 820, 1.6), o2 = filt('bandpass', 1350, 2.4), rak = A.createGain(); rak.gain.value = .42; o1.connect(g); o2.connect(g); rak.connect(g); for (const [typ, d, v] of [['triangle', 0, 1], ['sawtooth', 5, .30], ['sine', -4, .7]]) { const o = A.createOscillator(), q = A.createGain(); o.type = typ; o.frequency.setValueAtTime(F * .965, t); o.frequency.exponentialRampToValueAtTime(F, t + .06); o.detune.value = d; vg.connect(o.frequency); q.gain.value = v; o.connect(q); q.connect(o1); q.connect(o2); q.connect(rak); o.start(t); o.stop(t + l + .05); } vib.start(t); vib.stop(t + l + .05); g.connect(ut); if (klangTill) { const s2 = A.createGain(); s2.gain.value = .6; g.connect(s2).connect(klangTill); } }); },
  // bollen: fot, knä, huvud, spark iväg och studs i marken
  boll(k) { this.sp(t => { const h = k === 3 ? 260 : k === 2 ? 175 : 205; ton(h, t, .09, k === 9 ? .22 : k === 8 ? .07 : .12, 'sine', ut, h * .55); sus(t, .03, k === 9 ? .16 : .06, 1500, 700, 1); }); },
  // systerkastet: ett "hepp" och ett svisch uppåt
  kast(luna) { this.sp(t => { sus(t, .28, .16, 500, 3400, 1.3); ton(luna ? 360 : 440, t, .10, .11, 'triangle', ut, luna ? 560 : 680); ton(luna ? 560 : 680, t + .10, .16, .10, 'triangle', ut, luna ? 900 : 1080); bongo(t, 190, .22); const L = stege(t, 74); marimba(L[0], t + .06, .12); marimba(L[2], t + .13, .14); }); },
  // studs på en fara: en klar smäll som sjunger uppåt
  parad() { this.sp(t => { smack(t, .26); bongo(t, 150, .30); const L = stege(t, 76); [0, 2, 3, 5].forEach((q, i) => marimba(L[q], t + .02 + i * .04, .20)); sus(t, .34, .12, 900, 5200, 1.6); }); },
  oj() { this.sp(t => { ton(430, t, .13, .08, 'triangle', ut, 640); ton(640, t + .13, .20, .08, 'triangle', ut, 520); marimba(90, t + .30, .06); marimba(94, t + .38, .06); }); },
  glim() { this.sp(t => { const L = stege(t, 72); [0, 1, 2, 3, 4, 5, 6].forEach(i => marimba(L[i], t + i * .07, .16, .6)); [0, .12, .22].forEach((d, i) => ton(900 + i * 220, t + .55 + d, .10, .06, 'triangle', ut, 1300 + i * 260)); }); },
  heja() { this.sp(t0 => { const t = rytm(t0), L = stege(t, 76); [0, 1].forEach(i => ton(520 + i * 130, t + i * .13, .14, .10, 'triangle', ut, 760 + i * 220)); [0, 1, 2].forEach(i => marimba(L[i + 1], t + .26 + i * .05, .14)); }); },
  vaxla() { pa = !pa; if (A) ut.gain.setTargetAtTime(pa ? .9 : 0, A.currentTime, .05); return pa; }, tyst(v) { tystad = v; if (A) v ? A.suspend() : A.resume(); },
  sp(fn) { if (A && pa && A.state === 'running') fn(A.currentTime + .001); },
  hopp(luna) { this.sp(t => { sus(t, .20, .10, 500, 1900, 1.4); ton(luna ? 300 : 380, t, .16, .06, 'triangle', ut, luna ? 560 : 720); }); },
  land(k, tra) { this.sp(t => { ton(tra ? 210 : 130, t, .12, .16 * k + .03, 'sine', ut, tra ? 110 : 60); sus(t, .10, .10 * k, tra ? 900 : 420, 240, .8); }); },
  steg(tra, v = 1) { this.sp(t => { sus(t, .05, (tra ? .05 : .042) * v, tra ? 820 + random() * 300 : 1700 + random() * 700, tra ? 420 : 900, 1.6); if (tra) ton(190 + random() * 30, t, .05, .035 * v, 'sine', ut, 130); }); },
  broms() { this.sp(t => sus(t, .20, .07, 1500, 700, 1.5)); },
  // stjärnor: träspel med en liten bongo under, högre och högre i pentatonik. Var femte i rad ger en hel löpning
  stjarna(n) { this.sp(t0 => { const t = rytm(t0), L = stege(t, 67), i = min(n, 10), m = L[i]; marimba(m, t, .20); marimba(L[i + (n % 2 ? 1 : 2)], t + .055, .17); bongo(t, n % 2 ? 330 : 250, .13); if (n % 5 === 4) { [0, 1, 2, 3, 4].forEach(q => marimba(L[i + q], t + .12 + q * .045, .13)); bongo(t + .12, 400, .12); bongo(t + .2, 300, .14); } }); },
  // choklad och mjölk: trumvirvel, löpning uppåt och ett glatt slutackord
  apple() { this.sp(t0 => { const t = rytm(t0), L = stege(t, 60); [260, 320, 260, 390].forEach((q, i) => bongo(t + i * .06, q, .20)); [0, 1, 2, 3, 4, 5].forEach(i => marimba(L[i], t + .05 + i * .055, .20)); for (const i of [3, 4, 5, 6]) marimba(L[i], t + .44, .13, .5); bongo(t + .44, 170, .30); }); },
  hage(i) { this.sp(t => { const n = [60, 62, 64, 65, 67, 69, 71, 72, 74][i]; marimba(n + 12, t, .22, .4); marimba(n, t, .16, .4); bongo(t, 240 + i * 22, .14); }); },
  // studs: djup trumma och en visselpipa som glider uppåt
  studs(k) { this.sp(t => { bongo(t, 130, .34); ton(260, t + .02, .30, .085, 'triangle', ut, 620 + 420 * k); ton(520, t + .02, .26, .03, 'sine', ut, 1240 + 840 * k); marimba(79, t + .26, .10); }); },
  plask() { this.sp(t => { sus(t, .5, .28, 1600, 350, .7); [0, .07, .16, .24].forEach(d => ton(500 + random() * 500, t + d, .09, .05, 'sine', ut, 1300)); }); },
  byt() { this.sp(t => { bongo(t, 280, .18); bongo(t + .08, 380, .18); marimba(74, t, .12); marimba(81, t + .08, .13); }); },
  // perfekt studs: smällen när en bräda slår i marken, ett kort metallskrap och ett steg högre ackord för varje i rad
  perfekt(n) { this.sp(t0 => { const t = rytm(t0), L = stege(t, 67), i = min(n - 1, 7), b = L[i]; smack(t, .30); sus(t + .035, .13 + min(n, 10) * .008, .055, 3600, 5200, 7); bongo(t, 200 + n * 25, .28); [0, 1, 2, 3].forEach(q => marimba(L[i + q], t + q * .04, .19)); ton(f(b), t, .22, .05, 'triangle', ut, f(b + 12)); }); },
  // kombonivåer: skivscratch och kraftackord i musikens tonart. Högre nivå ger längre riff, cymbal och publik
  kombo(k) { this.sp(t => { scratch(t); const r = 36 + ((((M.rot || 41) + fas - 36) % 12) + 12) % 12, R = [[[.16, 0, .5]], [[.16, 0, .13], [.32, 3, .13], [.48, 5, .7]], [[.16, 0, .11], [.29, 0, .11], [.42, 3, .13], [.58, 5, .13], [.74, 7, .8]], [[.16, 12, .11], [.29, 10, .11], [.42, 7, .13], [.58, 5, .13], [.74, 12, 1.0]]][min(k, 3)];
    for (const [d, n, l] of R) { strat(r + n, t + d, l, .62, { kvint: 1 }); strat(r + n + 12, t + d, l, .34, { kvint: 1 }); kick(t + d, .7); } const s = t + R[R.length - 1][0]; sus(s, .9 + k * .15, .15, 7200, 4300, .5, 'highpass'); if (k > 0) { ton(110, s, .55, .30, 'sine', ut, 38); publik(t + .2, 1.1 + min(k, 4) * .3, .11 + min(k, 4) * .02); } }); },
  // kombon räknas in: poängen tickar upp och kassan plingar
  inkassera(n) { this.sp(t => { const L = stege(t, 64), m = min(n, 16), d = .036; smack(t, .22); for (let i = 0; i < m; i++) ton(f(L[i]), t + .06 + i * d, .035, .055, 'square', ut); const e = t + .1 + m * d; [6, 7, 9].forEach((q, i) => marimba(L[q], e + i * .05, .17, .5)); ton(f(L[9]), e, .7, .05, 'triangle'); ton(f(L[11]), e + .05, .7, .035, 'sine'); bongo(e, 220, .24); if (n >= 10) publik(e, 1.1, .10); }); },
  // kombon tappad: skivan stannar
  tappad() { this.sp(t => { ton(330, t, .45, .10, 'sawtooth', ut, 42); sus(t, .4, .10, 2400, 180, 1.4); bongo(t + .1, 95, .3); }); },
  tickar(brattom) { this.sp(t => { bongo(t, brattom ? 620 : 480, .13); marimba(brattom ? 91 : 86, t, .05, .1); }); },
  // fröken pratar: mjuka stavelser utan ord
  prat(n, arg) { this.sp(t => { for (let i = 0; i < n; i++) { const h = (arg ? 215 : 290) * (1 + .28 * sin(i * 2.3) + (i === n - 1 ? (arg ? -.2 : .3) : 0)); ton(h, t + i * .115, .10, .075, 'triangle', ut, h * (i % 2 ? 1.18 : .86)); ton(h * 2.6, t + i * .115, .06, .02, 'sine'); } }); },
  klocka() { this.sp(t => { for (let i = 0; i < 5; i++) for (const [m, v, l] of [[1, .16, 1.9], [2.02, .09, 1.2], [2.76, .07, .9], [5.4, .04, .4]]) ton(620 * m, t + i * .42, l, v * (1 - i * .1)); [72, 76, 79, 84].forEach((n, i) => spela(strang(n), t + .5 + i * .12, .4, ut)); }); },
  // tåget: tvåtonssignal, dörrar som pyser och skarvarna i rälsen
  tagsignal() { this.sp(t => { for (const [i, a, b2] of [[0, 370, 466], [.34, 311, 392]]) for (const q of [a, b2]) { ton(q, t + i, .42, .07, 'triangle'); ton(q * 2, t + i, .36, .02, 'sine'); } }); },
  dorrar() { this.sp(t => { [88, 84, 81].forEach((n, i) => marimba(n, t + i * .11, .13)); sus(t + .3, .5, .13, 5200, 1600, .7); }); },
  skarv(v) { this.sp(t => { for (const d of [0, .10]) { bongo(t + d, 92, .20 * v); sus(t + d, .05, .10 * v, 900, 300, .8); } sus(t, .5, .035 * v, 420, 300, .6); }); },
  kassa() { this.sp(t => { [88, 93, 88, 96].forEach((n, i) => marimba(n, t + i * .06, .16)); for (let i = 0; i < 5; i++) ton(2400 + i * 260, t + .24 + i * .035, .16, .035, 'triangle'); bongo(t, 260, .2); }); },
  spola(v) { this.sp(t => { marimba(84 + v % 3 * 2, t, .07, .06); bongo(t, 520, .05); }); },
  ringer(l) { this.sp(t => { for (let i = 0; i < l * 14; i++) { ton(i % 2 ? 1560 : 1320, t + i / 14, .12, .045, 'triangle'); ton(3400, t + i / 14, .05, .012); } }); },
  kross() { this.sp(t => { sus(t, .45, .30, 7000, 2600, .9); sus(t + .02, .9, .10, 5200, 1400, 3); for (let i = 0; i < 22; i++) ton(1900 + random() * 4200, t + random() * .55, .06 + random() * .12, .028, 'triangle'); ton(120, t, .18, .18, 'sine', ut, 50); }); },
  fladder() { this.sp(t => { for (let i = 0; i < 9; i++) sus(t + i * .055, .05, .05, 1500 + random() * 900, 700, 1); }); },
  motor(v) { this.sp(t => { ton(62 + random() * 9, t, .13, .10 * v, 'sawtooth', ut, 48); sus(t, .1, .05 * v, 900, 500, .8); }); },
  krasch() { this.sp(t => { sus(t, .7, .3, 1800, 180, .5, 'lowpass'); ton(90, t, .5, .2, 'sawtooth', ut, 30); }); },
  jama() { this.sp(t => { const o = ton(620, t, .34, .07, 'sawtooth', ut, 480); o.frequency.cancelScheduledValues(t); o.frequency.setValueAtTime(520, t); o.frequency.linearRampToValueAtTime(860, t + .12); o.frequency.linearRampToValueAtTime(560, t + .34); }); },
  pang() { this.sp(t => { bongo(t, 150, .42); bongo(t + .05, 105, .30); sus(t, .09, .13, 1500, 420, .8); ton(520, t + .03, .20, .07, 'triangle', ut, 150); marimba(60, t, .16); }); }, kluck() { this.sp(t => { sus(t, .07, .06, 1200, 500, 1.2); ton(420 + random() * 200, t, .06, .03, 'sine', ut, 780); }); },
  glid(v) { if (!A) return; if (!this.g) { const s = A.createBufferSource(), b = A.createBiquadFilter(); this.g = A.createGain(); s.buffer = brusB; s.loop = true; b.type = 'bandpass'; b.frequency.value = 700; b.Q.value = .8; this.g.gain.value = 0; s.connect(b).connect(this.g).connect(ut); s.start(); } this.g.gain.setTargetAtTime(v * .07, A.currentTime, .08); },
};
// webbläsaren släpper bara fram ljud efter ett tryck: väck det vid första trycket, men inte under paus
if (typeof addEventListener === 'function') for (const n of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, () => { if (A && !tystad && A.state !== 'running') A.resume?.(); }, true);
