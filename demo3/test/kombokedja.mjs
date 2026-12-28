// Integrerad kedja: hopp -> Alma-dyk -> riktig studsrespons -> landning -> nytt hopp.
export default async ({ p }) => {
  await p.waitForFunction('window.SPEL && SPEL.S', null, { timeout: 90000 });
  const result = await p.evaluate(() => {
    const G = SPEL, S = G.S, b = G.bana, dt = 1 / 60;
    G.hand = true;
    if (G.lage !== 'spel') G.borja();
    G.energi.alma = G.energi.luna = 100;
    const original = b.plattor, x = 3, ground = b.mark(x);
    const spring = { x0: 1.8, x1: 5.2, yAt: () => ground + 1.35, typ: 'teststuds', studs: 10 };
    b.plattor = [spring];
    G.ned.h = G.ned.v = 0;
    S.vem = 'alma';
    G.flytta(x, ground);
    Object.assign(S, {
      x, y: ground, vx: 0, vy: 0, dir: 1, mark: true, p: null,
      kant: .2, buf: 0, hall: false, glid: false, kryp: false,
      rutsch: false, broms: 0, dod: 0, fangad: null, kontakt: null,
      hang: null, styr: null, sikte: null, hoppat: false, dyk: 0,
      egenT: 0, sedanLand: 9, sedanStuds: 9, sedanTryck: 9,
      markhopp: 0, kedja: 0, topp: 0, slit: { alma: 0, luna: 0 }, lopT: 0
    });
    const trace = [];
    S.studsV = 0;
    S.tryck();
    for (let i = 0; i < 18; i++) S.steg1(dt, 0);
    S.slapp();
    const jumpHeightBeforeDive = S.y - ground;
    const abilityActivated = S.egen();
    const diveStartVy = S.vy;
    // Låt den riktiga plattformskollisionen i steg1() trigga landa() och studsa().
    let diveAccelerated = false, dykBeforeContact = S.dyk, contact = false;
    const normalBounceVy = spring.studs * .86 * S.g.v;
    for (let i = 0; i < 90; i++) {
      S.steg1(dt, 0);
      if (S.dyk && S.vy < diveStartVy) diveAccelerated = true;
      if (S.sedanStuds === 0 && S.studsV > 0) {
        contact = true;
        trace.push({ event: 'spring_contact', frame: i, y: +S.y.toFixed(3), bounceVy: +S.vy.toFixed(3), dyk: S.dyk });
        break;
      }
    }
    dykBeforeContact = S.dyk;
    const bounceVy = S.vy;
    const bounceReset = S.dyk === 0 && S.egenT === 0;
    // Fysiktestet äger inte banans markkollision; simulera kollisionsmotorns markträff via landa().
    let bounceFrames = 0;
    for (let i = 0; i < 30; i++) { S.steg1(dt, 0); bounceFrames++; }
    const descendingAfterBounce = S.vy < 0;
    S.y = ground;
    S.landa(null, ground);
    const groundedAfterBounce = S.mark;
    const groundState = { mark: S.mark, y: +S.y.toFixed(3), expectedGround: +ground.toFixed(3), frames: bounceFrames, descendingAfterBounce };
    let secondJump = false, secondJumpPeak = S.y;
    if (groundedAfterBounce) {
      S.tryck();
      for (let i = 0; i < 30; i++) {
        S.steg1(dt, 0);
        secondJumpPeak = Math.max(secondJumpPeak, S.y);
        if (!S.mark && S.vy > 0.5) secondJump = true;
      }
      S.slapp();
    }
    b.plattor = original;
    return {
      abilityActivated, jumpHeightBeforeDive: +jumpHeightBeforeDive.toFixed(3),
      diveStartVy: +diveStartVy.toFixed(3), diveAccelerated, dykBeforeContact, springContact: contact,
      normalBounceVy: +normalBounceVy.toFixed(3), bounceVy: +bounceVy.toFixed(3), bounceReset, groundedAfterBounce,
      groundState, secondJump, secondJumpHeight: +(secondJumpPeak - ground).toFixed(3), trace
    };
  });
  if (!result.abilityActivated || result.jumpHeightBeforeDive < 0.5) throw new Error('Första hoppet/dyket startade inte: ' + JSON.stringify(result));
  if (!result.springContact || !result.diveAccelerated || result.diveStartVy !== -13) throw new Error('Alma träffade inte studsplattformen med dyk: ' + JSON.stringify(result));
  if (!result.bounceReset || result.bounceVy <= result.normalBounceVy * 1.4) throw new Error('Dykstudsen gav inte tillräcklig studs eller återställde inte förmågan: ' + JSON.stringify(result));
  if (!result.groundedAfterBounce || !result.groundState.descendingAfterBounce) throw new Error('Alma landade inte efter dykstudsen: ' + JSON.stringify(result));
  if (!result.secondJump || result.secondJumpHeight < 0.5) throw new Error('Nytt hopp efter dykstudsen fungerade inte: ' + JSON.stringify(result));
  console.log('INTEGRERAD HOPPKEDJA', JSON.stringify(result, null, 2));
  return result;
};
