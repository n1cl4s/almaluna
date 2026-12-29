import path from 'path'; import { pathToFileURL } from 'url';
// Regression: the boss test must open demo3/index.html from its test working directory.
export default async ({ p, vila }) => {
  const url = pathToFileURL(path.resolve('../index.html')).href;
  await p.goto(url + '#drom'); await p.reload(); await p.waitForFunction('window.SPEL', null, { timeout: 60000 }); await vila(900);
  await p.evaluate(() => { const G = SPEL, S = G.S; if (!G.bana?.boss || typeof G.kor !== 'function' || typeof G.flytta !== 'function') throw new Error('Fel SPEL-API i byggd index.html: ' + JSON.stringify({ flytta: typeof G.flytta, kor: typeof G.kor, boss: !!G.bana?.boss, keys: Object.keys(G).slice(-20) })); G.hand = true; G.borja(); G.flytta(132); G.ned.h = 1; G.kor(.9); G.ned.h = 0; G.kor(.25); G.bild(); });
  await vila(300); 
  const attack = await p.evaluate(() => { const G = SPEL, B = G.bana.boss; for (let i = 0; i < 45; i++) G.kor(.1); return { vaken: B.vaken, skott: B.attack?.skjutna ?? 0, laddar: B.attack?.laddar ?? 0 }; });
  console.log('bossattack', JSON.stringify(attack));
  if (!attack.vaken || attack.skott < 1) throw new Error('Drömmätaren avfyrade ingen skuggkula under testet');
  const hit = await p.evaluate(() => {
    const G = SPEL, S = G.S, B = G.bana.boss;
    G.igen(); G.flytta(132); G.kor(.05);
    let frames = 0;
    while (!B.attack.aktiv && frames < 240) { G.kor(1 / 60); frames++; }
    if (!B.attack.aktiv) return { fired: false, frames, skott: B.attack.skjutna };
    const a = B.attack, k = B.projektil;
    S.x = k.position.x + a.vx / 60; S.y = k.position.y + a.vy / 60 - .85;
    S.vx = 0; S.vy = 0; S.mark = false; S.p = null; S.luftT = 1;
    S.dod = 0; S.hang = null; S.simma = false; S.vagn = null; S.kanon = null; S.flyT = 0;
    G.kor(1 / 60);
    return { fired: true, frames, vx: S.vx, vy: S.vy, hp: B.hp, kulaSynlig: k.visible };
  });
  console.log('projektiltraff', JSON.stringify(hit));
  if (!hit.fired || hit.vy < 5.5 || Math.abs(hit.vx) < 4) throw new Error('Skuggkulan träffade inte och skadade spelaren');
  const r = await p.evaluate(() => { const G = SPEL, S = G.S, B = G.bana.boss; const log = []; log.push(['före', B.hp, +B.g.position.x.toFixed(1), +B.g.position.y.toFixed(2), S.dod > 0]); S.x = B.g.position.x; S.y = B.g.position.y + 1.1; S.vx = 0; S.vy = -6; S.mark = false; S.p = null; G.kor(.2); log.push(['slag1', B.hp, B.g.scale.x.toFixed(2), +S.y.toFixed(2), S.dod > 0]); G.kor(.9); G.bild(); return log; });
  console.log(JSON.stringify(r)); await vila(250); 
  const r2 = await p.evaluate(() => { const G = SPEL, S = G.S, B = G.bana.boss; for (let k = 0; k < 4 && !B.klar; k++) { G.kor(.9); B.obero = 0; S.x = B.g.position.x; S.y = B.g.position.y + 1.1; S.vx = 0; S.vy = -6; S.mark = false; S.p = null; S.dod = 0; G.kor(.2); } G.kor(.9); return { hp: B.hp, klar: B.klar, syns: B.g.visible, poang: document.getElementById('kombo').textContent }; });
  console.log(JSON.stringify(r2)); await vila(250); 
  await p.evaluate(() => { const G = SPEL, S = G.S; G.flytta(G.bana.mål.x - 1.6, G.bana.mål.y - .55); G.ned.h = 1; G.kor(.6); G.ned.h = 0; G.kor(2.2); G.bild(); });
  await vila(500); 
  console.log(await p.evaluate(() => document.getElementById('medalj').innerText + ' | ' + document.getElementById('slut').className));
};
