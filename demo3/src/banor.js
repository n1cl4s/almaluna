// Äventyrsbanorna: Skolgården + sex egna världar. Varje bana har sin egen form, sina hinder och sin dekor.
import * as T from 'three'; import { godisbutik } from './godisbutik.js'; import { Bygg, laga } from './bygge.js'; import { byggBana } from './bana.js'; const PI = Math.PI, { sin, cos, abs } = Math; import { TEMAN } from './teman.js'; import { Varld } from './delar.js'; import { ljustrad } from './ljustrad.js'; import { pirat } from './pirat.js'; import { xzone } from './xzone.js'; import { djungel } from './gruva.js'; import { emporia } from './resa.js'; import { skog } from './skog.js'; import { mansjo } from './mansjo.js'; import { mansjois } from './mansjois.js'; import { klockgrotta } from './grotta.js'; import { molnriket } from './moln.js'; import { svamptrippen } from './svamp.js'; import { dimdjungel } from './dimdjungel.js'; import { skateparken } from './skatepark.js'; import { cykelturen } from './cykel.js'; import { konserten } from './konsert.js'; import { skuggstaden } from './skuggstad.js'; import { godisdalen } from './godis.js'; import { chokladfabriken } from './choklad.js'; import { glassberget } from './glass.js'; import { glassmalt } from './glassmalt.js'; import { sockervaddsmolnen } from './sockervadd.js'; import { bakverken } from './bakverk.js'; import { godisorkestern } from './orkester.js'; import { morkskogen } from './morkskog.js'; import { nojesfaltet } from './nojesfalt.js'; import { fallet } from './fallet.js'; import { skuggslottet } from './skuggslott.js'; import { hemresan } from './hemresa.js'; import { stund } from './stund.js'; import { fard } from './farder.js'; import { fotbollsplanen } from './fotbollsplan.js';

