// Service worker de l'instantané iPad (généré par export_ipad.py — ne pas modifier à la main).
const VERSION = '20261213-1654';
const CACHE = 'ex-bullis-' + VERSION;
const COUVERTURES = 'ex-bullis-couvertures';       // garde les couvertures d'un export à l'autre
const BASE = ['./', 'index.html', 'albums.json', 'manifest.webmanifest'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(
    ks.filter(k => k !== CACHE && k !== COUVERTURES).map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.includes('/covers/')) {          // couvertures : cache d'abord
    e.respondWith(caches.open(COUVERTURES).then(c => c.match(e.request).then(r => r ||
      fetch(e.request).then(rep => { if (rep.ok) c.put(e.request, rep.clone()); return rep; }))));
    return;
  }
  e.respondWith(fetch(e.request).then(rep => {      // le reste : réseau d'abord
    if (rep.ok) { const copie = rep.clone(); caches.open(CACHE).then(c => c.put(e.request, copie)); }
    return rep;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
