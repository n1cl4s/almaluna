// Lösgodisdalen: landar perfekta studsar på taktslagen, går banan att klara med dem, och går den att klara utan?   node test/kor.mjs godistakt godis
export default async ({ p }) => {
  await p.waitForFunction('window.SPEL && SPEL.S', null, { timeout: 90000 });
  const r = await p.evaluate(() => {
    const G = SPEL, S = G.S; G.hand = true; if (G.lage !== 'spel') G.borja(); const spela = (perfekt, a, b, sek) => { const L = G.bana.logg; L.length = 0; G.S.sistNod = null; G.flytta(a); G.ned.h = 1; let miss = 0, hogst = 0, slut = 0;
      G.kor(sek, () => { G.energi.alma = G.energi.luna = 100; const y = S.vy; if (perfekt && !S.mark && y < 0 && !S.styr) { for (const q of G.bana.plattor) if (q.studs && S.x > q.x0 - .4 && S.x < q.x1 + .4) { const d = S.y - q.y0; if (d > 0 && d < -y * .07) { if (S.hall) S.slapp(); if (S.sedanTryck > .3) S.tryck(); } } } else if (S.mark && G.bana.studsvag.some(n => n.x - S.x > 2 && n.x - S.x < 4.6)) { S.markhopp = 0; /* provet gäller takten, inte hopplogiken */ if (S.sedanTryck > .3) S.tryck(); } hogst = Math.max(hogst, S.kedja); slut = S.x; if (S.x > b) return false; }); G.ned.h = 0; S.slapp();
      const av = L.filter(q => q[2] > 0).slice(1).map(([x, pos]) => ({ x, fel: Math.round((pos - Math.round(pos)) * 60 / 136 * 1000) })); return { slut: +slut.toFixed(1), kombo: hogst, studsar: L.length, av }; };
    return { A: spela(true, 12, 97, 30), C: spela(true, 182, 250, 30), D: spela(true, 252, 299, 25), utanA: spela(false, 12, 97, 40), utanD: spela(false, 252, 299, 40) };
  });
  const rad = Object.entries(r).map(([k, v]) => `${k}: kom till x ${v.slut}, kombo ${v.kombo}, ${v.studsar} studsar, ifrån taktslaget (ms): ${v.av.map(q => q.fel).join(' ')}`), alla = [...r.A.av, ...r.C.av, ...r.D.av], nara = alla.filter(q => Math.abs(q.fel + 20) <= 60).length;
  if (r.A.slut < 97 || r.C.slut < 250 || r.D.slut < 297 || r.utanA.slut < 97 || r.utanD.slut < 297) throw new Error('banan gick inte att klara\n' + rad.join('\n')); if (nara < alla.length * .8) throw new Error(`bara ${nara} av ${alla.length} studsar i takt\n` + rad.join('\n')); return rad.join('\n') + `\n${nara} av ${alla.length} perfekta studsar landade i takt`;
};
