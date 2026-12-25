// Det stora ögonblicket: går det igång när man springer in i knappen, byggs allt upp, når man målet efteråt och börjar det om?   node test/kor.mjs stund glass
export default async ({ p }) => {
  await p.waitForFunction('window.SPEL && SPEL.S', null, { timeout: 90000 });
  const r = await p.evaluate(() => { const G = SPEL, S = G.S; G.hand = true; if (G.lage !== 'spel') G.borja(); G.igen(); S.styr = null; const U = G.bana.stund; G.flytta(U.X - 2.2); G.ned.h = 1; let T = 0; G.kor(30, () => { T += 1 / 60; if (U.slag >= U.SISTA && S.mark && Math.abs(S.vx) < .5 && S.sedanTryck > .5) { S.markhopp = 0; S.tryck(); } G.energi.alma = G.energi.luna = 100; if (U.slag < U.SISTA && S.x > U.X + 5) G.ned.h = 0; else G.ned.h = 1; return G.lage === 'spel'; }); G.ned.h = 0; const ut = { pa: U.pa, slag: U.slag, av: U.SISTA, bitar: U.L.filter(o => o.g.visible).length, alla: U.L.length, lage: G.lage, T: +T.toFixed(1) }; G.kor(1); G.igen(); ut.om = U.pa === 0 && U.L.every(o => !o.g.visible); return ut; });
  const rad = JSON.stringify(r); if (r.slag < r.av || r.bitar < r.alla || r.lage !== 'klar' || !r.om) throw new Error(rad); return rad;
};
