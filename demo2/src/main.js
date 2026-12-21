// Alma & Luna – demo2. Sidoscrollande plattformsspel i 2,5D.
// Struktur: skolgården är navet (som i Yooka-Laylee and the Impossible Lair), dörrar leder till världar,
// tjejerna går som ett lag (som i Donkey Kong Country): systern bakom är ett extra liv.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BANOR, DORRAR } from './banor.js';
import { TJEJER, byggTjej, posera, stjarna, kattunge, fiende, lykta, vanbubbla, klocka, dorr, bokstav, lada, mat } from './figurer.js';
import { ljud, startaLjud } from './ljud.js';
import { byggSkogMark, byggSkogKuliss, SKOG_U } from './skog.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const { sin, cos, abs, min, max, floor, hypot, random, PI } = Math, $ = i => document.getElementById(i), kl = document.body.classList;

/* ---------- konstanter för rörelse ---------- */
const GRAV = 38, HOPP = 13.5, GLID = 2.4, KNUFF = 3.2;

/* ---------- världarnas färger ---------- */
const VARLD = {
  skola: { himmel: ['#5aa8f0', '#bfe6ff'], dimma: '#bfe6ff', mark: '#9a6a4a', topp: '#6ccf5a', plat: '#d8a070', moln: '#ffffff', sol: '#fff2d8' },
  godis: { himmel: ['#ff9ccf', '#ffe2f0'], dimma: '#ffe0ef', mark: '#c07a5a', topp: '#fff4f8', plat: '#7ee0c8', moln: '#ffd4ea', sol: '#fff0e8' },
  moln: { himmel: ['#4a8ef0', '#d8f0ff'], dimma: '#d4ecff', mark: '#e8f0ff', topp: '#ffffff', plat: '#ffffff', moln: '#ffffff', sol: '#fff8e8' },
  skog: { himmel: ['#6fb4ea', '#fff0c8'], dimma: '#cfe6d0', mark: '#7a4a2e', topp: '#5fbf3a', plat: '#8a5a36', moln: '#8a5a36', sol: '#fff0cc' },
  natt: { himmel: ['#140a30', '#4a2a7a'], dimma: '#2a1a50', mark: '#3a2a5a', topp: '#7a5ac0', plat: '#5a4a8a', moln: '#6a5aa0', sol: '#c8b8ff' },
};

/* ---------- spara framsteg ---------- */
let SPAR = { katter: {}, klar: {}, stjarnor: {}, bokstaver: {} };
try { const s = JSON.parse(localStorage.getItem('almaluna-demo2') || 'null'); if (s) SPAR = { ...SPAR, ...s }; } catch (e) { }
const spara = () => { try { localStorage.setItem('almaluna-demo2', JSON.stringify(SPAR)); } catch (e) { } };
const antalKatter = () => Object.values(SPAR.katter).reduce((a, l) => a + l.filter(Boolean).length, 0);

/* ---------- three.js ---------- */
const duk = $('duk'), R = new THREE.WebGLRenderer({ canvas: duk, antialias: true });
R.setPixelRatio(min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
const scen = new THREE.Scene(), kam = new THREE.PerspectiveCamera(36, 1, .1, 400);
const sol = new THREE.DirectionalLight('#ffffff', 2.6), hem = new THREE.HemisphereLight('#ffffff', '#806a7a', 1.5);
sol.castShadow = true; sol.shadow.mapSize.setScalar(2048); sol.shadow.radius = 3; Object.assign(sol.shadow.camera, { left: -14, right: 14, top: 10, bottom: -10, near: 1, far: 60 }); sol.shadow.bias = -.0005;
scen.add(sol, sol.target, hem);
let varldG = null;  // allt som hör till den aktuella banan
scen.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; scen.environmentIntensity = .35;
// efterbehandling: glöd, skärpedjup och färgton
const LAG = matchMedia('(pointer: coarse)').matches;
const komp = new EffectComposer(R), bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .35, .6, .85), bokeh = new BokehPass(scen, kam, { focus: 9.6, aperture: .0035, maxblur: .007 });
const ton = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uVarm: { value: 1 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform float uVarm; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(.299,.587,.114)); c.rgb = mix(vec3(l), c.rgb, 1.12); c.rgb *= mix(vec3(1.), vec3(1.04,1.,.94), uVarm); vec2 d = vUv - .5; c.rgb *= 1. - dot(d, d) * .75; gl_FragColor = c; }' });
komp.addPass(new RenderPass(scen, kam)); if (!LAG) komp.addPass(bokeh); komp.addPass(bloom); komp.addPass(ton); komp.addPass(new OutputPass());

function storlek() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); komp.setSize(w, h); komp.setPixelRatio(min(devicePixelRatio, 2)); kam.aspect = w / h; kam.updateProjectionMatrix(); }
addEventListener('resize', storlek); storlek();

/* ---------- himmel ---------- */
function himmel(f) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, f.himmel[0]); gr.addColorStop(1, f.himmel[1]); x.fillStyle = gr; x.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- banan ---------- */
let B = null; // aktuell bana: { id, rut, w, h, ... }
const fast = c => c === '#' || c === '=';
function cell(x, y) { if (x < 0 || x >= B.w) return '#'; if (y < 0) return '.'; if (y >= B.h) return '.'; return B.rut[y][x]; }

