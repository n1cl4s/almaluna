// Lumskogen – den nya bildkvaliteten. Mjuk terräng i stället för klossar, gräs som rör sig i vinden,
// lager av skog som bleknar bort i diset (som i Rayman Legends), solstrålar, eldflugor och stora blad i förgrunden.
import * as THREE from 'three';

const { sin, cos, PI, floor, random, max, min, abs } = Math;
export const SKOG_U = { tid: { value: 0 } };

// slumptal med frö, så att banan ser likadan ut varje gång
function frö(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function brus(x, y, z) { return sin(x * 1.7 + y * 2.3) * .5 + sin(y * 3.1 - z * 1.3) * .3 + sin(z * 2.7 + x * .9) * .2; }

// rundar av en linje (Chaikin)
function runda(p, n = 3) { for (let k = 0; k < n; k++) { const q = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } q.push(p[p.length - 1]); p = q; } return p; }

function canvasTex(w, h, rita, rep = [1, 1]) { const c = document.createElement('canvas'); c.width = w; c.height = h; rita(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 4; return t; }
const glod = canvasTex(64, 64, (x, w) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#ffffffff'); g.addColorStop(.35, '#ffffff88'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });

function jordTex() {
  return canvasTex(512, 512, (x, w, h) => {
    const r = frö(5); x.fillStyle = '#7a4a2e'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { const a = r(); x.fillStyle = `rgba(${a < .5 ? '60,32,20' : '140,90,55'},${.12 + r() * .18})`; x.beginPath(); x.ellipse(r() * w, r() * h, 6 + r() * 30, 3 + r() * 12, r() * 3, 0, 7); x.fill(); }
    for (let i = 0; i < 160; i++) { const s = 4 + r() * 12, px = r() * w, py = r() * h; x.fillStyle = `hsl(${25 + r() * 20},${15 + r() * 15}%,${45 + r() * 20}%)`; x.beginPath(); x.ellipse(px, py, s, s * .7, r() * 3, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.ellipse(px - s * .3, py - s * .3, s * .35, s * .2, 0, 0, 7); x.fill(); }
    x.strokeStyle = 'rgba(50,25,15,.5)'; x.lineCap = 'round'; for (let i = 0; i < 26; i++) { x.lineWidth = 2 + r() * 5; x.beginPath(); let px = r() * w, py = r() * h * .5; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - .5) * 60; py += 15 + r() * 25; x.lineTo(px, py); } x.stroke(); }
  }, [.18, .18]);
}

/* ---------------- terräng ---------------- */
export function byggSkogMark(G, B) {
  const { w, h, rut } = B, fast = c => c === '#' || c === '=';
  const top = Array.from({ length: w }, (_, x) => { for (let y = h - 1; y >= 0; y--) if (fast(rut[y][x])) return y + 1; return 0; });
  const jm = new THREE.MeshStandardMaterial({ map: jordTex(), roughness: .95, color: '#ffffff' });
  const gm = new THREE.MeshStandardMaterial({ color: '#5fbf3a', roughness: .8, emissive: '#2a5a10', emissiveIntensity: .25 });
  const ytor = [];
  for (let x = 0; x < w;) {
    if (!top[x]) { x++; continue; }
    let e = x; while (e < w && top[e]) e++;
    let p = [[x + .02, top[x] - .35]];
    for (let i = x; i < e; i++) p.push([i + .06, top[i]], [i + .94, top[i]]);
    p.push([e - .02, top[e - 1] - .35]); p = runda(p, 3);
    ytor.push({ x0: x, x1: e, p });
    // jorden
    const s = new THREE.Shape(); s.moveTo(x + .05, -6); p.forEach(q => s.lineTo(q[0], q[1])); s.lineTo(e - .05, -6);
    const g = new THREE.ExtrudeGeometry(s, { depth: 3, bevelEnabled: true, bevelSize: .14, bevelThickness: .25, bevelSegments: 3, curveSegments: 4 }); g.translate(0, 0, -2.1);
    const m = new THREE.Mesh(g, jm); m.receiveShadow = true; m.castShadow = true; G.add(m);
    // grästäcket ovanpå
    const t = p.slice(1, -1), gs = new THREE.Shape(); gs.moveTo(t[0][0] - .08, t[0][1] - .32); t.forEach(q => gs.lineTo(q[0], q[1] + .07)); gs.lineTo(t[t.length - 1][0] + .08, t[t.length - 1][1] - .32);
    for (let i = t.length - 1; i >= 0; i--) gs.lineTo(t[i][0], t[i][1] - .22 + sin(t[i][0] * 7) * .05);
    const gg = new THREE.ExtrudeGeometry(gs, { depth: 3.1, bevelEnabled: true, bevelSize: .1, bevelThickness: .14, bevelSegments: 3 }); gg.translate(0, 0, -2.15);
    const gmh = new THREE.Mesh(gg, gm); gmh.receiveShadow = true; G.add(gmh);
    x = e;
  }
  graas(G, ytor);
  // grenar/stockar för plattformar man hoppar upp igenom
  const bark = new THREE.MeshStandardMaterial({ color: '#8a5a36', roughness: .9 });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (rut[y][x] === '-' && (x === 0 || rut[y][x - 1] !== '-')) {
    let e = x; while (e < w && rut[y][e] === '-') e++;
    const L = e - x, c = new THREE.CylinderGeometry(.3, .3, L + .3, 14, 1); c.rotateZ(PI / 2);
    const m = new THREE.Mesh(c, bark); m.position.set(x + L / 2, y + .72, -.3); m.castShadow = m.receiveShadow = true; G.add(m);
    for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.CircleGeometry(.3, 14), new THREE.MeshStandardMaterial({ color: '#d8b07a', roughness: .9 })); r.rotation.y = s * PI / 2; r.position.set(x + L / 2 + s * (L / 2 + .151), y + .72, -.3); G.add(r); }
    const mo = new THREE.Mesh(new THREE.SphereGeometry(.34, 12, 6, 0, PI * 2, 0, PI / 2), gm); mo.scale.set(L * 1.1, .35, 1); mo.position.set(x + L / 2, y + .95, -.3); G.add(mo);
  }
  return top;
}

