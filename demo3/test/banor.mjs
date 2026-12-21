// node test/foto.mjs index.html test/banor.mjs  – går igenom äventyrsbanorna: fel, siffror, en snabbritt och bilder
import path from 'path'; import { pathToFileURL } from 'url';
export default async ({ p, snap, vila }) => {
  const url = pathToFileURL(path.resolve('index.html')).href;
  for (const id of (process.env.IDS ? process.env.IDS.split(',') : ['djungel', 'pirat', 'sno', 'oken', 'klock', 'xzone', 'drom'])) {
    await p.goto(url + '#' + id); await p.reload();
    await p.waitForFunction('window.SPEL', null, { timeout: 60000 }); await vila(1200);
    await snap('b_' + id + '_start');
    const info = await p.evaluate(() => { const G = SPEL, b = G.bana; return { id: G.BAN.id, stjarnor: b.stjarnor.length, applen: b.applen.length, bokst: b.bokst.map(q => q.c).join(''), hot: (b.hot || []).length, plattor: b.plattor.length, mål: b.mål && +b.mål.x.toFixed(1), katt: (b.kattPos || []).length, ord: document.getElementById('ord').textContent }; });
    console.log(JSON.stringify(info));
    // snabbritt: håll höger och hoppa med jämna mellanrum, rapportera hur långt och hur många stjärnor
    const ritt = await p.evaluate(() => { const G = SPEL, S = G.S; G.hand = true; G.borja(); let maxX = 0, hopp = 0; G.kor(14, (t) => { G.ned.h = 1; if (Math.floor(t * 60) % 38 === 0 && S.kant > 0 && S.buf <= 0) S.tryck(); if (t % 0.5 < 1 / 60 && S.hall) S.slapp(); maxX = Math.max(maxX, S.x); }); G.ned.h = 0; return { maxX: +maxX.toFixed(1), antal: G.antal, dod: S.dod > 0, y: +S.y.toFixed(2) }; });
    console.log(' ritt', JSON.stringify(ritt));
    // målet: ställ spelaren strax före porten och gå in
    const klar = await p.evaluate(() => { const G = SPEL, S = G.S; S.dod = 0; G.ned.h = 0; if (G.bana.boss) { const B = G.bana.boss; for (let k = 0; k < 3 && !B.klar; k++) { B.obero = 0; S.x = B.g.position.x; S.y = B.g.position.y + 1.1; S.vx = 0; S.vy = -6; S.mark = false; S.p = null; S.dod = 0; G.kor(.15); } } G.flytta(G.bana.mål.x - 1.6, G.bana.mål.y - .55); G.kor(.6, () => { G.ned.h = 1; }); G.ned.h = 0; G.kor(.05); return { lage: G.lage, rubrik: document.querySelector('#slut h1').textContent }; });
    console.log(' mål', JSON.stringify(klar));
    await vila(600); await snap('b_' + id + '_mål');
    for (const [n, x] of [['mitt', 0.34], ['två', 0.62], ['slut', 0.86]]) {
      await p.goto(url + '#' + id); await p.reload(); await p.waitForFunction('window.SPEL', null, { timeout: 60000 });
      await p.evaluate((x) => { const G = SPEL, b = G.bana; G.hand = true; G.borja(); const X = b.mål.x * x + 6; G.flytta(X); G.ned.h = 1; G.kor(1.1); G.ned.h = 0; G.kor(.1); G.bild(); }, x);
      await vila(300); await snap('b_' + id + '_' + n);
    }
  }
};
