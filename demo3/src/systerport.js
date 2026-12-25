// Systerporten: en ridå av ljus som bara släpper igenom den ena systern. Blå med A för Alma, rosa med L för Luna, samma färger som i energimätaren.
// Fel syster knuffas vänligt tillbaka och bytknappen pulserar. Är systern borta släpper den igenom den som är kvar.
// portar(scen, bana, [[x, 'luna'], [x, 'alma', { luft: 1 }]]): luft = den hänger mellan två studsar
import * as T from 'three'; import { Bygg, laga, sakMaterial, tid, GLSL } from './bygge.js';
const { sin, cos, PI, abs, min, max, exp } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), FARG = { alma: ['#2f9aff', '#bfe4ff'], luna: ['#ff4f9e', '#ffd0e6'] }, BRED = .46;
let bild = {}; const marke = vem => bild[vem] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fill(); g.fillStyle = FARG[vem][0]; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '900 150px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(vem === 'alma' ? 'A' : 'L', 128, 138); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();

export function portar(scen, b, lista, stil = {}) {
  const sm = sakMaterial(), [f1, f2] = stil.farg || ['#fff4ea', '#ffd25a'];
  const L = lista.map(([x, vem, o = {}], i) => {
    const y0 = o.y ?? (o.luft ? -2.5 : b.mark(x)), g = new T.Group(), H = o.h || (o.luft ? 17 : 13), yM = o.m ?? 2.5, un = { uK: { value: 1 }, uR: { value: 0 }, uF: { value: new T.Color(FARG[vem][0]) }, uG: { value: new T.Color(FARG[vem][1]) }, uT: tid.uT, uH: { value: H } }; g.position.set(x, y0, 0); scen.add(g);
    // ridån: strimmor som stiger. uK 1 = stängd, 0 = öppen (den dras isär från mitten), uR = krusning när någon stöter emot
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: T.DoubleSide, uniforms: un, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 u; uniform float uT, uK, uR, uH; uniform vec3 uF, uG; ${GLSL} void main(){ float X = (u.x - .5) * 2., y = u.y * uH; X += uR * .22 * sin(y * 3.2 - uT * 14.) ; float oppen = 1. - uK, a = abs(X); float s = brus(vec2(X * 5., y * .75 - uT * 1.5)), s2 = brus(vec2(X * 11. + 4., y * 1.6 - uT * 2.6)); float kant = smoothstep(1., .72, a), hal = smoothstep(oppen * .95 - .12, oppen * .95 + .10, a); float rand = exp(-abs(a - .84) * 16.); vec3 c = mix(uF, uG, clamp(.12 + .55 * s * s2 * 1.8 + rand * .7, 0., 1.)); float al = kant * (hal * (.62 + .30 * s) + .06) + rand * .8 * kant; al *= smoothstep(0., .5, y) * smoothstep(uH, uH * .55, y); gl_FragColor = vec4(c * (1.05 + .35 * rand), clamp(al, 0., .94));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
    const r = new T.Mesh(new T.PlaneGeometry(1.7, H).translate(0, H / 2, 0), m); r.position.z = .55; r.renderOrder = 4; r.frustumCulled = false; g.add(r);
    const M = new T.Mesh(new T.CircleGeometry(.62, 40), new T.MeshBasicMaterial({ map: marke(vem), transparent: true, fog: false })); M.position.set(0, yM + (o.luft ? 2.5 : 0), 1.1); M.renderOrder = 5; g.add(M);
    if (!o.luft) { const B = new Bygg(3100 + i); for (const z of [-1.25, 1.25]) { B.ror(.34, .46, .42, f1, 4, laga(0, .18, z), 22).lagg(new T.TorusGeometry(.36, .07, 8, 26).rotateX(PI / 2), f2, 4, laga(0, .40, z)).klot(.22, FARG[vem][0], 4, laga(0, .56, z), 2); } const o2 = new T.Mesh(B.geo(), sm); o2.castShadow = o2.receiveShadow = true; g.add(o2); }
    return { x, vem, g, M, un, k: 1, r: 0, klar: 0, y0, luft: !!o.luft, vand: !!o.vand };
  });
  const { steg, ater } = b, knapp = () => document.getElementById('bb'); let puls = 0; b.portar = L;
  b.ater = (...a) => { for (const p of L) { p.klar = 0; p.r = 0; } return ater?.apply(b, a); };
  b.steg = (dt, t, P, q) => { steg?.call(b, dt, t, P, q);
    if (puls > 0 && (puls -= dt) <= 0) knapp()?.classList.remove('puls');
    for (const p of L) { p.g.visible = abs(p.x - q.kx) < 32; if (!p.g.visible) continue; const fri = p.klar || q.ensam || P.vem === p.vem, d = P.x - p.x, spelar = q.spelar && P.dod <= 0 && !P.styr && !P.fangad;
      if (spelar && !p.klar) {
        if (fri) { if (d > -.2 && d < 1.2) { p.klar = 1; q.poang(100); q.ljud.port(true, p.vem === 'luna'); q.P.ring(p.x, P.y + .9, FARG[p.vem][0], .5, 8); q.P.gnistor(p.x, P.y + .9, 18, FARG[p.vem][1], 5); } }
        else if (d > -BRED && d < 1.2) { P.x = p.x - BRED - .02; P.vx = -4.6; P.sikte = null; if (P.mark) { P.vy = 4.2; P.mark = false; P.p = null; P.hoppat = false; P.kant = 0; } p.r = 1; puls = 1.6; knapp()?.classList.add('puls'); q.ljud.port(false); q.skak(.10); q.P.gnistor(p.x - .4, P.y + .9, 10, FARG[p.vem][0], 3.5); }
      } else if (P.styr && d > 0) p.klar = 1;
      p.k += ((p.klar ? -.15 : fri ? .30 : 1) - p.k) * (1 - exp(-9 * dt)); p.r *= exp(-3.2 * dt); p.un.uK.value = clamp(p.k); p.un.uR.value = p.r; const s = (p.klar ? max(0, (p.k + .15) / 1.15) : 1) * (1 + .05 * sin(t * 2.2 + p.x) + .25 * p.r); p.M.scale.set(s, s * (p.vand ? -1 : 1), 1); p.M.visible = s > .03; p.M.material.opacity = fri ? .8 : 1; if (p.luft) p.M.position.y = 6.7 + .15 * sin(t * 1.6 + p.x); } };
  return b;
}
