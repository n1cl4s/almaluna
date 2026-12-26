// Almas skimmer: springer hon mer än två sekunder i sträck tar hon ny fart, och då växer ett mjukt ljusspår fram bakom henne.
// Spåret börjar en bit bakom kroppen och ligger bakom båda tjejerna, så att ingen av dem ser ut att lysa själv.
import * as T from 'three';
const { max, min, exp } = Math, N = 34, LIV = .62, GLAPP = .42;
export function skimmer({ scen, P }) {
  const g = new T.BufferGeometry(), pos = new Float32Array(N * 6), uv = new Float32Array(N * 4), I = []; for (let i = 0; i < N - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(I);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { k: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 u; uniform float k, t; void main(){ float y = abs(u.y * 2. - 1.), a = smoothstep(0., .16, u.x) * pow(1. - u.x, 1.5); float band = pow(1. - y, 2.2) * .55 + .35 * smoothstep(.16, 0., abs(u.y - .5 - .20 * sin(u.x * 9. - t * 5.))) + .25 * smoothstep(.12, 0., abs(u.y - .5 + .24 * sin(u.x * 7. - t * 4. + 1.7))); vec3 c = mix(vec3(.78, .97, 1.), vec3(.28, .72, 1.), u.x); gl_FragColor = vec4(c * band * a * k * 1.35, 1.); }' });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.visible = false; o.renderOrder = 4; scen.add(o); const H = []; let k = 0, T0 = 0, prick = 0;
  return { get k() { return k; }, tom() { H.length = 0; k = 0; o.visible = false; },
    steg(dt, S, p, pa) { T0 += dt; const mal = pa ? S.sprint || 0 : 0; k += (mal - k) * (1 - exp(-(mal > k ? 3 : 5) * dt)); for (const h of H) h.t += dt; while (H.length && H[0].t > LIV) H.shift();
      if (k < .02) { H.length = 0; o.visible = false; return; } const l = H.at(-1); if (l && Math.hypot(p.x - l.x, p.y - l.y) > 3) H.length = 0; H.push({ x: p.x, y: p.y + .78, t: 0 }); if (H.length > 90) H.splice(0, H.length - 90);
      // punkterna närmast kroppen hoppas över
      const L = H.filter(h => Math.hypot(h.x - p.x, h.y - p.y - .78) > GLAPP); if (L.length < 3) { o.visible = false; return; } o.visible = true; m.uniforms.k.value = k; m.uniforms.t.value = T0;
      for (let i = 0; i < N; i++) { const f = (L.length - 1) * (1 - i / (N - 1)), a = L[Math.floor(f)], b = L[min(L.length - 1, Math.floor(f) + 1)], u = f % 1, x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u, q = L[max(0, Math.floor(f) - 1)], n = L[min(L.length - 1, Math.floor(f) + 1)]; let dx = n.x - q.x, dy = n.y - q.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; const w = .60 * (1 - .75 * i / (N - 1)); pos.set([x - dy * w, y + dx * w, -.98, x + dy * w, y - dx * w, -.98], i * 6); uv.set([i / (N - 1), 1, i / (N - 1), 0], i * 4); }
      g.attributes.position.needsUpdate = g.attributes.uv.needsUpdate = true;
      if ((prick -= dt) < 0 && k > .5) { prick = .06; const h = L[Math.floor(L.length * .7)]; P.ny({ x: h.x, y: h.y - .5 + Math.random(), z: -1.0, vx: S.vx * .18, vy: .3 + Math.random() * .5, dr: 1.5, s: .07 + Math.random() * .06, vs: -.06, k: 1, T: .7, f: Math.random() < .5 ? '#c8f4ff' : '#8ad8ff' }); } } };
}
