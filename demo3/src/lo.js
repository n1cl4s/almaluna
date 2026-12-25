// Lo är den röda tråden: katten springer bort på Skolgården, ramlar genom en portal, syns i slutet av Drömlandet och hittas i Mardrömsvärldens sista bana.
// Allt berättas utan ord. Han springer före och väntar (platser), jagar en ljusprick och ramlar ner i hålet.
import * as T from 'three';
const { sin, abs, max, min, exp, sign, random } = Math, mjuk = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt)), ss = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** platser: där han väntar. vid: hur långt tjejerna ska ha kommit när han försvinner. hal: portalens x */
const SCENER = { skolgard: { platser: [13, 24.5, 39.5, 63.5, 77, 97, 119, 141, 160.2, 175.5, 196], vid: 189.5, hal: 206.6, prick: 1 }, konsert: { platser: [228.4], vid: 220.6, hal: 228.4 } };
export const harLo = id => !!SCENER[id];
export function loHistoria({ lo, scen, P, ljud, halet, mark, saktare }) {
  const HAL = new T.Mesh(halet.geometry, halet.material); HAL.visible = false; HAL.renderOrder = 1; scen.add(HAL); const PR = new T.Mesh(new T.SphereGeometry(.075, 14, 10), new T.MeshBasicMaterial({ color: '#c8fff2', fog: false })); PR.visible = false; scen.add(PR);
  const jama = () => { ljud.jama(); lo.jama(); };
  const L = { x: 3, y: 0, vx: 0, vy: 0, dir: 1, luft: 0, jam: 0, lage: 'borta', T: 0 }; let D = null;
  return { L, lo, get borta() { return L.lage === 'borta'; },
    borja(id) { D = SCENER[id] || null; const x = D ? id === 'skolgard' ? 3 : D.platser[0] : 0; Object.assign(L, { x, y: D ? mark(x) : 0, vx: 0, vy: 0, dir: id === 'skolgard' ? 1 : -1, luft: 0, jam: 0, lage: D ? 'vantar' : 'borta', T: 0 }); HAL.visible = PR.visible = false; lo.rot.visible = !!D; lo.rot.scale.setScalar(1.7); lo.rot.rotation.z = 0; },
    steg(dt, t, S, spelar) { if (!D || L.lage === 'borta' && !HAL.visible) return; L.T += dt;
      if (L.lage === 'vantar') { const i = D.platser.findIndex(p => p > S.x + 3.2), mal = i < 0 ? D.platser.at(-1) : D.platser[i], d = mal - L.x; if (abs(d) > .25) { if (!L.jam) { L.jam = 1; if (abs(L.x - S.x) < 9 && spelar) jama(); } L.dir = sign(d); L.vx = mjuk(L.vx, L.dir * 9.5, 5, dt); } else { L.jam = 0; L.vx = mjuk(L.vx, 0, 18, dt); if (D.platser.length === 1) L.dir = -1; }
        if (spelar && S.x > D.vid) { L.lage = 'jagar'; L.T = 0; if (D.prick && (L.x < S.x + 3 || L.x > S.x + 12)) L.x = S.x + 5; jama(); HAL.position.set(D.hal, mark(D.hal) + .04, -.95); HAL.scale.set(.001, 1, .001); HAL.visible = true; PR.visible = !!D.prick; } }
      else if (L.lage === 'jagar') { const kvar = D.hal - 1.7 - L.x; L.dir = 1; L.vx = D.prick ? mjuk(L.vx, 11, 6, dt) : 0; if (D.prick ? kvar < 0 : L.T > .75) { L.lage = 'hoppar'; L.T = 0; L.vy = D.prick ? 5.2 : 6.2; L.vx = D.prick ? 3.4 : 0; jama(); saktare(); } }
      else if (L.lage === 'hoppar') { L.vx = mjuk(L.vx, (D.hal - L.x) * 5, 6, dt); if (L.y < mark(D.hal) - 1.5) { L.lage = 'borta'; L.T = 0; lo.rot.visible = false; ljud.lagfall?.(); for (let i = 0; i < 16; i++) { const a = random() * 6.283; P.ny({ x: D.hal + Math.cos(a) * .7, y: mark(D.hal) + .1, z: -.95 + sin(a) * .4, vx: Math.cos(a) * 1.6, vy: 2 + random() * 3.5, g: 6, dr: 1, s: .13, a: 1, T: .8, f: i % 2 ? '#7af0ff' : '#c88aff' }); } P.ring(D.hal, mark(D.hal) + .1, '#8af0ff', .5, 9); } }
      if (L.lage !== 'borta') { L.x += L.vx * dt; L.vy -= 24 * dt; L.y += L.vy * dt; const ner = L.lage === 'hoppar', g = mark(L.x); L.luft = ner || L.y > g + .03 ? 1 : 0; if (!ner && L.y <= g) { L.y = g; L.vy = 0; L.luft = 0; } lo.pos.set(L.x, L.y, -.95); if (ner) { const k = max(0, 1 - max(0, g - L.y) / 1.7); lo.rot.scale.setScalar(1.7 * (.35 + .65 * k)); lo.rot.rotation.z = -L.T * 3.2; } lo.uppdatera(dt, L.vx, L.dir, L.luft, L.vy); }
      if (HAL.visible) { const k = L.lage === 'borta' ? 1 - ss(.25, .8, L.T) : L.lage === 'hoppar' ? 1 : ss(0, .5, L.T); HAL.scale.set(1.75 * k + .001, 1, .82 * k + .001); if (L.lage === 'borta' && L.T > .85) { HAL.visible = PR.visible = false; } }
      if (PR.visible) { const x = L.lage === 'jagar' ? min(D.hal, L.x + 1.5) : D.hal, y = mark(x) + (L.lage === 'borta' ? .6 - L.T * 2 : .85 + .22 * sin(t * 9)); PR.position.set(x, y, -.9); if (y < mark(x)) PR.visible = false; if (random() < dt * 40) P.ny({ x, y, z: -.9, vx: -.6, vy: .4, dr: 1, s: .10, vs: -.1, k: 1, T: .5, f: '#9affea' }); } } };
}
