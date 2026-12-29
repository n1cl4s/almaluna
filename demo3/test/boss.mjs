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
  await vila(700);
  await snap('01-drommarnas-dal');

  // Kör bild för bild tills projektilen faktiskt har avfyrats och är aktiv.
  const attack = await p.evaluate(() => {
    const G = SPEL, B = G.bana.boss;
    for (let i = 0; i < 300; i++) {
      G.kor(1 / 60);
      if (B.attack?.skjutna > 0 && B.attack?.aktiv) break;
    }
    G.bild();
    return {
      vaken: B.vaken,
      skott: B.attack?.skjutna ?? 0,
      laddar: B.attack?.laddar ?? 0,
      aktiv: B.attack?.aktiv ?? false,
      hp: B.hp,
      spelareX: +G.S.x.toFixed(2),
      projektilSyns: B.projektil?.visible ?? false
    };
  });
  console.log('bossattack', JSON.stringify(attack));
  await vila(200);
  await snap('02-skuggprojektil');
  if (!attack.vaken || attack.skott < 1 || !attack.aktiv || !attack.projektilSyns) {
    throw new Error('Drömmätaren avfyrade ingen synlig skuggkula');
  }

  // Flytta bort spelaren från den redan avfyrade kulan och låt den passera.
  const dodge = await p.evaluate(() => {
    const G = SPEL, B = G.bana.boss;
    G.flytta(118);
    G.kor(1.8);
    G.bild();
    return {
      projektilAktiv: B.attack.aktiv,
      spelareX: +G.S.x.toFixed(2),
      dod: G.S.dod,
      hpBoss: B.hp
    };
  });
  console.log('undvikande', JSON.stringify(dodge));
  await vila(200);
  await snap('03-undviken-skuggprojektil');
  if (dodge.dod > 0 || dodge.hpBoss !== 3) throw new Error('Spelaren överlevde inte undanmanövern');

  // Träffa bossen tre gånger via samma position-/kollisionsvillkor som spelet använder.
  const defeat = await p.evaluate(() => {
    const G = SPEL, S = G.S, B = G.bana.boss, hits = [];
    for (let i = 0; i < 3 && !B.klar; i++) {
      B.obero = 0;
      const gx = B.g.position.x, gy = B.g.position.y;
      G.flytta(gx, gy + 1.0);
      S.vx = 0; S.vy = -6; S.mark = false; S.p = null; S.dod = 0;
      G.kor(1 / 60);
      hits.push({ hp: B.hp, klar: B.klar, spelareY: +S.y.toFixed(2), bossY: +B.g.position.y.toFixed(2) });
    }
    G.kor(.25);
    G.bild();
    return { hits, hp: B.hp, klar: B.klar, syns: B.g.visible };
  });
  console.log('bossbesegrad', JSON.stringify(defeat));
  await vila(250);
  await snap('04-boss-besegrad');
  if (!defeat.klar || defeat.hp > 0 || defeat.hits.length !== 3) {
    throw new Error('Drömmätaren besegrades inte genom tre riktiga hoppträffar');
  }

  console.log('Skärmbilder sparade i demo3/test/artifacts/');
  return { bana: 'Drömmarnas dal', attack, dodge, defeat };
};
