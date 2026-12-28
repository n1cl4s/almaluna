// Deterministisk rörelseprofil för Alma & Luna. Kör: node test/kor.mjs rorelseprofil skolgard
// Simulerar spelarens fysik direkt per 60 Hz-steg, utan beroende av tangentbord/renderloop.
export default async ({ p }) => {
  await p.waitForFunction('window.SPEL && SPEL.S', null, { timeout: 90000 });
  const result = await p.evaluate(() => {
    const G = SPEL, S = G.S, rows = {};
    G.hand = true;
    if (G.lage !== 'spel') G.borja();
    G.energi.alma = G.energi.luna = 100;
    const dt = 1 / 60;
    const step = (seconds, input = 0, after) => {
      for (let i = 0; i < Math.round(seconds * 60); i++) {
        after?.(i * dt);
        S.steg1(dt, input);
      }
    };
    const reset = vem => {
      G.ned.h = G.ned.v = 0;
      S.vem = vem;
      G.flytta(3, G.bana.mark(3));
      Object.assign(S, {
        x: 3, y: G.bana.mark(3), vx: 0, vy: 0, mark: true, p: null,
        kant: .2, buf: 0, hall: false, glid: false, kryp: false,
        rutsch: false, broms: 0, dod: 0, fangad: null, kontakt: null,
        hang: null, styr: null, sikte: null, hoppat: false, dyk: 0,
        sedanLand: 9, sedanStuds: 9, sedanTryck: 9, markhopp: 0,
        kedja: 0, topp: 0, slit: { alma: 0, luna: 0 }, lopT: 0
      });
    };
    for (const vem of ['alma', 'luna']) {
      reset(vem);
      const x0 = S.x;
      let vmax = 0;
      step(.25, 1, () => { vmax = Math.max(vmax, Math.abs(S.vx)); });
      const runDistance = S.x - x0;
      const speedAtRelease = Math.abs(S.vx);
      const stopX = S.x;
      let speedAfterCoast = 0;
      step(.25, 0, () => { speedAfterCoast = Math.abs(S.vx); });
      rows[vem] = {
        runDistance: +runDistance.toFixed(3),
        speedAfterAcceleration: +vmax.toFixed(3),
        speedAtRelease: +speedAtRelease.toFixed(3),
        speedAfterCoast: +speedAfterCoast.toFixed(3),
        coastDistance: +Math.abs(S.x - stopX).toFixed(3),
        coastWindow: .25
      };

      // Hur snabbt går det att vända på marken?
      reset(vem);
      step(.25, 1);
      let groundTurn = null, turnElapsed = 0;
      step(.8, -1, () => {
        turnElapsed += dt;
        if (groundTurn === null && S.vx <= 0) groundTurn = turnElapsed;
      });
      rows[vem].groundTurnTime = groundTurn === null ? null : +groundTurn.toFixed(3);

      // Hur snabbt går det att styra om i luften?
      reset(vem);
      S.tryck();
      step(.12, 1);
      S.slapp();
      let airTurn = null, airElapsed = 0;
      step(.9, -1, () => {
        airElapsed += dt;
        if (airTurn === null && !S.mark && S.vx <= 0) airTurn = airElapsed;
      });
      rows[vem].airTurnTime = airTurn === null ? null : +airTurn.toFixed(3);
      reset(vem);
      const y0 = S.y, xJump = S.x;
      S.tryck();
      step(.12, 1);
      S.slapp();
      let apex = y0, apexAt = 0, elapsed = 0, airborne = false, landedAt = null;
      step(2.0, 1, () => {
        elapsed += dt;
        if (!S.mark) airborne = true;
        if (S.y > apex) { apex = S.y; apexAt = elapsed; }
        if (airborne && S.mark && landedAt === null) landedAt = elapsed;
      });
      rows[vem].tapJumpHeight = +(apex - y0).toFixed(3);
      rows[vem].tapTimeToApex = +apexAt.toFixed(3);
      rows[vem].tapAirTime = landedAt === null ? null : +landedAt.toFixed(3);
      rows[vem].tapHorizontalDistance = +(S.x - xJump).toFixed(3);

      // Hoppkontroll: hur tydligt kortas hoppet när knappen släpps?
      reset(vem);
      const cutY0 = S.y;
      S.tryck();
      step(.12, 0);
      const releaseVy = S.vy;
      const releaseHeight = S.y - cutY0;
      S.slapp();
      step(.10, 0);
      rows[vem].jumpCut = {
        releaseTime: .12,
        heightAtRelease: +releaseHeight.toFixed(3),
        verticalSpeedAtRelease: +releaseVy.toFixed(3),
        heightAfter100ms: +(S.y - cutY0).toFixed(3),
        verticalSpeedAfter100ms: +S.vy.toFixed(3)
      };

      // Långt hopptryck: mäter extra höjd och eventuell glidtid.
      reset(vem);
      const yHold = S.y;
      S.tryck();
      let holdApex = yHold, holdApexAt = 0, holdElapsed = 0, holdAirborne = false, holdLandedAt = null, glideFrames = 0;
      step(2.4, 0, () => {
        holdElapsed += dt;
        if (!S.mark) holdAirborne = true;
        if (S.glid) glideFrames++;
        if (S.y > holdApex) { holdApex = S.y; holdApexAt = holdElapsed; }
        if (holdAirborne && S.mark && holdLandedAt === null) {
          holdLandedAt = holdElapsed;
          S.slapp();
        }
      });
      rows[vem].heldJumpHeight = +(holdApex - yHold).toFixed(3);
      rows[vem].heldTimeToApex = +holdApexAt.toFixed(3);
      rows[vem].heldAirTime = holdLandedAt === null ? null : +holdLandedAt.toFixed(3);
      rows[vem].glideTime = +(glideFrames * dt).toFixed(3);
    }
    return rows;
  });
  for (const [name, r] of Object.entries(result)) {
    if (!(r.speedAfterAcceleration > 3 && r.speedAfterAcceleration < 16)) throw new Error(name + ' acceleration measurement invalid: ' + JSON.stringify(r));
    if (!(r.speedAtRelease > 3 && r.speedAtRelease < 16)) throw new Error(name + ' release speed invalid: ' + JSON.stringify(r));
    if (!(r.tapJumpHeight > 1 && r.tapJumpHeight < 12 && r.tapHorizontalDistance > 0)) throw new Error(name + ' jump measurement invalid: ' + JSON.stringify(r));
    if (!(r.heldJumpHeight > r.tapJumpHeight * 1.15)) throw new Error(name + ' variable jump height not distinct: ' + JSON.stringify(r));
    if (!(r.jumpCut.verticalSpeedAfter100ms < r.jumpCut.verticalSpeedAtRelease)) throw new Error(name + ' jump release did not reduce upward speed: ' + JSON.stringify(r));
  }
  console.log('BASELINE RÖRELSEPROFIL', JSON.stringify(result, null, 2));
  return result;
};
