// Verifierar spelets befintliga förlåtande hopp: coyote time och hoppbuffert.
// Kör: node test/kor.mjs hoppforlatande skolgard
export default async ({ p }) => {
  await p.waitForFunction('window.SPEL && SPEL.S', null, { timeout: 90000 });
  const result = await p.evaluate(() => {
    const G = SPEL, S = G.S, dt = 1 / 60;
    G.hand = true;
    if (G.lage !== 'spel') G.borja();
    const reset = () => {
      G.ned.h = G.ned.v = 0;
      S.vem = 'alma';
      G.flytta(3, G.bana.mark(3));
      Object.assign(S, {
        x: 3, y: G.bana.mark(3), vx: 0, vy: 0, dir: 1,
        mark: true, p: null, kant: 0, buf: 0, hall: false,
        glid: false, kryp: false, rutsch: false, broms: 0,
        dod: 0, fangad: null, kontakt: null, hang: null,
        styr: null, sikte: null, hoppat: false, dyk: 0,
        sedanLand: 9, sedanStuds: 9, sedanTryck: 9,
        markhopp: 0, kedja: 0, topp: 0,
        slit: { alma: 0, luna: 0 }, lopT: 0, sedanTryck: 9,
        fartT: 0, las: 0, vilat: 0, luftT: 9, sedanLand: 9
      });
    };
    const step = (n = 1) => { for (let i = 0; i < n; i++) S.steg1(dt, 0); };

    // Coyote time: ett hopp ska fungera precis efter att markkontakten tappats.
    reset();
    S.mark = false; S.p = null; S.kant = .12; S.tryck(); step();
    const coyoteAccepted = S.vy > 0 && !S.mark;

    // När kanttiden har löpt ut ska samma tryck inte ge ett gratis hopp.
    reset();
    S.mark = false; S.p = null; S.kant = .001; S.tryck(); step();
    const coyoteExpired = !(S.vy > 0);

    // Hopptryck strax före landning ska ligga kvar och utlösas när marken nås.
    reset();
    S.mark = false; S.p = null; S.kant = 0;
    S.y += .035; S.vy = -2; S.buf = .12; S.hall = true;
    step(1);
    const landedWithBuffer = S.mark && S.buf > 0;
    step(1);
    const bufferedJump = !S.mark && S.vy > 0;

    return {
      coyoteWindowSeconds: .14,
      jumpBufferSeconds: S.buffert,
      coyoteAccepted,
      coyoteExpired,
      landedWithBuffer,
      bufferedJump
    };
  });
  const failures = [];
  if (!result.coyoteAccepted) failures.push('coyote: hoppet nära kanten uteblev');
  if (!result.coyoteExpired) failures.push('coyote: hoppet fungerade efter att tidsfönstret löpt ut');
  if (!result.landedWithBuffer) failures.push('buffert: trycket överlevde inte landningen');
  if (!result.bufferedJump) failures.push('buffert: hoppet utlöstes inte efter landning');
  console.log('HOPPFÖRLÅTANDE', JSON.stringify(result, null, 2));
  if (failures.length) throw new Error(failures.join('; '));
  return result;
};
