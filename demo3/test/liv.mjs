// Hundra samlade ger ett nytt liv, och det finns bara två glaslådor per bana.   node test/kor.mjs liv lysskog
const lika = (a, b, vad) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${vad}: fick ${JSON.stringify(a)}, väntade ${JSON.stringify(b)}`); };
export default async ({ p }) => {
  await p.waitForFunction('window.SPEL && SPEL.S', null, { timeout: 90000 });
  const r = await p.evaluate(() => { const G = SPEL, S = G.S, r = {}; G.hand = true; if (G.lage !== 'spel') G.borja(); G.igen(); const E = G.energi, n0 = +document.getElementById('ant').textContent, ta = k => { let n = 0; for (const [x, y] of G.bana.stjarnor) { if (n >= k) break; if (x < S.x + 1) continue; G.flytta(x, y - .4); const f = document.getElementById('ant').textContent; G.kor(.05); E.alma = Math.max(E.alma, 100); if (document.getElementById('ant').textContent !== f) n++; } return n; };
    r.fran = n0; ta(20); r.syns = +document.getElementById('ant').textContent > n0; G.igen(); r.om = +document.getElementById('ant').textContent; return r; });
  lika([r.syns, r.om], [true, r.fran], 'räknaren syns, och börjar man om gäller det gamla');
  const s = await p.evaluate(() => { const G = SPEL, S = G.S, E = G.energi, ut = { lador: 0, var_: [] }; G.igen(); const doda = () => { const v = S.vem; E.hjartan[v] = 0; E[v] = 0; G.tappa(0); G.kor(5, () => { const q = v === 'alma' ? 'luna' : 'alma'; E[q] = Math.max(E[q], 100); return !G.borta[v]; }); return v; };
    G.flytta(60); const v = doda(); ut.borta = G.borta[v]; let pa = G.LADA.pa; if (pa) { ut.lador++; ut.var_.push(+G.LADA.x.toFixed(0)); } let fore = pa; for (let x = 61; x < 400; x += 2) { G.flytta(x); G.kor(.05); E[S.vem] = 100; if (G.LADA.pa && !fore) { ut.lador++; ut.var_.push(+G.LADA.x.toFixed(0)); } fore = G.LADA.pa; } ut.kvar = G.LADA.pa; ut.ensam = G.borta[v]; ut.ikon = document.getElementById('pb-' + v).classList.contains('utan');
    // hundra samlade hämtar tillbaka henne
    let n = 0; for (const s of G.STJ) s.tagen = 0; for (const [x, y] of G.bana.stjarnor) { G.flytta(x, y - .4); G.kor(.05); E[S.vem] = 100; n++; if (!G.borta[v]) break; } ut.ater = !G.borta[v]; ut.ant = +document.getElementById('ant').textContent; ut.hj = E.hjartan[v]; return ut; });
  if (!(s.borta && s.lador === 2 && !s.kvar && s.ensam && s.ikon && s.ater && s.hj >= 1)) throw new Error('glaslådorna: ' + JSON.stringify(s)); return JSON.stringify({ ...r, ...s });
};
