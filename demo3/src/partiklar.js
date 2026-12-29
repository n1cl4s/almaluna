// Damm, gnistor, löv, vattendroppar och flisor i ett enda nät.
import * as T from 'three';
const N = 520, { random: R, sin, cos, PI, min } = Math;
export class Partiklar {
  constructor(scen) {
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = N;
    this.a = new Float32Array(N * 4); this.c = new Float32Array(N * 4); this.s = new Float32Array(N * 3); const A = (n, a, k) => { const q = new T.InstancedBufferAttribute(a, k).setUsage(T.DynamicDrawUsage); g.setAttribute(n, q); return q; }; this.q = [A('o', this.a, 4), A('f', this.c, 4), A('s', this.s, 3)];
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec4 o, f; attribute vec3 s; varying vec4 vF; varying vec2 vU; varying float vK; void main(){ vF = f; vU = position.xy * 2.; vK = s.y; float c = cos(s.x), n = sin(s.x); vec2 p = position.xy * o.w; if (s.y > 1.5 && s.y < 2.5) p.y *= s.z; p = mat2(c, n, -n, c) * p; vec4 q = modelViewMatrix * vec4(o.xyz, 1.); q.xy += p; gl_Position = projectionMatrix * q; }',
      fragmentShader: `varying vec4 vF; varying vec2 vU; varying float vK; void main(){ float r = length(vU), a = 0., add = 0.; vec3 c = vF.rgb; int k = int(vK + .5);
        if (k == 0) { a = smoothstep(1., .25, r); c *= mix(.86, 1.08, smoothstep(-.8, .8, vU.y)); } else if (k == 1) { float s = max(0., 1. - abs(vU.x * vU.y) * 26. - r * .95) + smoothstep(.34, .0, r) * .9; a = min(1., s); add = .8; } else if (k == 2) { float b = abs(vU.y) - .62 * (1. - vU.x * vU.x); a = smoothstep(.06, -.06, b); c *= mix(.78, 1.1, smoothstep(.0, .12, abs(vU.y))); } else if (k == 3) { a = smoothstep(.16, .0, abs(r - .82)) ; add = .5; } else if (k == 4) { a = smoothstep(1., .75, r); c = mix(c, vec3(1.), smoothstep(.5, .1, length(vU - vec2(-.3, .35)))); } else { a = step(abs(vU.x), .9) * step(abs(vU.y), .55); }
        a *= vF.a; gl_FragColor = vec4(c, 1.); #include <colorspace_fragment>\n gl_FragColor = vec4(gl_FragColor.rgb * a, a * (1. - add)); }`.replace(' #include', '\n#include') });
    this.m = new T.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 4; scen.add(this.m); this.l = Array.from({ length: N }, () => ({ t: 0, T: 0 })); this.i = 0; this.f = new T.Color();
  }
  ny(o) { for (let k = 0; k < 40; k++) { this.i = (this.i + 1) % N; if (!this.l[this.i].evig) break; } this.f.set(o.f || '#fff'); /* alla har samma fält i samma ordning: då blir det nästan inget minnesskräp, och skräp ger ryck */ this.l[this.i] = { x: o.x ?? 0, y: o.y ?? 0, z: o.z ?? .3, vx: o.vx ?? 0, vy: o.vy ?? 0, vz: o.vz ?? 0, g: o.g ?? 0, dr: o.dr ?? 1, s: o.s ?? .2, vs: o.vs ?? 0, rot: o.rot ?? 0, vr: o.vr ?? 0, k: o.k ?? 0, a: o.a ?? 1, T: o.T ?? .5, evig: o.evig ?? 0, lov: o.lov ?? 0, p: o.p ?? 0, tom: false, t: 0, c: [this.f.r, this.f.g, this.f.b] }; return this.l[this.i]; }
  damm(x, y, n, v = 1, f = '#e8d9b8') { for (let i = 0; i < n; i++) { const q = i % 2 ? 1 : -1; this.ny({ x: x + q * R() * .15, y: y + .06, z: .2 + R() * .5, vx: q * (1 + R() * 2.4) * v, vy: (.3 + R() * 1.1) * v, dr: 4.5, s: .14 + R() * .16, vs: .55 * v, a: .62, T: .34 + R() * .28, f }); } }
  puff(x, y, vx, f = '#e8d9b8') { this.ny({ x, y: y + .05, z: .1 + R() * .4, vx: vx + (R() - .5), vy: .4 + R() * .7, dr: 4, s: .10 + R() * .08, vs: .45, a: .5, T: .3 + R() * .2, f }); }
  gnistor(x, y, n, f = '#ffe27a', v = 3.2) { n = Math.ceil(n * .55); if (f === '#ffffff') f = '#ffe9b0'; for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + R() * .5, u = v * (.5 + R() * .7); this.ny({ x, y, z: .4, vx: cos(a) * u, vy: sin(a) * u, dr: 4, s: .22 + R() * .18, vs: -.25, k: 1, T: .35 + R() * .25, f, rot: R() }); } }
  // ringen ligger bakom flickorna, så att den aldrig lyser över dem
  ring(x, y, f = '#fff4b8', s = .5, vs = 4) { this.ny({ x, y, z: -.75, s, vs, k: 3, a: .75, T: .26, f }); }
  plask(x, y) { for (let i = 0; i < 34; i++) { const a = PI * (.15 + R() * .7), u = 3 + R() * 6; this.ny({ x: x + (R() - .5) * .6, y, z: .2 + R() * 1.2, vx: cos(a) * u * .7, vy: sin(a) * u, g: 17, s: .07 + R() * .13, k: 4, T: .8 + R() * .3, f: ['#8fe0ea', '#c8f4f7', '#5fc2d4'][i % 3] }); } this.ring(x, y + .1, '#d8fbff', .8, 7); }
  // Levande atmosfär: varje värld använder sin egen palett i stället för generiskt guldstoft.
  // Löv, pollen och små ljusglimtar delar samma instansnät för låg GPU- och draw-call-kostnad.
  omgivning(x, y, tm = {}) {
    const palett = Array.isArray(tm.f) && tm.f.length ? tm.f : [tm.accent || '#f2c26a'];
    const vitt = tm.pol || '#fff8df', snö = !!tm.snö;
    const antal = tm.tom ? 0 : snö ? 42 : tm.ren ? 9 : 30;
    for (let i = 0; i < antal; i++) {
      const lov = !snö && i < 7, glimt = !snö && i >= 7 && i < 13;
      const f = glimt ? vitt : palett[Math.floor(R() * palett.length)];
      const k = snö ? 0 : lov ? 2 : glimt ? 1 : 0;
      const s = snö ? .035 + R() * .035 : lov ? .12 + R() * .10 : glimt ? .055 + R() * .045 : .035 + R() * .055;
      const a = snö ? .48 : lov ? .58 : glimt ? .68 : .46;
      Object.assign(this.ny({ k, f, s, a, T: 1 }), {
        evig: 1, lov, x: x + (R() - .5) * 26, y: y + R() * 10 - 2,
        z: -6 + R() * 9, p: R() * 9, vr: (R() - .5) * 4
      });
    }
  }
  uppdatera(dt, t, cx, cy) {
    const { a, c, s } = this; for (let i = 0; i < N; i++) { const p = this.l[i], j = i * 4; let al = 0; if (!p.evig && !(p.T && p.t < p.T)) { if (p.tom) continue; p.tom = true; } else p.tom = false; /* släckta partiklar nollas en gång och hoppas sedan över */
      if (p.evig) { const w = sin(t * .9 + p.p) * .5; p.x += (p.lov ? -1.5 - w : -.25 + w * .3) * dt; p.y += (p.lov ? -.62 + .75 * sin(t * 1.9 + p.p * 3) : .12 * sin(t + p.p)) * dt; p.rot += p.vr * dt * (.6 + .4 * sin(t * 2 + p.p)); if (p.x < cx - 13) p.x += 26; if (p.x > cx + 13) p.x -= 26; if (p.y < cy - 5) p.y += 11; if (p.y > cy + 6) p.y -= 11; al = this.inne ? 0 : p.a; s[i * 3 + 2] = p.k === 1 ? .22 + .78 * Math.abs(sin(t * 3.8 + p.p * 2.4)) : .35 + .65 * Math.abs(sin(t * 2.6 + p.p)); }
      else if (p.T && p.t < p.T) { p.t += dt; const e = Math.exp(-p.dr * dt); p.vx *= e; p.vy = (p.vy - p.g * dt) * (p.g ? 1 : e); p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.s += p.vs * dt; p.rot += p.vr * dt; al = p.a * min(1, (1 - p.t / p.T) * 1.8); s[i * 3 + 2] = 1; }
      a[j] = p.x || 0; a[j + 1] = p.y || 0; a[j + 2] = p.z || 0; a[j + 3] = al > 0 ? Math.max(0, p.s) : 0; if (p.c) { c[j] = p.c[0]; c[j + 1] = p.c[1]; c[j + 2] = p.c[2]; } c[j + 3] = Math.max(0, al); s[i * 3] = p.rot || 0; s[i * 3 + 1] = p.k || 0; } for (const q of this.q) q.needsUpdate = true; }
}
