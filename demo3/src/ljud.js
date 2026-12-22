// Allt ljud räknas fram i webbläsaren: knäppta strängar, visselmelodi och mjuka effekter.
import { lasInstallningar, musikGain, effektGain } from './installningar.js';
let A, ut, mus, huvud, brusB, musikPa = true, sfxPa = true; try { const q = lasInstallningar(typeof localStorage !== 'undefined' ? localStorage : null); musikPa = q.musik; sfxPa = q.ljud; } catch {}
const plock = new Map(), f = n => 440 * 2 ** ((n - 69) / 12), { sin, PI, random, exp, floor, max, min } = Math;
const strang = n => { if (plock.has(n)) return plock.get(n); const sr = A.sampleRate, L = floor(sr * 1.3), b = A.createBuffer(1, L, sr), d = b.getChannelData(0), N = floor(sr / f(n)), r = new Float32Array(N); let q = 0; for (let i = 0; i < N; i++) { q += (random() * 2 - 1 - q) * .55; r[i] = q; } for (let i = 0, k = 0; i < L; i++) { const j = (k + 1) % N, v = r[k]; d[i] = v * min(1, (L - i) / 2000); r[k] = (v + r[j]) * .4975; k = j; } plock.set(n, b); return b; };
const spela = (b, t, v, till, rate = 1) => { const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; s.connect(g).connect(till); s.start(t); };
const ton = (fr, t, l, v, typ = 'sine', till = ut, fr2) => { const o = A.createOscillator(), g = A.createGain(); o.type = typ; o.frequency.setValueAtTime(fr, t); if (fr2) o.frequency.exponentialRampToValueAtTime(fr2, t + l); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + l); o.connect(g).connect(till); o.start(t); o.stop(t + l + .05); return o; };
const sus = (t, l, v, f1, f2, q = 1, typ = 'bandpass', till = ut) => { const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = brusB; s.loop = true; b.type = typ; b.Q.value = q; b.frequency.setValueAtTime(f1, t); b.frequency.exponentialRampToValueAtTime(f2, t + l); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + l * .15); g.gain.exponentialRampToValueAtTime(.0001, t + l); s.connect(b).connect(g).connect(till); s.start(t, random()); s.stop(t + l + .05); };
const ACK = [[48, 64, 67, 72], [43, 62, 67, 71], [45, 64, 69, 72], [41, 65, 69, 72], [48, 64, 67, 72], [43, 62, 67, 71], [41, 65, 69, 72], [43, 62, 65, 71]], TAKT = 60 / 108 * 4;
const MEL = [[0, 76, 1], [1, 79, .5], [1.5, 81, .5], [2, 79, 1.5], [4, 74, 1], [5, 79, 1], [6, 76, 1], [7, 74, 1], [8, 72, 1], [9, 76, .5], [9.5, 79, .5], [10, 81, 1.5], [12, 81, .5], [12.5, 79, .5], [13, 76, 1], [14, 77, 1], [15, 72, 1], [16, 76, 1], [17, 79, .5], [17.5, 81, .5], [18, 84, 1.5], [20, 83, .5], [20.5, 81, .5], [21, 79, 1], [22, 74, 1.5], [24, 77, .5], [24.5, 81, .5], [25, 79, 1], [26, 77, 1], [27, 76, 1], [28, 74, 1.5], [30, 71, .5], [30.5, 74, .5], [31, 79, 1]];
let nasta = 0, tk = 0, start = 0, ljudTema = '', energi = 0, malEnergi = 0, tkS = 0, TAKT_SK = 60 / 126 * 4;
const takt = t => { const a = ACK[tk % 8], b = TAKT / 4, v = tk >> 3; for (const [k, u] of [[0, .30], [1.5, .2], [2, .26], [3.5, .16]]) spela(strang(a[0] + (k === 2 ? 7 : 0) - 0), t + k * b, u * 1.2, mus, .5); for (let i = 0; i < 8; i++) { const sw = i % 2 ? .06 * b : 0, up = i % 2; if (i === 0 || i === 4 && v % 2 === 0) continue; [1, 2, 3].forEach((q, j) => spela(strang(a[up ? 4 - q : q]), t + i * b / 2 + sw + j * .014, up ? .075 : .10, mus)); } for (let i = 0; i < 8; i++) sus(t + i * b / 2 + (i % 2 ? .06 * b : 0), .05, i % 2 ? .020 : .011, 6500, 5000, 1.2, 'highpass', mus); if (v > 0 || tk >= 4) for (const i of [1, 3]) { ton(1500, t + i * b, .05, .020, 'triangle', mus, 900); }
  if (v % 3 !== 0) for (const [k, n, l] of MEL) if (l && floor(k / 4) === tk % 8) { const T0 = t + (k % 4) * b, o = ton(f(n), T0, l * b * 1.15, v % 3 === 1 ? .045 : .030, 'sine', mus), lf = A.createOscillator(), lg = A.createGain(); lf.frequency.value = 5.4; lg.gain.value = f(n) * .007; lf.connect(lg).connect(o.frequency); lf.start(T0 + .12); lf.stop(T0 + l * b * 1.2); ton(f(n) * 2, T0, l * b * .7, .007, 'sine', mus); if (v % 3 === 2) spela(strang(n - 12), T0, .10, mus); } tk++; };
