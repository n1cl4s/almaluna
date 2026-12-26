// Kanter som ser växta ut och dimma som ligger lågt längs marken. Inspirerat av hur målade skogsspel tar bort varje rak kant.
//   kanter(): mossa, rötter och blad hänger över hyllornas och markens framkant. Bilden målas en gång, och allt är ett ritanrop per bana.
//   lagdimma(): ett tunt band som följer marken, bakom flickorna och ett svagare framför.
import * as T from 'three'; import { tid, slump } from './bygge.js';
const { sin, cos, PI, min, max, floor, ceil } = Math, W = 1024, H = 256;
/** f: [mörk, mellan, ljus, tråd]. Överkanten är tät, och nederkanten fransar sig i tofsar, rötter och små blad */
function kantbild(f, fro) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = slump(fro); g.lineCap = 'round';
  const varv = fn => { for (const q of [-W, 0, W]) { g.save(); g.translate(q, 0); fn(); g.restore(); } }, droppe = (x, y, b, l, v, farg) => varv(() => { g.save(); g.translate(x, y); g.rotate(v); g.fillStyle = farg; g.beginPath(); g.moveTo(-b, 0); g.quadraticCurveTo(-b * .9, l * .7, 0, l); g.quadraticCurveTo(b * .9, l * .7, b, 0); g.fill(); g.restore(); }), langd = x => .5 + .32 * sin(x / W * PI * 6 + fro) + .18 * sin(x / W * PI * 14 + 1.7);
  for (let i = 0; i < 26; i++) { const x = r() * W, l = 90 + 120 * r() * langd(x), b = (r() - .5) * 40; varv(() => { g.strokeStyle = f[3]; g.lineWidth = 2 + r() * 2.5; g.beginPath(); g.moveTo(x, 30); g.quadraticCurveTo(x + b, 30 + l * .5, x + b * .3, 30 + l); g.stroke(); }); if (i % 3 === 0) for (let k = 0; k < 5; k++) droppe(x + b * .5 + (k % 2 ? 5 : -5), 46 + l * k / 6, 4, 13, k % 2 ? -.9 : .9, f[1]); }
  for (const [n, f0, dy, L] of [[150, f[0], 34, 1], [170, f[1], 26, .70], [70, f[2], 20, .40]]) for (let i = 0; i < n; i++) { const x = (i + r()) / n * W; droppe(x, dy + r() * (f0 === f[2] ? 60 : 14), f0 === f[2] ? 2.5 + r() * 3 : 8 + r() * 9, (34 + 78 * langd(x) * (.55 + r() * .6)) * L, (r() - .5) * .5, f0); }
  g.fillStyle = f[1]; g.fillRect(0, 14, W, 22); for (let i = 0; i < 420; i++) { const x = r() * W, u = r(), ry = 3 + r() * 5, rx = 4 + r() * 8; const fg = r() < .04 ? f[2] : u < .7 ? f[1] : f[0]; varv(() => { g.fillStyle = fg; g.beginPath(); g.ellipse(x, 14 + u * 20, rx, ry, 0, 0, 6.3); g.fill(); }); }
  /* mörkare neråt, så att fransen försvinner in i skuggan under kanten */ g.globalCompositeOperation = 'source-atop'; const sk = g.createLinearGradient(0, 0, 0, H * .72); sk.addColorStop(0, '#02101a00'); sk.addColorStop(.25, '#02101a30'); sk.addColorStop(1, '#02101ad0'); g.fillStyle = sk; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** hyllor: [{ x0, x1, y, z }] · mark: { f, delar: [[x0, x1], ...], z } */
