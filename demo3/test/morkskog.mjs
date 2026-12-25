// Mörkskogen: går den att klara med och utan perfekta studsar, hinner djuret aldrig ta den som springer, och blir det en kattunge?   node test/kor.mjs morkskog morkskogen
export default async ({ p }) => {
  await p.waitForFunction('window.SPEL && SPEL.S', null, { timeout: 90000 });
  const r = await p.evaluate(() => { const G = SPEL, S = G.S; G.hand = true; const spela = perfekt => { if (G.lage !== 'spel') G.borja(); G.igen(); S.styr = null; let T = 0, kombo = 0, skador = 0, nara = 99, fast = null, vatten = 0, uv = 0, djur = 0; const sist = [0, 0], J = G.bana.SK, var_ = [], vx = []; G.ned.h = 1;
    G.kor(240, () => { T += 1 / 60; if (Math.min(G.energi.alma, G.energi.luna) < 100) { skador++; var_.push(+S.x.toFixed(0)); } G.energi.alma = G.energi.luna = 100; kombo = Math.max(kombo, S.kedja); djur = Math.max(djur, J.pa); if (J.pa === 1 && S.x > 200) nara = Math.min(nara, S.x - J.x); if (S.y < -.9) { if (!uv) { vatten++; vx.push(+S.x.toFixed(0)); } uv = 1; } else uv = 0; if (S.hall && S.sedanTryck > .5) S.slapp();
      const m = G.bana.mark(S.x), stock = [206, 215.5, 224, 233.5, 242, 250].some(x => x - S.x > .6 && x - S.x < 1.9);
      if (perfekt && !S.mark && S.vy < 0) { for (const q of G.bana.plattor) if (q.studs && q.y > -1 && S.x > q.x0 - .4 && S.x < q.x1 + .4) { const d = S.y - q.yAt(S.x); if (d > 0 && d < -S.vy * .07) { if (S.hall) S.slapp(); if (S.sedanTryck > .3) S.tryck(); } } }
      else if (S.mark && (stock || (S.p ? S.x > S.p.x1 - .6 : G.bana.mark(S.x + .8) < -1))) { S.markhopp = 0; if (S.sedanTryck > .3) S.tryck(); }
      if (S.x > sist[0] + .5) { sist[0] = S.x; sist[1] = T; } if (T - sist[1] > 12) { fast = [+S.x.toFixed(1), +S.y.toFixed(1)]; return false; } if (G.lage === 'klar') return false; }); G.ned.h = 0; S.slapp(); return { perfekt, x: +S.x.toFixed(1), T: +T.toFixed(1), kombo, skador: var_.join(' '), nara: +nara.toFixed(1), vatten: vx.join(" "), djur, lage: G.lage, fast }; }; return [spela(true), spela(false)]; });
  const rad = r.map(q => JSON.stringify(q)).join('\n'); if (r.some(q => q.lage !== 'klar' || q.djur < 4) || r[0].kombo < 8 || r[0].skador) throw new Error('\n' + rad); return rad;
};
