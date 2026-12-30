// Verkligheten bakom – slutbanan efter Fallet.
// Fem delar: den omöjliga korridoren, tyngdlösheten, den omöjliga världen, två verkligheter och hålet hem.
// Banan har egen fysik i väggrummet och portaler mellan rummen; allt annat är vanligt springande, hoppande och systerbyte.
import * as T from 'three'; import { Bygg, laga, slump } from './bygge.js'; import { TEMAN } from './teman.js'; import { Varld } from './delar.js'; import { MUSIK } from './musik.js';
const { sin, cos, PI, abs, min, max, floor, exp, hypot, random } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// Unity-riktningen: kall blågrå värld, blek cyan och varm guld för det som är verkligt/vägen framåt. Inget blinkande.
const NATT = '#101a2a', BLÅ = '#1a283b', KAKEL = '#d7dfe2', KAKEL2 = '#b7c3c9', GRÖN = '#32727a', LÖV = '#569e9a', GULD = '#ffcf8a', CYAN = '#bfe8ff', PINK = '#ffcf8a', VIOLET = '#bfe8ff', TRÄ = '#52464a', TAK = '#111a2a';
const CORR_END = 64, GRAV0 = 100, WALLX = 120, TOPY = 15, TOP0 = 118, TOP1 = 168;
const C1 = [180, 214], C2 = [228, 267], C3 = [281, 312], D0 = 320, GAP0 = 352, GAP1 = 372, DEND = 407, SLUTX = 405, MAX = 414;

