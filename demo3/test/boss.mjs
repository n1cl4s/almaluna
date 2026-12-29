import path from 'path'; import { pathToFileURL } from 'url'; import { mkdir } from 'node:fs/promises';
// Regression: the boss test must open demo3/index.html from its test working directory.
export default async ({ p, vila }) => {
  const url = pathToFileURL(path.resolve('../index.html')).href;
  await p.goto(url + '#drom'); await p.reload(); await p.waitForFunction('window.SPEL', null, { timeout: 60000 }); await vila(900);
  await p.evaluate(() => { const G = SPEL, S = G.S; if (!G.bana?.boss || typeof G.kor !== 'function' || typeof G.flytta !== 'function') throw new Error('Fel SPEL-API i byggd index.html: ' + JSON.stringify({ flytta: typeof G.flytta, kor: typeof G.kor, boss: !!G.bana?.boss, keys: Object.keys(G).slice(-20) })); G.hand = true; G.borja(); G.flytta(132); G.ned.h = 1; G.kor(.9); G.ned.h = 0; G.kor(.25); G.bild(); });
  await vila(300);
  const volley = await p.evaluate(() => {
    const B = SPEL.bana.boss, S = SPEL.S, h = { skada() {}, P: { ring() {}, gnistor() {} } };
    B.hp = 2; B.obero = 0; B.attack.skjutna = 3; B.attack.timer = 0; B.attack.aktiv = false; B.attack.laddar = 0;
    B.steg(.01, 1, S, h); B.steg(1.1, 1.01, S, h);
    const result = { salva: B.attack.salva, antal: B.attack.skott.length, synliga: B.projektiler.filter(q => q.visible).length, vx: B.attack.skott.map(q => +q.vx.toFixed(2)), vy: B.attack.skott.map(q => +q.vy.toFixed(2)) };
    return result;
  });
  console.log('skuggsalva', JSON.stringify(volley));
  if (!volley.salva || volley.antal !== 3 || volley.synliga !== 3 || new Set(volley.vy).size < 2) throw new Error('Skuggsalvan skapade inte tre tydligt vinklade projektiler');
  await mkdir(path.resolve('artifacts'), { recursive: true });
  await p.screenshot({ path: path.resolve('artifacts/boss-shadow-volley.png'), animations: 'disabled' });
  await p.evaluate(() => {
    const B = SPEL.bana.boss;
    B.attack.aktiv = false; B.attack.laddar = 0; B.attack.salva = false; B.attack.skott.length = 0; B.projektiler.forEach(q => { q.visible = false; q.scale.setScalar(1); }); B.attack.timer = 1.35; B.attack.skjutna = 0; B.hp = 3;
    return result;
  });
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

  const heavy = await p.evaluate(() => {
    const G = SPEL, S = G.S, B = G.bana.boss;
    G.igen(); G.flytta(132); G.kor(.05);
    let frames = 0, lastShots = 0;
    while (!(B.attack.skjutna >= 2 && B.attack.laddar > 0) && frames < 900) {
      G.kor(1 / 60); frames++;
      if (B.attack.skjutna > lastShots) { lastShots = B.attack.skjutna; G.flytta(lastShots % 2 ? 118 : 132); S.vx = 0; S.vy = 0; S.mark = true; S.dod = 0; }
    }
    if (!(B.attack.skjutna >= 2 && B.attack.laddar > 0)) return { charged: false, frames, shots: B.attack.skjutna };
    G.kor(1 / 60); const warning = { heavy: B.attack.tung, color: B.sikte.material.color.getHexString(), width: B.sikte.scale.x, charge: B.attack.laddar };
    while (!B.attack.aktiv && frames < 1020) { G.kor(1 / 60); frames++; }
    return { charged: true, frames, warning, fired: B.attack.aktiv, heavy: B.attack.tung, speed: +Math.hypot(B.attack.vx, B.attack.vy).toFixed(2), scale: B.projektil.scale.x, color: B.projektil.children[0].material.color.getHexString() };
  });
  console.log('tung_skuggkula', JSON.stringify(heavy));
  if (!heavy.charged || !heavy.warning.heavy || heavy.warning.color !== 'ffe27a' || heavy.warning.width < 1.6 || heavy.warning.charge < .9 || !heavy.fired || !heavy.heavy || heavy.speed > 5.5 || heavy.speed < 5.3 || heavy.scale < 1.4 || heavy.color !== 'ffd65a') throw new Error('Bossens tunga skuggkula saknade tydlig varning eller rätt hastighet/storlek');

  const finalPhase = await p.evaluate(() => {
    const G = SPEL; G.igen(); G.flytta(132); G.kor(.05); const B = G.bana.boss;
    B.obero = 0; B.traff(); B.obero = 0; B.traff();
    G.kor(1 / 60);
    const auraOn = B.fasRing?.visible === true;
    let frames = 0;
    while (!(B.attack.laddar > 0) && frames < 120) { G.kor(1 / 60); frames++; }
    if (!(B.attack.laddar > 0)) return { entered: false, hp: B.hp, auraOn, frames };
    const charge = B.attack.laddar;
    while (!B.attack.aktiv && frames < 180) { G.kor(1 / 60); frames++; }
    return { entered: B.hp === 1 && auraOn, hp: B.hp, auraOn, charge, fired: B.attack.aktiv, speed: +Math.hypot(B.attack.vx, B.attack.vy).toFixed(2), cooldown: B.attack.timer, frames };
  });
  console.log('bossens_sista_fas', JSON.stringify(finalPhase));
  if (!finalPhase.entered || finalPhase.charge > .41 || finalPhase.charge < .34 || !finalPhase.fired || finalPhase.speed < 9.8 || finalPhase.speed > 10.2 || finalPhase.cooldown > .83) throw new Error('Bossens sista fas saknade aura eller snabbare attacktempo');

  const shadowWave = await p.evaluate(() => {
    const G = SPEL; G.igen(); G.flytta(132); G.kor(.05); const B = G.bana.boss;
    B.obero = 0; B.traff(); B.obero = 0; B.traff();
    B.attack.skjutna = 3; B.attack.timer = 0; B.attack.laddar = 0; B.attack.aktiv = false;
    let frames = 0;
    while (!(B.attack.laddar > 0) && frames < 120) { G.kor(1 / 60); frames++; }
    G.kor(1 / 60); const warning = { special: B.attack.special, color: B.sikte.material.color.getHexString(), width: B.sikte.scale.x, charge: B.attack.laddar, lineY: B.sikte.position.y };
    while (!B.attack.aktiv && frames < 180) { G.kor(1 / 60); frames++; }
    if (!B.attack.aktiv) return { fired: false, warning, frames };
    const shot = { special: B.attack.special, speed: +Math.hypot(B.attack.vx, B.attack.vy).toFixed(2), vy: B.attack.vy, y: B.projektil.position.y, color: B.projektil.children[0].material.color.getHexString() };
    const S = G.S, k = B.projektil, jumpY = G.S.y + 1.8; let safeFrames = 0;
    while (B.attack.aktiv && safeFrames < 90) {
      S.x = 132; S.y = jumpY;
      S.vx = 0; S.vy = 0; S.mark = false; S.p = null; S.dod = 0;
      G.kor(1 / 60); safeFrames++;
    }
    return { fired: true, warning, shot, avoided: Math.abs(S.vx) < .5 && S.vy > -1 && S.vy < 1, safeFrames, playerY: S.y, playerVx: S.vx, playerVy: S.vy, projectileActive: B.attack.aktiv };
  });
  console.log('bossens_skuggvag', JSON.stringify(shadowWave));
  if (!shadowWave.fired || !shadowWave.warning.special || shadowWave.warning.color !== 'ff536b' || shadowWave.warning.width < 2.2 || shadowWave.warning.charge < .7 || !shadowWave.shot.special || shadowWave.shot.speed < 8.5 || shadowWave.shot.speed > 8.7 || Math.abs(shadowWave.shot.vy) > .01 || shadowWave.shot.color !== 'ff4b62' || !shadowWave.avoided) throw new Error('Bossens låga skuggvåg saknade varning, fart eller fungerande hopp-undvikande');

  const stagger = await p.evaluate(() => {
    const G = SPEL, B = G.bana.boss;
    G.igen(); G.flytta(132); G.kor(.05);
    let frames = 0;
    while (!B.attack.aktiv && frames < 240) { G.kor(1 / 60); frames++; }
    if (!B.attack.aktiv) return { fired: false, frames };
    B.traff();
    const immediately = { hp: B.hp, invuln: B.obero, active: B.attack.aktiv, projectile: B.projektil.visible, aim: B.sikte.visible };
    const impactStart = { visible: B.impactRing.visible, scale: B.impactRing.scale.x, opacity: B.impactRing.material.opacity };
    G.kor(.12);
    const impactMid = { visible: B.impactRing.visible, scale: B.impactRing.scale.x, opacity: B.impactRing.material.opacity };
    G.kor(.33);
    const impactEnd = { visible: B.impactRing.visible, scale: B.impactRing.scale.x, opacity: B.impactRing.material.opacity };
    return { fired: true, frames, immediately, impactStart, impactMid, impactEnd, activeAfterWait: B.attack.aktiv, projectileAfterWait: B.projektil.visible, invulnAfterWait: B.obero, timerAfterWait: B.attack.timer };
  });
  console.log('bossstagger', JSON.stringify(stagger));
  if (!stagger.fired || stagger.immediately.hp !== 2 || stagger.immediately.invuln <= 0 || stagger.immediately.active || stagger.immediately.projectile || stagger.immediately.aim || !stagger.impactStart.visible || stagger.impactStart.scale >= stagger.impactMid.scale || !stagger.impactMid.visible || stagger.impactMid.opacity >= stagger.impactStart.opacity || stagger.impactEnd.visible || stagger.activeAfterWait || stagger.projectileAfterWait || stagger.invulnAfterWait <= 0 || stagger.timerAfterWait < .85) throw new Error('Bossens träffpuls eller återhämtningslucka fungerade inte');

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
  const r2 = await p.evaluate(() => {
    const G = SPEL, S = G.S, B = G.bana.boss;
    for (let k = 0; k < 4 && !B.klar; k++) { G.kor(.9); B.obero = 0; S.x = B.g.position.x; S.y = B.g.position.y + 1.1; S.vx = 0; S.vy = -6; S.mark = false; S.p = null; S.dod = 0; G.kor(.2); }
    const start = { hp: B.hp, klar: B.klar, segerKlar: B.segerKlar, syns: B.g.visible, ring: B.deathRing.visible, bits: B.g.visible && B.deathRing.visible };
    G.kor(.35);
    const mid = { syns: B.g.visible, scale: B.g.scale.x, rotation: B.g.rotation.z, ringScale: B.deathRing.scale.x, ringOpacity: B.deathRing.material.opacity };
    G.kor(1.1); G.bild();
    return { start, mid, end: { hp: B.hp, klar: B.klar, segerKlar: B.segerKlar, syns: B.g.visible, ring: B.deathRing.visible } };
  });
  console.log(JSON.stringify(r2));
  const hudEfterBoss = await p.evaluate(() => ({ synlig: document.getElementById('boss-hud').classList.contains('visa'), hp: document.getElementById('boss-hud').getAttribute('aria-valuenow'), namn: document.getElementById('boss-namn').textContent, tomma: [...document.querySelectorAll('#boss-liv i')].filter(e => e.classList.contains('tom')).length }));
  console.log('bosshud_besegrad', JSON.stringify(hudEfterBoss));
  if (!r2.start.klar || r2.start.segerKlar || !r2.start.syns || !r2.start.ring || !r2.mid.syns || r2.mid.ringScale <= .2 || r2.mid.ringOpacity >= .95 || !r2.end.klar || !r2.end.segerKlar || r2.end.syns || r2.end.ring || !hudEfterBoss.synlig || hudEfterBoss.hp !== '0' || hudEfterBoss.namn !== 'BOSSEN BESEGRAD' || hudEfterBoss.tomma !== 3) throw new Error('Bossens nederlagssekvens eller fördröjda seger-HUD fungerade inte');
  await vila(250);
  await p.evaluate(() => { const G = SPEL, S = G.S; G.flytta(G.bana.mål.x - 1.6, G.bana.mål.y - .55); G.ned.h = 1; G.kor(.6); G.ned.h = 0; G.kor(2.2); G.bild(); });
  await vila(500); 
  console.log(await p.evaluate(() => document.getElementById('medalj').innerText + ' | ' + document.getElementById('slut').className));
};
