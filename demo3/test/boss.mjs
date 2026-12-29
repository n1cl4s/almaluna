import path from 'path'; import { pathToFileURL } from 'url';
// Regression: öppna demo3/index.html från testets arbetskatalog och vänta på rätt SPEL-API.
export default async ({ p, snap, vila }) => {
  const url = pathToFileURL(path.resolve('../index.html')).href;
  await p.goto(url + '#drom'); await p.reload();
  await p.waitForFunction('window.SPEL && typeof window.SPEL.borja === "function"', null, { timeout: 60000 });
  // Kartlägets SPEL-objekt ersätts när banan startar. Hämta därför inte en gammal referens.
  await p.evaluate(() => { SPEL.hand = true; SPEL.borja(); });
  await p.waitForFunction('window.SPEL && typeof window.SPEL.flytta === "function" && window.SPEL.bana?.boss', null, { timeout: 60000 });
  await p.evaluate(() => { const G = SPEL; G.flytta(132); G.ned.h = 1; G.kor(.9); G.ned.h = 0; G.kor(.25); G.bild(); });
  await vila(300); await snap('b_boss1');
  const attack = await p.evaluate(() => { const G = SPEL, B = G.bana.boss; for (let i = 0; i < 45; i++) G.kor(.1); return { vaken: B.vaken, skott: B.attack?.skjutna ?? 0, laddar: B.attack?.laddar ?? 0 }; });
  console.log('bossattack', JSON.stringify(attack));
  if (!attack.vaken || attack.skott < 1) throw new Error('Drömmätaren avfyrade ingen skuggkula under testet');
  const r = await p.evaluate(() => { const G = SPEL, S = G.S, B = G.bana.boss; const log = []; log.push(['före', B.hp, +B.g.position.x.toFixed(1), +B.g.position.y.toFixed(2), S.dod > 0]); S.x = B.g.position.x; S.y = B.g.position.y + 1.1; S.vx = 0; S.vy = -6; S.mark = false; S.p = null; G.kor(.2); log.push(['slag1', B.hp, B.g.scale.x.toFixed(2), +S.y.toFixed(2), S.dod > 0]); G.kor(.9); G.bild(); return log; });
  console.log(JSON.stringify(r)); await vila(250); await snap('b_boss2');
  const r2 = await p.evaluate(() => { const G = SPEL, S = G.S, B = G.bana.boss; for (let k = 0; k < 4 && !B.klar; k++) { G.kor(.9); B.obero = 0; S.x = B.g.position.x; S.y = B.g.position.y + 1.1; S.vx = 0; S.vy = -6; S.mark = false; S.p = null; S.dod = 0; G.kor(.2); } G.kor(.9); return { hp: B.hp, klar: B.klar, syns: B.g.visible, poang: document.getElementById('kombo').textContent }; });
  console.log(JSON.stringify(r2)); await vila(250); await snap('b_boss3');
  await p.evaluate(() => { const G = SPEL; G.flytta(G.bana.mål.x - 1.6, G.bana.mål.y - .55); G.ned.h = 1; G.kor(.6); G.ned.h = 0; G.kor(2.2); G.bild(); });
  await vila(500); await snap('b_medalj');
  console.log(await p.evaluate(() => document.getElementById('medalj').innerText + ' | ' + document.getElementById('slut').className));
};