function laddaBana(id, dorrUt) {
  const D = BANOR[id], f = VARLD[D.varld];
  if (varldG) { scen.remove(varldG); varldG.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  varldG = new THREE.Group(); scen.add(varldG);
  scen.background = himmel(f); scen.fog = new THREE.Fog(f.dimma, 22, 70); sol.color.set(f.sol); hem.intensity = D.varld === 'natt' ? 1.1 : 1.5;
  const h = D.rader.length, w = D.rader[0].length;
  // rut[y][x], y = 0 längst ner
  const rut = Array.from({ length: h }, (_, y) => D.rader[h - 1 - y].split(''));
  B = { id, D, f, w, h, rut, saker: [], fiender: [], lador: [], lyktor: [], bubblor: [], dorrar: [], start: [2, 2], mal: null, bokst: [] };
  let ki = 0, bi = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = rut[y][x];
    if (fast(c) || c === '-' || c === '^' || c === '.') continue;
    rut[y][x] = '.';
    if (c === 'S') B.start = [x + .5, y];
    else if (c === '*') B.saker.push({ typ: 'stj', x: x + .5, y: y + .5 });
    else if (c >= '1' && c <= '6') B.saker.push({ typ: 'bok', x: x + .5, y: y + .5, i: +c - 1 });
    else if (c === 'k') B.saker.push({ typ: 'katt', x: x + .5, y: y + .4, i: ki++ });
    else if (c === 'e' || c === 'f') B.fiender.push({ x: x + .5, y, hx: x + .5, hy: y + .5, v: -1, flyger: c === 'f', t: random() * 6, dod: 0 });
    else if (c === 'C') B.lador.push({ x: x + .5, y, vy: 0, hx: x + .5, hy: y });
    else if (c === 'P') B.lyktor.push({ x: x + .5, y, tand: false });
    else if (c === 'v') B.bubblor.push({ x: x + .5, y: y + .6 });
    else if (c === 'G') B.mal = { x: x + .5, y };
    else if (DORRAR[c]) B.dorrar.push({ x: x + .5, y, till: DORRAR[c], t: 0 });
  }
  B.katterTot = ki;
  if (D.varld === 'skog') { const top = byggSkogMark(varldG, B); byggSkogKuliss(varldG, B, top); scen.fog = new THREE.Fog(f.dimma, 16, 58); } else { byggMark(); byggKuliss(); }
  byggSaker();
  // spelarna
  const ut = dorrUt && B.dorrar.find(d => d.till === dorrUt), s = ut ? [ut.x + 1.6, ut.y] : B.start;
  B.cp = [s[0], s[1]];
  S.nivå = id; S.stj = 0; S.bok = Array(D.ord.length).fill(false); S.katt = Array(ki).fill(false); S.tid = 0;
  S.skydd = D.slutbana ? antalKatter() : 0; S.skyddMax = S.skydd;
  nollstall(s);
  hud(); $('banamn').textContent = D.namn; kl.toggle('slutbana', !!D.slutbana); kl.toggle('nav', id === 'skola');
}

function byggMark() {
  const { w, h, rut, f } = B, gm = [], gt = [], gp = [], gs = [], gk = [];
  const box = new RoundedBoxGeometry(1, 1, 2.2, 2, .12), topp = new RoundedBoxGeometry(1.04, .26, 2.28, 2, .1), plat = new RoundedBoxGeometry(1, .4, 2.2, 2, .18), tagg = new THREE.ConeGeometry(.16, .55, 6);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = rut[y][x];
    if (c === '#' || c === '=') {
      const ovan = y + 1 < h ? rut[y + 1][x] : '.';
      const g = box.clone().translate(x + .5, y + .5, -.4); (c === '=' ? gp : gm).push(g);
      if (!fast(ovan)) gt.push(topp.clone().translate(x + .5, y + .92, -.4));
    } else if (c === '-') gs.push(plat.clone().translate(x + .5, y + .8, 0));
    else if (c === '^') for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) gk.push(tagg.clone().translate(x + .2 + i * .3, y + .28, -.4 + j * .8));
  }
  const lagg = (lista, farg, skugga = true) => { if (!lista.length) return; const m = new THREE.Mesh(mergeGeometries(lista), mat(farg)); m.receiveShadow = true; m.castShadow = skugga; varldG.add(m); };
  lagg(gm, f.mark); lagg(gp, f.plat); lagg(gt, f.topp); lagg(gs, f.moln); lagg(gk, '#e8e0f0');
  // en golvlist längst bak så att marken inte ser ut att sväva
  const bak = new THREE.Mesh(new THREE.PlaneGeometry(w + 60, 40), mat(f.dimma)); bak.position.set(w / 2, -20.5, -1.6); varldG.add(bak);
}

