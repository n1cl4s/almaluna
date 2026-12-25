import { K } from './kvalitet.js';
// Gemensamma byggstenar för äventyrsbanorna: backe, träd, plattformar, studsmattor, gungor, bokstäver, hinder och mål.
import * as T from 'three';
import { Bygg, sakMaterial, lovMaterial, markMaterial, vattenMaterial, slemMaterial, krona, gras, laga, slump } from './bygge.js';
const { sin, cos, PI, max, min, abs, floor, sqrt, hypot } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const kurva = P => x => { if (x <= P[0][0]) return P[0][1]; let i = 1; while (i < P.length - 1 && P[i][0] < x) i++; const a = P[i - 1], b = P[i], t = clamp((x - a[0]) / (b[0] - a[0])); return mix(a[1], b[1], t * t * (3 - 2 * t)); };
const vag = (x, z) => sin(x * .11 + z * .07) * .5 + sin(x * .043 - z * .13 + 2) * .5;

export class Varld {
  constructor(scen, tema, o = {}) {
    this.tema = tema; this.scen = scen; this.o = o; this.plattor = []; this.rorliga = []; this.stjarnor = []; this.applen = []; this.hot = []; this.bokst = []; this.BB = new Map(); this.sm = sakMaterial(); this.r = slump(o.seed || 11);
    this.minX = o.minX ?? -6; this.maxX = o.maxX ?? 150; this.har = o.har ?? true; this.malText = o.malText || 'Ban klar!';
    this.land = kurva(o.land); this.botten = o.botten ?? -.32; this.vatten = (o.vatten || []).map(d => ({ djup: -.32, ...d })); this.djup = x => { let d = 0; for (const p of this.vatten) d = max(d, ss(p.x0 - .5, p.x0 + 1.1, x) * (1 - ss(p.x1 - 1.1, p.x1 + .5, x))); return d; };
    this.mark = x => mix(this.land(x), this.botten, this.djup(x)); this.markYZ = (x, z) => { const b = -z, l = this.land(x), d = this.djup(x) * (1 - ss(4.2, 7.5, b)); return mix(mix(l, this.botten, d), mix(l, 1 + .3 * vag(x, z), .6), ss(4, 16, b)) + ss(22, 70, b) * (5 + 4 * vag(x * .6, z)) - (o.sank ? o.sank(x, z) : 0); };
    const as = o.asfalt || []; this.asf = o.typ || (x => { let m = 0; for (const [a, b] of as) m = max(m, ss(a - 1, a + 1, x) * (1 - ss(b - 1, b + 1, x))); return m; });
    this.lm = tema.löv.map(c => lovMaterial({ color: c })); this.gm = lovMaterial({ roughness: .85 });
    const r = this.r, KR = [krona([[0, 0, 0, 1.5], [-1.25, -.35, .2, 1.05], [1.3, -.2, .1, 1.15], [.35, 1.05, -.1, 1.1], [-.6, .75, .3, .95]], 430, (o.seed || 11) + 1, .21), krona([[0, 0, 0, 1.35], [-.9, .6, .1, 1.0], [.95, .5, .2, 1.05], [.1, 1.5, 0, .95], [0, -.5, .5, 1.0]], 430, (o.seed || 11) + 2, .21), krona([[0, 0, 0, 1.0], [0, 1.1, 0, .85], [0, 2.1, 0, .62], [-.3, -.5, .2, .85], [.4, -.4, 0, .85]], 480, (o.seed || 11) + 3, .20)]; this.KR = o.smal ? [KR[2]] : KR;
    this.KF = [1, 2, 3].map(k => krona([[0, 0, 0, 1.4], [-1.1, -.2, .1, 1.0], [1.15, -.1, 0, 1.05], [.2, 1.0, 0, 1.0]], 420, k + 20 + (o.seed || 0), .15));
    this.BU = [krona([[0, .25, 0, .62], [-.65, .12, .1, .48], [.62, .14, .05, .52]], 420, 4, .20), krona([[0, .3, 0, .55], [.55, .1, .1, .42]], 420, 5, .20)];
    this.byggBacke();
    if (this.har && this.o.skog !== false) this.skog();
  }
  mesh(g, m, sk = true) { const o = new T.Mesh(g, m); o.castShadow = sk; o.receiveShadow = true; this.scen.add(o); return o; }
  b(x) { const k = floor((x + 40) / 40); if (!this.BB.has(k)) this.BB.set(k, new Bygg(k + 5 + (this.o.seed || 0) * 7)); return this.BB.get(k); }
  obj(fn) { const B = new Bygg(floor(this.r() * 999)); fn(B); return this.mesh(B.geo(), this.sm); }
  platta(o) { const p = { vx: 0, vy: 0, dip: 0, dv: 0, last: 0, ...o }; if (typeof p.y === 'number') { const y = p.y; p.y0 = y; p.yAt = () => p.y0 - p.dip; } this.plattor.push(p); return p; }
  // ---- backen, vattnet, gräset, fjärran ----
  byggBacke() {
    if (this.o.inne) return; // inomhus: banan bygger eget golv
    const { tema, r, mark, markYZ, land, djup, asf, sm } = this, tm = tema.mark, mm = markMaterial(tm), PZ = [[2.02, -7, 7], [1.98, -3.4, 3.4], [1.95, -1.6, 1.6], [1.93, -.9, .9], [1.92, -.5, .5], [1.91, -.28, .28], [1.88, -.10, .10], [1.78, -.02, 0], ...[1.5, 1.1, .5, -.2, -.9, -1.5, -2.2, -3.2, -4.4, -6, -8.5, -12, -17, -24, -34, -48, -66, -90].map(z => [z, 0, 0])];
    const k0 = floor((this.minX - 20) / 40), k1 = floor(((this.o.markMax ?? this.maxX) + 40) / 40);
    for (let k = k0; k <= k1; k++) { const x0 = -40 + k * 40, nx = 134, P = [], TY = [], K = [], I = [], np = PZ.length; for (let i = 0; i <= nx; i++) { const x = x0 + i / nx * 40; PZ.forEach(([z, dy, n]) => { const y = z > 0 ? mark(x) : markYZ(x, z); P.push(x, y + dy, z); TY.push(asf(x), n); const s = 1 - .25 * ss(.3, 2.2, land(x) - y); K.push(s, s, s); }); }
      for (let i = 0; i < nx; i++) for (let j = 0; j < np - 1; j++) { const a = i * np + j, c = a + np; I.push(a, c, a + 1, a + 1, c, c + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('typ', new T.Float32BufferAttribute(TY, 2)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); const N = g.attributes.normal; for (const i of [0, nx]) PZ.forEach(([z], j) => { const x = x0 + i / nx * 40, e = .15, h = z > 0 ? mark : X => markYZ(X, z), n = new T.Vector3(-(h(x + e) - h(x - e)) / (2 * e), 1, z > 1.8 ? 2.5 : .02).normalize(); N.setXYZ(i * np + j, n.x, n.y, n.z); }); const m = this.mesh(g, mm); m.castShadow = false; }
    const vm = vattenMaterial(tema.vatten);
    for (const d of this.vatten) { let xa = d.x0 - .5, xb = d.x1 + .5; while (xa < d.x1 && mark(xa) > d.y - .05) xa += .04; while (xb > d.x0 && mark(xb) > d.y - .05) xb -= .04; const w = xb - xa + .5, cx = (xa + xb) / 2; if (this.o.slem) { const s = this.SL ||= slemMaterial(...this.o.slem), lagg = (g, m, x, y, z, ro) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.renderOrder = ro; this.scen.add(o); return o; }; lagg(new T.PlaneGeometry(w, 8.5).rotateX(-PI / 2), this.SL.y1 ||= s.yta(), cx, d.y, -2.13, 4); lagg(new T.PlaneGeometry(w, 3.6), s.sida(d.y), cx, d.y - 1.7, 2.05, 5); lagg(new T.PlaneGeometry(w - .5, 3.4), s.bak(d.y), cx, d.y - 1.7, -1.5, 1.5).userData.lager = 0; continue; } const g = new T.PlaneGeometry(w, 8.5, 1, 1).rotateX(-PI / 2), o = this.mesh(g, vm, false); o.position.set(cx, d.y, -2.13); const f = this.mesh(new T.PlaneGeometry(w, 3.4), vm, false); f.position.set(cx, d.y - 1.7, 2.04); }
    // gräs och blommor
    for (let x0 = floor(this.minX / 10) * 10; x0 < (this.o.markMax ?? this.maxX) + 10; x0 += 10) { const pk = []; for (let i = 0; i < 300; i++) { const x = x0 + r() * 10, q = r(), z = q < .46 ? 1.42 + r() * .42 : q < .62 ? -1.35 - r() * .6 : -1.7 - r() ** 1.5 * 6.5; if (djup(x) > .03 && z > -3 || this.o.utanGras?.(x, z)) continue; if (asf(x) > .4 && z > -1.6 && z < 1.55) continue; const y = z > 0 ? mark(x) : markYZ(x, z); pk.push([x, y, z, z > 0 ? .20 + r() * .12 : .22 + r() * .22, r() < (tema.gras[2] || .085) ? 1 + floor(r() * 4) : 0]); } if (pk.length) { const o = this.mesh(gras(pk, (x0 | 0) + 3 + (this.o.seed || 0), tema.gras[0], tema.gras[1]), this.gm, false); o.castShadow = false; } }
    // fjärran
    const as = (z, h, f1, f2, sd, st) => { const n = 220, P = [], K2 = [], I = [], a = new T.Color(f1), c = new T.Color(f2), w = 620; for (let i = 0; i <= n; i++) { const x = -170 + i / n * w, y = h * (.55 + .45 * sin(x * .031 * st + sd) * sin(x * .013 * st + sd * 2) + .22 * sin(x * .09 * st + sd * 3) + .08 * sin(x * .31 * st)); P.push(x, y, z, x, -14, z); K2.push(a.r, a.g, a.b, c.r, c.g, c.b); if (i < n) { const q = i * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K2, 3)); g.setIndex(I); const o = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, fog: false })); this.scen.add(o); };
    for (const [z, h, f1, f2, sd, st] of tema.fjärran || []) as(z, h, f1, f2, sd, st);
    // trädridåer längre bort
    for (let i = 0, rn = this.o.ridå ?? 54; i < rn; i++) { const x = this.minX - 30 + i * 7.2 + r() * 4, z = -22 - r() * 24, s = 2 + r() * 1.5, o = this.mesh(this.KF[floor(r() * 3)], this.lm[floor(r() * this.lm.length)], false); o.position.set(x, markYZ(x, z) + 1.4 * s, z); o.scale.set(s, s * (.8 + r() * .4), s); o.receiveShadow = false; }
    const mk = this.o.moln || tema.moln; if (mk !== false) { const mg = sd => { const q = slump(sd), P = [], N = [], I = []; for (let i = 0; i < 9; i++) { const R = 2.2 + q() * 2.6 * (1 - abs(i - 4) / 6), g = new T.IcosahedronGeometry(R, 2), p = g.attributes.position, n = g.attributes.normal, o = P.length / 3, X = (i - 4) * 2.7 + q(), Y = q() * 1.6 + (4 - abs(i - 4)) * .55, Z = (q() - .5) * 3; for (let k = 0; k < p.count; k++) { P.push(p.getX(k) + X, max(-1.1, p.getY(k) * .8 + Y), p.getZ(k) + Z); N.push(p.getX(k) / R, p.getY(k) / R, p.getZ(k) / R); I.push(o + k); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; }, MG = [mg(1), mg(2), mg(3)], cl = mk || ['#ffffff', '#fff2e0', '#c8dcf4'], mm = new T.ShaderMaterial({ fog: false, vertexShader: 'varying vec3 vN; varying float vY; void main(){ vN = normal; vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec3 vN; varying float vY; void main(){ vec3 n = normalize(vN); float l = clamp(dot(n, normalize(vec3(.42, .75, .5))) * .6 + .45, 0., 1.); vec3 c = mix(vec3(${new T.Color(cl[2]).r.toFixed(3)},${new T.Color(cl[2]).g.toFixed(3)},${new T.Color(cl[2]).b.toFixed(3)}), vec3(1., .985, .95), smoothstep(.05, .85, l)); c = mix(c, vec3(${new T.Color(cl[1]).r.toFixed(3)},${new T.Color(cl[1]).g.toFixed(3)},${new T.Color(cl[1]).b.toFixed(3)}), smoothstep(1.5, -1.2, vY) * .55); gl_FragColor = vec4(c, 1.); #include <colorspace_fragment>\n }`.replace(' #include', '\n#include') }); for (let i = 0; i < 16; i++) { const o = new T.Mesh(MG[i % 3], mm), s = 1 + r() * 1.6, z = -105 - r() * 70, x0 = this.minX - 60 + i * 24 + r() * 12; o.scale.setScalar(s); o.position.set(x0, 30 + r() * 34, z); this.scen.add(o); this.rorliga.push(t => { o.position.x = x0 + t * (.25 + .12 * (i % 3)); }); } }
  }
  skog() { const { r, markYZ, lm } = this, [a, b, c, d, e, f] = this.tema.löv; const träd = [[-9, -6, 0, 1.45], [-2.5, -8, 1, 1.3], [16, -8.5, 2, 1.35], [30, -6.5, 1, 1.1], [44, -9, 0, 1.55], [56, -7.5, 2, 1.3], [70, -8.5, 1, 1.45], [82, -7, 2, 1.25], [96, -9, 0, 1.5], [108, -6.8, 1, 1.2], [120, -9, 2, 1.45], [134, -7.6, 0, 1.4]]; for (const [x, z, v, s] of träd) this.träd(x, z, v, s, floor(r() * 3)); for (let x = this.minX + 2; x < this.maxX; x += 3.6 + r() * 4.5) if (this.djup(x) < .02) this.buske(x, -3.8 - r() * 1.6, .8 + r() * .6, floor(r() * 3)); }
  träd(x, z, v = 0, s = 1.3, färg = 0) {
    const { r, markYZ, lm, sm } = this, y = markYZ(x, z), B = this.b(x), h = 2.6, l = (r() - .5) * .4, bark = this.tema.bark || '#7a5236';
    B.mellan([x, y - .3, z], [x + l * .4, y + h * s * .55, z], .30 * s, .20 * s, bark, 1); B.mellan([x + l * .4, y + h * s * .5, z], [x + l, y + h * s * 1.12, z], .20 * s, .13 * s, bark, 1); for (const q of [-1, 1]) B.mellan([x + l * .5, y + h * s * .62, z], [x + l + q * .9 * s, y + h * s * (1.02 + .1 * r()), z + .2], .11 * s, .06 * s, bark, 1);
    const o = this.mesh(this.KR[v % this.KR.length], lm[färg % lm.length]); o.position.set(x + l, y + h * s + .9 * s, z); o.scale.setScalar(s); o.rotation.y = (r() - .5) * .9; return o;
  }
  buske(x, z, s = 1, färg = 0) { const o = this.mesh(this.BU[floor(this.r() * 2)], this.lm[färg % this.lm.length]); o.position.set(x, this.markYZ(x, min(z, 0)), z); o.scale.setScalar(s); o.rotation.y = this.r() * .8 - .4; return o; }
  // ---- plattformar och rörelse ----
  plattform(x0, x1, y, { f = '#c98d4a', f2 = '#8a5a30', typ = 'trä', stolpar = true, z = 1.0, tjock = .12, stolparFärg = null, mt = 1 } = {}) {
    const B = this.b(x0), w = x1 - x0, n = max(1, Math.round(w / .30)), pf = stolparFärg || f2;
    for (let i = 0; i < n; i++) B.lada(w / n - .02, tjock, 2 * z + (this.r() - .5) * .06, i % 2 ? f : f2, mt, laga(x0 + (i + .5) * w / n, y - tjock / 2, -.1, 0, (this.r() - .5) * .012, 0), .02);
    for (const q of [z - .22, -z]) B.lada(w - .1, .16, .1, f2, mt, laga((x0 + x1) / 2, y - tjock - .1, q), .025);
    if (stolpar) for (const x of [x0 + .22, x1 - .22]) for (const q of [z - .34, -z + .14]) { const gy = this.mark(x) - .4, hh = y - .1 - gy; if (hh > .3) B.lada(.17, hh, .17, pf, 1, laga(x, (y - .1 + gy) / 2, q), .03, { ao: .4, y0: -hh / 2, yh: 1.2 }); }
    return this.platta({ x0, x1, y, typ });
  }
  studs(x, y, v, w = 2.6, f1 = '#2c7ee0', f2 = '#233158') {
    const p = this.platta({ x0: x - w / 2, x1: x + w / 2, y: y + .62, typ: 'studs', studs: v }), B = this.b(x);
    B.lagg(new T.TorusGeometry(w / 2, .075, 8, 36).rotateX(PI / 2).scale(1, 1, .72), f1, 0, laga(x, y + .62, -.1)); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + .5; B.mellan([x + cos(a) * w * .47, y + .6, -.1 + sin(a) * w * .34], [x + cos(a) * w * .52, y - .1, -.1 + sin(a) * w * .38], .035, .035, '#cfd4d8', 4, 6); }
    const g2 = new T.RingGeometry(.001, w / 2 - .05, 32, 8).rotateX(-PI / 2).scale(1, 1, .72), bas = g2.attributes.position.array.slice(), o = this.mesh(g2, new T.MeshStandardMaterial({ color: f2, roughness: .6, side: T.DoubleSide })); o.position.set(x, y + .62, -.1);
    this.rorliga.push((t, dt) => { p.dv += (-p.dip * 420 - p.dv * 9) * dt; p.dip += p.dv * dt; if (abs(x - this.KX) > 24 || abs(p.dip) + abs(p.dv) < .002) return; const a = g2.attributes.position; for (let i = 0; i < a.count; i++) { const q = hypot(bas[i * 3], bas[i * 3 + 2] / .72) / (w / 2); a.setY(i, -p.dip * (1 - q * q) - .04 * (1 - q * q)); } a.needsUpdate = true; g2.computeVertexNormals(); }); return p;
  }
  gunga(x, yTopp, { w = 1.7, L = 4.3, amp = .42, freq = 1.28, färg = '#ff5a4e', fas = 0, rep = '#e8dcc0', lian = false } = {}) {
    const p = this.platta({ x0: 0, x1: 0, y: 0, typ: 'gunga', w }), sits = this.obj(B => lian ? B.lada(w, .13, .36, färg, 1, laga(0, -.075, 0), .04) : B.lada(w, .1, .62, färg, 0, laga(0, -.05, 0), .04)), repO = (lian ? [0] : [-w / 2 + .08, w / 2 - .08]).map(q => { const o = this.obj(B => { if (lian) { B.mellan([0, -L, 0], [0, -.06, 0], .06, .038, rep, 4, 7); for (const yy of [-L * .26, -L * .5, -L * .72, -L * .9]) { B.klot(.12, '#3aa83e', 4, laga(.08, yy, .05)); B.klot(.1, '#5ed04c', 4, laga(-.07, yy - .14, .02)); } } else { for (const d of [.22, -.22]) B.mellan([0, -L, d], [0, 0, d * .25], .022, .022, rep, 4, 6); B.klot(.1, '#c88a3a', 4, laga(0, 0, 0)); } }); o.position.set(x + q, yTopp, -.1); return o; }); p.yAt = () => p.cy; p.cy = 0;
    this.rorliga.push((t, dt) => { const a = amp * sin(t * freq + fas), X = x + sin(a) * L, Y = yTopp - cos(a) * L + .05; p.vx = p.cx === undefined ? 0 : X - p.cx; p.vy = Y - p.cy; p.cx = X; p.cy = Y; p.x0 = X - w / 2 - .05; p.x1 = X + w / 2 + .05; p.dv += (-p.dip * 90 - p.dv * 8) * dt; p.dip += p.dv * dt; sits.position.set(X, Y, -.1); for (const o of repO) o.rotation.z = a; }); return p;
  }
  // rörlig plattform: flotte, hiss eller svävande moln som glider fram och tillbaka
  mover(x0, x1, y, { dx = 0, dy = 0, T = 4, fas = 0, fasY = 1.57, f = '#c98d4a', f2 = '#8a5a30', mt = 1, z = 1.0, tjock = .22, form = 'flotte' } = {}) {
    const w = x1 - x0, cx = (x0 + x1) / 2, B = new Bygg(floor(this.r() * 999)), n = max(1, Math.round(w / .32));
    for (let i = 0; i < n; i++) B.lada(w / n - .02, tjock, 2 * z + (this.r() - .5) * .05, i % 2 ? f : f2, mt, laga(-w / 2 + (i + .5) * w / n, -tjock / 2, -.1), .03);
    for (const q of [z - .22, -z]) B.lada(w - .06, .16, .1, f2, mt, laga(0, -tjock - .1, q), .025);
    if (form === 'hiss') for (const q of [z - .3, -z + .1]) B.mellan([0, -tjock, q], [0, tjock + 7, q], .028, .028, '#cfd4d8', 4, 6);
    if (form === 'moln') for (const [qx, qy, qz, r] of [[-w * .3, -.32, -.1, .36], [w * .28, -.34, -.1, .4], [0, -.44, -.1, .48]]) B.klot(r, f2, 0, laga(qx, qy, qz), 1);
    const o = this.mesh(B.geo(), this.sm), p = this.platta({ x0, x1, y, typ: 'gunga', w }); p.yAt = () => p.cy; p.cy = y;
    this.rorliga.push(t => { const a = t * PI * 2 / T + fas, X = cx + dx * sin(a), Y = y + dy * sin(a + fasY); p.vx = p.cx === undefined ? 0 : X - p.cx; p.vy = p.cy === undefined ? 0 : Y - p.cy; p.cx = X; p.cy = Y; p.x0 = X - w / 2 - .04; p.x1 = X + w / 2 + .04; o.position.set(X, Y, 0); }); return p;
  }
  // studsande jättesvamp
  svamp(x, yBase, v = 17, { r = 1.0, f1 = '#e8457a', f2 = '#ffe6d8', prick = '#fff6ea', lys = '#ff9ae0' } = {}) {
    const w = r * 1.5, p = this.platta({ x0: x - w / 2, x1: x + w / 2, y: yBase + r, typ: 'studs', studs: v }), B = new Bygg(floor(this.r() * 999));
    B.ror(r * .24, r * .36, .64 * r, f2, 0, laga(0, .32 * r, 0), 14);
    B.lagg(new T.SphereGeometry(r, 22, 12, 0, PI * 2, 0, PI * .56).scale(1, .62, .8), f1, 0, laga(0, .42 * r, 0));
    for (let i = 0; i < 10; i++) { const az = i * 2.4, el = .34 + .46 * ((i * 3) % 4) / 3, cx = cos(az) * cos(el), cy = sin(el), cz = sin(az) * cos(el); B.klot(r * (.08 + .05 * (i % 3)), prick, 0, laga(cx * r * .97, .42 * r + cy * r * .61, cz * r * .77), 1); }
    const o = this.mesh(B.geo(), this.sm); o.position.set(x, yBase, 0);
    this.rorliga.push((t, dt) => { p.dv += (-p.dip * 380 - p.dv * 9) * dt; p.dip += p.dv * dt; if (abs(x - this.KX) > 24) return; const s = clamp(p.dip, -.2, .35); o.scale.set(1 + s * .7, 1 - s * 1.1, 1 + s * .7); });
    this.glöd(x, yBase + .5 * r, .55, r * 1.9, lys); return p;
  }
  // snötäckt gran
  gran(x, z, s = 1, f1 = '#15604e', f2 = '#eaf6ff') { const y = this.markYZ(x, z), B = this.b(x); B.mellan([x, y - .3, z], [x, y + 1.1 * s, z], .17 * s, .12 * s, this.tema.bark || '#4a3a4a', 1, 8); for (let i = 0; i < 4; i++) { const yy = y + (.8 + i * .68) * s, rr = (1.08 - i * .22) * s, hh = (.95 - i * .08) * s; B.lagg(new T.ConeGeometry(rr, hh, 10), f1, 0, laga(x, yy + hh * .32, z, 0, i * .7, 0)); B.lagg(new T.ConeGeometry(rr * .66, hh * .42, 10), f2, 0, laga(x, yy + hh * .62, z, 0, i * .7 + .4, 0)); } }
  // palm
  palm(x, z, s = 1) { const y = this.markYZ(x, z), B = this.b(x), bark = this.tema.bark || '#8a6038', löv = this.tema.löv; let px = x, py = y; const dx = (this.r() - .5) * .6; for (let i = 0; i < 6; i++) { const nx = px + dx * s * .2, ny = py + .7 * s, k = 1 - i * .06; B.mellan([px, py - .1, z], [nx, ny, z], .2 * s * k, .15 * s * k, bark, 1, 8); px = nx; py = ny; } for (let i = 0; i < 8; i++) { const a = i * PI / 4 + .3, ex = px + cos(a) * 1.9 * s, ey = py + .3 * s - abs(sin(a)) * .3 * s + sin(a) * .5 * s, ez = z + sin(a * 1.7) * .9 * s, mx = (px + ex) / 2, my = py + .45 * s, mz = (z + ez) / 2; B.mellan([px, py, z], [mx, my, mz], .05 * s, .1 * s, löv[i % 3], 0, 5).mellan([mx, my, mz], [ex, ey, ez], .1 * s, .025 * s, löv[(i + 1) % 3], 0, 5); } for (let i = 0; i < 3; i++) B.klot(.17 * s, '#6a4a2a', 4, laga(px + cos(i * 2.1) * .22 * s, py - .12 * s, z + .16), 1); }
  // gemensam ställning som håller gungor (som på skolgården)
  ställning(x0, x1, y, färg = '#1f9a52', c2 = '#ffd23f') { const B = this.b(x0); for (const x of [x0, x1]) { for (const q of [1, -1]) B.mellan([x, this.land(x) - .5, q * 1.15 - .1], [x, y, -.1], .13, .11, färg, 4, 12); } B.mellan([x0 - .3, y, -.1], [x1 + .3, y, -.1], .13, .13, c2, 4, 14); }
  // ---- samla ----
  rad(x0, y0, x1, y1, n, h = 0) { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0; this.stjarnor.push([mix(x0, x1, t), mix(y0, y1, t) + 4 * h * t * (1 - t)]); } }
  äpple(x, y) { this.applen.push([x, y]); }
  bokstav(c, x, y, f1 = '#2a1a5e', f2 = '#ffc21f') {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'); g.font = '900 190px ui-rounded,system-ui,"Segoe UI",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 30; g.strokeStyle = f1; g.strokeText(c, 128, 140); g.lineWidth = 12; g.strokeStyle = '#ffffff'; g.strokeText(c, 128, 140); g.fillStyle = f2; g.fillText(c, 128, 140); g.fillStyle = '#ffffff90'; g.fillText(c, 124, 134);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = new T.MeshStandardMaterial({ map: t, transparent: true, alphaTest: .04, roughness: .35, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .22, side: T.DoubleSide }), g2 = new T.Group(), mesh = new T.Mesh(new T.PlaneGeometry(1.2, 1.2), m); mesh.castShadow = true; g2.add(mesh); g2.position.set(x, y, .15); g2.scale.setScalar(.75); this.scen.add(g2); const rita = c => { g.clearRect(0, 0, 256, 256); g.lineWidth = 30; g.strokeStyle = f1; g.strokeText(c, 128, 140); g.lineWidth = 12; g.strokeStyle = '#ffffff'; g.strokeText(c, 128, 140); g.fillStyle = f2; g.fillText(c, 128, 140); g.fillStyle = '#ffffff90'; g.fillText(c, 124, 134); t.needsUpdate = true; }; const b = { byt: rita, c, x, y, g: g2, tagen: 0 }; this.bokst.push(b); return b;
  }
  // ---- rullande hinder: tunna, sten, snöboll, kula, hjul ----
  hinder(x, vx, typ = 'tunna', { a, b, r = .42, z = .3 } = {}) {
    let o;
    if (typ === 'tunna') o = this.obj(B => { B.ror(r * .93, r * .93, .9, '#b86a2a', 1, laga(0, 0, 0, PI / 2), 18); for (const q of [-.36, 0, .36]) B.lagg(new T.TorusGeometry(r * .975, .04, 8, 24), '#3a4152', 4, laga(0, 0, q)); B.ror(r * .78, r * .78, .94, '#8a4c20', 1, laga(0, 0, 0, PI / 2), 16); });
    else if (typ === 'sten') o = this.obj(B => { B.klot(r, '#9a7a5a', 5, laga(0, 0, 0), 1); for (let i = 0; i < 4; i++) { const a2 = i * 1.7, e = i * .9; B.klot(r * .34, '#bba37c', 5, laga(cos(a2) * r * .68, sin(e) * r * .5, sin(a2) * r * .68), 1); } for (let i = 0; i < 3; i++) B.klot(r * .30, '#4f9a3a', 5, laga(cos(i * 2.1) * r * .5, r * .72, sin(i * 2.1) * r * .5), 1); });
    else if (typ === 'snö') o = this.obj(B => { B.klot(r, '#f2f8ff', 0, laga(0, 0, 0), 2); for (let i = 0; i < 5; i++) B.klot(r * .26, '#cfe2f6', 5, laga(cos(i * 1.3) * r * .72, sin(i * 2.2) * r * .5, sin(i * 1.3) * r * .72), 1); });
    else if (typ === 'kula') o = this.obj(B => { B.klot(r, '#f0b436', 4, laga(0, 0, 0), 2); B.lagg(new T.TorusGeometry(r * 1.02, .05, 8, 24), '#8a5a16', 4, laga(0, 0, 0)); for (let i = 0; i < 4; i++) B.lada(.07, .07, .06, '#8a5a16', 4, laga(cos(i * PI / 2) * r, sin(i * PI / 2) * r, .44, 0, 0, i), .01); });
    else o = this.obj(B => { B.ror(r, r, .22, '#f0a830', 4, laga(0, 0, 0, PI / 2), 26); for (let i = 0; i < 10; i++) { const a2 = i / 10 * PI * 2; B.lada(.14, .14, .22, '#e0901e', 4, laga(cos(a2) * r * 1.05, sin(a2) * r * 1.05, 0, 0, 0, a2), .03); } for (let i = 0; i < 3; i++) B.lada(r * 1.7, .08, .2, '#8a5a16', 4, laga(0, 0, .1, 0, 0, i * PI / 3), .03); B.lagg(new T.TorusGeometry(r * .42, .08, 8, 20), '#8a5a16', 4, laga(0, 0, .12)); });
    this.scen.add(o); const h = { x, y: this.mark(x) + r, r, vx, a: a ?? x - 7, b: b ?? x + 7, o, typ, borta: 0, z }; this.hot.push(h); return h;
  }
  // ---- ljus och dekor ----
  glöd(x, y, z, r, färg = '#ffd27a') { const m = glödM(färg), o = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), m); o.position.set(x, y, z); o.renderOrder = 3; this.scen.add(o); return o; }
  lykta(x, z = -1.8, h = 2.8, färg = '#ffcf6a', stolpe = '#2a3340') { const B = this.b(x), y = this.markYZ(x, z); B.ror(.05, .075, h, stolpe, 4, laga(x, y + h / 2, z), 10).ror(.05, .26, .12, stolpe, 4, laga(x, y + h + .06, z), 8).ror(.12, .19, .36, '#fff1c4', 8, laga(x, y + h - .22, z), 8); return this.glöd(x, y + h - .22, z + .3, 1.1, färg); }
  skylt(text, x, y, z, w = 6.4, färg = '#22303a') { const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const g = c.getContext('2d'); g.fillStyle = färg; g.font = '800 92px "Segoe UI","Helvetica Neue",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; try { g.letterSpacing = '8px'; } catch {} g.fillText(text, 512, 68); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const o = this.mesh(new T.PlaneGeometry(w, w * .125), new T.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: .9 }), false); o.position.set(x, y, z); return o; }
  // ---- målet: en lysande ringport ----
  port(x, y, f1 = '#ffd23f', f2 = '#ff5f8a') {
    const B = this.b(x), g = new T.Group(); g.position.set(x, y + 1.25, .1); const ring = this.mesh(new T.TorusGeometry(1.08, .13, 14, 40), new T.MeshStandardMaterial({ color: f1, metalness: .65, roughness: .25, emissive: f1, emissiveIntensity: .35 })); ring.castShadow = true;
    const inner = new T.Mesh(new T.CircleGeometry(.98, 40), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uT: { value: 0 }, a: { value: new T.Color(f2) }, b: { value: new T.Color('#ffffff') } }, vertexShader: 'varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; uniform float uT; uniform vec3 a, b; void main(){ float r = length(u), an = atan(u.y, u.x); float s = sin(an * 3. + r * 9. - uT * 2.6) * .5 + .5; float m = smoothstep(1., .82, r) * (.25 + .75 * s * s) * smoothstep(.0, .3, r + .25); gl_FragColor = vec4(mix(a, b, s * r) * m * 1.25, m * .92); }' })); inner.renderOrder = 2; g.add(ring, inner);
    for (const q of [-1.25, 1.25]) { B.ror(.11, .14, 2.5, '#d8dde0', 5, laga(x + q, y + 1.25, .02), 10).klot(.19, f1, 4, laga(x + q, y + 2.55, .02), 2); }
    B.lada(3.0, .18, .5, '#d8dde0', 5, laga(x, y + .09, 0), .04);
    this.scen.add(g); this.mål = { x, y: y + .55, g, ring }; this.rorliga.push((t, dt) => { inner.material.uniforms.uT.value = t; g.rotation.y = sin(t * .9) * .28; ring.position.y = sin(t * 1.6) * .05; }); return this.mål;
  }
  // ---- allt färdigt: slå ihop de fasta bitarna ----
  slut() {
    if (this.har) for (let x = -10; x < this.maxX + 10; x += 9 + this.r() * 9) { const o = this.buske(x, 4.6 + this.r() * .8, 1.0 + this.r() * .5, floor(this.r() * this.lm.length)); o.position.y = this.mark(x) - 1.75 - this.r() * .3; o.castShadow = false; }
    for (const B of this.BB.values()) { const m = B.geo(); if (m.attributes.position.count) this.mesh(m, this.sm); }
    const fram = new T.MeshBasicMaterial({ color: 0xffffff }); fram.opacity = 1;
    sumMål(this);
    return { tema: this.tema, mark: this.mark, markYZ: this.markYZ, land: this.land, plattor: this.plattor, stjarnor: this.stjarnor, applen: this.applen, hot: this.hot, bokst: this.bokst, hage: [], mål: this.mål, malText: this.malText, ord: this.ord || '', tunnel: { x0: 1e9, x1: -1e9, h: 0, fram }, vatten: this.vatten, slut: this.maxX, minX: this.minX, maxX: this.maxX, kattPos: this.kattPos || [], strålar: this.strålar || [], uppdatera: (t, dt, kx = 0) => { this.KX = kx; for (const f of this.rorliga) f(t, dt); } };
  }
}
function sumMål(v) { if (!v.mål) { /* ingen port: ska inte hända */ } }
const glödTex = new Map();
/** Skenen är starkare när filmbilden tonar dem. Anropas när kvaliteten sänks under spelets gång. */
export const glödStyrka = () => { for (const m of glödTex.values()) m.color.setScalar(K.film ? 1.25 : 1); };
function glödM(färg) { if (!glödTex.has(färg)) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64), col = new T.Color(färg); const rgb = `${(col.r * 255) | 0},${(col.g * 255) | 0},${(col.b * 255) | 0}`; gr.addColorStop(0, `rgba(${rgb},.85)`); gr.addColorStop(.35, `rgba(${rgb},.35)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; glödTex.set(färg, new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); glödTex.get(färg).color.setScalar(K.film ? 1.25 : 1); } return glödTex.get(färg); }
