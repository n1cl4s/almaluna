// Ljusföljeslagaren: ett litet varmvitt nattglim som svävar snett bakom den man spelar i alla drömbanor. Den visar vägen till de gömda glimmarna och flyger sedan tillbaka.
// Den kommer aldrig närmare någon av tjejerna än NARA, och dess glöd ligger bakom dem, så att inget lyser över figurerna.
import { auraKant } from './figurmaterial.js'; import * as T from 'three'; import { Bygg, laga } from './bygge.js'; import { FX } from './kvalitet.js';
const { sin, cos, PI, hypot, max, min, exp } = Math, FARG = '#fff2d0', NARA = 1.2, BAK = 1.4, UPP = 2.25, HEMLIG = 8.5, FART = 4, IGEN = 12;
export function foljeslagare({ scen }) {
  const g = new T.Group(), sm = new T.MeshStandardMaterial({ vertexColors: true, roughness: .7, emissive: '#8a7650', emissiveIntensity: 1 }), B = new Bygg(931), a = new Bygg(932); // samma form som i gomda.js
  B.lagg(new T.SphereGeometry(.27, 22, 16).scale(1.05, 1, .95), FARG, 0, laga(0, .27, 0)).lagg(new T.SphereGeometry(.17, 14, 10).scale(1, .8, .5), '#ffffff', 0, laga(0, .20, .16)); for (const q of [-1, 1]) { B.lagg(new T.SphereGeometry(.15, 12, 8).scale(1.2, .5, .22), '#ffd890', 0, laga(q * .33, .30, -.04, 0, 0, q * .55)); B.lagg(new T.SphereGeometry(.13, 12, 8).scale(1.15, .20, .55), '#4fc47a', 0, laga(q * .14, .66, 0, 0, 0, q * .45)); a.klot(.045, '#1a1a34', 0, laga(q * .10, .32, .245), 1).klot(.016, '#ffffff', 12, laga(q * .10 + .015, .335, .285), 1); } B.mellan([0, .48, 0], [.02, .62, 0], .025, .02, '#2f9a5a', 0, 6).mellan([.02, .62, 0], [.05, .78, .02], .018, .014, '#2f9a5a', 0, 6); B.klot(.075, '#fffbe0', 12, laga(.05, .82, .02), 1);
  g.add(new T.Mesh(B.geo(), sm), new T.Mesh(a.geo(), sm)); g.scale.setScalar(.62); g.visible = false; scen.add(g);
  const gl = new T.Mesh(new T.PlaneGeometry(3, 3), new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color(FARG) }, a: { value: .5 } }, vertexShader: 'varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; uniform vec3 c; uniform float a; void main(){ float l = length(u); if (l > 1.) discard; float k = 1. - l; gl_FragColor = vec4(c * k * k * a, 1.); }' })); gl.renderOrder = 2.9; gl.userData.lager = FX; gl.layers.set(FX); gl.visible = false; scen.add(gl);
  const F = { x: 0, y: 0, vx: 0, vy: 0, lage: 'folj', q: null, v: 0, T: 0, narmast: 9, besok: 0 }; let pa = false, lampa = null, visad = new Map();
  const undan = p => { const dx = F.x - p.x, dy = F.y - p.y - .9, d = hypot(dx, dy); if (d >= NARA) return; const k = d < .01 ? 0 : NARA / d; F.x = p.x + (k ? dx * k : 0); F.y = p.y + .9 + (k ? dy * k : NARA); };
  const vid = S => { F.x = S.x - S.dir * BAK; F.y = S.y + UPP; F.vx = F.vy = 0; F.lage = 'folj'; F.q = null; };
  return { F, get pa() { return pa; }, get g() { return g; },
    bana(finns, b) { pa = finns; F.lage = 'folj'; F.q = null; F.x = 1e6; visad = new Map(); lampa = b?.lampa ? b.lampa(0, 0, 2.2, FARG, .7) : null; g.visible = gl.visible = pa; },
    steg(dt, t, { S, folj, bana, syns, kombo }) {
      if (!pa) return; g.visible = gl.visible = syns; if (lampa) lampa.mal = syns ? .7 : 0; if (!syns || dt <= 0) return;
      if (hypot(F.x - S.x, F.y - S.y) > 24) vid(S);
      const slinga = .3 * sin(t * PI * .8), k = 4; let mx = S.x - S.dir * BAK + slinga * .6, my = S.y + UPP + slinga;
      // hittar den något gömt i närheten flyger den dit, cirklar ett varv och kommer tillbaka
      if (F.lage === 'folj' && !kombo && bana.gomda) { const q = bana.gomda.nara(S, HEMLIG); if (q && t - (visad.get(q) ?? -99) > IGEN) { F.lage = 'dit'; F.q = q; F.T = 0; visad.set(q, t); } }
      if (F.q && (kombo || F.q.fri || hypot(F.q.x - S.x, F.q.y - S.y) > 14)) { F.lage = 'hem'; F.q = null; }
      F.T += dt;
      if (F.lage === 'dit') { const dx = F.q.x - F.x, dy = F.q.y + 1.1 - F.y, d = hypot(dx, dy), s = min(FART * dt, d); if (d > .01) { F.vx = dx / d * FART; F.vy = dy / d * FART; F.x += dx / d * s; F.y += dy / d * s; } if (d < .9) { F.lage = 'runt'; F.v = Math.atan2(F.y - F.q.y - .4, F.x - F.q.x); F.T = 0; F.besok++; } }
      else if (F.lage === 'runt') { const v = F.v + F.T / 1.5 * PI * 2, K = 1 - exp(-9 * dt); F.x += (F.q.x + cos(v) * .95 - F.x) * K; F.y += (F.q.y + .4 + sin(v) * .8 - F.y) * K; F.vx = F.vy = 0; if (F.T > 1.5) { F.lage = 'hem'; F.q = null; } }
      else { const hem = F.lage === 'hem' ? 2.2 : 1, c = 2 * Math.sqrt(k * hem); /* fjädern räknas mot hennes fart, annars halkar den efter när hon springer */ F.vx += ((mx - F.x) * k * hem - (F.vx - S.vx) * c) * dt; F.vy += ((my - F.y) * k * hem - (F.vy - S.vy * .6) * c) * dt; F.x += F.vx * dt; F.y += F.vy * dt; if (F.lage === 'hem' && hypot(mx - F.x, my - F.y) < 1) F.lage = 'folj'; }
      for (let i = 0; i < 3; i++) { undan(S); if (folj) undan(folj); }
      F.narmast = min(hypot(F.x - S.x, F.y - S.y - .9), folj ? hypot(F.x - folj.x, F.y - folj.y - .9) : 9);
      g.position.set(F.x, F.y - .2, -.5); g.rotation.y = .5 * max(-1, min(1, F.vx * .2)); g.rotation.z = -.05 * max(-3, min(3, F.vx - S.vx * .7)); gl.position.set(F.x, F.y, -.75); { const m = auraKant.pa ? .6 : 1; /* där flickorna lyser ska de vara ljusast */ gl.scale.setScalar(m); gl.material.uniforms.a.value = (.5 + .05 * sin(t * 1.7)) * m; } if (lampa) { lampa.x = F.x; lampa.y = F.y; }
    } };
}