// Kulisser i flera lager: bakgrund långt bort, mellanlager, förgrund. Kameran ger parallax av sig själv.
function byggKuliss() {
  const { w, f, D } = B, v = D.varld, rnd = (() => { let s = w * 31 + 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const add = (o, x, y, z, s = 1) => { o.position.set(x, y, z); o.scale.multiplyScalar(s); varldG.add(o); return o; };
  const klot = (r, farg) => new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), mat(farg));
  // långt bort: kullar/berg
  const kull = { skola: ['#7cc86a', '#a8dc8a'], godis: ['#ffb0d8', '#c8f0e4'], moln: ['#ffffff', '#e8f4ff'], natt: ['#2a1a5a', '#3a2a70'] }[v];
  for (let x = -20; x < w + 30; x += 9 + rnd() * 6) { const m = klot(1, kull[floor(rnd() * 2)]); m.scale.set(8 + rnd() * 8, 4 + rnd() * 6, 3); add(m, x, -1, -38 - rnd() * 8); }
  for (let x = -20; x < w + 30; x += 6 + rnd() * 5) {
    const z = -9 - rnd() * 10;
    if (v === 'godis') { // klubbor och sockerstänger
      const g = new THREE.Group(), st = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 5, 8), mat('#ffffff')); st.position.y = 2.5; g.add(st);
      const k = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, .3, 24), mat(['#ff5a9a', '#7ee0c8', '#ffd84a', '#b48aff'][floor(rnd() * 4)])); k.rotation.x = PI / 2; k.position.y = 5.4; g.add(k);
      const r = new THREE.Mesh(new THREE.TorusGeometry(.8, .12, 8, 24), mat('#ffffff')); r.position.set(0, 5.4, .16); g.add(r); add(g, x, 0, z, .8 + rnd() * .6);
    } else if (v === 'moln' || v === 'skola') { // moln och träd
      const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const m = klot(1, v === 'moln' ? '#ffffff' : '#ffffff'); m.scale.set(1.6, 1.1, 1); m.position.set(i * 1.3 - 2, sin(i * 2) * .4, 0); g.add(m); }
      add(g, x, (v === 'moln' ? -2 : 9) + rnd() * 8, z - 6, .7 + rnd() * .6);
      if (v === 'skola' && rnd() < .7) { const t = new THREE.Group(), s = new THREE.Mesh(new THREE.CylinderGeometry(.25, .35, 3, 8), mat('#8a5a3a')); s.position.y = 1.5; t.add(s); for (let i = 0; i < 3; i++) { const b = klot(1.3, ['#5aba4a', '#6ccf5a', '#4aa84a'][i]); b.position.set(sin(i * 2) * .8, 3.6 + i * .5, cos(i * 2) * .3); t.add(b); } add(t, x + 2, 1.5, z, .9 + rnd() * .4); }
    } else if (v === 'natt') { // torn
      const g = new THREE.Group(), hj = 6 + rnd() * 8, t = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.1, hj, 10), mat('#2e1e54')); t.position.y = hj / 2; g.add(t);
      const tak = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.4, 10), mat('#5a2a8a')); tak.position.y = hj + 1.2; g.add(tak);
      const fo = new THREE.Mesh(new THREE.PlaneGeometry(.4, .6), new THREE.MeshBasicMaterial({ color: '#ffd84a' })); fo.position.set(0, hj * .7, 1.12); g.add(fo); add(g, x, -2, z - 4, 1);
    }
  }
  if (v === 'skola') { // skolhuset bakom dörrarna
    const hus = new THREE.Group(), kr = new THREE.Mesh(new THREE.BoxGeometry(46, 9, 4), mat('#c0583a')); kr.position.y = 4.5; hus.add(kr);
    const tak = new THREE.Mesh(new THREE.BoxGeometry(47, 1, 5), mat('#4a5068')); tak.position.y = 9.4; hus.add(tak);
    for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) { const fo = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), mat('#a8dcff')); fo.position.set(-20.5 + i * 3.15, 3.5 + j * 3.5, 2.02); hus.add(fo); }
    add(hus, 26, 2, -6);
  }
  if (v === 'natt') { const N = 300, p = new Float32Array(N * 3); for (let i = 0; i < N; i++) { p[i * 3] = -20 + rnd() * (w + 50); p[i * 3 + 1] = 4 + rnd() * 30; p[i * 3 + 2] = -45; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); varldG.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: .25, fog: false }))); const m = new THREE.Mesh(new THREE.CircleGeometry(3, 32), new THREE.MeshBasicMaterial({ color: '#fff4c8', fog: false })); m.position.set(w * .6, 22, -44); varldG.add(m); }
  // förgrund: lite gräs/godis/moln framför banan
  for (let x = 0; x < w; x += 2 + rnd() * 3) {
    let gy = -1; for (let y = B.h - 1; y >= 0; y--) if (fast(B.rut[y][floor(x)])) { gy = y + 1; break; } if (gy < 0) continue;
    const farg = { skola: '#4aa84a', godis: '#ff8ac0', moln: '#ffffff', natt: '#6a4aa8' }[v];
    const m = klot(.5, farg); m.scale.set(1, .6, .6); add(m, x, gy - .05, 1.05, .6 + rnd() * .5);
  }
}

