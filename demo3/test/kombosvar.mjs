// Hur långa kombos får spelare med olika tajming? Roboten trycker med slumpat fel (s = spridning i sekunder) runt nedslaget.   node test/kor.mjs kombosvar godis|choklad|morkskogen
export default async ({ p }) => {
  await p.waitForFunction('window.SPEL && SPEL.S', null, { timeout: 90000 });
  const r = await p.evaluate(() => { const G = SPEL, S = G.S, ut = {}; G.hand = true; if (G.lage !== 'spel') G.borja(); let fro = 7; const rnd = () => (fro = (fro * 16807) % 2147483647) / 2147483647, norm = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2832 * rnd());
    for (const [namn, s, varv] of [['nyborjare', .095, 3], ['vanlig', .055, 3], ['duktig', .030, 3], ['perfekt', 0, 1], ['mastare', .02, 2]]) { const K = []; let langst = 0, fall = 0, tid = 0; for (let v = 0; v < varv; v++) { G.igen(); S.styr = null; let plan = null, topp = 0, sx = 0, st = 0, T = 0, nere = 0, korta = 0;
      G.kor(+(location.search.match(/sek=(\d+)/)?.[1] || 85), () => { T += 1 / 60; const B = G.bana; G.energi.alma = G.energi.luna = 100; G.ned.h = 1; if (S.topp > topp) topp = S.topp; else if (S.topp < topp && S.topp === 0) { if (topp > 1) K.push(topp); topp = 0; } if (S.y < -.9) { if (!nere) fall++; nere = 1; } else nere = 0; if (S.x > sx + .5) { sx = S.x; st = T; } if (T - st > 9 || G.lage === 'klar') return false; langst = Math.max(langst, S.x); 
        const tryck = () => { if (S.hall) S.slapp(); S.tryck(); }; if (S.styr) { if (S.hall && S.sedanTryck > .2) S.slapp(); if (S.mark && S.sedanTryck > .7) tryck(); return; }
        if (namn === 'mastare' && !S.mark && !S.kastad && S.sikte?.perfekt && S.sikte.u > .3 && S.vy < 1 && S.vy > -4 && S.y > .8) G.byt();
        if (!S.mark && S.vy < 0) { let q = null; for (const w of B.plattor) if (w.studs && S.x > w.x0 - .5 && S.x < w.x1 + .5 && S.y >= w.yAt(S.x) - .05 && (!q || w.yAt(S.x) > q.yAt(S.x))) q = w; if (q) { const kvar = (S.y - q.yAt(S.x)) / -S.vy; if (kvar < .4 && !plan) plan = { d: s * norm() }; if (plan && !plan.klar && plan.d <= 0 && kvar <= -plan.d + .004) { plan.klar = 1; tryck(); } } }
        else if (S.vy > 0 && plan) { if (!plan.klar && S.sedanStuds < 1 && S.sedanStuds >= plan.d) { plan.klar = 1; tryck(); } if (plan.klar && S.vy > 2 || S.sedanStuds > .4) plan = null; }
        if (S.mark) { plan = null; const kant = S.p ? S.x > S.p.x1 - .6 : B.mark(S.x + .8) < S.y - .6; if (kant && S.sedanTryck > .25) tryck(); } }); if (topp > 1) K.push(topp); tid += T; }
      K.sort((a, b) => a - b); const q = u => K[Math.min(K.length - 1, Math.floor(u * K.length))] ?? 0; ut[namn] = `kombos ${K.length}, vanligast ${q(.5)}, bra ${q(.9)}, längst ${K.at(-1) ?? 0}, fall ${fall}, kom till ${langst.toFixed(0)}`; } G.ned.h = 0; return ut; });
  return JSON.stringify(r, null, 1);
};
