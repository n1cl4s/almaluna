import path from 'path';
import fs from 'fs';
import { pathToFileURL } from 'url';

export default async ({ p, vila }) => {
  const url = pathToFileURL(path.resolve('../index.html')).href;
  const out = path.resolve('artifacts');
  fs.mkdirSync(out, { recursive: true });
  const snap = tag => p.screenshot({ path: path.join(out, tag + '.png') });

  // Drömmarnas dal är normalt dold. Testflaggan visar den endast i denna testkörning.
  await p.goto(url + '?test-drom=1#drom');
  await p.waitForFunction(
    'window.SPEL && window.SPEL.BAN?.id === "drom" && window.SPEL.bana?.boss',
    null,
    { timeout: 60000 }
  );

  const loaded = await p.evaluate(() => ({
    bana: SPEL.BAN.id,
    boss: !!SPEL.bana.boss,
    hp: SPEL.bana.boss?.hp,
    startlage: SPEL.lage
  }));
  console.log('loaded', JSON.stringify(loaded));
  if (!loaded.boss) throw new Error('Boss saknas på Drömmarnas dal');

  await p.evaluate(() => {
    const G = SPEL;
    G.hand = true;
    G.borja();
    G.flytta(132);
    G.bild();
  });
  await vila(250);
  await snap('01-drommarnas-dal');

  const attack = await p.evaluate(() => {
    const G = SPEL, B = G.bana.boss;
    for (let i = 0; i < 240; i++) G.kor(1 / 60);
    G.bild();
    return {
      vaken: B.vaken,
      skott: B.attack?.skjutna ?? 0,
      laddar: B.attack?.laddar ?? 0,
      aktiv: B.attack?.aktiv ?? false,
      hp: B.hp,
      spelareX: +G.S.x.toFixed(2)
    };
  });
  console.log('bossattack', JSON.stringify(attack));
  await vila(200);
  await snap('02-skuggprojektil');
  if (!attack.vaken || attack.skott < 1) throw new Error('Drömmätaren avfyrade ingen skuggkula');

  const defeat = await p.evaluate(() => {
    const G = SPEL, B = G.bana.boss;
    const hpFore = B.hp;
    B.obero = 0; B.traff();
    B.obero = 0; B.traff();
    B.obero = 0; B.traff();
    G.kor(.25);
    G.bild();
    return { hpFore, hpEfter: B.hp, klar: B.klar, syns: B.g.visible };
  });
  console.log('bossbesegrad', JSON.stringify(defeat));
  await vila(250);
  await snap('03-boss-besegrad');
  if (!defeat.klar || defeat.hpEfter > 0) throw new Error('Drömmätaren kunde inte besegras');

  console.log('Skärmbilder sparade i demo3/test/artifacts/');
  return { bana: 'Drömmarnas dal', attack, defeat };
};
