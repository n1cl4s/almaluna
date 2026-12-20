// sparar spelet i telefonen så att det fungerar utan internet; hämtar ny version när det finns nät
const CACHE = 'alma-luna-df3c31dd20', FILER = ['./', 'manifest.webmanifest', 'ikon-180.png', 'ikon-192.png', 'ikon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILER.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('alma-luna-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode !== 'navigate') return e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
  const rot = new URL('./', self.location).pathname; if (u.pathname !== rot && u.pathname !== rot + 'index.html') return;   // demo-sidorna får aldrig sparas som spelet
  e.respondWith((async () => {
    const c = await caches.open(CACHE), gammal = await c.match('./');
    const ny = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put('./', r.clone()); return r; });
    if (!gammal) return ny;
    ny.catch(() => {});
    return Promise.race([ny.then(r => r.ok ? r : gammal).catch(() => gammal), new Promise(k => setTimeout(() => k(gammal), 4000))]);
  })());
});

