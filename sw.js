var CACHE = 'nour-ramadan-v26';
var FILES = ['./', 'index.html', 'style.css', 'prayer.js', 'app.js', 'manifest.webmanifest',
  'chime1.ogg', 'chime2.ogg', 'mesa.ogg', 'adhan.ogg', 'night_top.png', 'sign.png', 'nour-kufi.ttf', 'logo-web.png', 'quran.html', 'food.html', 'about.html', 'zakat.html', 'quiz.html',
  'quran-flow.json', 'AmiriQuran.ttf', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'og.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () {
    return self.skipWaiting();
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) {
      return caches.delete(k);
    }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(function (r) {
    return r || fetch(e.request).then(function (resp) {
      var copy = resp.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return resp;
    }).catch(function () { return caches.match('index.html'); });
  }));
});