export function verkligheten(scen) {
  const v = new Varld(scen, TEMAN.verkligheten, { seed: 4129, minX: 0, maxX: MAX, har: false, skog: false, ridå: 0, inne: true, land: [[-80, 0], [600, 0]] }), B = x => v.b(x), rnd = slump(884);
  const markY = x => (x >= 0 && x < 119.7) || (x >= C1[0] && x <= C1[1]) || (x >= C2[0] && x <= C2[1]) || (x >= C3[0] && x <= C3[1]) || (x >= D0 && x < GAP0) || (x >= GAP1 && x <= SLUTX) ? 0 : -30;
  v.mark = markY; v.markYZ = x => markY(x); v.ord = 'HEMMA'; v.strålar = [];
  const box = (x, y, z, w, h, d, c, mt = 4, ry = 0) => B(x).lada(w, h, d, c, mt, laga(x, y, z, 0, ry, 0), .035);
  const glow = (x, y, z, r, c) => v.glöd(x, y, z, r, c);
  const lamp = (x, y, z, c = GULD, r = 2.3) => { B(x).klot(.12, '#fff8df', 0, laga(x, y, z), 1); glow(x, y, z, r, c); };
  const rail = (x0, x1, y, z, c = '#a8d8d4', mt = 4) => { for (let x = x0; x <= x1 + .01; x += 4) box(x, y, z, .10, 1.0, .10, '#6f9ca0', mt); box((x0 + x1) / 2, y + .5, z, x1 - x0, .12, .16, c, mt); };
  const sign = (txt, x, y, z, w, c = '#d7fff5') => v.skylt(txt, x, y, z, w, c);
  const litBox = (x, y, z, w, h, d, c, a = .8) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: a, toneMapped: false })); m.position.set(x, y, z); scen.add(m); return m; };
  const ring = (x, y, z, r, c, tube = .05) => { const m = new T.Mesh(new T.TorusGeometry(r, tube, 10, 44), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .86, toneMapped: false, blending: T.AdditiveBlending, depthWrite: false })); m.position.set(x, y, z); scen.add(m); return m; };

  // ============================================================
  // I. RUMMET SOM INTE KAN FINNAS – en köpcenterkorridor som börjar om.
  // ============================================================
  box(32, -.28, -.5, 65, .56, 10, '#243f48', 4); box(32, -.19, -4.2, 65, .12, .35, '#b1e6df', 0);
  for (let x = 0; x < 64; x += 4) { box(x, 2.3, -4.65, 3.82, 4.6, .35, x % 8 ? '#153847' : '#1c4655', 4); box(x + 1.94, 2.3, -4.48, .10, 4.55, .16, '#5e9ca1', 0); box(x, .10, 1.3, 3.85, .045, 2.6, x % 8 ? '#2b4d56' : '#315c63', 5); }
  box(32, 4.72, -.5, 65, .30, 10.2, '#0b1b27', 4); for (let x = 5; x < 63; x += 8) { box(x, 4.50, -.5, 2.8, .075, 1.5, '#b6f5e7', 0); glow(x, 4.45, -.4, 2.1, '#72e8db'); }
  for (let x = 7; x < 62; x += 11) { lamp(x, 3.1, -3.9, GULD, 2.6); box(x - 2.4, 1.45, -4.28, 1.25, 2.25, .16, '#0b1d29', 4); box(x - 2.4, 2.58, -4.20, 1.36, .12, .2, GULD, 4); box(x - 2.4, 1.44, -4.17, .8, 1.5, .06, x % 2 ? '#2d6670' : '#3d4a8f', 0); } // dörrar och skyltfönster
  rail(0, 63, 1.1, 1.4); v.skylt('ÖPPET · ALLTID ÖPPET', 32, 4.05, -4.40, 14, '#c7fff5'); sign('← UTGÅNG', 8, 3.5, -4.39, 5.8, '#ffdf8f');
  // Tre lager av "fel" som bara syns när korridoren upprepar sig.
  const loopG = [new T.Group(), [], []];
  const makeLayer = n => { const g = new T.Group(); scen.add(g); loopG[n] = g; return g; };
  { // varv 2: dörrar och hyllor har hamnat upp och ner, och samma skylt står överallt
    const g = makeLayer(1); const B2 = new Bygg(901);
    for (let x = 9; x < 58; x += 13) { B2.lada(1.25, 2.25, .16, '#0b1d29', 4, laga(x, 3.9, -4.0), .03).lada(1.36, .12, .2, '#ff78c4', 4, laga(x, 2.68, -3.95), .03).lada(.62, 1.3, .06, '#4a3c8f', 0, laga(x, 3.85, -3.91), .02); }
  for (let x = 3; x < 62; x += 9) B2.lada(2.5, .16, .5, '#c5b99c', 4, laga(x, 3.2 + (x % 3) * .25, -2.3), .08);
    const mesh = new T.Mesh(B2.geo(), v.sm); mesh.castShadow = false; g.add(mesh); g.userData.mesh = mesh;
    g.visible = false;
  }
  { // varv 3: rummet har börjat öppna sig – sprickor av verklighet, och dörren framme är inte längre låst
    const g = makeLayer(2); const B2 = new Bygg(902);
    for (let x = 4; x < 62; x += 7.5) { const h = 1.2 + (x % 4) * .55; B2.lada(.09, h, .09, '#8afff1', 0, laga(x, 4.2 - h / 2, -4.18, 0, 0, .42 + x * .02), .015); glow(x, 2.4, -3.94, 1.2, x % 2 ? CYAN : PINK); }
    const m = new T.Mesh(B2.geo(), v.sm); m.castShadow = false; g.add(m); g.visible = false;
  }
  const portalGlow = []; for (const [x, c] of [[62, GULD], [62, CYAN]]) portalGlow.push(ring(x, 2.2, -2.0, 1.8, c, .06));
  const exitDoor = new T.Group(); scen.add(exitDoor); exitDoor.position.set(62, 0, -3.9); { const f = new T.Mesh(new T.BoxGeometry(3.3, 4.1, .32), new T.MeshBasicMaterial({ color: '#0a1626', toneMapped: false })); f.position.y = 2.05; exitDoor.add(f); const logo = ring(62, 2.2, -2.2, 1.25, CYAN, .075); exitDoor.userData.logo = logo; }

  // ============================================================
  // II. TYNGDLÖSHETEN – golvet tar slut, men väggen blir en väg uppåt.
  // ============================================================
  box(109, -.27, -.5, 21, .54, 10, '#386572', 4); for (let x = 100; x < 119; x += 2.4) box(x, -.18, 1.1, .08, .05, 4.2, '#9cf7e9', 0);
  // Den höga väggen man springer på. Den är byggd som ett skolhus insvept i köpcentrets glas.
  box(121.1, 7.5, -.5, 2.2, 15.4, 9.8, '#284d5b', 4); for (let y = .5; y < 15; y += 1.62) for (let z = -3.4; z <= 2.6; z += 1.45) box(119.96, y, z, .07, 1.38, 1.22, (Math.round(y * 2 + z) % 3) ? '#3f7383' : '#346577', 5);
  for (let y = 1.1; y < 15; y += 3.6) { box(119.87, y, -.6, .10, .18, 5.9, GULD, 0); glow(119.6, y, -.4, 2.0, '#ffd36a'); }
  for (let y = 1.9; y < 14.5; y += 2.1) { box(119.78, y, -.2, .10, .50, .22, CYAN, 0, .48); box(119.78, y + .33, .06, .10, .50, .22, CYAN, 0, .48); } // uppåtpilar på väggen
  // Spegelvända skolfönster och en liten matsal längs väggen: platser de redan känner igen.
  for (const y of [3.3, 8.2, 12.4]) { box(119.82, y, -2.4, .08, 1.9, 2.0, '#112a35', 4); box(119.75, y + .92, -2.4, .12, .16, 2.2, GULD, 0); box(119.75, y - .92, -2.4, .12, .16, 2.2, GULD, 0); for (const dz of [-.55, .55]) box(119.73, y, -2.4 + dz, .10, 1.8, .1, '#7bd9d1', 0); }
  for (const [x, c] of [[111, '#e0a63a'], [116.5, '#c8402f']]) { box(x, .04, -3.7, 2.2, .12, 1.3, c, 4); for (const dx of [-.8, .8]) box(x + dx, .44, -3.7, .13, .76, 1.2, '#7e604b', 4); box(x, .42, -4.25, 2.2, .5, .18, c, 4); }
  // Takplattformen, som inte borde hänga ihop med marken nedanför.
  const topP = v.platta({ x0: TOP0, x1: TOP1, y: TOPY, typ: 'sten' });
  box(143, TOPY - .28, -.5, TOP1 - TOP0, .56, 9.4, '#355c69', 4);
  for (let x = TOP0 + 1; x < TOP1; x += 2.1) box(x, TOPY + .03, 1.35, 1.8, .06, .42, '#9df4e6', 0);
  rail(TOP0 + 1, TOP1 - 1, TOPY + 1.35, 2.85); for (let x = TOP0 + 3; x < TOP1; x += 6) lamp(x, TOPY + 3.05, -3.6, CYAN, 2.4);
  sign('TYNGDLÖSHETEN', TOP0 + 19, TOPY + 3.7, -3.8, 10, '#c6fff2');
  // Tre svävande skolbänkar och en upp-och-nervänd skylt i tomrummet: hisnande stort och omöjligt.
  for (const [x, y, r, c] of [[127, 4.3, .36, '#d7a14a'], [136, 7.1, -.52, '#67c8bf'], [147, 10.4, .18, '#ff87bb'], [157, 5.2, -.24, '#d7a14a']]) { const B3 = new Bygg(710 + x); B3.lada(2.3, .14, .9, c, 4, laga(0, 0, 0), .06).lada(.12, .8, .12, '#6a5240', 4, laga(-.85, -.48, .25), .02).lada(.12, .8, .12, '#6a5240', 4, laga(.85, -.48, .25), .02).lada(.7, .08, .7, '#f7e7bb', 0, laga(.2, .13, 0), .02); const g = v.mesh(B3.geo(), v.sm); g.position.set(x, y, -2.7); g.rotation.z = r; }
  glow(145, 6.8, -6, 16, '#4bd8cf');
  // Enorma, gåtfulla konstruktioner långt bort i diset (Unity: z −150 till −300, mycket större än allt annat).
  for (const [x, y, w, h, d, c] of [[-16, 20, 18, 46, 22, '#102033'], [30, 25, 28, 56, 28, '#0e1c2d'], [76, 30, 22, 68, 24, '#14283b'], [126, 24, 19, 58, 18, '#0e1c2d'], [170, 28, 30, 64, 22, '#132539'], [222, 22, 24, 54, 22, '#102033'], [275, 30, 18, 70, 20, '#14283b'], [330, 26, 26, 62, 24, '#0e1c2d'], [386, 20, 20, 50, 20, '#132539'], [444, 28, 28, 68, 26, '#102033']]) { box(x, y, -18 - (w % 7), w, h, d, c, 4); box(x + w * .18, y + h * .5, -17 - (w % 7), w * .22, h * .28, d * .2, '#203247', 4); box(x - w * .22, y - h * .16, -16.7 - (w % 7), w * .18, h * .16, d * .2, '#26394d', 4); glow(x, y + h * .3, -15, w * 1.3, '#27465d'); }

  // ============================================================
  // III. DEN OMÖJLIGA VÄRLDEN – tre platser som har blandats ihop.
  // ============================================================
  // Rum 1: Skolgården, men golvet är köpcentrets och skolklockan hänger i taket.
  box(197, -.28, -.5, 34, .56, 10, '#bbae92', 4); for (let x = 180; x < 214; x += 3) box(x, -.18, 2.5, 2.88, .07, 2.3, x % 6 ? '#6b9e54' : '#70a957', 5);
  box(197, 4.9, -.5, 34, .25, 10, '#263e49', 4); for (const x of [186, 196, 206]) lamp(x, 4.68, -2.2, GULD, 2.4);
  // Hopprutor och en fotbollsmål ram i en glasvägg.
  for (let i = 0; i < 8; i++) box(183 + (i % 2) * .68, -.15, -.1 + i * .72, .64, .025, .68, ['#ff7aa8', '#ffd05d', '#6eeeff', '#80e893'][i % 4], 0);
  { const B1 = new Bygg(803); for (const z of [-4.5, -1.2]) B1.lada(.22, 3.1, .22, '#eaf4f0', 0, laga(201, 1.55, z), .04); B1.lada(4.8, .22, .22, '#eaf4f0', 0, laga(203.4, 3.1, -2.85), .04); for (let i = 0; i < 10; i++) B1.lada(.045, 3.0, .045, '#ecf8f4', 0, laga(201.3 + i * .36, 1.6, -2.85), .01); for (let i = 0; i < 8; i++) B1.lada(4.6, .045, .045, '#ecf8f4', 0, laga(203.3, .4 + i * .38, -2.85), .01); const g = v.mesh(B1.geo(), v.sm); g.castShadow = false; }
  // Skolklockan, stor som en planet, hänger upp och ner ovanför hopprutan och ringer sakta.
  { const g = new T.Group(); g.position.set(189, 2.6, -3.2); scen.add(g); const b = new T.Mesh(new T.SphereGeometry(.76, 24, 18, 0, PI * 2, 0, PI * .58).rotateX(PI), new T.MeshStandardMaterial({ color: '#d99a32', metalness: .55, roughness: .25 })); g.add(b); const r = new T.Mesh(new T.TorusGeometry(.80, .075, 10, 36).rotateX(PI / 2), new T.MeshStandardMaterial({ color: '#ffe08a', metalness: .5, roughness: .3 })); r.position.y = .40; g.add(r); const clap = new T.Mesh(new T.SphereGeometry(.15, 10, 8), new T.MeshStandardMaterial({ color: '#8a5c23', metalness: .5 })); clap.position.y = .55; g.add(clap); for (let i = 0; i < 5; i++) { const b2 = new T.Mesh(new T.SphereGeometry(.24, 10, 8).scale(.6, 1.2, .6), new T.MeshBasicMaterial({ color: '#ffe9a6', transparent: true, opacity: .35 })); b2.position.set(sin(-.7 + i * .35) * 1.5, -1.05 - .1 * cos(i * 1.8), .1); g.add(b2); } glow(189, 2.6, -2.8, 6.5, '#ffd36a'); var klockGroup = g; }
  sign('SKOLGÅRDEN', 195, 4.2, -4.25, 9, '#ffe29b');
  box(214.3, 2.0, -.8, .42, 4.1, 4.4, '#0b1925', 4); box(214.05, 4.08, -.8, .62, .22, 4.8, GULD, 0); box(214.05, 0, -.8, .62, .22, 4.8, GULD, 0); sign('→  SKOGEN', 209.4, 4.08, -2.2, 6.8, '#d8fff4'); const c1doorGlow = ring(214.0, 2.0, 1.5, 1.8, CYAN, .055);

  // Rum 2: Skogen som vuxit upp inne i köpcentret. Ett jätteträd genom tre butiksfönster.
  box(247.5, -.28, -.5, 39, .56, 10, '#2e8b7c', 4); for (let x = 228; x < 267; x += 3.9) { box(x, -.17, 2.2, 3.8, .055, 2.6, '#4ec08e', 5); for (let k = 0; k < 5; k++) { const fx = x - 1.6 + rnd() * 3.2, fz = .8 + rnd() * 2.6; glow(fx, -.02, fz, .5, ['#ffd36a', '#ff8bc4', '#fff6d0'][k % 3]); } }
  // Köpcentrets bakvägg med tre stora valv; genom dem ser man skogen.
  for (const [x, w, c] of [[236, 8.4, '#0a1b26'], [247.5, 8.8, '#0a1b26'], [259, 8.4, '#0a1b26']]) { box(x, 2.6, -4.6, w, 5.2, .35, '#1d3a44', 4); box(x, 1.0, -4.38, w - .9, 2.0, .12, c, 4); box(x, 3.35, -4.34, w - .55, .22, .22, '#b48cff', 0); box(x - w / 2 + .3, 2.6, -4.03, .24, 5.0, .34, '#ffd36a', 4); box(x + w / 2 - .3, 2.6, -4.03, .24, 5.0, .34, '#ffd36a', 4); }
  // Jätteträdet: bark, grenar, lager av löv och hängande lianer.
  { const B2 = new Bygg(804); for (let i = 0; i < 9; i++) B2.lagg(new T.CylinderGeometry(1.25 - i * .085, 1.42 - i * .085, 1.35, 10), i % 2 ? '#654934' : '#573f30', 4, laga(247.5 + sin(i * .8) * .22, .55 + i * 1.26, -2.7 + sin(i * 1.7) * .16, 0, 0, .04 * sin(i * 1.1)), .03); for (const [dx, dy, dz, r] of [[-3.5, 7.1, -.3, 3.3], [3.4, 7.8, -.1, 3.0], [0, 10.2, -.4, 3.9], [-1.4, 8.7, 1.0, 2.7], [4.8, 6.4, .5, 2.1], [-5.1, 6.6, .7, 2.0], [0, 6.5, 1.3, 2.4]]) B2.klot(r, ['#246b55', '#2d8060', '#3d9a68', '#54b67a'][(Math.abs(dx) * 3 | 0) % 4], 5, laga(247.5 + dx, dy, -2.7 + dz, 0, 0, 0, [1, .74, .9]), 2); for (const [x, len] of [[241.2, 3.8], [245.4, 5.4], [250.8, 4.1], [254.6, 5.9]]) B2.mellan([x, 7.6, -2.9], [x + .3, 7.6 - len, -2.4], .06, .035, '#6fc38e', 4, 7); const g = v.mesh(B2.geo(), v.sm); g.castShadow = true; }
  glow(247.5, 6.2, -2.0, 9, '#5ff5b0');
  sign('SKOGEN', 245, 11.9, -4.2, 8, '#baffdf'); sign('ÖPPET DYGNET RUNT', 253.3, 4.3, -4.22, 6.4, '#ffb8dd');
  box(267.2, 2.0, -.8, .42, 4.1, 4.4, '#0b1925', 4); box(266.95, 4.08, -.8, .62, .22, 4.8, GULD, 0); box(266.95, 0, -.8, .62, .22, 4.8, GULD, 0); sign('→  EMPORIA', 262.2, 4.08, -2.2, 6.8, '#ffb8dd'); const c2doorGlow = ring(267.0, 2.0, 1.5, 1.8, PINK, .055);

  // Rum 3: Emporias rulltrappa leder rakt upp i ingenting, genom träden.
  box(296.5, -.28, -.5, 33, .56, 10, '#b8b2a1', 4); for (let x = 281; x < 312; x += 2.6) box(x, -.17, 2.2, 2.52, .055, 2.1, x % 2 ? '#f5e6c5' : '#8fd5cb', 4);
  for (let i = 0; i < 13; i++) { box(286 + i * .62, .20 + i * .31, -1.5, .72, .12, 3.4, i % 2 ? '#455d66' : '#3c535d', 4); box(286 + i * .62, .30 + i * .31, 2.13, .72, .13, .12, '#ffd36a', 0); }
  for (const [x, y, s, c] of [[282.5, 1.2, .8, '#53ad73'], [285.4, 4.1, 1.2, '#2f8065'], [306, 2.3, 1.6, '#286c5d'], [310.4, 5.4, 1.3, '#3b9874']]) { const B3 = new Bygg(720 + (x | 0)); B3.lagg(new T.CylinderGeometry(.28 * s, .48 * s, s * 4.2, 9), TRÄ, 4, laga(0, 0, 0), .03); for (const [dx, dy, dz, r] of [[-.9, 2.1, 0, 1.6], [1.1, 2.6, .1, 1.9], [0, 3.8, 0, 2.2], [.2, 1.5, 1, 1.2]]) B3.klot(r * s, c, 5, laga(dx * s, dy * s * .58, dz * s, 0, 0, 0, [1, .72, 1]), 2); const g = v.mesh(B3.geo(), v.sm); g.position.set(x, y, -3.2); g.rotation.z = .12; }
  // Butiksskyltar som har hamnat i trädens grenar.
  sign('EMPORIA', 296.5, 5.9, -4.25, 10, '#ffd889'); sign('SKOGEN', 289.6, 2.2, -1.4, 4.6, '#bdffe6'); sign('ALMA', 303.9, 4.65, -3.6, 3.8, '#88f2ff'); sign('LUNA', 303.9, 3.72, -3.6, 3.8, '#ff9dd8');
  for (const [x, y] of [[289, 2.7], [302, 2.4]]) { const B3 = new Bygg(740 + (x | 0)); B3.lagg(new T.TorusGeometry(1.5, .10, 10, 40), x < 295 ? GULD : CYAN, 0, laga(0, 0, 0), .04); B3.lagg(new T.TorusGeometry(1.05, .055, 8, 36), x < 295 ? PINK : '#ff8b6b', 0, laga(0, 0, 0), .04); const g = v.mesh(B3.geo(), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .7, toneMapped: false, blending: T.AdditiveBlending })); g.position.set(x, y, -2.5); g.rotation.z = .22; }
  glow(296, 5.2, -1.2, 13, '#b881ff');
  box(312.3, 2.0, -.8, .42, 4.1, 4.4, '#0b1925', 4); box(312.05, 4.08, -.8, .62, .22, 4.8, GULD, 0); box(312.05, 0, -.8, .62, .22, 4.8, GULD, 0); sign('→  TVÅ VERKLIGHETER', 306.6, 4.08, -2.2, 8.6, '#9bfff0'); const c3doorGlow = ring(312.0, 2.0, 1.5, 1.8, VIOLET, .055);

  // ============================================================
  // IV. TVÅ VERKLIGHETER – Alma och Luna måste hålla varsin värld öppen samtidigt.
  // ============================================================
  box(336, -.28, -.5, 33, .56, 10, '#c7b798', 4); for (let x = 321; x < 352; x += 3) box(x, -.18, 2.5, 2.9, .06, 2.2, '#658f69', 5);
  box(389.5, -.28, -.5, 36, .56, 10, '#245a59', 4); for (let x = 372; x < 407; x += 3) box(x, -.18, 2.5, 2.9, .06, 2.2, '#398873', 5);
  // Två bakgrundsvärldar delade av en söm: vänster är köpcentrets glas, höger är den mörka skogen.
  for (let i = 0; i < 7; i++) { box(323 + i * 4.2, 2.8, -4.3, 3.7, 5.3, .3, i % 2 ? '#244c5a' : '#2d5965', 4); box(323 + i * 4.2, 1.3, -4.09, 2.2, 2.6, .10, i % 3 === 0 ? '#0b1b29' : '#3d7f88', 4); }
  for (const x of [376, 383.6, 391.2, 400.2]) { const B4 = new Bygg(760 + (x | 0)); B4.lagg(new T.CylinderGeometry(.22, .42, 5.8, 8), '#473a36', 4, laga(0, 0, 0), .04); for (const [dx, dy, r, c] of [[0, 3.5, 2.0, '#215e55'], [-1.2, 2.5, 1.35, '#317565'], [1.2, 2.8, 1.4, '#286b5b'], [.2, 4.4, 1.25, '#2d7964']]) B4.klot(r, c, 5, laga(dx, dy, 0, 0, 0, 0, [1, .78, .9]), 2); const g = v.mesh(B4.geo(), v.sm); g.position.set(x, 0, -3.1); g.rotation.z = .07; }
  // En ljus söm mitt i luften och i marken.
  box(351.6, 2.9, -4.4, .16, 6.0, .22, '#c9fff3', 0); box(351.6, .03, -.4, .12, .06, 8.4, CYAN, 0); glow(351.6, 3.0, -3.8, 5, CYAN);
  // Två vackra bågar med var sin systers färg och namn. Stora, tydliga, oförklarliga.
  const pad = (x, vem, färg) => { const y = 0; box(x, .06, -.4, 2.7, .12, 2.5, '#102b38', 4); const r1 = ring(x, .14, -.4, 1.10, färg, .075); r1.rotation.x = -PI / 2; const r2 = ring(x, .16, -.4, .72, '#ffffff', .035); r2.rotation.x = -PI / 2; const beam = new T.Mesh(new T.CylinderGeometry(.85, 1.05, 15, 20, 1, true), new T.MeshBasicMaterial({ color: färg, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); beam.position.set(x, 7.5, -.5); scen.add(beam);
    // Ett eko: en lysande skiss av systern som stannar kvar på plattan.
    const g = new T.Group(); g.position.set(x, y + .12, -.1); scen.add(g); const mat = new T.MeshBasicMaterial({ color: färg, transparent: true, opacity: .56, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
    for (const [dx, dy, r, sx, sy] of [[0, 1.25, .26, 1, 1.2], [0, .66, .30, 1.15, 1.45], [-.22, .22, .15, .82, 1.35], [.22, .22, .15, .82, 1.35], [-.32, .86, .11, 1.5, .7], [.32, .86, .11, 1.5, .7]]) { const m = new T.Mesh(new T.SphereGeometry(r, 12, 10), mat); m.position.set(dx, dy, 0); m.scale.set(sx, sy, .45); g.add(m); } g.visible = false; glow(x, 2.25, -.9, 3.6, färg);
    return { x, vem, färg, on: false, ladd: 0, beam, ghost: g, r1, r2 }; };
  const padA = pad(331, 'alma', CYAN), padB = pad(346, 'luna', PINK);
  sign('ALMAS VERKLIGHET', 331, 4.15, -4.22, 8.6, '#a9f8ff'); sign('LUNAS VERKLIGHET', 346, 4.15, -4.22, 8.6, '#ffb7e2');
  // Bron mellan verkligheterna. Den finns inte förrän båda plattorna hålls öppna.
  const BR0 = GAP0 - 1.1, BR1 = GAP1 + 1.1, bridgeG = new T.Group(); scen.add(bridgeG); for (let i = 0; i < 14; i++) { const x = -((BR1 - BR0) / 2) + i * ((BR1 - BR0) / 13); const m = litBox(x, 0, -.2, (BR1 - BR0) / 14 - .11, .07, 3.6, i % 2 ? CYAN : PINK, .55); m.position.x = x; bridgeG.add(m); } for (const z of [-2.0, 1.6]) { const m = new T.Mesh(new T.BoxGeometry(BR1 - BR0, .08, .10), new T.MeshBasicMaterial({ color: GULD, transparent: true, opacity: .8, toneMapped: false })); m.position.set(0, .08, z); bridgeG.add(m); } bridgeG.position.set((BR0 + BR1) / 2, -9, -.5);
  const broP = v.platta({ x0: BR0, x1: BR1, y: -9, typ: 'bro' }); broP.y0 = -9;
  v.slutmal(SLUTX, 2.35);
  // ============================================================
  // V. UTGÅNGEN – ett hål i verkligheten, och en väg hem.
  // ============================================================
  const hole = new T.Group(); hole.position.set(SLUTX, 3.0, -.9); scen.add(hole); const holeRings = [];
  const hm = new T.MeshBasicMaterial({ color: '#071221', toneMapped: false }); const disc = new T.Mesh(new T.CircleGeometry(2.0, 48), hm); hole.add(disc); holeRings.push(disc);
  for (const [r, c, tube, op, rz] of [[2.02, CYAN, .075, .95, .3], [2.35, PINK, .06, .8, -.5], [2.72, GULD, .045, .7, .15], [3.15, VIOLET, .035, .55, -.25]]) { const m = new T.Mesh(new T.TorusGeometry(r, tube, 10, 72), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); m.userData.rz = rz; hole.add(m); holeRings.push(m); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, m = new T.Mesh(new T.SphereGeometry(.10 + (i % 3) * .035, 10, 8), new T.MeshBasicMaterial({ color: [CYAN, PINK, GULD][i % 3], toneMapped: false })); m.position.set(cos(a) * 2.5, sin(a) * 2.5, .4); m.userData.a = a; hole.add(m); holeRings.push(m); }
  glow(SLUTX, 3.0, -.2, 8.5, '#d9fbff'); glow(SLUTX - 1, 2.7, .4, 4.5, PINK);
  for (let i = 0; i < 9; i++) box(398 + i * .56, .08 + .06 * sin(i * 1.3), .2, .36, .12, 1.3, i % 2 ? '#c9fff3' : '#ffe08a', 0); // några ljusplankor mot hålet
  sign('HEM', SLUTX, 6.7, -4.25, 4.2, '#fff6c9');
  // Samlarspår och bokstäver: en enkel väg genom det omöjliga, men aldrig hela sanningen.
  const star = (x, y) => v.stjarnor.push([x, y]);
  for (let x = 4; x < 56; x += 5.2) star(x, 1.3 + .65 * sin(x * .22)); for (let x = 103; x < 118; x += 3.4) star(x, 1.6); for (let y = 2; y < 14; y += 1.7) star(120.2, y); for (let x = 125; x < 158; x += 4.2) star(x, TOPY + 1.5); for (let x = 185; x < 210; x += 4.1) star(x, 1.4 + .5 * sin(x)); for (let x = 232; x < 263; x += 4.2) star(x, 1.5 + .7 * sin(x * .5)); for (let x = 285; x < 307; x += 3.8) star(x, 1.5 + .9 * sin(x * .45)); for (let x = 325; x < 350; x += 4.2) star(x, 1.5); for (let x = 374; x < 400; x += 4.3) star(x, 1.4 + .45 * sin(x * .5));
  [['H', 30, 1.45], ['E', 111, 1.55], ['M', 192, 1.45], ['M', 252, 1.55], ['A', 292, 1.55]].forEach(([c, x, y]) => v.bokstav(c, x, y));

  // ============================================================
  // Spelets liv: portaler, egen väggfysik, pulserande ljus och dramatiska ögonblick.
  // ============================================================
  let mode = 'korridor', loop = 0, q = null, S0 = null, t0 = 0, introduced = false, dualT = 0, solved = false, solvedAt = 0, wallHint = false, homeHint = false, bridgeY = -9, klockT = Math.random() * 4, roll = 0;
  const showLoop = n => { for (let i = 0; i < 3; i++) loopG[i].visible = i === n - 1; for (let i = 0; i < 3; i++) if (loopG[i].userData.mesh) loopG[i].userData.mesh.castShadow = false; };
  const resetPads = () => { for (const p of [padA, padB]) { p.on = false; p.ladd = 0; p.ghost.visible = false; p.beam.material.opacity = 0; } dualT = 0; solved = false; solvedAt = 0; bridgeY = -9; bridgeG.position.y = -9; broP.y0 = -9; broP.y = -9; };
  const place = (S, x, y, vx = 0) => { S.styr = null; S.vagn = null; Object.assign(S, { x, y, vx, vy: 0, dir: 1, mark: true, p: null, dod: 0, kedja: 0, topp: 0, sikte: null, trygg: x, luftT: 9, kant: 0, glid: false, kryp: false, rutsch: false, hang: null, kontakt: null }); try { q.flytta(x, y); } catch {} S.vx = vx; };
  const enterGrav = (S, spawn = 102.5) => { mode = 'grav'; place(S, spawn, 0, 5.4);  if (!wallHint) { wallHint = true; } };
  const finishTop = S => { mode = 'top'; S.styr = null; S.x = WALLX + 2.8; S.y = TOPY; S.vx = 6.2; S.vy = 0; S.mark = true; S.p = topP; S.trygg = S.x; S.sikte = null; S.dir = 1; if (q) { q.P.gnistor(S.x, S.y + .2, 18, CYAN, 5); q.P.ring(S.x, S.y + .8, CYAN, .9, 10); q.skak(.2); } };
  const legStep = (dt, inp) => {
    const S = S0; if (!S || !q) return false; if (S.dod > 0) return false;
    S.buf = max(0, S.buf - dt); S.sikte = null; S.kant = 0; S.kontakt = null; S.kastad = false; S.egetT = 0; S.sedanLand = 9; S.sedanStuds = 9; S.markhopp = 0;
    if (S.wallAir) {
      S.vx -= 25 * dt; S.x += S.vx * dt; S.vy += (inp > 0 ? 2.4 : inp < 0 ? -2.4 : 0) * dt; S.y += S.vy * dt; S.mark = false;
      if (S.y >= TOPY + .35) { finishTop(S); return true; }
      if (S.x <= WALLX - .24) { S.x = WALLX - .24; S.vx = 0; S.wallAir = false; S.vy *= .35; }
      if (S.y < 0) { S.y = 0; S.wallAir = false; }
      if (inp) S.dir = sign(inp) || 1;
      return true;
    }
    S.x = WALLX - .24; S.vx = 0; S.dir = 1; S.mark = true; S.p = null; S.trygg = S.x;
    const mal = inp > 0 ? 6.6 : inp < 0 ? -5.0 : 0; S.vy += (mal - S.vy) * (1 - exp(-(inp ? 11 : 8) * dt)); S.y += S.vy * dt;
    if (S.y >= TOPY) { finishTop(S); return true; }
    if (S.y <= 0) { S.y = 0; S.vy = max(0, S.vy); if (inp < 0) { mode = 'grav'; S.styr = null; S.x = WALLX - 2.1; S.vx = -2.2; S.mark = true; S.p = null; S.trygg = S.x; S.y = 0; return true; } }
    if (S.buf > 0) { S.buf = 0; S.wallAir = true; S.mark = false; S.vx = 7.0; S.vy = max(3.4, S.vy + 4.0); S.x += .03; try { q.ljud.hopp(false); } catch {} q.P.gnistor(S.x, S.y + .4, 8, CYAN, 4); }
    if (Math.random() < dt * 24 && q.spelar) q.P.ny({ x: WALLX - .34 - Math.random() * .5, y: S.y + Math.random() * .7, z: .2, vx: -.4 - Math.random(), vy: 1.2 + Math.random() * 2.2, dr: .4, s: .055 + Math.random() * .06, k: 1, a: .8, T: .7, f: Math.random() < .5 ? CYAN : '#ffffff' });
    return true;
  };
  const tryPortal = (S, from, to, target, vx = 6.2) => { mode = to; place(S, target, 0, vx); if (q) { q.P.ring(target, 1, from === 'grav' ? CYAN : VIOLET, .85, 10); q.P.gnistor(target, 1, 16, from === 'c3' ? VIOLET : GOLD, 5); } };
  const sayAct = () => { if (mode === 'grav') enterGrav(S0, 102.5); else if (mode === 'c1') { place(S0, 184.5, 0, 5.8);  } };

  const U = v.slut();
  Object.assign(U, {
    rytm: false, hogt: true, fron: false, golvF: '#425a6d', studsvag: [], minK: 1, maxK: SLUTX - 1, slut: SLUTX + 6, maxX: MAX, lugn: () => false, sjunger() {}, inne: () => true, oro: s => mode === 'dual' && !solved ? .15 : 0,
    // Kameran rullar mjukt i tyngdlösheten så att väggen blir golv på skärmen. I lugnt läge står vyn stilla.
    ovan(cam) { if (abs(roll) > .0005) cam.rotateZ(roll); },
    // x och y måste alltid finnas när banan tar över kameran; annars blir kameramålet NaN och hela bilden vit.
    kamera: s => mode === 'wall' ? { x: s.x + .75, y: s.y + 1.1, d: 2.8, upp: 0, k: 5 } : mode === 'korridor' ? { x: s.x + 2.7, y: s.y + 1.65, d: .7, upp: .15, k: 4 } : null,
    nolla() { mode = 'korridor'; loop = 0; introduced = false; dualT = 0; solved = false; solvedAt = 0; wallHint = homeHint = false; showLoop(0); resetPads(); if (S0) { S0.wallAir = false; S0.styr = null; S0.vagn = null; } },
    ater() { this.nolla(); if (S0) { S0.wallAir = false; S0.styr = null; S0.vagn = null; } },
    fortsatt() { return false; },
    tillbaka(S) {
      S.wallAir = false; S.styr = null;
      if (mode === 'grav' || mode === 'wall') { enterGrav(S, 103); }
      else if (mode === 'top') { S.styr = null; Object.assign(S, { x: 127, y: TOPY, vx: 5.5, vy: 0, mark: true, p: topP, dod: 0 }); }
      else if (mode === 'c1') { place(S, 184.5, 0, 5.2); }
      else if (mode === 'c2') { place(S, 231.5, 0, 5.2); }
      else if (mode === 'c3') { place(S, 285.5, 0, 5.2); }
      else if (mode === 'dual') { resetPads(); place(S, 324.5, 0, 5.2); }
      else if (mode === 'korridor') { loop = 0; showLoop(0); place(S, 8.5, 0, 4); }
    },
    aterEfterFall() { resetPads(); },
    steg(dt, t, P, c) {
      q = c; S0 = P; t0 = t;
      // ---- I: korridoren som börjar om ----
      if (mode === 'korridor') {
        if (c.spelar && loop < 2 && P.x > 43.8) { loop++; showLoop(loop); c.flytta(8.6, 0); P.vx = 7.4; P.trygg = 8.6; c.skak(.18); c.P.ring(8.6, 1.1, loop === 1 ? CYAN : GULD, .8, 10); c.P.gnistor(8.6, 1, 18, loop === 1 ? CYAN : GULD, 5); try { c.ljud.ringer?.(.2); c.ljud.hage?.(loop + 2); } catch {}  }
        else if (c.spelar && loop >= 2 && P.x > 63.1) enterGrav(P, 102.5);
      }
      // ---- II: in i väggen och upp på taket ----
      else if (mode === 'grav') {
        if (c.spelar && P.x > 116.4 && P.mark && (P.vx > .5 || P.x > 118.0)) {
          mode = 'wall'; P.x = WALLX - .24; P.y = max(.03, P.y); P.vx = 0; P.vy = 3.6; P.mark = true; P.p = null; P.styr = legStep; P.wallAir = false; P.trygg = P.x; P.dir = 1; c.P.gnistor(P.x, 1.1, 16, CYAN, 5); c.P.ring(P.x, 1.2, CYAN, .7, 9); c.skak(.2); try { c.ljud.hopp(true); c.ljud.hage?.(5); } catch {}
        }
      }
      else if (mode === 'top') {
        if (c.spelar && P.x > 162.2) { mode = 'c1'; place(P, 184.5, 0, 6); c.P.ring(184.5, 1, GOLD, .9, 10);  }
      }
      // ---- III: dörrarna mellan platser man redan sett ----
      else if (mode === 'c1') { if (c.spelar && P.x > 210.7) { tryPortal(P, 'c1', 'c2', 231.5);  } }
      else if (mode === 'c2') { if (c.spelar && P.x > 263.4) { tryPortal(P, 'c2', 'c3', 285.5);  } }
      else if (mode === 'c3') { if (c.spelar && P.x > 308.6) { tryPortal(P, 'c3', 'dual', 324.5);  } }
      // ---- IV: två plattor, ett eko, en bro ----
      else if (mode === 'dual') {
        for (const p of [padA, padB]) {
          const nar = c.spelar && !solved && P.vem === p.vem && P.mark && abs(P.x - p.x) < .78 && P.y < .5;
          if (nar) p.ladd = min(1, p.ladd + dt * 2.1); else if (!p.on) p.ladd = max(0, p.ladd - dt * 1.4);
          if (!p.on && p.ladd >= 1) { p.on = true; if (!dualT) dualT = .001; c.P.gnistor(p.x, .4, 24, p.färg, 5.5); c.P.ring(p.x, .8, p.färg, 1.0, 12); c.skak(.25); try { c.ljud.apple?.(); c.ljud.hage?.(p.vem === 'alma' ? 5 : 7); } catch {}  }
        }
        if (dualT && !solved) {
          dualT += dt;
          if (padA.on && padB.on) { solved = true; solvedAt = 0; c.skak(.4); c.P.gnistor(339, 1, 40, '#ffffff', 7); c.P.ring(339, 1.2, CYAN, 1.5, 18); c.P.ring(339, 1.2, PINK, 1.9, 14); try { c.ljud.apple?.(); c.ljud.ringer?.(.5); c.ljud.hage?.(8); } catch {}  }
          else if (dualT > 20) { resetPads();  try { c.ljud.tock?.(0); } catch {} }
        }
        if (solved) { solvedAt += dt; const u = ss(.05, 1.5, solvedAt); broP.y0 = broP.y = mix(-9, 0, u); bridgeG.position.y = broP.y0; }
        if (c.spelar && P.x > 390 && !homeHint) { homeHint = true;  }
      }
      // ---- all animation som inte är fysik ----
      { const mal = mode === 'wall' ? -PI / 2 : 0; roll += (mal - roll) * (1 - exp(-5.5 * dt)); }
      for (let i = 0; i < 3; i++) loopG[i].visible = mode === 'korridor' && i === loop - 1;
      for (let i = 0; i < portalGlow.length; i++) { const m = portalGlow[i]; m.rotation.z += dt * (i ? -.6 : .5); m.material.opacity = .55 + .25 * sin(t * 2 + i); }
      c1doorGlow.rotation.z += dt * .8; c2doorGlow.rotation.z -= dt * .7; c3doorGlow.rotation.z += dt * .9;
      if (klockGroup) { klockGroup.rotation.z = .06 * sin(t * .7); klockGroup.position.y = 2.6 + .10 * sin(t * 1.1); klockT += dt; if (klockT > 4.2) { klockT = 0; if (abs(c.kx - 190) < 18) { try { c.ljud.vid(189).klocka?.(.4); } catch {} } } }
      for (const p of [padA, padB]) {
        p.ghost.visible = p.on || p.ladd > .08; const pul = p.on ? 1 + .055 * sin(t * 5.3) : .55 + .2 * p.ladd; p.ghost.scale.setScalar(pul); p.ghost.position.y = .12 + (p.on ? .12 * sin(t * 2.1) : .01); p.ghost.rotation.y = .12 * sin(t * 1.4); p.r1.rotation.z += dt * (p.on ? 1.5 : .4); p.r2.rotation.z -= dt * (p.on ? 1.8 : .55); p.beam.material.opacity = p.on ? .10 + .055 * sin(t * 3.1) : p.ladd > 0 ? .03 * p.ladd : 0; p.beam.visible = p.beam.material.opacity > .004;
      }
      // hålet andas långsamt; det ska kännas som en öppning, inte en fiende
      hole.rotation.z = .10 * sin(t * .25); for (const m of holeRings) { if (m.geometry?.type === 'TorusGeometry') { m.rotation.z += dt * (m.userData.rz || .2); m.scale.setScalar(1 + .025 * sin(t * 1.2 + m.geometry.parameters.radius)); } else if (m.userData.a !== undefined) { m.position.x = cos(m.userData.a + t * .4) * (2.5 + .15 * sin(t)); m.position.y = sin(m.userData.a + t * .4) * (2.5 + .15 * sin(t)); } }
      if (mode !== 'wall' && mode !== 'dual' && P.styr === legStep) P.styr = null;
    }
  });
  return U;
}
