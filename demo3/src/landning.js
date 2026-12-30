// Vad man landar på: varje underlag har sitt eget ljud och sitt eget stänk. Trä knackar och ger flisor, mossa är mjuk och släpper löv, sten smäller och ger grus, vatten plaskar.
// Godisvärlden och molnen har två till, socker som krasar och vadd som pyser, och staden har plåt.
const { max, min, sin, cos, PI, round } = Math, R = Math.random;
// per bana: [marken, det man står på i luften, det som heter 'sten' på banan]
const BANA = { skolgard: ['asfalt', 'tra', 'asfalt'], skatepark: ['sten', 'tra', 'sten'], planen: ['mossa', 'tra', 'sten'], emporia: ['sten', 'tra', 'sten'], cykel: ['sten', 'plat', 'sten'], xzone: ['tra', 'tra', 'tra'],
  godis: ['socker', 'socker', 'socker'], choklad: ['sten', 'plat', 'tra'], glass: ['socker', 'socker', 'socker'], glassmalt: ['tra', 'tra', 'vadd'], sockervadd: ['vadd', 'vadd', 'vadd'], bakverk: ['tra', 'vadd', 'vadd'], orkester: ['tra', 'tra', 'tra'],
  lysskog: ['mossa', 'tra', 'tra'], mansjo: ['mossa', 'mossa', 'sten'], mansjois: ['sten', 'sten', 'sten'], klockgrotta: ['sten', 'sten', 'sten'], molnriket: ['vadd', 'vadd', 'vadd'], svamptrippen: ['mossa', 'mossa', 'mossa'], dimdjungel: ['mossa', 'mossa', 'sten'], ljustrad: ['mossa', 'tra', 'tra'], konsert: ['tra', 'tra', 'tra'],
  skuggstaden: ['sten', 'plat', 'sten'], morkskogen: ['mossa', 'tra', 'tra'], nojesfaltet: ['tra', 'tra', 'tra'], nattemporia: ['sten', 'plat', 'sten'], fallet: ['tra', 'vadd', 'tra'], skuggslottet: ['sten', 'sten', 'sten'], verkligheten: ['plat', 'plat', 'plat'], hemresan: ['mossa', 'tra', 'sten'] };
/** Underlaget där hon står. asfalt(x) säger om skolgårdens mark är hård eller gräs. */
export const underlag = (id, s, hard) => { if (s.vatten && !s.p) return 'vatten'; const b = BANA[id] || ['sten', 'tra', 'sten'], u = s.p ? s.p.typ === 'sten' ? b[2] : s.p.typ === 'gunga' && b[1] === 'sten' ? 'tra' : b[1] : b[0]; return u === 'asfalt' ? s.p || !hard || hard(s.x) ? 'sten' : 'mossa' : u; };
const DAMM = { tra: '#d9b98a', mossa: '#8fae5a', sten: '#c9c4bc', vatten: '#d8f6ff', socker: '#ffffff', vadd: '#fff2f8', plat: '#c8d0dc' };
export const dammFarg = u => DAMM[u] || '#d9c79c';
/** Stänket. k är 0..1, hur hårt hon landar. lov är banans egna lövfärger. */
export function stank(P, u, x, y, k, lov) {
  const n = a => round(a * (.35 + .65 * k)), at = (i, m) => (i % 2 ? 1 : -1) * (.4 + R()) * m;
  if (u === 'tra') { P.damm(x, y, n(6), .35 + .35 * k, DAMM.tra); for (let i = 0; i < n(7); i++) P.ny({ x: x + at(i, .15), y: y + .06, z: .3 + R() * .3, vx: at(i, 2.4), vy: 1.8 + R() * 2.6 * (.5 + k), g: 15, dr: .6, s: .07 + R() * .06, k: 5, rot: R() * 6, vr: at(i, 12), a: 1, T: .55, f: ['#b98a52', '#8a5f34', '#dcb47c'][i % 3] }); }
  else if (u === 'mossa') { P.damm(x, y, n(4), .28 + .25 * k, DAMM.mossa); const L = lov?.length ? lov : ['#8fae5a', '#6f9a3c', '#b8c86a']; for (let i = 0; i < n(9); i++) P.ny({ x: x + at(i, .2), y: y + .08, z: .2 + R() * .5, vx: at(i, 1.5), vy: 1.2 + R() * 2 * (.5 + k), g: 3.4, dr: 2.2, s: .08 + R() * .08, k: 2, rot: R() * 6, vr: at(i, 5), a: .95, T: 1 + R() * .5, f: L[i % L.length] }); }
  else if (u === 'sten') { P.damm(x, y, n(7), .45 + .45 * k, DAMM.sten); for (let i = 0; i < n(6); i++) P.ny({ x: x + at(i, .15), y: y + .05, z: .3, vx: at(i, 3), vy: 1.4 + R() * 2.6 * (.4 + k), g: 20, dr: .3, s: .035 + R() * .035, k: 4, a: 1, T: .42, f: i % 2 ? '#8d8a86' : '#b8b4ae' }); }
  else if (u === 'vatten') { for (let i = 0; i < n(16); i++) { const a = PI * (.18 + R() * .64), w = 2 + R() * 3.4 * (.5 + k); P.ny({ x: x + at(i, .2), y: y + .05, z: .2 + R() * .5, vx: cos(a) * w, vy: sin(a) * w, g: 16, s: .05 + R() * .08, k: 4, T: .6, f: i % 2 ? '#c8f4f7' : '#8fe0ea' }); } P.ring(x, y + .06, '#d8fbff', .35, 4.5); }
  else if (u === 'socker') { P.damm(x, y, n(4), .3 + .3 * k, '#fff4fa'); for (let i = 0; i < n(9); i++) P.ny({ x: x + at(i, .15), y: y + .06, z: .3, vx: at(i, 2.4), vy: 1.6 + R() * 2.4 * (.5 + k), g: 14, dr: .6, s: .10 + R() * .08, vs: -.1, k: 1, a: 1, T: .5, f: ['#ffffff', '#ffd8ec', '#fff3c4'][i % 3] }); }
  else if (u === 'vadd') { for (let i = 0; i < n(9); i++) P.ny({ x: x + at(i, .2), y: y + .05, z: .1 + R() * .6, vx: at(i, 1.7), vy: .3 + R() * .8, dr: 3, s: .22 + R() * .2, vs: .5, a: .55, T: .6 + R() * .3, f: DAMM.vadd }); }
  else { P.damm(x, y, n(4), .3 + .3 * k, DAMM.plat); for (let i = 0; i < n(6); i++) P.ny({ x, y: y + .05, z: .3, vx: at(i, 3.4), vy: 1.6 + R() * 2.4, g: 13, dr: .5, s: .10, vs: -.1, k: 1, a: 1, T: .35, f: i % 2 ? '#ffe9a8' : '#ffffff' }); }
}
