/* Mes heures – service worker.
   L'écran de l'appli est toujours pris en ligne quand il y a du réseau (jamais une ancienne version) ;
   la copie gardée sur le téléphone ne sert que sans réseau. Les données passent toujours par le serveur. */
var CACHE = 'mes-heures-v3';
var FICHIERS = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(FICHIERS.map(function (f) { return new Request(f, { cache: 'reload' }); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return; // le serveur Google n'est pas concerné
  var page = req.mode === 'navigate' || /\/(index\.html)?$/.test(new URL(req.url).pathname);
  if (page) {
    // l'écran : réseau d'abord (sans cache du navigateur), copie locale seulement hors ligne
    e.respondWith(fetch(req.url.split('?')[0], { cache: 'no-store' }).then(function (r) {
      if (r && r.ok) { var c2 = r.clone(); caches.open(CACHE).then(function (c) { c.put('index.html', c2); }); }
      return r;
    }).catch(function () { return caches.match('index.html'); }));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (enCache) { return enCache || fetch(req); }));
});
