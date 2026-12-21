// Alma & Luna – figurerna. Allt byggs av enkla former med tecknad ton och mörk kontur.
import * as THREE from 'three';

const { sin, cos, PI, max, min } = Math;

// Tecknad skuggning: tre tonsteg i stället för mjuka övergångar.
const ton = (() => { const d = new Uint8Array([90, 170, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const MC = {};
export function mat(f, o = {}) { const k = f + JSON.stringify(o); return MC[k] || (MC[k] = new THREE.MeshToonMaterial({ color: f, gradientMap: ton, ...o })); }
const kontur = new THREE.MeshBasicMaterial({ color: '#3a2030', side: THREE.BackSide });
const MM = {};
// mjukt material för figurerna (som i Yooka-Laylee): ljus, lite glans, ingen hård kontur
export function mjuk(f) { return MM[f] || (MM[f] = new THREE.MeshStandardMaterial({ color: f, roughness: .5, metalness: 0 })); }

// Lägger till en form + en något större baksida som blir en kontur.
function del(geo, farg, foralder, pos = [0, 0, 0], skala = [1, 1, 1], tjock = .035) {
  tjock *= .45; const m = new THREE.Mesh(geo, mjuk(farg)); m.position.set(...pos); m.scale.set(...skala); m.castShadow = true; foralder.add(m);
  if (tjock) { const k = new THREE.Mesh(geo, kontur); const s = 1 + tjock / Math.max(.08, geo.boundingSphere ? geo.boundingSphere.radius : (geo.computeBoundingSphere(), geo.boundingSphere.radius)); k.scale.setScalar(s); m.add(k); }
  return m;
}
const klot = (r, w = 20, h = 14) => new THREE.SphereGeometry(r, w, h);
const kapsel = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 12);

/* ---------------- tjejerna ---------------- */
// Alma: minst (11 år), svart långt hår, ljusblå tröja, orange halsduk som fladdrar.
// Luna: störst (14 år), brunt vågigt hår, lila huvtröja, rosa paraply.
export const TJEJER = [
  { namn: 'Alma', hojd: .9, bredd: .55, fart: 7.6, hy: '#f1c6a4', har: '#1d1622', troja: '#8fcdf5', byxor: '#2e3a66', sko: '#ffffff', signatur: '#ff8a2a', skala: .78 },
  { namn: 'Luna', hojd: 1.45, bredd: .6, fart: 6.6, hy: '#eebf9c', har: '#7a4a2a', troja: '#9a6ae0', byxor: '#f2f2f6', sko: '#3a2a4a', signatur: '#ff6fae', skala: 1.08 },
];

export function byggTjej(i) {
  const T = TJEJER[i], g = new THREE.Group(), k = new THREE.Group(); g.add(k);
  const s = T.skala; k.scale.setScalar(s);
  // proportioner (före skalning): stort huvud, kort kropp
  const ben = [], arm = [];
  for (const sida of [-1, 1]) {
    const b = new THREE.Group(); b.position.set(sida * .12, .5, 0); k.add(b);
    del(kapsel(.085, .3), T.byxor, b, [0, -.22, 0]); del(klot(.11, 12, 8), T.sko, b, [0, -.46, .05], [1, .7, 1.4]); ben.push(b);
    const a = new THREE.Group(); a.position.set(sida * .25, .88, 0); k.add(a);
    del(kapsel(.065, .24), T.troja, a, [0, -.16, 0]); del(klot(.07, 10, 8), T.hy, a, [0, -.34, 0], [1, 1, 1], .02); arm.push(a);
  }
  const kropp = del(kapsel(.2, .26), T.troja, k, [0, .74, 0], [1.05, 1, .85]);
  if (i === 1) del(new THREE.TorusGeometry(.17, .05, 8, 16), T.troja, k, [0, .92, -.12], [1, 1, 1], .02).rotation.x = PI / 2.4; // luva
  const huvud = new THREE.Group(); huvud.position.set(0, 1.32, 0); k.add(huvud);
  del(klot(.36), T.hy, huvud);
  // ögon: stora, glansiga
  for (const sida of [-1, 1]) {
    const o = new THREE.Group(); o.position.set(sida * .13, .02, .3); o.rotation.y = sida * .25; huvud.add(o);
    del(klot(.085, 14, 10), '#ffffff', o, [0, 0, 0], [1, 1.25, .5], .015);
    const p = new THREE.Mesh(klot(.055, 12, 8), new THREE.MeshBasicMaterial({ color: i ? '#5a3a1a' : '#1a1a2a' })); p.scale.set(1, 1.3, .5); p.position.z = .03; o.add(p);
    const gl = new THREE.Mesh(klot(.02, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' })); gl.position.set(.02, .03, .06); o.add(gl);
  }
  const mun = new THREE.Mesh(new THREE.TorusGeometry(.05, .012, 6, 12, PI), new THREE.MeshBasicMaterial({ color: '#7a2a3a' })); mun.rotation.z = PI; mun.position.set(0, -.15, .33); huvud.add(mun);
  for (const sida of [-1, 1]) { const r = new THREE.Mesh(klot(.05, 10, 6), new THREE.MeshBasicMaterial({ color: '#ff9aa8', transparent: true, opacity: .5 })); r.scale.set(1, .6, .3); r.position.set(sida * .2, -.08, .29); huvud.add(r); }
  // hår
  del(klot(.39), T.har, huvud, [0, .07, -.06], [1, .95, 1]);
  del(klot(.2, 12, 8), T.har, huvud, [-.12, .24, .2], [1.2, .5, .6], .02); // lugg
  del(klot(.18, 12, 8), T.har, huvud, [.14, .22, .2], [1.1, .5, .6], .02);
  const svans = new THREE.Group(); svans.position.set(0, .05, -.3); huvud.add(svans);
  if (i === 0) { del(kapsel(.13, .5), T.har, svans, [0, -.35, -.05], [1, 1, .8]); del(klot(.06, 8, 6), T.signatur, svans, [0, .02, 0], [1, 1, 1], .015); }
  else { for (const sida of [-1, 1]) del(kapsel(.12, .35), T.har, huvud, [sida * .3, -.25, -.06], [1, 1, .9]); del(klot(.16, 10, 8), T.har, svans, [0, -.1, -.05]); }
  // signatursak
  let halsduk = null, paraply = null;
  if (i === 0) {
    del(new THREE.TorusGeometry(.15, .065, 8, 16), T.signatur, k, [0, 1.0, 0], [1, 1, 1], .02).rotation.x = PI / 2;
    halsduk = new THREE.Group(); halsduk.position.set(.05, 1.0, -.16); k.add(halsduk);
    const h = del(new THREE.BoxGeometry(.13, .04, .42), T.signatur, halsduk, [0, 0, -.2], [1, 1, 1], .015);
    const h2 = del(new THREE.BoxGeometry(.11, .04, .2), '#ffb066', h, [0, 0, -.28], [1, 1, 1], .015); h2.userData.spets = true;
  } else {
    paraply = new THREE.Group(); paraply.position.set(.05, 1.0, 0); k.add(paraply);
    del(new THREE.CylinderGeometry(.018, .018, 1.0, 6), '#4a3040', paraply, [0, .5, 0], [1, 1, 1], 0);
    const skarm = del(new THREE.SphereGeometry(.75, 16, 8, 0, PI * 2, 0, PI / 2.3), T.signatur, paraply, [0, .95, 0], [1, .65, 1], .03); skarm.material = new THREE.MeshStandardMaterial({ color: T.signatur, roughness: .5, side: THREE.DoubleSide });
    for (let q = 0; q < 8; q++) { const r = new THREE.Mesh(klot(.045, 6, 4), mat('#ffffff')); r.position.set(cos(q * PI / 4) * .66, 1.0, sin(q * PI / 4) * .66); paraply.add(r); }
    paraply.visible = false;
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, k, ben, arm, huvud, svans, halsduk, paraply, T, fas: 0 };
}

// Rörelse: 'vila' | 'spring' | 'hopp' | 'fall' | 'glid' | 'kryp' | 'jubel'
export function posera(F, lage, dt, fart, tid) {
  const sp = lage === 'spring' || lage === 'kryp'; F.fas += dt * (sp ? 4 + fart * 1.6 : 2);
  const f = F.fas, a = sp ? sin(f) : 0, k = F.k;
  let bob = 0, lean = 0, armL = 0, armR = 0, benL = 0, benR = 0, huv = 0;
  if (lage === 'vila') { bob = sin(tid * 2.2) * .015; armL = .08 + sin(tid * 2.2) * .03; armR = -armL; huv = sin(tid * 1.1) * .06; }
  else if (sp) { bob = Math.abs(cos(f)) * .07; lean = .14; benL = a * .9; benR = -a * .9; armL = -a * .9; armR = a * .9; }
  else if (lage === 'hopp') { benL = -.7; benR = .3; armL = -2.4; armR = .6; lean = .05; }
  else if (lage === 'fall') { benL = .3; benR = -.4; armL = -2.0; armR = -2.0; }
  else if (lage === 'glid') { benL = .25; benR = -.15; armL = -2.9; armR = .2; }
  else if (lage === 'jubel') { bob = Math.abs(sin(tid * 7)) * .18; armL = -2.8 + sin(tid * 14) * .2; armR = -2.8 - sin(tid * 14) * .2; huv = .15; }
  const kryp = lage === 'kryp' ? 1 : 0;
  F.ben[0].rotation.x = benL; F.ben[1].rotation.x = benR; F.arm[0].rotation.x = armL; F.arm[1].rotation.x = armR;
  F.arm[0].rotation.z = lage === 'glid' ? .3 : -.12; F.arm[1].rotation.z = .12;
  k.position.y = bob - kryp * .32; k.rotation.x = lean + kryp * .55; F.huvud.rotation.x = huv - kryp * .4;
  F.svans.rotation.x = sp ? .3 + sin(f * 2) * .15 : lage === 'fall' ? -.6 : .1;
  if (F.halsduk) F.halsduk.rotation.x = (sp ? -.9 : lage === 'fall' || lage === 'hopp' ? .4 : -.15) + sin(tid * 13) * (sp ? .18 : .05), F.halsduk.rotation.y = sin(tid * 9) * .15;
  if (F.paraply) F.paraply.visible = lage === 'glid';
}

/* ---------------- saker ---------------- */
export function stjarna() {
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .17 : .38, a = i * PI / 5 + PI / 2; s[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); }
  return new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 2 }).center();
}

export function kattunge() {
  const g = new THREE.Group(), k = new THREE.Group(); g.add(k); k.scale.setScalar(.7);
  del(klot(.22), '#f4ede4', k, [0, .2, 0], [1.2, .9, .9]); del(klot(.2), '#f4ede4', k, [.26, .42, 0]);
  for (const s of [-1, 1]) { del(new THREE.ConeGeometry(.07, .14, 6), '#f4ede4', k, [.26 + s * .1, .62, 0], [1, 1, .7], .015); del(klot(.035, 8, 6), '#2a2a3a', k, [.4, .45, s * .08], [.6, 1, 1], 0); }
  for (let q = 0; q < 3; q++) del(klot(.06, 8, 6), '#8a8a9a', k, [-.05 + q * .1, .37, 0], [.6, .3, 1.3], 0);
  const sv = del(kapsel(.04, .3), '#8a8a9a', k, [-.28, .35, 0], [1, 1, 1], .015); sv.rotation.z = .8;
  const b = new THREE.Mesh(klot(.62), new THREE.MeshToonMaterial({ color: '#cfefff', gradientMap: ton, transparent: true, opacity: .28 })); b.position.y = .3; g.add(b);
  const gl = new THREE.Mesh(klot(.09, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8 })); gl.position.set(-.25, .6, .45); g.add(gl);
  g.userData.k = k; return g;
}

export function fiende(varld, flyger) {
  const fa = { skog: ['#8a5ac8', '#e0c8ff'], godis: ['#ff5a7a', '#ffd0dc'], moln: ['#6a7aa8', '#c8d4f0'], natt: ['#5a2a8a', '#b48aff'], skola: ['#ff5a7a', '#ffd0dc'] }[varld];
  const g = new THREE.Group(), k = new THREE.Group(); g.add(k);
  del(klot(.42), fa[0], k, [0, .42, 0], [1, .95, .9]);
  del(klot(.24), fa[1], k, [0, .34, .2], [1, .8, .7], .015);
  for (const s of [-1, 1]) {
    const o = new THREE.Mesh(klot(.09, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' })); o.position.set(s * .15, .58, .33); k.add(o);
    const p = new THREE.Mesh(klot(.05, 8, 6), new THREE.MeshBasicMaterial({ color: '#1a1020' })); p.position.set(s * .14, .57, .41); k.add(p);
    const b = new THREE.Mesh(new THREE.BoxGeometry(.18, .04, .04), new THREE.MeshBasicMaterial({ color: '#1a1020' })); b.position.set(s * .15, .72, .38); b.rotation.z = s * .4; k.add(b);
    if (flyger) { const v = del(klot(.25, 10, 6), fa[1], k, [s * .45, .55, -.05], [1, .3, .7], .02); v.userData.vinge = s; }
    else del(klot(.13, 8, 6), fa[0], k, [s * .2, .05, .05], [1, .6, 1.2], .02);
  }
  g.userData.k = k; return g;
}

export function lykta() {
  const g = new THREE.Group();
  del(new THREE.CylinderGeometry(.06, .09, 1.8, 8), '#3a3550', g, [0, .9, 0]);
  del(new THREE.CylinderGeometry(.2, .14, .08, 8), '#3a3550', g, [0, 1.85, 0]);
  const l = new THREE.Mesh(klot(.18, 12, 10), new THREE.MeshBasicMaterial({ color: '#7a7f9a' })); l.position.y = 2.05; g.add(l);
  del(new THREE.ConeGeometry(.24, .2, 8), '#3a3550', g, [0, 2.32, 0]);
  g.userData.ljus = l; return g;
}

export function vanbubbla() {
  const g = new THREE.Group();
  const b = new THREE.Mesh(klot(.5), new THREE.MeshToonMaterial({ color: '#ffd0ec', gradientMap: ton, transparent: true, opacity: .45 })); g.add(b);
  const s = new THREE.Shape(); s.moveTo(0, -.2); s.bezierCurveTo(.3, .05, .18, .28, 0, .12); s.bezierCurveTo(-.18, .28, -.3, .05, 0, -.2);
  const h = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .08, bevelEnabled: false }).center(), mat('#ff4f8a')); g.add(h);
  return g;
}