export function kanter(scen, { farger, fro = 3, hyllor = [], mark = null, glod = .03 }) {
  const P = [], U = [], N = [], C = [], I = [], rem = (xs, yf, z, h, upp, fas, k, v1 = 1) => { const o = P.length / 3; xs.forEach((x, i) => { const y = yf(x); P.push(x, y + upp, z, x, y + upp - h, z + .05); const u = x / (h * 4) + fas; U.push(u, v1, u, 0); N.push(0, .5, .87, 0, .5, .87); C.push(k, k, k, k, k, k); if (i) { const a = o + i * 2; I.push(a - 2, a - 1, a, a - 1, a + 1, a); } }); };
  const punkter = (a, b, s) => { const n = max(1, ceil((b - a) / s)); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); };
  hyllor.forEach((q, i) => { rem(punkter(q.x0 - .12, q.x1 + .12, 1.2), () => q.y, (q.z ?? .7) + (i % 3) * .004, .62, .10, /* kort framtill: flickornas huvuden ska synas när de står under */ i * .37, 1); rem(punkter(q.x0 - .05, q.x1 + .05, 1.2), () => q.y - .10, (q.z ?? .7) - 1.62, 1.9, 0, i * .61 + .3, .6); });
  if (mark) for (const [a, b] of mark.delar) rem(punkter(a, b, .7), mark.f, mark.z, 1.5, -.05, 0, .92, .90); // markens rand börjar nedanför bildens ojämna överkant: gräset täcker skarven
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I);
  const bild = kantbild(farger, fro), m = new T.MeshStandardMaterial({ map: bild, vertexColors: true, roughness: .95, side: T.DoubleSide, alphaTest: .45, alphaToCoverage: true, emissive: '#ffffff', emissiveMap: bild, emissiveIntensity: glod });
  m.onBeforeCompile = s => { s.uniforms.uT = tid.uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat gu = 1. - uv.y; transformed.x += gu * (.05 * sin(uT * 1.1 + position.x * .7) + .03 * sin(uT * 2.3 + position.x * 1.9)); transformed.z += gu * .04 * sin(uT * .9 + position.x * .5);'); };
  const o = new T.Mesh(g, m); o.receiveShadow = true; o.frustumCulled = false; scen.add(o); return o;
}
/** ton: { uniforms, kod, namn } om banan färgar om sina delar, som skogen gör */
export function lagdimma(scen, { x0, x1, mark, farg, lager = [[-1.7, 1.9, .42], [1.35, 1.0, .16]], ton = null, tunn = () => 1 }) {
  const c = new T.Color(farg), ut = []; for (const [z, h, a] of lager) {
    const P = [], U = [], K = [], I = [], n = ceil((x1 - x0) / 1.5); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = mark(x, z); P.push(x, y - .35, z, x, y - .35 + h, z); U.push(x, 0, x, 1); const k0 = tunn(x); K.push(k0, k0); if (i) { const k = i * 2; I.push(k - 2, k, k - 1, k - 1, k, k + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('tunn', new T.Float32BufferAttribute(K, 1)); g.setIndex(I);
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: T.DoubleSide, uniforms: { ...tid, ...ton?.uniforms, f: { value: c }, a: { value: a } }, vertexShader: 'attribute float tunn; varying float tu; varying vec2 u; void main(){ u = uv; tu = tunn; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 u; varying float tu; uniform float uT, a; uniform vec3 f; ${ton?.kod || ''} float h(vec2 p){ p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); } float b(vec2 p){ vec2 i = floor(p), q = fract(p); q = q*q*(3.-2.*q); return mix(mix(h(i), h(i+vec2(1,0)), q.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), q.x), q.y); }
        void main(){ vec2 p = vec2(u.x * .34 - uT * .10, u.y * 1.1 + uT * .03); float s = b(p) * .62 + b(p * 2.3 + 7.) * .38, topp = .35 + .60 * b(vec2(u.x * .17 + uT * .05, 3.)); float k = smoothstep(topp, topp * .15, u.y) * smoothstep(${(.33 / h).toFixed(2)}, ${(.95 / h).toFixed(2)}, u.y) * smoothstep(.12, .75, s) * tu; gl_FragColor = vec4(${ton ? `${ton.namn}(f)` : 'f'}, k * a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
    const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = z > 0 ? 3.5 : 2.6; scen.add(o); ut.push(o);
  } return ut;
}
