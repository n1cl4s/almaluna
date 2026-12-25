// Ruset: spelar man bra vaknar världen steg för steg, och till slut kommer några sekunder då allt öppnar sig. Finns på banor med rus: true.
// 1 fokus (bakgrunden tonas ner, nästa studs lyser), 2 musiken växer, 3 världen andas i takt, 4 ruset, och sedan en mjuk landning.
// Bilden görs i sista steget i film.js och rör bara bakgrunden: flickorna och det man studsar på är alltid skarpt och stilla.
// Inget blinkar: allt glider långsammare än en gång i sekunden. Lugna effekter (i pausen, eller telefonens inställning för mindre rörelse) tar bort vågorna och mönstren.
import * as T from 'three'; import { FX } from './kvalitet.js';
// Hur mycket av det som syns: ruset ska kännas i musiken och i ljuset, inte ta över bilden. SVAG gäller världen som andas, RUSIG själva ruset, SPARV ljusspåren efter flickorna
const SVAG = .22, RUSIG = .20, SPARV = .5, { min, max, sin, exp, PI } = Math, NYCKEL = 'alma3d-lugn', STEG = [.22, .48, .74, 1], TOPP = 9, LAND = 2.6, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Uniformerna som film.js läser. x: fokus, y: andning, z: rus. */
export const RUS = { uRus: { value: new T.Vector3() }, uRusP: { value: 0 }, uRusL: { value: 0 }, uRusF: { value: new T.Vector4(1, 1, 1, 0) }, uRusM: { value: new T.Vector2(1, 1) } };
// varje värld har sitt eget rus: [färg, hur mycket den tar över, hur mycket färgerna vrids, hur starka mönstren är]
const ART = { godis: ['#ffffff', 0, 1, 1], verk: ['#ffc46a', .62, .10, 0], drom: ['#6ad8ff', .55, .45, .55], sockervadd: ['#ff9ae0', .72, .16, .62], choklad: ['#ffb45a', .85, 0, .6], mard: ['#ff3a4a', .85, 0, .5] };
let lugn = (() => { try { const v = localStorage.getItem(NYCKEL); if (v !== null) return v === '1'; } catch { /* låst */ } return matchMedia('(prefers-reduced-motion: reduce)').matches; })();
RUS.uRusL.value = lugn ? 1 : 0;
export const arLugn = () => lugn, vaxlaLugn = () => { lugn = !lugn; RUS.uRusL.value = lugn ? 1 : 0; try { localStorage.setItem(NYCKEL, lugn ? '1' : '0'); } catch { /* låst */ } return lugn; };
const FARG = { alma: ['#4ac8ff', '#7affd8'], luna: ['#ff6ac8', '#ffc84a'] }, N = 34;
export function rus({ scen, ljud, P }) {
  let art = null; const u = RUS.uRus.value; let e = 0, topp = 0, land = 0, vila = 0, pa = false, fas = 0, slag = 0;
  // ljusspåren efter flickorna: band som bleknar bakåt och glider i färg
  const spar = {}; for (const vem of ['alma', 'luna']) { const g = new T.BufferGeometry(), I = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 6), 3)); g.setAttribute('k', new T.BufferAttribute(new Float32Array(N * 4), 2)); for (let i = 0; i < N - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(I); for (let i = 0; i < N; i++) for (const s of [0, 1]) g.attributes.k.setXY(i * 2 + s, i / (N - 1), s);
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { a: { value: 0 }, z: { value: 0 }, p: RUS.uRusP, c1: { value: new T.Color(FARG[vem][0]) }, c2: { value: new T.Color(FARG[vem][1]) } }, vertexShader: 'attribute vec2 k; varying vec2 q; void main(){ q = k; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 q; uniform float a, z, p; uniform vec3 c1, c2; void main(){ float b = 1. - abs(q.y * 2. - 1.); vec3 r = .5 + .5 * cos(6.2832 * (q.x * 1.1 - p * .10 + q.y * .25) + vec3(0., 2.1, 4.2)); vec3 c = mix(mix(c1, c2, q.x), r, z * .75); gl_FragColor = vec4(c * a * pow(1. - q.x, 1.5) * (.55 * b + 1.5 * smoothstep(.5, 1., b)) * smoothstep(0., .10, q.x), 1.); }' });
    const o = new T.Mesh(g, m); o.frustumCulled = false; o.visible = false; o.userData.lager = FX; o.layers.set(FX); o.renderOrder = 5; scen.add(o); spar[vem] = { o, g, m, H: [] }; }
  // skenet runt nästa studs
  const sken = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { a: { value: 0 }, z: { value: 0 }, p: RUS.uRusP }, vertexShader: 'varying vec2 q; void main(){ q = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 q; uniform float a, z, p; void main(){ float l = length(q); vec3 r = .5 + .5 * cos(6.2832 * (atan(q.y, q.x) / 6.2832 + p * .08) + vec3(0., 2.1, 4.2)); gl_FragColor = vec4(mix(vec3(1., .88, .55), r, z * .7) * a * (exp(-l * l * 5.) * .7 + .5 * smoothstep(.16, .0, abs(l - .62))) * smoothstep(1., .7, l), 1.); }' })); sken.frustumCulled = false; sken.visible = false; sken.userData.lager = FX; sken.layers.set(FX); sken.renderOrder = 4; scen.add(sken);
  const niva = () => topp > 0 ? 4 : STEG.filter(q => e >= q).length;
  return {
    get e() { return e; }, get topp() { return topp; }, get niva() { return niva(); }, satt(v, t = 0) { e = v; topp = t; },
    nolla() { e = topp = land = vila = 0; u.set(0, 0, 0); for (const q in spar) { spar[q].H.length = 0; spar[q].o.visible = false; } sken.visible = false; ljud.rus(0); },
    // en perfekt studs fyller på, mer ju längre kombon är
    perfekt(n) { if (!pa || topp > 0) return; vila = 0; e = min(1, e + (land > 0 ? .03 : .075 + min(n, 10) * .006)); if (e >= 1) { topp = TOPP; ljud.virvel(); return true; } },
    // en träff eller ett fall tar ett steg, aldrig allt
    traff() { if (!pa) return; if (topp > 0) { topp = 0; land = LAND; e = STEG[1]; } else { const i = niva(); e = i > 1 ? STEG[i - 2] : 0; } },
    steg(dt, { pa: p, art: ny, spelar, pos, FL, borta, sikte }) {
      if (ny !== art) { art = ny; const [f, k, v, m] = ART[ny] || ART.godis, c = new T.Color(f); RUS.uRusF.value.set(c.r, c.g, c.b, k); RUS.uRusM.value.set(v, m); }
      pa = p; if (!pa && u.x + u.y + u.z < .002) { if (u.x) this.nolla(); return; } vila += dt;
      if (!pa) { e = topp = 0; } else if (spelar && topp > 0) { topp -= dt; if (topp <= 0) { topp = 0; land = LAND; e = STEG[1]; } } else if (spelar && vila > 4) e = max(0, e - dt * .035); land = max(0, land - dt);
      const z = topp > 0 ? 1 : 0, mj = (a, b, k) => a + (b - a) * (1 - exp(-k * dt)); u.x = mj(u.x, (z ? 1 : ss(.10, STEG[1], e)) * .6, 1.6); u.y = mj(u.y, z ? lugn ? 0 : SVAG : (lugn ? 0 : SVAG) * ss(STEG[1], .95, e), 1.4); u.z = mj(u.z, z * (lugn ? 0 : RUSIG), z ? 1.5 : 1.0);
      // fasen följer takten, men mjukt: ett varv på åtta slag
      if (pos !== undefined) { const d = pos - slag; slag = pos; if (d > 0 && d < 1) fas += d; else fas += dt * 2; } else fas += dt * 2; RUS.uRusP.value = fas;
      ljud.rus(spelar ? topp > 0 ? 4 : niva() : 0);
      for (const vem in spar) { const s = spar[vem], f = FL[vem].pos, a = borta[vem] ? 0 : SPARV * (z ? 1 : ss(STEG[0], .95, e) * .7) * (lugn ? 0 : 1); s.o.visible = a > .02; if (!s.o.visible) { s.H.length = 0; continue; } const y = f.y + .85, h = s.H[0]; if (h && Math.hypot(f.x - h[0], y - h[1]) > 4) s.H.length = 0; if (!h || Math.hypot(f.x - h[0], y - h[1]) > .16) { s.H.unshift([f.x, y]); if (s.H.length > N) s.H.pop(); } const A = s.g.attributes.position; for (let i = 0; i < N; i++) { const q = i ? s.H[min(i, s.H.length) - 1] : [f.x, y], w = (.36 + .12 * sin(i * .45 - fas * PI * .5)) * (1 - i / N * .55) * (.7 + .5 * u.z), v = s.H[min(i + 1, s.H.length - 1)] || q, k = Math.hypot(q[0] - v[0], q[1] - v[1]) || 1, nx = -(q[1] - v[1]) / k * w, ny = (q[0] - v[0]) / k * w || w; A.setXYZ(i * 2, q[0] - nx, q[1] - ny, -.34); A.setXYZ(i * 2 + 1, q[0] + nx, q[1] + ny, -.34); } A.needsUpdate = true; s.m.uniforms.a.value = a; s.m.uniforms.z.value = u.z; }
      const n = spelar && sikte && sikte.n.typ !== 'mal' ? sikte.n : null, m = sken.material.uniforms; m.a.value = mj(m.a.value, n ? u.x * .55 + u.z * .25 : 0, n ? 7 : 5); m.z.value = u.z; sken.visible = m.a.value > .01; if (n) sken.position.set(n.p?.cx ?? n.x, (n.p?.yAt?.(n.x) ?? n.y) - .15, -.9); sken.scale.setScalar(5.2 + .5 * sin(fas * PI));
    },
    // kameran drar sig sakta utåt och gungar lite
    kamera: () => ({ d: u.y * .5 + u.z * 1.3, rull: lugn ? 0 : (u.y * .006 + u.z * .014) * sin(fas * PI * .25) }),
  };
}
/** Koden som film.js lägger in i sista steget. */
export const RUSKOD = `uniform vec3 uRus; uniform float uRusP, uRusL; uniform vec4 uRusF; uniform vec2 uRusM; uniform sampler2D tD; uniform vec2 nf; vec2 uq; float rz(vec2 q){ float d = texture2D(tD, q).x; return nf.x * nf.y / (nf.y - d * (nf.y - nf.x)); }
  vec3 vrid(vec3 c, float a){ const vec3 k = vec3(.57735); float s = sin(a), g = cos(a); return max(vec3(0.), c * g + cross(k, c) * s + k * dot(k, c) * (1. - g)); }
  // bakgrunden böljar. Hamnar man på något i spelplanet används den vanliga bilden, så att inget där flyttar sig
  float bak(float z){ return smoothstep(fok + 4., fok + 14., z); }
  vec2 bolja(vec2 q, out float b){ b = bak(rz(q)); float s = (uRus.y * .45 + uRus.z) * (1. - uRusL) * b; if (s < .002) return q; float p = uRusP * .7854; vec2 r = q + s * vec2(.0085 * sin(q.y * 13. + p) + .004 * sin(q.y * 29. - p * 1.4), .0105 * sin(q.x * 9. - p) + .004 * sin(q.x * 21. + p * 1.2)); r = clamp(r, .001, .999); return bak(rz(r)) < .5 ? q : r; }
  vec3 rusfarg(vec3 c, vec2 q, float b){ float z = rz(q), l = dot(c, vec3(.2126, .7152, .0722)), p = uRusP * .7854; float f = uRus.x * (1. - uRus.y) * b; c = mix(c, mix(vec3(l), c, .55) * .80, f * .75);
    float v = (uRus.y * .55 + uRus.z * 1.25) * b; if (v > .002) { float a = v * (.9 * sin(p * .5 + q.x * 2.2 + z * .015) + .5 * sin(p * .35 - q.y * 3.)); c = vrid(c, a * uRusM.x * mix(1., .55, uRusL)); c = mix(c, (c * .55 + dot(c, vec3(.2126, .7152, .0722)) * .75) * uRusF.rgb * 1.65, uRusF.a * min(1., v * .8)); l = dot(c, vec3(.2126, .7152, .0722)); c = max(vec3(0.), mix(vec3(l), c, 1. + .45 * v)); }
    float h = uRus.z * smoothstep(fok + 22., fok + 46., z); if (h > .002) { vec2 m = (q - vec2(.5, .60)) * vec2(asp, 1.); float r = length(m) + 1e-3, a = atan(m.y, m.x), lr = log(r) * 2.2; float n1 = cos(a * 8. + 1.6 * sin(lr * 1.5 - p) + p * .35), n2 = cos(a * 16. - lr * 5. + p * .5), rg = cos(lr * 6. - p * 1.6 + 1.2 * n1); float mo = smoothstep(-.25, .95, n1 * .45 + rg * .55) ; float li = smoothstep(.22, .0, abs(rg + .35 * n2)) * .8 + smoothstep(.14, .0, abs(n1 - .15)) * .35; vec3 k1 = .5 + .5 * cos(6.2832 * (lr * .16 + mo * .30 - p * .08) + vec3(.2, 2.3, 4.4)); k1 = mix(k1, uRusF.rgb * (.35 + .65 * k1.g), uRusF.a); vec3 k = k1 * (.28 + .75 * mo) + (.6 + .4 * k1) * li * .38; float st = h * uRusM.y * mix(.80, .30, uRusL) * smoothstep(.03, .22, r); c = mix(c, k, st * .78) + k * st * .05; }
    return c * (1. - (.24 * uRus.z + .06 * uRus.y) * b); }`;
