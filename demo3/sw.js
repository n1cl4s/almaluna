// Spelet på hemskärmen: sparar sidan i telefonen så att den fungerar utan internet. Finns det nät hämtas alltid den nya versionen.
const rot = new URL('./', self.location).pathname;
const CACHE = 'almaluna3d-1', FILER = ['./', 'ligg.html', 'manifest.webmanifest', 'ikon-180.png', 'ikon-192.png', 'ikon-512.png'];
// Figurerna, kläderna och ljuden ligger i del/ (se verktyg/packa.js). Sidan säger vilken version av varje del den vill ha.
// De nya sparas först, och de gamla tas bort när alla nya är på plats. En del som inte har ändrats hämtas aldrig om.
const delar = async sida => {
  const V = JSON.parse((sida.match(/window\.DELV=(\{[^}]*\})/) || [])[1] || '{}'), c = await caches.open(CACHE), vill = Object.keys(V).map(k => new URL(`del/${k}.js?v=${V[k]}`, self.location).href);
  await Promise.all(vill.map(async u => { if (await c.match(u)) return; const r = await fetch(u); if (!r.ok) throw new Error(u); await c.put(u, r); }));
  if (vill.length) for (const q of await c.keys()) if (new URL(q.url).pathname.startsWith(rot + 'del/') && !vill.includes(q.url)) await c.delete(q);
};
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(async c => { await c.addAll(FILER.map(f => new Request(f, { cache: 'no-cache' }))); await delar(await (await c.match('./')).text()); }).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('almaluna3d-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.startsWith(rot + 'del/')) { e.respondWith((async () => { const c = await caches.open(CACHE), har = await c.match(e.request); if (har) return har; try { const r = await fetch(e.request); if (r.ok) return r; throw 0; } catch { return await c.match(e.request, { ignoreSearch: true }) || Response.error(); } })()); return; }
  if (e.request.mode !== 'navigate') { if (u.pathname.startsWith(rot)) e.respondWith(fetch(e.request).catch(() => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || Response.error()))); return; }
  if (u.pathname === rot + 'ligg.html') { e.respondWith((async () => { const c = await caches.open(CACHE), ny = fetch(rot + 'ligg.html', { cache: 'no-cache' }).then(async r => { if (r.ok) await c.put('ligg.html', r.clone()); return r; }), gammal = await c.match('ligg.html'); if (!gammal) return ny; e.waitUntil(ny.catch(() => {})); return gammal; })()); return; } // ramen för telefoner
  if (u.pathname !== rot && u.pathname !== rot + 'index.html') return; // andra sidor får aldrig sparas som spelet
  e.respondWith((async () => {
    const c = await caches.open(CACHE), gammal = await c.match('./');
    // adressen kan ha en utmaning efter sig: den hör till sidan men inte till det som sparas
    const ny = fetch(rot, { cache: 'no-cache' }).then(async r => { if (r.ok) { await c.put('./', r.clone()); const t = r.clone(); e.waitUntil(t.text().then(delar).catch(() => {})); } return r; }); e.waitUntil(ny.catch(() => {}));
    if (!gammal) return ny;
    return Promise.race([ny.then(r => r.ok ? r : gammal).catch(() => gammal), new Promise(k => setTimeout(() => k(gammal), 4000))]);
  })());
});