const SAK = {};
function byggSaker() {
  SAK.stjG = SAK.stjG || stjarna();
  for (const s of B.saker) {
    let o;
    if (s.typ === 'stj') o = new THREE.Mesh(SAK.stjG, new THREE.MeshToonMaterial({ color: '#ffd23a', emissive: '#a86a00', emissiveIntensity: .35 }));
    else if (s.typ === 'bok') o = bokstav(B.D.ord[s.i]);
    else { o = kattunge(); if ((SPAR.katter[B.id] || [])[s.i]) o.traverse(m => { if (m.material) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = .35; } }); }
    o.position.set(s.x, s.y, 0); varldG.add(o); s.o = o;
  }
  for (const e of B.fiender) { e.o = fiende(B.D.varld, e.flyger); varldG.add(e.o); }
  for (const l of B.lador) { l.o = lada(); varldG.add(l.o); }
  for (const l of B.lyktor) { l.o = lykta(); l.o.position.set(l.x, l.y, -.6); varldG.add(l.o); }
  for (const b of B.bubblor) { b.o = vanbubbla(); b.o.position.set(b.x, b.y, 0); varldG.add(b.o); }
  if (B.mal) { B.mal.o = klocka(); B.mal.o.position.set(B.mal.x, B.mal.y, -.5); varldG.add(B.mal.o); }
  const fd = { skog: ['#5fbf3a', 'Lumskogen'], godis: ['#ff7ab8', 'Godisskogen'], moln: ['#5ab0ff', 'Molnöarna'], natt: ['#3a1a6a', 'Nattslottet'] };
  for (const d of B.dorrar) { d.o = dorr(fd[d.till][0], fd[d.till][1]); d.o.position.set(d.x, d.y, -.9); varldG.add(d.o); }
  for (let i = 0; i < 2; i++) { varldG.add(TJ[i].g); varldG.add(skugga[i]); }
}

/* ---------- partiklar ---------- */
const NP = 160, partGeo = new THREE.SphereGeometry(.08, 6, 4), part = new THREE.InstancedMesh(partGeo, new THREE.MeshBasicMaterial({ transparent: true, opacity: .9 }), NP); part.frustumCulled = false; scen.add(part);
const PV = Array.from({ length: NP }, () => ({ l: 0 })); let pi = 0; const D3 = new THREE.Object3D(), farg = new THREE.Color();
function puff(x, y, n, fa = ['#ffffff'], o = {}) { for (let i = 0; i < n; i++) { const p = PV[pi]; const a = random() * PI * 2, v = (o.fart ?? 3) * (.4 + random()); Object.assign(p, { x, y, z: (random() - .5) * .6, vx: cos(a) * v, vy: sin(a) * v + (o.upp ?? 1), l: (o.liv ?? .5) * (.6 + random() * .8), s: (o.stor ?? 1) * (.6 + random()), g: o.g ?? 6 }); p.l0 = p.l; part.setColorAt(pi, farg.set(fa[i % fa.length])); pi = (pi + 1) % NP; } part.instanceColor.needsUpdate = true; }
function partiklar(dt) { for (let i = 0; i < NP; i++) { const p = PV[i]; if (p.l <= 0) { D3.scale.setScalar(0); } else { p.l -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += 0; D3.position.set(p.x, p.y, p.z); D3.scale.setScalar(p.s * max(0, p.l / p.l0)); } D3.updateMatrix(); part.setMatrixAt(i, D3.matrix); } part.instanceMatrix.needsUpdate = true; }
puff(0, -99, 1);

/* ---------- tjejerna ---------- */
const TJ = [byggTjej(0), byggTjej(1)];
const skugga = TJ.map(() => { const m = new THREE.Mesh(new THREE.CircleGeometry(.4, 16), new THREE.MeshBasicMaterial({ color: '#1a1030', transparent: true, opacity: .3, depthWrite: false })); m.rotation.x = -PI / 2; return m; });
const S = { lage: 'titel', tid: 0 };
const P = { x: 0, y: 0, vx: 0, vy: 0, vem: 0, mark: false, dir: 1, coyote: 0, buffer: 0, oskad: 0, syster: true, spar: [], glider: false };

function nollstall(p) { Object.assign(P, { x: p[0], y: p[1], vx: 0, vy: 0, mark: false, oskad: 0, syster: true, glider: false, dir: 1 }); P.spar = []; for (let i = 0; i < 40; i++) P.spar.push({ x: P.x - 1.2 + i * .03, y: P.y, l: i * .03, lage: 'vila', dir: 1 }); }
const mitt = () => TJEJER[P.vem];

// Krockar mot rutnätet: returnerar true om lådan (x,y,w,h) överlappar något fast.
function krock(x, y, w, h, utomLada) {
  for (let ty = floor(y); ty <= floor(y + h - .001); ty++) for (let tx = floor(x - w / 2); tx <= floor(x + w / 2 - .001); tx++) if (fast(cell(tx, ty))) return true;
  for (const l of B.lador) if (l !== utomLada && abs(l.x - x) < .49 + w / 2 && y < l.y + .98 && y + h > l.y) return l;
  return false;
}

