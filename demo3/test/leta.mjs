// Letar lösa trådar på en bana: går igenom den bit för bit med en provspelare som springer, hoppar och svävar, och skriver var något ser fel ut.
//   hack   farten växlar fram och tillbaka från bild till bild (figurer och kamera)     hopp   en figur flyttas ett stycke på en enda bild
//   bild   den man styr är utanför bilden     mark   systern står under marken eller i luften     node test/kor.mjs leta skolgard
export default async ({ p }) => {
  await p.waitForFunction('window.SPEL&&SPEL.S', null, { timeout: 90000 });
  return p.evaluate(() => {
    const G = SPEL, S = G.S, FEL = {}, N = {}; let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; G.hand = true; if (G.lage !== 'spel') G.borja(); G.igen(); const slut = G.bana.slut || G.bana.mål?.x || 300, B = G.bana.boss; if (B) B.klar = true;
    const lage = () => ['mark', 'glid', 'hang', 'vagn', 'kanon', 'skate', 'simma', 'fangad', 'fast', 'flyT', 'styrd', 'sikte', 'rutsch', 'kryp'].filter(k => S[k]).join('+') + ` fart ${S.vx.toFixed(0)},${S.vy.toFixed(0)} y${S.y.toFixed(0)}`;
    const SP = [], V3 = G.cam.position.clone(), fel = (typ, x, v) => { N[typ] = (N[typ] || 0) + 1; const k = Math.round(x / 10) * 10, L = FEL[typ] ||= {}; const q = L[k] ||= [0, 0]; q[0]++; if (v > q[1]) { q[1] = +v.toFixed(1); q[2] = lage(); } };
    let tid = 0; const DEL = 14; for (let d = 0; d < DEL; d++) { if (G.lage !== 'spel') break; const vem = d % 2 ? 'luna' : 'alma'; if (S.vem !== vem) G.byt(true); G.flytta(4 + (slut - 14) * d / DEL); let n = 0, igen = 0; const H = { alma: [], luna: [], kamera: [] };
      G.kor(7, () => { n++; tid++; G.energi.alma = G.energi.luna = 100; G.ned.h = +(n % 260 < 215); if (S.mark && r() < .05) { S.tryck(); igen = 6 + r() * 60; } else if (!S.mark && vem === 'luna' && !S.hall && r() < .05) { S.tryck(); igen = 30 + r() * 40; } if (S.hall && --igen < 0) S.slapp();
        if (G.lage !== 'spel') return false; for (const q of ['alma', 'luna', 'kamera']) { const o = q === 'kamera' ? G.cam.position : G.FL[q].pos, L = H[q]; L.push([o.x, o.y]); if (L.length > 4) L.shift(); if (n < 45 || L.length < 4 || S.dod > 0 || G.borta[q]) { if (S.dod > 0) n = Math.min(n, 5); continue; }
          const v = [1, 2, 3].map(i => [(L[i][0] - L[i - 1][0]) * 60, (L[i][1] - L[i - 1][1]) * 60]); const vem2 = q === S.vem ? 'ledare' : q === 'kamera' ? q : 'syster'; for (const k of [0, 1]) { const a = v[1][k] - v[0][k], b = v[2][k] - v[1][k], g = q === 'kamera' ? .8 : 2.5; if (a * b < 0 && Math.min(Math.abs(a), Math.abs(b)) > g) fel('hack ' + vem2, S.x, Math.min(Math.abs(a), Math.abs(b))); } const h = Math.hypot(v[2][0], v[2][1]) / 60; if (h > .75) { fel('hopp ' + vem2, S.x, h); if (vem2 === 'syster' && SP.length < 12) SP.push([S.x.toFixed(1), ...v.map(z => z.map(w => (w / 60).toFixed(2)).join('/')), G.off?.[q]].join(' ')); } }
        if (n > 45 && !(S.dod > 0)) { V3.set(S.x, S.y + .9, 0).project(G.cam); if (Math.abs(V3.x) > 1 || Math.abs(V3.y) > 1) fel('bild', S.x, Math.max(Math.abs(V3.x), Math.abs(V3.y))); }
      }); G.ned.h = 0; S.slapp(); }
    const topp = {}; for (const t in FEL) topp[t] = Object.entries(FEL[t]).sort((a, b) => b[1][0] - a[1][0]).slice(0, 4).map(([x, [n, v, l]]) => `x${x}: ${n} st, värst ${v} (${l})`).join(' | '); return { sek: Math.round(tid / 60), antal: N, topp, sprang: SP };
  });
};