// ---- små dekorsnickerier som återanvänds ----
function glödsvamp(v, x, z, s = 1, f1 = '#e8457a', lys = '#ff8ad8') { const y = v.markYZ(x, z), B = v.b(x); B.ror(.15 * s, .25 * s, 1.5 * s, '#ffe6d8', 0, laga(x, y + .75 * s, z, 0, 0, (v.r() - .5) * .18), 12); B.lagg(new T.SphereGeometry(1.05 * s, 20, 10, 0, PI * 2, 0, PI * .56).scale(1, .6, .85), f1, 0, laga(x, y + 1.35 * s, z)); for (let i = 0; i < 8; i++) { const az = i * 2.4, el = .35 + .45 * ((i * 3) % 4) / 3, cx = cos(az) * cos(el), cy = sin(el), cz = sin(az) * cos(el); B.klot(s * (.09 + .05 * (i % 3)), '#fff0fa', 0, laga(x + cx * 1.02 * s, y + 1.35 * s + cy * .6 * s, z + cz * .85 * s), 1); } v.glöd(x, y + 1.55 * s, z + .7, 2.0 * s, lys); }
function svavandeÖ(v, x, y, z, s = 1, löv = 0) { const B = v.b(x); B.lagg(new T.ConeGeometry(2.6 * s, 3.6 * s, 7).rotateX(PI).rotateY(.4), '#5a3a9a', 5, laga(x, y - 2.0 * s, z)); B.lagg(new T.CylinderGeometry(2.5 * s, 2.3 * s, .55 * s, 9), '#3fc98a', 0, laga(x, y + .1 * s, z)); B.lagg(new T.CylinderGeometry(2.55 * s, 2.7 * s, .28 * s, 9), '#8af0c0', 0, laga(x, y - .22 * s, z)); for (const q of [-1.1, .9]) B.lagg(new T.SphereGeometry(.9 * s, 12, 8).scale(1, .75, 1), v.tema.löv[(löv + (q > 0 ? 1 : 0)) % v.tema.löv.length], 0, laga(x + q * s, y + 1.25 * s, z)); B.ror(.1 * s, .07 * s, 1.0 * s, '#4a3a6a', 1, laga(x + .1 * s, y + .55 * s, z), 6); }
function kaktus(v, x, z, s = 1) { const y = v.markYZ(x, z), B = v.b(x), g = '#2f9a5a'; B.ror(.24 * s, .2 * s, 2.4 * s, g, 0, laga(x, y + 1.2 * s, z, 0, 0, .04), 10).klot(.2 * s, g, 0, laga(x, y + 2.4 * s, z), 1); for (const [q, hh] of [[-1, 1.1], [1, 1.4]]) { B.mellan([x, y + hh * s, z], [x + q * .72 * s, y + hh * s, z], .13 * s, .13 * s, g, 0, 8).mellan([x + q * .72 * s, y + hh * s, z], [x + q * .72 * s, y + (hh + .8) * s, z], .13 * s, .11 * s, g, 0, 8); } }
function gren(v, x, yTopp, färg = '#6b4a2a', blad = '#2f9a3e') { const B = v.b(x), bx = x - 5.2, by = yTopp + .5; B.mellan([bx, v.land(bx) - .5, -3.7], [bx, by + 2.6, -3.7], .6, .44, färg, 1, 10); B.mellan([bx, by, -3.7], [x, yTopp + .04, -.14], .44, .17, färg, 1, 9); B.mellan([x - .1, yTopp + .03, -.14], [x + 1.25, yTopp + .26, -.14], .17, .09, färg, 1, 8); for (const q of [-3.4, -2.2, -1.0, .55]) B.klot(.64, blad, 4, laga(x + q, yTopp + .2 - abs(q) * .16, -2.6 + abs(q) * .44), 1); }
// bossen Drömmätaren: en svävande skuggvarelse med ett stort lysande öga – hoppa tre gånger på huvudet
function drömmätare(v, x, y, mål) {
  const B = new Bygg(88), hus = '#2a1a52', lila = '#6a3ab0', rosa = '#ff7ad9';
  B.klot(1.45, hus, 0, laga(0, 0, 0), 2);
  for (const q of [-1, 1]) { B.klot(.92, '#3a2470', 0, laga(q * 1.25, -.5, .05), 1); B.klot(.66, hus, 0, laga(q * 1.95, -1.0, 0), 1); B.lagg(new T.ConeGeometry(.26, .95, 8), lila, 4, laga(q * .7, 1.45, 0, 0, 0, -q * .45)); }
  B.lagg(new T.SphereGeometry(.62, 22, 14).scale(1, 1, .55), '#fbf6ff', 0, laga(0, .22, 1.02));
  B.klot(.34, rosa, 0, laga(0, .22, 1.38), 1); B.klot(.17, '#140a20', 0, laga(0, .22, 1.7), 1); B.klot(.07, '#ffffff', 0, laga(.1, .32, 1.82), 1);
  B.lagg(new T.SphereGeometry(.62, 18, 10).scale(1.15, .42, .3), '#120818', 0, laga(0, -.55, 1.15));
  for (const q of [-1, 1]) B.klot(.11, '#fbf6ff', 0, laga(q * .22, -.45, 1.34), 1); for (const q of [-.34, -.12, .12, .34]) B.lagg(new T.ConeGeometry(.08, .2, 5), '#fbf6ff', 0, laga(q, -.6, 1.36, PI, 0, 0));
  const g = new T.Group(), m = new T.Mesh(B.geo(), v.sm); m.castShadow = true; m.receiveShadow = true; g.add(m);
  const gl = v.glöd(0, 0, 0, 2.4, '#ff8ae0'); gl.position.set(0, .25, 1.6); g.add(gl);
  // Sista fasen får en egen pulserande aura så spelaren direkt ser att bossen blivit farligare.
  const fasMat = new T.MeshBasicMaterial({ color: '#ff604d', transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false });
  const fasRing = new T.Mesh(new T.TorusGeometry(2.05, .075, 8, 40), fasMat); fasRing.visible = false; v.scen.add(fasRing);
  g.position.set(x, y, .1); v.scen.add(g);
  const r0 = mål.ring.material, in0 = mål.g.children[1]; r0.emissiveIntensity = .04; r0.color.set('#6a6470'); in0.visible = false;
  const bos = { x0: x, g, hp: 3, klar: false, vaken: 0, obero: 0, skada: 0, fasRing, segerTid: 0, segerKlar: false };
  // En tydlig bossattack: ögat laddar först upp en skuggkula. Spelaren hinner läsa attacken och hoppa undan.
  const kula = new T.Group(), km = new T.MeshBasicMaterial({ color: '#b66aff' }), ringM = new T.MeshBasicMaterial({ color: '#f0b5ff', transparent: true, opacity: .8 });
  const kroppKula = new T.Mesh(new T.SphereGeometry(.30, 18, 14), km); kula.add(kroppKula);
  const ringKula = new T.Mesh(new T.TorusGeometry(.43, .035, 8, 24), ringM); kula.add(ringKula); v.scen.add(kula); kula.visible = false;
  // Den fjärde salvan i mellanfasen delar sig i tre projektiler med olika vinklar.
  const extraKulor = [1, 2].map(() => { const q = new T.Group(); q.add(kroppKula.clone(), ringKula.clone()); v.scen.add(q); q.visible = false; return q; });
  const kulor = [kula, ...extraKulor], doljKulor = () => kulor.forEach(q => { q.visible = false; });
  const attack = { timer: 1.35, laddar: 0, aktiv: false, vx: 0, vy: 0, liv: 0, skjutna: 0, tung: false, special: false, salva: false, skott: [] }; bos.attack = attack; bos.projektil = kula; bos.projektiler = kulor;
  // En synlig siktlinje visar vart skuggkulan riktas under laddningen – spelaren kan hinna byta position.
  const sikteMat = new T.MeshBasicMaterial({ color: '#f0b5ff', transparent: true, opacity: .24, depthWrite: false });
  const sikteLinje = new T.Mesh(new T.CylinderGeometry(.035, .10, 1, 8), sikteMat);
  const upp = new T.Vector3(0, 1, 0), riktning = new T.Vector3();
  sikteLinje.visible = false; v.scen.add(sikteLinje); bos.sikte = sikteLinje;
  // En gyllene stötvåg gör varje lyckad studs tydlig även på en liten mobilskärm.
  const impactMat = new T.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: 0, depthWrite: false });
  const impactRing = new T.Mesh(new T.TorusGeometry(1, .075, 8, 32), impactMat);
  impactRing.visible = false; v.scen.add(impactRing); let impactTid = 0; bos.impactRing = impactRing;
  // Bossens nederlag får en kort final: ljusblixt, expanderande ring och utslungade skuggfragment.
  const deathMat = m.material.clone(); deathMat.transparent = true; deathMat.opacity = 1; deathMat.depthWrite = false; m.material = deathMat;
  const deathRingMat = new T.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide });
  const deathRing = new T.Mesh(new T.TorusGeometry(1, .11, 8, 40), deathRingMat); deathRing.visible = false; v.scen.add(deathRing); bos.deathRing = deathRing;
  const deathBits = Array.from({ length: 10 }, (_, i) => {
    const mesh = new T.Mesh(new T.IcosahedronGeometry(.13 + (i % 3) * .035, 0), new T.MeshBasicMaterial({ color: i % 2 ? '#ff8ae0' : '#ffe27a', transparent: true, opacity: 1 }));
    mesh.visible = false; v.scen.add(mesh);
    const a = i / 10 * Math.PI * 2, speed = 2.2 + (i % 4) * .55;
    return { mesh, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed + .9 };
  });
  bos.traff = () => {
    if (bos.klar || bos.obero > 0) return;
    bos.hp--; bos.obero = .8; bos.skada = 1; impactTid = .28; impactRing.position.set(g.position.x, g.position.y - .2, .72); impactRing.scale.setScalar(.35); impactMat.opacity = .95; impactRing.visible = true;
    // En lyckad studs avbryter en pågående attack och ger spelaren en kort, säker återhämtningslucka.
    attack.aktiv = false; attack.laddar = 0; attack.timer = .85; attack.skott.length = 0; attack.salva = false; doljKulor(); sikteLinje.visible = false;
    if (bos.hp <= 0) {
      bos.klar = true; bos.segerTid = 0; bos.segerKlar = false; bos.segerY = g.position.y;
      fasRing.visible = false; fasMat.opacity = 0; attack.aktiv = false; attack.laddar = 0; attack.skott.length = 0; attack.salva = false; doljKulor(); sikteLinje.visible = false;
      r0.emissiveIntensity = .45; r0.color.set('#ffd23f'); in0.visible = true;
      deathRing.position.set(g.position.x, g.position.y, .62); deathRing.scale.setScalar(.2); deathRingMat.opacity = .95; deathRing.visible = true;
      deathBits.forEach(({ mesh, vx, vy }) => { mesh.position.set(g.position.x, g.position.y, .8); mesh.scale.setScalar(1); mesh.material.opacity = 1; mesh.visible = true; mesh.userData.vx = vx; mesh.userData.vy = vy; });
      v.glöd(x, y, 1.6, 4.2, '#ffe27a');
    } };
  bos.ater = () => { impactTid = 0; impactRing.visible = false; impactMat.opacity = 0; deathRing.visible = false; deathRingMat.opacity = 0; deathBits.forEach(({ mesh }) => { mesh.visible = false; mesh.material.opacity = 1; }); bos.segerTid = 0; bos.segerKlar = false; deathMat.opacity = 1; fasRing.visible = false; fasMat.opacity = 0; g.visible = true; g.rotation.z = 0; g.scale.setScalar(1); gl.scale.setScalar(1); g.position.set(x, v.mark(x) + 2.8, .1); r0.emissiveIntensity = .04; r0.color.set('#6a6470'); in0.visible = false; attack.timer = 1.35; attack.laddar = 0; attack.aktiv = false; attack.skjutna = 0; attack.tung = false; attack.special = false; attack.salva = false; attack.skott.length = 0; kulor.forEach(q => { q.scale.setScalar(1); q.visible = false; }); km.color.set('#b66aff'); ringM.color.set('#f0b5ff'); sikteMat.color.set('#f0b5ff'); sikteLinje.visible = false; };
  bos.steg = (dt, t, S, h) => {
    if (bos.klar || !bos.vaken || S.dod > 0) return;
    if (bos.obero > 0) { sikteLinje.visible = false; kula.visible = false; return; }
    if (attack.laddar > 0) {
      attack.laddar -= dt; gl.scale.setScalar(1.15 + .35 * Math.sin(t * 24));
      const dx = S.x - g.position.x, dy = S.y + .9 - (g.position.y + .1), d = Math.max(.001, Math.hypot(dx, dy));
      sikteLinje.position.set((S.x + g.position.x) / 2, attack.special ? v.mark(g.position.x) + .42 : (S.y + .9 + g.position.y + .1) / 2, .62);
      sikteLinje.scale.set(attack.special ? 2.25 : attack.salva ? 1.45 : attack.tung ? 1.7 : 1, d, 1); riktning.set(attack.special ? Math.sign(dx || -1) : dx / d, attack.special ? 0 : dy / d, 0);
      sikteLinje.quaternion.setFromUnitVectors(upp, riktning);
      sikteMat.color.set(attack.special ? '#ff536b' : attack.salva ? '#7dffe4' : attack.tung ? '#ffe27a' : '#f0b5ff'); sikteMat.opacity = .17 + .13 * (.5 + .5 * Math.sin(t * 18)); sikteLinje.visible = true;
      if (attack.laddar <= 0) {
        sikteLinje.visible = false;
        const dx = S.x - g.position.x, dy = S.y + .9 - (g.position.y + .1), d = Math.max(.001, Math.hypot(dx, dy));
        const fart = attack.special ? 8.6 : attack.tung ? 5.4 : attack.salva ? 6.4 : bos.hp === 1 ? 10 : 7.2;
        const vinkel = Math.atan2(dy, dx), vinklar = attack.salva ? [-.27, 0, .27] : [0];
        attack.skott = vinklar.map(a => ({ x: g.position.x, y: attack.special ? v.mark(g.position.x) + .42 : g.position.y + .15, vx: attack.special ? Math.sign(dx || -1) * fart : Math.cos(vinkel + a) * fart, vy: attack.special ? 0 : Math.sin(vinkel + a) * fart, liv: 3.4, aktiv: true }));
        attack.vx = attack.skott[0].vx; attack.vy = attack.skott[0].vy;
        attack.aktiv = true; attack.liv = 3.4; attack.skjutna++; attack.timer = bos.hp === 1 ? .82 : 1.9;
        km.color.set(attack.special ? '#ff4b62' : attack.salva ? '#4ce8c8' : attack.tung ? '#ffd65a' : '#b66aff'); ringM.color.set(attack.special ? '#ffc0ca' : attack.salva ? '#c1fff2' : attack.tung ? '#fff0a8' : '#f0b5ff');
        kulor.forEach((q, i) => { const s = attack.skott[i]; q.visible = !!s; if (s) { q.position.set(s.x, s.y, .55); q.scale.setScalar(attack.salva ? 1.08 : attack.special ? 1.8 : attack.tung ? 1.45 : 1); } });
      }
    } else if (attack.aktiv) {
      sikteLinje.visible = false; let traffad = false;
      for (let i = 0; i < attack.skott.length; i++) {
        const s = attack.skott[i], q = kulor[i]; if (!s.aktiv) continue;
        s.x += s.vx * dt; s.y += s.vy * dt; s.liv -= dt; q.position.set(s.x, s.y, .55); q.children[1].rotation.z += dt * 5;
        if (Math.abs(s.x - S.x) < (attack.special ? .92 : attack.tung ? 1.02 : .68) && Math.abs(s.y - (S.y + .85)) < (attack.special ? .62 : attack.tung ? 1.15 : .88)) {
          h.skada(Math.sign(s.x - S.x) || 1); h.P.ring(s.x, s.y, attack.special ? '#ff536b' : attack.salva ? '#4ce8c8' : '#d6a0ff', attack.special ? 1.05 : .7, attack.special ? 10 : 7); h.P.gnistor(s.x, s.y, 10, attack.special ? '#ff7182' : attack.salva ? '#7dffe4' : '#c58cff', 3.8);
          traffad = true; break;
        }
        if (s.liv <= 0 || Math.abs(s.x - g.position.x) > 22) { s.aktiv = false; q.visible = false; }
      }
      if (traffad) { attack.skott.forEach(s => { s.aktiv = false; }); doljKulor(); attack.aktiv = false; }
      else { attack.aktiv = attack.skott.some(s => s.aktiv); kulor.forEach((q, i) => { q.visible = !!attack.skott[i]?.aktiv; }); }
    } else {
      sikteLinje.visible = false; attack.timer -= dt;
      if (attack.timer <= 0) {
        attack.special = bos.hp === 1 && (attack.skjutna + 1) % 4 === 0;
        attack.salva = bos.hp === 2 && (attack.skjutna + 1) % 4 === 0;
        attack.tung = !attack.special && !attack.salva && (attack.skjutna + 1) % 3 === 0;
        attack.laddar = attack.special ? .72 : attack.salva ? 1.05 : attack.tung ? .95 : bos.hp === 1 ? .38 : .72;
        km.color.set(attack.special ? '#ff4b62' : attack.salva ? '#4ce8c8' : attack.tung ? '#ffd65a' : '#b66aff');
        ringM.color.set(attack.special ? '#ffc0ca' : attack.salva ? '#c1fff2' : attack.tung ? '#fff0a8' : '#f0b5ff');
        sikteMat.color.set(attack.special ? '#ff536b' : attack.salva ? '#7dffe4' : attack.tung ? '#ffe27a' : '#f0b5ff');
        gl.scale.setScalar(attack.special || attack.salva ? 1.9 : attack.tung ? 1.75 : 1.5);
      }
    }
    if (!attack.aktiv) doljKulor();
    if (!attack.laddar && !attack.aktiv) gl.scale.setScalar(1);
  };
  v.rorliga.push((t, dt) => {
    if (impactTid > 0) { impactTid = Math.max(0, impactTid - dt); const p = 1 - impactTid / .28; impactRing.scale.setScalar(.35 + p * 1.35); impactMat.opacity = .95 * (1 - p); if (impactTid <= 0) impactRing.visible = false; }
    if (bos.obero > 0) bos.obero -= dt; bos.skada = Math.max(0, bos.skada - dt * 3);
    if (bos.klar) {
      bos.segerTid = Math.min(1.35, bos.segerTid + dt); const p = bos.segerTid / 1.35;
      // Först en kort studs/rotation, sedan stiger bossen och löses upp i ljus.
      const s = p < .2 ? 1 + .3 * Math.sin(p / .2 * Math.PI) : 1.3 * Math.max(.001, 1 - (p - .2) / .8);
      g.scale.setScalar(s); gl.scale.setScalar(s * (1 + .25 * Math.sin(p * Math.PI * 5)));
      g.position.y = bos.segerY + p * 2.1; g.rotation.z += dt * (p < .28 ? 5.5 : 3.2);
      deathMat.opacity = 1 - Math.max(0, Math.min(1, (p - .2) / .8));
      deathRing.position.set(g.position.x, bos.segerY + .15, .62); deathRing.scale.setScalar(.2 + p * 3.1); deathRingMat.opacity = .95 * (1 - p);
      deathBits.forEach(({ mesh }) => { mesh.position.x += mesh.userData.vx * dt; mesh.position.y += mesh.userData.vy * dt; mesh.userData.vy -= 3.8 * dt; mesh.rotation.x += dt * 5; mesh.rotation.y += dt * 7; mesh.material.opacity = 1 - p; });
      if (p >= 1) { g.visible = false; deathRing.visible = false; deathBits.forEach(({ mesh }) => { mesh.visible = false; }); bos.segerKlar = true; }
      return;
    }
    const fas = bos.hp === 1, mx = Math.min(Math.max((v.KX ?? x) - .6, x - 3.2), x + 3.2), fart = fas ? 1.85 : 1.15, gx = g.position.x + Math.min(Math.max(mx - g.position.x, -fart * dt), fart * dt), gy = v.mark(gx) + 2.8 + Math.sin(t * (fas ? 2.7 : 1.7)) * (fas ? 1.15 : .9);
    g.position.set(gx, gy, .1); g.rotation.z = Math.sin(t * (fas ? 2.1 : 1.2)) * (fas ? .2 : .12); g.scale.setScalar(1 + bos.skada * .22 + (fas ? .055 : .03) * Math.sin(t * (fas ? 10 : 5)));
    fasRing.visible = fas; if (fas) { fasRing.position.set(g.position.x, g.position.y, .16); fasRing.rotation.z = t * .8; fasRing.scale.setScalar(1 + .07 * Math.sin(t * 9)); fasMat.opacity = .34 + .2 * (.5 + .5 * Math.sin(t * 11)); }
  });
  return bos;
}
function pyramid(v, x, z, half, h, f1 = '#c9823a', f2 = '#e0a452') { const B = v.b(x), y = v.markYZ(x, z) - .4, n = 4; for (let i = 0; i < n; i++) { const w = half * 2 * (1 - i / n); B.lada(w, h / n + .04, w, i % 2 ? f1 : f2, 5, laga(x, y + (h / n) * (i + .5), z), .08); } B.klot(.5, '#ffd23f', 4, laga(x, y + h + .35, z), 2); }

