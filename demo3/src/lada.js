// Glaslådan där systern sitter när hennes kraft är slut. Hoppar man på den går den i kras.
import * as T from 'three';
const { sin, random, max, PI } = Math;
export const B = 1.34, H = 1.36, D = 1.1; // bredd, höjd, djup

export function glaslada(scen) {
  const g = new T.Group(), glas = new T.MeshPhysicalMaterial({ color: '#cfe8ff', transparent: true, opacity: .16, roughness: .03, metalness: 0, clearcoat: 1, side: T.DoubleSide, depthWrite: false }), kant = new T.MeshStandardMaterial({ color: '#2b3d55', roughness: .25, metalness: .7 }), blank = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .28, depthWrite: false });
  const lagg = (geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  lagg(new T.BoxGeometry(B, H, D), glas, 0, H / 2, 0).renderOrder = 4;
  lagg(new T.BoxGeometry(B, .07, D), new T.MeshStandardMaterial({ color: '#7d95ad', roughness: .2, metalness: .5 }), 0, .035, 0).receiveShadow = true;
  const k = .032;
  for (const y of [0, H]) { for (const z of [-D / 2, D / 2]) lagg(new T.BoxGeometry(B + k, k, k), kant, 0, y, z); for (const x of [-B / 2, B / 2]) lagg(new T.BoxGeometry(k, k, D + k), kant, x, y, 0); }
  for (const x of [-B / 2, B / 2]) for (const z of [-D / 2, D / 2]) lagg(new T.BoxGeometry(k, H, k), kant, x, H / 2, z);
  for (const [x, w] of [[-.42, .09], [-.27, .035]]) { const o = lagg(new T.PlaneGeometry(w, H * .8), blank, x, H * .52, D / 2 + .005); o.rotation.z = -.35; o.scale.y = .9; }
  g.visible = false; scen.add(g);
  // skärvorna
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute([0, .13, 0, -.08, -.07, 0, .1, -.05, 0], 3)); sg.computeVertexNormals();
  const sm = new T.MeshStandardMaterial({ color: '#e4f4ff', emissive: '#6fa8d8', emissiveIntensity: .5, roughness: .05, metalness: .4, transparent: true, opacity: .85, side: T.DoubleSide, depthWrite: false });
  const S = Array.from({ length: 46 }, () => { const o = new T.Mesh(sg, sm); o.visible = false; scen.add(o); return { o, v: new T.Vector3(), r: new T.Vector3() }; });
  let tid = 0;
  return {
    g, x: 0, y: 0, z: -.3, pa: false,
    stall(x, y) { this.x = x; this.y = y; g.position.set(x, y, this.z); },
    kross() {
      g.visible = false; tid = 1.4; sm.opacity = .85;
      for (const s of S) { const u = random() - .5, w = random(); s.o.position.set(this.x + u * B, this.y + w * H, this.z + (random() - .5) * D); s.o.scale.setScalar(.6 + random() * 1.3); s.o.visible = true; s.v.set(u * 8 + (random() - .5) * 2, 1 + w * 5 + random() * 2, (random() - .5) * 3); s.r.set(random() * 9, random() * 9, random() * 9); }
    },
    steg(dt) {
      if (tid <= 0) return; tid -= dt; sm.opacity = .85 * Math.min(1, tid * 1.8);
      for (const s of S) { if (tid <= 0) { s.o.visible = false; continue; } s.v.y -= 16 * dt; s.o.position.addScaledVector(s.v, dt); if (s.o.position.y < this.y + .04 && s.v.y < 0) { s.o.position.y = this.y + .04; s.v.multiplyScalar(.45); s.v.y *= -.6; } s.o.rotation.x += s.r.x * dt; s.o.rotation.y += s.r.y * dt; s.o.rotation.z += s.r.z * dt; }
    },
  };
}
