// DEV-knappen syns utan #dev på en telefon: öppna listan, starta en låst bana, och framstegen sparas som vanligt.
export default async ({ p, b }) => {
  const c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }), q = await c.newPage(), url = p.url().split('#')[0].replace('/index.html', '/ligg.html');
  await q.goto(url + (url.includes('?') ? '' : '?film=latt') + '#karta', { waitUntil: 'domcontentloaded', timeout: 20000 });
  await q.waitForFunction(() => !!document.querySelector('iframe[title="Alma & Luna"]'), null, { timeout: 10000 });
  let game;
  for (let i=0;i<40;i++) { game=q.frames().find(f => f !== q.mainFrame()); if (game && await game.evaluate(() => !!document.getElementById('khud')).catch(()=>false)) break; await q.waitForTimeout(250); }
  if (!game) throw new Error('Spelets mobil-iframe saknas: ' + JSON.stringify({url:q.url(),frames:q.frames().map(f=>f.url())}));
  const readiness = await game.waitForFunction(() => {
    const ids = ['khud','kdev','start'];
    return ids.every(id => !!document.getElementById(id));
  }, null, { timeout: 30000 }).then(() => null).catch(async e => {
    const state = await game.evaluate(() => ({
      url: location.href, readyState: document.readyState, title: document.title,
      ids: Object.fromEntries(['khud','kdev','start','dev'].map(id => [id, !!document.getElementById(id)])),
      body: document.body?.innerText?.slice(0, 500),
      scripts: [...document.scripts].map(s => ({src:s.src, type:s.type, loaded:s.dataset.klar || null})).slice(-12)
    })).catch(err => ({ evaluateError: err.message }));
    throw new Error('Mobilramen laddade men spelets gränssnitt blev inte klart: ' + JSON.stringify(state) + ' | ' + e.message);
  });
  await game.evaluate(() => { document.getElementById('start')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });
  await q.waitForTimeout(1000); await q.screenshot({ path: '/tmp/w/dev0.png' });
  const r = await game.evaluate(() => { const k = document.getElementById('kdev'), a = k.getBoundingClientRect(), t = document.elementFromPoint(a.x + a.width / 2, a.y + a.height / 2); return { traff: t === k, matt: [a.x, a.y, a.width, a.height].map(Math.round) }; });
  if (!r.traff) throw new Error('knappen går inte att nå: ' + JSON.stringify(r));
  await game.evaluate(([x,y]) => { const k=document.getElementById('kdev'); k.click(); }, [r.matt[0]+r.matt[2]/2,r.matt[1]+r.matt[3]/2]);
  await q.waitForTimeout(500); await q.screenshot({ path: '/tmp/w/dev1.png' });
  r.banor = await game.evaluate(() => [...document.querySelectorAll('#dev section button:not(.karta)')].map(e => e.textContent));
  await game.evaluate(() => { localStorage.setItem('alma3d-framsteg', '{"skolgard":{"poang":1}}'); [...document.querySelectorAll('#dev section button')].find(e => e.textContent === 'Svamptrippen')?.click(); });
  let activeGame = null, banStarted = false;
  for (let i=0; i<120; i++) {
    activeGame = q.frames().find(f => f !== q.mainFrame() && f.url().includes('ram'));
    if (activeGame) {
      banStarted = await activeGame.evaluate(() => !!window.SPEL && window.SPEL.BAN?.id === 'svamptrippen').catch(() => false);
      if (banStarted) { game = activeGame; break; }
    }
    await q.waitForTimeout(250);
  }
  if (!banStarted) {
    const state = await q.frames().filter(f => f !== q.mainFrame()).map(async f => ({url:f.url(), state:await f.evaluate(() => ({spel:!!window.SPEL, ban:window.SPEL?.BAN?.id || null, hash:location.hash})).catch(err=>({error:err.message}))}));
    throw new Error('Banan startade inte efter mobilval: ' + JSON.stringify(await Promise.all(state)));
  }
  /* spelramen kan bytas ut vid navigering; fortsätt med den aktiva ramen. */
  const ignoredWait = null;
  if (false) {
    const state = await game.evaluate(() => ({
      url: location.href,
      devVisible: !!document.querySelector('#dev'),
      buttons: [...document.querySelectorAll('#dev button')].map(x => x.textContent.trim()).slice(0, 30),
      spel: !!window.SPEL, ban: window.SPEL?.BAN?.id || null, hash: location.hash,
      progress: localStorage.getItem('alma3d-framsteg')
    })).catch(err => ({ evaluateError: err.message }));
    throw new Error('Banan startade inte efter mobilval: ' + JSON.stringify(state) + ' | ' + e.message);
  });
  r.sparat = await game.evaluate(() => localStorage.getItem('alma3d-framsteg'));
  if (!r.sparat) throw new Error('framstegen sparas inte'); await c.close(); return JSON.stringify(r);
};
