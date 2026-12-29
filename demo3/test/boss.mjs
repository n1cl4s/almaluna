import path from 'path'; import { pathToFileURL } from 'url';
// Regression: the boss test must open demo3/index.html from its test working directory.
export default async ({ p, vila }) => {
  const url = pathToFileURL(path.resolve('../index.html')).href;
  await p.goto(url + '?test=boss#drom');
  // dev.js exposes a temporary window.SPEL before main.js finishes loading the actual game.
  // Wait for the real gameplay API and the Dream Eater boss before touching the player.
  await p.waitForFunction(() => typeof window.SPEL?.flytta === 'function' && window.SPEL?.bana?.boss && window.SPEL?.S, null, { timeout: 60000 });
  await vila(300);
  await p.evaluate(() => { const G = SPEL, S = G.S; G.hand = true; G.borja(); G.flytta(132); G.ned.h = 1; G.kor(.9); G.ned.h = 0; G.kor(.25); G.bild(); });
  await vila(300);
  const attack = await p.evaluate(() => { const G = SPEL, B = G.bana.boss; for (let i = 0; i < 45; i++) G.kor(.1); return { vaken: B.vaken, skott: B.attack?.skjutna ?? 0, laddar: B.attack?.laddar ?? 0 }; });
  console.log('bossattack', JSON.stringify(attack));
  if (!attack.vaken || attack.skott < 1) throw new Error('Drömmätaren avfyrade ingen skuggkula under testet');
  const dodge = await p.evaluate(() => {
    const G = SPEL, B = G.bana.boss, S = G.S, hits = [];
    const h = { skada: dir => hits.push(dir), P: { ring() {}, gnistor() {} } };
    B.attack.aktiv = true; B.attack.vx = 0; B.attack.vy = 0; B.attack.liv = 1;
    B.projektil.position.set(S.x + 2, S.y + .85, .55); B.steg(1 / 60, G.T, S, h);
    const undvek = hits.length === 0;
    B.attack.aktiv = true; B.attack.vx = 0; B.attack.vy = 0; B.attack.liv = 1;
    B.projektil.position.set(S.x, S.y + .85, .55); B.steg(1 / 60, G.T, S, h);
    const traff = hits.length === 1;
    B.attack.aktiv = false; B.projektil.visible = false;
    return { undvek, traff, antalTraffar: hits.length };
  });
  console.log('projektilkollision', JSON.stringify(dodge));
  if (!dodge.undvek || !dodge.traff) throw new Error('Skuggkulan kunde inte både missas och träffa spelaren');
  const r = await p.evaluate(() => { const G = SPEL, S = G.S, B = G.bana.boss; const log = []; log.push(['före', B.hp, +B.g.position.x.toFixed(1), +B.g.position.y.toFixed(2), S.dod > 0]); S.x = B.g.position.x; S.y = B.g.position.y + 1.1; S.vx = 0; S.vy = -6; S.mark = false; S.p = null; G.kor(.2); log.push(['slag1', B.hp, B.g.scale.x.toFixed(2), +S.y.toFixed(2), S.dod > 0]); G.kor(.9); G.bild(); return log; });
  console.log(JSON.stringify(r));
  if (r[1]?.[1] !== 2) throw new Error('Bossens första träff registrerades inte');
  await vila(250);
  const r2 = await p.evaluate(() => { const G = SPEL, S = G.S, B = G.bana.boss; for (let k = 0; k < 4 && !B.klar; k++) { G.kor(.9); B.obero = 0; S.x = B.g.position.x; S.y = B.g.position.y + 1.1; S.vx = 0; S.vy = -6; S.mark = false; S.p = null; S.dod = 0; G.kor(.2); } G.kor(.9); return { hp: B.hp, klar: B.klar, syns: B.g.visible, poang: document.getElementById('kombo').textContent }; });
  console.log(JSON.stringify(r2));
  if (r2.hp !== 0 || !r2.klar || r2.syns) throw new Error('Drömmätaren besegrades inte efter tre träffar');
  await vila(250);
  await p.evaluate(() => { const G = SPEL, S = G.S; G.flytta(G.bana.mål.x - 1.6, G.bana.mål.y - .55); G.ned.h = 1; G.kor(.6); G.ned.h = 0; G.kor(2.2); G.bild(); });
  await vila(500);
  const slut = await p.evaluate(() => ({ medalj: document.getElementById('medalj').innerText, visad: document.getElementById('slut').classList.contains('pa') }));
  console.log(JSON.stringify(slut));
  if (!slut.visad || !slut.medalj.includes('BRONS')) throw new Error('Mål- och medaljsekvensen visades inte efter bossen');
};
