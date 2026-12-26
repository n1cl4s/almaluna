// Systrarnas miner: kommer varje min när den ska, hos båda, utan att flimra?   node test/kor.mjs miner lysskog   och   node test/kor.mjs miner mansjo
// Bilder på ansiktena: /tmp/w/min-<namn>.png
export default async ({ p }) => {
  await p.waitForFunction('window.SPEL && SPEL.S', null, { timeout: 90000 }); await p.setViewportSize({ width: 844, height: 390 }); const ut = [], fel = [];
  await p.evaluate(() => { const G = SPEL; G.hand = true; if (G.lage !== 'spel') G.borja(); G.kor(1);
    window.MINLOGG = (sek, fn) => { const L = { alma: [], luna: [] }; let t = 0; G.kor(sek, i => { fn?.(i); G.energi.alma = G.energi.luna = 100; for (const q of ['alma', 'luna']) { const m = G.SY.av[q].min || '-', l = L[q]; if (l.at(-1)?.[0] !== m) l.push([m, 0]); l.at(-1)[1] = +(l.at(-1)[1] + 1 / 60).toFixed(2); } t++; }); return L; };
    window.NARBILD = vem => { const G = SPEL, c = G.cam, f = G.FL[vem || 'alma'], e = f.bones[f.B.head].matrixWorld.elements; f.syns(true); c.position.set(e[12] + .5, e[13] + .1, e[14] + 1.7); c.lookAt(e[12], e[13] + .05, e[14]); c.updateMatrixWorld(); G.bild(); }; });
  const id = await p.evaluate(() => SPEL.BAN.id), foto = async (n, vem) => { await p.evaluate(v => NARBILD(v), vem); await p.screenshot({ path: `/tmp/w/min-${n}.png` }); };
  const har = (L, min, vad, bada = true) => { const ok = ['alma', 'luna'][bada ? 'every' : 'some'](q => L[q].some(x => x[0] === min)); ut.push(`${ok ? 'ok ' : 'FEL'} ${vad}: ${JSON.stringify(L)}`); if (!ok) fel.push(vad); };
  await foto('lugn');
  if (id === 'lysskog') {
    // faran: stå 3 meter framför en levande fiende, och sedan med ryggen mot den
    let L = await p.evaluate(() => { const G = SPEL, f = G.bana.fi.find(q => q.typ === 'ga' && !q.dod && q.x > 20); G.flytta(f.x - 3.4); G.S.dir = 1; return MINLOGG(.45, () => { f.x = G.S.x + 3.4; }); }); har(L, 'radd', 'fara framför'); await p.evaluate(() => SPEL.kor(1/60)); await p.evaluate(() => SPEL.bild()); await p.screenshot({ path: '/tmp/w/min-spel.png' }); await foto('radd'); await foto('radd-luna', 'luna');
    L = await p.evaluate(() => { const G = SPEL, f = G.bana.fi.find(q => q.typ === 'ga' && !q.dod && q.x > 20); G.S.dir = -1; MINLOGG(1, () => { f.x = G.S.x + 3.4; G.S.dir = -1; }); return MINLOGG(.5, () => { f.x = G.S.x + 3.4; G.S.dir = -1; }); }); if (L.alma.some(x => x[0] === 'radd')) fel.push('rädd för det som är bakom'); ut.push('bakom: ' + JSON.stringify(L));
    // träffen
    L = await p.evaluate(() => { const G = SPEL; G.flytta(6); G.S.dir = 1; G.kor(1); G.S.luftT = 0; G.skada(1); const a = MINLOGG(.25); return a; }); har(L, 'ont', 'träff', false); await foto('ont'); L = await p.evaluate(() => MINLOGG(1.4)); har(L, 'radd', 'efter träffen');
    // nattglimmet
    L = await p.evaluate(() => { const G = SPEL, q = G.bana.gomda.L[0]; G.kor(1); G.flytta(q.x, q.y + .1); G.S.vy = 0; return MINLOGG(.4); }); har(L, 'oj', 'hittar nattglim'); await p.evaluate(() => { SPEL.bana.gomda.L[0].g.visible = false; }); await foto('oj'); L = await p.evaluate(() => MINLOGG(1.3)); har(L, 'glad', 'glad efter fyndet');
    // vågen
    L = await p.evaluate(() => { const G = SPEL; G.flytta(594); G.ned.h = 1; const L = MINLOGG(6, () => { if (G.S.mark && G.S.sedanTryck > .5) G.S.tryck(); }); G.ned.h = 0; return L; }); har(L, 'fokus', 'jagad av vågen'); await foto('fokus');
  } else if (id === 'mansjo') { const L = await p.evaluate(() => { const G = SPEL; G.flytta(439, -8); G.S.mark = false; G.ned.h = 1; const L = MINLOGG(6); G.ned.h = 0; return L; }); har(L, 'fokus', 'jagad av ålen'); har(L, 'radd', 'ser bakåt mot ålen'); await foto('al'); }
  // systerkast
  const K = await p.evaluate(() => { const G = SPEL; G.igen(); G.kor(1); if (G.BAN.id === 'lysskog') G.flytta(6); G.S.tryck(); G.kor(.25); G.byt(); return MINLOGG(.4); }); if (id !== 'mansjo') { har(K, 'glad', 'systerkast'); await foto('syskon'); await foto('syskon-luna', 'luna'); }
  // tiden för minerna, och inga nya vektorer
  const ms = await p.evaluate(() => { const G = SPEL, c = { S: G.S, bana: G.bana, spelar: true, borta: false }, t = performance.now(); for (let i = 0; i < 20000; i++) G.MI.steg(0, c); return (performance.now() - t) / 20000; }); ut.push(`miner.steg ${ms.toFixed(4)} ms`); if (ms > .1) fel.push('för tungt');
  if (fel.length) throw new Error(ut.join('\n') + '\nFEL: ' + fel.join(', ')); return ut.join('\n'); };
