// Fotspår i grädde, glass och sockervadd. De sitter kvar några sekunder och fylls sedan sakta igen. Ett enda ritanrop för alla.
import * as T from 'three';
const { abs, sin, cos, atan } = Math, N = 72, KVAR = 8, STEG = .60;
// [spåret, kanten närmast oss, hur tydligt]. I sockervadd och moln trampas marken ner. På våffla, is och duk är det grädden och glassen under skorna som lämnar spår
const F = { bakverk: ['#fffdf4', '#d2a678', .92], glass: ['#ffffff', '#8fbfe8', .92], sockervadd: ['#b03a78', '#fff0f8', .80], molnriket: ['#5f86c0', '#ffffff', .60] };
export function fotspar({ scen, tid, golv }) {
  const g = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), fodd = new T.InstancedBufferAttribute(new Float32Array(N).fill(-99), 1); g.setAttribute('fodd', fodd);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, fog: false, uniforms: { uT: tid.uT, f1: { value: new T.Color() }, f2: { value: new T.Color() }, a: { value: 0 } },
    vertexShader: `attribute float fodd; varying vec2 v; varying float k; uniform float uT; void main(){ v = uv * 2. - 1.; float t = uT - fodd; k = smoothstep(0., .06, t) * (1. - smoothstep(${KVAR - 4}., ${KVAR}., t)); gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position * step(.001, k), 1.); }`,
    // en sula och en häl. Kanten närmast oss fångar ljuset, så att spåret ser nedtryckt ut
    fragmentShader: `uniform vec3 f1, f2; uniform float a; varying vec2 v; varying float k; float sula(vec2 p){ return min(length((p - vec2(.30, 0.)) / vec2(.52, .70)), length((p + vec2(.58, 0.)) / vec2(.32, .58))); } void main(){ float d = sula(v), i = smoothstep(1., .78, d), r = smoothstep(1.32, 1.05, d) * (1. - i) * smoothstep(-.1, .7, -v.y); gl_FragColor = vec4(mix(f1, f2, r / max(i + r, .001)), (i + r * .9) * a * k); }` });
  const o = new T.InstancedMesh(g, m, N); o.frustumCulled = false; o.renderOrder = 1; o.visible = false; o.userData.lager = 0; scen.add(o); const M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3(), E = new T.Euler(); let i = 0, pa = false, sist = [null, null], fot = [0, 0];
  const ner = (x, z, dir, q) => { const y = golv(x, q.y + .3), lut = atan((golv(x + .2, q.y + .4) - golv(x - .2, q.y + .4)) / .4); E.set(0, 0, abs(lut) < .8 ? lut : 0); Q.setFromEuler(E); M.compose(P.set(x, y + .025, z), Q, S.set(.46 * dir, 1, .40) /* bredare än en fot: kameran ser marken nästan från sidan */); o.setMatrixAt(i, M); fodd.setX(i, tid.uT.value); o.instanceMatrix.needsUpdate = fodd.needsUpdate = true; i = (i + 1) % N; };
  return { o, get antal() { return fodd.array.filter(t => tid.uT.value - t < KVAR).length; },
    bana(id) { const c = F[id]; pa = o.visible = !!c; fodd.array.fill(-99); fodd.needsUpdate = true; sist = [null, null]; if (c) { m.uniforms.f1.value.set(c[0]); m.uniforms.f2.value.set(c[1]); m.uniforms.a.value = c[2]; } },
    /** q = [den man spelar, systern]. mjukt(q) säger om marken där går att trampa i. */
    steg(q, mjukt) { if (!pa) return; q.forEach((s, k) => { if (!s) return; if (!s.mark || s.simma || s.skate || s.hang || s.vagn || s.styr || s.rutsch || !mjukt(s)) { sist[k] = null; return; } if (sist[k] === null || abs(s.x - sist[k]) > 3) { sist[k] = s.x; return ner(s.x, (k ? -.5 : 0) + .1, s.dir || 1, s); } if (abs(s.x - sist[k]) < STEG) return; sist[k] = s.x; fot[k] ^= 1; ner(s.x, (k ? -.5 : 0) + (fot[k] ? .16 : -.16), s.dir || 1, s); }); } };
}
