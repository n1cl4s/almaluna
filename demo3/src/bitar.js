// Fiender som går i bitar. Skalet spricker i åtta bitar i fiendens egna färger, insidan lyser av det ljus den hade svalt, ögonen studsar iväg, och småskärvor yr omkring.
// Allt ligger i ett enda nät med fasta platser, så att det varken kostar minne eller hackar första gången.
import * as T from 'three';
const { sin, cos, PI, min, max, abs, exp } = Math, R = Math.random, N = 60, SKAL = 8, SMA = 10;
/** En åttondel av ett klot med tre skurna sidor. inne = 1 på snittytorna. */
const bit = () => { const p = [], n = [], q = [], M = 5, P = (i, j) => { const a = i / M * PI / 2, b = j / M * PI / 2, w = 1 + .05 * sin(i * 5 + j * 3); return new T.Vector3(cos(b) * cos(a) * w, sin(b) * w, cos(b) * sin(a) * w); }, tri = (a, b, c, inne, N3) => { for (const v of [a, b, c]) { p.push(v.x, v.y, v.z); const m = N3 || v.clone().normalize(); n.push(m.x, m.y, m.z); q.push(inne); } };
  for (let i = 0; i < M; i++) for (let j = 0; j < M; j++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); tri(a, c, b, 0); tri(a, d, c, 0); }
  const O = new T.Vector3(.16, .16, .16); for (const [f, N3] of [[k => P(k, 0), new T.Vector3(0, -1, 0)], [k => P(0, k), new T.Vector3(0, 0, -1)], [k => P(M, k), new T.Vector3(-1, 0, 0)]]) for (let k = 0; k < M; k++) { const a = f(k), b = f(k + 1), s = b.clone().sub(a).cross(O.clone().sub(a)).dot(N3) > 0; s ? tri(a, b, O, 1, N3) : tri(b, a, O, 1, N3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('inne', new T.Float32BufferAttribute(q, 1)); return g; };
export function bitar({ scen, golv }) {
  const g = bit(), cIn = new T.InstancedBufferAttribute(new Float32Array(N * 3), 3).setUsage(T.DynamicDrawUsage); g.setAttribute('cIn', cIn);
  const m = new T.MeshStandardMaterial({ roughness: .62, side: T.DoubleSide }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float inne; attribute vec3 cIn; varying vec4 vIn;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vIn = vec4(cIn, inne);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vIn;').replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vIn.rgb, step(.5, vIn.a));').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vIn.rgb * step(.5, vIn.a) * .45;'); };
  const o = new T.InstancedMesh(g, m, N); o.frustumCulled = false; o.castShadow = true; o.count = 0; o.instanceMatrix.setUsage(T.DynamicDrawUsage); o.setColorAt(0, new T.Color()); scen.add(o);
  // ögonen: vita klot med mörk pupill
  const og = new T.SphereGeometry(1, 12, 9), oc = []; { const a = og.attributes.position; for (let i = 0; i < a.count; i++) { const k = a.getZ(i) > .72 ? .05 : 1; oc.push(k, k, k); } og.setAttribute('color', new T.Float32BufferAttribute(oc, 3)); } const oga = new T.InstancedMesh(og, new T.MeshStandardMaterial({ vertexColors: true, roughness: .3 }), 8); oga.frustumCulled = false; oga.count = 0; oga.setColorAt(0, new T.Color()); scen.add(oga);
  const L = [], O = [], D = new T.Object3D(), C = new T.Color(), VR = Array.from({ length: 8 }, (_, i) => new T.Quaternion().setFromEuler(new T.Euler(i > 3 ? PI : 0, (i % 4) * PI / 2, 0, 'YXZ'))), MITT = new T.Vector3(1, 1, 1).normalize(), V = new T.Vector3(), Q = new T.Quaternion();
  const flyg = (q, dt) => { q.t += dt; q.vy -= 20 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const b = golv(q.x, q.y + .3) + q.r * .45; if (q.y < b && q.vy < 0) { if (b - q.y > 1.2) q.fri = 1; else if (!q.fri) { q.y = b; q.vy = q.studs++ < 2 ? -q.vy * .42 : 0; q.vx *= .62; q.vz *= .5; q.w *= .5; } } Q.setFromAxisAngle(q.axel, q.w * dt); q.q.premultiply(Q); return q.t < q.T; };
  return {
    o, get antal() { return L.length; },
    /** x, y: mitten. r: storleken. farger: skalets färger, den första mest. ljus: insidan. fart: riktningen den slås åt, ogon: hur många */
    krossa({ x, y, z = .1, r, farger, ljus = '#8dfff0', vx = 0, ogon = 2, ogaF = '#ffffff' }) {
      const ny = (i, s, del) => { const q = VR[i % 8].clone(), d = V.copy(MITT).applyQuaternion(q), f = del ? 2.6 : 4.2; if (L.length >= N) L.shift(); L.push({ x: x + (del ? 0 : d.x * r * .5), y: y + (del ? 0 : d.y * r * .5), z: z + (del ? 0 : d.z * r * .5), vx: vx * .55 + d.x * f * (.7 + R() * .6), vy: 3.2 + d.y * f * .7 + R() * 2.4, vz: d.z * 2.2 + .6, q, axel: new T.Vector3(R() - .5, R() - .5, R() - .5).normalize(), w: 5 + R() * 9, s, r: s, t: 0, T: 1.15 + R() * .5, studs: 0, f: farger[del ? i % 5 < 3 ? 0 : i % farger.length : i % farger.length], l: ljus }); };
      for (let i = 0; i < SKAL; i++) ny(i, r * 1.02, 1); for (let i = 0; i < SMA; i++) ny(i, r * (.14 + R() * .16), 0);
      for (let i = 0; i < ogon; i++) { if (O.length >= 8) O.shift(); const k = i % 2 ? 1 : -1; O.push({ x: x + k * r * .4, y: y + r * .25, z: z + r * .9, vx: vx * .4 + k * (1.2 + R() * 1.6), vy: 5.2 + R() * 2, vz: 1.2, q: new T.Quaternion(), axel: new T.Vector3(R(), R(), -k).normalize(), w: 7 + R() * 6, s: r * .27, r: r * .27, t: 0, T: 1.7, studs: 0, f: ogaF }); }
    },
    nolla() { L.length = O.length = 0; o.count = oga.count = 0; },
    steg(dt) {
      if (!L.length && !O.length) { if (o.count || oga.count) o.count = oga.count = 0; return; }
      for (const [lista, nat] of [[L, o], [O, oga]]) { for (let i = lista.length - 1; i >= 0; i--) if (!flyg(lista[i], dt)) lista.splice(i, 1); lista.forEach((q, i) => { const s = q.s * min(1, (q.T - q.t) / .28); D.position.set(q.x, q.y, q.z); D.quaternion.copy(q.q); D.scale.setScalar(max(.001, s)); D.updateMatrix(); nat.setMatrixAt(i, D.matrix); nat.setColorAt(i, C.set(q.f)); if (q.l) { C.set(q.l); cIn.setXYZ(i, C.r, C.g, C.b); } }); nat.count = lista.length; nat.instanceMatrix.needsUpdate = true; nat.instanceColor.needsUpdate = true; } cIn.needsUpdate = true;
    },
  };
}
