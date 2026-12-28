// Specialrörelser: Almas dyk och Lunas vindpuff + glid testas direkt i 60 Hz-fysiken.
export default async ({ p }) => {
  await p.waitForFunction('window.SPEL && SPEL.S', null, { timeout: 90000 });
  const result = await p.evaluate(() => {
    const G = SPEL, S = G.S, b = G.bana, dt = 1 / 60, out = {};
    G.hand = true;
    if (G.lage !== 'spel') G.borja();
    G.energi.alma = G.energi.luna = 100;
    const ground = b.mark(3);
    for (const vem of ['alma', 'luna']) {
      G.ned.h = G.ned.v = 0;
      S.vem = vem;
      G.flytta(3, ground);
      Object.assign(S, {
        x: 3, y: ground + 3, vx: 3, vy: -2, dir: 1, mark: false, p: null,
        kant: 0, buf: 0, hall: true, glid: false, kryp: false, rutsch: false,
        broms: 0, dod: 0, fangad: null, kontakt: null, hang: null, styr: null,
        sikte: null, hoppat: true, dyk: 0, egenT: 0, sedanLand: 9,
        sedanStuds: 9, sedanTryck: 9, markhopp: 0, kedja: 0, topp: 0,
        slit: { alma: 0, luna: 0 }, lopT: 0, hoppY: ground + 3
      });
      const activated = S.egen();
      const afterAbility = { activated, vy: +S.vy.toFixed(3), dyk: S.dyk, vx: +S.vx.toFixed(3) };
      if (vem === 'alma') {
        const y0 = S.y, vy0 = S.vy;
        for (let i = 0; i < 8; i++) S.steg1(dt, 0);
        out.alma = { ...afterAbility, diveAcceleratedDownward: S.vy < vy0, verticalDisplacement: +(S.y - y0).toFixed(3), finalVy: +S.vy.toFixed(3) };
      } else {
        const y0 = S.y;
        let glideFrames = 0, maxDownSpeed = 0;
        for (let i = 0; i < 180; i++) {
          S.steg1(dt, 0);
          if (S.glid) glideFrames++;
          if (S.vy < 0) maxDownSpeed = Math.max(maxDownSpeed, -S.vy);
          if (S.mark) break;
        }
        out.luna = { ...afterAbility, glideFrames, glideTime: +(glideFrames * dt).toFixed(3), maxDownSpeed: +maxDownSpeed.toFixed(3), verticalDisplacement: +(S.y - y0).toFixed(3) };
      }
    }
    // Verifiera att Almas dyk ger extra studs på en studsplattform jämfört med vanlig studs.
    S.vem = 'alma';
    S.g.v = 1;
    S.dyk = 0;
    S.studsa(10);
    const normalBounce = S.vy;
    S.dyk = 1;
    S.studsa(10);
    out.alma.bounce = { normal: +normalBounce.toFixed(3), powered: +S.vy.toFixed(3), dykReset: S.dyk === 0 };
    return out;
  });
  if (!result.alma.activated || result.alma.dyk !== 1 || !result.alma.diveAcceleratedDownward) throw new Error('Almas dyk fungerade inte: ' + JSON.stringify(result.alma));
  if (!result.alma.bounce.dykReset || result.alma.bounce.powered <= result.alma.bounce.normal) throw new Error('Almas dyk gav ingen extra studs: ' + JSON.stringify(result.alma.bounce));
  if (!result.luna.activated || result.luna.glideFrames < 3 || result.luna.maxDownSpeed > 2.5) throw new Error('Lunas glid fungerade inte: ' + JSON.stringify(result.luna));
  console.log('SPECIALRÖRELSER', JSON.stringify(result, null, 2));
  return result;
};
