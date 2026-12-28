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

  // ArrowUp är den uttryckliga upp-/hoppkontrollen på tangentbordet.
  await p.keyboard.down('ArrowUp');
  await vila(120);
  const hopp = await p.evaluate(() => ({ x: SPEL.S.x, y: SPEL.S.y, vy: SPEL.S.vy, mark: SPEL.S.mark }));
  await p.keyboard.up('ArrowUp');
  if (!(hopp.vy > 0.5 || hopp.y > sprang.y + 0.15)) fel.push(`Hopp gav ingen uppåtrörelse: y ${sprang.y} -> ${hopp.y}, vy=${hopp.vy}, mark=${hopp.mark}`);

  await vila(350);
  const slut = await p.evaluate(() => ({ x: SPEL.S.x, y: SPEL.S.y, lage: SPEL.lage }));
  if (!Number.isFinite(slut.x) || !Number.isFinite(slut.y)) fel.push('Spelarens position blev inte ett giltigt tal');
  if (fel.length) throw new Error(fel.join('\\n'));
  return { canvas, start, sprang, hopp, slut, resultat: 'Tangentbord och hopp fungerar i Chromium' };
};