function rorSpelare(dt) {
  const T = mitt(), in_ = S.lage === 'spel' ? K : { x: 0, hopp: false, hoppNy: false };
  const mal = in_.x * T.fart, acc = P.mark ? 60 : 34; P.vx += max(-acc * dt, min(acc * dt, mal - P.vx));
  if (in_.x) P.dir = in_.x > 0 ? 1 : -1;
  P.coyote -= dt; P.buffer -= dt; if (in_.hoppNy) P.buffer = .13; if (P.mark) P.coyote = .1;
  if (P.buffer > 0 && P.coyote > 0) { P.vy = HOPP * (P.vem === 0 ? 1.02 : 1); P.buffer = 0; P.coyote = 0; P.mark = false; P.klipp = true; ljud('hopp'); puff(P.x, P.y, 6, ['#ffffff']); }
  if (!in_.hopp && P.klipp && P.vy > 0) { P.vy *= .5; P.klipp = false; }
  P.vy -= GRAV * dt;
  P.glider = P.vem === 1 && !P.mark && in_.hopp && P.vy < 0; if (P.glider) P.vy = max(P.vy, -GLID);
  P.vy = max(P.vy, -22);
  // x-led, med knuff av lådor
  const w = T.bredd, h = T.hojd, dx = P.vx * dt;
  if (dx) {
    const nx = P.x + dx, k = krock(nx, P.y + .02, w, h - .04);
    if (!k) P.x = nx;
    else if (k !== true && P.vem === 1 && P.mark && abs(k.y - P.y) < .3) { // Luna knuffar lådan
      const ld = max(-KNUFF * dt, min(KNUFF * dt, dx)), lx = k.x + ld;
      if (!krock(lx, k.y + .02, .98, .94, k)) { k.x = lx; P.x += ld; P.vx = max(-KNUFF, min(KNUFF, P.vx)); if (random() < .2) puff(k.x - Math.sign(ld) * .5, k.y + .05, 1, ['#d8c0a0'], { fart: 1, upp: .5 }); }
      else P.vx = 0;
    } else { P.vx = 0; P.x = dx > 0 ? floor(nx + w / 2) - w / 2 - .001 : floor(nx - w / 2) + 1 + w / 2 + .001; if (k !== true) P.x = dx > 0 ? k.x - .49 - w / 2 - .001 : k.x + .49 + w / 2 + .001; }
  }
  // y-led
  const fore = P.y, ny = P.y + P.vy * dt, varMark = P.mark; P.mark = false;
  const k = krock(P.x, ny, w, h);
  if (k) {
    if (P.vy < 0) { P.y = k === true ? floor(ny) + 1 : k.y + .98; if (k === true && krock(P.x, P.y, w, h)) P.y = fore; if (!varMark && P.vy < -8) { ljud('land'); puff(P.x, P.y, 5, ['#ffffff'], { fart: 2, upp: .3 }); } P.mark = true; }
    else { P.y = k === true ? floor(ny + h) - h - .001 : k.y - h - .001; }
    P.vy = 0;
  } else {
    P.y = ny;
    if (P.vy <= 0) { // plattformar man hoppar upp igenom
      for (let tx = floor(P.x - w / 2); tx <= floor(P.x + w / 2 - .001); tx++) { const ty = floor(fore - .001); if (cell(tx, ty) === '-' && fore >= ty + 1 - .001 && P.y < ty + 1) { P.y = ty + 1; P.vy = 0; P.mark = true; } }
    }
  }
  // lådor faller
  for (const l of B.lador) { l.vy -= GRAV * dt; const y = l.y + l.vy * dt; if (krock(l.x, y, .98, .98, l)) { l.vy = 0; l.y = Math.round(l.y * 50) / 50; } else l.y = y; if (l.y < -5) { l.x = l.hx; l.y = l.hy; } l.o.position.set(l.x, l.y, 0); }
  // taggar
  for (let ty = floor(P.y + .1); ty <= floor(P.y + h - .2); ty++) for (let tx = floor(P.x - w / 2 + .15); tx <= floor(P.x + w / 2 - .15); tx++) if (cell(tx, ty) === '^') aj(P.x - (tx + .5));
  if (P.y < -4) falla();
}

function byt() {
  if (!P.syster) { ljud('nej'); return; }
  const ny = 1 - P.vem, T = TJEJER[ny];
  if (krock(P.x, P.y + .01, T.bredd, T.hojd)) { ljud('nej'); TJ[P.vem].k.rotation.z = .3; return; }
  P.vem = ny; ljud('byt'); puff(P.x, P.y + .7, 16, ny ? ['#c8a0ff', '#ffffff'] : ['#ffb066', '#ffffff'], { fart: 3, g: 0 });
}

function aj(fran = 0) {
  if (P.oskad > 0 || S.lage !== 'spel') return;
  P.oskad = 1.4; P.vy = 8; P.vx = (fran >= 0 ? 1 : -1) * 6; P.mark = false; S.skak = .3; ljud('aj');
  if (S.skydd > 0) { S.skydd--; puff(P.x, P.y + .8, 18, ['#f4ede4', '#cfefff'], { fart: 4 }); hud(); return; }
  if (P.syster) { // systern flyger iväg i en bubbla, som i Donkey Kong
    P.syster = false; const q = P.spar[0]; S.flyg = { x: q.x, y: q.y + .7, t: 0, vem: 1 - P.vem }; puff(q.x, q.y + .7, 14, ['#ffd0ec', '#ffffff'], { fart: 3 }); hud(); return;
  }
  falla();
}
function falla() { if (S.faller) return; S.faller = .001; ljud('fall'); $('svart').style.opacity = 1; }
function igen() {
  S.faller = 0; $('svart').style.opacity = 0;
  if (B.D.slutbana) { laddaBana(B.id); return; } // Nattslottet börjar om från början, med fulla skydd
  nollstall(B.cp); P.oskad = 1; hud();
}
function fasyster(x, y) { if (P.syster) return; P.syster = true; S.flyg = null; ljud('syster'); puff(x, y, 20, ['#ffd0ec', '#ffffff', '#ffd84a'], { fart: 4, g: 0 }); P.spar = P.spar.map(q => ({ ...q, x: P.x, y: P.y })); hud(); }