export function klocka() {
  const g = new THREE.Group();
  del(new THREE.BoxGeometry(.14, 2.4, .14), '#6a4a30', g, [-.7, 1.2, 0]); del(new THREE.BoxGeometry(.14, 2.4, .14), '#6a4a30', g, [.7, 1.2, 0]);
  del(new THREE.BoxGeometry(1.7, .16, .2), '#6a4a30', g, [0, 2.45, 0]);
  const k = new THREE.Group(); k.position.y = 2.38; g.add(k);
  const p = [[0, -.7], [.42, -.7], [.38, -.62], [.26, -.3], [.18, -.04], [0, 0]].map(([x, y]) => new THREE.Vector2(x, y));
  del(new THREE.LatheGeometry(p, 20), '#ffc83a', k);
  g.userData.klocka = k; return g;
}

export function dorr(farg, etikett) {
  const g = new THREE.Group();
  const s = new THREE.Shape(); s.moveTo(-.9, 0); s.lineTo(-.9, 1.9); s.absarc(0, 1.9, .9, PI, 0, true); s.lineTo(.9, 0); s.lineTo(-.9, 0);
  const hal = new THREE.Path(); hal.moveTo(-.7, 0); hal.lineTo(-.7, 1.9); hal.absarc(0, 1.9, .7, PI, 0, true); hal.lineTo(.7, 0); s.holes.push(hal);
  del(new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelSize: .05, bevelThickness: .05 }), '#e8dcc8', g, [0, 0, -.3], [1, 1, 1], .03);
  const ins = new THREE.Shape(); ins.moveTo(-.7, 0); ins.lineTo(-.7, 1.9); ins.absarc(0, 1.9, .7, PI, 0, true); ins.lineTo(.7, 0);
  const port = new THREE.Mesh(new THREE.ShapeGeometry(ins, 16), new THREE.MeshBasicMaterial({ color: farg })); port.position.z = -.25; g.add(port);
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
  x.font = '900 64px ui-rounded, "Nunito", system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 12; x.strokeStyle = '#2a1a35'; x.strokeText(etikett, 256, 66); x.fillStyle = '#fff'; x.fillText(etikett, 256, 66);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false })); sp.scale.set(3.2, .8, 1); sp.position.set(0, 3.25, 0); sp.renderOrder = 9; g.add(sp);
  g.userData.port = port; return g;
}

export function bokstav(b) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.beginPath(); x.arc(64, 64, 58, 0, PI * 2); x.fillStyle = '#ffd84a'; x.fill(); x.lineWidth = 8; x.strokeStyle = '#fff6d0'; x.stroke();
  x.font = '900 80px ui-rounded, "Nunito", system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#c05a10'; x.fillText(b, 64, 70);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) })); sp.scale.setScalar(.9); return sp;
}

export function lada() {
  const g = new THREE.Group();
  del(new THREE.BoxGeometry(.98, .98, .98), '#c88a4a', g, [0, .49, 0], [1, 1, 1], .03);
  for (const y of [.12, .86]) del(new THREE.BoxGeometry(1.0, .12, 1.0), '#8a5a2a', g, [0, y, 0], [1, 1, 1], 0);
  const x = del(new THREE.BoxGeometry(.1, 1.15, 1.0), '#8a5a2a', g, [0, .49, 0], [1, 1, 1], 0); x.rotation.z = .78;
  return g;
}
