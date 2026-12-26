// Kombon syns i världen i stället för i text: varje perfekt studs får blommor att slå ut på marken, fler och längre bort ju längre kombon är.
// När kombon tar slut går en våg bakåt längs vägen och blommorna slår ut en sista gång. Ett ritanrop, och all rörelse räknas i grafikkortet.
import * as T from 'three'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const { sin, cos, PI, abs, min, max, random } = Math, N = 200, VAG = 25;
const PALETT = { verk: ['#ffffff', '#ffd84a', '#ff9ac8', '#b9a4ff'], godis: ['#ff7ab8', '#ffe066', '#7fe0ff', '#ffffff'], drom: ['#7af4ff', '#c79aff', '#8dffb0', '#ffd27a'], mard: ['#ff8a5a', '#ffd36a', '#b58cff', '#7adfff'] };
export function kombospar({ scen, tid, mark, vatten }) {
  const del = (g, f) => { const c = new T.Color(f), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
  const D = [del(new T.CylinderGeometry(.018, .026, .42, 5).translate(0, .21, 0), '#4f9a4a'), del(new T.SphereGeometry(.085, 8, 6).translate(.11, .13, 0).scale(1, .55, 1), '#5fb054')]; for (let i = 0; i < 6; i++) D.push(del(new T.SphereGeometry(.085, 8, 6).scale(.72, 1.1, .34).translate(0, .125, 0).rotateZ(i / 6 * PI * 2).translate(0, .46, .02), '#ffffff')); D.push(del(new T.SphereGeometry(.07, 8, 6).scale(1, 1, .6).translate(0, .46, .06), '#ffc93a'));
  const g = mergeGeometries(D), liv = new T.InstancedBufferAttribute(new Float32Array(N * 2).fill(-99), 2), u = { uT: tid.uT, uGlod: { value: 0 } }; g.setAttribute('liv', liv);
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .6 }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 liv; uniform float uT; varying float vP;').replace('#include <begin_vertex>', `#include <begin_vertex>
      float t = uT - liv.x, q = uT - liv.y, vx = t <= 0. ? 0. : 1. - exp(-t * 7.) * cos(t * 13.); vP = q > 0. ? smoothstep(0., .10, q) * (1. - smoothstep(.12, .5, q)) : 0.;
      float k = vx * (q > 0. ? (1. + .4 * vP) * (1. - smoothstep(.22, .55, q)) : 1.); transformed *= max(k, 0.); transformed.x += sin(uT * 1.9 + liv.x * 9.) * .05 * transformed.y / .46; transformed.y += .35 * smoothstep(.1, .55, q) * step(0., q);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vP; uniform float uGlod;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * (uGlod + .35 * vP);'); };
  const o = new T.InstancedMesh(g, m, N); o.frustumCulled = false; o.receiveShadow = true; o.visible = false; scen.add(o); const M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3(), E = new T.Euler(), C = new T.Color(), X = new Float32Array(N); let i = 0, lever = 0, slutT = 0, f = PALETT.verk; for (let k = 0; k < N; k++) o.setColorAt(k, C.set('#ffffff'));
  return {
    o, get lever() { return lever; },
    bana(varld) { f = PALETT[varld] || PALETT.verk; u.uGlod.value = varld === 'drom' || varld === 'mard' ? .55 : .06; liv.array.fill(-99); liv.needsUpdate = true; o.visible = false; lever = 0; },
    vax(x, y, n) {
      const antal = 3 + min(6, n >> 1), r = 2.2 + .22 * min(n, 20), T0 = tid.uT.value, L = vatten() || []; let satt = 0;
      for (let k = 0; k < antal; k++) { const d = (k + random()) / antal * 1.5 - .4, bx = x + d * r, by = mark(bx), z = random() < .3 ? .75 + random() * .5 : -.75 - random() * 1.2; if (!(abs(by - y) < 6) || abs(mark(bx + .3) - by) > .35 || abs(mark(bx - .3) - by) > .35 || L.some(w => bx > w.x0 && bx < w.x1)) continue;
        E.set(-.25 + random() * .2, (random() - .5) * .9, (random() - .5) * .35); Q.setFromEuler(E); const s = .75 + random() * .55 + min(n, 20) * .012; M.compose(P.set(bx, by - .03, z), Q, S.set(s, s, s)); o.setMatrixAt(i, M); o.setColorAt(i, C.set(f[random() * f.length | 0])); liv.setXY(i, T0 + abs(d * r) * .05, 1e6); X[i] = bx; i = (i + 1) % N; satt++; }
      if (!satt) return; lever = 1; o.visible = true; o.instanceMatrix.needsUpdate = o.instanceColor.needsUpdate = liv.needsUpdate = true;
    },
    /** kombon är slut: vågen går bakåt från x */
    slut(x) { if (!lever) return; lever = 0; const T0 = tid.uT.value; let sist = 0; for (let k = 0; k < N; k++) if (liv.getY(k) > 1e5) { const t = min(3, max(0, abs(x - X[k])) / VAG); liv.setY(k, max(T0, liv.getX(k)) + t); sist = max(sist, t); } liv.needsUpdate = true; slutT = T0 + sist + 1.2; },
    steg() { if (o.visible && !lever && tid.uT.value > slutT) o.visible = false; },
  };
}
