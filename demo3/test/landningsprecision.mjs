// Landningsprecision: kort hopp, luftbroms och små plattformar från båda håll.
export default async ({ p }) => {
  await p.waitForFunction('window.SPEL && SPEL.S', null, { timeout: 90000 });
  const result = await p.evaluate(() => {
    const G = SPEL, S = G.S, b = G.bana, dt = 1 / 60, out = {};
    G.hand = true;
    if (G.lage !== 'spel') G.borja();
    G.energi.alma = G.energi.luna = 100;
    const original = b.plattor;
    for (const vem of ['alma', 'luna']) {
      for (const riktning of [1, -1]) {
        const ground = b.mark(3);
        const platform = { x0: 4.4, x1: 6.2, yAt: () => ground + 1.15, typ: 'testplattform' };
        b.plattor = [platform];
        const startX = riktning === 1 ? 3 : 7.6;
        G.ned.h = G.ned.v = 0;
        S.vem = vem;
        G.flytta(startX, ground);
        Object.assign(S, {
          x: startX, y: ground, vx: 0, vy: 0, mark: true, p: null,
          kant: .2, buf: 0, hall: false, glid: false, kryp: false,
          rutsch: false, broms: 0, dod: 0, fangad: null, kontakt: null,
          hang: null, styr: null, sikte: null, hoppat: false, dyk: 0,
          sedanLand: 9, sedanStuds: 9, sedanTryck: 9, markhopp: 0,
          kedja: 0, topp: 0, slit: { alma: 0, luna: 0 }, lopT: 0
        });
        S.tryck();
        let released = false, firstLanding = null;
        const trace = [];
        for (let i = 0; i < 120; i++) {
          const t = i * dt;
          if (!released && t >= .12) { S.slapp(); released = true; }
          // Accelerera mot plattformen, vänd sedan input för att bromsa i luften.
          const input = t < .24 ? riktning : t < .36 ? -riktning : 0;
          S.steg1(dt, input);
          if (i % 6 === 0) trace.push([+t.toFixed(2), +S.x.toFixed(2), +S.y.toFixed(2), +S.vx.toFixed(2), S.mark]);
          if (S.mark) {
            firstLanding = { x: +S.x.toFixed(3), y: +S.y.toFixed(3), onTarget: S.p === platform };
            break;
          }
        }
        out[vem + (riktning === 1 ? '_fran_vanster' : '_fran_hoger')] = {
          landedOnTarget: firstLanding?.onTarget === true, firstLanding,
          platform: [platform.x0, platform.x1], trace
        };
      }
    }
    b.plattor = original;
    return out;
  });
  for (const [name, r] of Object.entries(result)) {
    if (!r.landedOnTarget) throw new Error(name + ' missade liten plattform: ' + JSON.stringify(r));
  }
  console.log('LANDNINGSPRECISION', JSON.stringify(result, null, 2));
  return result;
};