// ---- Skolgårdens eget tema: soligt, busigt och med lager som tänds när man springer, hoppar och närmar sig klockan ----
const SKOLACK = [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65], [60, 64, 67, 72], [55, 59, 62, 67], [53, 57, 60, 65], [55, 59, 62, 67]];
const SKOLBAS = [36, 43, 45, 41, 36, 43, 41, 43];
const SKOLMEL = [
  [76, 0, 79, 84, 79, 0, 76, 79],
  [74, 0, 79, 83, 79, 0, 74, 79],
  [72, 0, 76, 81, 76, 0, 72, 76],
  [72, 0, 77, 81, 79, 0, 77, 72],
  [76, 79, 84, 0, 86, 84, 79, 0],
  [83, 79, 74, 79, 83, 86, 83, 0],
  [81, 0, 84, 0, 81, 79, 77, 72],
  [79, 0, 83, 0, 86, 83, 79, 0],
];
const taktSkola = t => {
  const bar = tkS % 8, slag = TAKT_SK / 8, ack = SKOLACK[bar], mel = SKOLMEL[bar], styrka = energi;
  // Varm bas och mjuk pad håller ihop harmonin.
  ton(f(SKOLBAS[bar]), t, TAKT_SK * .82, .105, 'triangle', mus);
  ton(f(SKOLBAS[bar] + 7), t + slag * 3, slag * 1.6, .042, 'sine', mus);
  for (const n of ack.slice(0, 3)) ton(f(n), t, TAKT_SK * .93, .014 + styrka * .008, 'sine', mus);
  // Ukuleleliknande plock: studsigt komp med accenter på ettor och treor.
  for (let i = 0; i < 8; i++) {
    const s = t + i * slag, stark = i % 2 === 0, snabb = i === 3 || i === 7;
    if (snabb) { spela(strang(ack[2]), s, .055, mus, 1); spela(strang(ack[1]), s + slag * .5, .05, mus, 1); continue; }
    const toner = stark ? ack : [ack[1], ack[2], ack[3]];
    toner.forEach((n, j) => spela(strang(n), s + j * .012, (stark ? .086 : .052) * (1 + styrka * .15), mus, 1));
  }
  // Glockenspel + mjuk visselmelodi: glad melodi som man kan nynna med i.
  mel.forEach((n, i) => { if (!n) return; const s = t + i * slag, l = slag * (i === 3 || i === 4 ? 1.45 : .82), v = i % 2 ? .035 : .046; ton(f(n), s, l, v, 'sine', mus); ton(f(n) * 2.01, s, l * .62, v * .23, 'triangle', mus); if (styrka > .78 && i % 2 === 0) ton(f(n + 12), s + slag * .5, slag * .5, .017, 'sine', mus); });
  // Mjuka handklapp, skallror och fotstamp tänds gradvis av fart, hopp och kombos.
  for (let i = 0; i < 8; i++) { const s = t + i * slag; sus(s, .032, .012 + styrka * .010, 7200, 5200, 1.3, 'highpass', mus); if (styrka > .58) sus(s + slag * .5, .025, .010 + styrka * .008, 8600, 6200, 1.4, 'highpass', mus); }
  if (styrka > .24) for (const i of [2, 6]) { const s = t + i * slag; sus(s, .055, .05 + styrka * .035, 1900, 720, .9, 'bandpass', mus); sus(s + .019, .038, .03 + styrka * .022, 2500, 1000, 1, 'bandpass', mus); ton(185, s, .055, .035, 'triangle', mus, 120); }
  if (styrka > .52) for (const i of [0, 4]) { ton(128, t + i * slag, .15, .12, 'sine', mus, 48); sus(t + i * slag, .06, .022, 380, 160, .8, 'lowpass', mus); }
  if (styrka > .74) for (const i of [1, 3, 5, 7]) ton(f(SKOLBAS[bar] + 12), t + i * slag, slag * .7, .048, 'triangle', mus);
  // Liten klocka markerar sista slaget innan nästa varv.
  if (bar === 7) { ton(1318.5, t + slag * 6, .45, .035, 'sine', mus); ton(1975.5, t + slag * 6.02, .35, .015, 'sine', mus); }
  tkS++;
};
export const ljud = {
  start() { if (A) { A.resume(); this.tillampa(); return; } A = new (window.AudioContext || window.webkitAudioContext)(); const k = A.createDynamicsCompressor(); huvud = A.createGain(); huvud.gain.value = 1; huvud.connect(k).connect(A.destination); ut = A.createGain(); ut.gain.value = 0; ut.connect(huvud); mus = A.createGain(); mus.gain.value = 0; mus.connect(huvud); const r = A.createDelay(.5), rg = A.createGain(), rf = A.createBiquadFilter(); r.delayTime.value = .19; rg.gain.value = .22; rf.frequency.value = 2600; mus.connect(r).connect(rf).connect(rg); rg.connect(huvud); rg.connect(r); brusB = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = brusB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1; nasta = start = A.currentTime + .15; this.tillampa(); },
  tick() { if (!A || !musikPa) return; if (nasta < A.currentTime - 1) nasta = A.currentTime + .1; energi += (malEnergi - energi) * .055; while (nasta < A.currentTime + .35) { if (ljudTema === 'skolgard') { taktSkola(nasta); nasta += TAKT_SK; } else { takt(nasta); nasta += TAKT; } } },
  tillampa() { if (!A) return; const t = A.currentTime; ut.gain.setTargetAtTime(effektGain({ ljud: sfxPa }), t, .035); mus.gain.setTargetAtTime(musikGain({ musik: musikPa }), t, .035); },
  stalIn({ musik, ljud: fx, tema } = {}) { if (typeof musik === 'boolean') musikPa = musik; if (typeof fx === 'boolean') sfxPa = fx; if (typeof tema === 'string') ljudTema = tema; this.tillampa(); return this.status(); },
  stamning(v) { malEnergi = Math.max(0, Math.min(1, Number(v) || 0)); },
  status() { return { musik: musikPa, ljud: sfxPa, tema: ljudTema, energi }; },
  vaxla() { const v = !(musikPa || sfxPa); musikPa = sfxPa = v; this.tillampa(); return v; }, tyst(v) { if (A) v ? A.suspend() : A.resume(); },
  sp(fn) { if (A && sfxPa && A.state === 'running') fn(A.currentTime + .001); },
  hopp(luna) { this.sp(t => { sus(t, .20, .10, 500, 1900, 1.4); ton(luna ? 300 : 380, t, .16, .06, 'triangle', ut, luna ? 560 : 720); }); },
  land(k, tra) { this.sp(t => { ton(tra ? 210 : 130, t, .12, .16 * k + .03, 'sine', ut, tra ? 110 : 60); sus(t, .10, .10 * k, tra ? 900 : 420, 240, .8); }); },
  steg(tra, v = 1) { this.sp(t => { sus(t, .05, (tra ? .05 : .042) * v, tra ? 820 + random() * 300 : 1700 + random() * 700, tra ? 420 : 900, 1.6); if (tra) ton(190 + random() * 30, t, .05, .035 * v, 'sine', ut, 130); }); },
  broms() { this.sp(t => sus(t, .20, .07, 1500, 700, 1.5)); },
  stjarna(n) { this.sp(t => { const s = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96], m = s[min(n, s.length - 1)]; ton(f(m), t, .35, .085, 'sine'); ton(f(m) * 2, t + .01, .25, .035, 'triangle'); ton(f(m) * 3.01, t, .10, .014); }); },
  apple() { this.sp(t => [72, 76, 79, 84, 88].forEach((n, i) => { ton(f(n), t + i * .07, .5, .085, 'triangle'); spela(strang(n), t + i * .07, .25, ut); })); },
  hage(i) { this.sp(t => { const n = [60, 62, 64, 65, 67, 69, 71, 72, 74][i]; spela(strang(n), t, .45, ut); ton(f(n + 12), t, .6, .06, 'sine'); }); },
  studs(k) { this.sp(t => { ton(150, t, .34, .20, 'sine', ut, 420 + 160 * k); ton(300, t, .22, .05, 'triangle', ut, 860); sus(t, .25, .06, 600, 2200, 1); }); },
  plask() { this.sp(t => { sus(t, .5, .28, 1600, 350, .7); [0, .07, .16, .24].forEach(d => ton(500 + random() * 500, t + d, .09, .05, 'sine', ut, 1300)); }); },
  byt() { this.sp(t => { ton(523, t, .09, .06, 'triangle'); ton(784, t + .07, .14, .06, 'triangle'); }); },
  klocka() { this.sp(t => { for (let i = 0; i < 5; i++) for (const [m, v, l] of [[1, .16, 1.9], [2.02, .09, 1.2], [2.76, .07, .9], [5.4, .04, .4]]) ton(620 * m, t + i * .42, l, v * (1 - i * .1)); [72, 76, 79, 84].forEach((n, i) => spela(strang(n), t + .5 + i * .12, .4, ut)); }); },
  jama() { this.sp(t => { const o = ton(620, t, .34, .07, 'sawtooth', ut, 480); o.frequency.cancelScheduledValues(t); o.frequency.setValueAtTime(520, t); o.frequency.linearRampToValueAtTime(860, t + .12); o.frequency.linearRampToValueAtTime(560, t + .34); }); },
  pang() { this.sp(t => { ton(120, t, .22, .22, 'sine', ut, 46); sus(t, .16, .15, 1400, 280, .8); ton(280, t, .12, .07, 'triangle', ut, 90); }); }, kluck() { this.sp(t => { sus(t, .07, .06, 1200, 500, 1.2); ton(420 + random() * 200, t, .06, .03, 'sine', ut, 780); }); },
  glid(v) { if (!A) return; if (!this.g) { const s = A.createBufferSource(), b = A.createBiquadFilter(); this.g = A.createGain(); s.buffer = brusB; s.loop = true; b.type = 'bandpass'; b.frequency.value = 700; b.Q.value = .8; this.g.gain.value = 0; s.connect(b).connect(this.g).connect(ut); s.start(); } this.g.gain.setTargetAtTime((sfxPa ? v : 0) * .07, A.currentTime, .08); },
  // Skolgårdens belöningsljud: klarblå glockenskalor för hopphage, studs och klockrusning.
  hopphageFull() { this.sp(t => { [72, 74, 76, 79, 81, 84, 86, 88, 91, 96].forEach((n, i) => { ton(f(n), t + i * .052, .34, .07, 'triangle', ut); ton(f(n) * 2, t + i * .052, .22, .025, 'sine', ut); }); sus(t, .42, .06, 6500, 3200, 1.1, 'highpass', ut); }); },
  studskedja(n) { this.sp(t => { const skala = [72, 76, 79, 84, 88, 91, 96, 100]; for (let i = 0; i < Math.min(4, n); i++) ton(f(skala[Math.min(skala.length - 1, i + n - 1)]), t + i * .045, .3, .065 - i * .008, 'triangle', ut); }); },
  klockpuls() { this.sp(t => { ton(1320, t, .55, .055, 'sine'); ton(1980, t + .012, .4, .024, 'sine'); ton(2640, t, .28, .010, 'triangle'); }); },
  rusning() { this.sp(t => { [60, 64, 67, 72, 76, 79, 84, 88].forEach((n, i) => { ton(f(n), t + i * .058, .38, .075, i % 2 ? 'triangle' : 'square', ut); ton(f(n) * 2, t + i * .058, .22, .022, 'sine', ut); }); sus(t, .5, .055, 900, 5200, 1.1, 'bandpass', ut); }); },
  grenGrepp() { this.sp(t => { ton(190, t, .11, .085, 'triangle', ut, 142); sus(t, .14, .045, 1500, 820, 1.1, 'bandpass', ut); ton(520, t + .04, .12, .032, 'sine', ut, 760); }); },
  treTopp() { this.sp(t => { [84, 88, 91, 96].forEach((n, i) => { ton(f(n), t + i * .07, .42, .065 - i * .006, 'sine', ut); ton(f(n) * 2, t + i * .07, .25, .022, 'triangle', ut); }); sus(t, .35, .035, 4200, 6800, 1.2, 'bandpass', ut); }); },
  treHopp() { this.sp(t => { sus(t, .28, .075, 650, 3200, 1.1, 'bandpass', ut); ton(280, t, .24, .065, 'triangle', ut, 690); ton(1120, t + .03, .18, .027, 'sine', ut, 1680); }); },
  treLand() { this.sp(t => { ton(118, t, .2, .19, 'sine', ut, 58); sus(t, .19, .095, 720, 260, .8, 'lowpass', ut); [76, 79, 84, 88].forEach((n, i) => ton(f(n), t + .045 + i * .038, .26, .04 - i * .006, 'triangle', ut)); }); },
};
