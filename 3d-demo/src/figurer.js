// Alma, Luna och Lo från det första spelet. Varje kroppsdel är ett "ben" vars matris är inspelad; här blandas rörelserna mjukt.
import * as THREE from 'three';
import packat from './figurer.bin';
import { ljusa } from './material.js';

let D = null;
export async function laddaFigurer() {
  const b = Uint8Array.from(atob(packat), c => c.charCodeAt(0));
  const raw = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  const hl = new DataView(raw.buffer).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(raw.subarray(4, 4 + hl))), base = 4 + hl;
  const texs = await Promise.all(H.texs.map(u => new Promise(r => { const im = new Image(); im.onload = () => { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.flipY = false; t.anisotropy = 4; t.needsUpdate = true; r(t); }; im.src = u; })));
  D = { H, buf: raw.buffer, base, texs };
}
const arr = (T, [o, n]) => new T(D.buf, D.base + o, n);
const m34 = (a, k, m) => m.set(a[k], a[k + 3], a[k + 6], a[k + 9], a[k + 1], a[k + 4], a[k + 7], a[k + 10], a[k + 2], a[k + 5], a[k + 8], a[k + 11], 0, 0, 0, 1);

class Skelett extends THREE.Skeleton {
  constructor(n) { super(Array.from({ length: n }, () => new THREE.Bone())); for (let k = 0; k < n; k++) this.boneMatrices.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], k * 16); }
  update() { if (this.boneTexture) this.boneTexture.needsUpdate = true; }
}
const cache = {};
function grund(namn) {
  if (cache[namn]) return cache[namn];
  const F = D.H.figurer[namn], n = F.parts.length, first = Object.keys(F.clips)[0], M0 = [], inv = [], A = arr(Int16Array, F.clips[first].slice(1)), mm = new THREE.Matrix4();
  for (let k = 0; k < n; k++) { const m = new THREE.Matrix4(); m34(Float32Array.from(A.subarray(k * 12, k * 12 + 12), v => v / 400), 0, m); M0.push(m); inv.push(m.clone().invert()); }
  const clips = {}; for (const c in F.clips) { const [fr, ...w] = F.clips[c], a = arr(Int16Array, w), o = new Float32Array(fr * n * 16), tmp = new Float32Array(12); for (let f = 0; f < fr; f++) for (let k = 0; k < n; k++) { for (let e = 0; e < 12; e++) tmp[e] = a[(f * n + k) * 12 + e] / 400; m34(tmp, 0, mm); mm.multiply(inv[k]); mm.toArray(o, (f * n + k) * 16); } clips[c] = { n: fr, a: o }; }
  const grupper = new Map(), v = new THREE.Vector3(), nn = new THREE.Vector3(), N = new THREE.Matrix3(), col = new THREE.Color(), oga = [];
  F.parts.forEach((P, k) => { const ra = typeof P.c === 'string' ? [1, 3, 5].map(i => parseInt(P.c.slice(i, i + 2), 16) / 255) : P.c; P.rgb = ra;
    const key = [P.t, P.two, P.hair, P.glow > .15 ? P.glow : 0, P.spec > .6 ? 1 : 0].join(); if (!grupper.has(key)) grupper.set(key, { P, p: [], n: [], u: [], c: [], s: [], h: [], i: [] });
    const G = grupper.get(key), g = D.H.geoms[P.g], p = arr(Int16Array, g.p), no = arr(Int8Array, g.n), u = arr(Int16Array, g.u), c = g.c ? arr(Uint8Array, g.c) : null, ix = arr(Uint16Array, g.i), b = G.p.length / 3, M = M0[k]; N.getNormalMatrix(M); col.setRGB(P.rgb[0], P.rgb[1], P.rgb[2], THREE.SRGBColorSpace);
    for (let q = 0; q < p.length; q += 3) {
      v.set(p[q] * g.s, p[q + 1] * g.s, p[q + 2] * g.s); G.h.push(P.hair ? Math.max(0, Math.min(1.2, (-v.y - 1.5) / 11)) : 0); v.applyMatrix4(M); G.p.push(v.x, v.y, v.z);
      nn.set(no[q], no[q + 1], no[q + 2]).applyMatrix3(N).normalize(); G.n.push(nn.x, nn.y, nn.z); G.u.push(u[q / 3 * 2] / 8000, u[q / 3 * 2 + 1] / 8000);
      if (c) { const e = new THREE.Color().setRGB(c[q] / 255 * P.rgb[0], c[q + 1] / 255 * P.rgb[1], c[q + 2] / 255 * P.rgb[2], THREE.SRGBColorSpace); G.c.push(e.r, e.g, e.b); } else G.c.push(col.r, col.g, col.b); G.s.push(k);
    }
    for (let q = 0; q < ix.length; q += 3) {                                     // gamla spelet brydde sig inte om åt vilket håll ytorna är vända
      const [a, e, d] = [ix[q] * 3, ix[q + 1] * 3, ix[q + 2] * 3], x1 = p[e] - p[a], y1 = p[e + 1] - p[a + 1], z1 = p[e + 2] - p[a + 2], x2 = p[d] - p[a], y2 = p[d + 1] - p[a + 1], z2 = p[d + 2] - p[a + 2], ut = (y1 * z2 - z1 * y2) * (no[a] + no[e] + no[d]) + (z1 * x2 - x1 * z2) * (no[a + 1] + no[e + 1] + no[d + 1]) + (x1 * y2 - y1 * x2) * (no[a + 2] + no[e + 2] + no[d + 2]), sp = (ut < 0) !== (M.determinant() < 0);
      G.i.push(b + ix[q], b + ix[q + (sp ? 2 : 1)], b + ix[q + (sp ? 1 : 2)]);
    }
    if (P.t >= 0 && P.glow === .22) oga.push(k);
  });
  const delar = [...grupper.values()].map(G => {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', f(G.p, 3)); g.setAttribute('normal', f(G.n, 3)); g.setAttribute('uv', f(G.u, 2)); g.setAttribute('color', f(G.c, 3)); g.setAttribute('har', f(G.h, 1));
    const si = new Uint16Array(G.s.length * 4), sw = new Float32Array(G.s.length * 4); G.s.forEach((k, q) => { si[q * 4] = k; sw[q * 4] = 1; }); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.setIndex(G.i); return { g, P: G.P };
  });
  return cache[namn] = { F, n, clips, delar, oga, M0 };
}
export class Figur {
  constructor(namn, skala, skugga = true) {
    const B = this.B = grund(namn); this.namn = namn; this.grupp = new THREE.Group(); this.kropp = new THREE.Group(); this.grupp.add(this.kropp); this.kropp.scale.setScalar(skala * (B.F.size || 1)); this.sk = new Skelett(B.n); this.vag = { value: new THREE.Vector3() };
    for (const { g, P } of B.delar) {
      const m = ljusa(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: P.spec > .6 ? .3 : P.hair ? .52 : .78, metalness: 0, map: P.t >= 0 ? D.texs[P.t] : null, side: P.two ? THREE.DoubleSide : THREE.FrontSide }), { kant: P.hair ? .5 : .34, vag: P.hair ? this.vag : null });
      if (P.glow > .15) { m.emissive.setScalar(1); m.emissiveIntensity = P.glow * .55; m.emissiveMap = m.map; if (!m.map) m.emissive.setRGB(P.rgb[0], P.rgb[1], P.rgb[2], THREE.SRGBColorSpace); }
      const s = new THREE.SkinnedMesh(g, m); s.bindMode = 'detached'; s.bind(this.sk, new THREE.Matrix4()); s.frustumCulled = false; s.castShadow = skugga; s.receiveShadow = true; this.kropp.add(s);
    }
    this.nu = new Float32Array(B.n * 16); this.mal = new Float32Array(B.n * 16); this.forsta = true; this.blink = 2 + Math.random() * 3;
  }
  // namn på rörelsen, fas 0..1 (går runt om cyklisk), hur fort den blandas in
  pose(clip, fas, dt, fart = 14, runt = true) {
    const C = this.B.clips[clip] || this.B.clips[Object.keys(this.B.clips)[0]], L = this.B.n * 16, x = runt ? ((fas % 1) + 1) % 1 * C.n : Math.max(0, Math.min(1, fas)) * (C.n - 1), a = Math.floor(x) % C.n, b = runt ? (a + 1) % C.n : Math.min(C.n - 1, a + 1), u = x - Math.floor(x), k = this.forsta ? 1 : 1 - Math.exp(-fart * dt), A = C.a, oa = a * L, ob = b * L, N = this.nu; this.forsta = false;
    for (let q = 0; q < L; q++) N[q] += (A[oa + q] + (A[ob + q] - A[oa + q]) * u - N[q]) * k;
    const T = this.sk.boneMatrices; T.set(N); this.blink -= dt; if (this.blink < 0) this.blink = 1.8 + Math.random() * 3.4;
    if (this.blink < .13) for (const o of this.B.oga) { const s = .12, M = this.B.M0[o].elements, cy = M[13], j = o * 16; for (let r = 0; r < 3; r++) { T[j + 12 + r] += T[j + 4 + r] * cy * (1 - s); T[j + 4 + r] *= s; } }
  }
}