/* ---------- ett steg i spelet ---------- */
function steg(dt) {
  S.tid += dt; P.oskad -= dt;
  if (S.faller) { S.faller += dt; if (S.faller > .5) igen(); return; }
  if (S.lage === 'spel' && K.bytNy) byt();
  rorSpelare(dt);
  // spår som systern följer (ca 1,3 rutor bakom)
  const T = mitt(), lage = rorelse(); const sist = P.spar[P.spar.length - 1], l = sist.l + hypot(P.x - sist.x, P.y - sist.y);
  if (l - sist.l > .02) P.spar.push({ x: P.x, y: P.y, l, lage, dir: P.dir }); while (P.spar.length > 2 && l - P.spar[1].l > 1.3) P.spar.shift();
  const px = P.x, py = P.y + T.hojd / 2;
  // samla
  for (const s of B.saker) {
    if (s.tagen) continue; if (hypot(px - s.x, py - s.y) > (s.typ === 'katt' ? .9 : .75)) continue;
    s.tagen = true; s.o.visible = false;
    if (s.typ === 'stj') { S.stj++; ljud('stj'); puff(s.x, s.y, 6, ['#ffd23a', '#ffffff'], { g: 0 }); }
    if (s.typ === 'bok') { S.bok[s.i] = true; ljud('stor'); puff(s.x, s.y, 20, ['#ffd84a', '#ffffff'], { fart: 5, g: 0 }); }
    if (s.typ === 'katt') { S.katt[s.i] = true; ljud('mjau'); puff(s.x, s.y, 24, ['#cfefff', '#ffffff', '#ffd0ec'], { fart: 5, g: 0 }); }
    hud();
  }
  // lyktor och bubblor
  for (const L of B.lyktor) if (abs(px - L.x) < .8 && abs(P.y - L.y) < 2) { if (!L.tand) { L.tand = true; B.cp = [L.x, L.y]; L.o.userData.ljus.material.color.set('#ffd84a'); ljud('lykta'); puff(L.x, L.y + 2, 12, ['#ffd84a', '#ffffff'], { g: -2 }); } if (!P.syster) fasyster(L.x, L.y + 1); }
  for (const b of B.bubblor) if (hypot(px - b.x, py - b.y) < 1 && !P.syster) { fasyster(b.x, b.y); b.o.scale.setScalar(1.5); }
  // fiender
  for (const e of B.fiender) {
    if (e.dod) { e.dod += dt; continue; } e.t += dt;
    if (e.flyger) { e.x = e.hx + sin(e.t * .8) * 2; e.y = e.hy - .5 + sin(e.t * 2.2) * .9; }
    else { const nx = e.x + e.v * 1.6 * dt, fram = floor(nx + e.v * .45), fy = floor(e.y + .01); if (fast(cell(fram, fy)) || !fast(cell(fram, fy - 1)) && cell(fram, fy - 1) !== '-' ) e.v *= -1; else e.x = nx; }
    const dx = px - e.x, dy = P.y - (e.y + .4);
    if (abs(dx) < .4 + T.bredd / 2 && P.y < e.y + .85 && P.y + T.hojd > e.y + .1) {
      if (P.vy < -1 && dy > .05) { e.dod = .001; e.o.visible = false; P.vy = 11; P.klipp = false; ljud('puff'); puff(e.x, e.y + .4, 22, ['#ffffff', B.D.varld === 'natt' ? '#b48aff' : '#ff8ab0'], { fart: 5 }); }
      else aj(dx);
    }
  }
  // dörrar i skolgården: stå i dörren en stund så går man in
  for (const d of B.dorrar) {
    const i = S.lage === 'spel' && abs(px - d.x) < .6 && abs(P.y - d.y) < .3 && P.mark;
    d.t = i ? d.t + dt : max(0, d.t - dt * 2); d.o.userData.port.material.color.set(i ? '#fff6c8' : { skog: '#5fbf3a', godis: '#ff7ab8', moln: '#5ab0ff', natt: '#3a1a6a' }[d.till]).lerp(new THREE.Color({ skog: '#5fbf3a', godis: '#ff7ab8', moln: '#5ab0ff', natt: '#3a1a6a' }[d.till]), 1 - min(1, d.t / .8));
    if (d.t > .8) { d.t = 0; ljud('dorr'); bytBana(d.till); }
  }
  // mål
  if (B.mal && S.lage === 'spel' && abs(px - B.mal.x) < .9 && abs(P.y - B.mal.y) < 2.2) klar();
}

function rorelse() {
  if (S.lage === 'klar') return 'jubel';
  if (P.glider) return 'glid';
  if (!P.mark) return P.vy > 0 ? 'hopp' : 'fall';
  if (P.vem === 0 && fast(cell(floor(P.x), floor(P.y + 1.2)))) return abs(P.vx) > .5 ? 'kryp' : 'vila';
  return abs(P.vx) > .5 ? 'spring' : 'vila';
}

function klar() {
  S.lage = 'klar'; ljud('klocka'); P.vx = 0;
  const id = B.id; SPAR.klar[id] = true; SPAR.stjarnor[id] = max(SPAR.stjarnor[id] || 0, S.stj);
  SPAR.katter[id] = (SPAR.katter[id] || Array(B.katterTot).fill(false)).map((v, i) => v || S.katt[i]);
  SPAR.bokstaver[id] = (SPAR.bokstaver[id] || []).length ? SPAR.bokstaver[id].map((v, i) => v || S.bok[i]) : S.bok.slice(); spara();
  for (let i = 0; i < 6; i++) setTimeout(() => puff(B.mal.x + (random() - .5) * 4, B.mal.y + 3, 14, ['#ff7fa8', '#ffd23d', '#8fd0ff', '#b8ffb0']), i * 250);
  const tot = B.saker.filter(s => s.typ === 'stj').length;
  $('klarText').innerHTML = `<div class="rad">${ikon.stj}<b>${S.stj}/${tot}</b></div>` + (B.D.ord ? `<div class="rad ord">${B.D.ord.split('').map((c, i) => `<b class="${S.bok[i] ? 'har' : ''}">${c}</b>`).join('')}</div>` : '') + (B.katterTot ? `<div class="rad">${S.katt.map(k => `<span class="katt ${k ? 'har' : ''}">${ikon.katt}</span>`).join('')}</div>` : '');
  kl.add('klar'); setTimeout(() => { kl.remove('klar'); bytBana('skola', id); }, 3800);
}

