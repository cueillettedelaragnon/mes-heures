/* Mes heures – service worker : garde l'écran de l'appli sur le téléphone.
   L'écran s'ouvre depuis la mémoire du téléphone, puis se met à jour en arrière-plan
   (la nouvelle version s'applique à l'ouverture suivante). Les données passent toujours par le serveur. */
var CACHE = 'mes-heures-v1';
var FICHIERS = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FICHIERS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return; // le serveur Google n'est pas concerné
  var cle = req.mode === 'navigate' ? 'index.html' : req;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(cle, { ignoreSearch: true }).then(function (enCache) {
      var reseau = fetch(req).then(function (r) {
        if (r && r.ok) c.put(cle, r.clone());
        return r;
      }).catch(function () { return enCache; });
      return enCache || reseau;
    });
  }));
});