// tusentals grässtrån som vajar, plus blommor
function graas(G, ytor) {
  const r = frö(11), blad = new THREE.PlaneGeometry(.07, .42, 1, 3); blad.translate(0, .21, 0);
  { const p = blad.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 - y / .45)); } }
  const pos = [];
  for (const y of ytor) for (let i = 1; i < y.p.length - 2; i++) { const a = y.p[i], b = y.p[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let k = 0; k < d * 70; k++) { const u = r(); pos.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + .02, -2.0 + r() * 3.05]); } }
  const N = pos.length, m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .7, side: THREE.DoubleSide });
  m.onBeforeCompile = s => { s.uniforms.uTid = SKOG_U.tid; s.vertexShader = 'uniform float uTid;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    vec4 wp = instanceMatrix * vec4(0.,0.,0.,1.); float vind = sin(uTid*2.1 + wp.x*.8 + wp.z*1.3)*.5 + sin(uTid*3.7 + wp.x*2.1)*.25;
    transformed.x += vind * position.y * position.y * 1.1; transformed.z += vind * position.y * .3;`); };
  const I = new THREE.InstancedMesh(blad, m, N), D = new THREE.Object3D(), c = new THREE.Color();
  pos.forEach((q, i) => { D.position.set(...q); D.rotation.set((r() - .5) * .4, r() * PI, (r() - .5) * .5); D.scale.set(1, .6 + r() * .9, 1); D.updateMatrix(); I.setMatrixAt(i, D.matrix); c.setHSL(.24 + r() * .08, .55 + r() * .2, .32 + r() * .18); I.setColorAt(i, c); });
  I.receiveShadow = true; G.add(I);
  // blommor
  const bl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.07, 1), new THREE.MeshStandardMaterial({ roughness: .5, emissive: '#ffffff', emissiveIntensity: .08 }), 260), fc = ['#ff6fae', '#ffd84a', '#ffffff', '#b48aff', '#ff8a3a'];
  for (let i = 0; i < 260; i++) { const q = pos[floor(r() * N)]; D.position.set(q[0], q[1] + .22 + r() * .15, q[2]); D.rotation.set(0, 0, 0); D.scale.set(1, .7, 1); D.updateMatrix(); bl.setMatrixAt(i, D.matrix); bl.setColorAt(i, c.set(fc[floor(r() * fc.length)])); }
  G.add(bl);
}

/* ---------------- kulisser ---------------- */
function lov(f) { const g = mergeVertices(new THREE.IcosahedronGeometry(1, 5)), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = 1 + brus(x * 2 + f, y * 2, z * 2) * .16; p.setXYZ(i, x * d, y * d * .85, z * d); } g.computeVertexNormals(); return g; }
function stam(h, f) { const g = new THREE.CylinderGeometry(.35, .6, h, 10, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h + .5; p.setX(i, p.getX(i) * (1 + brus(p.getX(i) * 3, y * 9 + f, p.getZ(i) * 3) * .12) + sin(y * 2 + f) * .5 * y); p.setZ(i, p.getZ(i) * (1 + brus(p.getZ(i) * 3, y * 7, f) * .12)); } g.translate(0, h / 2, 0); g.computeVertexNormals(); return g; }

export function byggSkogKuliss(G, B, top) {
  const { w } = B, r = frö(w * 7 + 3);
  const lovM = ['#3f9a3a', '#56b040', '#2f8a3a', '#6ac24a'].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .85 })), barkM = new THREE.MeshStandardMaterial({ color: '#6a4630', roughness: .95 });
  const lovG = [0, 1, 2, 3].map(lov);
  const trad = (x, y, z, s) => {
    const T = new THREE.Group(), h = 6 + r() * 4, f = r() * 9; const st = new THREE.Mesh(stam(h, f), barkM); st.castShadow = true; T.add(st);
    for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(lovG[k % 4], lovM[floor(r() * 4)]); m.position.set(sin(f) * .5 * 1 + (r() - .5) * 3.4, h + (r() - .2) * 1.8, (r() - .5) * 2); m.scale.setScalar(1.4 + r() * 1.3); m.castShadow = true; T.add(m); }
    T.position.set(x, y, z); T.scale.setScalar(s); G.add(T); return T;
  };
  // mellanlager: stora träd bakom banan
  for (let x = -6; x < w + 8; x += 4 + r() * 5) { const z = -4.5 - r() * 7; trad(x, (top[max(0, min(w - 1, floor(x)))] || 1) - 1.5, z, .8 + r() * .5); }
  // buskar och svampar närmast bakom
  const busk = new THREE.MeshStandardMaterial({ color: '#3e8f34', roughness: .9 });
  for (let x = 0; x < w; x += 1.3 + r() * 2.2) { const t = top[floor(x)]; if (!t) continue; const b = new THREE.Mesh(lovG[floor(r() * 4)], r() < .3 ? lovM[3] : busk); b.position.set(x, t + .1, -2.6 - r() * 1); b.scale.set(.8 + r() * .8, .6 + r() * .5, .7); b.castShadow = true; G.add(b); }
  for (let x = 4; x < w; x += 7 + r() * 8) { const t = top[floor(x)]; if (!t) continue; const S = new THREE.Group(), fot = new THREE.Mesh(new THREE.CylinderGeometry(.12, .18, .9, 10), new THREE.MeshStandardMaterial({ color: '#f4e8d4', roughness: .7 })); fot.position.y = .45; S.add(fot); const hatt = new THREE.Mesh(new THREE.SphereGeometry(.5, 20, 10, 0, PI * 2, 0, PI / 2), new THREE.MeshStandardMaterial({ color: '#ff5a6a', roughness: .45, emissive: '#801020', emissiveIntensity: .2 })); hatt.scale.y = .7; hatt.position.y = .85; S.add(hatt); for (let k = 0; k < 6; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), new THREE.MeshStandardMaterial({ color: '#fff4e0', emissive: '#fff4e0', emissiveIntensity: .4 })); const a = k * 1.1, e = .4 + (k % 3) * .3; p.position.set(cos(a) * .45 * sin(e + .4), .85 + cos(e) * .3, sin(a) * .45 * sin(e + .4)); S.add(p); } S.position.set(x, t - .05, -1.9 - r() * .6); S.scale.setScalar(.8 + r() * .9); S.traverse(o => o.castShadow = true); G.add(S); }
  // fjärran: lager av skog som bleknar i diset
  const lager = [['#7fbf9a', -22, 9], ['#a6d2b8', -34, 13], ['#c8e2d4', -50, 18]];
  lager.forEach(([farg, z, hh], li) => {
    const s = new THREE.Shape(); s.moveTo(-40, -10); for (let x = -40; x <= w + 60; x += 1.5) { const y = hh * .35 + sin(x * .05 + li) * hh * .25 + sin(x * .17 + li * 2) * 1.2; s.lineTo(x, y); } s.lineTo(w + 60, -10);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: farg, fog: false })); m.position.z = z; G.add(m);
    const tg = []; for (let x = -40; x < w + 60; x += 1.2 + r() * 2.5) { const y = hh * .35 + sin(x * .05 + li) * hh * .25 + sin(x * .17 + li * 2) * 1.2, rr = 1 + r() * 1.6; const c = new THREE.CircleGeometry(rr, 12); c.translate(x, y + rr * .6 + r() * 1.5, 0); tg.push(c); }
    const t = new THREE.Mesh(mergeG(tg), new THREE.MeshBasicMaterial({ color: farg, fog: false })); t.position.z = z + .01; G.add(t);
  });
  // solstrålar
  const stråle = canvasTex(64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#fff6d000'); g.addColorStop(.5, '#fff6d0ff'); g.addColorStop(1, '#fff6d000'); x.fillStyle = g; x.fillRect(0, 0, w, h); const v = x.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#000000'); v.addColorStop(.15, '#00000000'); v.addColorStop(.7, '#00000000'); v.addColorStop(1, '#000000'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = v; x.fillRect(0, 0, w, h); });
  for (let x = 0; x < w; x += 6 + r() * 7) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2 + r() * 3, 26), new THREE.MeshBasicMaterial({ map: stråle, transparent: true, opacity: .1 + r() * .1, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.position.set(x, 9, -3 - r() * 6); m.rotation.z = -.42; G.add(m); }
  // eldflugor och pollen
  const N = 220, pp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pp[i * 3] = r() * w; pp[i * 3 + 1] = 1.5 + r() * 9; pp[i * 3 + 2] = -6 + r() * 8; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const pm = new THREE.PointsMaterial({ map: glod, color: '#fff2a0', size: .32, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  pm.onBeforeCompile = s => { s.uniforms.uTid = SKOG_U.tid; s.vertexShader = 'uniform float uTid;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += vec3(sin(uTid*.6+position.y*3.)*.6, sin(uTid*.9+position.x)*.4, cos(uTid*.5+position.x*2.)*.4);'); };
  G.add(new THREE.Points(pg, pm));
  // stora blad i förgrunden (blir suddiga av skärpedjupet)
  const bladS = new THREE.Shape(); bladS.moveTo(0, 0); bladS.bezierCurveTo(.9, .6, 1.1, 2.2, 0, 3.4); bladS.bezierCurveTo(-1.1, 2.2, -.9, .6, 0, 0);
  const bg = new THREE.ShapeGeometry(bladS, 10), bm = new THREE.MeshStandardMaterial({ color: '#1f5a2a', roughness: .8, side: THREE.DoubleSide });
  for (let x = 2; x < w; x += 14 + r() * 10) { const t = top[floor(x)] || 2; for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(bg, bm); m.position.set(x + (r() - .5) * 2, t - 2.6, 3.2 + r() * 1.2); m.rotation.set(-.3, (r() - .5) * .6, (r() - .5) * 1.6); m.scale.setScalar(.3 + r() * .3); G.add(m); } }
}
// lokal kopia för att slippa import här
import { mergeGeometries as mergeG, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
