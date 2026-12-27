// Ljusauran, inspirerad av Ori: flickorna lyser. En ljuskant på dem själva (figurmaterial.js), ett sken som följer deras form,
// en mjuk gloria med ansiktet fritt, ljus på världen runt dem (lagg) och prickar som lossnar när de springer.
import * as T from 'three'; import { FX, K as NIVA } from './kvalitet.js'; import { auraKant } from './figurmaterial.js';
const { max, min, sin, cos, PI, exp, random, hypot } = Math, mjuk = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt)), mix = (a, b, t) => a + (b - a) * t, clamp = v => max(0, min(1, v));
// per bana: [ljus på världen, dess styrka, färg på flickornas sken, kanten, glorian]. Provas på en bana i taget: lägg till en rad här så är den på
export const AURA = { lysskog: ['#6fe2ff', 2.6, '#58d4ff', .62, .34] };
const GULD = new T.Color('#ffe0a0'), R0 = 4.5, R1 = 6.5, G0 = 1.3, G1 = 1.8, ANTAL = 60;
const un = { uAuP: { value: new T.Vector4(0, -99, 0, R0) }, uAuF: { value: new T.Vector3() }, uAuM: { value: 0 } };
// Läggs sist i ljusberäkningen. Allt utanför ljuset är lite mörkare, så att det syns. Räknas i kamerans mått, för de finns redan i alla material
T.ShaderChunk.lights_fragment_end += `
#ifdef AURA
{ vec3 auL = (viewMatrix * vec4(uAuP.xyz, 1.)).xyz + vViewPosition; float auD = length(auL), auK = 1. - smoothstep(0., uAuP.w, auD); auK = pow(auK, 1.6); float auM = 1. - uAuM * (1. - auK);
  reflectedLight.directDiffuse *= auM; reflectedLight.indirectDiffuse *= auM; reflectedLight.directDiffuse += diffuseColor.rgb * uAuF * auK * max(dot(normal, auL / max(auD, .001)), .25); }
#endif`;
const klara = new WeakSet();
/** Kopplar ljuset till allt i rot utom det som hör till figurerna */
export function lagg(rot, figurer = []) {
  const ej = new Set(); for (const f of figurer) f?.traverse?.(o => { for (const m of [o.material].flat()) if (m) ej.add(m); });
  rot.traverse(o => { for (const m of [o.material].flat()) { if (!m?.isMeshStandardMaterial || klara.has(m) || ej.has(m) || m.userData.figur) continue; klara.add(m); const f = m.onBeforeCompile, nyckel = m.customProgramCacheKey, egen = Object.hasOwn(m, 'customProgramCacheKey');
    m.defines = { ...m.defines, AURA: '' }; m.customProgramCacheKey = () => (egen ? nyckel.call(m) : f.toString()) + 'aura'; m.onBeforeCompile = function (s, r) { f.call(this, s, r); Object.assign(s.uniforms, un); s.fragmentShader = 'uniform vec4 uAuP; uniform vec3 uAuF; uniform float uAuM;\n' + s.fragmentShader; }; m.needsUpdate = true; } });
}
export function aura({ scen, FL, storlek }) {
  const lager = o => { o.userData.lager = FX; o.layers.set(FX); o.frustumCulled = false; scen.add(o); return o; }, latt = NIVA.niva !== 'full';
  // blandningen lägger till ljus men går aldrig över vitt
  const SKARM = { transparent: true, depthWrite: false, fog: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcColorFactor };
  // skenet: figurens egen form, lite större och bara baksidan, så att det syns utanför konturen och tonar ut mot ytterkanten
  const skal = (ut, styrka, skinn) => new T.ShaderMaterial({ ...SKARM, side: T.BackSide, uniforms: { f: { value: new T.Color() }, a: { value: 0 }, d: { value: ut } }, vertexShader: `#include <common>
    #include <skinning_pars_vertex>
    varying vec3 n, e; uniform float d; void main(){ vec3 objectNormal = normal, transformed = position; ${skinn ? '\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#include <skinning_vertex>\n' : ''}
    transformed += normalize(objectNormal) * d; vec4 m = modelViewMatrix * vec4(transformed, 1.); n = normalMatrix * objectNormal; e = -m.xyz; gl_Position = projectionMatrix * m; m.z -= 1.15; /* djupet räknas som om skalet stod bakom båda systrarna, så att det aldrig hamnar över någon av dem */ vec4 b = projectionMatrix * m; gl_Position.z = b.z / b.w * gl_Position.w; }`, fragmentShader: `varying vec3 n, e; uniform vec3 f; uniform float a; void main(){ float v = abs(dot(normalize(n), normalize(e))), k = pow(v, 1.7) * ${styrka.toFixed(2)}; gl_FragColor = vec4(min(vec3(.95), f * a * k), 1.); }` });
  const LAG = latt ? [[.12, .88]] : [[.045, .60], [.17, .42]];
  // glorian: en mjuk rund toning runt var och en, med ansiktet fritt
  const GL = ['alma', 'luna'].map(vem => { const v = FL[vem], o = lager(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ ...SKARM, uniforms: { f: { value: new T.Color() }, a: { value: 0 }, h: { value: new T.Vector3(0, .5, .2) } }, vertexShader: 'varying vec2 u; void main(){ u = uv * 2. - 1.; vec4 m = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; m.z -= 1.2; vec4 b = projectionMatrix * m; gl_Position.z = b.z / b.w * gl_Position.w; }', fragmentShader: 'varying vec2 u; uniform vec3 f, h; uniform float a; void main(){ float l = min(1., length(u)), k = (1. - l) * (1. - l) * (1. + 2. * l); k *= smoothstep(h.z * .55, h.z * 1.5, length(u - h.xy)); gl_FragColor = vec4(f * k * a, 1.); }' })));
    o.renderOrder = 2.2; o.visible = false; const S = LAG.map(([ut, st]) => { const kropp = lager(new T.SkinnedMesh(v.mesh.geometry, skal(ut, st, true))); kropp.bind(v.mesh.skeleton, v.mesh.bindMatrix); kropp.matrixAutoUpdate = false; const har = lager(new T.Mesh(v.hm.geometry, skal(ut * .8, st * .8, false))); har.matrixAutoUpdate = false; for (const q of [kropp, har]) { q.renderOrder = 2; q.visible = false; q.castShadow = q.receiveShadow = false; } return { kropp, har }; }); return { vem, o, S, a: 0, g: null }; });
  // skenet ritas av den enklare formen som skuggan redan använder
  const enkel = q => { const g = FL[q.vem].mesh.geometry; if (q.g === g) return; q.g = g; const s = g.userData.skugga, e = new T.BufferGeometry(); for (const k of ['position', 'normal', 'skinIndex', 'skinWeight']) e.setAttribute(k, g.attributes[k]); e.setIndex(s ? new T.BufferAttribute(g.index.array.slice(s[0], s[0] + s[1]), 1) : g.index); for (const l of q.S) l.kropp.geometry = e; };
  // prickarna: en enda punktsky med fast storlek i minnet
  const pos = new Float32Array(ANTAL * 3), data = new Float32Array(ANTAL * 2), L = Array.from({ length: ANTAL }, () => ({ t: 9, T: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, s: 0 })), pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); pg.setAttribute('d', new T.BufferAttribute(data, 2).setUsage(T.DynamicDrawUsage)); let nasta = 0;
  const pm = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, uniforms: { f: { value: new T.Color() }, h: { value: 500 } }, vertexShader: 'attribute vec2 d; varying float a; uniform float h; void main(){ a = d.y; vec4 m = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; gl_PointSize = d.y > 0. ? max(2., d.x * 2.4 * h * projectionMatrix[1][1] / -m.z) : 0.; }', fragmentShader: 'varying float a; uniform vec3 f; void main(){ float l = length(gl_PointCoord * 2. - 1.); if (l > 1.) discard; float k = 1. - l; gl_FragColor = vec4(f * (k * k + .8 * smoothstep(.5, .2, l)) * a, 1.); }' }), PU = lager(new T.Points(pg, pm)); PU.renderOrder = 1.95;
  const prick = (x, y, z, vx, vy, T0 = .8) => { const p = L[nasta]; nasta = (nasta + 1) % ANTAL; Object.assign(p, { t: 0, T: T0, x, y, z, vx, vy, s: .03 + random() * .03 }); };
  const ring = (S, n) => { if (!pa) return; for (let i = 0; i < n; i++) { const a = i / n * PI * 2; prick(S.x + cos(a) * .22, S.y + .08, -.3 + sin(a) * .08, cos(a) * 1.5, .35 + .25 * sin(a) + .25, .7); } };
  const F = new T.Color(), BAS = new T.Color(), SK = new T.Color(), SB = new T.Color(), HP = new T.Vector3(); let pa = null, k = 0, kv = 0, styrka = 0, damp = 1, slag = 0, rest = 0, x = null, y = 0;
  return { GL, L, PU, un, kant: auraKant.uAuKant.value, get tal() { return { k, styrka, damp, r: un.uAuP.value.w }; }, bana(id) { pa = AURA[id] || null; k = kv = styrka = slag = 0; damp = 1; x = null; un.uAuM.value = 0; un.uAuF.value.set(0, 0, 0); for (const p of L) p.t = 9; for (const q of GL) { q.a = 0; q.o.visible = false; for (const l of q.S) l.kropp.visible = l.har.visible = false; } auraKant.uAuKant.value.set(0, 0, 0); PU.visible = !!pa; if (pa) { BAS.set(pa[0]); SB.set(pa[2]); } },
    traff() { slag = .32; }, hopp(S) { ring(S, 12); }, perfekt(S) { ring(S, 18); },
    /** borta: har systern tagits av skuggan? */
    steg(dt, S, borta, fv, spelar) { if (!pa) return; const gomd = S.dod > 0 || S.fangad || S.faller;
      const mal = clamp((S.kedja || 0) / 20); if (mal > k) { kv += ((mal - k) * 9 - kv * 6) * dt; k = clamp(k + kv * dt); } else { kv = 0; k = max(mal, k - dt / 1.2); }
      styrka = gomd ? mjuk(styrka, 0, 5, dt) : min(1, styrka + dt / .9); if (slag > 0) { slag -= dt; damp = max(.4, damp - dt * 2); /* ner på en tredjedels sekund, inte i ett hugg */ } else damp = min(1, damp + dt); const s = styrka * styrka * (3 - 2 * styrka) * damp;
      F.copy(BAS).lerp(GULD, k * .55); const f = FL[S.vem], and = f?.and || 0, R = mix(R0, R1, k); if (x === null || hypot(x - S.x, y - S.y) > 7) { x = S.x; y = S.y; } x = mjuk(x, S.x, 22, dt); y = mjuk(y, S.y, 22, dt);
      un.uAuP.value.set(x, y + 1, 1.2, R); un.uAuF.value.set(F.r, F.g, F.b).multiplyScalar(pa[1] * 2.4 * s); un.uAuM.value = .15 * styrka;
      // kanten på flickorna, skenet och glorian andas med henne och växer med kombon
      SK.copy(SB).lerp(GULD, k * .45); const puls = (1 + .06 * clamp(and)) * mix(1, 1.4, k); auraKant.uAuKant.value.set(SK.r, SK.g, SK.b).multiplyScalar(pa[3] * puls * s);
      for (const q of GL) { const v = FL[q.vem], aktiv = q.vem === S.vem, ute = borta[q.vem], syns = !ute && v.mesh.visible; q.a = mjuk(q.a, ute ? 0 : aktiv ? 1 : .8, 5, dt); const a = q.a * s; enkel(q);
        for (const l of q.S) for (const m of [l.kropp, l.har]) { m.visible = syns && a > .01; m.material.uniforms.a.value = a * puls; m.material.uniforms.f.value.copy(SK); m.matrix.copy(m === l.kropp ? v.mesh.matrixWorld : v.hm.matrixWorld); m.matrixWorldNeedsUpdate = true; }
        const r = mix(G0, G1, k) * (1 + .06 * clamp(v.and || 0)), y0 = v.pos.y + (v.pos.y < -50 ? 0 : .9); q.o.visible = syns && a > .004; q.o.position.set(v.pos.x, y0, v.pos.z + .05); q.o.scale.set(r, r, 1); const U = q.o.material.uniforms; HP.setFromMatrixPosition(v.bones[v.B.head].matrixWorld); U.h.value.set((HP.x - v.pos.x) / r, (HP.y + .13 - y0) / r, .20 / r); U.a.value = pa[4] * a; U.f.value.copy(SK); }
      if (spelar && !gomd && S.mark && Math.abs(S.vx) > 3) { rest += dt * 9; while (rest > 1) { rest--; prick(S.x - Math.sign(S.vx) * (.25 + random() * .35), S.y + .25 + random() * 1.1, -.35 - random() * .3, S.vx * .06, .3); } }
      pm.uniforms.f.value.copy(F); pm.uniforms.h.value = storlek() / 2; let n = 0; L.forEach((p, i) => { p.t += dt; const u = p.t / p.T; if (u >= 1) { data[i * 2 + 1] = 0; return; } n++; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= exp(-2.4 * dt); pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z; data[i * 2] = p.s; data[i * 2 + 1] = min(1, u * 8) * (1 - u) * .8 * s; }); PU.visible = n > 0; pg.attributes.position.needsUpdate = pg.attributes.d.needsUpdate = true; } };
}
