// Prov för drömlandets två första banor:  node test/kor.mjs drom lysskog   och   node test/kor.mjs drom mansjo
// Skogen: båda flygarna över mossjätten gungar och går att hoppa på, och hur många ritanrop banan kostar. Månsjön: knutarna räknas rätt.
export default async ({ p }) => {
  await p.waitForFunction('window.SPEL && SPEL.S', null, { timeout: 90000 }); await p.evaluate(() => { SPEL.hand = true; if (SPEL.lage !== 'spel') SPEL.borja(); });
  const id = await p.evaluate(() => SPEL.BAN.id), ut = [];
  const kolla = (ok, vad) => { ut.push(`${ok ? 'ok ' : 'FEL'} ${vad}`); if (!ok) throw new Error(ut.join('\n')); };
  if (id === 'lysskog') {
    const r = await p.evaluate(() => {
      const G = SPEL, fi = G.bana.fi, svar = [];
      for (const x of [500, 524]) {
        const f = fi.find(q => q.typ === 'flyg' && q.x0 === x); let lo = 1e9, hi = -1e9, nan = false; const hall = () => { G.flytta(x - 6, f.y0 + 6); G.S.vy = 0; G.energi.alma = G.energi.luna = 100; };
        hall(); G.kor(5, () => { hall(); if (!Number.isFinite(f.x + f.y)) nan = true; lo = Math.min(lo, f.y); hi = Math.max(hi, f.y); });
        G.flytta(f.x, f.y + 1.6); G.S.vy = -3; G.kor(.6, () => { if (f.dod) return false; G.S.x = f.x; }); svar.push({ x, nan, gung: +(hi - lo).toFixed(2), dod: !!f.dod, upp: G.S.vy > 0 });
      }
      const spott = fi.filter(f => f.typ === 'spott'); spott[0].lad = 0; spott[0].kula.vand = 1; G.bana.ater(G.S); svar.push({ lad: spott[0].lad, vand: spott[0].kula.vand }); return svar;
    });
    for (const f of r.slice(0, 2)) kolla(!f.nan && f.gung > .2 && f.dod && f.upp, `flygaren vid x ${f.x}: gungar ${f.gung} m, går att hoppa på: ${f.dod && f.upp}`);
    kolla(r[2].lad >= 1 && r[2].vand === 0, 'spottaren börjar om från början efter en omstart');
    const c = await p.evaluate(() => { const G = SPEL, i = G.R.info; i.autoReset = false; const ut = []; for (let x = 20; x < 840; x += 20) { G.flytta(x); G.S.vy = 0; G.kor(.1); i.reset(); G.bild(); ut.push([i.render.calls, x]); } i.autoReset = true; return { max: ut.reduce((a, b) => b[0] > a[0] ? b : a), punkter: ut.filter(q => [20, 300, 700].includes(q[1])) }; });
    kolla(c.max[0] < 400, `ritanrop: ${c.punkter.map(([n, x]) => `${n} vid x ${x}`).join(', ')}. Som mest ${c.max[0]} vid x ${c.max[1]}`);
  } else {
    const r = await p.evaluate(() => {
      const G = SPEL, b = G.bana, svar = []; const till = (x, y) => { G.flytta(x, y); G.S.vy = 0; G.energi.alma = G.energi.luna = 100; };
      till(560, -14); G.kor(1); const f1 = G.S.styr; G.kor(.2); svar.push(f1 === G.S.styr, b.F.lage);
      for (const k of b.KN) G.kor(.4, () => till(k.x, k.y - .75)); svar.push(b.KN.every(k => k.borta), b.F.lage); b.ater(G.S); svar.push(b.KN.every(k => !k.borta), b.F.lage); return svar;
    });
    kolla(r[0], 'samma styrning används i varje bild'); kolla(r[1] === 'vaktar', 'ålen vaktar'); kolla(r[2] && ['fri', 'stiger'].includes(r[3]), `tre knutar loss: ${r[3]}`); kolla(r[4] && r[5] === 'vila', 'knutarna är tillbaka efter en omstart');
  }
  return ut.join('\n');
};
