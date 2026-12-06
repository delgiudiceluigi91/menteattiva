// Fa funzionare l'app anche senza connessione.
// Quando c'è rete prende la versione più recente; senza rete usa la copia salvata.
var CACHE = 'menteattiva-v1';
var FILE = ['./', 'index.html', 'manifest.json', 'icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILE); }));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (chiavi) {
      return Promise.all(chiavi.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(function (risposta) {
      var copia = risposta.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copia); });
      return risposta;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true }).then(function (r) {
        return r || caches.match('./');
      });
    })
  );
});
