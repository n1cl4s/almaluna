// Slumpspelare som går igenom alla banor och letar krascher, trasiga shaders och spelare som hamnar i ingenting.
// TID=600000 node test/foto.mjs index.html test/robot.mjs        (BANA=skolgard,lysskog för bara några)
// Den bevisar inte att varje del går att klara. "kom inte framåt" är en ledtråd att titta på, inte ett fel.
import fs from 'fs';
// samma banor som spelet visar, lästa ur källan
const KALLA = fs.readFileSync(new URL('../src/banor.js', import.meta.url), 'utf8'), GOMDA = KALLA.match(/const GOMDA = \[(.*?)\]/)[1], ALLA = [...KALLA.matchAll(/\{ id: '([a-z]+)'/g)].map(m => m[1]).filter(id => !GOMDA.includes(`'${id}'`));

export default async ({ p }) => {
  const fel = [], toner = new Set(); let var_ = '';
  p.on('pageerror', e => fel.push(`${var_}: ${e.message.slice(0, 300)}`));
  p.on('console', m => { const t = m.text(); if (/outside nominal range/.test(t)) toner.add(var_.split(' ')[0]); else if (m.type() === 'error' && !/12af|X3595/.test(t)) fel.push(`${var_}: ${t.slice(0, 300)}`); });
  const url = p.url().split('#')[0];
  const ladda = async id => { var_ = id; await p.goto('about:blank').catch(() => p.waitForTimeout(1500).then(() => p.goto('about:blank'))); /* spelet kan just ha gått till kartan av sig självt */ await p.goto(url + '#' + id, { timeout: 90000 }); await p.waitForFunction('window.SPEL && window.SPEL.S', null, { timeout: 90000 }); await p.evaluate(() => SPEL.borja()); await p.waitForTimeout(500); };
  await ladda('skolgard');
  const banor = process.env.BANA?.split(',') || ALLA;
  for (const id of banor) {
    await ladda(id);
    const [start, mal] = await p.evaluate(() => { const b = SPEL.bana; return [SPEL.S.x, [(b.klocka || b.mål)?.x, b.slut, b.maxK, b.maxX].find(v => v < 5000) ?? 600]; }); // en bana utan mållinje har ett jättelångt värde
    const stopp = [];
    for (let i = 0; i < 8; i++) {
      const x = start + (mal - start) * i / 8; var_ = `${id} vid x ${x.toFixed(0)}`;
      // spelar 8 sekunder spelad tid: springer åt höger och hoppar slumpmässigt
      const r = await p.evaluate(([x, fro]) => {
        const G = SPEL, tangent = (typ, key) => dispatchEvent(new KeyboardEvent(typ, { key, bubbles: true })); let sd = fro, hall = 0, langst = x, nan = false;
        const slump = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
        G.hand = true; G.flytta(x); tangent('keydown', 'ArrowRight');
        G.kor(8, () => { if (hall > 0) { if (--hall === 0) tangent('keyup', ' '); } else if (slump() < .06) { tangent('keydown', ' '); hall = 4 + (slump() * 30 | 0); } if (!Number.isFinite(G.S.x + G.S.y)) { nan = true; return false; } langst = Math.max(langst, G.S.x); });
        tangent('keyup', ' '); tangent('keyup', 'ArrowRight'); G.hand = false; return { nan, fram: langst - x };
      }, [x, 7 + i]);
      await p.waitForTimeout(700); // riktig tid, så att figurer, bild och ljud också körs
      if (r.nan) fel.push(`${var_}: spelarens läge blev NaN`);
      if (r.fram < 3) stopp.push(x.toFixed(0));
    }
    console.log(id.padEnd(14), stopp.length ? `kom inte framåt vid x ${stopp.join(', ')}` : 'ok');
  }
  if (toner.size) console.log('VARNING toner utanför hörbart område på:', [...toner].join(', '));
  if (fel.length) throw new Error(`${fel.length} fel:\n${[...new Set(fel)].slice(0, 12).join('\n')}`);
  console.log('inga krascher');
};
