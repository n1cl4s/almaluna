// Landningsprecision: kombinerar kort hopp, luftstyrning och kollisionslandning på små plattformar.
export default async ({ p }) => {
  await p.waitForFunction('window.SPEL && SPEL.S', null, { timeout: 90000 });
  const result = await p.evaluate(() => {
    const G = SPEL, S = G.S, b = G.bana, dt = 1 / 60, out = {};
    G.hand = true;
    if (G.lage !== 'spel') G.borja();
    G.energi.alma = G.energi.luna = 100;
    const original = b.plattor;
    for (const vem of ['alma', 'luna']) {
      const ground = b.mark(3);
      const platform = { x0: 4.4, x1: 6.2, yAt: () => ground + 1.15, typ: 'testplattform' };
      b.plattor = [platform];
      G.ned.h = G.ned.v = 0;
      S.vem = vem;
      G.flytta(3, ground);
      Object.assign(S, {
        x: 3, y: ground, vx: 0, vy: 0, mark: true, p: null,
        kant: .2, buf: 0, hall: false, glid: false, kryp: false,
        rutsch: false, broms: 0, dod: 0, fangad: null, kontakt: null,
        hang: null, styr: null, sikte: null, hoppat: false, dyk: 0,
        sedanLand: 9, sedanStuds: 9, sedanTryck: 9, markhopp: 0,
        kedja: 0, topp: 0, slit: { alma: 0, luna: 0 }, lopT: 0
      });
      S.tryck();
      let released = false, landedOnTarget = false, firstLanding = null;
      const trace = [];
      for (let i = 0; i < 120; i++) {
        const t = i * dt;
        if (!released && t >= .12) { S.slapp(); released = true; }
        // Kort acceleration, därefter bromsning i luften för att sikta mot plattformen.
        const input = t < .24 ? 1 : t < .36 ? -1 : 0;
        S.steg1(dt, input);
        if (i % 6 === 0) trace.push([+t.toFixed(2), +S.x.toFixed(2), +S.y.toFixed(2), +S.vx.toFixed(2), S.mark]);
        if (S.mark && firstLanding === null) {
          firstLanding = { x: +S.x.toFixed(3), y: +S.y.toFixed(3), onTarget: S.p === platform };
          landedOnTarget = S.p === platform;
          break;
        }
      }
      out[vem] = { landedOnTarget, firstLanding, platform: [platform.x0, platform.x1], trace };
    }
    b.plattor = original;
    return out;
  });
  for (const [name, r] of Object.entries(result)) {
    if (!r.landedOnTarget) throw new Error(name + ' missed small platform: ' + JSON.stringify(r));
  }
  console.log('LANDNINGSPRECISION', JSON.stringify(result, null, 2));
  return result;
};
