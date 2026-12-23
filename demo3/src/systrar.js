// Livet mellan systrarna: Alma kickar boll och Luna sjunger när de stannar, de håller varandra i handen i lugna partier,
// pekar på hemligheter, vinglar vid kanter, visar miner och dansar när banan är klar. main.js frågar av[vem] när figurerna ritas.
import * as T from 'three';
const { sin, cos, PI, abs, max, min, hypot, sign, floor, exp, random } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t, mjuk = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt));
const VANTA = 1.5; // så länge står de stilla innan de hittar på något
// Lunas visa: steg i skalan och längd i åttondelar. Tonarten hämtas ur banans egen musik
const VISA = [[2, 2], [3, 1], [4, 3], [3, 1], [2, 1], [1, 2], [0, 4], [-9, 2], [1, 2], [2, 1], [3, 3], [2, 1], [4, 1], [5, 2], [4, 4], [-9, 2], [5, 2], [4, 1], [3, 3], [4, 1], [3, 1], [1, 2], [2, 4], [-9, 2], [3, 2], [2, 1], [1, 3], [2, 1], [1, 1], [0, 6], [-9, 6]];
const NOTF = ['#ffb0e0', '#a8f0ff', '#ffe58a', '#c8b0ff'];

export function systrar({ scen, P, FL, ljud }) {
  // ---- bollen ----
  const g = new T.IcosahedronGeometry(.15, 5).toNonIndexed(), hörn = new T.IcosahedronGeometry(1, 0).attributes.position, H = []; for (let i = 0; i < hörn.count; i++) { const v = new T.Vector3().fromBufferAttribute(hörn, i).normalize(); if (!H.some(q => q.distanceTo(v) < .1)) H.push(v); }
  { const p = g.attributes.position, f = new Float32Array(p.count * 3), m = new T.Vector3(); for (let i = 0; i < p.count; i += 3) { m.set(0, 0, 0); for (let k = 0; k < 3; k++) m.add(new T.Vector3().fromBufferAttribute(p, i + k)); m.normalize(); const d = max(...H.map(h => h.dot(m))), s = d > .935 ? .03 : .92; for (let k = 0; k < 9; k++) f[i * 3 + k] = s; } g.setAttribute('color', new T.BufferAttribute(f, 3)); const n = p.clone(); g.setAttribute('normal', n); for (let i = 0; i < n.count; i++) { m.fromBufferAttribute(n, i).normalize(); n.setXYZ(i, m.x, m.y, m.z); } }
  const boll = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .45, emissive: '#30343c' })); boll.castShadow = true; boll.visible = false; scen.add(boll); const B = { lage: 0, s: 0, T: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, ph: 0 };
  // ---- noterna som stiger ur sången ----
  const notT = typ => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'); q.lineCap = 'round'; for (const [f, w] of [['#2a1a4a', 10], ['#ffffff', 0]]) { q.fillStyle = q.strokeStyle = f; const hv = (x, y) => { q.beginPath(); q.ellipse(x, y, 19 + w / 2, 14 + w / 2, -.4, 0, 6.3); q.fill(); }, st = (a, b, x, y, l) => { q.lineWidth = l + w; q.beginPath(); q.moveTo(a, b); q.lineTo(x, y); q.stroke(); }; if (typ) { hv(36, 98); hv(88, 88); st(52, 94, 52, 34, 8); st(104, 84, 104, 24, 8); st(52, 36, 104, 26, 15); } else { hv(48, 96); st(64, 92, 64, 24, 8); q.lineWidth = 9 + w; q.beginPath(); q.moveTo(64, 26); q.quadraticCurveTo(72, 48, 96, 58); q.stroke(); } } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }, NT = [notT(0), notT(1)];
  const noter = Array.from({ length: 9 }, (_, i) => { const o = new T.Sprite(new T.SpriteMaterial({ map: NT[i % 2], transparent: true, depthWrite: false, fog: false })); o.visible = false; o.renderOrder = 6; scen.add(o); return { o, t: 9, x: 0, y: 0, d: 1 }; }); let ni = 0;
  const not = (x, y, z, d) => { const n = noter[ni++ % noter.length]; Object.assign(n, { t: 0, x, y, z, d, s: .26 + random() * .10 }); n.o.material.color.set(NOTF[ni % 4]); };

  const av = { alma: {}, luna: {} }, A = { T: 0, akt: 0, hand: 0, kast: 0, kastare: null, peka: 0, mal: null, sett: null, V: 0, Vi: 0, Vn: 0, mun: 0, munM: 0, slut: 0 }; const vin = { alma: new T.Vector3(), luna: new T.Vector3() }; let nar = 0, sang = 0;
  const plats = (q, x, y, z, ut) => { const f = FL[q], c = cos(f.yaw), s = sin(f.yaw); return ut.set(f.pos.x + c * x + s * z, f.pos.y + y, f.pos.z - s * x + c * z); }, v1 = new T.Vector3(), v2 = new T.Vector3();
  const HOJD = [.36, .36, .86, 1.80], FRAM = [.42, .42, .36, .13], typ = k => [0, 1, 0, 2, 1, 0, 3, 1][((k % 8) + 8) % 8];
  // bollen: en båge mellan varje tillslag, sedan fri när hon springer iväg
  const bollSteg = (dt, t, pa, S, golv) => {
    if (pa && FL.alma.mesh.visible) { if (B.lage !== 1) { B.lage = 1; B.ph = .35; B.s = 0; } const T0 = .60, f = floor(B.ph); B.ph += dt / T0; const k = floor(B.ph), u = B.ph - k, a = typ(k), b = typ(k + 1), sx = q => q === 0 ? -.10 : q === 1 ? .10 : q === 2 ? -.09 : 0; if (k !== f) { ljud.boll(a); if (a === 3) P.ring(boll.position.x, boll.position.y, '#ffffff', .12, 1.6); }
      const y = mix(HOJD[a], HOJD[b], u) + (HOJD[a] > 1.5 || HOJD[b] > 1.5 ? 1.9 : 2.6) * u * (1 - u); plats('alma', mix(sx(a), sx(b), u), y, mix(FRAM[a], FRAM[b], u), v1); B.s = min(1, B.s + dt * 5); B.vx = (v1.x - B.x) / max(dt, .004); B.x = v1.x; B.y = v1.y; B.z = v1.z; boll.rotation.x += dt * 5; boll.rotation.z -= dt * 2; }
    else if (B.lage === 1) { B.lage = 2; B.T = 0; B.vx = (S.dir || 1) * (6 + random() * 2) + S.vx * .4; B.vy = 4.6; B.vz = -.6; ljud.boll(9); P.ring(B.x, B.y, '#ffffff', .2, 3); }
    else if (B.lage === 2) { B.T += dt; B.vy -= 19 * dt; B.x += B.vx * dt; B.y += B.vy * dt; B.z = mix(B.z, -.5, dt); const m = golv(B.x, B.y + .3) + .15; if (B.y < m && B.vy < 0 && B.y > m - 1) { B.y = m; if (B.vy < -2) ljud.boll(8); B.vy *= -.62; B.vx *= .85; } boll.rotation.z -= B.vx * dt * 5; if (B.T > 1.7) B.s = max(0, B.s - dt * 5); if (B.T > 1.9 && B.s <= 0) { B.lage = 0; P.gnistor(B.x, B.y, 6, '#ffffff', 2); } }
    boll.visible = B.lage > 0 && B.s > .01; boll.position.set(B.x, B.y, B.z); boll.scale.setScalar(max(.001, B.s)); };
  // sången: följer musikens åttondelar när ljudet är på, annars en egen klocka
  const sangSteg = (dt, t, pa, bana) => { sang = pa ? sang + dt : 0; if (!pa) { A.V = 0; A.Vi = 0; A.munM = 0; A.sl = undefined; } else { const S8 = ljud.attondel(); A.V -= dt / S8; if (A.V <= 0) { const [n, l] = VISA[A.Vi++ % VISA.length]; A.V += l; A.munM = n < -5 ? 0 : 1; A.munT = l * S8; if (n > -5) { ljud.sjung(n, l * S8); const f = FL.luna; plats('luna', .10, 1.52, .30, v2); not(v2.x, v2.y, v2.z, f.yaw > 0 ? 1 : -1); } } A.munT -= dt; if (A.munT < .12) A.munM = 0; bana.sjunger?.(FL.luna.pos.x, FL.luna.pos.y, sang); } A.mun = mjuk(A.mun, A.munM, 16, dt);
    for (const n of noter) { if (n.t > 2.2) { n.o.visible = false; continue; } n.t += dt; const u = n.t / 2.2; n.o.visible = true; n.o.position.set(n.x + n.d * u * .9 + .12 * sin(n.t * 5 + n.s * 40), n.y + u * 1.7, n.z + .1); n.o.material.rotation = .25 * sin(n.t * 4 + n.s * 30); n.o.material.opacity = min(1, n.t * 7) * clamp((1 - u) * 2.4); n.o.scale.setScalar(n.s * (.5 + min(1, n.t * 5) * .5) * (1 + u * .5)); } };

  return { av, get nar() { return nar; }, get hinder() { return A.akt; }, A, B, boll, noter,
    // den ena kastar den andra: kastaren slänger upp armarna
    kast(fran, till) { A.kast = .42; A.kastare = fran; A.kastad = till; },
    nolla() { A.T = A.akt = A.kast = A.slut = 0; nar = 0; if (B.lage) { B.lage = 0; B.s = 0; } },
    // c: { S, spelar, klar (sekunder sedan målet, eller -1), foljare, borta, folj, golv, inp, lugn, oro, hemlig, bana }
    steg(dt, t, c) {
      const { S, foljare: fv, folj: F } = c, led = S.vem, ens = c.borta; for (const q of ['alma', 'luna']) av[q] = {}; const par = !ens && F.mark && abs(F.y - S.y) < .5;
      const stilla = c.spelar && S.mark && !c.inp && abs(S.vx) < .2 && S.dod <= 0 && !S.fast && !S.simma && !S.kryp && !S.rutsch && !S.vatten && !S.hang && !(S.p && S.p.typ === 'gunga'), oro = c.spelar ? c.oro : 0;
      // vingla på kanten
      let kant = 0; if (stilla && S.p) { const h = S.x - S.p.x0, v = S.p.x1 - S.x; if (v < .22 && c.golv(S.p.x1 + .5, S.y) < S.y - .9) kant = 1; else if (h < .22 && c.golv(S.p.x0 - .5, S.y) < S.y - .9) kant = -1; }
      if (stilla && !kant && oro < .3) A.T += dt; else A.T = stilla ? min(A.T, .3) : 0; const akt = A.T > VANTA; if (akt && !A.akt) A.start = t; A.akt = akt ? 1 : 0; const V = (A.T - VANTA) % 17, paus = akt && V > 10.5; /* efter en stund med boll och sång dansar de en vers tillsammans */
      // glädjedansen när banan är klar
      const dans = c.klar > .55 && S.mark && !c.fall;
      // handen i handen i lugna partier
      const hd = c.spelar && c.lugn && par && S.mark && !S.rutsch && !akt && oro < .3 && S.dod <= 0; nar = mjuk(nar, hd ? 1 : 0, hd ? 3.2 : 7, dt); if (nar < .01) nar = 0;
      if (nar > .05 && par) { const a = FL[led], b = FL[fv]; v1.set((a.pos.x + b.pos.x) / 2, (a.pos.y + b.pos.y) / 2 + .84 + .03 * sin(t * 3), (a.pos.z + b.pos.z) / 2 + .16); for (const [q, o] of [[led, b], [fv, a]]) { const f = FL[q]; av[q].hand = { p: v1, k: clamp(nar * 1.4 - .3) * (hypot(a.pos.x - b.pos.x, a.pos.y - b.pos.y) < 1.15 ? 1 : 0), sida: (o.pos.x - f.pos.x) * cos(f.yaw) > 0 ? 'L' : 'R' }; } }
      // peka på något gömt i närheten
      const m = c.spelar ? c.hemlig : null, pv = ens ? led : fv, kan = m && S.dod <= 0 && FL[pv].pos && (ens ? stilla : F.mark) && oro < .6; if (m && m !== A.sett && kan) { A.sett = m; ljud.oj(); } if (!m) A.sett = null; A.peka = mjuk(A.peka, kan ? 1 : 0, 9, dt); if (m) A.mal = m;
      if (A.peka > .03 && A.mal) { const f = FL[pv], dx = A.mal.x - f.pos.x; av[pv].hand = { p: vin[pv].set(A.mal.x, A.mal.y, f.pos.z + .6), k: A.peka, peka: 1, sida: dx * cos(f.yaw) > 0 ? 'L' : 'R' }; av[pv].blick = [clamp(dx * .3, -1, 1), clamp((A.mal.y - f.pos.y - 1.4) * -.25, -1, .6)]; av[pv].min = 'oj'; }
      if (paus) { for (const q of ['alma', 'luna']) if (!ens || led === q) { const v = q === 'alma', hv = FL[q].pos.x < FL[v ? 'luna' : 'alma'].pos.x || ens; Object.assign(av[q], { akt: 'dans', dT: V - 10.5, sn: 0, min: 'glad', hand: null, vandMot: (hv ? 1 : -1) * .22 }); } }
      else if (akt) { if (!ens || led === 'alma') Object.assign(av.alma, { akt: 'boll', bk: B.ph, typ, hand: null, min: 'fokus', vandMot: (FL.alma.pos.x < FL.luna.pos.x || ens ? 1 : -1) * .5 }); if (!ens || led === 'luna') Object.assign(av.luna, { akt: 'sang', hand: null, min: 'sjung', munK: A.mun, vandMot: (FL.luna.pos.x < FL.alma.pos.x || ens ? 1 : -1) * .35 }); }
      else if (kant) { av[led].akt = 'vingla'; av[led].kant = kant * S.dir; av[led].min = 'radd'; }
      if (dans) { A.slut += dt; const d = A.slut; for (const q of ['alma', 'luna']) { const v = q === 'alma', p = (d + (v ? 0 : 1.1)) % 5.2, sn = p > 4.2 && p < 5.1 ? (p - 4.2) / .9 : 0, e = sn * sn * (3 - 2 * sn); Object.assign(av[q], { akt: 'dans', dT: d, sn: sn > 0 ? sin(sn * PI) : 0, min: 'glad', hand: null, vandMot: (v ? .3 : -.2) + e * PI * 2 }); } } else A.slut = 0;
      if (A.kast > 0) { A.kast -= dt; Object.assign(av[A.kastare], { akt: 'kast', min: 'glad', hand: null }); av[A.kastad].min = 'glad'; }
      for (const q of ['alma', 'luna']) { const a = av[q]; if (!a.min) a.min = oro > .3 ? 'radd' : c.spelar && S.kedja >= 5 ? 'glad' : c.lugn && c.spelar ? 'forundran' : null; }
      bollSteg(dt, t, av.alma.akt === 'boll' && !(ens && led !== 'alma'), S, c.golv); sangSteg(dt, t, av.luna.akt === 'sang' && !(ens && led !== 'luna'), c.bana);
      // eldflugor i lugna partier
      if (c.lugn && c.spelar && random() < dt * 7) P.ny({ x: S.x + (random() - .5) * 13, y: S.y + random() * 4.5, z: -1.5 + random() * 2.5, vx: (random() - .5) * .6, vy: .15 + random() * .35, dr: .1, s: .10 + random() * .10, k: 1, a: .9, T: 2.6, f: random() < .6 ? '#fff0a8' : '#a8fff0' });
    } };
}
