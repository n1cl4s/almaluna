// Verklig webbläsartestning av tangentbordskontrollerna – inte enbart direkt simulering av spelmotorn.
export default async ({ p, vila }) => {
  const fel = [];
  await p.waitForFunction('window.SPEL && SPEL.S && SPEL.borja', null, { timeout: 90000 });
  const canvas = await p.locator('canvas').count();
  if (!canvas) throw new Error('Spelets WebGL-canvas skapades inte');

  await p.evaluate(() => SPEL.borja());
  await p.waitForTimeout(500);
  const start = await p.evaluate(() => ({ x: SPEL.S.x, y: SPEL.S.y, lage: SPEL.lage }));
  await p.keyboard.down('ArrowRight');
  await vila(900);
  await p.keyboard.up('ArrowRight');
  const sprang = await p.evaluate(() => ({ x: SPEL.S.x, y: SPEL.S.y }));
  if (!(sprang.x > start.x + 0.5)) fel.push(`Högerstyrning flyttade inte spelaren: ${start.x} -> ${sprang.x}`);

  await p.keyboard.down('Space');
  await vila(180);
  const hopp = await p.evaluate(() => ({ x: SPEL.S.x, y: SPEL.S.y, mark: SPEL.S.mark }));
  await p.keyboard.up('Space');
  if (!(hopp.y > sprang.y + 0.15)) fel.push(`Hoppknappen gav inget synligt hopp: y ${sprang.y} -> ${hopp.y}`);

  await vila(350);
  const slut = await p.evaluate(() => ({ x: SPEL.S.x, y: SPEL.S.y, lage: SPEL.lage }));
  if (!Number.isFinite(slut.x) || !Number.isFinite(slut.y)) fel.push('Spelarens position blev inte ett giltigt tal');
  if (fel.length) throw new Error(fel.join('\\n'));
  return { canvas, start, sprang, hopp, slut, resultat: 'Tangentbord och hopp fungerar i Chromium' };
};
