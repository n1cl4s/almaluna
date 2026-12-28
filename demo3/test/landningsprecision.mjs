// Landningsprecision: kombinerar hopp, luftstyrning och kollisionslandning på små plattformar.
export default async ({ p }) => {
  await p.waitForFunction('window.SPEL && SPEL.S', null, { timeout: 90000 });
  const result = await p.evaluate(() => {
    const G = SPEL, S = G.S, b = G.bana, dt = 1 / 60, out = {};
    G.hand = true;
    if (G.lage !== 'spel') G.borja();
    G.energi.alma = G.energi.luna = 100;
    const original = b.plattor;
    const step = (n, input) => { for (let i = 0; i < n; i++) S.steg1(dt, input(i * dt)); };
    for (const vem of ['alma', 'luna']) {
      const ground = b.mark(3);
      const platform = { x0: 5.35, x1: 7.15, yAt: () => ground + 1.15, typ: 'testplattform' };
      b.plattor = [platform];
      G.ned.h = G.ned.v = 0;
      S.vem = vem;
      G.flytta(3, ground);
      Object.assign(S, {
        x: 3, y: ground, vx: 0, vy: 0, mark: true, p: null, kant: .2,
        buf: 0, hall: false, glid: false, kryp: false, rutsch: false,
        broms: 0, dod: 0, fangad: null, kontakt: null, hang: null,
        styr: null, sikte: null, hoppat: false, dyk: 0, sedanLand: 9,
        sedanStuds: 9, sedanTryck: 9, markhopp: 0, kedja: 0, topp: 0,
        slit: { alma: 0, luna: 0 }, lopT: 0
      });
      S.tryck();
      let t = 0, maxX = S.x, landedAt = null;
      step(150, elapsed => {
        t = elapsed;
        // Accelerera mot plattformen, släpp sedan för att kunna finjustera landningen.
        return elapsed < .34 ? 1 : elapsed < .48 ? 0 : -0.15;
      });
      out[vem] = {
        landedOnTarget: S.mark && S.p === platform,
        landed: S.mark,
        x: +S.x.toFixed(3),
        platform: [platform.x0, platform.x1],
        y: +S.y.toFixed(3),
        targetY: +(ground + 1.15).toFixed(3),
        airborneAtEnd: !S.mark
      };
    }
    b.plattor = original;
    return out;
  });
  for (const [name, r] of Object.entries(result)) {
    if (!r.landedOnTarget) throw new Error(name + ' missed the controlled small-platform landing: ' + JSON.stringify(r));
  }
  console.log('LANDNINGSPRECISION', JSON.stringify(result, null, 2));
  return result;
};