function bytBana(id, ut) { S.faller = 0; $('svart').style.opacity = 1; S.lage = 'byter'; setTimeout(() => { laddaBana(id, ut); S.lage = 'spel'; $('svart').style.opacity = 0; }, 380); }

/* ---------- HUD ---------- */
const ikon = {
  stj: '<svg viewBox="0 0 24 24"><path d="M12 1.8l3 6.6 7.2.8-5.4 4.8 1.5 7.1L12 17.5 5.7 21.1l1.5-7.1L1.8 9.2 9 8.4z" fill="#ffd23a" stroke="#fff6d0" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  katt: '<svg viewBox="0 0 24 24"><path d="M4 21c0-6 2-9 4-10L6 3l5 4h2l5-4-2 8c2 1 4 4 4 10z" fill="#f4ede4" stroke="#2a1a35" stroke-width="1.6" stroke-linejoin="round"/></svg>',
};
function hud() {
  $('stjAntal').textContent = S.stj ?? 0;
  $('ord').innerHTML = (B?.D.ord || '').split('').map((c, i) => `<b class="${S.bok?.[i] ? 'har' : ''}">${c}</b>`).join('');
  $('katter').innerHTML = B?.D.slutbana ? Array.from({ length: S.skyddMax }, (_, i) => `<span class="katt ${i < S.skydd ? 'har' : ''}">${ikon.katt}</span>`).join('') : (S.katt || []).map(k => `<span class="katt ${k ? 'har' : ''}">${ikon.katt}</span>`).join('');
  $('lag').className = P.syster ? 'tva' : 'en'; $('lag').dataset.vem = P.vem;
  $('totKatter').textContent = antalKatter();
}

/* ---------- kontroller: ←, →, Hopp, Byt ---------- */
const K = { x: 0, hopp: false, hoppNy: false, bytNy: false }, tang = {}, knapp = {};
addEventListener('keydown', e => { if (e.repeat) return; tang[e.code] = true; if (['Space', 'ArrowUp', 'KeyW', 'KeyZ'].includes(e.code)) knapp.hoppTryck = true; if (['KeyX', 'ShiftLeft', 'ShiftRight', 'KeyB', 'Tab'].includes(e.code)) { knapp.bytTryck = true; e.preventDefault(); } if (S.lage === 'titel' && (e.code === 'Enter' || e.code === 'Space')) borja(); });
addEventListener('keyup', e => { tang[e.code] = false; });
for (const [id, nyckel] of [['vK', 'v'], ['hK', 'h'], ['hoppK', 'hopp'], ['bytK', 'byt']]) {
  const el = $(id); const ned = e => { e.preventDefault(); knapp[nyckel] = true; el.classList.add('ned'); if (nyckel === 'hopp') knapp.hoppTryck = true; if (nyckel === 'byt') knapp.bytTryck = true; startaLjud(); }, upp = () => { knapp[nyckel] = false; el.classList.remove('ned'); };
  el.addEventListener('pointerdown', ned); el.addEventListener('pointerup', upp); el.addEventListener('pointercancel', upp); el.addEventListener('pointerleave', upp);
}
function lasKontroller() {
  const v = tang.ArrowLeft || tang.KeyA || knapp.v, h = tang.ArrowRight || tang.KeyD || knapp.h;
  K.x = (h ? 1 : 0) - (v ? 1 : 0); K.hopp = !!(tang.Space || tang.ArrowUp || tang.KeyW || tang.KeyZ || knapp.hopp);
  K.hoppNy = !!knapp.hoppTryck; K.bytNy = !!knapp.bytTryck; knapp.hoppTryck = knapp.bytTryck = false;
}