// 2. Pirathavet – bryggor över solnedgångens hav, flottar, repgungor från master, rullande tunnor och ett skepp i fjärran.
// 3. Snötopparna – norrsken över fjället. Man klättrar hela vägen upp till toppen: gungor över isvaken, snöbollar, glidande isblock och istrappor.
function sno(scen) {
  const TM = TEMAN.sno, v = new Varld(scen, TM, { seed: 43, minX: -6, maxX: 146, skog: false, ridå: 0, botten: -.5,
    land: [[-40, 1.4], [-4, 0], [8, .2], [18, 1.2], [32, 1.0], [44, 1.8], [56, 1.4], [66, 2.4], [78, 2.0], [88, 3.2], [102, 3.0], [112, 4.2], [124, 4.9], [132, 5.8], [144, 6.6], [180, 6.6]],
    vatten: [{ x0: 24, x1: 32, y: -.06 }, { x0: 94, x1: 101, y: -.06 }], asfalt: [[0, 146]] });
  const M = x => v.mark(x), is = { f: '#d6ecff', f2: '#7fb0e0', mt: 4 };
  v.ord = 'FJÄLL'; v.kattPos = [9, 20, 38, 50, 70, 84, 108, 136]; v.strålar = [6, 24, 46, 70, 92, 116, 134];
  for (let x = -4; x < 144; x += 5 + v.r() * 4.5) v.gran(x, -3.4 - v.r() * 5, 1.0 + v.r() * .9);
  for (let x = 0; x < 144; x += 11 + v.r() * 8) v.gran(x, -14 - v.r() * 10, 1.7 + v.r() * .8, '#174e5a', '#dcecff');
  v.plattform(7, 11, 1.4, is); v.plattform(12.5, 16, 2.8, is); v.rad(7.4, 2.1, 10.6, 2.1, 4); v.rad(13, 3.5, 15.6, 3.5, 3); v.äpple(14.2, 4.1); v.bokstav('F', 9, 2.5);
  // isvak och gungor
  v.ställning(19, 34.5, 5.4, '#3f5fa8', '#eaf6ff'); for (const [i, x] of [22.6, 26.4, 30.2].entries()) v.gunga(x, 5.4, { färg: ['#3f8fe0', '#eaf6ff', '#9a6ad8'][i], rep: '#dcecff', fas: i * 1.15, L: 4.1 });
  v.rad(21, 2.9, 31.5, 2.9, 5, .5); v.bokstav('J', 36.5, 3.3);
  // snöboll som rullar mot en
  v.hinder(46, -2.4, 'snö', { a: 38, b: 56, r: .5 }); v.rad(38, 2.8, 54, 2.8, 7);
  // isstuds upp till en hylla
  v.studs(58, M(58), 17, 2.6, '#4aa8f0', '#173a6a'); v.plattform(60.5, 64.5, 4.4, is); v.plattform(66, 70, 5.8, is); v.rad(66.4, 6.5, 69.6, 6.5, 3); v.äpple(68, 7.2); v.bokstav('Ä', 62.5, 5.6);
  v.hinder(82, 2.4, 'snö', { a: 72, b: 90, r: .48 }); v.bokstav('L', 74.5, 3.8); v.rad(73, 3.4, 88, 3.4, 5);
  // sprickan: glidande isblock
  v.mover(92, 96, 3.1, { dx: 1.2, T: 4.2, f: '#cfe6ff', f2: '#6fa4dc', mt: 4 }); v.mover(99.6, 102.8, 3.5, { dx: 1.0, T: 4.2, fas: PI, f: '#cfe6ff', f2: '#6fa4dc', mt: 4 });
  v.rad(94, 5.2, 101, 5.2, 4, .6);
  v.bokstav('L', 112, 5.9);
  // istrappor mot toppen
  v.plattform(124, 128, 5.9, is); v.plattform(129.5, 133.5, 7.2, is); v.rad(124.4, 6.6, 127.6, 6.6, 3); v.rad(130, 7.9, 133, 7.9, 3); v.äpple(131.5, 8.6);
  { const B = v.b(140), y = v.markYZ(140, -24) - 1; B.ror(1, .2, 22, '#4a6ab0', 5, laga(140, y + 10, -24), 7).ror(.72, .06, 12, '#eef6ff', 5, laga(140, y + 26.5, -24), 7); }
  v.port(139, M(139), '#ffd23f', '#7ad8ff'); return v.slut();
}
// 4. Öknens pyramider – sanddyner, oaser och till slut den stora trappstegspyramiden som man klättrar ända upp på.
function oken(scen) {
  const TM = TEMAN.oken, v = new Varld(scen, TM, { seed: 54, minX: -6, maxX: 148, skog: false, ridå: 0, botten: -.6,
    land: [[-40, 1.0], [-4, 0], [14, .3], [28, 1.6], [42, .5], [56, .8], [66, .4], [78, 1.4], [92, .6], [104, 1.4], [116, .8], [124, .6], [148, .6], [180, .6]],
    vatten: [{ x0: 44, x1: 52, y: -.07 }, { x0: 83, x1: 90, y: -.07 }], asfalt: [[0, 148]] });
  const M = x => v.mark(x), sand = { f: '#f0cc86', f2: '#b8803e', mt: 5 }, y0 = .6;
  v.ord = 'ÖKNEN'; v.kattPos = [10, 22, 38, 58, 72, 96, 112, 134]; v.strålar = [8, 28, 48, 68, 90, 110, 130, 142];
  for (const [x, z, s] of [[4, -4, 1], [16, -5.5, 1.2], [36, -4.2, .9], [60, -5, 1.1], [76, -6, 1.3], [100, -4.4, 1], [118, -5, 1.1]]) kaktus(v, x, z, s);
  for (const [x, z, s] of [[44.5, -4, 1.15], [51.6, -4.6, 1.3], [84, -4.4, 1.1], [89.6, -4, 1.25]]) v.palm(x, z, s);
  for (const [x, z, s] of [[16, -30, 6], [72, -34, 8], [140, -26, 5.5]]) pyramid(v, x, z, s, s * 1.25);
  for (const x of [42, 98]) { const B = v.b(x), y = M(x); B.ror(.34, .22, 4.2, '#e8b86a', 5, laga(x, y + 2.1, -1.6), 4).ror(.03, .2, .8, '#ffd23f', 4, laga(x, y + 4.6, -1.6), 4); }
  v.plattform(7, 11, 1.5, sand); v.plattform(12.5, 16.5, 3.0, sand); v.rad(7.4, 2.2, 10.6, 2.2, 4); v.rad(13, 3.7, 16, 3.7, 3); v.äpple(14.4, 4.3); v.bokstav('Ö', 9, 2.5);
  v.hinder(30, -2.4, 'sten', { a: 20, b: 41, r: .5 }); v.rad(20, 2.4, 40, 2.6, 8);
  // första oasen: palmgungor
  v.ställning(42.5, 53.5, 5.2, '#b8803e', '#ffd23f'); for (const [i, x] of [45.5, 48, 50.5].entries()) v.gunga(x, 5.2, { färg: ['#e0503a', '#f0b436', '#1aa8c8'][i], rep: '#f0d8a0', fas: i * 1.2, L: 4.0 });
  v.rad(44.5, 2.8, 51.5, 2.8, 4, .5); v.bokstav('K', 41, 2.7);
  v.plattform(56, 60, 1.8, sand); v.rad(56.5, 2.5, 59.5, 2.5, 3);
  // studs upp på en sandhylla
  v.studs(63, M(63), 16.8, 2.6, '#e0503a', '#6a2014'); v.plattform(65.5, 69.5, 4.3, sand); v.plattform(71, 75, 5.8, sand); v.rad(71.4, 6.5, 74.6, 6.5, 3); v.äpple(73, 7.2); v.bokstav('N', 67, 5.5);
  // andra oasen: glidande stenflotte
  v.mover(84, 88, .8, { dx: 2.0, T: 4.4, f: '#e0aa66', f2: '#b8803e', mt: 5, tjock: .3 }); v.rad(84, 2.9, 89.5, 2.9, 4, .6);
  v.hinder(104, -2.5, 'sten', { a: 92, b: 116, r: .48 }); v.rad(92, 2.4, 114, 2.4, 8); v.bokstav('E', 106, 3.3);
  // den stora trappstegspyramiden
  { const B = v.b(134); for (let i = 0; i < 5; i++) { const w = 22 - i * 3.8; B.lada(w, 1.5, 3.4, i % 2 ? '#e8b062' : '#d4904a', 5, laga(134, y0 - .1 + .75 + i * 1.5, -3.6), .09); } B.klot(.62, '#ffd23f', 4, laga(134, y0 + 8.6, -3.6), 2); }
  const P = (a, b, h) => v.plattform(a, b, y0 + h, { ...sand, stolpar: false });
  P(123, 126.6, 1.5); P(126.6, 130.2, 3.0); P(130.2, 133.8, 4.5); P(133.8, 137.4, 6.0); P(137.4, 141.8, 7.5);
  v.bokstav('N', 128.4, 5.0); v.rad(124, 3.5, 129.5, 5.0, 4, .3); v.rad(131, 5.9, 136, 7.4, 4, .3); v.äpple(139.4, 9.5);
  v.port(139.5, y0 + 7.5, '#ffd23f', '#ff8a3a'); return v.slut();
}
// 5. Klocktornet – natt över koppartak, hissar, pendelgungor, rullande kugghjul och klocktornet med sin stora urtavla.
function klock(scen) {
  const TM = TEMAN.klock, v = new Varld(scen, TM, { seed: 65, minX: -6, maxX: 138,
    land: [[-40, 1.2], [-4, 0], [14, .4], [26, 1.2], [40, .8], [54, 1.4], [68, 1.0], [82, 1.6], [96, 1.2], [110, 1.6], [122, 1.0], [138, .9], [182, .9]], vatten: [{ x0: 60, x1: 66, y: -.06 }], asfalt: [[0, 138]], botten: -.5 });
  const M = x => v.mark(x), koppar = { f: '#e8b04a', f2: '#8a5a22', mt: 4 };
  v.ord = 'KLOCK'; v.kattPos = [11, 24, 38, 56, 74, 92, 110, 128]; v.strålar = [8, 28, 48, 70, 92, 114];
  v.plattform(7, 11, 1.5, koppar); v.plattform(12.5, 16.5, 3.0, koppar); v.rad(7.4, 2.2, 10.6, 2.2, 4); v.rad(13, 3.7, 16, 3.7, 3); v.äpple(14.4, 4.3); v.bokstav('K', 9, 2.5);
  v.hinder(30, -2.4, 'hjul', { a: 19, b: 38, r: .5 }); v.rad(18, 2.3, 36, 2.3, 8);
  // hiss upp till kopparhyllan
  v.mover(40, 44, 2.2, { dy: 2.6, T: 4.2, ...koppar, tjock: .26, form: 'hiss' }); v.plattform(46, 50, 5.0, koppar); v.rad(46.4, 5.7, 49.6, 5.7, 3); v.bokstav('L', 48, 6.3);
  // pendelgungor över fontänen
  v.ställning(52.5, 68, 5.6, '#8a5a22', '#f0b436'); for (const [i, x] of [56.8, 60.6, 64.4].entries()) v.gunga(x, 5.6, { färg: ['#f0b436', '#e06a3a', '#e8b04a'][i], rep: '#c89a4a', fas: i * 1.3, L: 4.2, amp: .5, freq: 1.12 });
  v.rad(55.5, 3.0, 65.5, 3.0, 5, .5);
  v.plattform(70, 74, 2.2, koppar); v.rad(70.4, 2.9, 73.6, 2.9, 3); v.bokstav('O', 72, 3.5);
  // fjäderstuds upp på kugghjuls-hyllorna
  v.studs(78, M(78), 16.8, 2.6, '#f0a830', '#5c3610'); v.plattform(80.5, 84.5, 4.4, koppar); v.plattform(86, 90, 5.9, koppar); v.rad(86.4, 6.6, 89.6, 6.6, 3); v.äpple(88, 7.2);
  v.hinder(104, -2.4, 'hjul', { a: 92, b: 118, r: .48 }); v.rad(92, 2.9, 114, 2.9, 6); v.bokstav('C', 94, 3.4);
  v.bokstav('K', 128, 2.7); v.rad(126, 2.8, 130, 2.8, 3, .5); v.äpple(122, 3.2);
  // stort klocktorn i bakgrunden med urtavla och lysande fönster
  { const x = 96, z = -14, y = v.markYZ(x, z) - 1, B = v.b(x); B.lada(9, 20, 7, '#3a4a7a', 5, laga(x, y + 10, z), .1).lada(10, .7, 8, '#e8b04a', 4, laga(x, y + 20.2, z), .08); B.ror(.05, 6.2, 4.6, '#2c3a66', 5, laga(x, y + 22.6, z, 0, PI / 4, 0), 4).klot(.5, '#ffd23f', 4, laga(x, y + 25.4, z), 2); B.lagg(new T.CylinderGeometry(3.2, 3.2, .3, 36).rotateX(PI / 2), '#f7ecd0', 0, laga(x, y + 16.4, z + 3.6)).lagg(new T.CylinderGeometry(2.7, 2.7, .2, 36).rotateX(PI / 2), '#f0b436', 4, laga(x, y + 16.4, z + 3.8)); for (const [len, wd, ang] of [[1.9, .22, .6], [2.4, .15, -1.2]]) B.lada(wd, len, .14, '#2a2a4a', 0, laga(x + sin(ang) * len / 2, y + 16.4 + cos(ang) * len / 2, z + 3.95, 0, 0, -ang), .02); for (const q of [-2.4, 2.4]) B.lada(.9, 1.5, .2, '#ffffff', 8, laga(x + q, y + 9, z + 3.56), .04); }
  for (let x = 6; x < 136; x += 10) v.lykta(x, -2.0, 2.9, '#ffcf6a', '#3a2a1e');
  v.port(133, M(133), '#ffd23f', '#ff8ad0'); return v.slut();
}
// 6. Drömmarnas dal – Rayman/Yooka-fantasi: glödsvampar som studsmattor, molnflak över lykt-sjöar, blomrankor och svävande öar i skymningen.
function drom(scen) {
  const TM = TEMAN.drom, v = new Varld(scen, TM, { seed: 77, minX: -6, maxX: 146, skog: false, ridå: 10, botten: -.95,
    land: [[-40, 1.2], [-4, 0], [12, .6], [24, 1.6], [36, .8], [48, 1.4], [60, .6], [72, 1.2], [84, .8], [96, 1.6], [108, 1.0], [120, 1.8], [132, 1.0], [146, .8], [180, .8]],
    vatten: [{ x0: 38, x1: 48, y: -.07 }, { x0: 86, x1: 95, y: -.07 }, { x0: 124, x1: 131, y: -.07 }], asfalt: [[0, 8], [52, 70], [100, 120]] });
  const M = x => v.mark(x), socker = { f: '#ffe0f4', f2: '#c88cff' }, moln = { f: '#ffe6fa', f2: '#e0a8ff', tjock: .34, z: 1.05 };
  v.ord = 'DRÖM'; v.kattPos = [10, 22, 34, 54, 76, 98, 114, 134]; v.strålar = [6, 26, 46, 66, 88, 110, 130];
  for (const [x, z, s, f1, lys] of [[1, -5, 1.4, '#e8457a', '#ff8ad8'], [17, -7.5, 1.9, '#8a5cf0', '#b48cff'], [30, -5, 1.2, '#2fb8c8', '#7af0ff'], [55, -8, 2.0, '#e8457a', '#ff9ae0'], [70, -6.5, 1.5, '#8a5cf0', '#b48cff'], [80, -8, 1.8, '#2fb8c8', '#7af0ff'], [101, -6, 1.5, '#e8457a', '#ff9ae0'], [117, -8, 2.0, '#8a5cf0', '#b48cff'], [136, -6, 1.5, '#2fb8c8', '#7af0ff']]) glödsvamp(v, x, z, s, f1, lys);
  for (const [x, z, f, s] of [[8, -10, 1, 1.7], [27, -10.5, 4, 1.9], [43, -9, 5, 1.6], [66, -10, 3, 1.8], [90, -9.5, 1, 1.7], [112, -10, 4, 1.9], [130, -9, 5, 1.6]]) v.träd(x, z, f, s, f);
  for (const [x, y, z, s, l] of [[15, 11, -20, 1.5, 1], [60, 13, -25, 2.0, 3], [103, 10, -19, 1.3, 4], [133, 14, -27, 1.8, 5], [38, 16, -31, 1.2, 0]]) svavandeÖ(v, x, y, z, s, l);
  v.plattform(6, 10, 1.5, socker); v.plattform(11.5, 15.5, 3.0, socker); v.rad(6.4, 2.2, 9.6, 2.2, 4); v.rad(12, 3.7, 15, 3.7, 3); v.äpple(14.2, 4.2); v.bokstav('D', 8, 2.7);
  // studsande glödsvamp upp till sockermolnen
  v.svamp(19, M(19), 18, { r: 1.1, f1: '#e8457a', lys: '#ff9ae0' }); v.plattform(21.5, 25.5, 5.2, socker); v.rad(22, 5.9, 25, 5.9, 3); v.bokstav('R', 23.5, 6.5);
  // molnflak över den första lykt-sjön
  v.mover(39, 42.6, 1.4, { dx: 1.0, dy: .45, T: 5, ...moln, form: 'moln' }); v.mover(44.4, 48, 1.8, { dx: 1.0, dy: .45, T: 5, fas: PI, ...moln, form: 'moln' });
  v.rad(39, 3.4, 48, 3.4, 5, .6); v.äpple(44.5, 4.6);
  // andra svampen
  v.svamp(54, M(54), 17.5, { r: 1.0, f1: '#2fb8c8', lys: '#7af0ff' }); v.plattform(56.5, 60.5, 5.0, socker); v.rad(57, 5.7, 60, 5.7, 3); v.bokstav('Ö', 58.5, 6.3);
  // blomranka över andra sjön
  v.gunga(90.5, 7.4, { lian: true, L: 5.2, amp: .6, freq: 1.02, färg: '#ffd6f0', rep: '#2fb88a', w: 1.9 }); gren(v, 90.5, 7.4, '#4a3a6a', '#e06ad0');
  v.rad(88, 4.2, 93, 4.2, 3, .5); v.bokstav('M', 90.5, 4.2);
  // tredje svampen och ett svävande molnflak
  v.svamp(104, M(104), 17.5, { r: 1.0, f1: '#8a5cf0', lys: '#c8a0ff' }); v.plattform(106.5, 110.5, 5.2, socker); v.mover(112, 116, 5.8, { dx: 2.0, T: 4.6, ...moln, form: 'moln' });
  v.rad(107, 5.9, 110, 5.9, 3); v.äpple(108.5, 6.6);
  // sista sjön: två molnflak
  v.mover(124.4, 127, 1.3, { dx: .7, dy: .4, T: 4.4, ...moln, form: 'moln' }); v.mover(128.8, 131.2, 1.6, { dx: .5, dy: .4, T: 4.0, fas: PI, ...moln, form: 'moln' });
  v.rad(125, 3.2, 131, 3.2, 4, .5);
  const mål = v.port(143.5, M(143.5), '#ffd23f', '#ff7ad9'); v.svamp(135.2, M(135.2), 19.2, { r: 1.15, f1: '#ff5fa8', lys: '#ffb0e8' }); const L = v.slut(); L.boss = drömmätare(v, 138.5, M(138.5) + 2.8, mål); return L;
}

