// Rörelseprofil för Alma & Luna. Kör: node test/kor.mjs rorelseprofil skolgard
// Mäter nuvarande fysik före justeringar: acceleration, maxfart, bromsning, hopphöjd,
// lufttid och horisontell räckvidd. Resultatet används som jämförbar baslinje.
export default async ({ p }) => {
  await p.waitForFunction('window.SPEL && SPEL.S', null, { timeout: 90000 });
  const result = await p.evaluate(() => {
    const G = SPEL, S = G.S, rows = {};
    G.hand = true;
    if (G.lage !== 'spel') G.borja();
    G.energi.alma = G.energi.luna = 100;
    const step = (seconds, fn) => G.kor(seconds, fn);
    const reset = vem => {
      G.ned.h = G.ned.v = 0;
      S.vem = vem;
      G.flytta(3, G.bana.mark(3));
      step(1.2);
      Object.assign(S, {
        x: 3, y: G.bana.mark(3), vx: 0, vy: 0, mark: true, p: null,
        kant: .2, buf: 0, hall: false, glid: false, kryp: false,
        rutsch: false, broms: 0, dod: 0, fangad: null, kontakt: null,
        hang: null, styr: null, sikte: null, hoppat: false, dyk: 0,
        sedanLand: 9, sedanStuds: 9, sedanTryck: 9, markhopp: 0,
        kedja: 0, topp: 0, slit: { alma: 0, luna: 0 }
      });
    };
    for (const vem of ['alma', 'luna']) {
      reset(vem);
      const x0 = S.x;
      G.ned.h = 1;
      let vmax = 0, speedAtRelease = 0;
      step(.65, () => {
        vmax = Math.max(vmax, Math.abs(S.vx));
        speedAtRelease = Math.abs(S.vx);
      });
      const runDistance = S.x - x0;
      G.ned.h = 0;
      const stopX = S.x;
      let speedAfterCoast = 0;
      step(1.0, () => { speedAfterCoast = Math.abs(S.vx); });
      const stopDistance = Math.abs(S.x - stopX);
      const stopTime = 1.0;
      rows[vem] = {
        runDistance: +runDistance.toFixed(3),
        speedAfterAcceleration: +vmax.toFixed(3),
        speedAtRelease: +speedAtRelease.toFixed(3),
        speedAfterCoast: +speedAfterCoast.toFixed(3),
        coastDistance: +stopDistance.toFixed(3),
        coastWindow: stopTime
      };
      reset(vem);
      const y0 = S.y, xJump = S.x;
      S.tryck();
      step(.12);
      S.slapp();
      let apex = y0, apexAt = 0, elapsed = 0, airborne = false, landedAt = null;
      step(2.0, () => {
        elapsed += 1 / 60;
        if (!S.mark) airborne = true;
        if (S.y > apex) { apex = S.y; apexAt = elapsed; }
        if (airborne && S.mark && landedAt === null) landedAt = elapsed;
      });
      rows[vem].tapJumpHeight = +(apex - y0).toFixed(3);
      rows[vem].tapTimeToApex = +apexAt.toFixed(3);
      rows[vem].tapAirTime = landedAt === null ? null : +landedAt.toFixed(3);
      rows[vem].tapHorizontalDistance = +(S.x - xJump).toFixed(3);
    }
    return rows;
  });
  for (const [name, r] of Object.entries(result)) {
    if (!(r.speedAfterAcceleration > 3 && r.speedAfterAcceleration < 16)) throw new Error(name + ' acceleration measurement invalid: ' + JSON.stringify(r));
    if (!(r.tapJumpHeight > 1 && r.tapJumpHeight < 12)) throw new Error(name + ' jump measurement invalid: ' + JSON.stringify(r));
  }
  console.log('BASELINE RÖRELSEPROFIL', JSON.stringify(result, null, 2));
  return result;
};
