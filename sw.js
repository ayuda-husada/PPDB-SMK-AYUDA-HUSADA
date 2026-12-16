/* Service worker PPDB SMK Ayuda Husada: kulit aplikasi tersimpan offline, API tidak pernah di-cache di sini. */
var V = 'ppdb-v2'; // VERSI: naikkan angka ini setiap rilis agar HP memuat berkas baru
var KULIT = ['./', 'index.html', 'css/style.css', 'js/config.js', 'js/core.js', 'js/halaman.js', 'js/cs.js', 'manifest.json', 'favicon.svg'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(KULIT); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
function segarkan(req) { return caches.open(V).then(function (c) { return c.match(req, { ignoreSearch: true }).then(function (hit) { var net = fetch(req).then(function (r) { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(function () { return hit; }); return hit || net; }); }); }
self.addEventListener('fetch', function (e) {
  var r = e.request; if (r.method !== 'GET') return; var u = new URL(r.url);
  if (u.origin !== self.location.origin) { if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(segarkan(r)); return; }   // API GAS & gambar Drive tidak disentuh
  if (r.mode === 'navigate') { e.respondWith(fetch(r).catch(function () { return caches.match('index.html'); })); return; }
  e.respondWith(segarkan(r));
});
