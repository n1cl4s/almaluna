// Verklig webbläsartestning. Vänta in aktivt spelläge och verifiera att tangenttrycket når spelets input-state.
export default async ({ p, vila }) => {
  await p.waitForFunction('window.SPEL && SPEL.S && SPEL.borja', null, { timeout: 90000 });
  const canvas = await p.locator('canvas').count();
  if (!canvas) throw new Error('Spelets WebGL-canvas skapades inte');

  await p.evaluate(() => SPEL.borja());
  await p.waitForFunction('SPEL.lage === "spel" && !SPEL.pausad', null, { timeout: 10000 });
  await p.bringToFront();
  await vila(250);
  const start = await p.evaluate(() => ({
    x: SPEL.S.x, y: SPEL.S.y, lage: SPEL.lage, pausad: SPEL.pausad,
    dod: SPEL.S.dod, fast: SPEL.S.fast, styrd: SPEL.S.styrd
  }));

  await p.keyboard.down('ArrowRight');
  await p.waitForFunction('SPEL.ned.h === 1', null, { timeout: 3000 }).catch(() => {});
  const input = await p.evaluate(() => ({ hoger: SPEL.ned.h, lage: SPEL.lage, pausad: SPEL.pausad }));
  await p.waitForFunction(x => SPEL.S.x > x + 0.02, start.x, { timeout: 4000 }).catch(() => {});
  await p.keyboard.up('ArrowRight');
  const sprang = await p.evaluate(() => ({
    x: SPEL.S.x, y: SPEL.S.y, vx: SPEL.S.vx, hoger: SPEL.ned.h,
    lage: SPEL.lage, pausad: SPEL.pausad, dod: SPEL.S.dod, fast: SPEL.S.fast
  }));
  if (input.hoger !== 1) throw new Error('ArrowRight nådde inte spelets input-state: ' + JSON.stringify({ start, input, sprang }));
  if (!(sprang.x > start.x + 0.02)) throw new Error('Spelet tog emot högerpilen men spelaren rörde sig inte: ' + JSON.stringify({ start, input, sprang }));

  await p.keyboard.down('ArrowUp');
  await p.waitForFunction('SPEL.S.buf > 0 || SPEL.S.vy > 0.5', null, { timeout: 3000 }).catch(() => {});
  const hopp = await p.evaluate(() => ({
    x: SPEL.S.x, y: SPEL.S.y, vy: SPEL.S.vy, buffert: SPEL.S.buf,
    mark: SPEL.S.mark, lage: SPEL.lage, pausad: SPEL.pausad
  }));
  await p.keyboard.up('ArrowUp');
  if (!(hopp.buffert > 0 || hopp.vy > 0.5 || !hopp.mark)) throw new Error('Hopptrycket gav ingen hopp-/buffertrespons: ' + JSON.stringify(hopp));

  await vila(350);
  const slut = await p.evaluate(() => ({ x: SPEL.S.x, y: SPEL.S.y, lage: SPEL.lage }));
  if (!Number.isFinite(slut.x) || !Number.isFinite(slut.y)) throw new Error('Spelarens position blev inte ett giltigt tal');
  return { canvas, start, input, sprang, hopp, slut, resultat: 'Tangentbord och hopptryck verifierade i Chromium' };
};
