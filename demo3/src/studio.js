// Fotostudio för figurerna: används bara när man bygger (node verktyg/bygg.js studio).
import * as T from 'three'; import { laddaFigurer, laddaMamma } from './figurdata.js'; import { mammaKram, barnKram } from './kram.js'; import { MAMMAPOSER } from './mamma.js'; import { plagg } from './klader.js'; import { Katt } from './katt.js'; import { Flicka } from './flicka.js'; import { sol } from './figurmaterial.js'; import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); document.body.append(r.domElement); r.domElement.style.background = '#6f8f6a'; /* genomskinliga toppar ska inte bli vita */ r.setSize(innerWidth, innerHeight); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NeutralToneMapping;
const s = new T.Scene(); s.background = new T.Color('#9fc6d8'); s.environment = new T.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture; s.environmentIntensity = .45;
const l = new T.DirectionalLight('#fff0d8', 3.2); l.position.set(3, 5, 4); sol.uSol.value.copy(l.position).normalize(); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -4, right: 4, top: 3, bottom: -2 }); l.shadow.normalBias = .02; l.shadow.bias = -.0005; s.add(l);
const g = new T.Mesh(new T.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#86a86a' })); g.receiveShadow = true; s.add(g);
const cam = new T.PerspectiveCamera(28, innerWidth / innerHeight, .1, 50), d = { ...laddaFigurer(), mamma: laddaMamma() }, fl = [], S0 = { mark: true, vx: 0, vy: 0, max: 7, dir: 1 };
// lista: [vem, x, läge, höjd, sekunder att simulera]
window.LJUS = { l, s, r, sol, fl };
window.STUDIO = (lista, kam) => {
  for (const f of fl) f.syns(false);
  for (const [vem, x, st, hojd = 0, tid = 1.2] of lista) {
    let f = fl.find(f => f.vem === vem && !f.upptagen); if (!f) { f = new Flicka(vem, d[vem], s); fl.push(f); } f.upptagen = 1; f.syns(true); const o = { ...S0, ...st }; if (o.mamma) { o.pose = MAMMAPOSER[o.mamma](1.3); } const n = Math.round(tid * 60); f.nyHar = true; f.yaw = o.vandMot ?? o.dir;
    for (let k = 1; k <= n; k++) { const kvar = (n - k) / 60; f.pos.set(x - kvar * o.vx * o.dir, hojd - kvar * o.vy, 0); if (o.lt && kvar <= o.lt) { o.lt = 0; f.landa(14); } f.blink = 2; f.uppdatera(1 / 60, o); }
  }
  for (const f of fl) f.upptagen = 0; cam.position.set(...kam[0]); cam.lookAt(...kam[1]); cam.fov = kam[2] || 28; cam.updateProjectionMatrix(); r.render(s, cam); return true;
};
// gruppkramen: k in i kramen, slapp när de ser på varandra
window.KRAM = (k, slapp, kam, vem = ['alma', 'luna'], t0 = 1) => {
  for (const f of fl) f.syns(false); const hamta = v => { let f = fl.find(f => f.vem === v); if (!f) { f = new Flicka(v, d[v], s); fl.push(f); } f.syns(true); f.nyHar = true; return f; }, m = hamta('mamma'), v = hamta(vem[0]), h = hamta(vem[1]);
  for (let i = 0; i < 330; i++) { const t = t0 + i / 60, K = i < 5 ? 0 : k, M = mammaKram(t, K, K, slapp, 1, { v, h }), bl = K > .6 && slapp < .4 ? 1 : 0, o = { ...S0, skala: 1.2, vind: 0, glad: 1, blund: bl }; m.blink = v.blink = h.blink = 2; m.pos.set(0, 0, 0); m.uppdatera(1 / 60, { ...o, ...M, skala: 1.26, vandMot: .0, titta: 0 });
    for (const [f, q] of [[v, -1], [h, 1]]) { const b = barnKram(t, K, slapp, q, f.vem === 'alma', m); f.pos.set(b.dx * 1.2, 0, b.dz * 1.2); f.uppdatera(1 / 60, { ...o, pose: b.pose, hander: b.hander, vandMot: b.vand, titta: .25 }); } }
  cam.position.set(...kam[0]); cam.lookAt(...kam[1]); cam.fov = kam[2] || 28; cam.updateProjectionMatrix(); r.render(s, cam); return true; };
// Katten Lo: läge är { fart, luft, vy, still, jama, tid }. nytt = börja om, annars går tiden vidare dt
let KA = null; window.PLAGGF = plagg; window.LO = (q, kam, nytt, dt = 1 / 60) => { for (const f of fl) f.syns(false); if (!KA) KA = new Katt(d.lo, s); if (nytt) { KA.t = 0; KA.still = q.still || 0; KA.rot.scale.setScalar(1.7); KA.pos.set(0, 0, 0); for (let i = 0; i < 90; i++) KA.uppdatera(1 / 60, q.fart || 0, 1, q.luft || 0, q.vy || 0); } if (q.jama) KA.jama(); KA.uppdatera(dt, q.fart || 0, 1, q.luft || 0, q.vy || 0); if (q.vrid !== undefined) KA.rot.rotation.y = q.vrid; cam.position.set(...kam[0]); cam.lookAt(...kam[1]); cam.fov = kam[2] || 28; cam.updateProjectionMatrix(); r.render(s, cam); return KA; };
