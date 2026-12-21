// node test/foto.mjs index.html test/broar.mjs – testar att man kan stå kvar på alla rörliga plattformar och gungor
import path from 'path'; import { pathToFileURL } from 'url';
export default async ({ p, vila }) => {
  const url = pathToFileURL(path.resolve('index.html')).href;
  for (const id of ['djungel', 'pirat', 'sno', 'oken', 'klock', 'drom']) {
    await p.goto(url + '#' + id); await p.reload(); await p.waitForFunction('window.SPEL', null, { timeout: 60000 }); await vila(600);
    const r = await p.evaluate(() => {
      const G = SPEL, S = G.S, b = G.bana, ut = []; G.hand = true; G.borja();
      const ps = b.plattor.map((p, i) => [p, i]).filter(([p]) => p.typ === 'gunga');
      for (const [p, i] of ps) {
        // ställ spelaren på plattformens mitt och låt den åka med i 2 s
        G.kor(.02); const cx = (p.x0 + p.x1) / 2; S.x = cx; S.y = p.yAt(cx) + 1.2; S.vx = S.vy = 0; S.p = null; S.mark = false; S.dod = 0; S.trygg = cx - 3; G.kam.x = cx;
        G.kor(.6); const på = S.mark && S.p === p, y0 = S.y, x0 = S.x; G.kor(1.4);
        const kvar = S.mark && S.p === p, fel = Math.abs(S.y - p.yAt(S.x));
        // gå av åt höger: ska lämna plattformen
        G.ned.h = 1; G.kor(1.6); G.ned.h = 0; const av = S.p !== p;
        ut.push({ i, typ: p.w ? 'mover' : 'gunga', x: +((p.x0 + p.x1) / 2).toFixed(1), på, kvar, fel: +fel.toFixed(3), av, slutX: +S.x.toFixed(1), slutY: +S.y.toFixed(2), dod: S.dod > 0 });
      }
      return ut;
    });
    const dåliga = r.filter(q => !q.på || !q.kvar || q.fel > .05 || q.dod);
    console.log(id, 'plattformar', r.length, 'problem', JSON.stringify(dåliga));
  }
};
