// Spelet på hemskärmen: sparar sidan i telefonen så att den fungerar utan internet. Finns det nät hämtas alltid den nya versionen.
const CACHE = 'almaluna3d-1', FILER = ['./', 'manifest.webmanifest', 'ikon-180.png', 'ikon-192.png', 'ikon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILER.map(f => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('almaluna3d-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const rot = new URL('./', self.location).pathname;
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode !== 'navigate') { if (u.pathname.startsWith(rot)) e.respondWith(fetch(e.request).catch(() => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || Response.error()))); return; }
  if (u.pathname !== rot && u.pathname !== rot + 'index.html') return; // andra sidor får aldrig sparas som spelet
  e.respondWith((async () => {
    const c = await caches.open(CACHE), gammal = await c.match('./');
    // adressen kan ha en utmaning efter sig: den hör till sidan men inte till det som sparas
    const ny = fetch(rot, { cache: 'no-cache' }).then(async r => { if (r.ok) await c.put('./', r.clone()); return r; }); e.waitUntil(ny.catch(() => {}));
    if (!gammal) return ny;
    return Promise.race([ny.then(r => r.ok ? r : gammal).catch(() => gammal), new Promise(k => setTimeout(() => k(gammal), 4000))]);
  })());
});
