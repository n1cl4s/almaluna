// Almas segergest: två peace-tecken vid målet.   node test/kor.mjs fred lysskog     Bilder: /tmp/w/fred-*.png
export default async ({ p }) => { await p.waitForFunction('window.SPEL&&SPEL.S', null, { timeout: 90000 }); await p.setViewportSize({ width: 844, height: 390 }); const fel = [], ut = [];
  for (const vem of ['alma', 'luna']) {
    await p.evaluate(vem => { const G = SPEL; G.hand = true; if (G.lage !== 'spel') G.borja(); else G.igen(); G.kor(.5); if (G.S.vem !== vem) G.byt(true); const K = G.bana.klocka || G.bana.mål; G.flytta(K.x - 1.5); G.kor(.8); if (G.bana.boss) G.bana.boss.klar = true; const y = G.S.y; G.S.x = K.x; G.S.y = Math.max(y, K.y - 1.7); G.S.mark = false; for (let i = 0; i < 60 && G.lage === 'spel'; i++) G.kor(1 / 60); }, vem);
    for (const [n, tid] of [['tidigt', .45], ['mitt', .9], ['sent', 1.1], ['dans', 1.2]]) { const r = await p.evaluate(t => { const G = SPEL; G.kor(t); G.bild(); return [G.lage, +G.FL.alma.fr.toFixed(2), G.SY.av.alma.akt]; }, tid); ut.push(`${vem} ${n} ${r}`); await p.screenshot({ path: `/tmp/w/fred-${vem}-${n}.png` });
      if (n === 'mitt') { if (r[1] < .9) fel.push(`${vem}: inget tecken`); await p.evaluate(() => { const G = SPEL, f = G.FL.alma, c = G.cam, h = f.bones[f.B.head].matrixWorld.elements; c.position.set(h[12] + .2, h[13], h[14] + 2.1); c.lookAt(h[12], h[13] - .05, h[14]); c.updateMatrixWorld(); G.bild(); }); await p.screenshot({ path: `/tmp/w/fred-${vem}-nara.png` }); }
      if (n === 'dans' && r[1] > .1) fel.push(`${vem}: tecknet sitter kvar`); }
    await p.evaluate(() => SPEL.igen()); }
  if (fel.length) throw new Error(ut.join('\n') + '\n' + fel.join(', ')); return ut.join('\n'); };
