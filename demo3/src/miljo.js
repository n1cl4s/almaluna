// Atmosfär: mjuka, additiva ljuspartiklar som svävar i förgrund och bakgrund. Ger djup och liv utan tunga efterbehandlingseffekter.
import * as T from 'three';

function glodstextur() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.22, 'rgba(255,248,222,.86)'); r.addColorStop(.55, 'rgba(255,226,150,.24)'); r.addColorStop(1, 'rgba(255,210,120,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

export class Atmosfar {
  constructor(scen, tema, profil) {
    this.max = 120; this.rnd = 0x9e3779b9; this.profil = profil; this.lugn = false;
    const slump = () => { this.rnd ^= this.rnd << 13; this.rnd ^= this.rnd >>> 17; this.rnd ^= this.rnd << 5; return (this.rnd >>> 0) / 4294967296; };
    const bas = new T.Color(tema.partikel?.pol || '#fff3c4'), accenter = (tema.partikel?.f || ['#ffd86a', '#9fe7ff', '#ffd2ea']).map(x => new T.Color(x));
    this.pos = new Float32Array(this.max * 3); this.col = new Float32Array(this.max * 3);
    this.data = Array.from({ length: this.max }, (_, i) => {
      const nara = i % 5 === 0, farg = i % 4 === 0 ? accenter[i % accenter.length] : bas;
      this.col.set([farg.r, farg.g, farg.b], i * 3);
      return { r: farg.r, g: farg.g, b: farg.b, x: (slump() - .5) * 36, y: -.4 + slump() * 9.2, z: nara ? 2.6 + slump() * 1.7 : -5 + slump() * 6.6, vx: (slump() - .5) * (nara ? .5 : .24), vy: (nara ? -.06 : .05) + slump() * .13, svaj: .2 + slump() * .5, fas: slump() * 6.28, fart: .45 + slump() * .9, blink: .6 + slump() * 2.6, bas: nara ? .28 : .55 + slump() * .35 };
    });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.pos, 3)); g.setAttribute('color', new T.BufferAttribute(this.col, 3));
    this.mat = new T.PointsMaterial({ size: .46, map: glodstextur(), vertexColors: true, transparent: true, opacity: .8, depthWrite: false, blending: T.AdditiveBlending, sizeAttenuation: true, alphaTest: .015 });
    this.points = new T.Points(g, this.mat); this.points.frustumCulled = false; this.points.renderOrder = 6; scen.add(this.points);
    this.styr(profil);
  }
  styr(profil) { this.profil = profil || this.profil; this.n = Math.max(12, Math.round(this.max * (this.profil?.glod ?? 1))); this.points.geometry.setDrawRange(0, Math.min(this.max, this.n)); this.mat.size = .43 + .05 * (this.profil?.glod ?? 1); this.visa(); }
  visa() { this.mat.opacity = (this.lugn ? .32 : .8) * Math.min(1, .55 + .35 * (this.profil?.glod ?? 1)); }
  uppdatera(dt, t, cx, cy) {
    const rörelse = this.lugn ? .18 : 1, n = Math.min(this.max, this.n);
    for (let i = 0; i < n; i++) {
      const p = this.data[i], j = i * 3; p.x += (p.vx + Math.sin(t * p.fart + p.fas) * p.svaj) * dt * rörelse; p.y += p.vy * dt * rörelse;
      if (p.x < cx - 19) p.x += 38; else if (p.x > cx + 19) p.x -= 38;
      if (p.y > cy + 9) p.y = Math.min(p.y - 12, cy - 2); else if (p.y < Math.min(cy, 3) - 4.5) p.y += 10;
      const puls = .55 + .45 * Math.sin(t * p.blink + p.fas), ljus = p.bas * (this.lugn ? .6 : 1) * puls;
      this.pos[j] = p.x; this.pos[j + 1] = p.y; this.pos[j + 2] = p.z;
      const k = i * 3; this.col[k] = this.data[i].r * ljus; this.col[k + 1] = this.data[i].g * ljus; this.col[k + 2] = this.data[i].b * ljus;
    }
    this.points.geometry.attributes.position.needsUpdate = true; this.points.geometry.attributes.color.needsUpdate = true;
  }
}
