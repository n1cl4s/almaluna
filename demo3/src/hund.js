// Hundbossen i slutet av Djungeln: samma upplägg som hunden i huvudspelet.
// Den vrålar, jagar och hoppar mot tjejen, skäller efter några hopp och slår i fas 2 i marken så att en stötvåg rullar fram.
// Hoppa på huvudet/ryggen: den blir yr en stund och kan inte skada eller träffas. Fyra träffar så är den besegrad.
import * as T from 'three'; import { Bygg, laga } from './bygge.js';
const { sin, cos, abs, max, min, sign, PI } = Math;

export function hund(v, a0, a1, mål) {
  const brun = '#9a5a26', ljus = '#e2b47a', mork = '#4a2a14', svart = '#1a1210', rosa = '#e8566c', vit = '#fbf4e8';
  const del = (fn, n = 40) => { const B = new Bygg(n); fn(B); const m = new T.Mesh(B.geo(), v.sm); m.castShadow = true; m.receiveShadow = true; return m; };
  const g = new T.Group(), kropp = new T.Group(); g.add(kropp);
  // kroppen: bred bringa, smalare bak, ljus mage och mörk rygg med taggigt halsband
  kropp.add(del(B => {
    B.klot(1.05, brun, 0, laga(.55, 1.55, 0, 0, 0, 0, [1.05, .95, .95]), 2); B.klot(.92, brun, 0, laga(-.75, 1.5, 0, 0, 0, 0, [1.15, .85, .85]), 2);
    B.klot(.8, ljus, 0, laga(.5, 1.05, 0, 0, 0, 0, [1.2, .6, .85]), 2); B.klot(.75, mork, 0, laga(-.2, 2.05, 0, 0, 0, 0, [1.6, .45, .8]), 2);
    B.ror(.62, .62, .32, svart, 4, laga(1.25, 1.9, 0, 0, 0, PI / 2 - .5), 18);
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; B.lagg(new T.ConeGeometry(.1, .3, 6), '#d8d8e0', 4, laga(1.25 + .62 * sin(a) * .5, 1.9 + .62 * cos(a), .62 * sin(a), 0, a, -.5)); }
  }));
  // huvudet med käke, öron, ögon och tänder
  const huvud = new T.Group(); huvud.position.set(1.75, 2.35, 0); kropp.add(huvud);
  huvud.add(del(B => {
    B.klot(.78, brun, 0, laga(0, 0, 0, 0, 0, 0, [1.05, .92, .95]), 2); B.klot(.5, ljus, 0, laga(.62, -.18, 0, 0, 0, 0, [1.1, .72, .9]), 2);
    B.klot(.2, svart, 4, laga(1.12, -.02, 0), 2); B.klot(.38, mork, 0, laga(.25, .52, 0, 0, 0, 0, [1.3, .4, 1.25]), 2);
    for (const q of [-1, 1]) {
      B.klot(.21, vit, 0, laga(.52, .22, q * .36), 2); B.klot(.12, '#ffcf2a', 4, laga(.66, .22, q * .4), 2); B.klot(.07, svart, 4, laga(.74, .22, q * .42), 2);
      B.lada(.42, .1, .16, mork, 0, laga(.5, .42, q * .34, q * .35, 0, -.55), .03);                  // arga ögonbryn
      B.lagg(new T.ConeGeometry(.3, .8, 8).scale(1, 1, .45), mork, 0, laga(-.28, .62, q * .52, q * -.5, 0, .5)); // öron
      for (const z of [.16, .32]) B.lagg(new T.ConeGeometry(.06, .22, 5), vit, 0, laga(.86, -.42, q * z, PI, 0, 0));
      B.lagg(new T.ConeGeometry(.09, .34, 6), vit, 0, laga(.74, -.44, q * .4, PI, 0, 0));          // huggtänder
    }
  }));
  const kake = del(B => { B.klot(.42, ljus, 0, laga(.45, 0, 0, 0, 0, 0, [1.25, .42, .85]), 2); B.klot(.3, rosa, 0, laga(.42, .14, 0, 0, 0, 0, [1.2, .3, .7]), 2); for (const q of [-.2, 0, .2]) B.lagg(new T.ConeGeometry(.05, .18, 5), vit, 0, laga(.78, .2, q)); });
  kake.position.set(.3, -.42, 0); huvud.add(kake);
  // ben och svans
  const ben = [[1, .42], [1, -.42], [-1.15, .45], [-1.15, -.45]].map(([x, z]) => { const b = del(B => { B.mellan([0, 0, 0], [0, -1.05, 0], .3, .24, brun, 0, 10); B.klot(.3, ljus, 0, laga(.1, -1.1, 0, 0, 0, 0, [1.3, .6, 1]), 2); }, 12); b.position.set(x, 1.2, z); kropp.add(b); return b; });
  const svans = del(B => { B.mellan([0, 0, 0], [-.5, .55, 0], .16, .12, brun, 0, 8); B.mellan([-.5, .55, 0], [-.7, 1.1, 0], .12, .07, mork, 0, 8); }, 10); svans.position.set(-1.7, 1.85, 0); kropp.add(svans);
  // yrselstjärnor
  const stj = new T.Group(); for (let i = 0; i < 4; i++) { const s = new T.Mesh(new T.OctahedronGeometry(.18), new T.MeshBasicMaterial({ color: '#ffe14a' })); stj.add(s); } stj.position.set(1.8, 3.4, 0); stj.visible = false; g.add(stj);
  g.scale.setScalar(1.15); v.scen.add(g);
  // stötvågorna: en dammvall som rullar längs marken
  const VM = new T.MeshStandardMaterial({ color: '#f2d9a6', roughness: 1, transparent: true, opacity: .9 }), vagor = [];
  const nyVag = (x, d) => { const m = new T.Mesh(new T.TorusGeometry(.45, .2, 8, 16, PI), VM); m.rotation.y = 0; v.scen.add(m); vagor.push({ x, d, m }); };
  // porten är släckt tills hunden är besegrad
  const r0 = mål.ring.material, in0 = mål.g.children[1], av = () => { r0.emissiveIntensity = .04; r0.color.set('#6a6470'); in0.visible = false; }; av();
  const BRED = 3.4, HOJD = 2.9, MAX = 4;
  const b = { x0: a0 + 10, g, hp: MAX, max: MAX, klar: false, vaken: 0, obero: 1, vaknar: 'GRRRR!', x: a1 - 5, dir: -1, hgt: 0, vy: 0, st: 'vanta', t: 0, ph: 0, nasta: .9, hopp: 0, cyk: 0, inv: 0, dod: 0 };
  const fas = () => b.hp <= b.max / 3 ? 3 : b.hp <= b.max * 2 / 3 ? 2 : 1, ga = s => { b.st = s; b.t = 0; };
  b.ruta = () => { const y = v.mark(b.x) + b.hgt; return { x: b.x, hw: BRED / 2 + .1, lo: y + .3, hi: y + HOJD, topp: y + HOJD - .45 }; };
  b.traff = () => {
    if (b.klar) return; b.hp--; b.cyk = 0;
    if (b.hp <= 0) { b.klar = true; ga('dod'); r0.emissiveIntensity = .45; r0.color.set('#ffd23f'); in0.visible = true; v.glöd(mål.g.position.x, mål.g.position.y + 1.6, 1.6, 4.2, '#ffe27a'); for (const w of vagor) v.scen.remove(w.m); vagor.length = 0; }
    else ga('yr');
  };
  b.ater = () => { Object.assign(b, { x: a1 - 5, dir: -1, hgt: 0, vy: 0, st: 'vanta', t: 0, hopp: 0, cyk: 0, inv: 0, dod: 0, klar: false, hp: b.max }); g.visible = true; g.rotation.set(0, 0, 0); g.scale.setScalar(1.15); for (const w of vagor) v.scen.remove(w.m); vagor.length = 0; av(); };
  let laas = false;
  b.steg = (dt, t, S, c) => {
    b.t += dt; const mid = b.x, mot = () => { b.dir = S.x > mid ? 1 : -1; if (b.dir < 0 && b.x <= a0 + BRED / 2 + .2) b.dir = 1; if (b.dir > 0 && b.x >= a1 - BRED / 2 - .2) b.dir = -1; };
    const fort = min(1.35, 1 + (b.max - b.hp) * .12);
    // inne i arenan är man instängd tills hunden är besegrad
    if (b.st !== 'vanta' && !b.klar && S.dod <= 0) { laas = true; if (S.x < a0 + .4) { S.x = a0 + .4; S.vx = max(0, S.vx); } if (S.x > a1 - .4) { S.x = a1 - .4; S.vx = min(0, S.vx); } }
    if (b.st === 'vanta') { if (S.x > a0 + 2.5 && S.dod <= 0) { ga('vral'); mot(); c.skak(.5); c.ljud.vid(b.x).pang(); } }
    else if (b.st === 'vral') { if (b.t < .9) mot(); if (b.t > 1.25) ga('jaga'); }
    else if (b.st === 'jaga') {
      if (abs(S.x - mid) > 1.2 && b.hgt <= 0) mot();
      const sp = (b.hgt > 0 ? 8.4 : 4.6) * fort; b.x += b.dir * sp * dt; b.ph += dt * 9 * fort;
      if (b.hgt > 0 || b.vy > 0) { b.hgt += b.vy * dt; b.vy -= 26 * dt; if (b.hgt <= 0) { b.hgt = 0; b.vy = 0; b.hopp++; c.skak(.22); c.ljud.vid(b.x).land(1, true); c.P.damm?.(b.x, v.mark(b.x), 8, 1); if (b.hopp % 3 === 0) { ga('skall'); c.ljud.vid(b.x).pang(); } } }
      else if ((b.nasta -= dt) <= 0) { b.vy = 9.6; b.hgt = .01; b.nasta = .95 / fort; }
    }
    else if (b.st === 'skall') { mot(); if (b.t > 1 / Math.sqrt(fort)) { if (fas() >= 2) { nyVag(b.x + b.dir * 1.6, b.dir); if (fas() >= 3) nyVag(b.x - b.dir * 1.6, -b.dir); c.skak(.4); c.ljud.vid(b.x).pang(); } ga('jaga'); } }
    else if (b.st === 'yr') { b.hgt = max(0, b.hgt - dt * 6); if (b.t > 1.5) { b.inv = .45; mot(); ga('jaga'); } }
    else if (b.st === 'dod') { b.dod += dt; g.rotation.z = min(PI, b.dod * 4) * -b.dir; g.position.y += dt * (3 - b.dod * 9); if (b.dod > 1.1) g.visible = false; laas = false; }
    if (b.inv > 0) b.inv -= dt;
    b.x = min(max(b.x, a0 + BRED / 2), a1 - BRED / 2);
    b.obero = b.st === 'vanta' || b.st === 'vral' || b.st === 'yr' || b.st === 'dod' || b.inv > 0 ? 1 : 0;
    // stötvågorna: hoppa över dem
    for (let i = vagor.length - 1; i >= 0; i--) { const w = vagor[i]; w.x += w.d * 7 * dt; const y = v.mark(w.x); w.m.position.set(w.x, y, .2); w.m.scale.set(1, 1 + .2 * sin(t * 30), 1); if (w.x < a0 || w.x > a1) { v.scen.remove(w.m); vagor.splice(i, 1); continue; } if (Math.random() < dt * 30) c.P.damm?.(w.x, y, 2, .6); if (S.dod <= 0 && abs(S.x - w.x) < .55 && S.y < y + .55) c.skada(w.d); }
    // utseendet
    if (b.st === 'dod') return;
    const y = v.mark(b.x), spring = b.st === 'jaga' && b.hgt <= 0, sk = b.st === 'skall' || b.st === 'vral', yr = b.st === 'yr';
    g.position.set(b.x, y + b.hgt, .2); g.rotation.y = b.dir > 0 ? 0 : PI;
    g.rotation.z = b.hgt > 0 ? -.12 * sign(b.vy) * -1 : 0;
    const p = b.ph; ben.forEach((l, i) => l.rotation.z = spring ? sin(p + (i % 2 ? PI : 0) + (i > 1 ? .6 : 0)) * .7 : b.hgt > 0 ? (i < 2 ? -.8 : .8) : 0);
    kropp.position.y = spring ? abs(sin(p)) * .12 : yr ? -.35 : 0; kropp.scale.set(1, sk ? 1.04 + .04 * sin(t * 40) : 1, 1);
    kake.rotation.z = sk ? -.5 - .2 * sin(t * 30) : -.12 - .1 * abs(sin(t * 6));
    huvud.rotation.z = sk ? .25 : yr ? -.35 + .1 * sin(t * 5) : .05 * sin(t * 3);
    svans.rotation.z = yr ? -.6 : .5 * sin(t * (spring ? 18 : 6));
    stj.visible = yr; if (yr) stj.children.forEach((s, i) => { const a = t * 4 + i * PI / 2; s.position.set(.6 * cos(a), .1 * sin(a * 2), .6 * sin(a)); s.rotation.y = t * 5; });
    const blink = b.inv > 0 && (t * 16 | 0) % 2; g.visible = !blink;
  };
  return b;
}
