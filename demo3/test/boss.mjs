import path from 'path'; import { pathToFileURL } from 'url'; import { mkdir } from 'fs/promises';
// Regression: the boss test must open demo3/index.html from its test working directory.
export default async ({ p, vila }) => {
  await mkdir('artifacts', { recursive: true });
  const url = pathToFileURL(path.resolve('../index.html')).href;
  await p.goto(url + '#drom'); await p.reload(); await p.waitForFunction('window.SPEL', null, { timeout: 60000 }); await vila(900);
  await p.evaluate(() => { const G = SPEL, S = G.S; if (!G.bana?.boss || typeof G.kor !== 'function' || typeof G.flytta !== 'function') throw new Error('Fel SPEL-API i byggd index.html: ' + JSON.stringify({ flytta: typeof G.flytta, kor: typeof G.kor, boss: !!G.bana?.boss, keys: Object.keys(G).slice(-20) })); G.hand = true; G.borja(); G.flytta(132); G.ned.h = 1; G.kor(.9); G.ned.h = 0; G.kor(.25); G.bild(); });
  await vila(300);
  const awake = await p.evaluate(() => {
    const G = SPEL, B = G.bana.boss;
    G.igen(); G.flytta(132);
    for (let i = 0; i < 120; i++) { G.kor(1 / 60); if (B.vaken) { B.attack.timer = 99; return true; } }
    return false;
  });
  if (!awake) throw new Error('Bossen vaknade inte i testläget');
  await p.screenshot({ path: 'artifacts/boss-vaken.png' });
  const charging = await p.evaluate(() => {
    const G = SPEL, B = G.bana.boss;
    G.igen(); G.flytta(132); G.kor(.05);
    for (let i = 0; i < 240; i++) { G.kor(1 / 60); if (B.sikte.visible) return { visible: true, opacity: B.sikte.material.opacity, width: B.sikte.scale.x, depthTest: B.sikte.material.depthTest }; }
    return { visible: false };
  });
  console.log('bosstelegraf', JSON.stringify(charging));
  if (!charging.visible || charging.opacity < .2 || charging.depthTest !== false) throw new Error('Bossens attackvarning är inte tydlig nog');
  await p.screenshot({ path: 'artifacts/boss-siktlinje.png' });
  const attack = await p.evaluate(() => {
    const G = SPEL, B = G.bana.boss; let telegraf = false, siktlinjeBortaVidSkott = false;
    for (let i = 0; i < 45; i++) { G.kor(.1); telegraf ||= !!B.sikte?.visible; if (B.attack?.aktiv) siktlinjeBortaVidSkott = !B.sikte?.visible; }
    return { vaken: B.vaken, skott: B.attack?.skjutna ?? 0, laddar: B.attack?.laddar ?? 0, telegraf, siktlinjeBortaVidSkott };
  });
  console.log('bossattack', JSON.stringify(attack));
  if (!attack.vaken || attack.skott < 1) throw new Error('Drömmätaren avfyrade ingen skuggkula under testet');
  if (!attack.telegraf || !attack.siktlinjeBortaVidSkott) throw new Error('Bossens siktlinje visades inte under laddning eller låg kvar efter skottet');
  const dodge = await p.evaluate(() => {
    const G = SPEL, S = G.S, B = G.bana.boss;
    G.igen(); G.flytta(132); G.kor(.05);
    let frames = 0;
    while (!B.attack.aktiv && frames < 240) { G.kor(1 / 60); frames++; }
    if (!B.attack.aktiv) return { fired: false, frames, hp: B.hp };
    const hp = B.hp;
    G.flytta(118); S.vx = 0; S.vy = 0; S.mark = true; S.p = null; S.dod = 0;
    G.kor(.8);
    return { fired: true, frames, hpBefore: hp, hpAfter: B.hp, x: +S.x.toFixed(2), vx: +S.vx.toFixed(2), vy: +S.vy.toFixed(2) };
  });
  console.log('projektilundviken', JSON.stringify(dodge));
  if (!dodge.fired || dodge.hpAfter !== dodge.hpBefore || Math.abs(dodge.vx) > .5 || Math.abs(dodge.vy) > .5) throw new Error('Spelaren kunde inte undvika en avfyrad skuggkula');

  const stagger = await p.evaluate(() => {
    const G = SPEL, B = G.bana.boss;
    G.igen(); G.flytta(132); G.kor(.05);
    let frames = 0;
    while (!B.attack.aktiv && frames < 240) { G.kor(1 / 60); frames++; }
    if (!B.attack.aktiv) return { fired: false, frames };
    B.traff();
    const immediately = { hp: B.hp, invuln: B.obero, active: B.attack.aktiv, projectile: B.projektil.visible, aim: B.sikte.visible, ring: B.träffRing?.visible, ringOpacity: B.träffRing?.material.opacity, ringRadius: B.träffRing?.geometry.parameters.radius, ringDepthTest: B.träffRing?.material.depthTest };
    G.bild();
    return { fired: true, frames, immediately };
  });
  await p.screenshot({ path: 'artifacts/boss-traff.png' });
  const recovery = await p.evaluate(() => {
    const G = SPEL, B = G.bana.boss;
    G.kor(.45);
    return { active: B.attack.aktiv, projectile: B.projektil.visible, invuln: B.obero, timer: B.attack.timer, ringVisible: B.träffRing.visible, ringOpacity: B.träffRing.material.opacity };
  });
  console.log('bossstagger', JSON.stringify({ ...stagger, recovery }));
  if (!stagger.fired || stagger.immediately.ring !== true || stagger.immediately.ringOpacity < .8 || stagger.immediately.ringDepthTest !== false || stagger.immediately.hp !== 2 || stagger.immediately.invuln <= 0 || stagger.immediately.active || stagger.immediately.projectile || stagger.immediately.aim || recovery.active || recovery.projectile || recovery.invuln <= 0 || recovery.timer < .85 || recovery.ringVisible || recovery.ringOpacity > .02) throw new Error('Bossens attack avbröts inte eller träffresponsen återställdes inte korrekt');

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
  const hudEfterTraff = await p.evaluate(() => ({ synlig: document.getElementById('boss-hud').classList.contains('visa'), hp: document.getElementById('boss-hud').getAttribute('aria-valuenow'), pippar: [...document.querySelectorAll('#boss-liv i')].filter(e => !e.classList.contains('tom')).length }));
  console.log('bosshud_efter_traff', JSON.stringify(hudEfterTraff));
  if (!hudEfterTraff.synlig || hudEfterTraff.hp !== '2' || hudEfterTraff.pippar !== 2) throw new Error('Bossens livmätare visade inte två återstående träffar');
  const r2 = await p.evaluate(() => { const G = SPEL, S = G.S, B = G.bana.boss; for (let k = 0; k < 4 && !B.klar; k++) { G.kor(.9); B.obero = 0; S.x = B.g.position.x; S.y = B.g.position.y + 1.1; S.vx = 0; S.vy = -6; S.mark = false; S.p = null; S.dod = 0; G.kor(.2); } G.kor(.9); return { hp: B.hp, klar: B.klar, syns: B.g.visible, poang: document.getElementById('kombo').textContent }; });
  console.log(JSON.stringify(r2));
  const hudEfterBoss = await p.evaluate(() => ({ synlig: document.getElementById('boss-hud').classList.contains('visa'), hp: document.getElementById('boss-hud').getAttribute('aria-valuenow'), namn: document.getElementById('boss-namn').textContent, tomma: [...document.querySelectorAll('#boss-liv i')].filter(e => e.classList.contains('tom')).length }));
  console.log('bosshud_besegrad', JSON.stringify(hudEfterBoss));
  if (!r2.klar || !hudEfterBoss.synlig || hudEfterBoss.hp !== '0' || hudEfterBoss.namn !== 'BOSSEN BESEGRAD' || hudEfterBoss.tomma !== 3) throw new Error('Bossens livmätare visade inte besegrad status');
  await vila(250);
  await p.evaluate(() => { const G = SPEL, S = G.S; G.flytta(G.bana.mål.x - 1.6, G.bana.mål.y - .55); G.ned.h = 1; G.kor(.6); G.ned.h = 0; G.kor(2.2); G.bild(); });
  await vila(500); 
  console.log(await p.evaluate(() => document.getElementById('medalj').innerText + ' | ' + document.getElementById('slut').className));
};
