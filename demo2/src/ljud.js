// Små ljud gjorda direkt i webbläsaren (inga ljudfiler).
let A = null;
export function startaLjud() { if (!A) { try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (A && A.state === 'suspended') A.resume(); }
function ton(f, t, typ = 'sine', vol = .15, slut = f, start = 0) {
  if (!A) return; const o = A.createOscillator(), g = A.createGain(), n = A.currentTime + start;
  o.type = typ; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(Math.max(30, slut), n + t);
  g.gain.setValueAtTime(vol, n); g.gain.exponentialRampToValueAtTime(.001, n + t); o.connect(g).connect(A.destination); o.start(n); o.stop(n + t + .02);
}
const L = {
  hopp: () => ton(380, .16, 'square', .05, 720),
  land: () => ton(140, .08, 'sine', .12, 60),
  stj: () => { ton(1200, .08, 'sine', .08); ton(1800, .12, 'sine', .07, 1800, .05); },
  stor: () => [660, 880, 1320].forEach((f, i) => ton(f, .2, 'triangle', .1, f, i * .07)),
  mjau: () => ton(700, .35, 'sawtooth', .05, 420),
  aj: () => ton(300, .25, 'square', .07, 90),
  fall: () => ton(500, .5, 'triangle', .1, 80),
  puff: () => ton(220, .14, 'triangle', .12, 600),
  byt: () => { ton(500, .1, 'sine', .1, 900); ton(900, .1, 'sine', .08, 500, .08); },
  nej: () => ton(160, .15, 'square', .05, 120),
  syster: () => [520, 660, 780, 1040].forEach((f, i) => ton(f, .18, 'sine', .1, f, i * .06)),
  lykta: () => ton(440, .4, 'triangle', .1, 880),
  dorr: () => ton(300, .4, 'sine', .12, 900),
  klocka: () => [0, .35, .7].forEach(s => { ton(880, 1.2, 'sine', .15, 870, s); ton(1760, .8, 'sine', .06, 1750, s); }),
};
export function ljud(n) { try { L[n] && L[n](); } catch (e) { } }
