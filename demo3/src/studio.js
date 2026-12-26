// Fotostudio för figurerna: används bara när man bygger (node verktyg/bygg.js studio).
import * as T from 'three'; import { laddaFigurer, laddaMamma } from './figurdata.js'; import { MAMMAPOSER } from './mamma.js'; import { Flicka } from './flicka.js'; import { sol } from './figurmaterial.js'; import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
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