/* ---------- bilden ---------- */
const kmal = new THREE.Vector3(), kpos = new THREE.Vector3(); let kamKlar = false;
function rita(dt) {
  const t = S.tid, T = mitt();
  // ledaren
  const F = TJ[P.vem], E = TJ[1 - P.vem];
  F.g.position.set(P.x, P.y, 0); F.g.rotation.y += ((P.dir > 0 ? 1 : -1) * (PI / 2 - .55) - F.g.rotation.y) * min(1, dt * 14);
  posera(F, rorelse(), dt, abs(P.vx), t); F.g.visible = P.oskad <= 0 || floor(P.oskad * 14) % 2 === 0;
  // systern
  if (P.syster && S.lage !== 'titel') {
    const q = P.spar[0], stilla = hypot(q.x - P.x, q.y - P.y) < 1.25 && P.mark;
    E.g.visible = true; E.g.position.set(q.x - (stilla ? P.dir * .15 : 0), q.y, -.35);
    E.g.rotation.y += ((q.dir > 0 ? 1 : -1) * (PI / 2 - .55) - E.g.rotation.y) * min(1, dt * 10);
    const ql = S.lage === 'klar' ? 'jubel' : stilla ? 'vila' : q.lage; posera(E, ql === 'glid' && P.vem === 1 ? 'fall' : ql, dt, stilla ? 0 : abs(P.vx), t + 1);
  } else if (S.flyg) { S.flyg.t += dt; E.g.visible = S.flyg.t < 2.5; E.g.position.set(S.flyg.x - S.flyg.t * .6, S.flyg.y + S.flyg.t * 2.4, 0); E.g.rotation.y = sin(t * 3) * .6; posera(E, 'fall', dt, 0, t); }
  else if (S.lage !== 'titel') E.g.visible = false;
  if (S.lage === 'titel') { for (const [i, x] of [[0, -.8], [1, .8]]) { const G = TJ[i]; G.g.visible = true; G.g.position.set(B.start[0] + 3 + x, B.start[1], 2); G.g.rotation.y = x < 0 ? .5 : -.5; posera(G, 'vila', dt, 0, t + i); } }
  for (let i = 0; i < 2; i++) { const g = TJ[i].g, s = skugga[i]; let gy = -99; for (let y = floor(g.position.y + .1); y >= 0; y--) if (fast(cell(floor(g.position.x), y)) || cell(floor(g.position.x), y) === '-') { gy = y + 1 - (cell(floor(g.position.x), y) === '-' ? 0 : 0); break; } s.visible = g.visible && gy > -99; s.position.set(g.position.x, gy + .02, g.position.z); const d = g.position.y - gy; s.scale.setScalar(max(.4, 1 - d * .12) * (i ? 1.1 : .85)); }
  // saker
  for (const s of B.saker) if (!s.tagen) { s.o.position.y = s.y + sin(t * 2.5 + s.x) * .1; if (s.typ === 'stj') s.o.rotation.y = t * 2.5 + s.x; if (s.typ === 'katt') s.o.userData.k.rotation.y = sin(t * 1.5 + s.x) * .8; }
  for (const e of B.fiender) if (!e.dod) { e.o.position.set(e.x, e.y + (e.flyger ? 0 : abs(sin(e.t * 8)) * .12), 0); e.o.rotation.y = e.v > 0 && !e.flyger ? .8 : -.8; const k = e.o.userData.k; k.scale.set(1 + sin(e.t * 16) * .05, 1 - sin(e.t * 16) * .05, 1); k.children.forEach(c => { if (c.userData.vinge) c.rotation.z = c.userData.vinge * sin(e.t * 18) * .6; }); }
  for (const b of B.bubblor) { b.o.position.y = b.y + sin(t * 2 + b.x) * .15; b.o.scale.setScalar(max(1, b.o.scale.x - dt * 2)); b.o.rotation.y = t; }
  if (B.mal) B.mal.o.userData.klocka.rotation.z = S.lage === 'klar' ? sin(t * 14) * .5 : sin(t * 2) * .06;
  for (const d of B.dorrar) d.o.scale.setScalar(1 + min(1, d.t / .8) * .06);
  partiklar(dt);
  // kameran: följer ledaren, lite framför i farten
  const halvH = Math.tan(kam.fov * PI / 360), avst = kam.aspect < 1 ? 13.5 : 9.6, halvW = halvH * avst * kam.aspect;
  const tx = S.lage === 'titel' ? B.start[0] + 3 : P.x + P.dir * 1.4, ty = S.lage === 'titel' ? B.start[1] + 1.4 : P.y + 1.6;
  kmal.set(max(halvW - .5, min(B.w - halvW + .5, tx)), max(halvH * avst - 1.2, ty), 0);
  if (!kamKlar || S.hopp) { kpos.copy(kmal); kamKlar = true; S.hopp = false; } else { kpos.x += (kmal.x - kpos.x) * min(1, dt * 4); kpos.y += (kmal.y - kpos.y) * min(1, dt * (kmal.y < kpos.y ? 5 : 2.5)); }
  S.skak = max(0, (S.skak || 0) - dt);
  const sk = S.skak * .5; kam.position.set(kpos.x + (random() - .5) * sk, kpos.y + .5 + (random() - .5) * sk, avst); kam.lookAt(kpos.x, kpos.y, 0);
  sol.position.set(kpos.x - 6, kpos.y + 14, 10); sol.target.position.set(kpos.x, kpos.y - 2, 0);
  SKOG_U.tid.value = t; bokeh.uniforms.focus.value = avst; komp.render(dt);
}

/* ---------- start ---------- */
function borja() { if (S.lage !== 'titel') return; startaLjud(); kl.add('spelar'); S.lage = 'spel'; kamKlar = false; }
$('spela').addEventListener('click', borja);
laddaBana(BANOR[location.hash.slice(1)] ? location.hash.slice(1) : 'skola'); S.lage = 'titel';
let fore = performance.now(), ack = 0;
function loop(nu) {
  requestAnimationFrame(loop); const dt = min(.05, (nu - fore) / 1000); fore = nu; ack += dt;
  lasKontroller(); while (ack >= 1 / 120) { steg(1 / 120); ack -= 1 / 120; K.hoppNy = K.bytNy = false; }
  rita(dt);
}
requestAnimationFrame(loop);
window.__spel = { S, P, B: () => B, laddaBana, K };
