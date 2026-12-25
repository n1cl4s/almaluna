// Fotbollsplanen: går matchen att vinna, räddar målvakten, funkar passningen, nicken och grinden i målet?   node test/kor.mjs planen planen
export default async ({ p }) => {
  await p.waitForFunction('window.SPEL && SPEL.S', null, { timeout: 90000 });
  const r = await p.evaluate(() => { const G = SPEL, S = G.S; G.hand = true; const spela = satt => { if (G.lage !== 'spel') G.borja(); G.igen(); S.styr = null; const U = G.bana, M = U.M, b = U.b, MV = U.MV; let T = 0, slapp = 0, pass = 0, fel = '', mal = 0, vem = S.vem, byten = 0, langst = 0; const nar = [];
    G.kor(150, () => { T += 1 / 60; if (S.vem !== vem) { vem = S.vem; byten++; } if (M.n > mal) { mal = M.n; nar.push(+T.toFixed(1) + (b.typ ? ' ' + b.typ : '')); } if (![S.x, S.y, b.x, b.y].every(Number.isFinite)) { fel = 'NaN'; return false; } langst = Math.max(langst, Math.abs(b.x - S.x)); if (slapp > 0 && (slapp -= 1 / 60) <= 0) S.slapp();
      if (M.fas !== 'spel') { G.ned.h = 1; return G.lage !== 'klar'; } const upp = MV.y > .5, F = [U.F1, U.F2].slice(0, M.n).filter(f => f.x > S.x - .3 && f.x - S.x < 9);
      if (b.ag) { G.ned.h = 1; if (satt === 'hamra') { if (S.sedanTryck > .5) { S.tryck(); slapp = .05; } return true; } if (F.length && F[0].x - S.x < 3.6 && !pass) { if (satt === 'passa') { G.byt?.(); pass = 1; return true; } } if (S.x > 43 || F.length && F[0].x - S.x < 5) { const lag = M.n === 0 || upp; if (F.length) { if (satt !== 'passa' && MV.y < .15) { S.tryck(); slapp = .4; } } else if (lag && MV.y > .75 || M.n === 0) { S.tryck(); slapp = .04; } else if (MV.y < .05) { S.tryck(); slapp = .4; } } }
      else { pass = 0; const d = b.x - S.x; G.ned.h = Math.abs(d) < .3 ? 0 : Math.sign(d); } return true; }); G.ned.h = 0; S.slapp(); return { satt, T: +T.toFixed(1), n: M.n, nar: nar.join(' | '), skott: M.skott, byten, lage: G.lage, x: +S.x.toFixed(1), fel }; };
    const ut = [spela('skjuta'), spela('passa'), spela('hamra')];
    // nicken: en hög boll framför en som hoppar
    { G.igen(); G.flytta(30); G.kor(1.6); const b = G.bana.b, M = G.bana.M; M.n = 1; Object.assign(b, { ag: 0, fri: 0, x: S.x + 1.6, y: 3.0, vx: 0, vy: -1 }); S.tryck(); G.ned.h = 1; let nick = 0; G.kor(1.2, () => { if (b.typ === 'nick') nick = 1; }); G.ned.h = 0; S.slapp(); ut.push({ nick }); } return ut; });
  const rad = r.map(q => JSON.stringify(q)).join('\n'); if (r.slice(0, 3).some(q => q.lage !== 'klar' || q.fel) || !r[1].byten || !r[3].nick) throw new Error('\n' + rad); return rad;
};
