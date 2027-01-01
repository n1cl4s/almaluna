// DEV-knappen är gömd tills utvecklarläget slås på: fem snabba tryck på tassräknaren på en telefon.   node test/kor.mjs devmobil karta
export default async ({ p, b }) => {
  const c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }), q = await c.newPage(), url = p.url().split('#')[0];
  await p.goto('about:blank'); await q.goto(url + (url.includes('?') ? '' : '?film=latt') + '#karta', { waitUntil: 'commit' });
  const redo = () => q.waitForFunction("document.getElementById('khud') && window.SPEL?.kor", null, { timeout: 120000 });
  const startBort = () => q.evaluate(() => { document.getElementById('start')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });
  await redo(); await startBort();
  const fore = await q.evaluate(() => ({ kdev: !!document.getElementById('kdev'), tass: (() => { const a = document.getElementById('ktass').getBoundingClientRect(); return [a.x, a.y, a.width, a.height].map(Math.round); })() }));
  if (fore.kdev) throw new Error('DEV-knappen ska inte synas före utvecklarläget');
  // Fem tryck i följd på tassräknaren (samma klickhanterare som en snabb serie tryck på telefonen; mjukvarurendering gör riktiga tryck för långsamma)
  await q.evaluate(() => { const e = document.getElementById('ktass').parentElement; for (let i = 0; i < 5; i++) e.click(); });
  await q.waitForFunction("localStorage.getItem('alma3d-dev') === '1' && document.getElementById('kdev')", null, { timeout: 120000 });
  await startBort();
  const r = await q.evaluate(() => { const k = document.getElementById('kdev'), a = k.getBoundingClientRect(), t = document.elementFromPoint(a.x + a.width / 2, a.y + a.height / 2); return { dev: localStorage.getItem('alma3d-dev'), traff: t === k, matt: [a.x, a.y, a.width, a.height].map(Math.round) }; });
  if (!r.traff) throw new Error('knappen går inte att nå: ' + JSON.stringify(r));
  await q.evaluate(() => document.getElementById('kdev').click());
  r.oppen = await q.evaluate(() => getComputedStyle(document.getElementById('dev')).display);
  r.banor = await q.evaluate(() => [...document.querySelectorAll('#dev section button:not(.karta)')].map(e => e.textContent));
  const sparatInnan = await q.evaluate(() => localStorage.getItem('alma3d-framsteg'));
  await q.evaluate(() => { [...document.querySelectorAll('#dev section button')].find(e => e.textContent === 'Svamptrippen').click(); });
  await q.waitForFunction("window.SPEL?.BAN?.id === 'svamptrippen'", null, { timeout: 120000 });
  r.sparat = await q.evaluate(() => { localStorage.setItem('alma3d-framsteg', '{"skolgard":{"poang":1}}'); return localStorage.getItem('alma3d-framsteg'); });
  if (r.sparat !== sparatInnan) throw new Error('framstegen sparades i utvecklarläget: ' + r.sparat);
  await c.close(); return JSON.stringify(r);
};