// de första sekunderna på Skolgården: bågar av mynt visar vägen över stängslet, bänken och målburen
const forstaMynten = b => { b.stjarnor.push([4.6, .95], [5.6, 1.7], [6.7, 2.6], [8.9, 3.1], [16.9, 1.9], [18.2, 2.7], [19.5, 3.0], [23.4, 3.2], [24.9, 3.5], [31.2, 3.3], [32.8, 2.5]); return b; };

// rus: true slår på ruset (src/rus.js), och världen bestämmer hur det ser ut
const ALLA = [
  { id: 'skolgard', rus: true, namn: 'Skolgården', färg: '#62c845', bygg: scen => stund(scen, forstaMynten(byggBana(scen)), 'skolgard'), tema: TEMAN.skolgard, vidare: 'skatepark' },
  { id: 'djungel', namn: 'Djungelruinerna', färg: '#27b9ee', bygg: scen => djungel(scen), tema: TEMAN.djungel },
  { id: 'pirat', namn: 'Pirathavet', färg: '#ff9a5a', bygg: scen => pirat(scen), tema: TEMAN.pirat },
  { id: 'sno', namn: 'Snötopparna', färg: '#7ab4ff', bygg: scen => sno(scen), tema: TEMAN.sno },
  { id: 'oken', namn: 'Öknens pyramider', färg: '#f0b436', bygg: scen => oken(scen), tema: TEMAN.oken },
  { id: 'klock', namn: 'Klocktornet', färg: '#b48cff', bygg: scen => klock(scen), tema: TEMAN.klock },
  { id: 'xzone', namn: 'Extreme Zone', färg: '#7dffb0', bygg: scen => xzone(scen), tema: TEMAN.xzone, vidare: 'godisbutik' },
  { id: 'godisbutik', film: true, namn: 'Godisbutiken', färg: '#ff6fa6', bygg: scen => fard(scen, godisbutik(scen), 'godisbutik'), tema: TEMAN.godisbutik, vidare: 'godis' },
  { id: 'drom', namn: 'Drömmarnas dal', färg: '#ff7ad0', bygg: scen => drom(scen), tema: TEMAN.drom },
  { id: 'lysskog', rus: true, namn: 'Den lysande skogen', färg: '#6ff0ff', bygg: scen => fard(scen, skog(scen), 'lysskog'), tema: TEMAN.lysskog, vidare: 'mansjo' },
  { id: 'mansjo', langt: x => 1.17 - .17 * Math.min(1, Math.max(0, (x - 612) / 24)) /* vid sista stranden syns vattnets underkant annars */, namn: 'Månsjön', färg: '#ffe6b0', bygg: scen => fard(scen, mansjo(scen), 'mansjo'), tema: TEMAN.mansjo, vidare: 'klockgrotta' },
  { id: 'mansjois', namn: 'Frusna Månsjön', färg: '#a8ecff', bygg: scen => mansjois(scen), tema: TEMAN.mansjois }, // samma sjö när den frusit. Öppnas på kartan, se forvandla.js
  { id: 'klockgrotta', rus: true, namn: 'Klockgrottan', färg: '#ffd27a', bygg: scen => fard(scen, klockgrotta(scen), 'klockgrotta'), tema: TEMAN.klockgrotta, vidare: 'molnriket' },
  { id: 'molnriket', rus: true, namn: 'Molnriket', färg: '#ffb0d0', bygg: scen => fard(scen, molnriket(scen), 'molnriket'), tema: TEMAN.molnriket, vidare: 'svamptrippen' },
  { id: 'svamptrippen', namn: 'Svamptrippen', färg: '#ff5ab8', bygg: scen => fard(scen, svamptrippen(scen), 'svamptrippen'), tema: TEMAN.svamptrippen, vidare: 'dimdjungel' },
  { id: 'dimdjungel', rus: true, namn: 'Dimdjungeln', färg: '#3ad08a', bygg: scen => fard(scen, stund(scen, dimdjungel(scen), 'dimdjungel'), 'dimdjungel'), tema: TEMAN.dimdjungel, vidare: 'ljustrad' },
  { id: 'ljustrad', namn: 'Ljusträdets krona', färg: '#ffd05a', bygg: scen => fard(scen, ljustrad(scen), 'ljustrad'), tema: TEMAN.ljustrad, vidare: 'konsert' },
  { id: 'skatepark', rus: true, namn: 'Skateparken', färg: '#25d0e0', bygg: scen => skateparken(scen), tema: TEMAN.skatepark, vidare: 'planen' },
  { id: 'planen', namn: 'Fotbollsplanen', färg: '#f2c21c', bygg: scen => fotbollsplanen(scen), tema: TEMAN.planen, vidare: 'emporia' },
  { id: 'cykel', namn: 'Cykelturen', färg: '#8ccbee', bygg: scen => cykelturen(scen), tema: TEMAN.cykel, vidare: 'xzone' },
  { id: 'konsert', namn: 'Konserten', färg: '#ff3f9a', bygg: scen => fard(scen, konserten(scen), 'konsert'), tema: TEMAN.konsert, vidare: 'skuggstaden' },
  { id: 'godis', namn: 'Lösgodisdalen', färg: '#ff5a8a', bygg: scen => fard(scen, stund(scen, godisdalen(scen), 'godis'), 'godis'), tema: TEMAN.godis, vidare: 'choklad' },
  { id: 'choklad', rus: 'choklad', namn: 'Chokladfabriken', färg: '#c8763a', bygg: scen => stund(scen, chokladfabriken(scen), 'choklad'), tema: TEMAN.choklad, vidare: 'glass' },
  { id: 'glass', rus: true, namn: 'Glassberget', färg: '#4ab8ff', bygg: scen => stund(scen, glassberget(scen), 'glass'), tema: TEMAN.glass, vidare: 'sockervadd' },
  { id: 'glassmalt', rus: 'choklad', namn: 'Glassberget smälter', färg: '#ffb04a', bygg: scen => glassmalt(scen), tema: TEMAN.glassmalt }, // samma berg i solen. Öppnas på kartan, se forvandla.js
  { id: 'sockervadd', rus: 'sockervadd', namn: 'Sockervaddsmolnen', färg: '#ff8ac8', bygg: scen => sockervaddsmolnen(scen), tema: TEMAN.sockervadd, vidare: 'bakverk' },
  { id: 'bakverk', rus: 'choklad', namn: 'Bakverken', färg: '#ff9ab8', bygg: scen => bakverken(scen), tema: TEMAN.bakverk, vidare: 'orkester' },
  { id: 'orkester', namn: 'Godisorkestern', färg: '#ff8a3a', bygg: scen => fard(scen, godisorkestern(scen), 'orkester'), tema: TEMAN.orkester, vidare: 'lysskog' },
  { id: 'skuggstaden', rus: true, namn: 'Staden upp och ner', färg: '#e0263a', bygg: scen => fard(scen, stund(scen, skuggstaden(scen), 'skuggstaden'), 'skuggstaden'), tema: TEMAN.skuggstad, vidare: 'morkskogen' },
  { id: 'morkskogen', rus: true, namn: 'Mörkskogen', färg: '#3af0d0', bygg: scen => morkskogen(scen), tema: TEMAN.morkskogen, vidare: 'nojesfaltet' },
  { id: 'nojesfaltet', rus: true, namn: 'Nöjesfältet', färg: '#ff5a8a', bygg: scen => stund(scen, nojesfaltet(scen), 'nojesfaltet'), tema: TEMAN.nojesfaltet, vidare: 'fallet' },
  { id: 'fallet', rus: true, namn: 'Fallet', färg: '#3ac8f0', bygg: scen => fallet(scen), tema: TEMAN.fallet, vidare: 'skuggslottet' },
  { id: 'skuggslottet', rus: true, namn: 'Skuggslottet', färg: '#8a4af0', bygg: scen => skuggslottet(scen), tema: TEMAN.skuggslottet, vidare: 'hemresan' },
  { id: 'hemresan', film: true, namn: 'Där är ni ju!', färg: '#8886dc', bygg: scen => hemresan(scen), tema: TEMAN.hemresan },
  { id: 'emporia', namn: 'Emporia', färg: '#e2a83e', bygg: scen => stund(scen, emporia(scen), 'emporia'), tema: TEMAN.emporia, vidare: 'cykel' },
];
// Krav: `nat` = så mycket kraft det kostar att missa och fångas av nätet (då slungas man tillbaka dit man var).
// Godislandet är snällt, sedan blir det svårare och svårare. Ingen bana ska gå att klara genom att bara hålla åt höger: node test/kor.mjs krav
const KRAV = {
  godis: { nat: 5 },
  choklad: { nat: 8 },
  glass: { nat: 8 },
  mansjois: { nat: 10 },
  glassmalt: { nat: 10 },
  sockervadd: { nat: 10 },
  bakverk: { nat: 10 },
  orkester: { nat: 8 },
  svamptrippen: { nat: 0 }, // inget nät här, men hoppen får samma hjälp att landa
  dimdjungel: { nat: 12 },
  konsert: { nat: 12 },
  skuggstaden: { nat: 15 },
  morkskogen: { nat: 18 },
  nojesfaltet: { nat: 20 },
  skuggslottet: { nat: 22 },
};
for (const b of ALLA) { const K = KRAV[b.id], bygg = b.bygg; if (K) b.bygg = scen => { const L = bygg(scen); if (K.nat !== undefined) L.nat = K.nat; return L; }; }
// Gömda banor: koden ligger kvar, men de går inte att nå. Ta bort ett namn här för att få tillbaka banan.
const GOMDA = ['djungel', 'pirat', 'sno', 'oken', 'klock', 'drom', 'nattemporia'];
// Drömmarnas dal är dold i spelets vanliga karta, men öppnas för Playwright så bossen kan regressionstestas.
const TEST = typeof navigator !== 'undefined' && navigator.webdriver;
export const BANOR = ALLA.filter(b => !GOMDA.includes(b.id) || TEST && b.id === 'drom');
